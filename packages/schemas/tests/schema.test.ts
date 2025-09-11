import { describe, test, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { createTestDb, cleanupTestDb, createMockUser, createMockPost } from '../src/test-utils';
import { users, posts, reactions, comments } from '../src/index';
import { eq } from 'drizzle-orm';

describe('Database Schema Tests', () => {
  const db = createTestDb();

  beforeEach(async () => {
    await cleanupTestDb(db);
  });

  afterAll(async () => {
    await cleanupTestDb(db);
  });

  describe('Users Table', () => {
    test('should create a user with valid data', async () => {
      const mockUser = createMockUser();
      
      const result = await db.insert(users).values(mockUser).returning();
      
      expect(result).toHaveLength(1);
      expect(result[0].handle).toBe(mockUser.handle);
      expect(result[0].email).toBe(mockUser.email);
      expect(result[0].verified).toBe(true);
    });

    test('should enforce unique handle constraint', async () => {
      const mockUser = createMockUser();
      
      await db.insert(users).values(mockUser);
      
      await expect(
        db.insert(users).values({ ...mockUser, email: 'different@email.com' })
      ).rejects.toThrow();
    });

    test('should enforce unique email constraint', async () => {
      const mockUser = createMockUser();
      
      await db.insert(users).values(mockUser);
      
      await expect(
        db.insert(users).values({ ...mockUser, handle: 'differenthandle' })
      ).rejects.toThrow();
    });

    test('should have default values for role and verified', async () => {
      const result = await db.insert(users).values({
        handle: 'testuser',
        email: 'test@example.com',
      }).returning();
      
      expect(result[0].role).toBe('artist');
      expect(result[0].verified).toBe(false);
    });
  });

  describe('Posts Table', () => {
    test('should create a post with valid data', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      
      const result = await db.insert(posts).values(mockPost).returning();
      
      expect(result).toHaveLength(1);
      expect(result[0].body).toBe(mockPost.body);
      expect(result[0].authorId).toBe(createdUser[0].id);
    });

    test('should cascade delete when user is deleted', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      
      await db.insert(posts).values(mockPost);
      
      // Delete user
      await db.delete(users).where(eq(users.id, createdUser[0].id));
      
      // Check that post was also deleted
      const remainingPosts = await db.select().from(posts);
      expect(remainingPosts).toHaveLength(0);
    });
  });

  describe('Reactions Table', () => {
    test('should create a reaction with valid data', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      const createdPost = await db.insert(posts).values(mockPost).returning();
      
      const reaction = await db.insert(reactions).values({
        postId: createdPost[0].id,
        userId: createdUser[0].id,
        kind: 'like',
      }).returning();
      
      expect(reaction).toHaveLength(1);
      expect(reaction[0].kind).toBe('like');
    });

    test('should allow multiple reactions from different users', async () => {
      const mockUser1 = createMockUser();
      const mockUser2 = { ...createMockUser(), handle: 'user2', email: 'user2@example.com' };
      
      const createdUser1 = await db.insert(users).values(mockUser1).returning();
      const createdUser2 = await db.insert(users).values(mockUser2).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser1[0].id,
      };
      const createdPost = await db.insert(posts).values(mockPost).returning();
      
      await db.insert(reactions).values({
        postId: createdPost[0].id,
        userId: createdUser1[0].id,
        kind: 'like',
      });
      
      await db.insert(reactions).values({
        postId: createdPost[0].id,
        userId: createdUser2[0].id,
        kind: 'fire',
      });
      
      const allReactions = await db.select().from(reactions);
      expect(allReactions).toHaveLength(2);
    });
  });

  describe('Comments Table', () => {
    test('should create a comment with valid data', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      const createdPost = await db.insert(posts).values(mockPost).returning();
      
      const comment = await db.insert(comments).values({
        postId: createdPost[0].id,
        authorId: createdUser[0].id,
        body: 'Great post!',
      }).returning();
      
      expect(comment).toHaveLength(1);
      expect(comment[0].body).toBe('Great post!');
    });

    test('should cascade delete when post is deleted', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      const createdPost = await db.insert(posts).values(mockPost).returning();
      
      await db.insert(comments).values({
        postId: createdPost[0].id,
        authorId: createdUser[0].id,
        body: 'Great post!',
      });
      
      // Delete post
      await db.delete(posts).where(eq(posts.id, createdPost[0].id));
      
      // Check that comment was also deleted
      const remainingComments = await db.select().from(comments);
      expect(remainingComments).toHaveLength(0);
    });
  });

  describe('Data Relationships', () => {
    test('should correctly join users with their posts', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();
      
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      await db.insert(posts).values(mockPost);
      
      const postsWithAuthors = await db
        .select({
          postId: posts.id,
          postBody: posts.body,
          authorHandle: users.handle,
        })
        .from(posts)
        .leftJoin(users, eq(posts.authorId, users.id));
      
      expect(postsWithAuthors).toHaveLength(1);
      expect(postsWithAuthors[0].authorHandle).toBe(mockUser.handle);
    });
  });
});
