import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { memes, users } from "@thecueroom/schemas";
import { eq, desc } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET() {
  try {
    const recentMemes = await db
      .select({
        id: memes.id,
        imageUrl: memes.imageUrl,
        prompt: memes.prompt,
        createdAt: memes.createdAt,
        owner: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(memes)
      .leftJoin(users, eq(memes.ownerId, users.id))
      .orderBy(desc(memes.createdAt))
      .limit(20);

    return NextResponse.json(recentMemes);
  } catch (error) {
    console.error("Failed to fetch memes:", error);
    return NextResponse.json(
      { error: "Failed to fetch memes" },
      { status: 500 }
    );
  }
}
