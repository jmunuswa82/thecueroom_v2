import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { validateEnv } from "@thecueroom/config/env";
import * as schema from "./index";

const env = validateEnv(process.env);

let globalClient: postgres.Sql | null = null;

export function getDatabase() {
  if (!globalClient) {
    globalClient = postgres(env.DATABASE_URL);
  }
  return drizzle(globalClient, { schema });
}

export async function closeDatabase() {
  if (globalClient) {
    await globalClient.end();
    globalClient = null;
  }
}

// Row Level Security policy helpers
export const rls = {
  // Users can only see verified artists and admins
  users: {
    select: `verified = true OR role = 'admin'`,
    insert: `false`, // Only through admin approval
    update: `id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Posts are visible to all verified users, only authors can edit
  posts: {
    select: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    insert: `author_id = auth.uid() AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    update: `author_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `author_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Comments follow similar rules to posts
  comments: {
    select: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    insert: `author_id = auth.uid() AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    update: `author_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `author_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Reactions are user-specific
  reactions: {
    select: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    insert: `user_id = auth.uid() AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    update: `user_id = auth.uid()`,
    delete: `user_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Memes are owned by users
  memes: {
    select: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    insert: `owner_id = auth.uid() AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    update: `owner_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `owner_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Gigs are managed by artists or admins
  gigs: {
    select: `TRUE`, // Public visibility for Bangalore gigs
    insert: `artist_id = auth.uid() AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    update: `artist_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `artist_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Playlists are admin-managed
  playlists: {
    select: `TRUE`, // Public visibility
    insert: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    update: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // News items are admin-managed
  newsItems: {
    select: `TRUE`, // Public visibility
    insert: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    update: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
  
  // Reports are for verified users to report content
  reports: {
    select: `reporter_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    insert: `reporter_id = auth.uid() AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND verified = true)`,
    update: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
    delete: `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')`,
  },
};

// Database maintenance utilities
export async function vacuum() {
  const db = getDatabase();
  await db.execute(sql`VACUUM ANALYZE`);
}

export async function getTableSizes() {
  const db = getDatabase();
  const result = await db.execute(sql`
    SELECT 
      schemaname,
      tablename,
      attname,
      n_distinct,
      correlation
    FROM pg_stats 
    WHERE schemaname = 'public'
  `);
  return result;
}

// Content validation helpers
export function validateUserInput(input: string, maxLength: number = 1000): string {
  if (!input || typeof input !== 'string') {
    throw new Error('Invalid input: must be a non-empty string');
  }
  
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error('Input cannot be empty');
  }
  
  if (trimmed.length > maxLength) {
    throw new Error(`Input too long: maximum ${maxLength} characters allowed`);
  }
  
  return trimmed;
}

export function sanitizeHandle(handle: string): string {
  if (!handle || typeof handle !== 'string') {
    throw new Error('Handle must be a non-empty string');
  }
  
  // Remove @ prefix if present
  const cleanHandle = handle.replace(/^@+/, '');
  
  // Validate format
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanHandle)) {
    throw new Error('Handle must be 3-30 characters, letters, numbers, and underscores only');
  }
  
  return cleanHandle;
}

export function validateEmail(email: string): string {
  if (!email || typeof email !== 'string') {
    throw new Error('Email must be a non-empty string');
  }
  
  const trimmed = email.trim().toLowerCase();
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    throw new Error('Invalid email format');
  }
  
  return trimmed;
}

export function validateGenres(genres: string[]): string[] {
  const allowedGenres = [
    'techno', 'house', 'deep house', 'tech house', 'minimal techno',
    'acid house', 'progressive house', 'underground', 'industrial',
    'ambient techno', 'dub techno', 'hard techno'
  ];
  
  const validGenres = genres.filter(genre => 
    allowedGenres.includes(genre.toLowerCase())
  );
  
  if (validGenres.length === 0) {
    throw new Error('At least one valid underground genre must be selected');
  }
  
  return validGenres;
}
