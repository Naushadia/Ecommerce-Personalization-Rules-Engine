import { z } from 'zod';

export const UserEventSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  eventType: z.enum([
    'page_view',
    'add_to_cart',
    'remove_from_cart',
    'checkout_started',
    'coupon_applied',
    'exit_intent',
  ]),
  metadata: z.object({
    product: z.object({
      id: z.string(),
      name: z.string(),
      price: z.number(),
      sku: z.string(),
      category: z.string()
    }).optional(),
    source: z.string().optional(),
    device: z.string().optional()
  }).optional(),
});

export type UserEvent = z.infer<typeof UserEventSchema>;

export const ShopperStateSchema = z.object({
  persona: z.enum([
    'browser',
    'comparer',
    'discount_seeker',
    'cart_abandoner',
    'loyal_customer',
  ]),
  confidence: z.number().min(0).max(100),
  evidence: z.array(z.string()),
  recommendedNudge: z.object({
    actionType: z.enum([
      'show_modal',
      'send_email',
      'ui_highlight',
      'none',
    ]),
    copy: z.string(),
    reasoning: z.string(),
  }),
});

export type ShopperState = z.infer<typeof ShopperStateSchema>;
