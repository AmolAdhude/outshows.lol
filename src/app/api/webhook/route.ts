import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { placeBid } from '@/lib/db';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const payload = await request.text();
  const signature = request.headers.get('stripe-signature') || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && stripe) {
      event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } else {
      event = JSON.parse(payload) as Stripe.Event;
    }
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${(err as Error).message}` },
      { status: 400 }
    );
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const metadata = session.metadata;

    if (metadata && metadata.showId && metadata.amount) {
      const showId = metadata.showId;
      const amount = parseFloat(metadata.amount);
      const backerName = metadata.backerName || 'Stripe Backer';
      const handle = metadata.handle || undefined;
      const message = metadata.message || undefined;

      placeBid({
        showId,
        amount,
        backerName,
        handle,
        message,
      });
    }
  }

  return NextResponse.json({ received: true });
}
