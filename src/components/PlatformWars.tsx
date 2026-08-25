'use client';

import React from 'react';
import { PlatformStat, StreamingPlatform } from '@/lib/types';
import { Swords, Trophy, Flame } from 'lucide-react';

interface PlatformWarsProps {
  platformStats: PlatformStat[];
  totalPool: number;
  selectedPlatform: StreamingPlatform;
  onSelectPlatform: (platform: StreamingPlatform) => void;
}

export const PlatformWars: React.FC<PlatformWarsProps> = ({
  platformStats,
  totalPool,
  selectedPlatform,
  onSelectPlatform,
}) => {
  const activePlatforms = platformStats.filter((p) => p.totalBid > 0);

  return (
    <section id="platform-wars" className="rounded-2xl border border-[#E8E2D8] bg-white p-4 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0EAE1] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-white shadow-xs">
            <Swords className="h-4 w-4 text-amber-400" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-stone-900 flex items-center gap-2">
              STREAMING PLATFORM WARS
              <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700 border border-stone-200 uppercase">
                BATTLE FOR ATTENTION
              </span>
            </h2>
            <p className="text-xs text-stone-500 font-medium">
              Real-time capital deployed by fans across streaming services & cinema
            </p>
          </div>
        </div>

        {selectedPlatform !== 'all' && (
          <button
            onClick={() => onSelectPlatform('all')}
            className="text-xs font-bold text-amber-700 hover:text-amber-800 underline self-start sm:self-auto"
          >
            Clear Platform Filter (Show All)
          </button>
        )}
      </div>

      {/* Multi-segmented distribution bar */}
      <div className="space-y-1.5">
        <div className="h-4 w-full overflow-hidden rounded-full bg-stone-100 flex p-0.5 border border-[#E8E2D8]">
          {activePlatforms.map((platform) => {
            const pct = totalPool > 0 ? (platform.totalBid / totalPool) * 100 : 0;
            if (pct < 1) return null;
            return (
              <div
                key={platform.id}
                style={{
                  width: `${pct}%`,
                  backgroundColor: platform.color,
                }}
                className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                title={`${platform.name}: $${platform.totalBid.toLocaleString()} (${pct.toFixed(1)}%)`}
                onClick={() =>
                  onSelectPlatform(selectedPlatform === platform.id ? 'all' : platform.id)
                }
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-500 font-semibold px-1">
          <span>Market Share % of Total Bidded Pool</span>
          <span>${totalPool.toLocaleString()} Total Backing</span>
        </div>
      </div>

      {/* Platform Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {platformStats.map((platform, idx) => {
          const isSelected = selectedPlatform === platform.id;
          const share = totalPool > 0 ? ((platform.totalBid / totalPool) * 100).toFixed(1) : '0.0';

          return (
            <div
              key={platform.id}
              onClick={() =>
                onSelectPlatform(isSelected ? 'all' : platform.id)
              }
              className={`flex flex-col justify-between rounded-xl p-3 border transition-all cursor-pointer ${
                isSelected
                  ? 'border-amber-500 bg-amber-50/50 shadow-sm ring-1 ring-amber-400'
                  : 'border-[#E8E2D8] bg-[#FAF7F2] hover:border-[#D0C6B8] hover:bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: platform.color }}
                  />
                  {idx === 0 && (
                    <span className="flex items-center gap-0.5 text-[10px] font-black text-amber-700">
                      <Trophy className="h-3 w-3 text-amber-600" />
                      #1
                    </span>
                  )}
                </div>

                <div className="font-extrabold text-xs text-stone-900 mt-2 truncate">
                  {platform.name}
                </div>

                <div className="text-[10px] text-stone-500 font-medium truncate mt-0.5">
                  {platform.topShowTitle || 'No titles yet'}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-[#EFE8DC]">
                <div className="font-black text-sm text-stone-950">
                  ${platform.totalBid.toLocaleString()}
                </div>
                <div className="flex items-center justify-between text-[10px] text-stone-500 font-semibold mt-0.5">
                  <span>{platform.showCount} titles</span>
                  <span className="font-bold text-amber-700">{share}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
