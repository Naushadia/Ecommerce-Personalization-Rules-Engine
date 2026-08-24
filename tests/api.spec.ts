import { test, expect } from '@playwright/test';
import { ShopperStateSchema } from '../src/lib/schemas';

const validEvent = {
  id: 'evt_1',
  timestamp: new Date().toISOString(),
  eventType: 'page_view',
  metadata: {
    product: { id: 'PROD-001', name: 'Winter Parka', price: 249.99, sku: 'WINT-PK-BLK-L', category: 'Winter Apparel' },
    source: 'Direct',
    device: 'Desktop',
  },
};

test.describe('Classify API boundary', () => {
  test('rejects malformed JSON', async ({ request }) => {
    const response = await request.post('/api/classify', { data: '{not-json', headers: { 'Content-Type': 'application/json' } });
    expect(response.status()).toBe(400);
  });

  test('rejects invalid events', async ({ request }) => {
    const response = await request.post('/api/classify', { data: [{ ...validEvent, eventType: 'unknown' }] });
    expect(response.status()).toBe(400);
  });

  test('rejects oversized event batches', async ({ request }) => {
    const response = await request.post('/api/classify', { data: Array.from({ length: 101 }, (_, index) => ({ ...validEvent, id: `evt_${index}` })) });
    expect(response.status()).toBe(400);
  });
});

test.describe('Live AI schema validation', () => {
  test.skip(!process.env.RUN_LIVE_AI_TESTS, 'Set RUN_LIVE_AI_TESTS=1 to run against the live model');
  test('returns the documented shopper state', async ({ request }) => {
    const response = await request.post('/api/classify', { data: [validEvent] });
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(ShopperStateSchema.safeParse(json.shopperState).success).toBe(true);
  });
});
