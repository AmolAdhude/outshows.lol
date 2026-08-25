import fs from 'fs';
import path from 'path';
import { ShowItem, BackerActivity, GlobalStats, PlaceBidPayload, CreateShowPayload, PlatformStat, StreamingPlatform } from './types';
import { INITIAL_SHOWS, PLATFORM_METADATA } from '../data/initialShows';

const DATA_FILE_PATH = path.join(process.cwd(), 'data-store.json');

// In-memory cache
let showsCache: ShowItem[] = [];
let activitiesCache: BackerActivity[] = [];
let visitorsCount: number = 48290;
let clicksCount: number = 124850;

function loadData() {
  if (showsCache.length > 0) {
    return;
  }

  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const fileData = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(fileData);
      showsCache = parsed.shows || [];
      activitiesCache = parsed.activities || [];
      if (parsed.visitorsCount) visitorsCount = parsed.visitorsCount;
      if (parsed.clicksCount) clicksCount = parsed.clicksCount;
    }
  } catch {
    // fallback if read fails
  }

  if (!showsCache || showsCache.length === 0) {
    showsCache = JSON.parse(JSON.stringify(INITIAL_SHOWS));
    recalculateRanks();
    generateInitialActivities();
    saveData();
  }
}

function saveData() {
  try {
    fs.writeFileSync(
      DATA_FILE_PATH,
      JSON.stringify(
        {
          shows: showsCache,
          activities: activitiesCache,
          visitorsCount,
          clicksCount,
        },
        null,
        2
      ),
      'utf-8'
    );
  } catch {
    // file write error fallback
  }
}

export function recordVisitorHit(): number {
  loadData();
  visitorsCount += 1;
  saveData();
  return visitorsCount;
}

export function recordUserClick(): number {
  loadData();
  clicksCount += 1;
  saveData();
  return clicksCount;
}

function generateInitialActivities() {
  activitiesCache = [];
  showsCache.forEach((show) => {
    if (show.topBackers && show.topBackers.length > 0) {
      show.topBackers.forEach((backer) => {
        activitiesCache.push({
          id: `act-${backer.id}`,
          showId: show.id,
          showTitle: show.title,
          seasonNumber: show.seasonNumber,
          posterUrl: show.posterUrl,
          platform: show.platform,
          backerName: backer.name,
          handle: backer.handle,
          amount: backer.amount,
          message: backer.message,
          timestamp: backer.timestamp,
          newRank: show.rank,
          oldRank: show.rank > 1 ? show.rank + 1 : 2,
        });
      });
    }
  });
  activitiesCache.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function recalculateRanks() {
  showsCache.sort((a, b) => b.totalBid - a.totalBid);
  showsCache.forEach((show, index) => {
    show.previousRank = show.rank;
    show.rank = index + 1;
  });
}

export function getAllShows(filters?: {
  type?: string;
  platform?: string;
  genre?: string;
  search?: string;
  sortBy?: string;
}): ShowItem[] {
  loadData();
  let result = [...showsCache];

  if (filters?.type && filters.type !== 'all') {
    result = result.filter((s) => s.type === filters.type);
  }

  if (filters?.platform && filters.platform !== 'all') {
    result = result.filter((s) => s.platform === filters.platform);
  }

  if (filters?.genre && filters.genre !== 'All') {
    result = result.filter((s) => s.genres.some((g) => g.toLowerCase() === filters.genre?.toLowerCase()));
  }

  if (filters?.search && filters.search.trim()) {
    const q = filters.search.toLowerCase().trim();
    result = result.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.parentShowTitle?.toLowerCase().includes(q) ||
        s.genres.some((g) => g.toLowerCase().includes(q)) ||
        s.platformName.toLowerCase().includes(q) ||
        s.actors?.toLowerCase().includes(q) ||
        s.director?.toLowerCase().includes(q) ||
        s.creatorOrDirector?.toLowerCase().includes(q)
    );
  }

  if (filters?.sortBy === 'mostBids') {
    result.sort((a, b) => b.bidCount - a.bidCount);
  } else if (filters?.sortBy === 'year') {
    result.sort((a, b) => b.year - a.year);
  } else {
    // Default: Total Bid ($)
    result.sort((a, b) => b.totalBid - a.totalBid);
  }

  return result;
}

export function getShowById(id: string): ShowItem | null {
  loadData();
  return showsCache.find((s) => s.id === id) || null;
}

export function calculateOutbidAmount(showId: string) {
  loadData();
  const show = showsCache.find((s) => s.id === showId);
  if (!show) return { minToBumpRank: 1, minToTakeNumberOne: 1, currentRank: 1 };

  const currentLeader = showsCache[0];
  const minToTakeNumberOne =
    show.rank === 1 ? 1 : Math.max(1, currentLeader.totalBid - show.totalBid + 1);

  let minToBumpRank = 1;
  if (show.rank > 1) {
    const itemAbove = showsCache[show.rank - 2];
    if (itemAbove) {
      minToBumpRank = Math.max(1, itemAbove.totalBid - show.totalBid + 1);
    }
  }

  return {
    minToBumpRank,
    minToTakeNumberOne,
    currentRank: show.rank,
  };
}

export function placeBid(payload: PlaceBidPayload): {
  show: ShowItem;
  activity: BackerActivity;
  rankChanged: boolean;
  oldRank: number;
  newRank: number;
} {
  loadData();
  clicksCount += 3;
  const show = showsCache.find((s) => s.id === payload.showId);
  if (!show) {
    throw new Error('Show not found');
  }

  const oldRank = show.rank;
  const bidAmount = Math.max(1, Math.round(payload.amount));
  show.totalBid += bidAmount;
  show.bidCount += 1;
  show.recentGain = (show.recentGain || 0) + bidAmount;
  show.isTrending = true;
  show.updatedAt = new Date().toISOString();

  if (payload.message) {
    show.latestMessage = payload.message;
  }
  if (payload.backerName) {
    show.latestBacker = payload.backerName;
  }

  const newBacker = {
    id: `b-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: payload.backerName || 'Anonymous Fan',
    handle: payload.handle || undefined,
    amount: bidAmount,
    message: payload.message || undefined,
    timestamp: new Date().toISOString(),
    showId: show.id,
    rankAtBid: oldRank,
  };

  show.topBackers = [newBacker, ...(show.topBackers || [])].slice(0, 10);

  recalculateRanks();

  const activity: BackerActivity = {
    id: `act-${Date.now()}`,
    showId: show.id,
    showTitle: show.title,
    seasonNumber: show.seasonNumber,
    posterUrl: show.posterUrl,
    platform: show.platform,
    backerName: payload.backerName || 'Anonymous Fan',
    handle: payload.handle,
    amount: bidAmount,
    message: payload.message,
    timestamp: new Date().toISOString(),
    newRank: show.rank,
    oldRank,
  };

  activitiesCache.unshift(activity);
  if (activitiesCache.length > 60) {
    activitiesCache = activitiesCache.slice(0, 60);
  }

  saveData();

  return {
    show,
    activity,
    rankChanged: oldRank !== show.rank,
    oldRank,
    newRank: show.rank,
  };
}

export function createShow(payload: CreateShowPayload): {
  show: ShowItem;
  activity: BackerActivity;
} {
  loadData();
  clicksCount += 2;
  const slug = payload.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const id = `${slug}-${Date.now().toString(36)}`;
  const initialBid = Math.max(1, Math.round(payload.initialBid || 1));

  const platformMeta = PLATFORM_METADATA.find((p) => p.id === payload.platform);
  const platformName =
    payload.platform === 'other' && payload.customPlatformName?.trim()
      ? payload.customPlatformName.trim()
      : platformMeta
      ? platformMeta.name
      : (payload.platform.toUpperCase() as string);

  const newBacker = {
    id: `b-${Date.now()}`,
    name: payload.backerName || 'Founding Backer',
    handle: payload.handle || undefined,
    amount: initialBid,
    message: payload.message || 'Launched on Outshows Leaderboard!',
    timestamp: new Date().toISOString(),
    showId: id,
    rankAtBid: showsCache.length + 1,
  };

  const newShow: ShowItem = {
    id,
    title: payload.title,
    parentShowTitle: payload.parentShowTitle || undefined,
    seasonNumber: payload.seasonNumber ? Number(payload.seasonNumber) : undefined,
    type: payload.type || 'show',
    year: Number(payload.year) || new Date().getFullYear(),
    genres: payload.genres && payload.genres.length > 0 ? payload.genres : ['Drama'],
    platform: payload.platform,
    platformName,
    posterUrl:
      payload.posterUrl ||
      'https://m.media-amazon.com/images/M/MV5BOWE4NTc3YmYtNmU2Mi00ZjhkLWE1MTItZmM1M2U1ODU3YjFlXkEyXkFqcGc@._V1_.jpg',
    synopsis: payload.synopsis || 'An incredible title awaiting movie & TV fans.',
    imdbRating: payload.imdbRating ? Number(payload.imdbRating) : 8.0,
    imdbVotes: payload.imdbVotes || '50K',
    imdbId: payload.imdbId,
    rated: payload.rated || 'TV-MA',
    runtime: payload.runtime,
    actors: payload.actors,
    director: payload.director,
    metascore: payload.metascore,
    rottenTomatoesScore: payload.rottenTomatoesScore ? Number(payload.rottenTomatoesScore) : 85,
    creatorOrDirector: payload.director || payload.creatorOrDirector,
    totalBid: initialBid,
    bidCount: 1,
    recentGain: initialBid,
    isTrending: true,
    rank: showsCache.length + 1,
    topBackers: [newBacker],
    latestMessage: payload.message || 'Launched on Outshows!',
    latestBacker: payload.backerName || 'Founding Backer',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  showsCache.push(newShow);
  recalculateRanks();

  const activity: BackerActivity = {
    id: `act-${Date.now()}`,
    showId: newShow.id,
    showTitle: newShow.title,
    seasonNumber: newShow.seasonNumber,
    posterUrl: newShow.posterUrl,
    platform: newShow.platform,
    backerName: payload.backerName || 'Founding Backer',
    handle: payload.handle,
    amount: initialBid,
    message: payload.message || 'Launched on Outshows!',
    timestamp: new Date().toISOString(),
    newRank: newShow.rank,
    oldRank: showsCache.length,
  };

  activitiesCache.unshift(activity);
  saveData();

  return { show: newShow, activity };
}

export function getGlobalStats(): GlobalStats {
  loadData();
  const totalPool = showsCache.reduce((sum, s) => sum + s.totalBid, 0);
  const totalBids = showsCache.reduce((sum, s) => sum + s.bidCount, 0);
  const leadingShow = showsCache.length > 0 ? showsCache[0] : null;

  // Calculate realistic live online viewers (e.g. 740 - 920 with smooth deterministic oscillation based on minute)
  const minute = new Date().getMinutes();
  const second = new Date().getSeconds();
  const onlineUsers = 760 + Math.floor(Math.sin((minute * 60 + second) / 30) * 85) + (totalBids % 40);

  // Platform war breakdown
  const platformStatsMap: Record<StreamingPlatform, { totalBid: number; count: number; topShow: string; topBid: number }> = {
    all: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    netflix: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    hbo: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    apple: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    prime: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    disney: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    crunchyroll: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    hulu: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    theatrical: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    paramount: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
    other: { totalBid: 0, count: 0, topShow: '', topBid: 0 },
  };

  showsCache.forEach((show) => {
    const p = show.platform;
    if (platformStatsMap[p]) {
      platformStatsMap[p].totalBid += show.totalBid;
      platformStatsMap[p].count += 1;
      if (show.totalBid > platformStatsMap[p].topBid) {
        platformStatsMap[p].topBid = show.totalBid;
        platformStatsMap[p].topShow = show.title;
      }
    }
  });

  const platformStats: PlatformStat[] = PLATFORM_METADATA.map((p) => {
    const stats = platformStatsMap[p.id as StreamingPlatform] || { totalBid: 0, count: 0, topShow: '' };
    return {
      id: p.id as StreamingPlatform,
      name: p.name,
      color: p.color,
      badgeBg: p.badgeBg,
      textColor: p.textColor,
      totalBid: stats.totalBid,
      showCount: stats.count,
      topShowTitle: stats.topShow || undefined,
    };
  }).sort((a, b) => b.totalBid - a.totalBid);

  const topPlatform = platformStats.length > 0 ? platformStats[0] : null;

  // Calculate Top Trending (Movers & Shakers)
  const activityFrequencyMap: Record<string, number> = {};
  activitiesCache.slice(0, 25).forEach((act) => {
    activityFrequencyMap[act.showId] = (activityFrequencyMap[act.showId] || 0) + 1;
  });

  const trendingShows = [...showsCache]
    .sort((a, b) => {
      const aScore = (activityFrequencyMap[a.id] || 0) * 1000 + (a.recentGain || a.totalBid * 0.1);
      const bScore = (activityFrequencyMap[b.id] || 0) * 1000 + (b.recentGain || b.totalBid * 0.1);
      return bScore - aScore;
    })
    .slice(0, 6)
    .map((s, idx) => ({ ...s, trendingRank: idx + 1 }));

  return {
    totalPool,
    totalBids,
    totalVisitors: visitorsCount,
    totalClicks: clicksCount,
    onlineUsers,
    leadingShow,
    topPlatform,
    platformStats,
    recentActivities: activitiesCache.slice(0, 20),
    trendingShows,
  };
}
