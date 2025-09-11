import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { posts, users, reactions, comments } from "@thecueroom/schemas";
import { eq, count } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const post = await db
      .select({
        id: posts.id,
        body: posts.body,
        mediaUrl: posts.mediaUrl,
        createdAt: posts.createdAt,
        author: {
          id: users.id,
          handle: users.handle,
          verified: users.verified,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.id, id))
      .limit(1);

    if (post.length === 0) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    // Get reaction and comment counts
    const [reactionCount, commentCount] = await Promise.all([
      db.select({ count: count() }).from(reactions).where(eq(reactions.postId, id)),
      db.select({ count: count() }).from(comments).where(eq(comments.postId, id)),
    ]);

    const postWithCounts = {
      ...post[0],
      _count: {
        reactions: reactionCount[0]?.count || 0,
        comments: commentCount[0]?.count || 0,
      },
    };

    return NextResponse.json(postWithCounts);
  } catch (error) {
    console.error("Failed to fetch post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    // Mock user ID - in real implementation, get from auth
    const userId = "550e8400-e29b-41d4-a716-446655440000";

    // Check if post exists and user owns it
    const existingPost = await db
      .select({ authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);

    if (existingPost.length === 0) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    if (existingPost[0].authorId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized to edit this post" },
        { status: 403 }
      );
    }

    const updatedPost = await db
      .update(posts)
      .set({
        body: body.body,
        mediaUrl: body.mediaUrl,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, id))
      .returning();

    return NextResponse.json(updatedPost[0]);
  } catch (error) {
    console.error("Failed to update post:", error);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Mock user ID - in real implementation, get from auth
    const userId = "550e8400-e29b-41d4-a716-446655440000";

    // Check if post exists and user owns it
    const existingPost = await db
      .select({ authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);

    if (existingPost.length === 0) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    if (existingPost[0].authorId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized to delete this post" },
        { status: 403 }
      );
    }

    await db.delete(posts).where(eq(posts.id, id));

    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Failed to delete post:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
