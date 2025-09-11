import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { newsItems } from "@thecueroom/schemas";
import { desc, eq } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const tag = searchParams.get('tag');

    let query = db
      .select()
      .from(newsItems)
      .orderBy(desc(newsItems.publishedAt))
      .limit(limit)
      .offset(offset);

    // Filter by tag if provided
    if (tag) {
      // In PostgreSQL, you would use array operators
      // For now, we'll implement a basic contains check
      const allNews = await query;
      const filteredNews = allNews.filter(item => 
        item.tags && item.tags.includes(tag)
      );
      return NextResponse.json(filteredNews);
    }

    const news = await query;
    return NextResponse.json(news);
  } catch (error) {
    console.error("Failed to fetch news:", error);
    return NextResponse.json(
      { error: "Failed to fetch news" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { source, url, title, summary, publishedAt, tags } = body;

    // Check if URL already exists
    const existingNews = await db
      .select({ id: newsItems.id })
      .from(newsItems)
      .where(eq(newsItems.url, url))
      .limit(1);

    if (existingNews.length > 0) {
      return NextResponse.json(
        { error: "News item with this URL already exists" },
        { status: 400 }
      );
    }

    const newNewsItem = await db
      .insert(newsItems)
      .values({
        source,
        url,
        title,
        summary,
        publishedAt: new Date(publishedAt),
        tags: tags || [],
      })
      .returning();

    return NextResponse.json(newNewsItem[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create news item:", error);
    return NextResponse.json(
      { error: "Failed to create news item" },
      { status: 500 }
    );
  }
}
