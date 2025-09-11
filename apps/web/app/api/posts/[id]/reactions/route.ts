import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { reactions, posts } from "@thecueroom/schemas";
import { eq, and } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";
import { z } from "zod";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

const reactionSchema = z.object({
  kind: z.enum(["like", "love", "fire", "bass"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: postId } = params;
    const body = await request.json();
    const { kind } = reactionSchema.parse(body);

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

    // Check if user already reacted to this post
    const existingReaction = await db
      .select()
      .from(reactions)
      .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)))
      .limit(1);

    if (existingReaction.length > 0) {
      // Update existing reaction
      const updatedReaction = await db
        .update(reactions)
        .set({ kind })
        .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)))
        .returning();

      return NextResponse.json(updatedReaction[0]);
    } else {
      // Create new reaction
      const newReaction = await db
        .insert(reactions)
        .values({
          postId,
          userId,
          kind,
        })
        .returning();

      return NextResponse.json(newReaction[0], { status: 201 });
    }
  } catch (error) {
    console.error("Failed to create/update reaction:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid reaction data", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Failed to process reaction" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: postId } = params;
    
    // Mock user ID - in real implementation, get from auth
    const userId = "550e8400-e29b-41d4-a716-446655440000";

    const deletedReaction = await db
      .delete(reactions)
      .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId)))
      .returning();

    if (deletedReaction.length === 0) {
      return NextResponse.json(
        { error: "Reaction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Reaction removed" });
  } catch (error) {
    console.error("Failed to delete reaction:", error);
    return NextResponse.json(
      { error: "Failed to delete reaction" },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: postId } = params;

    const postReactions = await db
      .select()
      .from(reactions)
      .where(eq(reactions.postId, postId));

    // Group reactions by kind and count them
    const reactionCounts = postReactions.reduce((acc, reaction) => {
      acc[reaction.kind] = (acc[reaction.kind] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      postId,
      reactions: reactionCounts,
      total: postReactions.length,
    });
  } catch (error) {
    console.error("Failed to fetch reactions:", error);
    return NextResponse.json(
      { error: "Failed to fetch reactions" },
      { status: 500 }
    );
  }
}
