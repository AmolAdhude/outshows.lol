# 🎬 OUTSHOWS.LOL — Real-Time "Pay-to-Rank" Attention Market for Movies & TV Shows

> Inspired by the viral mechanics of `outbid.lol`, **Outshows.lol** is an uncensored, real-time attention market for movies, TV series, and specific seasons. There are no critics or subjective algorithms—rankings are determined 100% by cumulative financial bids.

🌐 **Live Demo**: [https://outshows-lol.vercel.app](https://outshows-lol.vercel.app)  
👨‍💻 **Developed by**: [Amol Adhude](https://www.linkedin.com/in/amoladhude-/)

---

## ⚡ Key Features

1. **👑 Pay-to-Rank Attention Mechanics**:
   - Compete at the **Show level** (*Breaking Bad*, *Succession*), **Movie level** (*Spider-Man: Brand New Day*, *The Dark Knight*, *Dune: Part Two*), or **Season level** (*Breaking Bad Season 5*, *Severance Season 1*).
   - If a fan deploys more capital than the current #1 title, their show takes the crown.

2. **🎠 Multi-Category Hero Champion Slider**:
   - 👑 **Overall #1 Champion**
   - 🍿 **In Theaters #1**
   - 📺 **In TV Series #1**
   - 🎬 **In Movies #1**
   - ⏳ **Upcoming / Most Anticipated #1**

3. **⚔️ Streaming Platform Wars**:
   - Real-time market share meter and leaderboard for streaming services (*Netflix vs HBO Max vs Apple TV+ vs Amazon Prime Video vs Disney+ vs Crunchyroll vs Indie/Other*).
   - Filter any platform with one click to see which network commands the largest fan capital.

4. **🔒 Verified IMDb Metadata Engine**:
   - Live title search autocomplete with instant type detection.
   - Auto-populates and locks official high-res posters and storylines to prevent tampering.

5. **🌐 Global Monetization with Polar.sh**:
   - Integrated `@polar-sh/sdk` and `@polar-sh/nextjs` adapter.
   - Merchant of Record (MoR) with automated global tax compliance, Apple Pay, Google Pay, and international cards.
   - Real-time webhook reconciliation for instant rank updates.

6. **📊 Live Analytics Counter**:
   - Real-time online viewer meter (`🟢 Online Now`), total visitors, and total click interactions.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (Turbopack, App Router, React Server Components)
- **Styling**: Tailwind CSS & Plus Jakarta Sans (Warm Creamy White / Obsidian Theme)
- **Language**: TypeScript
- **Payment Engine**: Polar.sh SDK & Next.js Webhook Handler
- **Metadata API**: IMDb & OMDB Integration
- **Deployment**: Vercel + Cloudflare Edge

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/AmolAdhude/outshows.lol.git
cd outshows.lol
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Add your Polar.sh credentials:
```env
POLAR_ACCESS_TOKEN=polar_at_...
POLAR_PRODUCT_ID=...
POLAR_SERVER=sandbox # or production
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👨‍💻 Developer & Connect

- **Author**: Amol Adhude
- **LinkedIn**: [https://www.linkedin.com/in/amoladhude-/](https://www.linkedin.com/in/amoladhude-/)
- **Repository**: [https://github.com/AmolAdhude/outshows.lol](https://github.com/AmolAdhude/outshows.lol)
