'use client';

import React from 'react';
import { ShowItem } from '@/lib/types';
import { Flame, Zap, Crown } from 'lucide-react';
import { PosterImage } from './PosterImage';

interface TopTrendingProps {
  trendingShows: ShowItem[];
  leaderTotalBid: number;
  onOpenBidModal: (show: ShowItem) => void;
  onOpenDetailModal: (show: ShowItem) => void;
}

export const TopTrending: React.FC<TopTrendingProps> = ({
  trendingShows,
  leaderTotalBid,
  onOpenBidModal,
  onOpenDetailModal,
}) => {
  if (!trendingShows || trendingShows.length === 0) return null;

  return (
    <section className="rounded-2xl border border-[#E8E2D8] bg-white p-4 sm:p-5 shadow-sm space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-sm">
            <Flame className="h-4 w-4 text-white fill-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-stone-900 flex items-center gap-2">
              TOP TRENDING • MOVERS & SHAKERS
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800 border border-amber-200 uppercase">
                HOTTEST BIDS
              </span>
            </h2>
            <p className="text-xs text-stone-500 font-medium">
              Titles gaining the fastest rank momentum and highest recent bid volume
            </p>
          </div>
        </div>
      </div>

      {/* Horizontal Scrolling Trending Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {trendingShows.map((show, idx) => {
          const isLeader = show.rank === 1;
          const amountToOvertakeLeader =
            isLeader ? 1 : Math.max(1, leaderTotalBid - show.totalBid + 1);

          return (
            <div
              key={show.id}
              className="relative flex items-center gap-3 rounded-xl border border-[#E8E2D8] bg-[#FAF7F2] p-3 hover:border-amber-400 hover:bg-[#FDFBF7] transition-all group shadow-sm"
            >
              {/* Trending Rank Pill */}
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-black text-amber-700 border border-[#E2D9CC] shadow-xs z-10">
                <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
                <span>Trending #{idx + 1}</span>
              </div>

              {/* Poster Thumbnail */}
              <div
                onClick={() => onOpenDetailModal(show)}
                className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-200 cursor-pointer shadow-sm border border-[#E0D7C9]"
              >
                <PosterImage
                  src={show.posterUrl}
                  alt={show.title}
                  fallbackTitle={show.title}
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {isLeader && (
                  <div className="absolute top-0 left-0 bg-amber-400 p-0.5 text-stone-950 rounded-br z-10">
                    <Crown className="h-3 w-3 fill-stone-950" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 flex flex-col justify-between h-full py-0.5">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <span className="font-bold text-stone-900">Rank #{show.rank}</span>
                    <span>•</span>
                    <span className="truncate">{show.platformName}</span>
                  </div>

                  <h4
                    onClick={() => onOpenDetailModal(show)}
                    className="font-bold text-xs sm:text-sm text-stone-900 hover:text-amber-600 cursor-pointer truncate mt-0.5"
                  >
                    {show.title}
                  </h4>

                  <div className="flex items-center gap-2 mt-1 text-xs">
                    <span className="font-black text-stone-900">
                      ${show.totalBid.toLocaleString()}
                    </span>
                    <span className="text-stone-300">•</span>
                    <span className="text-stone-500 text-[11px] font-semibold">{show.bidCount} bids</span>
                  </div>
                </div>

                {/* Instant Boost Button */}
                <button
                  onClick={() => onOpenBidModal(show)}
                  className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-stone-900 hover:bg-stone-800 py-1.5 px-2 text-xs font-bold text-white transition-all active:scale-95 shadow-xs"
                >
                  <Zap className="h-3 w-3 text-amber-400 fill-amber-400" />
                  <span>Outbid (${amountToOvertakeLeader.toLocaleString()})</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
