'use client';

import React, { useEffect } from 'react';
import { ShowItem } from '@/lib/types';
import { X, Crown, Zap, Trophy, Bookmark } from 'lucide-react';
import { PosterImage } from './PosterImage';

interface ShowDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  show: ShowItem | null;
  leaderTotalBid: number;
  onOpenBidModal: (show: ShowItem) => void;
}

export const ShowDetailModal: React.FC<ShowDetailModalProps> = ({
  isOpen,
  onClose,
  show,
  leaderTotalBid,
  onOpenBidModal,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !show) return null;

  const isRankOne = show.rank === 1;
  const amountToOvertakeLeader =
    isRankOne ? 1 : Math.max(1, leaderTotalBid - show.totalBid + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#F0EAE1] bg-[#FAF7F2] flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-stone-900">{show.title}</h2>
              {isRankOne && (
                <span className="flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-xs font-black text-stone-950">
                  <Crown className="h-3.5 w-3.5 fill-current" />
                  #1 LEADER
                </span>
              )}
            </div>

            {/* Subhead Metadata */}
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-stone-500 font-medium">
              <span className="font-semibold text-stone-700">{show.year}</span>
              <span className="text-stone-300">•</span>
              {show.runtime && <span>{show.runtime}</span>}
              {show.seasonNumber && (
                <span className="rounded-md bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 border border-amber-200">
                  Season {show.seasonNumber}
                </span>
              )}
              <span className="rounded-md bg-[#F4EFE6] px-2 py-0.5 text-[10px] font-semibold text-stone-700 border border-[#E5DFD5]">
                {show.platformName}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-white border border-[#E0D7C9] p-1.5 text-stone-500 hover:text-stone-900 transition-colors shadow-xs"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-5 max-h-[72vh] overflow-y-auto">
          {/* Main Visuals & Key Stats */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Poster */}
            <div className="relative h-44 w-32 sm:h-52 sm:w-36 shrink-0 overflow-hidden rounded-2xl bg-stone-100 shadow-md border border-[#E0D7C9]">
              <PosterImage
                src={show.posterUrl}
                alt={show.title}
                fallbackTitle={show.title}
              />
              <div className="absolute top-0 left-0 bg-stone-900/70 p-1 text-amber-400 rounded-br z-10">
                <Bookmark className="h-3.5 w-3.5 fill-amber-400" />
              </div>
            </div>

            {/* Pay-to-Rank Stats & Genres */}
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                {/* Current Rank Box */}
                <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-3.5 text-center">
                  <span className="text-[10px] uppercase font-bold text-amber-800 block">CURRENT RANK</span>
                  <div className="text-2xl font-black text-stone-950 mt-0.5">
                    #{show.rank}
                  </div>
                  <span className="text-[11px] text-stone-500 block mt-0.5">
                    on Outshows Leaderboard
                  </span>
                </div>

                {/* Total Pool Box */}
                <div className="rounded-2xl border border-[#E8E2D8] bg-[#FAF7F2] p-3.5 text-center">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">TOTAL POOL</span>
                  <div className="text-2xl font-black text-stone-950 mt-0.5">
                    ${show.totalBid.toLocaleString()}
                  </div>
                  <span className="text-[11px] text-stone-500 block mt-0.5">
                    {show.bidCount} total bids placed
                  </span>
                </div>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-1.5">
                {show.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-[#E0D7C9] bg-[#FAF7F2] px-3 py-0.5 text-xs text-stone-700 font-semibold"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Storyline Synopsis */}
          <div className="rounded-2xl border border-[#E8E2D8] bg-[#FAF7F2] p-4 space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Storyline
            </h4>
            <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
              {show.synopsis}
            </p>
          </div>

          {/* Cast & Crew Info */}
          <div className="space-y-1.5 text-xs border-y border-[#F0EAE1] py-3 text-stone-600">
            {show.director && (
              <div>
                <span className="text-stone-400 font-semibold">Director:</span>{' '}
                <span className="text-stone-900 font-medium">{show.director}</span>
              </div>
            )}
            {show.actors && (
              <div>
                <span className="text-stone-400 font-semibold">Stars:</span>{' '}
                <span className="text-stone-900 font-medium">{show.actors}</span>
              </div>
            )}
          </div>

          {/* Backer Leaderboard & Fan Reviews */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-amber-600" />
                Top Backers & Fan Quotes
              </h4>
              <span className="text-xs text-stone-500 font-semibold">{show.topBackers?.length || 0} supporters</span>
            </div>

            {show.topBackers && show.topBackers.length > 0 ? (
              <div className="space-y-2">
                {show.topBackers.map((backer, idx) => (
                  <div
                    key={backer.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl border border-[#E8E2D8] bg-[#FAF7F2] p-3 text-xs shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-stone-200 font-bold text-[10px] text-stone-700">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-stone-900">{backer.name}</span>
                          {backer.handle && (
                            <span className="text-[11px] text-amber-700 font-semibold">{backer.handle}</span>
                          )}
                        </div>
                        {backer.message && (
                          <div className="text-stone-600 italic text-[11px]">
                            &ldquo;{backer.message}&rdquo;
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="font-black text-amber-700 text-xs self-end sm:self-auto">
                      +${backer.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[#E8E2D8] bg-[#FAF7F2] p-4 text-center text-xs text-stone-500">
                No bids placed yet. Be the founding supporter for {show.title}!
              </div>
            )}
          </div>

          {/* Action CTA */}
          <div className="pt-2">
            <button
              onClick={() => {
                onClose();
                onOpenBidModal(show);
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-stone-900 hover:bg-stone-800 py-3.5 px-4 text-sm font-bold text-white transition-all shadow-sm active:scale-98"
            >
              <Zap className="h-4 w-4 fill-current text-amber-400" />
              <span>
                {isRankOne
                  ? `Defend #1 Spot for ${show.title}`
                  : `Outbid #1 Spot ($${amountToOvertakeLeader.toLocaleString()} to claim #1)`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
