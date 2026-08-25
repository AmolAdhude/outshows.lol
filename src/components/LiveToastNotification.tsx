'use client';

import React, { useEffect } from 'react';
import { BackerActivity } from '@/lib/types';
import { Flame, X } from 'lucide-react';
import { PosterImage } from './PosterImage';

interface LiveToastNotificationProps {
  activity: BackerActivity | null;
  onClose: () => void;
  onSelectShow?: (showId: string) => void;
}

export const LiveToastNotification: React.FC<LiveToastNotificationProps> = ({
  activity,
  onClose,
  onSelectShow,
}) => {
  useEffect(() => {
    if (activity) {
      const timer = setTimeout(() => {
        onClose();
      }, 5500);
      return () => clearTimeout(timer);
    }
  }, [activity, onClose]);

  if (!activity) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm animate-in slide-in-from-bottom-5 duration-300">
      <div
        onClick={() => onSelectShow && onSelectShow(activity.showId)}
        className="flex items-center gap-3 rounded-2xl border border-amber-400 bg-white p-3.5 shadow-xl shadow-amber-500/10 cursor-pointer hover:bg-[#FAF7F2] transition-colors"
      >
        <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-200 border border-[#E0D7C9]">
          <PosterImage
            src={activity.posterUrl}
            alt={activity.showTitle}
            fallbackTitle={activity.showTitle}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-amber-700">
            <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            <span>NEW OUTBID PLACED</span>
          </div>

          <div className="font-extrabold text-xs text-stone-900 truncate mt-0.5">
            {activity.showTitle}
          </div>

          <div className="text-xs text-stone-600 truncate">
            <span className="font-black text-amber-700">+${activity.amount}</span> by{' '}
            <span className="font-bold text-stone-900">{activity.backerName}</span>
          </div>

          <div className="text-[11px] text-emerald-700 font-bold mt-0.5">
            Now Rank #{activity.newRank} on Leaderboard 🚀
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="rounded-full p-1 text-stone-400 hover:text-stone-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
