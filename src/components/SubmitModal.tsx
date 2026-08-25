'use client';

import React, { useState, useEffect } from 'react';
import { StreamingPlatform, ShowType } from '@/lib/types';
import { Plus, X, Search, CheckCircle2, AlertCircle, Lock, Film, Sparkles } from 'lucide-react';
import { ImdbSearchResult } from '@/lib/imdb';
import { PosterImage } from './PosterImage';
import Image from 'next/image';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowCreated: () => void;
}

export const SubmitModal: React.FC<SubmitModalProps> = ({
  isOpen,
  onClose,
  onShowCreated,
}) => {
  // Form State
  const [title, setTitle] = useState('');
  const [parentShowTitle, setParentShowTitle] = useState('');
  const [seasonNumber, setSeasonNumber] = useState<number | ''>('');
  const [type, setType] = useState<ShowType>('show');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [genres, setGenres] = useState<string>('Drama, Thriller');
  const [platform, setPlatform] = useState<StreamingPlatform>('other');
  const [customPlatformName, setCustomPlatformName] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [director, setDirector] = useState('');
  const [actors, setActors] = useState('');
  const [runtime, setRuntime] = useState('');
  const [imdbId, setImdbId] = useState('');

  // Initial Bid ($1 minimum)
  const [initialBid, setInitialBid] = useState<number>(1);
  const [backerName, setBackerName] = useState('');
  const [handle, setHandle] = useState('');
  const [message, setMessage] = useState('Launched on Outshows!');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Live Title Search & Auto-import
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ImdbSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasAutoFetched, setHasAutoFetched] = useState(false);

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

  // Live search debounce
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const res = await fetch(`/api/imdb?q=${encodeURIComponent(searchQuery.trim())}`);
        const data = await res.json();
        if (data.success && data.data) {
          setSearchResults(data.data.slice(0, 6));
        }
      } catch {
        // ignore
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle selecting a search result to auto-populate metadata
  const handleSelectTitle = async (item: ImdbSearchResult) => {
    setTitle(item.title);
    setSearchQuery(item.title);
    setSearchResults([]);
    setHasAutoFetched(true);

    if (item.poster) setPosterUrl(item.poster);
    if (item.year) setYear(parseInt(item.year) || new Date().getFullYear());
    if (item.imdbId) setImdbId(item.imdbId);

    const detectedType = item.type?.toLowerCase().includes('series') ? 'show' : 'movie';
    setType(detectedType as ShowType);

    // Default platform to other so user can select where to stream
    setPlatform('other');

    // Fetch full verified details
    try {
      setSearching(true);
      const res = await fetch(`/api/imdb?id=${encodeURIComponent(item.imdbId || item.title)}`);
      const details = await res.json();

      if (details.success && details.data) {
        const d = details.data;
        if (d.director) setDirector(d.director);
        if (d.actors) setActors(d.actors);
        if (d.plot) setSynopsis(d.plot);
        if (d.runtime) setRuntime(d.runtime);
        if (d.genre) setGenres(d.genre);
      }
    } catch {
      // ignore
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please search and select a title first.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const genreArray = genres
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);

      const res = await fetch('/api/shows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          parentShowTitle: parentShowTitle.trim() || undefined,
          seasonNumber: seasonNumber !== '' ? Number(seasonNumber) : undefined,
          type,
          year: Number(year) || new Date().getFullYear(),
          genres: genreArray.length > 0 ? genreArray : ['Drama'],
          platform,
          customPlatformName: platform === 'other' ? customPlatformName.trim() || 'Other / Independent' : undefined,
          posterUrl:
            posterUrl.trim() ||
            'https://m.media-amazon.com/images/M/MV5BOWE4NTc3YmYtNmU2Mi00ZjhkLWE1MTItZmM1M2U1ODU3YjFlXkEyXkFqcGc@._V1_.jpg',
          synopsis: synopsis.trim() || 'Official title overview verified from database.',
          director: director.trim() || undefined,
          actors: actors.trim() || undefined,
          runtime: runtime.trim() || undefined,
          imdbId: imdbId.trim() || undefined,
          initialBid: Math.max(1, Number(initialBid) || 1),
          backerName: backerName.trim() || 'Founding Supporter',
          handle: handle.trim() ? (handle.startsWith('@') ? handle : `@${handle}`) : undefined,
          message: message.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create title');
      }

      setSuccess(true);
      onShowCreated();
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#F0EAE1] bg-[#FAF7F2] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-stone-950 shadow-xs">
              <Plus className="h-5 w-5 stroke-[3]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-stone-900">
                Add Movie, Show or Season
              </h2>
              <p className="text-xs text-stone-500 font-medium">
                Search title to auto-import verified poster & storyline ($1 min bid)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-white border border-[#E0D7C9] p-1.5 text-stone-500 hover:text-stone-900 transition-colors shadow-xs"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Step 1: Real-time Title Search Box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-black uppercase tracking-wider text-amber-800 flex items-center justify-between">
              <span>1. Search Title to Auto-Import (Movies & Shows)</span>
              {hasAutoFetched && (
                <span className="text-emerald-700 font-bold flex items-center gap-1 normal-case text-[11px]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Metadata Loaded
                </span>
              )}
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Type movie, series or season name (e.g. Inception, Severance, Dune)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-[#FAF7F2] py-2 pl-9 pr-3 text-xs sm:text-sm text-stone-900 focus:border-amber-500 focus:bg-white focus:outline-none shadow-xs font-medium"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            </div>

            {/* Suggestions list */}
            {searchResults.length > 0 && (
              <div className="rounded-xl border border-[#E0D7C9] bg-white shadow-lg overflow-hidden divide-y divide-[#F0EAE1] mt-1.5 animate-in fade-in">
                {searchResults.map((item) => (
                  <div
                    key={item.imdbId}
                    onClick={() => handleSelectTitle(item)}
                    className="flex items-center gap-3 p-2 hover:bg-[#FAF6EF] cursor-pointer transition-colors"
                  >
                    <div className="relative h-12 w-8 shrink-0 overflow-hidden rounded bg-stone-100 border border-[#E8E2D8]">
                      <Image
                        src={item.poster}
                        alt={item.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-extrabold text-xs text-stone-900 truncate">
                        {item.title}{' '}
                        <span className="text-stone-500 font-normal">({item.year})</span>
                      </div>
                      <div className="text-[10px] text-amber-700 font-bold capitalize">
                        {item.type}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verified Poster & Title Preview Card (Non-editable) */}
          {posterUrl && (
            <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-[#FAF7F2] p-3 shadow-xs">
              <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100 border border-[#E0D7C9] shadow-xs">
                <PosterImage
                  src={posterUrl}
                  alt={title || 'Show Poster'}
                  fallbackTitle={title}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-stone-500">
                  <Lock className="h-3 w-3 text-stone-400" />
                  <span>Official Verified Poster (Auto-loaded)</span>
                </div>
                <div className="font-black text-xs sm:text-sm text-stone-900 truncate mt-0.5">
                  {title || 'Selected Title'}
                </div>
                <div className="text-[11px] text-stone-500 font-medium">
                  {year} • {genres}
                </div>
              </div>
            </div>
          )}

          {/* Format Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Title Name
              </label>
              <input
                type="text"
                required
                placeholder="Search above or enter title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Format Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ShowType)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs font-bold text-stone-900 focus:border-amber-500 focus:outline-none"
              >
                <option value="season">Specific Season (e.g. Season 1, Final Season)</option>
                <option value="show">Full TV Show / Series</option>
                <option value="movie">Feature Movie / Film</option>
              </select>
            </div>
          </div>

          {/* Season Number & Parent Title if Season */}
          {type === 'season' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Parent Show Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Severance"
                  value={parentShowTitle}
                  onChange={(e) => setParentShowTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Season #
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={seasonNumber}
                  onChange={(e) =>
                    setSeasonNumber(e.target.value ? parseInt(e.target.value) : '')
                  }
                  className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Platform & Release Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Streaming Platform / Network
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as StreamingPlatform)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs font-bold text-stone-900 focus:border-amber-500 focus:outline-none"
              >
                <option value="other">Other / Custom Network / Streaming</option>
                <option value="netflix">Netflix</option>
                <option value="hbo">HBO Max</option>
                <option value="apple">Apple TV+</option>
                <option value="prime">Prime Video</option>
                <option value="disney">Disney+ / Hulu</option>
                <option value="crunchyroll">Crunchyroll</option>
                <option value="theatrical">Theatrical / Cinema</option>
                <option value="paramount">Paramount+</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Release Year
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value) || 2026)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* If Platform is 'other', allow typing custom platform name */}
          {platform === 'other' && (
            <div className="rounded-xl border border-stone-300 bg-[#FAF7F2] p-3 animate-in fade-in">
              <label className="block text-xs font-bold text-stone-800 mb-1">
                Custom Streaming / Network Name
              </label>
              <input
                type="text"
                placeholder="e.g. Peacock, BBC iPlayer, YouTube, MUBI, AMC+, Sony, Independent"
                value={customPlatformName}
                onChange={(e) => setCustomPlatformName(e.target.value)}
                className="w-full rounded-lg border border-[#DCD4C7] bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
              />
              <span className="text-[11px] text-stone-500 block mt-1">
                If the show is on another service or independent network, specify it here.
              </span>
            </div>
          )}

          {/* Verified Non-Editable Storyline / Synopsis Card */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-stone-500" />
                <span>Official Storyline (Auto-loaded & Locked)</span>
              </label>
              <span className="text-[10px] text-stone-400 font-medium">Verified from Database</span>
            </div>
            <div className="w-full rounded-xl border border-[#E0D7C9] bg-[#FAF7F2] p-3 text-xs sm:text-sm text-stone-800 leading-relaxed font-normal shadow-xs min-h-[70px] select-none">
              {synopsis || (
                <span className="text-stone-400 italic">
                  Search and select a movie or show above to automatically load its official storyline.
                </span>
              )}
            </div>
          </div>

          {/* Cast & Director */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Director / Creator
              </label>
              <input
                type="text"
                placeholder="Auto-loaded from search"
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Stars / Cast
              </label>
              <input
                type="text"
                placeholder="Auto-loaded from search"
                value={actors}
                onChange={(e) => setActors(e.target.value)}
                className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Step 2: Founding Bid Amount ($1 minimum) */}
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 space-y-3">
            <label className="block text-xs font-black uppercase tracking-wider text-amber-900">
              2. Place Founding Bid to Enter the Leaderboard ($1 min)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 5, 10, 25].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setInitialBid(preset)}
                  className={`rounded-xl py-1.5 text-xs font-extrabold border transition-all ${
                    initialBid === preset
                      ? 'border-amber-500 bg-amber-400 text-stone-950 shadow-xs'
                      : 'border-[#E0D7C9] bg-white text-stone-700 hover:border-stone-400'
                  }`}
                >
                  ${preset}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Your Backer Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. FoundingFan"
                  value={backerName}
                  onChange={(e) => setBackerName(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Shoutout Message
                </label>
                <input
                  type="text"
                  placeholder="e.g. Deserves the #1 spot!"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD4C7] bg-white px-3 py-1.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span className="font-bold">Successfully created and launched on Outshows!</span>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-stone-900 hover:bg-stone-800 py-3 px-4 text-xs sm:text-sm font-bold text-white transition-all shadow-sm active:scale-98 disabled:opacity-50"
            >
              <Plus className="h-4 w-4 stroke-[3] text-amber-400" />
              <span>
                {loading ? 'Publishing...' : `Launch Title with $${initialBid || 1} Founding Bid`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
