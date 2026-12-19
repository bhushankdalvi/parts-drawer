# Parts Drawer

A personal library of the electronics modules I own, plus tools to scan a module
and get build ideas. Each card slides between a real photo and a pixel-art version.

Live app: https://parts-drawer-rho.vercel.app

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase and
Gemini vision. Built with AI assistance.

## What it does

- Browse modules by topic, search, and switch every card between photo and pixel art.
- Detail page with a drag slider between photo and pixel versions, plus module facts.
- Scan page: upload a photo, Gemini identifies the module, you confirm or correct it.
- Saved scans go into Supabase (Postgres), with photos in Supabase storage.
- Project guides in a catalogue-style layout, with a small AI "ask about this step" helper.
- Owner-only login; writes are protected by Row Level Security.

## Run locally

Node.js LTS required.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build + type check
```

To use the scanner, put `GEMINI_API_KEY` in `.env.local` (see `.env.example`).
The Supabase URL and anon key are also read from `.env.local`. Never commit it.

## Where things are

| What | Where |
|---|---|
| Module types, categories, starting data | `data/modules.ts` |
| Project guide content | `data/guides.ts` |
| Supabase table, columns, RLS policies | `supabase/schema.sql` |
| Server-side database reads | `lib/modules.ts` |
| Shared Gemini helper | `lib/gemini.ts` |
| Home page / library UI | `app/page.tsx`, `app/library/page.tsx`, `components/Library.tsx` |
| Detail page | `app/modules/[id]/page.tsx` |
| Photo / pixel wipe | `components/ModuleImage.tsx` |
| Scan page | `app/scan/page.tsx`, `components/ScanUpload.tsx` |
| AI identification | `app/api/identify/route.ts` |
| Project guides | `app/projects/page.tsx`, `app/projects/[id]/page.tsx` |
| AI help box | `app/api/ask/route.ts`, `components/AskStep.tsx` |
| Login | `app/login/`, `components/AuthLink.tsx` |
| Seed script | `tools/seed.mts` |
| Sprite generator | `tools/make_sprites.py` |

## Add a module

Run `python tools/make_sprites.py photo.jpg my-id` (needs `pip install pillow`),
then add an entry with the same id to `data/modules.ts` and seed it.
