import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { newsItems } from "@thecueroom/schemas";
import { eq } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";
import { z } from "zod";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

const rssItemSchema = z.object({
  title: z.string(),
  link: z.string().url(),
  description: z.string().optional(),
  pubDate: z.string(),
  guid: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // In a real implementation, verify admin authentication or use API key
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { source, items } = body;

    if (!source || !Array.isArray(items)) {
      return NextResponse.json(
        { error: "Invalid request format" },
        { status: 400 }
      );
    }

    const validatedItems = items.map(item => rssItemSchema.parse(item));
    const ingested = [];
    const skipped = [];

    for (const item of validatedItems) {
      try {
        // Check if item already exists
        const existing = await db
          .select({ id: newsItems.id })
          .from(newsItems)
          .where(eq(newsItems.url, item.link))
          .limit(1);

        if (existing.length > 0) {
          skipped.push(item.link);
          continue;
        }

        // Filter for underground/electronic music content
        const isRelevant = isUndergroundContent(item.title, item.description);
        if (!isRelevant) {
          skipped.push(item.link);
          continue;
        }

        // Extract tags from content
        const tags = extractTags(item.title, item.description);

        const newNewsItem = await db
          .insert(newsItems)
          .values({
            source,
            url: item.link,
            title: item.title,
            summary: item.description || '',
            publishedAt: new Date(item.pubDate),
            tags,
          })
          .returning();

        ingested.push(newNewsItem[0]);
      } catch (error) {
        console.error(`Failed to process item ${item.link}:`, error);
        skipped.push(item.link);
      }
    }

    return NextResponse.json({
      message: `Processed ${items.length} items`,
      ingested: ingested.length,
      skipped: skipped.length,
      items: ingested,
    });
  } catch (error) {
    console.error("News ingestion failed:", error);
    return NextResponse.json(
      { error: "Failed to ingest news" },
      { status: 500 }
    );
  }
}

function isUndergroundContent(title: string, description?: string): boolean {
  const content = `${title} ${description || ''}`.toLowerCase();
  
  const undergroundKeywords = [
    'techno', 'house', 'underground', 'electronic', 'rave', 'club',
    'dj', 'producer', 'vinyl', 'beatport', 'soundcloud', 'mixcloud',
    'acid house', 'deep house', 'minimal', 'industrial', 'ambient',
    'warehouse', 'afterparty', 'dancefloor', 'synthesizer', 'drum machine'
  ];

  const mainstreamKeywords = [
    'pop', 'rock', 'hip hop', 'country', 'jazz', 'classical',
    'billboard', 'top 40', 'radio hit', 'mainstream', 'commercial'
  ];

  const hasUndergroundKeywords = undergroundKeywords.some(keyword => 
    content.includes(keyword)
  );

  const hasMainstreamKeywords = mainstreamKeywords.some(keyword => 
    content.includes(keyword)
  );

  // Must have underground keywords and not be mainstream
  return hasUndergroundKeywords && !hasMainstreamKeywords;
}

function extractTags(title: string, description?: string): string[] {
  const content = `${title} ${description || ''}`.toLowerCase();
  const tags: string[] = [];

  const tagMapping: Record<string, string> = {
    'techno': 'techno',
    'house': 'house',
    'deep house': 'deep-house',
    'tech house': 'tech-house',
    'acid house': 'acid-house',
    'minimal': 'minimal',
    'industrial': 'industrial',
    'ambient': 'ambient',
    'bangalore': 'bangalore',
    'india': 'india',
    'venue': 'venues',
    'club': 'clubs',
    'festival': 'festivals',
    'vinyl': 'vinyl',
    'release': 'releases',
    'artist': 'artists',
    'producer': 'producers',
    'dj': 'djs',
  };

  for (const [keyword, tag] of Object.entries(tagMapping)) {
    if (content.includes(keyword)) {
      tags.push(tag);
    }
  }

  // Remove duplicates and return
  return [...new Set(tags)];
}

// Webhook endpoint for automated RSS ingestion
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source');

    if (!source) {
      return NextResponse.json(
        { error: "Source parameter required" },
        { status: 400 }
      );
    }

    // Get RSS sources from environment
    const rssSources = env.NEWS_RSS_SOURCES?.split(',') || [];
    
    if (!rssSources.includes(source)) {
      return NextResponse.json(
        { error: "Unknown RSS source" },
        { status: 400 }
      );
    }

    // In a real implementation, you would:
    // 1. Fetch the RSS feed from the source URL
    // 2. Parse the XML
    // 3. Extract items
    // 4. Call the POST endpoint with the parsed data

    return NextResponse.json({
      message: "RSS ingestion endpoint",
      source,
      status: "ready",
    });
  } catch (error) {
    console.error("RSS endpoint error:", error);
    return NextResponse.json(
      { error: "RSS endpoint failed" },
      { status: 500 }
    );
  }
}
