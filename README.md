# ArtHive — Literary & Visual Arts Salon

ArtHive is a full-stack literary and visual arts salon built for poets, playwrights, short-fiction writers, and visual essayists. Authors compose manuscripts in a distraction-free Writing Studio with format-aware literary typesetting, receive craft feedback from an editorial AI Muse powered by Cloudflare Workers AI, and publish directly to an inviting gallery reading room.

**Live Application:** `https://arthive.amanuelmoha-official.workers.dev`

## Key Features

- **Curated Literary Salon:** Browse featured editions, filter by genre (`Poetry`, `Short Fiction`, `Play`, `Essay`, `Visual Art`), search by keyword or tag, and explore thematic **Anthologies**.
- **Format-Aware Reading Room:**
  - **Poetry:** Preserves stanza spacing and numbered movement headings.
  - **Plays:** Parses speaker cues (`SPEAKER:`) into small-caps columns and highlights `[stage directions]`.
  - **Prose & Visual Essays:** Sets crisp editorial measure with serif drop-caps and pull-quotes.
  - Customize paper finish (`Linen`, `Sepia`, `Ink`), serif/sans typography, font scale, and built-in **Listen Aloud** playback (Web Speech API).
- **Painterly Quote Card Studio:** Export custom high-resolution PNG quote keepsakes rendered via HTML5 Canvas on `Warm Linen`, `Terracotta Clay`, or `Evening Ink` stock.
- **ArtHive Writing Studio & Editorial Muse:** Draft, preview live typesetting, select curated artwork or upload compressed covers, and request grounded craft critique or title ideas from **Cloudflare Workers AI** (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
- **Member Accounts & Marginalia:** PBKDF2-SHA256 authentication (with a one-click Demo Author login as Clara Vance), bookmarks, author follows, applause counters, personal reading shelf, and line-anchored reader reflections.

## Architecture ($0 Free Deployment Stack)

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7 |
| Backend API | Cloudflare Worker (`worker/worker.js`) with Static Assets (`ASSETS` binding) |
| Database | Cloudflare D1 (SQLite) (`worker/schema.sql`, `worker/seed.sql`) |
| AI Craft Critique | Cloudflare Workers AI (`env.AI`, Llama 3.3 70B FP8 Fast + Llama 4 Scout fallback) |
| Testing | Vitest unit & worker API integration tests (`src/__tests__/arthive.test.ts`) |

## Project Structure

```text
├── index.html
├── package.json
├── wrangler.jsonc
├── public/art/            # Sunlit studio hero, 8 painted covers, 4 author portraits/crest
├── src/
│   ├── api/               # Typed REST client
│   ├── components/        # Navbar, Footer, AuthModal, WorkCard, LiteraryRenderer, QuoteCardModal, EditorialMuseDrawer
│   ├── context/           # AuthContext
│   ├── pages/             # Home, Gallery, WorkDetail, Authors, Collections, Studio, Shelf
│   ├── utils/             # Format-aware literary parsers & reading time estimation
│   └── __tests__/         # Vitest tests
└── worker/
    ├── schema.sql         # D1 relational schema
    ├── seed.sql           # Resident authors, works, anthologies, marginalia
    └── worker.js          # REST API + Workers AI Editorial Muse + SPA asset handler
```

## Local Development

```bash
npm install
npm test -- --run
npm run build
npm run dev
```

In development, Vite proxies `/api/*` requests to your deployed Worker or local Wrangler instance.

## Deploying on Cloudflare Free Tier ($0)

1. Provision a D1 database named `arthive-db` and set its `database_id` in `wrangler.jsonc`.
2. Initialize schema and seed data:
   ```bash
   npx wrangler d1 execute arthive-db --remote --file=worker/schema.sql
   npx wrangler d1 execute arthive-db --remote --file=worker/seed.sql
   ```
3. Build and deploy:
   ```bash
   npm run build
   npx wrangler deploy
   ```

## Demo Credentials

Use the **One-Click Demo Author (Clara Vance)** button inside any sign-in prompt, or sign in with:
- **Email:** `demo@arthive.art`
- **Password:** `arthive-demo-2026`
