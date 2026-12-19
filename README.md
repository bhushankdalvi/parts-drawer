# Parts Drawer

A personal library of the electronics modules I own, plus tools to scan a module
and get build ideas. Each card slides between a real photo and a pixel-art version.

Live app: https://parts-drawer-rho.vercel.app

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase and
Gemini vision. Built with AI assistance.

## What it does

- Browse modules by topic, search, and switch every card between photo and pixel art.
- Detail page with a drag slider between photo and pixel versions, and module facts.
- Scan page: upload a photo, Gemini identifies the module, you confirm or correct it.
- Saved scans go into Supabase (Postgres) with photos in Supabase storage.
- Project guides in a catalogue-style layout, with a small AI "ask about this step" helper.
- Owner-only login; writes are protected by Row Level Security.

## Run locally

Node.js LTS required.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build + type check
