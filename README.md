# RankFlix v2 — Gamified Competitive Exam Platform (6 Game Modes)

Mobile-first Indian competitive exam prep MVP (SSC, Railways, State PCS) featuring a **Netflix / Prime Video-style discovery homepage**, **5-costume reacting Mascot**, **Pre-Game "Why This Works" Intro Cards**, **100% ad-free 5-Hearts system**, **Indian Meme + FX Sound Engine**, and **6 distinct interactive game modes** across 5 subjects.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Runs immediately via `localStorage` fallback; add `MONGODB_URI` to `.env.local` for MongoDB sync.

## Drop-In Custom Asset Paths

Every asset falls back cleanly to built-in obsidian/gold/orange artwork, Framer Motion SVG personas, and Web Audio API synths until you drop your custom files in:

- **Hero Banners:** `/public/assets/banners/slide-1.jpg`, `slide-2.jpg`, `slide-3.jpg`
- **Subject / Topic Posters (16:10):** `/public/assets/posters/[topic-id].jpg` (e.g., `polity-articles-writs.jpg`, `quant-bomb-defuser.jpg`)
- **Multi-Costume Mascot GIFs:** `/public/assets/mascots/[persona]/[state].gif`
  - Personas: `judge`, `defuser`, `professor`, `administrator`, `detective`
  - States: `thinking.gif`, `impatient-1.gif`, `impatient-2.gif`, `happy.gif`, `sad.gif`
- **Visual Idiom Illustrations:** `/public/assets/idioms/[slug].png` (e.g., `hit-the-nail-on-the-head.png`, `burn-the-midnight-oil.png`, `bite-the-bullet.png`)
- **Folk Dance / Festival Clips:** `/public/assets/dances/[slug].webp` (e.g., `bihu.webp`, `kathakali.webp`, `hornbill.webp`, `ghoomar.webp`, `lavani.webp`)
- **Indian Meme & FX Audio:**
  - `/public/sounds/correct/` (`wah-bete.mp3`, `shabash.mp3`, `7-crore.mp3`)
  - `/public/sounds/wrong/` (`faaah.mp3`, `khatam.mp3`, `bruh.mp3`)
  - `/public/sounds/impatient/` (`clock-tick.mp3`)
  - `/public/sounds/fx/` (`bomb-tick.mp3`, `bomb-blast.mp3`, `lock-click.mp3`, `lock-open.mp3`)
- **PWA Icons:** `/public/icons/icon-192x192.png`, `/public/icons/icon-512x512.png`

## No-Code Admin CMS (`/admin`)
- Visit `/admin` (or tap the gear icon in the header) and enter `NEXT_PUBLIC_ADMIN_PASSCODE` (default: `admin123`).
- Manage **Hero Banners** (add, edit, delete, reorder, paste Image URL or upload local image with live 16:9 preview) and **Subject/Topic Posters** (image URL/upload, title, subtitle, game mode badge, `isPro` toggle).
- Persists to MongoDB (`models/SiteConfig.ts` via `/api/admin/config`) when `MONGODB_URI` is set, with automatic `localStorage` fallback + **Reset Defaults** button.

## Clerk Authentication, MongoDB Atlas & Hostinger Domain Setup

1. **Create `.env.local`** with these exact environment variables:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/rankflix?retryWrites=true&w=majority
   NEXT_PUBLIC_ADMIN_PASSCODE=admin123
   ```
2. **Public Zero-Friction Routes (`middleware.ts`):**
   - `/`, `/play(.*)`, `/topic(.*)`, `/admin(.*)`, and `/api/admin(.*)` stay public so visitors can play the Homepage Trial and Lesson 1 without a login wall.
   - `/api/progress` uses Clerk `auth()` to sync `xp`, `streak`, `hearts`, `completedLessons`, and `seenIntros` to `models/UserProgress.ts` (indexed by `userId`), automatically merging guest `localStorage` progress on first login.
3. **Hostinger Custom Domain:**
   - All API calls use strictly relative paths (`/api/progress`, `/api/admin/config`) with zero hardcoded `localhost` or `.vercel.app` URLs.
   - When connecting your Hostinger domain, point DNS and add your production domain + Google OAuth keys in the Clerk Dashboard.
