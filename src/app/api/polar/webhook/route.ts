import { NextRequest, NextResponse } from 'next/server';
import { placeBid, getGlobalStats } from '@/lib/db';
import { validateEvent } from '@polar-sh/sdk/webhooks';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const headers = Object.fromEntries(request.headers.entries());

    const webhookSecret = process.env.POLAR_WEBHOOK_SECRET;

    let event: any;

    if (webhookSecret) {
      try {
        event = validateEvent(rawBody, headers, webhookSecret);
      } catch (err) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    } else {
      // Parse payload directly if testing without webhook secret
      event = JSON.parse(rawBody);
    }

    // Handle order.created, order.paid, or checkout.updated
    if (event.type === 'order.created' || event.type === 'order.paid' || event.type === 'checkout.updated') {
      const data = event.data;
      const metadata = data.metadata || (data.checkout && data.checkout.metadata) || {};

      const showId = metadata.showId;
      const amount = Number(metadata.amount || (data.amount ? data.amount / 100 : 0));
      const backerName = metadata.backerName || data.customer_name || 'Polar Supporter';
      const handle = metadata.handle || undefined;
      const message = metadata.message || 'Paid via Polar.sh';

      if (showId && amount > 0) {
        placeBid({
          showId,
          amount,
          backerName,
          handle,
          message,
          isDemo: false,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || 'Webhook error' },
      { status: 500 }
    );
  }
}
