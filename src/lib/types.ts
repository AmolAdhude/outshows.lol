export type ShowType = 'all' | 'movie' | 'show' | 'season';

export type StreamingPlatform =
  | 'all'
  | 'netflix'
  | 'hbo'
  | 'apple'
  | 'prime'
  | 'disney'
  | 'crunchyroll'
  | 'hulu'
  | 'theatrical'
  | 'paramount'
  | 'other';

export type Genre =
  | 'All'
  | 'Drama'
  | 'Crime'
  | 'Action'
  | 'Sci-Fi'
  | 'Thriller'
  | 'Anime'
  | 'Comedy'
  | 'Horror'
  | 'Fantasy'
  | 'Animation'
  | 'Adventure'
  | 'Mystery'
  | 'Biography'
  | 'Documentary';

export interface Backer {
  id: string;
  name: string;
  handle?: string;
  amount: number;
  message?: string;
  timestamp: string;
  showId: string;
  rankAtBid?: number;
}

export interface ShowItem {
  id: string;
  title: string;
  parentShowTitle?: string;
  seasonNumber?: number;
  type: 'movie' | 'show' | 'season';
  year: number;
  genres: string[];
  platform: StreamingPlatform;
  platformName: string;
  posterUrl: string;
  backdropUrl?: string;
  synopsis: string;
  imdbRating: number;
  imdbVotes?: string;
  imdbId?: string;
  rated?: string;
  runtime?: string;
  actors?: string;
  director?: string;
  writer?: string;
  metascore?: number;
  rottenTomatoesScore?: number;
  totalBid: number;
  bidCount: number;
  rank: number;
  previousRank?: number;
  recentGain?: number;
  isTrending?: boolean;
  isUpcoming?: boolean;
  trendingRank?: number;
  topBackers: Backer[];
  latestMessage?: string;
  latestBacker?: string;
  trailerUrl?: string;
  creatorOrDirector?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformStat {
  id: StreamingPlatform;
  name: string;
  color: string;
  badgeBg: string;
  textColor: string;
  totalBid: number;
  showCount: number;
  topShowTitle?: string;
}

export interface BackerActivity {
  id: string;
  showId: string;
  showTitle: string;
  seasonNumber?: number;
  posterUrl: string;
  platform: StreamingPlatform;
  backerName: string;
  handle?: string;
  amount: number;
  message?: string;
  timestamp: string;
  newRank: number;
  oldRank?: number;
}

export interface GlobalStats {
  totalPool: number;
  totalBids: number;
  totalVisitors: number;
  totalClicks: number;
  onlineUsers: number;
  leadingShow: ShowItem | null;
  topPlatform: PlatformStat | null;
  platformStats: PlatformStat[];
  recentActivities: BackerActivity[];
  trendingShows: ShowItem[];
}

export interface PlaceBidPayload {
  showId: string;
  amount: number;
  backerName: string;
  handle?: string;
  message?: string;
  isDemo?: boolean;
}

export interface CreateShowPayload {
  title: string;
  type: 'movie' | 'show' | 'season';
  parentShowTitle?: string;
  seasonNumber?: number;
  year: number;
  genres: string[];
  platform: StreamingPlatform;
  customPlatformName?: string;
  posterUrl: string;
  synopsis: string;
  imdbRating?: number;
  imdbVotes?: string;
  imdbId?: string;
  rated?: string;
  runtime?: string;
  actors?: string;
  director?: string;
  rottenTomatoesScore?: number;
  metascore?: number;
  creatorOrDirector?: string;
  initialBid: number;
  backerName: string;
  handle?: string;
  message?: string;
  isUpcoming?: boolean;
}
