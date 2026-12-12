import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connect.js';
import { processStripeWebhookEvent } from '@/lib/stripe/webhook.js';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('stripe-signature');

    await connectDB();
    const result = await processStripeWebhookEvent({
      rawBody,
      signature,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const status = err?.statusCode || 500;
    return NextResponse.json(
      { error: err?.message || 'Webhook processing error.' },
      { status }
    );
  }
}
