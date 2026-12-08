# Parts Drawer

A library of the electronics modules I own. Each card slides between a real photo and a pixel-art version.

Built with Next.js, TypeScript and Tailwind CSS.

## Run it

You need Node.js (the LTS version) from https://nodejs.org.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

To check a production build: `npm run build` then `npm start`.

## Where things are

| What | Where |
|---|---|
| The list of modules (names, quantity, location, descriptions) | `data/modules.ts` |
| Module images | `public/modules/` |
| Home page (the library) | `app/page.tsx` and `components/Library.tsx` |
| Module detail page | `app/modules/[id]/page.tsx` |
| The photo/pixel wipe | `components/ModuleImage.tsx` |
| The sliding switch | `components/StyleSwitch.tsx` |
| Colors, fonts and base styles | `app/globals.css` |

## Make it yours

- **Quantity and location are placeholders.** Every module says `qty: 1` and `location: null`. Set them in `data/modules.ts`.
- **Items marked "check me"** are best guesses from the photos. Confirm them, then set `confidence: "high"`.
- **Add a module:** run `python tools/make_sprites.py photo.jpg my-id` (needs `pip install pillow`), then add an entry with the same id to `data/modules.ts`.

## What is not built yet

- The scan page (photo upload and identification)
- Project guides and the AI help box
- A database. Modules live in `data/modules.ts` for now.
