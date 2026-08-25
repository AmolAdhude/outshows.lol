import { NextRequest, NextResponse } from 'next/server';
import { recordVisitorHit, recordUserClick } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.type === 'click') {
      const clicks = recordUserClick();
      return NextResponse.json({ success: true, clicks });
    } else {
      const visitors = recordVisitorHit();
      return NextResponse.json({ success: true, visitors });
    }
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
