'use client';

import React, { useState, useEffect } from 'react';
import { ShowItem } from '@/lib/types';
import { Crown, Film, Tv, Sparkles, ChevronLeft, ChevronRight, Zap, Bookmark, Popcorn, Clock } from 'lucide-react';
import { PosterImage } from './PosterImage';

interface HeroBannerSliderProps {
  allShows: ShowItem[];
  leaderTotalBid: number;
  onOpenBidModal: (show: ShowItem) => void;
  onOpenDetailModal: (show: ShowItem) => void;
}

interface BannerSlide {
  key: string;
  categoryLabel: string;
  categoryIcon: React.ReactNode;
  badgeBg: string;
  badgeText: string;
  show: ShowItem;
}

export const HeroBannerSlider: React.FC<HeroBannerSliderProps> = ({
  allShows,
  leaderTotalBid,
  onOpenBidModal,
  onOpenDetailModal,
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  if (!allShows || allShows.length === 0) return null;

  // 1. Overall #1 Leader
  const overallLeader = allShows[0];

  // 2. In Theaters #1 (theatrical / cinema)
  const theatricalLeader =
    allShows.find((s) => s.platform === 'theatrical') ||
    allShows.find((s) => s.genres.includes('Action') || s.type === 'movie') ||
    overallLeader;

  // 3. In TV Series #1 (TV Series / Seasons)
  const tvSeriesLeader =
    allShows.find((s) => s.type === 'show' || s.type === 'season') || overallLeader;

  // 4. In Movies #1 (Feature Films)
  const moviesLeader =
    allShows.find((s) => s.type === 'movie') ||
    allShows.find((s) => !s.seasonNumber) ||
    overallLeader;

  // 5. Upcoming #1 (Anticipated / Future releases)
  const upcomingLeader =
    allShows.find((s) => s.isUpcoming) ||
    allShows.find((s) => s.year >= 2025) ||
    allShows[Math.min(3, allShows.length - 1)];

  // Assemble Slides
  const slides: BannerSlide[] = [
    {
      key: 'overall',
      categoryLabel: 'OVERALL #1 CHAMPION',
      categoryIcon: <Crown className="h-3.5 w-3.5 fill-current" />,
      badgeBg: 'bg-amber-400',
      badgeText: 'text-stone-950',
      show: overallLeader,
    },
    {
      key: 'theaters',
      categoryLabel: 'IN THEATERS #1',
      categoryIcon: <Popcorn className="h-3.5 w-3.5" />,
      badgeBg: 'bg-amber-100 border border-amber-300',
      badgeText: 'text-amber-900',
      show: theatricalLeader,
    },
    {
      key: 'tv-series',
      categoryLabel: 'IN TV SERIES #1',
      categoryIcon: <Tv className="h-3.5 w-3.5" />,
      badgeBg: 'bg-sky-100 border border-sky-300',
      badgeText: 'text-sky-900',
      show: tvSeriesLeader,
    },
    {
      key: 'movies',
      categoryLabel: 'IN MOVIES #1',
      categoryIcon: <Film className="h-3.5 w-3.5" />,
      badgeBg: 'bg-indigo-100 border border-indigo-300',
      badgeText: 'text-indigo-900',
      show: moviesLeader,
    },
    {
      key: 'upcoming',
      categoryLabel: 'UPCOMING #1',
      categoryIcon: <Clock className="h-3.5 w-3.5" />,
      badgeBg: 'bg-rose-100 border border-rose-300',
      badgeText: 'text-rose-900',
      show: upcomingLeader,
    },
  ];

  // Auto-play timer
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const activeSlide = slides[currentSlideIndex] || slides[0];
  const activeShow = activeSlide.show;

  const isRankOne = activeShow.rank === 1;
  const amountToOvertakeLeader = isRankOne
    ? 1
    : Math.max(1, leaderTotalBid - activeShow.totalBid + 1);

  const prevSlide = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white p-4 sm:p-7 shadow-sm transition-all"
    >
      {/* Category Tabs Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#F0EAE1] pb-3 mb-5 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {slides.map((slide, idx) => {
            const isActive = idx === currentSlideIndex;
            return (
              <button
                key={slide.key}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-[#FAF7F2] text-stone-600 hover:bg-[#F0EAE1] hover:text-stone-900 border border-[#E8E2D8]'
                }`}
              >
                {slide.categoryIcon}
                <span>{slide.categoryLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Prev / Next Controls */}
        <div className="hidden sm:flex items-center gap-1">
          <button
            onClick={prevSlide}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E0D7C9] bg-[#FAF7F2] text-stone-700 hover:bg-white transition-colors"
            title="Previous Slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={nextSlide}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E0D7C9] bg-[#FAF7F2] text-stone-700 hover:bg-white transition-colors"
            title="Next Slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Card Content */}
      <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8 animate-in fade-in duration-300">
        {/* Poster with Bookmark */}
        <div
          onClick={() => onOpenDetailModal(activeShow)}
          className="relative h-64 w-44 sm:h-76 sm:w-52 shrink-0 overflow-hidden rounded-2xl bg-stone-100 cursor-pointer shadow-md group border border-[#E0D7C9]"
        >
          <PosterImage
            src={activeShow.posterUrl}
            alt={activeShow.title}
            fallbackTitle={activeShow.title}
            priority
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-0 left-0 bg-stone-900/70 p-1.5 text-amber-400 rounded-br z-10">
            <Bookmark className="h-4 w-4 fill-amber-400" />
          </div>
          <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-stone-950/80 backdrop-blur-md p-1.5 text-center text-[11px] font-black text-amber-400 z-10 border border-stone-800">
            👑 #{activeShow.rank} ON LEADERBOARD
          </div>
        </div>

        {/* Info & Outbid Controls */}
        <div className="flex-1 flex flex-col justify-between space-y-3.5 w-full">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-black shadow-xs ${activeSlide.badgeBg} ${activeSlide.badgeText}`}
              >
                {activeSlide.categoryIcon}
                {activeSlide.categoryLabel}
              </span>
              <span className="rounded-md bg-[#F4EFE6] px-2.5 py-0.5 text-xs font-bold text-stone-700 border border-[#E5DFD5]">
                {activeShow.platformName}
              </span>
              {activeShow.seasonNumber && (
                <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                  Season {activeShow.seasonNumber}
                </span>
              )}
            </div>

            <h1
              onClick={() => onOpenDetailModal(activeShow)}
              className="text-2xl sm:text-4xl font-black text-stone-950 hover:text-amber-600 cursor-pointer mt-2.5 tracking-tight"
            >
              {activeShow.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-stone-500 font-semibold">
              <span>{activeShow.year}</span>
              <span>•</span>
              {activeShow.runtime && <span>{activeShow.runtime}</span>}
              <span>•</span>
              <span>{activeShow.genres.join(', ')}</span>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-stone-700 leading-relaxed line-clamp-3 font-normal">
              {activeShow.synopsis}
            </p>

            <div className="mt-2 text-xs text-stone-600 space-y-0.5">
              {activeShow.director && (
                <div>
                  <span className="text-stone-400 font-semibold">Director:</span>{' '}
                  <span className="text-stone-900 font-medium">{activeShow.director}</span>
                </div>
              )}
              {activeShow.actors && (
                <div>
                  <span className="text-stone-400 font-semibold">Stars:</span>{' '}
                  <span className="text-stone-900 font-medium">{activeShow.actors}</span>
                </div>
              )}
            </div>
          </div>

          {/* Pool & Quick Outbid Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F0EAE1] pt-3.5 mt-2">
            <div>
              <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                CATEGORY LEADER POOL
              </div>
              <div className="text-2xl sm:text-3xl font-black text-stone-950">
                ${activeShow.totalBid.toLocaleString()}
                <span className="text-xs font-semibold text-stone-500 ml-2">
                  ({activeShow.bidCount} total bids)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => onOpenDetailModal(activeShow)}
                className="rounded-xl border border-[#DCD4C7] bg-[#FAF7F2] px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-[#F0EAE1] hover:text-stone-900 transition-colors"
              >
                View Details
              </button>

              <button
                onClick={() => onOpenBidModal(activeShow)}
                className="flex items-center gap-1.5 rounded-xl bg-[#F59E0B] hover:bg-amber-500 px-5 py-2.5 text-xs sm:text-sm font-black text-stone-950 transition-all shadow-sm active:scale-95"
              >
                <Zap className="h-4 w-4 fill-current" />
                <span>
                  {isRankOne
                    ? 'Defend #1 Spot ($1 min)'
                    : `Boost Spot ($${amountToOvertakeLeader.toLocaleString()})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Slider Indicator Dots (Mobile) */}
      <div className="flex sm:hidden items-center justify-center gap-1.5 mt-4">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlideIndex(idx)}
            className={`h-2 rounded-full transition-all ${
              idx === currentSlideIndex ? 'w-6 bg-stone-900' : 'w-2 bg-stone-300'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
