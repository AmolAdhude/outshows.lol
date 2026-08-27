import { NextRequest, NextResponse } from 'next/server';
import { polar, isPolarConfigured } from '@/lib/polar';
import { getShowById, placeBid, getGlobalStats } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { showId, amount, backerName, handle, message, isDemo } = body;

    if (!showId || !amount || amount < 1) {
      return NextResponse.json(
        { success: false, error: 'Show ID and a valid bid amount (>= $1) are required' },
        { status: 400 }
      );
    }

    const show = getShowById(showId);
    if (!show) {
      return NextResponse.json(
        { success: false, error: 'Show not found' },
        { status: 404 }
      );
    }

    const host = request.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    // Polar.sh Official Checkout
    if (isPolarConfigured() && !isDemo) {
      try {
        const polarProductId = process.env.POLAR_PRODUCT_ID;
        
        if (!polarProductId) {
          throw new Error('POLAR_PRODUCT_ID is not configured in .env.local');
        }

        // Polar strictly requires metadata values to be non-empty strings (min_length: 1)
        const metadata: Record<string, string> = {
          showId: show.id,
          showTitle: show.title,
          amount: String(amount),
          backerName: (backerName && backerName.trim().length > 0) ? backerName.trim() : 'Polar Supporter',
        };

        if (handle && handle.trim().length > 0) {
          metadata.handle = handle.trim();
        }
        if (message && message.trim().length > 0) {
          metadata.message = message.trim();
        }

        const amountInCents = Math.round(Number(amount) * 100);

        let checkout;
        // Attempt 1: Using `amount` (standard for Pay-What-You-Want / Custom price products)
        try {
          checkout = await polar.checkouts.create({
            products: [polarProductId],
            amount: amountInCents,
            successUrl: `${baseUrl}/?bid_success=true&show_id=${show.id}&amount=${amount}&provider=polar&checkout_id={CHECKOUT_ID}`,
            returnUrl: baseUrl,
            metadata,
          });
        } catch (err1: any) {
          // Attempt 2: If the product in Polar is configured with Fixed Price, override with ad-hoc price
          console.warn('Retrying Polar Checkout with ad-hoc price override:', err1?.message || err1);
          checkout = await polar.checkouts.create({
            products: [polarProductId],
            prices: {
              [polarProductId]: [
                {
                  amountType: 'fixed',
                  priceAmount: amountInCents,
                  priceCurrency: 'usd',
                },
              ],
            },
            successUrl: `${baseUrl}/?bid_success=true&show_id=${show.id}&amount=${amount}&provider=polar&checkout_id={CHECKOUT_ID}`,
            returnUrl: baseUrl,
            metadata,
          });
        }

        if (checkout && checkout.url) {
          return NextResponse.json({
            success: true,
            checkoutUrl: checkout.url,
            paymentMethod: 'polar',
            isDemo: false,
          });
        }
      } catch (polarError: any) {
        console.error('Polar Checkout Error:', polarError);
        const errMsg = polarError?.body$ || polarError?.message || 'Failed to create Polar checkout session';
        return NextResponse.json(
          {
            success: false,
            error: errMsg,
          },
          { status: 500 }
        );
      }
    }

    // Demo Mode fallback
    const bidResult = placeBid({
      showId,
      amount,
      backerName: backerName || 'Demo Fan',
      handle,
      message: message || 'Instant test outbid!',
      isDemo: true,
    });

    const stats = getGlobalStats();

    return NextResponse.json({
      success: true,
      isDemo: true,
      message: bidResult.rankChanged
        ? `🔥 Outbid successful! ${show.title} jumped from #${bidResult.oldRank} to #${bidResult.newRank}!`
        : `⚡ $${amount} bid added to ${show.title}!`,
      data: bidResult,
      stats,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Payment processing failed' },
      { status: 500 }
    );
  }
}
