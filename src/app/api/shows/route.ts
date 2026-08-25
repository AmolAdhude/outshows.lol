import { NextRequest, NextResponse } from 'next/server';
import { getAllShows, createShow, getGlobalStats } from '@/lib/db';
import { CreateShowPayload } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || undefined;
    const platform = searchParams.get('platform') || undefined;
    const genre = searchParams.get('genre') || undefined;
    const search = searchParams.get('search') || undefined;

    const shows = getAllShows({ type, platform, genre, search });
    const stats = getGlobalStats();

    return NextResponse.json({
      success: true,
      data: shows,
      stats,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateShowPayload;

    if (!body.title || !body.platform || !body.initialBid) {
      return NextResponse.json(
        { success: false, error: 'Title, Platform, and Initial Bid are required' },
        { status: 400 }
      );
    }

    const { show, activity } = createShow(body);

    return NextResponse.json({
      success: true,
      message: 'Show submitted and listed successfully!',
      data: show,
      activity,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
