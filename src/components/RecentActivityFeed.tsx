'use client';

import React from 'react';
import { BackerActivity } from '@/lib/types';
import { Clock } from 'lucide-react';
import { PosterImage } from './PosterImage';

interface RecentActivityFeedProps {
  activities: BackerActivity[];
  onSelectShow: (showId: string) => void;
}

function getRelativeTime(timestamp: string): string {
  try {
    const diff = (Date.now() - new Date(timestamp).getTime()) / 1000;
    if (diff < 45) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  } catch {
    return 'Recently';
  }
}

export const RecentActivityFeed: React.FC<RecentActivityFeedProps> = ({
  activities,
  onSelectShow,
}) => {
  if (!activities || activities.length === 0) return null;

  return (
    <section className="rounded-2xl border border-[#E8E2D8] bg-white p-4 sm:p-5 shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F0EAE1] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-black tracking-tight text-stone-900 flex items-center gap-2">
              LIVE RECENT ACTIVITY
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            </h3>
            <p className="text-xs text-stone-500 font-medium">
              Live chronological feed of all bids placed by fans
            </p>
          </div>
        </div>

        <span className="text-xs font-bold text-stone-500">{activities.length} recent bids</span>
      </div>

      {/* Activity List */}
      <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
        {activities.map((act) => {
          const isRankJump = act.oldRank && act.newRank < act.oldRank;

          return (
            <div
              key={act.id}
              onClick={() => onSelectShow(act.showId)}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E8E2D8] bg-[#FAF7F2] p-3 hover:border-amber-400 hover:bg-[#FDFBF7] cursor-pointer transition-all group shadow-xs"
            >
              {/* Show Thumbnail & Main Info */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-200 shadow-xs border border-[#E0D7C9]">
                  <PosterImage
                    src={act.posterUrl}
                    alt={act.showTitle}
                    fallbackTitle={act.showTitle}
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-xs sm:text-sm text-stone-900 group-hover:text-amber-600 transition-colors truncate">
                      {act.showTitle}
                    </span>
                    {act.seasonNumber && (
                      <span className="rounded bg-[#EFE9DF] px-1.5 py-0.2 text-[10px] font-semibold text-stone-700">
                        S{act.seasonNumber}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-stone-600 mt-0.5">
                    <span className="font-bold text-stone-900">{act.backerName}</span>
                    {act.handle && (
                      <span className="text-[11px] text-amber-700 font-semibold">{act.handle}</span>
                    )}
                    <span>•</span>
                    <span className="text-[11px] text-stone-500">{getRelativeTime(act.timestamp)}</span>
                  </div>

                  {act.message && (
                    <div className="text-[11px] text-stone-600 italic truncate max-w-md mt-0.5">
                      &ldquo;{act.message}&rdquo;
                    </div>
                  )}
                </div>
              </div>

              {/* Amount & Rank Advancement */}
              <div className="flex items-center sm:flex-col items-end justify-between sm:justify-center gap-1 shrink-0 border-t sm:border-t-0 border-[#EFE8DC] pt-2 sm:pt-0">
                <div className="font-black text-sm text-amber-700">
                  +${act.amount.toLocaleString()}
                </div>

                <div className="flex items-center gap-1 text-[10px]">
                  {isRankJump ? (
                    <span className="rounded-md bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 border border-emerald-200">
                      Rank #{act.oldRank} → #{act.newRank} 🚀
                    </span>
                  ) : act.newRank === 1 ? (
                    <span className="rounded-md bg-amber-400 text-stone-950 font-black px-2 py-0.5">
                      👑 #1 Leader
                    </span>
                  ) : (
                    <span className="rounded-md bg-[#EFE9DF] text-stone-700 font-bold px-2 py-0.5">
                      Rank #{act.newRank}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
