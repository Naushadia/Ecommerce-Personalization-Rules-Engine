import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { NextResponse } from 'next/server';
import { UserEvent, ShopperStateSchema } from '@/lib/schemas';

// Allow responses up to 60 seconds
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const events: UserEvent[] = await req.json();

    if (!events || events.length === 0) {
      return NextResponse.json({ error: 'No events provided' }, { status: 400 });
    }

    const systemPrompt = `You are an expert ecommerce personalization engine.
Your task is to analyze a chronological sequence of user events and classify the shopper's persona.

You must choose ONE persona from: browser, comparer, discount_seeker, cart_abandoner, loyal_customer.

You must provide a confidence score (0-100).
You must provide an array of string evidence justifying your classification. The evidence MUST explicitly reference the product names, prices, or SKUs from the event metadata, as well as the event types.
You must recommend a personalized nudge action to drive conversion.

The events are provided chronologically.`;

    const { object: shopperState } = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: ShopperStateSchema,
      system: systemPrompt,
      prompt: `User Events:\n${JSON.stringify(events, null, 2)}`,
      temperature: 0.2, // Low temperature for deterministic results
    });

    return NextResponse.json({ shopperState });
  } catch (error) {
    console.error('API classification error:', error);
    return NextResponse.json(
      { error: 'Failed to process events' },
      { status: 500 }
    );
  }
}
