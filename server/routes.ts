import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertPostSchema, insertCommentSchema, insertReactionSchema, insertMemeSchema, insertPlaylistSchema, insertGigSchema, insertNewsItemSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import session from "express-session";

// Extend express session to include userId
declare module 'express-session' {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback-secret-dev-only-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
  }));

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    next();
  };

  // Auth Routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.extend({
        password: z.string().min(6, 'Password must be at least 6 characters')
      }).parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByHandle(userData.handle);
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      // Check if email already exists
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user with hashed password (role is set to 'artist' by default in schema)
      const { password, ...userDataWithoutPassword } = userData;
      const user = await storage.createUser({
        ...userDataWithoutPassword,
        passwordHash: hashedPassword,
      });
      
      // Set session
      req.session.userId = user.id;
      
      res.json({ user: { id: user.id, handle: user.handle, role: user.role, verified: user.verified } });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Registration failed' });
    }
  });
  
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { handle, password } = z.object({
        handle: z.string(),
        password: z.string()
      }).parse(req.body);
      
      const user = await storage.getUserByHandle(handle);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      // Validate password using bcrypt
      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      req.session.userId = user.id;
      res.json({ user: { id: user.id, handle: user.handle, role: user.role, verified: user.verified } });
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Login failed' });
    }
  });
  
  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ message: 'Logged out successfully' });
    });
  });
  
  app.get('/api/auth/me', requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ user: { id: user.id, handle: user.handle, role: user.role, verified: user.verified } });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get user' });
    }
  });

  // Posts Routes
  app.get('/api/posts', requireAuth, async (req, res) => {
    try {
      const posts = await storage.getPosts(req.session.userId!);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch posts' });
    }
  });
  
  app.post('/api/posts', requireAuth, async (req, res) => {
    try {
      const postData = insertPostSchema.parse({
        ...req.body,
        authorId: req.session.userId
      });
      
      const post = await storage.createPost(postData);
      res.status(201).json(post);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create post' });
    }
  });
  
  app.get('/api/posts/:id', requireAuth, async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id, req.session.userId!);
      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch post' });
    }
  });

  // Comments Routes
  app.get('/api/posts/:postId/comments', async (req, res) => {
    try {
      const comments = await storage.getCommentsByPost(req.params.postId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch comments' });
    }
  });
  
  app.post('/api/posts/:postId/comments', requireAuth, async (req, res) => {
    try {
      const commentData = insertCommentSchema.parse({
        ...req.body,
        postId: req.params.postId,
        authorId: req.session.userId
      });
      
      const comment = await storage.createComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create comment' });
    }
  });

  // Reactions Routes
  app.get('/api/posts/:postId/reactions', async (req, res) => {
    try {
      const reactions = await storage.getReactionsByPost(req.params.postId);
      res.json(reactions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch reactions' });
    }
  });
  
  app.post('/api/posts/:postId/reactions', requireAuth, async (req, res) => {
    try {
      const { kind } = z.object({
        kind: z.enum(['like', 'love', 'fire', 'bass'])
      }).parse(req.body);
      
      const result = await storage.toggleReaction(
        req.params.postId,
        req.session.userId!,
        kind
      );
      
      if (result.created) {
        res.status(201).json({ 
          message: 'Reaction added', 
          reaction: result.reaction,
          created: true 
        });
      } else {
        res.status(200).json({ 
          message: 'Reaction removed', 
          created: false 
        });
      }
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to toggle reaction' });
    }
  });

  // Memes Routes
  app.get('/api/memes', async (req, res) => {
    try {
      const memes = await storage.getMemes();
      res.json(memes);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch memes' });
    }
  });
  
  app.post('/api/memes', requireAuth, async (req, res) => {
    try {
      const memeData = insertMemeSchema.parse({
        ...req.body,
        ownerId: req.session.userId
      });
      
      const meme = await storage.createMeme(memeData);
      res.status(201).json(meme);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create meme' });
    }
  });

  // Playlists Routes
  app.get('/api/playlists', async (req, res) => {
    try {
      const playlists = await storage.getPlaylists();
      res.json(playlists);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch playlists' });
    }
  });
  
  app.post('/api/playlists', requireAuth, async (req, res) => {
    try {
      const playlistData = insertPlaylistSchema.parse(req.body);
      const playlist = await storage.createPlaylist(playlistData);
      res.status(201).json(playlist);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create playlist' });
    }
  });

  // Gigs Routes
  app.get('/api/gigs', async (req, res) => {
    try {
      const gigs = await storage.getGigs();
      res.json(gigs);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch gigs' });
    }
  });
  
  app.get('/api/gigs/artist/:artistId', async (req, res) => {
    try {
      const gigs = await storage.getGigsByArtist(req.params.artistId);
      res.json(gigs);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch artist gigs' });
    }
  });
  
  app.post('/api/gigs', requireAuth, async (req, res) => {
    try {
      const gigData = insertGigSchema.parse({
        ...req.body,
        artistId: req.session.userId
      });
      
      const gig = await storage.createGig(gigData);
      res.status(201).json(gig);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create gig' });
    }
  });

  // News Routes
  app.get('/api/news', async (req, res) => {
    try {
      const news = await storage.getNews();
      res.json(news);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch news' });
    }
  });
  
  app.post('/api/news', requireAuth, async (req, res) => {
    try {
      // Only admins can create news items
      const user = await storage.getUser(req.session.userId!);
      if (user?.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }
      
      const newsData = insertNewsItemSchema.parse(req.body);
      const newsItem = await storage.createNewsItem(newsData);
      res.status(201).json(newsItem);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create news item' });
    }
  });

  // User Profile Routes
  app.get('/api/users/:handle', async (req, res) => {
    try {
      const user = await storage.getUserByHandle(req.params.handle);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Return public user data (exclude sensitive information)
      const publicUser = {
        id: user.id,
        handle: user.handle,
        role: user.role,
        verified: user.verified,
        bio: user.bio,
        links: user.links,
        genres: user.genres,
        createdAt: user.createdAt
      };
      
      res.json(publicUser);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user profile' });
    }
  });

  app.put('/api/users/profile', requireAuth, async (req, res) => {
    try {
      const updateData = z.object({
        bio: z.string().optional(),
        links: z.array(z.string()).optional(),
        genres: z.array(z.string()).optional()
      }).parse(req.body);
      
      const user = await storage.updateUser(req.session.userId!, updateData);
      
      // Return updated public user data
      const publicUser = {
        id: user.id,
        handle: user.handle,
        role: user.role,
        verified: user.verified,
        bio: user.bio,
        links: user.links,
        genres: user.genres,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
      
      res.json(publicUser);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to update profile' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
