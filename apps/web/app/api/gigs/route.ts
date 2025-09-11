import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { gigs, users } from "@thecueroom/schemas";
import { eq, gte, asc } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET() {
  try {
    const upcomingGigs = await db
      .select({
        id: gigs.id,
        title: gigs.title,
        venue: gigs.venue,
        city: gigs.city,
        date: gigs.date,
        url: gigs.url,
        artist: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(gigs)
      .leftJoin(users, eq(gigs.artistId, users.id))
      .where(gte(gigs.date, new Date()))
      .orderBy(asc(gigs.date))
      .limit(10);

    return NextResponse.json(upcomingGigs);
  } catch (error) {
    console.error("Failed to fetch gigs:", error);
    return NextResponse.json(
      { error: "Failed to fetch gigs" },
      { status: 500 }
    );
  }
}
