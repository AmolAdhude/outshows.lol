'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { ShowItem, ShowType, Genre, StreamingPlatform, GlobalStats, BackerActivity } from '@/lib/types';
import { Navbar } from '@/components/Navbar';
import { LiveTicker } from '@/components/LiveTicker';
import { LiveStatsBar } from '@/components/LiveStatsBar';
import { HeroBannerSlider } from '@/components/HeroBannerSlider';
import { TopTrending } from '@/components/TopTrending';
import { RecentActivityFeed } from '@/components/RecentActivityFeed';
import { PlatformWars } from '@/components/PlatformWars';
import { CategoryFilter } from '@/components/CategoryFilter';
import { LeaderboardCard } from '@/components/LeaderboardCard';
import { Pagination } from '@/components/Pagination';
import { BidModal } from '@/components/BidModal';
import { SubmitModal } from '@/components/SubmitModal';
import { ShowDetailModal } from '@/components/ShowDetailModal';
import { LiveToastNotification } from '@/components/LiveToastNotification';
import { Film, RefreshCw } from 'lucide-react';
import { fireConfetti } from '@/lib/confetti';
import { useSearchParams } from 'next/navigation';

function MainContent() {
  const searchParams = useSearchParams();

  const [shows, setShows] = useState<ShowItem[]>([]);
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [latestToastActivity, setLatestToastActivity] = useState<BackerActivity | null>(null);

  // Filters & Sorting
  const [selectedType, setSelectedType] = useState<ShowType>('all');
  const [selectedGenre, setSelectedGenre] = useState<Genre>('All');
  const [selectedPlatform, setSelectedPlatform] = useState<StreamingPlatform>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('totalBid');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  // Modals state
  const [bidModalShow, setBidModalShow] = useState<ShowItem | null>(null);
  const [detailModalShow, setDetailModalShow] = useState<ShowItem | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // Fetch data
  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedType !== 'all') params.append('type', selectedType);
      if (selectedPlatform !== 'all') params.append('platform', selectedPlatform);
      if (selectedGenre !== 'All') params.append('genre', selectedGenre);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      if (sortBy) params.append('sortBy', sortBy);

      const res = await fetch(`/api/shows?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setShows(data.data || []);
        if (data.stats) {
          setStats(data.stats);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [selectedType, selectedPlatform, selectedGenre, searchQuery, sortBy]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Reset to page 1 on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedType, selectedPlatform, selectedGenre, searchQuery, sortBy]);

  // Record visitor hit on mount
  useEffect(() => {
    try {
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'visitor' }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }, []);

  // Handle Stripe / PayPal redirect success
  useEffect(() => {
    if (searchParams.get('bid_success') === 'true') {
      fireConfetti();
    }
  }, [searchParams]);

  // Auto-refresh interval every 12 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      fetchData();
    }, 12000);
    return () => clearInterval(timer);
  }, [fetchData]);

  const leader = shows.length > 0 ? shows[0] : null;
  const leaderTotalBid = leader ? leader.totalBid : 0;

  const scrollToPlatformWars = () => {
    const el = document.getElementById('platform-wars');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectShowFromActivity = (showId: string) => {
    const target = shows.find((s) => s.id === showId);
    if (target) {
      setDetailModalShow(target);
    }
  };

  // Compute paginated items
  const totalPages = Math.ceil(shows.length / itemsPerPage) || 1;
  const paginatedShows = shows.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans selection:bg-amber-300 selection:text-stone-950">
      {/* Header */}
      <Navbar
        totalPool={stats?.totalPool || 0}
        totalBids={stats?.totalBids || 0}
        onlineUsers={stats?.onlineUsers || 842}
        totalVisitors={stats?.totalVisitors || 48290}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
        onScrollToPlatformWars={scrollToPlatformWars}
        onSelectTitle={(title) => setSearchQuery(title)}
      />

      {/* Live Scrolling Activity Ticker */}
      <LiveTicker
        activities={stats?.recentActivities || []}
        onSelectShow={handleSelectShowFromActivity}
      />

      <main className="mx-auto flex-1 w-full max-w-7xl px-3 sm:px-6 py-6 space-y-6">
        {/* Live Analytics Stats Bar */}
        <LiveStatsBar
          onlineUsers={stats?.onlineUsers || 842}
          totalVisitors={stats?.totalVisitors || 48290}
          totalClicks={stats?.totalClicks || 124850}
          totalPool={stats?.totalPool || 0}
          totalBids={stats?.totalBids || 0}
        />

        {/* Hero Banner Slider (Overall #1, In Theaters #1, In TV Series #1, In Movies #1, Upcoming #1) */}
        {!searchQuery && shows.length > 0 && (
          <HeroBannerSlider
            allShows={shows}
            leaderTotalBid={leaderTotalBid}
            onOpenBidModal={(s) => setBidModalShow(s)}
            onOpenDetailModal={(s) => setDetailModalShow(s)}
          />
        )}

        {/* Top Trending Shows (Movers & Shakers) */}
        {stats && stats.trendingShows && stats.trendingShows.length > 0 && !searchQuery && (
          <TopTrending
            trendingShows={stats.trendingShows}
            leaderTotalBid={leaderTotalBid}
            onOpenBidModal={(s) => setBidModalShow(s)}
            onOpenDetailModal={(s) => setDetailModalShow(s)}
          />
        )}

        {/* Platform Wars Section */}
        {stats && (
          <PlatformWars
            platformStats={stats.platformStats}
            totalPool={stats.totalPool}
            selectedPlatform={selectedPlatform}
            onSelectPlatform={(p) => setSelectedPlatform(p)}
          />
        )}

        {/* Leaderboard & Live Bidding Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Column: Top Bidded Charts */}
          <div className="lg:col-span-2 space-y-4">
            <CategoryFilter
              selectedType={selectedType}
              onSelectType={setSelectedType}
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
              sortBy={sortBy}
              onSortChange={setSortBy}
              totalResults={shows.length}
            />

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="h-5 w-1.5 rounded-full bg-amber-500" />
                <h2 className="text-lg font-black tracking-tight text-stone-900 uppercase">
                  Top Bidded Leaderboard
                </h2>
              </div>

              <button
                onClick={() => fetchData()}
                className="flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-stone-900 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-[#E8E2D8] bg-white p-16 text-center text-stone-500 flex flex-col items-center justify-center gap-3">
                <RefreshCw className="h-6 w-6 animate-spin text-amber-500" />
                <span className="font-semibold text-xs">Fetching live attention charts...</span>
              </div>
            ) : paginatedShows.length > 0 ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                  {paginatedShows.map((show) => (
                    <LeaderboardCard
                      key={show.id}
                      show={show}
                      leaderTotalBid={leaderTotalBid}
                      onOpenBidModal={(s) => setBidModalShow(s)}
                      onOpenDetailModal={(s) => setDetailModalShow(s)}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={shows.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  onItemsPerPageChange={(num) => {
                    setItemsPerPage(num);
                    setCurrentPage(1);
                  }}
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E8E2D8] bg-white p-12 text-center text-stone-500 space-y-3">
                <Film className="h-8 w-8 mx-auto text-stone-400" />
                <div className="font-bold text-stone-900 text-base">No titles matched your filter.</div>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Add any movie, TV series, or specific season to start the bidding war!
                </p>
                <button
                  onClick={() => setIsSubmitModalOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-800"
                >
                  + Add Title / Season ($1 min)
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Live Bidding Activity Feed */}
          <div className="space-y-4">
            <RecentActivityFeed
              activities={stats?.recentActivities || []}
              onSelectShow={handleSelectShowFromActivity}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-[#E8E2D8] bg-[#F4EFE6] py-8 text-center text-xs text-stone-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-5 items-center justify-center rounded-md bg-amber-400 px-1.5 font-black text-stone-950 text-[11px]">
              OUTSHOWS.LOL
            </span>
            <span className="text-stone-300">•</span>
            <span>Real-time Pay-to-Rank Attention Market for Movies & TV Shows</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-stone-600 font-semibold">
            <span>Starting from $1 • Polar.sh Verified & Global Checkout</span>
            <span className="text-stone-300 hidden sm:inline">•</span>
            <a
              href="https://www.linkedin.com/in/amoladhude-/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-stone-800 border border-[#DCD4C7] hover:border-amber-500 hover:text-amber-700 transition-colors shadow-xs"
            >
              <svg className="h-3.5 w-3.5 fill-[#0A66C2]" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
              <span>Developed by <strong className="font-extrabold text-stone-900">Amol Adhude</strong></span>
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <BidModal
        isOpen={Boolean(bidModalShow)}
        onClose={() => setBidModalShow(null)}
        show={bidModalShow}
        leaderTotalBid={leaderTotalBid}
        allShows={shows}
        onBidPlaced={() => {
          fetchData();
        }}
      />

      <SubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onShowCreated={() => {
          fetchData();
        }}
      />

      <ShowDetailModal
        isOpen={Boolean(detailModalShow)}
        onClose={() => setDetailModalShow(null)}
        show={detailModalShow}
        leaderTotalBid={leaderTotalBid}
        onOpenBidModal={(s) => setBidModalShow(s)}
      />

      {/* Live Toast Notification on Outbids */}
      <LiveToastNotification
        activity={latestToastActivity}
        onClose={() => setLatestToastActivity(null)}
        onSelectShow={handleSelectShowFromActivity}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2] text-stone-900 flex items-center justify-center font-bold">Loading Charts...</div>}>
      <MainContent />
    </Suspense>
  );
}
