import { test, expect } from '@playwright/test';

const mockApiResponse = {
  shopperState: {
    persona: 'cart_abandoner',
    confidence: 95,
    evidence: ['Added Winter Parka to cart', 'Triggered exit intent'],
    recommendedNudge: {
      actionType: 'show_modal',
      copy: "Don't leave without your Winter Parka! Get 10% off today.",
      reasoning: 'User showed high intent by adding an expensive item but tried to leave.'
    }
  }
};

test.describe('Ecommerce Personalization Rules Engine', () => {

  test.beforeEach(async ({ page }) => {
    // Intercept the API route and mock the response
    await page.route('/api/classify', async route => {
      // Simulate network delay if needed, but we resolve immediately for testing 
      // the post-resolve state, or delay slightly to test the loading state
      await new Promise(resolve => setTimeout(resolve, 200));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockApiResponse)
      });
    });

    await page.goto('/');
  });

  test('Test Case 1 & 2: Debounce Validation and UI Skeleton State', async ({ page }) => {
    // We will measure time to ensure debounce is respected
    let apiCallCount = 0;
    page.on('request', request => {
      if (request.url().includes('/api/classify')) {
        apiCallCount++;
      }
    });

    // Locate simulation buttons
    const addToCartBtn = page.locator('button', { hasText: 'Add to Cart' });
    const viewProductBtn = page.locator('button', { hasText: 'View Product' });

    // Ensure no skeleton loaders are present initially in the Persona card 
    // (excluding the Active Stream pulse indicator)
    const skeletonLoader = page.locator('.bg-surface-container-highest.animate-pulse').first();
    await expect(skeletonLoader).toBeHidden();

    // Perform rapid sequence of clicks
    const startTime = Date.now();
    await viewProductBtn.click();
    await addToCartBtn.click();
    await viewProductBtn.click();
    await addToCartBtn.click();

    // Assert event feed updates instantly (4 items should appear)
    const timelineItems = page.locator('.timeline-item');
    await expect(timelineItems).toHaveCount(4);

    // Assert that the API hasn't been called yet (due to debounce)
    expect(apiCallCount).toBe(0);
    // Skeleton should still be hidden because debounce is active
    await expect(skeletonLoader).toBeHidden();

    // Test Case 2: Assert skeleton state mounts precisely when API request is initiated
    // The debounce timer is 1000ms. We wait for the request.
    const requestPromise = page.waitForRequest(req => req.url().includes('/api/classify'));
    
    // As soon as the request fires, the skeleton should be visible
    await requestPromise;
    const elapsedTime = Date.now() - startTime;
    
    // Assert the debounce timer worked (should be roughly ~1000ms after the LAST click)
    // We allow a small buffer for playwright execution time
    expect(elapsedTime).toBeGreaterThanOrEqual(1000);
    expect(apiCallCount).toBe(1);

    // The skeleton loaders should now be visible in the DOM
    await expect(skeletonLoader).toBeVisible();
  });

  test('Test Case 3: AI Data Binding Verification', async ({ page }) => {
    // Trigger the flow
    const exitIntentBtn = page.locator('button', { hasText: 'Trigger Exit Intent' });
    await exitIntentBtn.click();

    // Wait for the mocked API response to resolve
    await page.waitForResponse(res => res.url().includes('/api/classify') && res.status() === 200);

    // Assert the skeleton loader unmounts
    const skeletonLoader = page.locator('.bg-surface-container-highest.animate-pulse').first();
    await expect(skeletonLoader).toBeHidden();

    // Assert the mocked persona badge is rendered properly (mapped from cart_abandoner to CART ABANDONER)
    await expect(page.locator('text=CART ABANDONER')).toBeVisible();

    // Assert confidence score is rendered
    await expect(page.locator('text=95%')).toBeVisible();

    // Assert the recommended nudge copy is rendered
    await expect(page.locator("text=Don't leave without your Winter Parka! Get 10% off today.")).toBeVisible();

    // Assert the recommended nudge reasoning is rendered
    await expect(page.locator('text=User showed high intent by adding an expensive item but tried to leave.')).toBeVisible();
  });

});
