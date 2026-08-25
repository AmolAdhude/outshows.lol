'use client';

import React from 'react';
import { ShowItem } from '@/lib/types';
import { Crown, Flame, Zap, Info, Bookmark } from 'lucide-react';
import { PosterImage } from './PosterImage';

interface LeaderboardCardProps {
  show: ShowItem;
  leaderTotalBid: number;
  onOpenBidModal: (show: ShowItem) => void;
  onOpenDetailModal: (show: ShowItem) => void;
}

export const LeaderboardCard: React.FC<LeaderboardCardProps> = ({
  show,
  leaderTotalBid,
  onOpenBidModal,
  onOpenDetailModal,
}) => {
  const isRankOne = show.rank === 1;
  const isRankTwo = show.rank === 2;
  const isRankThree = show.rank === 3;

  const amountToOvertakeLeader =
    isRankOne ? 1 : Math.max(1, leaderTotalBid - show.totalBid + 1);

  return (
    <div
      className={`group relative flex flex-col md:flex-row items-stretch rounded-2xl border transition-all duration-200 overflow-hidden ${
        isRankOne
          ? 'border-amber-400 bg-white shadow-xl shadow-amber-500/10 ring-2 ring-amber-400/40'
          : 'border-[#E8E2D8] bg-white shadow-sm hover:border-[#D0C6B8] hover:shadow-md'
      }`}
    >
      {/* Poster & Rank Header */}
      <div className="relative flex items-center md:items-start shrink-0 p-3.5 sm:p-4 gap-3 md:gap-4 bg-[#FAF7F2] border-b md:border-b-0 md:border-r border-[#E8E2D8]">
        {/* Large Bold Rank Number */}
        <div className="flex flex-col items-center justify-center w-10 sm:w-12 shrink-0">
          {isRankOne ? (
            <div className="flex flex-col items-center">
              <Crown className="h-5 w-5 text-amber-500 fill-amber-500 animate-bounce" />
              <span className="text-xl sm:text-2xl font-black text-amber-600">1</span>
            </div>
          ) : isRankTwo ? (
            <span className="text-lg sm:text-xl font-black text-stone-500">2</span>
          ) : isRankThree ? (
            <span className="text-lg sm:text-xl font-black text-amber-700">3</span>
          ) : (
            <span className="text-base sm:text-lg font-bold text-stone-400">{show.rank}</span>
          )}
        </div>

        {/* Poster Image */}
        <div
          onClick={() => onOpenDetailModal(show)}
          className="relative h-32 w-24 sm:h-36 sm:w-28 shrink-0 overflow-hidden rounded-xl bg-stone-100 cursor-pointer shadow-sm group-hover:opacity-95 border border-[#E0D7C9]"
        >
          <PosterImage
            src={show.posterUrl}
            alt={show.title}
            fallbackTitle={show.title}
            sizes="120px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-0 left-0 bg-stone-900/70 p-1 text-amber-400 rounded-br z-10">
            <Bookmark className="h-3 w-3 fill-amber-400" />
          </div>
        </div>
      </div>

      {/* Main Info Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-3">
        <div>
          {/* Title and Year Header */}
          <div className="flex flex-wrap items-baseline gap-2">
            <h3
              onClick={() => onOpenDetailModal(show)}
              className="text-base sm:text-lg font-extrabold text-stone-900 hover:text-amber-600 cursor-pointer transition-colors"
            >
              {show.title}
            </h3>
            <span className="text-xs text-stone-500 font-semibold">({show.year})</span>
            {show.seasonNumber && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200">
                Season {show.seasonNumber}
              </span>
            )}
            <span className="rounded-md bg-[#F4EFE6] px-2 py-0.5 text-[11px] font-semibold text-stone-700 border border-[#E5DFD5]">
              {show.platformName}
            </span>
          </div>

          {/* Metadata Sub-bar (Rated, Runtime, Genres) */}
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-stone-600">
            {show.runtime && <span>{show.runtime}</span>}
            {show.runtime && <span className="text-stone-300">•</span>}
            <div className="flex flex-wrap items-center gap-1.5 font-medium">
              {show.genres.map((g, idx) => (
                <React.Fragment key={g}>
                  <span className="text-stone-600">
                    {g}
                  </span>
                  {idx < show.genres.length - 1 && <span className="text-stone-300">,</span>}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Storyline Synopsis */}
          <p className="mt-2 text-xs sm:text-sm text-stone-700 line-clamp-2 leading-relaxed">
            {show.synopsis}
          </p>

          {/* Director & Cast Chips */}
          <div className="mt-2 text-xs text-stone-600 space-y-0.5">
            {show.director && (
              <div className="truncate">
                <span className="text-stone-400 font-semibold">Director:</span>{' '}
                <span className="text-stone-800 font-medium">{show.director}</span>
              </div>
            )}
            {show.actors && (
              <div className="truncate">
                <span className="text-stone-400 font-semibold">Stars:</span>{' '}
                <span className="text-stone-800">{show.actors}</span>
              </div>
            )}
          </div>

          {/* Latest Backer Fan Quote */}
          {show.latestMessage && (
            <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#FAF6EF] border border-[#EFE8DC] p-2.5 text-xs text-stone-800">
              <span className="text-amber-700 font-bold">Fan Quote:</span>
              <span className="italic truncate">&ldquo;{show.latestMessage}&rdquo;</span>
              {show.latestBacker && (
                <span className="text-stone-500 font-semibold shrink-0">
                  — {show.latestBacker}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Pay-to-Rank Bidding Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EAE1] pt-3 mt-1">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Total Bidded Pool
              </div>
              <div className="text-xl font-black text-stone-950 flex items-center gap-1">
                ${show.totalBid.toLocaleString()}
                {isRankOne && <Flame className="h-4 w-4 text-amber-500 animate-pulse" />}
              </div>
            </div>
            <span className="text-stone-300">•</span>
            <div className="text-xs text-stone-500">
              <span className="font-bold text-stone-800">{show.bidCount}</span> bids placed
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenDetailModal(show)}
              className="rounded-xl border border-[#DCD4C7] bg-[#FAF7F2] px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-[#F0EAE1] hover:text-stone-900 transition-colors flex items-center gap-1"
            >
              <Info className="h-3.5 w-3.5 text-stone-500" />
              <span>Details</span>
            </button>

            <button
              onClick={() => onOpenBidModal(show)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition-all shadow-sm active:scale-95 ${
                isRankOne
                  ? 'bg-[#F59E0B] hover:bg-amber-500 text-stone-950 font-black'
                  : 'bg-stone-900 hover:bg-stone-800 text-white font-bold'
              }`}
            >
              <Zap className="h-3.5 w-3.5 fill-current text-amber-400" />
              {isRankOne ? (
                <span>Defend #1 Spot</span>
              ) : (
                <span>Outbid #1 (${amountToOvertakeLeader.toLocaleString()})</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
