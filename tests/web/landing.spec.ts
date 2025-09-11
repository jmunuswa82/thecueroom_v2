import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the main navigation', async ({ page }) => {
    // Check that the logo and brand name are visible
    await expect(page.locator('text=thecueRoom')).toBeVisible();
    
    // Check navigation links
    await expect(page.locator('nav').getByRole('link', { name: 'Feed' })).toBeVisible();
    await expect(page.locator('nav').getByRole('link', { name: 'Creative' })).toBeVisible();
    await expect(page.locator('nav').getByRole('link', { name: 'Gigs' })).toBeVisible();
    await expect(page.locator('nav').getByRole('link', { name: 'Playlists' })).toBeVisible();
    await expect(page.locator('nav').getByRole('link', { name: 'Admin' })).toBeVisible();
  });

  test('should display the hero section with correct content', async ({ page }) => {
    // Check hero title
    await expect(page.locator('h1')).toContainText('Underground');
    await expect(page.locator('h1')).toContainText('Techno/House');
    await expect(page.locator('h1')).toContainText('Community');
    
    // Check hero description
    await expect(page.locator('text=Closed artist collective based in Bangalore')).toBeVisible();
    
    // Check CTA buttons
    await expect(page.getByTestId('button-request-access')).toBeVisible();
    await expect(page.getByTestId('button-explore-feed')).toBeVisible();
  });

  test('should display the community feed section', async ({ page }) => {
    // Check feed header
    await expect(page.locator('h2', { hasText: 'Community Feed' })).toBeVisible();
    await expect(page.getByTestId('button-create-post')).toBeVisible();
    
    // Wait for posts to load and check if they're displayed
    await page.waitForSelector('[data-testid^="post-"]', { timeout: 10000 });
    
    // Check that at least one post is visible
    const posts = page.locator('[data-testid^="post-"]');
    await expect(posts.first()).toBeVisible();
  });

  test('should display the sidebar with gigs and playlists', async ({ page }) => {
    // Check Gig Radar section
    await expect(page.locator('h3', { hasText: 'Gig Radar - Bangalore' })).toBeVisible();
    
    // Check Weekly Playlists section
    await expect(page.locator('h3', { hasText: 'Weekly Playlists' })).toBeVisible();
    
    // Check AI Meme Creator section
    await expect(page.locator('h3', { hasText: 'AI Meme Creator' })).toBeVisible();
    await expect(page.getByTestId('input-meme-prompt')).toBeVisible();
    await expect(page.getByTestId('button-generate-meme')).toBeVisible();
  });

  test('should have proper accessibility features', async ({ page }) => {
    // Check that the page has a proper title
    await expect(page).toHaveTitle(/TheCueRoom/);
    
    // Check that navigation has proper aria labels
    await expect(page.locator('nav[aria-label="Main navigation"]')).toBeVisible();
    
    // Check that buttons have proper labels
    await expect(page.getByTestId('button-notifications')).toHaveAttribute('aria-label', 'Notifications');
    await expect(page.getByTestId('button-profile')).toHaveAttribute('aria-label', 'Profile');
  });

  test('should display mobile navigation on small screens', async ({ page }) => {
    // Resize to mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check that mobile navigation is visible
    await expect(page.locator('nav').filter({ hasText: 'Feed' }).last()).toBeVisible();
    await expect(page.getByTestId('nav-feed')).toBeVisible();
    await expect(page.getByTestId('nav-create')).toBeVisible();
    await expect(page.getByTestId('nav-gigs')).toBeVisible();
    await expect(page.getByTestId('nav-music')).toBeVisible();
    await expect(page.getByTestId('nav-profile')).toBeVisible();
  });

  test('should handle post creation flow', async ({ page }) => {
    // Click create post button
    await page.getByTestId('button-create-post').click();
    
    // Check that modal opens
    await expect(page.locator('text=Create New Post')).toBeVisible();
    
    // Fill in post content
    await page.getByTestId('textarea-post-body').fill('Test post from Playwright');
    
    // Submit post
    await page.getByTestId('button-submit-post').click();
    
    // Check that modal closes (wait for it to disappear)
    await expect(page.locator('text=Create New Post')).not.toBeVisible({ timeout: 5000 });
  });

  test('should handle post interactions', async ({ page }) => {
    // Wait for posts to load
    await page.waitForSelector('[data-testid^="post-"]', { timeout: 10000 });
    
    const firstPost = page.locator('[data-testid^="post-"]').first();
    await expect(firstPost).toBeVisible();
    
    // Test like functionality
    const likeButton = firstPost.locator('[data-testid^="button-like-"]');
    await likeButton.click();
    
    // Test comment functionality
    const commentButton = firstPost.locator('[data-testid^="button-comment-"]');
    await commentButton.click();
    
    // Test share functionality  
    const shareButton = firstPost.locator('[data-testid^="button-share-"]');
    await shareButton.click();
  });

  test('should navigate to different sections', async ({ page }) => {
    // Test navigation to feed page
    await page.locator('nav').getByRole('link', { name: 'Feed' }).click();
    await expect(page).toHaveURL(/\/feed/);
    
    // Navigate back to home
    await page.goto('/');
    
    // Test navigation to creative page
    await page.locator('nav').getByRole('link', { name: 'Creative' }).click();
    await expect(page).toHaveURL(/\/creative/);
    
    // Navigate back to home
    await page.goto('/');
    
    // Test navigation to gigs page
    await page.locator('nav').getByRole('link', { name: 'Gigs' }).click();
    await expect(page).toHaveURL(/\/gigs/);
    
    // Navigate back to home
    await page.goto('/');
    
    // Test navigation to playlists page
    await page.locator('nav').getByRole('link', { name: 'Playlists' }).click();
    await expect(page).toHaveURL(/\/playlists/);
  });

  test('should handle meme generation in sidebar', async ({ page }) => {
    // Fill in meme prompt
    await page.getByTestId('input-meme-prompt').fill('When the bass drops at 3AM');
    
    // Click generate button
    await page.getByTestId('button-generate-meme').click();
    
    // Check that button shows loading state
    await expect(page.getByTestId('button-generate-meme')).toContainText('Generating...');
    
    // Note: In a real test, you'd wait for the meme to be generated
    // For now, we just check that the loading state is shown
  });
});

test.describe('Admin Console', () => {
  test('should display admin console for admin users', async ({ page }) => {
    await page.goto('/admin');
    
    // Check admin console header
    await expect(page.locator('h1', { hasText: 'Admin Console' })).toBeVisible();
    
    // Check admin stats
    await expect(page.getByTestId('stat-pending-approvals')).toBeVisible();
    await expect(page.getByTestId('stat-active-reports')).toBeVisible();
    await expect(page.getByTestId('stat-verified-artists')).toBeVisible();
    await expect(page.getByTestId('stat-total-posts')).toBeVisible();
  });

  test('should handle artist verification workflow', async ({ page }) => {
    await page.goto('/admin');
    
    // Check verification queue
    await expect(page.locator('h3', { hasText: 'Artist Verification Queue' })).toBeVisible();
    
    // Look for verification requests
    const verificationRequests = page.locator('[data-testid^="verification-"]');
    
    if (await verificationRequests.count() > 0) {
      const firstRequest = verificationRequests.first();
      
      // Test approve functionality
      await firstRequest.locator('[data-testid^="button-approve-"]').click();
      
      // Test reject functionality (if there are more requests)
      if (await verificationRequests.count() > 1) {
        const secondRequest = verificationRequests.nth(1);
        await secondRequest.locator('[data-testid^="button-reject-"]').click();
      }
    }
  });

  test('should handle content reports', async ({ page }) => {
    await page.goto('/admin');
    
    // Check reports queue
    await expect(page.locator('h3', { hasText: 'Content Reports' })).toBeVisible();
    
    // Look for reports
    const reports = page.locator('[data-testid^="report-"]');
    
    if (await reports.count() > 0) {
      const firstReport = reports.first();
      
      // Test review functionality
      await firstReport.locator('[data-testid^="button-review-"]').click();
      
      // Test take action functionality
      await firstReport.locator('[data-testid^="button-action-"]').click();
    }
  });
});
