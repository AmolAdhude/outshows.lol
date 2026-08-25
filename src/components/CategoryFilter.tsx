'use client';

import React from 'react';
import { ShowType, Genre } from '@/lib/types';
import { Film, Tv, Layers, Flame, ArrowUpDown } from 'lucide-react';

interface CategoryFilterProps {
  selectedType: ShowType;
  onSelectType: (type: ShowType) => void;
  selectedGenre: Genre;
  onSelectGenre: (genre: Genre) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  totalResults: number;
}

const GENRES: Genre[] = [
  'All',
  'Drama',
  'Crime',
  'Sci-Fi',
  'Action',
  'Thriller',
  'Anime',
  'Comedy',
  'Animation',
  'Adventure',
  'Mystery',
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedType,
  onSelectType,
  selectedGenre,
  onSelectGenre,
  sortBy,
  onSortChange,
  totalResults,
}) => {
  return (
    <div className="space-y-3">
      {/* Category Tabs & Sort Selector */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-[#E8E2D8] pb-3">
        {/* Main Format Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#FAF7F2] p-1.5 border border-[#E8E2D8]">
          <button
            onClick={() => onSelectType('all')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              selectedType === 'all'
                ? 'bg-white text-stone-950 shadow-sm border border-[#DCD4C7]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>Top Bidded Leaderboard</span>
          </button>

          <button
            onClick={() => onSelectType('season')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              selectedType === 'season'
                ? 'bg-white text-stone-950 shadow-sm border border-[#DCD4C7]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-amber-600" />
            <span>Specific Seasons</span>
          </button>

          <button
            onClick={() => onSelectType('show')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              selectedType === 'show'
                ? 'bg-white text-stone-950 shadow-sm border border-[#DCD4C7]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Tv className="h-3.5 w-3.5 text-sky-600" />
            <span>TV Series</span>
          </button>

          <button
            onClick={() => onSelectType('movie')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              selectedType === 'movie'
                ? 'bg-white text-stone-950 shadow-sm border border-[#DCD4C7]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Film className="h-3.5 w-3.5 text-indigo-600" />
            <span>Feature Movies</span>
          </button>
        </div>

        {/* Sort By Dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="flex items-center gap-1.5 text-xs text-stone-500 font-bold">
            <ArrowUpDown className="h-3.5 w-3.5 text-amber-600" />
            <span>Sort by:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-xl border border-[#DCD4C7] bg-white px-3 py-1.5 text-xs font-bold text-stone-900 focus:border-amber-500 focus:outline-none shadow-xs"
          >
            <option value="totalBid">Highest Bidded Pool ($)</option>
            <option value="mostBids">Most Bids Placed</option>
            <option value="year">Release Year (Newest)</option>
          </select>
        </div>
      </div>

      {/* Genre Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] uppercase font-bold text-stone-400 mr-1 shrink-0">
          Genre:
        </span>
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => onSelectGenre(genre)}
            className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-all ${
              selectedGenre === genre
                ? 'bg-stone-900 text-white shadow-xs'
                : 'border border-[#E2D9CC] bg-white text-stone-600 hover:border-stone-400 hover:text-stone-900'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>
    </div>
  );
};
