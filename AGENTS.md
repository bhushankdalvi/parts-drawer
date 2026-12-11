# Parts Drawer: project guide for AI agents

Read this first. It says what the project is, who it's for, what exists, and how to work on it.

## What this is

**Parts Drawer** is a personal web app: a library of the electronics modules the owner has at home (ESP32, GPS, cellular, displays, power boards and so on).

The long-term idea, in three stages:

1. **Library** (built): browse modules, each with a photo and a pixel-art version.
2. **Scan to identify** (not built): the owner photographs a module, AI identifies it, the owner confirms or corrects it, and it is saved to the library.
3. **Project guides** (not built): DIY build guides that show what can be made with the modules the owner already has, with a small AI "ask about this step" helper. Selling kits is a far-off maybe and is out of scope.

## Who it's for and why it exists

The owner is building this as a **web/UI skills portfolio piece** (for a resume and high-profile job applications) and as a way to **learn how it all works**.

- The owner gives direction and wants to understand the code. AI writes most of it.
- Explain what you build in plain language, and keep the code simple and readable enough that the owner can explain it in an interview.
- Prefer small, understandable steps over clever abstractions.
- The owner should be able to answer: what happens between uploading a photo and seeing a result, where the data lives, how the API key stays private, why it was designed this way, and what broke and how it was fixed.
- The README and any case-study notes should say honestly that the project was built with AI help.

## Current status

Done:
- Home page is the library: topic tiles with counts, search, module cards.
- Slide switch (photo / pixel) that wipes all cards, remembered in `localStorage`.
- Module detail page with a drag slider between photo and pixel versions, facts, and how the module was identified.
- 9 real modules from the owner's photos.
- `tools/make_sprites.py` creates the square photo and 80×80 pixel sprite for a new module.
- Scan page: camera tips, pick a photo, AI identification (Gemini vision in `/api/identify`), guess shown with confidence and summary. Needs `GEMINI_API_KEY` in `.env.local` (free key from Google AI Studio).
- The library reads from Supabase (hosted Postgres): the `modules` table with RLS, saved scans insert into it, and the 9 original modules were seeded from `data/modules.ts` with `tools/seed.mts`.
- Scanned photos are stored in the Supabase `modules` storage bucket; saved rows carry `image_url` and the library shows them.
- Owner login with Supabase Auth (email + password) at `/login`. Reading is public; adding, editing and removing require the owner. `proxy.ts` keeps the session fresh, and RLS policies enforce the same rule in the database.

Not built yet (nav shows these as "soon"):
- Scan: confirm or correct the AI guess, then save it to the library.
- Project guides and the AI help box.

Placeholders the owner must fill in: every module has `qty: 1` and `location: null`. Two modules are `confidence: "check"` (the 1.8 inch TFT and the USB boost converter) because the photo didn't show a readable chip or part number.

## Tech stack

- Next.js 16 (App Router) with TypeScript and Tailwind CSS v4. No ESLint (it was left out on purpose).
- Database: Supabase (hosted Postgres) for the module library. Photos still live in `public/modules/`.
- AI identification uses Gemini (vision) from the server route `/api/identify`, so the API key never reaches the browser.
- Hosting plan: Vercel. Live at https://parts-drawer-rho.vercel.app (pushes to `main` deploy automatically).

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build, also type-checks
npm start        # serve the production build
```

Always run `npm run build` after changes and fix any errors before calling a task done.

## Project layout

| Path | What it is |
|---|---|
| `data/modules.ts` | Module types, categories, and the starting data (seeded into the database) |
| `lib/modules.ts` | Server-side database reads: `getModules`, `getModule` |
| `lib/supabase/server.ts` | Supabase client that knows who is logged in (from cookies) |
| `proxy.ts` | Refreshes the login session on every request (Next 16's middleware) |
| `app/login/` | Login page and its server actions (login, logout) |
| `supabase/schema.sql` | The table, its columns and RLS policies - safe to re-run any time |
| `tools/seed.mts` | Pushes `data/modules.ts` into the table (run with `node tools/seed.mts`) |
| `app/page.tsx` | Home page, renders `components/Library.tsx` |
| `app/modules/[id]/page.tsx` | Module detail page. `params` is a Promise in this Next.js version. |
| `app/layout.tsx`, `app/globals.css` | Shell, nav, colors, fonts |
| `components/Library.tsx` | Client component: filters, search, grid, style switch state |
| `components/ModuleImage.tsx` | Photo with the pixel layer clipped on top, driven by `mix` (0–100) |
| `components/StyleSwitch.tsx` | Accessible sliding switch (`role="switch"`) |
| `components/CompareImage.tsx` | Detail-page slider |
| `components/CategoryIcon.tsx` | Line icons for topic tiles |
| `components/SiteNav.tsx` | Top nav ("scan" and "projects" are non-link placeholders) |
| `public/modules/<id>.jpg` and `<id>-pixel.png` | Module images. Every module needs both. |
| `tools/make_sprites.py` | Makes those two images from a photo (needs `pip install pillow`) |

To add a module: run `tools/make_sprites.py`, then add an entry with the same `id` to `data/modules.ts`.

## Design direction

Chosen by the owner from reference sites. Keep to it.

- **Layout and type:** inspired by Teenage Engineering's store: lots of white space, large light-weight type, flat grey tiles, minimal chrome. Do not copy its icons or branding.
- **Topics row:** icon tiles with counts, like Hackster's "Explore Top Topics". (Removed for now - the library uses a category dropdown instead.)
- **Inventory info:** simple and informative: name, category, quantity, location.
- **Scan flow (to build):** modelled on Brickit: scan, confirm or correct, then see ideas.
- **Project steps (to build):** catalogue-style spread: picture and lettered parts list on one side, numbered steps on the other.
- **Home is a plain catalogue grid** (photo, name, qty, location); the library page (`/library`) does the managing: filters, search, edit mode, add item. Cards show the photo.
- Colors: CSS variables in `app/globals.css` - white background, `#111` text, `#f4f4f4` tiles, `#c2410c` accent for hover. A sun/moon toggle in the nav switches light/dark (remembered in `localStorage`, follows the OS until picked).
- A design mockup of home, scan and steps screens exists as a canvas artifact in the owner's Claude workspace, titled "Module Library Mockup".

## Rules for working here

- **Read the Next.js docs in `node_modules/next/dist/docs/` before writing Next.js code.** This is a newer version than most training data. See the block at the bottom.
- **Accessibility is part of the design:** real `<button>` and `<a>` elements, labels on inputs, `aria-label` on icon-only controls, visible focus, text contrast of at least 4.5:1, touch targets of at least 44px, and `prefers-reduced-motion` respected.
- **Mobile first matters:** check that nothing scrolls sideways at 390px wide.
- **Don't invent facts about hardware.** Module descriptions in `data/modules.ts` must come from what is printed on the board or from solid knowledge. If unsure, set `confidence: "check"` and say what is unknown. Wrong wiring advice can damage boards, so flag voltage warnings.
- **Never invent quantities or locations.** Leave `location: null` until the owner provides it.
- **Keep secrets out of the browser.** Any API key goes in `.env.local`, is read only in server code, and is never committed. Add a `.env.example` when the first key is introduced.
- **AI answers can be wrong.** In the UI, show confidence, let the user correct a result, and label AI-generated text as such. Hand-written, checked project guides stay the source of truth. AI only helps answer questions about them.
- **Keep AI scope small:** identification and one help box. No AI-generated full projects for now.
- **Don't add dependencies without a reason.** Prefer what Next.js and Tailwind already give.
- Use plain `<img>` for module images (as now) unless there is a reason to switch to `next/image`.
- Honor the owner's preferences about wording: lowercase, plain, short UI labels.

## Suggested next steps (in order)

1. Owner fills in real `qty` and `location`, confirms the two "check me" modules, and retakes clean photos (plain background, one module each, front and back).
2. Done: the scan flow (camera tips, upload, vision guess, confirm or correct, save to the library). Test it on more modules and record accuracy.
3. Store the scanned photo too (Supabase storage), so saved modules get real images.
4. Test identification on 15–20 modules including look-alikes, and record the accuracy for the portfolio write-up.
5. Project guides in the catalogue-spread style, then the "ask about this step" helper grounded in the owner's library.
6. Deploy, polish, write the README and a short case study.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
