import { test, expect } from '@playwright/test';
import { ShopperStateSchema } from '../src/lib/schemas';

test.describe('API Integration: Ecommerce Personalization Rules Engine', () => {

  test('Live AI Schema Validation', async ({ request }) => {
    // Construct a mock array of UserEventSchema
    const mockEvents = [
      {
        id: 'evt_1',
        timestamp: new Date(Date.now() - 60000).toISOString(), // 1 minute ago
        eventType: 'page_view',
        metadata: {
          product: {
            id: 'PROD-001',
            name: 'Winter Parka',
            price: 249.99,
            sku: 'WINT-PK-BLK-L',
            category: 'Winter Apparel'
          },
          source: 'Direct',
          device: 'Desktop'
        }
      },
      {
        id: 'evt_2',
        timestamp: new Date(Date.now() - 30000).toISOString(), // 30 seconds ago
        eventType: 'add_to_cart',
        metadata: {
          product: {
            id: 'PROD-002',
            name: 'Leather Boots',
            price: 189.50,
            sku: 'BOOT-L-BRN-09',
            category: 'Winter Apparel'
          },
          source: 'Direct',
          device: 'Desktop'
        }
      },
      {
        id: 'evt_3',
        timestamp: new Date().toISOString(), // Now
        eventType: 'exit_intent',
        metadata: {
          source: 'Direct',
          device: 'Desktop'
        }
      }
    ];

    // Send a POST request to the /api/classify endpoint
    // We configured baseURL in playwright.config.ts, so we can use relative path
    // We use max timeout here since LLMs can be slow to respond
    test.setTimeout(60000); 

    const response = await request.post('/api/classify', {
      data: mockEvents,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Assert the HTTP response status is 200
    expect(response.status()).toBe(200);

    const json = await response.json();
    
    // Ensure the AI returned shopperState object
    expect(json).toHaveProperty('shopperState');

    // Strictly validate that Gemini returned the correct structure without hallucinating
    // This will throw if the schema does not match perfectly
    const parsedState = ShopperStateSchema.parse(json.shopperState);

    // Assert that the returned persona is a valid string from the enum
    const validPersonas = ['browser', 'comparer', 'discount_seeker', 'cart_abandoner', 'loyal_customer'];
    expect(validPersonas).toContain(parsedState.persona);

    // Assert confidence is a number between 0-100
    expect(typeof parsedState.confidence).toBe('number');
    expect(parsedState.confidence).toBeGreaterThanOrEqual(0);
    expect(parsedState.confidence).toBeLessThanOrEqual(100);

    // Assert recommendedNudge object is fully populated
    expect(parsedState.recommendedNudge).toBeDefined();
    expect(['show_modal', 'send_email', 'ui_highlight', 'none']).toContain(parsedState.recommendedNudge.actionType);
    expect(typeof parsedState.recommendedNudge.copy).toBe('string');
    expect(parsedState.recommendedNudge.copy.length).toBeGreaterThan(0);
    expect(typeof parsedState.recommendedNudge.reasoning).toBe('string');
    expect(parsedState.recommendedNudge.reasoning.length).toBeGreaterThan(0);
    
    // Assert evidence is returned
    expect(Array.isArray(parsedState.evidence)).toBe(true);
  });

});
