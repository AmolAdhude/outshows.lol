'use client';

import React from 'react';
import { Users, MousePointerClick, Trophy, Eye, Flame } from 'lucide-react';

interface LiveStatsBarProps {
  onlineUsers?: number;
  totalVisitors?: number;
  totalClicks?: number;
  totalPool?: number;
  totalBids?: number;
}

export const LiveStatsBar: React.FC<LiveStatsBarProps> = ({
  onlineUsers = 842,
  totalVisitors = 48290,
  totalClicks = 124850,
  totalPool = 0,
  totalBids = 0,
}) => {
  return (
    <div className="w-full rounded-2xl border border-[#E8E2D8] bg-white p-3.5 sm:p-4 shadow-sm">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F0EAE1]">
        {/* Currently Online */}
        <div className="flex items-center gap-3 px-2 pt-2 sm:pt-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500">
              Currently Online
            </div>
            <div className="text-base sm:text-lg font-black text-stone-900 flex items-center gap-1.5">
              <span>{onlineUsers.toLocaleString()}</span>
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[9px] font-bold text-emerald-800 border border-emerald-200">
                LIVE
              </span>
            </div>
          </div>
        </div>

        {/* Total Visitors */}
        <div className="flex items-center gap-3 px-2 pt-2 sm:pt-0 sm:pl-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
            <Eye className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Visitors
            </div>
            <div className="text-base sm:text-lg font-black text-stone-900">
              {totalVisitors.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Total Clicks / Actions */}
        <div className="flex items-center gap-3 px-2 pt-2 sm:pt-0 sm:pl-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
            <MousePointerClick className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Clicks & Actions
            </div>
            <div className="text-base sm:text-lg font-black text-stone-900">
              {totalClicks.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Total Bidded Pool */}
        <div className="flex items-center gap-3 px-2 pt-2 sm:pt-0 sm:pl-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-stone-950 shadow-xs">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Bidded Pool
            </div>
            <div className="text-base sm:text-lg font-black text-stone-950">
              ${totalPool.toLocaleString()}
              <span className="text-[11px] font-semibold text-stone-500 ml-1">
                ({totalBids} bids)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
