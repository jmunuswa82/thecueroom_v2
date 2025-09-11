import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { validateEnv } from "@thecueroom/config/env";
import {
  users,
  posts,
  playlists,
  tracks,
  gigs,
  newsItems,
  comments,
  reactions,
} from "./index";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Clear existing data
    await db.delete(reactions);
    await db.delete(comments);
    await db.delete(tracks);
    await db.delete(playlists);
    await db.delete(gigs);
    await db.delete(newsItems);
    await db.delete(posts);
    await db.delete(users);

    // Insert users
    const insertedUsers = await db
      .insert(users)
      .values([
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          handle: "basslineBangalore",
          email: "bassline@underground.com",
          role: "artist",
          verified: true,
          bio: "Underground techno producer from Bangalore. 128 BPM is life.",
          genres: ["techno", "acid house"],
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440001",
          handle: "synthmistress",
          email: "synth@underground.com",
          role: "artist",
          verified: true,
          bio: "Minimal techno artist exploring sonic landscapes.",
          genres: ["minimal techno", "ambient techno"],
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          handle: "acidbassline",
          email: "acid@underground.com",
          role: "artist",
          verified: true,
          bio: "Acid house pioneer bringing the 90s back to Bangalore.",
          genres: ["acid house", "deep house"],
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440003",
          handle: "admin",
          email: "admin@thecueroom.com",
          role: "admin",
          verified: true,
          bio: "Community moderator keeping the underground alive.",
          genres: ["all underground genres"],
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedUsers.length} users`);

    // Insert posts
    const insertedPosts = await db
      .insert(posts)
      .values([
        {
          id: "650e8400-e29b-41d4-a716-446655440000",
          authorId: "550e8400-e29b-41d4-a716-446655440000",
          body: "Just dropped a new 128 BPM beast at High Ultra Lounge last night. The crowd went absolutely mental during the acid breakdown. Bangalore's underground scene is on fire! 🔥",
        },
        {
          id: "650e8400-e29b-41d4-a716-446655440001",
          authorId: "550e8400-e29b-41d4-a716-446655440001",
          body: "New track 'Midnight Resonance' coming out on Underground Records next week. Been working on this minimal techno piece for months. Preview link in bio.",
        },
        {
          id: "650e8400-e29b-41d4-a716-446655440002",
          authorId: "550e8400-e29b-41d4-a716-446655440000",
          body: "The underground needs to stay underground. Keep the mainstream out of our sacred spaces.",
        },
        {
          id: "650e8400-e29b-41d4-a716-446655440003",
          authorId: "550e8400-e29b-41d4-a716-446655440001",
          body: "Working on some new ambient techno textures. The beauty is in the spaces between the beats.",
        },
        {
          id: "650e8400-e29b-41d4-a716-446655440004",
          authorId: "550e8400-e29b-41d4-a716-446655440002",
          body: "Acid house revival is happening! Who's ready for some proper 303 action this weekend?",
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedPosts.length} posts`);

    // Insert playlists
    const insertedPlaylists = await db
      .insert(playlists)
      .values([
        {
          id: "750e8400-e29b-41d4-a716-446655440000",
          title: "Underground Bangalore Dec'24",
          url: "https://open.spotify.com/playlist/underground-bangalore-dec24",
          weekOf: new Date("2024-12-09"),
        },
        {
          id: "750e8400-e29b-41d4-a716-446655440001",
          title: "Minimal Monday Mix",
          url: "https://open.spotify.com/playlist/minimal-monday-mix",
          weekOf: new Date("2024-12-02"),
        },
        {
          id: "750e8400-e29b-41d4-a716-446655440002",
          title: "Acid House Sessions",
          url: "https://open.spotify.com/playlist/acid-house-sessions",
          weekOf: new Date("2024-11-25"),
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedPlaylists.length} playlists`);

    // Insert tracks
    const insertedTracks = await db
      .insert(tracks)
      .values([
        {
          playlistId: "750e8400-e29b-41d4-a716-446655440000",
          title: "Underground Flow",
          artist: "BasslineBangalore",
          position: 1,
        },
        {
          playlistId: "750e8400-e29b-41d4-a716-446655440000",
          title: "Concrete Jungle",
          artist: "SynthMistress",
          position: 2,
        },
        {
          playlistId: "750e8400-e29b-41d4-a716-446655440001",
          title: "Midnight Resonance",
          artist: "SynthMistress",
          position: 1,
        },
        {
          playlistId: "750e8400-e29b-41d4-a716-446655440002",
          title: "Acid Dreams",
          artist: "AcidBassline",
          position: 1,
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedTracks.length} tracks`);

    // Insert gigs
    const insertedGigs = await db
      .insert(gigs)
      .values([
        {
          id: "850e8400-e29b-41d4-a716-446655440000",
          artistId: "550e8400-e29b-41d4-a716-446655440000",
          title: "Warehouse Sessions Vol. 12",
          venue: "High Ultra Lounge",
          date: new Date("2024-12-15T22:00:00Z"),
        },
        {
          id: "850e8400-e29b-41d4-a716-446655440001",
          artistId: "550e8400-e29b-41d4-a716-446655440001",
          title: "Minimal Techno Night",
          venue: "Underground Club",
          date: new Date("2024-12-18T21:00:00Z"),
        },
        {
          id: "850e8400-e29b-41d4-a716-446655440002",
          artistId: "550e8400-e29b-41d4-a716-446655440002",
          title: "Acid House Revival",
          venue: "Phoenix Marketcity",
          date: new Date("2024-12-22T20:00:00Z"),
        },
        {
          id: "850e8400-e29b-41d4-a716-446655440003",
          artistId: "550e8400-e29b-41d4-a716-446655440001",
          title: "New Year Underground",
          venue: "Secret Location",
          date: new Date("2024-12-31T23:00:00Z"),
        },
        {
          id: "850e8400-e29b-41d4-a716-446655440004",
          artistId: "550e8400-e29b-41d4-a716-446655440000",
          title: "Bassline Breakdown",
          venue: "Toit Brewpub",
          date: new Date("2025-01-05T21:30:00Z"),
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedGigs.length} gigs`);

    // Insert news items
    const insertedNewsItems = await db
      .insert(newsItems)
      .values([
        {
          id: "950e8400-e29b-41d4-a716-446655440000",
          source: "Underground India",
          url: "https://underground-india.com/bangalore-licensing",
          title: "Bangalore's Underground Venues Face New Licensing Challenges",
          summary: "Local authorities implement stricter sound regulations affecting underground techno venues across the city's electronic music scene.",
          publishedAt: new Date("2024-12-10T08:00:00Z"),
          tags: ["bangalore", "venues", "regulation"],
        },
        {
          id: "950e8400-e29b-41d4-a716-446655440001",
          source: "Techno Times",
          url: "https://techno-times.com/minimal-movement",
          title: "The Minimal Techno Movement Gains Momentum in India",
          summary: "Exploring the rise of minimal techno in Indian underground circles and its impact on the local scene.",
          publishedAt: new Date("2024-12-09T12:00:00Z"),
          tags: ["minimal techno", "india", "underground"],
        },
        {
          id: "950e8400-e29b-41d4-a716-446655440002",
          source: "Electronic Underground",
          url: "https://electronic-underground.com/acid-revival",
          title: "Acid House Revival Sweeps Through Bangalore Clubs",
          summary: "A new generation discovers the hypnotic sounds of acid house in Bangalore's underground venues.",
          publishedAt: new Date("2024-12-08T15:30:00Z"),
          tags: ["acid house", "bangalore", "revival"],
        },
        {
          id: "950e8400-e29b-41d4-a716-446655440003",
          source: "Bass Culture",
          url: "https://bass-culture.com/dj-equipment",
          title: "Essential DJ Equipment for Underground Venues",
          summary: "A comprehensive guide to setting up professional DJ equipment in underground and alternative venues.",
          publishedAt: new Date("2024-12-07T10:00:00Z"),
          tags: ["dj equipment", "venues", "technical"],
        },
        {
          id: "950e8400-e29b-41d4-a716-446655440004",
          source: "Scene Report",
          url: "https://scene-report.com/community-growth",
          title: "Underground Communities: Building Authentic Music Scenes",
          summary: "How grassroots electronic music communities are fostering authentic underground culture.",
          publishedAt: new Date("2024-12-06T14:00:00Z"),
          tags: ["community", "underground", "culture"],
        },
        {
          id: "950e8400-e29b-41d4-a716-446655440005",
          source: "Techno News",
          url: "https://techno-news.com/artist-spotlight",
          title: "Rising Artists in Bangalore's Electronic Scene",
          summary: "Spotlight on emerging talent shaping the future of electronic music in Bangalore.",
          publishedAt: new Date("2024-12-05T11:00:00Z"),
          tags: ["artists", "bangalore", "emerging"],
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedNewsItems.length} news items`);

    // Insert some reactions
    const insertedReactions = await db
      .insert(reactions)
      .values([
        {
          postId: "650e8400-e29b-41d4-a716-446655440000",
          userId: "550e8400-e29b-41d4-a716-446655440001",
          kind: "fire",
        },
        {
          postId: "650e8400-e29b-41d4-a716-446655440000",
          userId: "550e8400-e29b-41d4-a716-446655440002",
          kind: "bass",
        },
        {
          postId: "650e8400-e29b-41d4-a716-446655440001",
          userId: "550e8400-e29b-41d4-a716-446655440000",
          kind: "love",
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedReactions.length} reactions`);

    // Insert some comments
    const insertedComments = await db
      .insert(comments)
      .values([
        {
          postId: "650e8400-e29b-41d4-a716-446655440000",
          authorId: "550e8400-e29b-41d4-a716-446655440001",
          body: "That acid breakdown was insane! The whole floor was moving as one.",
        },
        {
          postId: "650e8400-e29b-41d4-a716-446655440001",
          authorId: "550e8400-e29b-41d4-a716-446655440000",
          body: "Can't wait to hear this! Your minimal stuff always hits different.",
        },
      ])
      .returning();

    console.log(`✅ Inserted ${insertedComments.length} comments`);

    console.log("🎉 Database seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  } finally {
    await client.end();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seed();
}

export { seed };
