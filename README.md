# Soul in Motion — Live Dashboard

Public live feed for the Soul in Motion zero-touch content engine. Shows totals (blogs, videos, reels, shorts), streak, today's published items with direct links to each platform, and recent history. Re-validates every 60s.

**Live:** _added after first Vercel deploy_

## Stack

- Next.js 14 (App Router, RSC)
- Tailwind CSS
- TypeScript
- Vercel (Hobby tier, free)

## Data

Reads JSON from `raw.githubusercontent.com/rajputdev77-art/live-data/main/soul-in-motion/`. The Soul in Motion engine pushes status updates there after every `publish_all()` call. No backend, no DB.

## Dev

```bash
npm install
npm run dev
```

## Deploy

```bash
vercel --prod
```

No environment variables required.
