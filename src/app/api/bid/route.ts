import { NextRequest, NextResponse } from 'next/server';
import { placeBid, getGlobalStats } from '@/lib/db';
import { PlaceBidPayload } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PlaceBidPayload;

    if (!body.showId || !body.amount || body.amount < 1) {
      return NextResponse.json(
        { success: false, error: 'Show ID and a valid bid amount (>= $1) are required' },
        { status: 400 }
      );
    }

    const result = placeBid(body);
    const stats = getGlobalStats();

    return NextResponse.json({
      success: true,
      message: result.rankChanged
        ? `Bid successful! Rank moved from #${result.oldRank} to #${result.newRank}!`
        : 'Bid added successfully!',
      data: result,
      stats,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
