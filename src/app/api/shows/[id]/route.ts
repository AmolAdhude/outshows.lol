import { NextRequest, NextResponse } from 'next/server';
import { getShowById, calculateOutbidAmount } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const show = getShowById(id);

    if (!show) {
      return NextResponse.json(
        { success: false, error: 'Show not found' },
        { status: 404 }
      );
    }

    const outbidMetrics = calculateOutbidAmount(id);

    return NextResponse.json({
      success: true,
      data: show,
      outbidMetrics,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
