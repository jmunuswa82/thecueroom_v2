import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { comments, posts, users } from "@thecueroom/schemas";
import { eq, desc } from "drizzle-orm";
import { insertCommentSchema } from "@thecueroom/schemas";
import { validateEnv } from "@thecueroom/config/env";
import { moderateContent } from "@thecueroom/utils/content-moderation";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: postId } = params;

    // Check if post exists
    const post = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (post.length === 0) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    const postComments = await db
      .select({
        id: comments.id,
        body: comments.body,
        createdAt: comments.createdAt,
        author: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt))
      .limit(50);

    return NextResponse.json(postComments);
  } catch (error) {
    console.error("Failed to fetch comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: postId } = params;
    const body = await request.json();
    const validatedData = insertCommentSchema.parse({
      ...body,
      postId,
    });

    // Mock user ID - in real implementation, get from auth
    const userId = "550e8400-e29b-41d4-a716-446655440000";

    // Check if post exists
    const post = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (post.length === 0) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    // Get user for content moderation
    const user = await db
      .select({ genres: users.genres })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    // Moderate comment content
    const moderationResult = moderateContent(
      validatedData.body,
      user[0]?.genres || []
    );

    if (!moderationResult.allowed) {
      return NextResponse.json(
        { 
          error: "Comment rejected by moderation",
          reason: moderationResult.reason,
          flags: moderationResult.flags
        },
        { status: 400 }
      );
    }

    const newComment = await db
      .insert(comments)
      .values({
        ...validatedData,
        authorId: userId,
      })
      .returning();

    // Fetch the comment with author details
    const commentWithAuthor = await db
      .select({
        id: comments.id,
        body: comments.body,
        createdAt: comments.createdAt,
        author: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.authorId, users.id))
      .where(eq(comments.id, newComment[0].id))
      .limit(1);

    return NextResponse.json(commentWithAuthor[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create comment:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}
