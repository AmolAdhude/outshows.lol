'use client';

import React, { useState, useEffect } from 'react';
import { ShowItem } from '@/lib/types';
import { Zap, Sparkles, X, TrendingUp, Crown, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { PosterImage } from './PosterImage';
import { fireConfetti } from '@/lib/confetti';

interface BidModalProps {
  isOpen: boolean;
  onClose: () => void;
  show: ShowItem | null;
  leaderTotalBid: number;
  allShows: ShowItem[];
  onBidPlaced: () => void;
}

export const BidModal: React.FC<BidModalProps> = ({
  isOpen,
  onClose,
  show,
  leaderTotalBid,
  allShows,
  onBidPlaced,
}) => {
  const [amount, setAmount] = useState<number>(1);
  const [backerName, setBackerName] = useState('');
  const [handle, setHandle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Keyboard escape listener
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
  const amountToTakeNumberOne = isRankOne ? 1 : Math.max(1, leaderTotalBid - show.totalBid + 1);

  // Calculate estimated simulated new rank
  const simulatedTotalBid = show.totalBid + (Number(amount) || 0);
  let simulatedRank = 1;
  for (const s of allShows) {
    if (s.id === show.id) continue;
    if (s.totalBid >= simulatedTotalBid) {
      simulatedRank += 1;
    }
  }

  const handlePlaceBid = async (isDemo = false) => {
    if (!amount || amount < 1) {
      setError('Please enter a valid bid amount of at least $1.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      setRedirectUrl(null);

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          showId: show.id,
          amount: Number(amount),
          backerName: backerName.trim() || 'Polar Supporter',
          handle: handle.trim() ? (handle.startsWith('@') ? handle : `@${handle}`) : undefined,
          message: message.trim() || undefined,
          isDemo,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to initialize Polar checkout');
      }

      // If Polar checkout URL returned, immediately redirect
      if (data.checkoutUrl && !isDemo) {
        setRedirectUrl(data.checkoutUrl);
        window.location.assign(data.checkoutUrl);
        return;
      }

      // Demo mode fallback
      fireConfetti();
      setSuccessMessage(data.message || `Successfully boosted ${show.title}!`);
      onBidPlaced();

      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 1800);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#F0EAE1] bg-[#FAF7F2] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-200 border border-[#E0D7C9]">
              <PosterImage
                src={show.posterUrl}
                alt={show.title}
                fallbackTitle={show.title}
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800 border border-amber-200">
                  Rank #{show.rank}
                </span>
                <span className="text-xs text-stone-600 font-semibold">
                  {show.platformName}
                </span>
              </div>
              <h2 className="text-base font-extrabold text-stone-900 mt-0.5 line-clamp-1">
                {show.title}
              </h2>
              <div className="text-xs text-stone-500 font-medium">
                Current Pool: <strong className="text-stone-900 font-black">${show.totalBid.toLocaleString()}</strong> ({show.bidCount} bids)
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-white border border-[#E0D7C9] p-1.5 text-stone-500 hover:text-stone-900 transition-colors shadow-xs"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Quick Outbid Presets starting from $1 */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-stone-800 mb-1.5">
              Select Bid Amount (Starts from $1)
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[1, 5, 10, 25, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`rounded-xl py-2 px-3 text-xs font-extrabold border transition-all ${
                    amount === preset
                      ? 'border-amber-500 bg-amber-400 text-stone-950 shadow-xs'
                      : 'border-[#E0D7C9] bg-[#FAF7F2] text-stone-700 hover:bg-white hover:border-stone-400'
                  }`}
                >
                  ${preset}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setAmount(amountToTakeNumberOne)}
                className={`rounded-xl py-2 px-2 text-xs font-black border transition-all flex items-center justify-center gap-1 ${
                  amount === amountToTakeNumberOne
                    ? 'border-amber-500 bg-amber-400 text-stone-950 shadow-xs'
                    : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Crown className="h-3 w-3 text-amber-600" />
                #1 (${amountToTakeNumberOne.toLocaleString()})
              </button>
            </div>

            {/* Custom Amount Input */}
            <div className="relative mt-2.5">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-amber-600">
                $
              </span>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="Enter custom amount ($1 minimum)"
                value={amount || ''}
                onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white py-2 pl-8 pr-3 text-sm font-extrabold text-stone-900 focus:border-amber-500 focus:outline-none shadow-xs"
              />
            </div>
          </div>

          {/* Live Rank Simulator Preview */}
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-3.5 text-xs text-stone-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-stone-950 shrink-0">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <div className="font-extrabold text-stone-900">
                  Projected New Rank: <span className="text-amber-800 font-black">#{simulatedRank}</span>
                </div>
                <div className="text-xs text-stone-600">
                  {simulatedRank < show.rank
                    ? `🔥 Jumps up ${show.rank - simulatedRank} position${show.rank - simulatedRank > 1 ? 's' : ''}!`
                    : simulatedRank === 1
                    ? '👑 Crowned #1 on Leaderboard!'
                    : `Strengthens #${show.rank} spot`}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-stone-500 uppercase font-bold">New Pool</div>
              <div className="font-black text-sm text-stone-950">
                ${(show.totalBid + (Number(amount) || 0)).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Backer Details */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Your Name / Alias
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cinephile99"
                  value={backerName}
                  onChange={(e) => setBackerName(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  X / Social Handle (Optional)
                </label>
                <input
                  type="text"
                  placeholder="@handle"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Fan Review / Shoutout (Will appear on live ticker)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Best episode in television history!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none resize-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="font-bold">{successMessage}</span>
            </div>
          )}

          {redirectUrl && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900 text-center space-y-1 animate-in fade-in">
              <div className="font-bold">Redirecting to Polar Checkout...</div>
              <a
                href={redirectUrl}
                className="inline-flex items-center gap-1 font-extrabold text-blue-600 hover:underline"
              >
                Click here if you are not redirected automatically <ArrowRight className="h-3 w-3" />
              </a>
            </div>
          )}

          {/* Single Polar.sh Official Checkout Action */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              disabled={loading}
              onClick={() => handlePlaceBid(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0062FF] hover:bg-[#0050d0] py-3.5 px-4 text-xs sm:text-sm font-black text-white transition-all shadow-md active:scale-98 disabled:opacity-50"
            >
              <span>
                {loading ? 'Opening Polar Checkout...' : `Pay $${(amount || 1).toLocaleString()} with Polar.sh`}
              </span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-500 font-medium pt-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Secure global checkout powered by Polar.sh (Cards, Apple Pay, Google Pay)</span>
            </div>

            {/* Instant Demo Option */}
            <button
              type="button"
              disabled={loading}
              onClick={() => handlePlaceBid(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#DCD4C7] bg-[#FAF7F2] py-2 px-3 text-[11px] font-bold text-stone-600 hover:bg-white transition-all mt-1"
            >
              <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
              <span>Instant Test Outbid (1-Click Demo)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
