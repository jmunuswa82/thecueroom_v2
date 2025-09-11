import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { playlists } from "@thecueroom/schemas";
import { desc } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET() {
  try {
    const recentPlaylists = await db
      .select()
      .from(playlists)
      .orderBy(desc(playlists.weekOf))
      .limit(10);

    return NextResponse.json(recentPlaylists);
  } catch (error) {
    console.error("Failed to fetch playlists:", error);
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
      { status: 500 }
    );
  }
}
