import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { posts, users, reactions, comments } from "@thecueroom/schemas";
import { eq, desc, count } from "drizzle-orm";
import { insertPostSchema } from "@thecueroom/schemas";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET() {
  try {
    const postsWithDetails = await db
      .select({
        id: posts.id,
        body: posts.body,
        mediaUrl: posts.mediaUrl,
        createdAt: posts.createdAt,
        author: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(20);

    // Get reaction and comment counts for each post
    const postsWithCounts = await Promise.all(
      postsWithDetails.map(async (post) => {
        const [reactionCount, commentCount] = await Promise.all([
          db.select({ count: count() }).from(reactions).where(eq(reactions.postId, post.id)),
          db.select({ count: count() }).from(comments).where(eq(comments.postId, post.id)),
        ]);

        return {
          ...post,
          _count: {
            reactions: reactionCount[0]?.count || 0,
            comments: commentCount[0]?.count || 0,
          },
        };
      })
    );

    return NextResponse.json(postsWithCounts);
  } catch (error) {
    console.error("Failed to fetch posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertPostSchema.parse(body);

    // For now, use a mock user ID. In a real app, this would come from auth
    const mockUserId = "550e8400-e29b-41d4-a716-446655440000";

    const newPost = await db
      .insert(posts)
      .values({
        ...validatedData,
        authorId: mockUserId,
      })
      .returning();

    return NextResponse.json(newPost[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
