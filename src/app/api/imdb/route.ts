import { NextRequest, NextResponse } from 'next/server';
import { searchImdb, getImdbDetails } from '@/lib/imdb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || searchParams.get('query');
    const id = searchParams.get('id') || searchParams.get('imdbId');
    const title = searchParams.get('title') || searchParams.get('t');

    // If looking up full details
    if (id || title) {
      const details = await getImdbDetails(id || title || '');
      if (!details) {
        return NextResponse.json({ success: false, error: 'Title not found on IMDb' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: details });
    }

    // If searching suggestions
    if (query) {
      const results = await searchImdb(query);
      return NextResponse.json({ success: true, data: results });
    }

    return NextResponse.json({ success: false, error: 'Query or IMDb ID required' }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
