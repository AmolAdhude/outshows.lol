'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Menu, Search, Plus, Trophy, Film, X } from 'lucide-react';
import { ImdbSearchResult } from '@/lib/imdb';
import Image from 'next/image';

interface NavbarProps {
  totalPool: number;
  totalBids: number;
  onlineUsers?: number;
  totalVisitors?: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenSubmitModal: () => void;
  onScrollToPlatformWars: () => void;
  onSelectTitle?: (title: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalPool,
  totalBids,
  onlineUsers = 842,
  totalVisitors = 48290,
  searchQuery,
  onSearchChange,
  onOpenSubmitModal,
  onScrollToPlatformWars,
  onSelectTitle,
}) => {
  const [liveSuggestions, setLiveSuggestions] = useState<ImdbSearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Live search debounce
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setLiveSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await fetch(`/api/imdb?q=${encodeURIComponent(searchQuery.trim())}`);
        const data = await res.json();
        if (data.success && data.data) {
          setLiveSuggestions(data.data.slice(0, 5));
          setShowDropdown(true);
        }
      } catch {
        // ignore
      } finally {
        setSearchLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8E2D8] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onSearchChange('')}>
            <div className="flex h-8 items-center justify-center rounded-lg bg-[#F59E0B] px-2.5 shadow-sm">
              <span className="font-black text-base tracking-tight text-stone-950 font-sans">
                OUTSHOWS
              </span>
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                Pay-to-Rank
              </span>
              <span className="text-[10px] text-stone-500 font-semibold">Movies & Shows</span>
            </div>
          </div>

          {/* Menu Button */}
          <button
            onClick={onScrollToPlatformWars}
            className="hidden md:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-[#EFE9DF] hover:text-stone-950 transition-colors"
          >
            <Menu className="h-4 w-4" />
            <span>Platform Wars</span>
          </button>
        </div>

        {/* Global Search Bar with Live Suggestions */}
        <div ref={dropdownRef} className="relative flex-1 max-w-xs sm:max-w-md lg:max-w-lg">
          <div className="flex items-center rounded-xl border border-[#DCD4C7] bg-white shadow-sm focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500 transition-all">
            <div className="hidden sm:flex items-center gap-1 border-r border-[#EFE9DF] px-2.5 py-1.5 text-xs font-bold text-stone-600">
              <Film className="h-3.5 w-3.5 text-amber-600" />
              <span>All</span>
            </div>
            <input
              type="text"
              placeholder="Search movie, show, season title..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => {
                if (liveSuggestions.length > 0) setShowDropdown(true);
              }}
              className="w-full bg-transparent px-3 py-1.5 text-xs sm:text-sm text-stone-900 placeholder-stone-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  onSearchChange('');
                  setShowDropdown(false);
                }}
                className="px-2 text-xs text-stone-400 hover:text-stone-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <div className="pr-2.5 text-stone-400">
              <Search className="h-4 w-4" />
            </div>
          </div>

          {/* Live Autocomplete Dropdown */}
          {showDropdown && liveSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-[#E0D7C9] bg-white shadow-2xl overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500 border-b border-[#F0EAE1] flex items-center justify-between bg-[#FDFBF7]">
                <span>Matching Titles</span>
                <span className="text-amber-700 font-bold">Movies & Shows</span>
              </div>
              <div className="divide-y divide-[#F0EAE1] max-h-72 overflow-y-auto">
                {liveSuggestions.map((item) => (
                  <div
                    key={item.imdbId}
                    onClick={() => {
                      onSearchChange(item.title);
                      setShowDropdown(false);
                      if (onSelectTitle) onSelectTitle(item.title);
                    }}
                    className="flex items-center gap-3 p-2.5 hover:bg-[#FAF6EF] cursor-pointer transition-colors"
                  >
                    <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded bg-stone-100 border border-[#E8E2D8]">
                      <Image
                        src={item.poster}
                        alt={item.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-stone-900 truncate flex items-center gap-1.5">
                        {item.title}
                        <span className="text-stone-500 font-normal">({item.year})</span>
                      </div>
                      <div className="text-[10px] text-amber-700 font-bold capitalize mt-0.5">
                        {item.type}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Global Pool & Live Online Indicator & Action Button */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Live Online Users Indicator */}
          <div className="hidden lg:flex items-center gap-2 rounded-xl border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs shadow-xs">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <div>
              <span className="font-black text-stone-900 leading-tight block">
                {onlineUsers.toLocaleString()}
              </span>
              <span className="text-[9px] uppercase text-stone-500 font-bold block leading-none">
                Online Now
              </span>
            </div>
          </div>

          {/* Header Bidded Metric */}
          <div className="hidden xl:flex items-center gap-2 rounded-xl border border-[#E5DFD5] bg-white px-3 py-1 text-xs shadow-xs">
            <Trophy className="h-3.5 w-3.5 text-amber-600" />
            <div>
              <span className="text-[10px] uppercase text-stone-500 font-bold block leading-tight">
                Total Pool
              </span>
              <span className="font-black text-stone-900">${totalPool.toLocaleString()}</span>
            </div>
          </div>

          {/* Submit Show Button */}
          <button
            onClick={onOpenSubmitModal}
            className="flex items-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95 shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[3] text-amber-400" />
            <span className="hidden sm:inline">Add Title / Season</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
};
