import { pgTable, text, varchar, timestamp, boolean, integer, jsonb, uuid, pgEnum, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["artist", "admin"]);
export const reactionKindEnum = pgEnum("reaction_kind", ["like", "love", "fire", "bass"]);
export const reportStatusEnum = pgEnum("report_status", ["pending", "resolved", "dismissed"]);
export const entityTypeEnum = pgEnum("entity_type", ["post", "comment", "user"]);

// Users table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  handle: varchar("handle", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("artist"),
  verified: boolean("verified").notNull().default(false),
  bio: text("bio"),
  links: jsonb("links").$type<string[]>().default([]),
  genres: jsonb("genres").$type<string[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Posts table
export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorId: uuid("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  mediaUrl: text("media_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Comments table
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Reactions table
export const reactions = pgTable("reactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: reactionKindEnum("kind").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  // Unique constraint to prevent duplicate reactions
  uniqueReaction: uniqueIndex("unique_user_post_reaction").on(table.postId, table.userId, table.kind),
}));

// Memes table
export const memes = pgTable("memes", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  prompt: text("prompt").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Playlists table
export const playlists = pgTable("playlists", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  platform: varchar("platform", { length: 50 }).notNull().default("spotify"),
  url: text("url").notNull(),
  weekOf: timestamp("week_of").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Tracks table
export const tracks = pgTable("tracks", {
  id: uuid("id").primaryKey().defaultRandom(),
  playlistId: uuid("playlist_id").notNull().references(() => playlists.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  url: text("url"),
  position: integer("position").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Gigs table
export const gigs = pgTable("gigs", {
  id: uuid("id").primaryKey().defaultRandom(),
  artistId: uuid("artist_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  venue: varchar("venue", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }).notNull().default("Bangalore"),
  date: timestamp("date").notNull(),
  url: text("url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// News items table
export const newsItems = pgTable("news_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  source: varchar("source", { length: 255 }).notNull(),
  url: text("url").notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  summary: text("summary"),
  publishedAt: timestamp("published_at").notNull(),
  tags: jsonb("tags").$type<string[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Reports table
export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  entityType: entityTypeEnum("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  reporterId: uuid("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: varchar("reason", { length: 255 }).notNull(),
  description: text("description"),
  status: reportStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  comments: many(comments),
  reactions: many(reactions),
  memes: many(memes),
  gigs: many(gigs),
  reports: many(reports),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  comments: many(comments),
  reactions: many(reactions),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
}));

export const reactionsRelations = relations(reactions, ({ one }) => ({
  post: one(posts, {
    fields: [reactions.postId],
    references: [posts.id],
  }),
  user: one(users, {
    fields: [reactions.userId],
    references: [users.id],
  }),
}));

export const memesRelations = relations(memes, ({ one }) => ({
  owner: one(users, {
    fields: [memes.ownerId],
    references: [users.id],
  }),
}));

export const playlistsRelations = relations(playlists, ({ many }) => ({
  tracks: many(tracks),
}));

export const tracksRelations = relations(tracks, ({ one }) => ({
  playlist: one(playlists, {
    fields: [tracks.playlistId],
    references: [playlists.id],
  }),
}));

export const gigsRelations = relations(gigs, ({ one }) => ({
  artist: one(users, {
    fields: [gigs.artistId],
    references: [users.id],
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
  }),
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  passwordHash: true,
  role: true,
  createdAt: true,
  updatedAt: true,
});

export const selectUserSchema = createSelectSchema(users);

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectPostSchema = createSelectSchema(posts);

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectCommentSchema = createSelectSchema(comments);

export const insertReactionSchema = createInsertSchema(reactions).omit({
  id: true,
  createdAt: true,
});

export const selectReactionSchema = createSelectSchema(reactions);

export const insertMemeSchema = createInsertSchema(memes).omit({
  id: true,
  createdAt: true,
});

export const selectMemeSchema = createSelectSchema(memes);

export const insertPlaylistSchema = createInsertSchema(playlists).omit({
  id: true,
  createdAt: true,
});

export const selectPlaylistSchema = createSelectSchema(playlists);

export const insertTrackSchema = createInsertSchema(tracks).omit({
  id: true,
  createdAt: true,
});

export const selectTrackSchema = createSelectSchema(tracks);

export const insertGigSchema = createInsertSchema(gigs).omit({
  id: true,
  createdAt: true,
});

export const selectGigSchema = createSelectSchema(gigs);

export const insertNewsItemSchema = createInsertSchema(newsItems).omit({
  id: true,
  createdAt: true,
});

export const selectNewsItemSchema = createSelectSchema(newsItems);

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export const selectReportSchema = createSelectSchema(reports);

// Types
export type User = z.infer<typeof selectUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Post = z.infer<typeof selectPostSchema>;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Comment = z.infer<typeof selectCommentSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Reaction = z.infer<typeof selectReactionSchema>;
export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Meme = z.infer<typeof selectMemeSchema>;
export type InsertMeme = z.infer<typeof insertMemeSchema>;
export type Playlist = z.infer<typeof selectPlaylistSchema>;
export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type Track = z.infer<typeof selectTrackSchema>;
export type InsertTrack = z.infer<typeof insertTrackSchema>;
export type Gig = z.infer<typeof selectGigSchema>;
export type InsertGig = z.infer<typeof insertGigSchema>;
export type NewsItem = z.infer<typeof selectNewsItemSchema>;
export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;
export type Report = z.infer<typeof selectReportSchema>;
export type InsertReport = z.infer<typeof insertReportSchema>;
