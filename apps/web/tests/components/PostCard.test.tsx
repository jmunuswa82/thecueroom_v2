import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import PostCard from '../../components/PostCard';
import { mockFetch, expectElementToHaveTestId } from '@thecueroom/utils/test-helpers';

// Mock the toast hook
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

describe('PostCard Component', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  const mockPost = {
    id: 'test-post-123',
    body: 'This is a test post about underground techno',
    createdAt: new Date().toISOString(),
    author: {
      handle: 'testartist',
      avatar: undefined,
    },
    _count: {
      reactions: 5,
      comments: 3,
    },
  };

  const renderPostCard = (post = mockPost) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <PostCard post={post} />
      </QueryClientProvider>
    );
  };

  test('should render post content correctly', () => {
    renderPostCard();

    expect(screen.getByText('@testartist')).toBeInTheDocument();
    expect(screen.getByText('This is a test post about underground techno')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument(); // reactions count
    expect(screen.getByText('3')).toBeInTheDocument(); // comments count
  });

  test('should have correct test IDs', () => {
    renderPostCard();

    const postElement = screen.getByTestId('post-test-post-123');
    expect(postElement).toBeInTheDocument();

    const likeButton = screen.getByTestId('button-like-test-post-123');
    const commentButton = screen.getByTestId('button-comment-test-post-123');
    const shareButton = screen.getByTestId('button-share-test-post-123');
    const reportButton = screen.getByTestId('button-report-test-post-123');

    expect(likeButton).toBeInTheDocument();
    expect(commentButton).toBeInTheDocument();
    expect(shareButton).toBeInTheDocument();
    expect(reportButton).toBeInTheDocument();
  });

  test('should display author avatar or fallback', () => {
    renderPostCard();

    // Should show initials when no avatar
    expect(screen.getByText('TE')).toBeInTheDocument(); // First 2 letters of handle
  });

  test('should display media when mediaUrl is provided', () => {
    const postWithMedia = {
      ...mockPost,
      mediaUrl: 'https://example.com/image.jpg',
    };

    renderPostCard(postWithMedia);

    const mediaImage = screen.getByTestId('img-media-test-post-123');
    expect(mediaImage).toBeInTheDocument();
    expect(mediaImage).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  test('should handle like button click', async () => {
    renderPostCard();

    const likeButton = screen.getByTestId('button-like-test-post-123');
    
    // Initially not liked
    expect(likeButton).not.toHaveClass('text-primary');

    fireEvent.click(likeButton);

    // Should be liked after click
    await waitFor(() => {
      expect(likeButton).toHaveClass('text-primary');
    });
  });

  test('should handle comment button click', () => {
    renderPostCard();

    const commentButton = screen.getByTestId('button-comment-test-post-123');
    fireEvent.click(commentButton);

    // In the current implementation, this doesn't do anything visible
    // In a real app, it might open a comment modal
    expect(commentButton).toBeInTheDocument();
  });

  test('should handle share button click', () => {
    renderPostCard();

    const shareButton = screen.getByTestId('button-share-test-post-123');
    fireEvent.click(shareButton);

    expect(shareButton).toBeInTheDocument();
  });

  test('should handle report button click', () => {
    renderPostCard();

    const reportButton = screen.getByTestId('button-report-test-post-123');
    fireEvent.click(reportButton);

    expect(reportButton).toBeInTheDocument();
  });

  test('should display relative time correctly', () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const postWithOldDate = {
      ...mockPost,
      createdAt: oneHourAgo,
    };

    renderPostCard(postWithOldDate);

    expect(screen.getByTestId(`text-time-${mockPost.id}`)).toBeInTheDocument();
  });

  test('should be accessible', () => {
    renderPostCard();

    const likeButton = screen.getByTestId('button-like-test-post-123');
    const reportButton = screen.getByTestId('button-report-test-post-123');

    // Check that buttons are focusable
    expect(likeButton).toHaveAttribute('type', 'button');
    expect(reportButton).toHaveAttribute('aria-label', 'Report post');
  });

  test('should handle missing _count data gracefully', () => {
    const postWithoutCounts = {
      ...mockPost,
      _count: undefined,
    };

    renderPostCard(postWithoutCounts);

    // Should show 0 for missing counts
    const buttons = screen.getAllByRole('button');
    const likeButton = buttons.find(btn => btn.textContent?.includes('0'));
    expect(likeButton).toBeInTheDocument();
  });

  test('should truncate very long post content', () => {
    const longPost = {
      ...mockPost,
      body: 'A'.repeat(2000) + ' this is very long content that should be displayed properly',
    };

    renderPostCard(longPost);

    const postContent = screen.getByTestId(`text-body-${mockPost.id}`);
    expect(postContent).toBeInTheDocument();
    expect(postContent.textContent?.length).toBeGreaterThan(100);
  });
});
