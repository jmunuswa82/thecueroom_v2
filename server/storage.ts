import { users, posts, comments, reactions, memes, playlists, tracks, gigs, newsItems, type User, type InsertUser, type Post, type InsertPost, type Comment, type InsertComment, type Reaction, type InsertReaction, type Meme, type InsertMeme, type Playlist, type InsertPlaylist, type Track, type InsertTrack, type Gig, type InsertGig, type NewsItem, type InsertNewsItem, type Report, type InsertReport } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByHandle(handle: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser & { passwordHash: string }): Promise<User>;
  
  // Post operations
  getPosts(): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  
  // Comment operations
  getCommentsByPost(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Reaction operations
  getReactionsByPost(postId: string): Promise<Reaction[]>;
  createReaction(reaction: InsertReaction): Promise<Reaction>;
  
  // Meme operations
  getMemes(): Promise<Meme[]>;
  createMeme(meme: InsertMeme): Promise<Meme>;
  
  // Playlist operations
  getPlaylists(): Promise<Playlist[]>;
  createPlaylist(playlist: InsertPlaylist): Promise<Playlist>;
  
  // Gig operations
  getGigs(): Promise<Gig[]>;
  getGigsByArtist(artistId: string): Promise<Gig[]>;
  createGig(gig: InsertGig): Promise<Gig>;
  
  // News operations
  getNews(): Promise<NewsItem[]>;
  createNewsItem(news: InsertNewsItem): Promise<NewsItem>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByHandle(handle: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.handle, handle));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser & { passwordHash: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        role: 'artist' // Ensure role is always set to 'artist' for security
      } as any)
      .returning();
    return user;
  }
  
  // Post operations
  async getPosts(): Promise<Post[]> {
    return await db.query.posts.findMany({
      with: {
        author: true,
        comments: { with: { author: true } },
        reactions: true
      },
      orderBy: (posts, { desc }) => [desc(posts.createdAt)]
    });
  }
  
  async getPost(id: string): Promise<Post | undefined> {
    return await db.query.posts.findFirst({
      where: (posts, { eq }) => eq(posts.id, id),
      with: {
        author: true,
        comments: { with: { author: true } },
        reactions: true
      }
    });
  }
  
  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db
      .insert(posts)
      .values(insertPost)
      .returning();
    return post;
  }
  
  // Comment operations
  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return await db.query.comments.findMany({
      where: (comments, { eq }) => eq(comments.postId, postId),
      with: { author: true },
      orderBy: (comments, { asc }) => [asc(comments.createdAt)]
    });
  }
  
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }
  
  // Reaction operations
  async getReactionsByPost(postId: string): Promise<Reaction[]> {
    return await db.query.reactions.findMany({
      where: (reactions, { eq }) => eq(reactions.postId, postId),
      with: { user: true }
    });
  }
  
  async createReaction(insertReaction: InsertReaction): Promise<Reaction> {
    const [reaction] = await db
      .insert(reactions)
      .values(insertReaction)
      .returning();
    return reaction;
  }
  
  // Meme operations
  async getMemes(): Promise<Meme[]> {
    return await db.query.memes.findMany({
      with: { owner: true },
      orderBy: (memes, { desc }) => [desc(memes.createdAt)]
    });
  }
  
  async createMeme(insertMeme: InsertMeme): Promise<Meme> {
    const [meme] = await db
      .insert(memes)
      .values(insertMeme)
      .returning();
    return meme;
  }
  
  // Playlist operations
  async getPlaylists(): Promise<Playlist[]> {
    return await db.query.playlists.findMany({
      with: { tracks: true },
      orderBy: (playlists, { desc }) => [desc(playlists.weekOf)]
    });
  }
  
  async createPlaylist(insertPlaylist: InsertPlaylist): Promise<Playlist> {
    const [playlist] = await db
      .insert(playlists)
      .values(insertPlaylist)
      .returning();
    return playlist;
  }
  
  // Gig operations
  async getGigs(): Promise<Gig[]> {
    return await db.query.gigs.findMany({
      with: { artist: true },
      orderBy: (gigs, { asc }) => [asc(gigs.date)]
    });
  }
  
  async getGigsByArtist(artistId: string): Promise<Gig[]> {
    return await db.query.gigs.findMany({
      where: (gigs, { eq }) => eq(gigs.artistId, artistId),
      with: { artist: true },
      orderBy: (gigs, { asc }) => [asc(gigs.date)]
    });
  }
  
  async createGig(insertGig: InsertGig): Promise<Gig> {
    const [gig] = await db
      .insert(gigs)
      .values(insertGig)
      .returning();
    return gig;
  }
  
  // News operations
  async getNews(): Promise<NewsItem[]> {
    return await db.query.newsItems.findMany({
      orderBy: (newsItems, { desc }) => [desc(newsItems.publishedAt)]
    });
  }
  
  async createNewsItem(insertNews: InsertNewsItem): Promise<NewsItem> {
    const [newsItem] = await db
      .insert(newsItems)
      .values(insertNews)
      .returning();
    return newsItem;
  }
}

export const storage = new DatabaseStorage();
