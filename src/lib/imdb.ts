export interface ImdbSearchResult {
  title: string;
  year: string;
  imdbId: string;
  type: string;
  poster: string;
  stars?: string;
}

export interface ImdbDetails {
  title: string;
  year: string;
  rated: string;
  released: string;
  runtime: string;
  genre: string;
  director: string;
  writer: string;
  actors: string;
  plot: string;
  language: string;
  country: string;
  awards: string;
  poster: string;
  imdbRating: string;
  imdbVotes: string;
  imdbId: string;
  type: string;
  totalSeasons?: string;
  metascore?: string;
  rottenTomatoesScore?: string;
}

function normalizeTitleType(rawType?: string, qid?: string): string {
  const t = (rawType || qid || '').toLowerCase();
  if (t.includes('series') || t.includes('tvseries') || t.includes('tv_series')) return 'TV Series';
  if (t.includes('miniseries') || t.includes('mini_series')) return 'TV Mini Series';
  if (t.includes('episode')) return 'TV Episode';
  if (t.includes('feature') || t.includes('movie')) return 'Movie';
  return 'Movie';
}

// Search IMDb strictly for Movies, TV Shows, and Series (excludes actors, crew, and people)
export async function searchImdb(query: string): Promise<ImdbSearchResult[]> {
  if (!query || query.trim().length < 2) return [];

  const cleanQuery = query.trim();

  // 1. Try OMDB public endpoint first
  try {
    const omdbRes = await fetch(
      `https://www.omdbapi.com/?s=${encodeURIComponent(cleanQuery)}&apikey=trilogy`,
      { next: { revalidate: 3600 } }
    );
    const omdbData = await omdbRes.json();

    if (omdbData.Response === 'True' && omdbData.Search && omdbData.Search.length > 0) {
      // Filter ONLY title types (movies and series), strictly excluding people
      const titleResults = omdbData.Search.filter(
        (item: { imdbID?: string; Type?: string }) =>
          item.imdbID &&
          item.imdbID.startsWith('tt') &&
          item.Type !== 'person' &&
          item.Type !== 'game'
      );

      if (titleResults.length > 0) {
        return titleResults.map((item: { Title: string; Year: string; imdbID: string; Type: string; Poster: string }) => ({
          title: item.Title,
          year: item.Year,
          imdbId: item.imdbID,
          type: normalizeTitleType(item.Type),
          poster:
            item.Poster && item.Poster !== 'N/A'
              ? item.Poster
              : 'https://m.media-amazon.com/images/M/MV5BOWE4NTc3YmYtNmU2Mi00ZjhkLWE1MTItZmM1M2U1ODU3YjFlXkEyXkFqcGc@._V1_.jpg',
        }));
      }
    }
  } catch {
    // continue to fallback
  }

  // 2. Fallback to IMDb official suggestion endpoint
  try {
    const firstChar = cleanQuery.charAt(0).toLowerCase();
    const formattedQuery = cleanQuery.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const imdbSuggestRes = await fetch(
      `https://v3.sg.media-imdb.com/suggests/${firstChar}/${encodeURIComponent(formattedQuery)}.json`
    );
    const text = await imdbSuggestRes.text();
    const jsonMatch = text.match(/imdb\$[a-z0-9_]+\((.*)\)/i);
    if (jsonMatch && jsonMatch[1]) {
      const parsed = JSON.parse(jsonMatch[1]);
      if (parsed.d && parsed.d.length > 0) {
        // Filter strictly for title IDs (starting with 'tt'), excluding person IDs (starting with 'nm')
        return parsed.d
          .filter(
            (item: { id?: string; l?: string; qid?: string; q?: string }) =>
              item.id &&
              item.id.startsWith('tt') &&
              item.l &&
              item.qid !== 'name' &&
              item.qid !== 'actor' &&
              item.qid !== 'actress' &&
              item.q !== 'actor' &&
              item.q !== 'actress'
          )
          .map((item: { id: string; l: string; y?: number; yr?: string; q?: string; qid?: string; i?: [string, number, number]; s?: string }) => ({
            title: item.l,
            year: item.yr || (item.y ? String(item.y) : ''),
            imdbId: item.id,
            type: normalizeTitleType(item.q, item.qid),
            poster:
              item.i && item.i[0]
                ? item.i[0]
                : 'https://m.media-amazon.com/images/M/MV5BOWE4NTc3YmYtNmU2Mi00ZjhkLWE1MTItZmM1M2U1ODU3YjFlXkEyXkFqcGc@._V1_.jpg',
            stars: item.s,
          }));
      }
    }
  } catch {
    // ignore
  }

  return [];
}

// Fetch complete IMDb details for a title or IMDb ID
export async function getImdbDetails(imdbIdOrTitle: string): Promise<ImdbDetails | null> {
  if (!imdbIdOrTitle) return null;

  try {
    const isId = imdbIdOrTitle.startsWith('tt');
    const url = isId
      ? `https://www.omdbapi.com/?i=${encodeURIComponent(imdbIdOrTitle)}&plot=full&apikey=trilogy`
      : `https://www.omdbapi.com/?t=${encodeURIComponent(imdbIdOrTitle)}&plot=full&apikey=trilogy`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    const data = await res.json();

    if (data.Response === 'True') {
      let rottenScore = '';
      if (data.Ratings && Array.isArray(data.Ratings)) {
        const rt = data.Ratings.find((r: { Source: string; Value: string }) => r.Source === 'Rotten Tomatoes');
        if (rt) rottenScore = rt.Value.replace('%', '');
      }

      return {
        title: data.Title,
        year: data.Year,
        rated: data.Rated && data.Rated !== 'N/A' ? data.Rated : 'TV-MA',
        released: data.Released,
        runtime: data.Runtime && data.Runtime !== 'N/A' ? data.Runtime : '',
        genre: data.Genre,
        director: data.Director && data.Director !== 'N/A' ? data.Director : '',
        writer: data.Writer && data.Writer !== 'N/A' ? data.Writer : '',
        actors: data.Actors && data.Actors !== 'N/A' ? data.Actors : '',
        plot: data.Plot && data.Plot !== 'N/A' ? data.Plot : '',
        language: data.Language,
        country: data.Country,
        awards: data.Awards,
        poster:
          data.Poster && data.Poster !== 'N/A'
            ? data.Poster
            : 'https://m.media-amazon.com/images/M/MV5BOWE4NTc3YmYtNmU2Mi00ZjhkLWE1MTItZmM1M2U1ODU3YjFlXkEyXkFqcGc@._V1_.jpg',
        imdbRating: data.imdbRating && data.imdbRating !== 'N/A' ? data.imdbRating : '8.0',
        imdbVotes: data.imdbVotes && data.imdbVotes !== 'N/A' ? data.imdbVotes : '100,000',
        imdbId: data.imdbID,
        type: normalizeTitleType(data.Type),
        totalSeasons: data.totalSeasons,
        metascore: data.Metascore && data.Metascore !== 'N/A' ? data.Metascore : undefined,
        rottenTomatoesScore: rottenScore || undefined,
      };
    }
  } catch {
    // fallback
  }

  return null;
}
