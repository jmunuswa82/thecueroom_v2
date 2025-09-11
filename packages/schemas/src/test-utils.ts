import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { validateEnv } from "@thecueroom/config/env";
import * as schema from "./index";

const env = validateEnv(process.env);

export function createTestDb() {
  const client = postgres(env.DATABASE_URL);
  return drizzle(client, { schema });
}

export function createMockUser() {
  return {
    id: "test-user-id",
    handle: "testuser",
    email: "test@example.com",
    role: "artist" as const,
    verified: true,
    bio: "Test user bio",
    genres: ["techno", "house"],
    links: ["https://example.com"],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function createMockPost() {
  return {
    id: "test-post-id",
    authorId: "test-user-id",
    body: "Test post content",
    mediaUrl: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function createMockGig() {
  return {
    id: "test-gig-id",
    artistId: "test-user-id",
    title: "Test Gig",
    venue: "Test Venue",
    city: "Bangalore",
    date: new Date(),
    url: "https://example.com/gig",
    createdAt: new Date(),
  };
}

export function createMockPlaylist() {
  return {
    id: "test-playlist-id",
    title: "Test Playlist",
    platform: "spotify",
    url: "https://open.spotify.com/playlist/test",
    weekOf: new Date(),
    createdAt: new Date(),
  };
}

export async function cleanupTestDb(db: ReturnType<typeof createTestDb>) {
  // Clean up test data in reverse dependency order
  await db.delete(schema.reactions);
  await db.delete(schema.comments);
  await db.delete(schema.reports);
  await db.delete(schema.memes);
  await db.delete(schema.tracks);
  await db.delete(schema.playlists);
  await db.delete(schema.gigs);
  await db.delete(schema.newsItems);
  await db.delete(schema.posts);
  await db.delete(schema.users);
}
