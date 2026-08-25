# 🎬 OUTSHOWS.LOL — Pay-to-Rank Leaderboard for Movies, TV & Seasons

> Inspired by the viral mechanics of `outbid.lol`, **Outshows.lol** is an uncensored, real-time attention market for movies, TV series, and specific seasons. There are no critics or algorithms—rankings are determined 100% by cumulative financial bids.

---

## ⚡ Key Features

1. **Pay-to-Rank Mechanics**:
   - Compete at the **Show level** (*Breaking Bad*, *Succession*), **Movie level** (*Oppenheimer*, *Dune: Part Two*), or **Season level** (*Breaking Bad Season 5*, *Severance Season 1*, *True Detective Season 1*).
   - If you pay more than the current #1 title, your show takes the crown.

2. **⚔️ Streaming Platform Wars**:
   - Real-time market share meter and leaderboard for streaming services (*HBO Max vs Netflix vs Apple TV+ vs Amazon Prime Video vs Disney+ vs Crunchyroll*).
   - Filter any platform with one click to see which streaming service has the strongest fan backing.

3. **🏷️ Category & Genre Filtering**:
   - Filter by **Type**: All Formats, Specific Seasons, TV Series, Feature Movies.
   - Filter by **Genre**: Sci-Fi, Drama, Anime, Crime, Action, Comedy, Horror, Thriller, Fantasy, Animation, Mystery, Documentary.
   - Instant search across titles, creators, platforms, and genres.

4. **💳 Dual Payment Engine (Stripe + 1-Click Instant Demo)**:
   - **Stripe Checkout**: Generates real Stripe hosted checkout sessions with metadata linking directly to the show and fan shoutouts.
   - **Stripe Webhooks**: Listens for `checkout.session.completed` events and automatically fulfills bids.
   - **1-Click Instant Test/Demo Mode**: Built-in simulator so visitors and developers can test the full outbid flow, rank jumping, and confetti effects without needing Stripe API keys configured.

5. **🎉 Live Activity Feed & Backer Hall of Fame**:
   - Scrolling real-time marquee displaying the latest bids, fan quotes, and rank changes.
   - Top Backers Hall of Fame for every title.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Add your Stripe keys if you want to accept live Stripe payments:
```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```
*(Note: If Stripe keys are omitted, the app automatically runs in Instant Demo Mode so everything is 100% interactive out of the box).*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 📡 API Endpoints

- `GET /api/shows`: List all shows with optional query filters (`type`, `platform`, `genre`, `search`).
- `POST /api/shows`: Submit a new movie/show/season with an initial starting bid.
- `GET /api/shows/[id]`: Retrieve single show details, outbid metrics, and top backers.
- `POST /api/checkout`: Create a Stripe Checkout session or execute instant demo bid.
- `POST /api/webhook`: Stripe webhook listener for `checkout.session.completed`.
- `GET /api/stats`: Global metrics, total bidded pool, platform wars totals, and live ticker.

---

## 🛠️ Tech Stack
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + Obsidian Dark Cinephile Theme
- **Icons & Animation**: Lucide React + Canvas-Confetti
- **Payments**: Stripe API (`stripe` + `@stripe/stripe-js`)
