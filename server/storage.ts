import { users, posts, comments, reactions, memes, playlists, tracks, gigs, newsItems, type User, type InsertUser, type Post, type InsertPost, type Comment, type InsertComment, type Reaction, type InsertReaction, type Meme, type InsertMeme, type Playlist, type InsertPlaylist, type Track, type InsertTrack, type Gig, type InsertGig, type NewsItem, type InsertNewsItem, type Report, type InsertReport } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByHandle(handle: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser & { passwordHash: string }): Promise<User>;
  updateUser(id: string, updates: Partial<Pick<InsertUser, 'bio' | 'links' | 'genres'>>): Promise<User>;
  
  // Post operations
  getPosts(currentUserId?: string): Promise<Post[]>;
  getPost(id: string, currentUserId?: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  
  // Comment operations
  getCommentsByPost(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Reaction operations
  getReactionsByPost(postId: string): Promise<Reaction[]>;
  createReaction(reaction: InsertReaction): Promise<Reaction>;
  toggleReaction(postId: string, userId: string, kind: string): Promise<{ created: boolean; reaction?: Reaction }>;
  getUserReaction(postId: string, userId: string, kind: string): Promise<Reaction | undefined>;
  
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

  async updateUser(id: string, updates: Partial<Pick<InsertUser, 'bio' | 'links' | 'genres'>>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
  
  // Post operations
  async getPosts(currentUserId?: string): Promise<Post[]> {
    const posts = await db.query.posts.findMany({
      with: {
        author: {
          columns: {
            id: true,
            handle: true,
            role: true,
            verified: true,
            bio: true,
            genres: true
          }
        },
        comments: { 
          with: { 
            author: {
              columns: {
                id: true,
                handle: true,
                role: true,
                verified: true
              }
            }
          } 
        },
        reactions: {
          with: {
            user: {
              columns: {
                id: true,
                handle: true,
                role: true
              }
            }
          }
        }
      },
      orderBy: (posts, { desc }) => [desc(posts.createdAt)]
    });

    // Add likedByMe property if currentUserId is provided
    if (currentUserId) {
      return posts.map(post => ({
        ...post,
        likedByMe: post.reactions?.some(reaction => 
          reaction.userId === currentUserId && reaction.kind === 'like'
        ) || false
      }));
    }

    return posts;
  }
  
  async getPost(id: string, currentUserId?: string): Promise<Post | undefined> {
    const post = await db.query.posts.findFirst({
      where: (posts, { eq }) => eq(posts.id, id),
      with: {
        author: {
          columns: {
            id: true,
            handle: true,
            role: true,
            verified: true,
            bio: true,
            genres: true
          }
        },
        comments: { 
          with: { 
            author: {
              columns: {
                id: true,
                handle: true,
                role: true,
                verified: true
              }
            }
          } 
        },
        reactions: {
          with: {
            user: {
              columns: {
                id: true,
                handle: true,
                role: true
              }
            }
          }
        }
      }
    });

    if (!post) return undefined;

    // Add likedByMe property if currentUserId is provided
    if (currentUserId) {
      return {
        ...post,
        likedByMe: post.reactions?.some(reaction => 
          reaction.userId === currentUserId && reaction.kind === 'like'
        ) || false
      };
    }

    return post;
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
      with: { 
        author: {
          columns: {
            id: true,
            handle: true,
            role: true,
            verified: true
          }
        }
      },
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
      with: { 
        user: {
          columns: {
            id: true,
            handle: true,
            role: true
          }
        }
      }
    });
  }
  
  async createReaction(insertReaction: InsertReaction): Promise<Reaction> {
    const [reaction] = await db
      .insert(reactions)
      .values(insertReaction)
      .returning();
    return reaction;
  }

  async getUserReaction(postId: string, userId: string, kind: string): Promise<Reaction | undefined> {
    const [reaction] = await db
      .select()
      .from(reactions)
      .where(and(
        eq(reactions.postId, postId),
        eq(reactions.userId, userId),
        eq(reactions.kind, kind as any)
      ));
    return reaction || undefined;
  }

  async toggleReaction(postId: string, userId: string, kind: string): Promise<{ created: boolean; reaction?: Reaction }> {
    // Check if reaction already exists
    const existingReaction = await this.getUserReaction(postId, userId, kind);
    
    if (existingReaction) {
      // Delete existing reaction
      await db
        .delete(reactions)
        .where(eq(reactions.id, existingReaction.id));
      return { created: false };
    } else {
      // Create new reaction
      const [newReaction] = await db
        .insert(reactions)
        .values({
          postId,
          userId,
          kind: kind as any
        })
        .returning();
      return { created: true, reaction: newReaction };
    }
  }
  
  // Meme operations
  async getMemes(): Promise<Meme[]> {
    return await db.query.memes.findMany({
      with: { 
        owner: {
          columns: {
            id: true,
            handle: true,
            role: true,
            verified: true
          }
        }
      },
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
      with: { 
        artist: {
          columns: {
            id: true,
            handle: true,
            role: true,
            verified: true,
            bio: true
          }
        }
      },
      orderBy: (gigs, { asc }) => [asc(gigs.date)]
    });
  }
  
  async getGigsByArtist(artistId: string): Promise<Gig[]> {
    return await db.query.gigs.findMany({
      where: (gigs, { eq }) => eq(gigs.artistId, artistId),
      with: { 
        artist: {
          columns: {
            id: true,
            handle: true,
            role: true,
            verified: true,
            bio: true
          }
        }
      },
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
