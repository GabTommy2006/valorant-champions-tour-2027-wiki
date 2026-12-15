# VCT 2027 Wiki

A Vietnamese-language community esports wiki and live tournament tracker for the **VALORANT Champions Tour (VCT) 2027** season, covering all four International Leagues (**Pacific**, **Americas**, **EMEA**, and **CN**) alongside verified Tier-1 VCT history from **2021 to 2026**.

## Features

- **Teams Directory (`/teams` & `/teams/[id]`):** 43 VCT 2027 teams (including 32 official 2027 Partner teams) plus legacy organizations, complete with official brand palettes, founding years, country flags, social links, coaching staff, and best historical placements across **Champions**, **Masters**, and **Regional Leagues**.
- **Players Database (`/players` & `/players/[id]`):** 179 confirmed players and 65 coaches with transparent PNG portraits, live birthday-aware age calculation, real names, social profiles, Top 3 Signature Agents (official VALORANT agent icons), career team history, and Tier-1 VCT achievements.
- **Head-to-Head Comparator (`/h2h`):** Interactive 2021–2026 Tier-1 H2H comparison across 1,094 official matches and 272 team matchups, featuring regional/international scope filters, trophy comparison, and historical top-performing players (Rating, ACS, K:D).
- **2027 Schedule & Triple Elimination Brackets (`/schedule`):** Interactive 30-match Triple Elimination brackets (Upper, Middle, and Lower tracks with dynamic SVG connectors) and daily schedules (UTC+7) for all four **VCT 2027 Kickoff** regions competing for **VCT Masters Seoul 2027**.
- **Match Detail Pages (`/schedule/[eventId]/[matchCode]`):** VLR.gg & Liquipedia-inspired match pages powered by **Neon PostgreSQL**, featuring dual-team brand headers, Map Veto bar, map-by-map switcher, round-by-round Attack/Defense/OT timeline, full 10-player VLR Scoreboard (or pre-match 5v5 roster preview with Top 3 Signature Agents), historical H2H breakdown, and bracket progression links.
- **Automated Match Sync (`/api/cron/sync-matches`):** Scheduled sync via GitHub Actions & Vercel Cron that fetches live/completed match results, Map Veto, round timelines, and player scoreboards from VLR.gg, auto-advances `WINNER` / `LOSER` slots in Neon, and invalidates Next.js cache tags on demand.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents`, React Compiler)
- **Language & Styling:** TypeScript, React 19, Tailwind CSS v4, Lucide Icons
- **Database & ORM:** Neon Serverless PostgreSQL + Drizzle ORM (`@neondatabase/serverless`, `drizzle-orm`)
- **Ingestion & Sync:** Cheerio (VLR.gg parser), GitHub Actions Cron, Vercel Cron

## Project Structure

```text
├── .github/workflows/sync-vct.yml       # Scheduled 10-minute Cron sync workflow
├── public/assets/                       # Team logos, player/coach portraits, agent icons, flags
├── scripts/                             # Data import scripts & Neon DB seed script
├── src/
│   ├── app/
│   │   ├── api/cron/sync-matches/       # Cron & single-match sync Route Handler
│   │   ├── h2h/                         # Head-to-Head comparator page
│   │   ├── players/                     # Player directory & profile pages
│   │   ├── schedule/                    # Kickoff schedule, brackets & match detail pages
│   │   └── teams/                       # Team directory & profile pages
│   ├── components/                      # UI components (brackets, match detail, H2H, timelines)
│   ├── data/                            # Curated 2021–2026 VCT history, rosters, bios, assets
│   ├── db/                              # Drizzle schema & Neon HTTP client
│   └── lib/                             # Query layer, Neon readers, VLR parser & bracket advancer
└── vercel.json                          # Vercel Cron configuration
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root (ignored by Git):

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
CRON_SECRET=your-random-secret
```

> If `DATABASE_URL` is omitted locally, `/schedule` gracefully falls back to the static bracket template in `src/data/kickoff2027Bracket.ts`.

### 3. Initialize Neon schema & seed Kickoff 2027 matches

```bash
npm run db:seed
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment (Vercel + Neon + GitHub Actions)

1. Import this repository into [Vercel](https://vercel.com/new) and add `DATABASE_URL` and `CRON_SECRET` under **Project Settings → Environment Variables**.
2. In your GitHub repository, go to **Settings → Secrets and variables → Actions** and add:
   - `SITE_URL`: your deployed Vercel URL (e.g. `https://your-site.vercel.app`)
   - `CRON_SECRET`: the exact same secret configured on Vercel
3. The `.github/workflows/sync-vct.yml` workflow will automatically invoke `/api/cron/sync-matches` every 10 minutes (and can also be triggered manually via **Actions → Run workflow**).

## Data Sources & Disclaimer

- Historical match and career data (2021–2026) is compiled from public VCT Kaggle datasets, Liquipedia, and VLR.gg.
- **VCT 2027 Wiki** is an unofficial, fan-made community project and is not endorsed by or affiliated with Riot Games. VALORANT and VALORANT Champions Tour are trademarks or registered trademarks of Riot Games, Inc.
