import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { createMocks } from 'node-mocks-http';
import { GET, POST } from '../../app/api/posts/route';
import { createTestDb, cleanupTestDb, createMockUser, createMockPost } from '@thecueroom/schemas/src/test-utils';
import { users, posts } from '@thecueroom/schemas';

// Mock environment variables
vi.mock('@thecueroom/config/env', () => ({
  validateEnv: () => ({
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    OPENAI_API_KEY: 'sk-test-key',
    JWT_SECRET: 'test-secret',
  }),
}));

describe('Posts API', () => {
  const db = createTestDb();

  beforeEach(async () => {
    await cleanupTestDb(db);
  });

  afterEach(async () => {
    await cleanupTestDb(db);
  });

  describe('GET /api/posts', () => {
    test('should return empty array when no posts exist', async () => {
      const { req } = createMocks({ method: 'GET' });
      const response = await GET(req as any);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toEqual([]);
    });

    test('should return posts with author details', async () => {
      // Create test user
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();

      // Create test post
      const mockPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
      };
      await db.insert(posts).values(mockPost);

      const { req } = createMocks({ method: 'GET' });
      const response = await GET(req as any);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveLength(1);
      expect(data[0]).toMatchObject({
        body: mockPost.body,
        author: {
          handle: mockUser.handle,
        },
        _count: {
          reactions: 0,
          comments: 0,
        },
      });
    });

    test('should order posts by creation date (newest first)', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();

      // Create multiple posts with different timestamps
      const oldPost = {
        ...createMockPost(),
        authorId: createdUser[0].id,
        body: 'Old post',
        createdAt: new Date('2024-01-01'),
      };

      const newPost = {
        ...createMockPost(),
        id: 'new-post-id',
        authorId: createdUser[0].id,
        body: 'New post',
        createdAt: new Date('2024-12-01'),
      };

      await db.insert(posts).values([oldPost, newPost]);

      const { req } = createMocks({ method: 'GET' });
      const response = await GET(req as any);
      const data = await response.json();

      expect(data).toHaveLength(2);
      expect(data[0].body).toBe('New post'); // Newest first
      expect(data[1].body).toBe('Old post');
    });

    test('should limit results to 20 posts', async () => {
      const mockUser = createMockUser();
      const createdUser = await db.insert(users).values(mockUser).returning();

      // Create 25 posts
      const postsToCreate = Array.from({ length: 25 }, (_, i) => ({
        ...createMockPost(),
        id: `post-${i}`,
        authorId: createdUser[0].id,
        body: `Post ${i}`,
      }));

      await db.insert(posts).values(postsToCreate);

      const { req } = createMocks({ method: 'GET' });
      const response = await GET(req as any);
      const data = await response.json();

      expect(data).toHaveLength(20); // Should be limited to 20
    });
  });

  describe('POST /api/posts', () => {
    test('should create a new post with valid data', async () => {
      const mockUser = createMockUser();
      await db.insert(users).values(mockUser);

      const { req } = createMocks({
        method: 'POST',
        body: {
          body: 'This is a test post about underground techno',
        },
      });

      const response = await POST(req as any);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data).toMatchObject({
        body: 'This is a test post about underground techno',
        authorId: mockUser.id,
      });
    });

    test('should reject empty post body', async () => {
      const { req } = createMocks({
        method: 'POST',
        body: {
          body: '',
        },
      });

      const response = await POST(req as any);

      expect(response.status).toBe(400);
    });

    test('should reject post body that is too long', async () => {
      const { req } = createMocks({
        method: 'POST',
        body: {
          body: 'A'.repeat(3000), // Too long
        },
      });

      const response = await POST(req as any);

      expect(response.status).toBe(400);
    });

    test('should handle media URL in post', async () => {
      const mockUser = createMockUser();
      await db.insert(users).values(mockUser);

      const { req } = createMocks({
        method: 'POST',
        body: {
          body: 'Check out this track',
          mediaUrl: 'https://example.com/track.mp3',
        },
      });

      const response = await POST(req as any);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.mediaUrl).toBe('https://example.com/track.mp3');
    });

    test('should handle database errors gracefully', async () => {
      // Mock database error by using invalid author ID
      const { req } = createMocks({
        method: 'POST',
        body: {
          body: 'Test post',
          authorId: 'invalid-uuid',
        },
      });

      const response = await POST(req as any);

      expect(response.status).toBe(500);
    });
  });

  describe('Content Moderation', () => {
    test('should reject posts with spam content', async () => {
      const mockUser = createMockUser();
      await db.insert(users).values(mockUser);

      const { req } = createMocks({
        method: 'POST',
        body: {
          body: 'Buy my track! Click link in bio! Cheap price!',
        },
      });

      const response = await POST(req as any);

      // Should be rejected by moderation
      expect(response.status).toBe(400);
    });

    test('should accept clean underground content', async () => {
      const mockUser = createMockUser();
      await db.insert(users).values(mockUser);

      const { req } = createMocks({
        method: 'POST',
        body: {
          body: 'Amazing underground techno session last night. The bass was incredible!',
        },
      });

      const response = await POST(req as any);

      expect(response.status).toBe(201);
    });
  });

  describe('Error Handling', () => {
    test('should handle malformed JSON', async () => {
      const { req } = createMocks({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
      });

      // Simulate malformed JSON by not providing proper body
      req.body = 'invalid json';

      const response = await POST(req as any);

      expect(response.status).toBe(400);
    });

    test('should handle missing required fields', async () => {
      const { req } = createMocks({
        method: 'POST',
        body: {
          // Missing body field
          mediaUrl: 'https://example.com/image.jpg',
        },
      });

      const response = await POST(req as any);

      expect(response.status).toBe(400);
    });
  });
});
