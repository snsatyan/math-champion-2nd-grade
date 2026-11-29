# Math Champion 2nd Grade

A 100% client-side SPA that trains a 2nd grader over **12 weeks** (60 daily sessions + 4 full 24-question mock exams) for elementary math competitions: Math Kangaroo Grade 2, Noetic Learning Grade 2, and MOEMS.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Lucide React icons
- `canvas-confetti` celebrations
- Web Audio API chimes + `speechSynthesis` read-aloud
- `localStorage` progress with JSON export/import

## Quick start

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

Output directory: **`dist`**

Preview locally:

```bash
npm run preview
```

## Deploy to Cloudflare Pages

1. Push this repo to GitHub (see below).
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → Connect the repo.
3. Build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Deploy.

SPA routing is configured in `wrangler.jsonc` via
`"not_found_handling": "single-page-application"` (do not add a catch-all
`_redirects` rule — Cloudflare rejects it as an infinite loop with that setting).

### Optional: deploy with Wrangler

```bash
npm run deploy
```

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Math Champion 2nd Grade"
git branch -M main
git remote add origin https://github.com/YOUR_USER/math-champion-2nd-grade.git
git push -u origin main
```

## App features

- **Coach’s Corner → Worked Example → 5-question daily set** (3+3+4+4+5 point tiers)
- Instant feedback with hints, half-star retries, and Mistake Gym logging
- Kid adventure map, streak flame, trophy points, badges
- Doodle Pad scratch canvas on every question
- Parent Insights (math PIN) with tier accuracy, weak topics, export/reset
- Championship mock exams with optional timer and medal percentile estimate

Progress never leaves the browser unless a parent exports the JSON backup.
