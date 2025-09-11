import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { tracks, playlists } from "@thecueroom/schemas";
import { eq, asc } from "drizzle-orm";
import { insertTrackSchema } from "@thecueroom/schemas";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const playlistId = searchParams.get('playlistId');

    if (playlistId) {
      // Get tracks for a specific playlist
      const playlistTracks = await db
        .select()
        .from(tracks)
        .where(eq(tracks.playlistId, playlistId))
        .orderBy(asc(tracks.position));

      return NextResponse.json(playlistTracks);
    } else {
      // Get all tracks with playlist info
      const allTracks = await db
        .select({
          id: tracks.id,
          title: tracks.title,
          artist: tracks.artist,
          url: tracks.url,
          position: tracks.position,
          playlist: {
            id: playlists.id,
            title: playlists.title,
            weekOf: playlists.weekOf,
          },
        })
        .from(tracks)
        .leftJoin(playlists, eq(tracks.playlistId, playlists.id))
        .orderBy(asc(tracks.position));

      return NextResponse.json(allTracks);
    }
  } catch (error) {
    console.error("Failed to fetch tracks:", error);
    return NextResponse.json(
      { error: "Failed to fetch tracks" },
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
    const validatedData = insertTrackSchema.parse(body);

    // Check if playlist exists
    const playlist = await db
      .select({ id: playlists.id })
      .from(playlists)
      .where(eq(playlists.id, validatedData.playlistId))
      .limit(1);

    if (playlist.length === 0) {
      return NextResponse.json(
        { error: "Playlist not found" },
        { status: 404 }
      );
    }

    const newTrack = await db
      .insert(tracks)
      .values(validatedData)
      .returning();

    return NextResponse.json(newTrack[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create track:", error);
    return NextResponse.json(
      { error: "Failed to create track" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Track ID is required" },
        { status: 400 }
      );
    }

    const updatedTrack = await db
      .update(tracks)
      .set(updates)
      .where(eq(tracks.id, id))
      .returning();

    if (updatedTrack.length === 0) {
      return NextResponse.json(
        { error: "Track not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedTrack[0]);
  } catch (error) {
    console.error("Failed to update track:", error);
    return NextResponse.json(
      { error: "Failed to update track" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const trackId = searchParams.get('id');

    if (!trackId) {
      return NextResponse.json(
        { error: "Track ID is required" },
        { status: 400 }
      );
    }

    const deletedTrack = await db
      .delete(tracks)
      .where(eq(tracks.id, trackId))
      .returning();

    if (deletedTrack.length === 0) {
      return NextResponse.json(
        { error: "Track not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Track deleted successfully" });
  } catch (error) {
    console.error("Failed to delete track:", error);
    return NextResponse.json(
      { error: "Failed to delete track" },
      { status: 500 }
    );
  }
}
