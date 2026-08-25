'use client';

import React from 'react';
import { BackerActivity } from '@/lib/types';
import { Flame, ArrowUpRight } from 'lucide-react';

interface LiveTickerProps {
  activities: BackerActivity[];
  onSelectShow?: (showId: string) => void;
}

export const LiveTicker: React.FC<LiveTickerProps> = ({ activities, onSelectShow }) => {
  if (!activities || activities.length === 0) return null;

  const items = [...activities, ...activities];

  return (
    <div className="relative w-full overflow-hidden border-b border-[#E8E2D8] bg-[#F4EFE6]/80 py-2">
      <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-r from-[#F4EFE6] via-[#F4EFE6]/90 to-transparent pr-4 pl-3">
        <span className="flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-800 border border-amber-500/30">
          <Flame className="h-3 w-3 fill-amber-600 text-amber-600 animate-pulse" />
          LIVE BIDS
        </span>
      </div>

      <div className="animate-marquee flex items-center gap-3 pl-32 whitespace-nowrap">
        {items.map((act, index) => (
          <div
            key={`${act.id}-${index}`}
            onClick={() => onSelectShow && onSelectShow(act.showId)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DFD7CA] bg-white px-3 py-1 text-xs text-stone-700 shadow-sm transition-colors hover:border-amber-500 hover:bg-[#FDFBF7]"
          >
            <span className="font-black text-amber-600">+${act.amount}</span>
            <span className="text-stone-300">•</span>
            <span className="font-bold text-stone-900">{act.showTitle}</span>
            {act.seasonNumber && (
              <span className="rounded bg-[#F0EAE1] px-1 text-[10px] font-semibold text-stone-600">
                S{act.seasonNumber}
              </span>
            )}
            <span className="text-stone-400">by</span>
            <span className="font-semibold text-stone-900">{act.backerName}</span>
            {act.message && (
              <span className="italic text-stone-500 max-w-[200px] truncate">
                &ldquo;{act.message}&rdquo;
              </span>
            )}
            <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 border border-amber-200">
              Rank #{act.newRank}
            </span>
            <ArrowUpRight className="h-3 w-3 text-stone-400" />
          </div>
        ))}
      </div>
    </div>
  );
};
