# Joel Muganzi — Modern Light Editorial Portfolio & Optional 3D Digital Workshop

A bright, clean, light-mode-first developer portfolio for **Joel Muganzi** (`@jeiso-n`), built with React 19, TypeScript, Vite 6, Three.js (lazy-loaded on demand), and GSAP.

The default experience uses a refined studio light palette (`#F8F9F6` canvas, `#FFFFFF` cards, `#20221D` charcoal ink, `#686B63` muted secondary ink, `#C9ED72` signature lime accent, `#E9ECE6` architectural borders), concise scannable copy, a **unified Projects showcase** (websites first, live visual web apps next, non-screenshot software builds last), staggered **scroll fade-in animations**, an interactive drag-and-scroll Three.js Hero sculpture, a sticky **mobile thumb-zone bottom dock** + desktop **Back-to-Top** button, an optional Dark Mode toggle for the main site, and an on-demand interactive **3D Digital Workshop** preserved in its high-contrast dark studio environment (`3D Studio` / `#3d-workshop`).

## Interactive Stations

| Station | 3D Focus | What Visitors Explore |
| :--- | :--- | :--- |
| **00 · Studio Overview** | Full architectural floating workshop diorama | Bounded orbital exploration, spatial hotspot pins, and quick keyboard navigation (`0`–`5`, `Esc`) |
| **01 · Workstation** | Dual-monitor walnut engineering desk | Live-synced showcase of 5 verified projects led by **Victoria University Navigator** (`PRIMARY FEATURE PROJECT`) |
| **02 · Field Notebook** | Open sketchbook, brass pen, steaming mug & illuminated 3D badge display | Joel's story, Victoria University Software Engineering studies, independent cybersecurity learning, **Blender & 3D Creativity**, and **Achievements & Developer Communities** (11 earned Microsoft/GitHub & Google Developer badges) |
| **03 · Systems Wall** | Modular systems rack & GLSL holographic core | **Building With AI. Engineering With Discipline.** interactive workflow control center + filterable verified tech stack |
| **04 · YouTube Wall** | Physical alternating ON/OFF neon YouTube wall sign | Direct-click 3D wall sign opening `@jeison_muganzi` in a new tab + **Workshop Media Station** featuring Blender 3D animation, John the Ripper demo, Kali Linux intro, and MySQL Workbench tutorials with click-to-play embeds |
| **05 · Comms Console** | Signal waveform terminal & broadcast microphone rig | Environment-driven, URL-validated links for Email (`mailto:`), GitHub, X, LinkedIn, YouTube, and TikTok + Collaboration Brief Composer |

## Portfolio Information Architecture (`Station 01 · Workstation`)

The Workstation separates different dimensions of Joel's work cleanly while strictly preserving the 5 core software projects:

### A. Featured Software Projects (Preserved Priority Order)

1. **Victoria University Navigator** *(PRIMARY FEATURE PROJECT — Live Product)* — Unified 2D + 3D indoor campus navigation across 12 levels (`B2`–`Floor 9`) of Victoria University, Market Plaza Tower with 138 mapped spaces and multi-floor A* pathfinding ([Live Site](https://jeiso-n.github.io/victoria-university-navigator/) · [Source](https://github.com/jeiso-n/victoria-university-navigator)).
2. **CodeSound Sync** *(Desktop MVP)* — Local-first Windows desktop app adding realistic keyboard typing and mouse-click audio to sped-up coding tutorials ([Source](https://github.com/jeiso-n/CodeSoundSync)).
3. **TAP Report** *(Active Development — Private Repository)* — Privacy-first road-safety incident reporting platform in active development for a Kampala pilot.
4. **Nexus** *(Concept & Prototype)* — Local-first personal productivity, scheduling, and learning coach PWA prototype ([Source](https://github.com/jeiso-n/Nexus)).
5. **Musomi Manager** *(Active Development)* — Education management platform for Ugandan secondary school administration and term report cards ([Source](https://github.com/jeiso-n/musomi-manager)).

### B. Websites & Digital Experiences

1. **Enjo Constructions** — Ugandan residential house designs, floor plans, and practical building tips ([Visit Website](https://enjocontructions.netlify.app/) · [Source](https://github.com/jeiso-n/enjo_constructions)).
2. **Vee Creations** — Kampala floral, handcrafted décor, and bespoke gift hampers showcase ([Visit Website](https://jeiso-n.github.io/vee-creations/) · [Source](https://github.com/jeiso-n/vee-creations)).
3. **T&T Junior School** — Official school website for T & T Nursery and Junior School in Kasenge, Wakiso, Uganda ([Visit Website](https://tandtjuniorschool.com/)).

### C. Creative Production Workflows

- **BlenderAIStudio** *(Production Workflow · Reference Repository)* — AI-directed 3D animation production pipeline around Blender 5.3, BlendRelay MCP, Eevee previews, FFprobe verification, and a documented hybrid audio post-production standard ([Workflow Repository](https://github.com/jeiso-n/BlenderAIStudio)).

### D. Currently in Development

- **Surgeventa** *(In Development · Milestone 2 Verified)* — Zero-spend unified social media publishing workspace built with Next.js 16, React 19, TypeScript, Neon PostgreSQL, Drizzle ORM, and Better Auth ([GitHub Repository](https://github.com/jeiso-n/surgeventa)).

### E. Achievements & Developer Communities (`Station 02 · Field Notebook`)

Displays **11 verified developer badges** extracted cleanly from original earned screenshots into `public/badges/` and defined centrally in `src/data/badges.ts`, organized across:
- **Developer Programs (2):** Joined the Google Developer Program (Sep 15, 2026), Google Developer Program Premium Tier (Nov 4, 2026)
- **Developer Communities & Events (6):** GDG Cloud Kampala Member (Sep 15, 2026), Google Developer Group Discovery (Sep 15, 2026), Google Developer Group Member (Sep 15, 2026), GDG Events — DevFest Kampala 2026 (Oct 31, 2026), DevFest 2026 Attendee (Oct 31, 2026), Google Cloud & NVIDIA Community Member (Nov 7, 2026)
- **AI & Development Tools (3):** Microsoft Pro Badge — GitHub Copilot Proficiency (verified proficiency, date not listed), Gemini Agent Ready (date not visible), Android Studio User (Nov 24, 2026)

Includes category filtering, an accessible keyboard-navigable badge detail modal (`Prev`/`Next`/`Esc`), an illuminated 11-medallion 3D achievement display inside the workshop, a direct shortcut in 2D Studio Mode, and a **View Google Developer Profile** link (`https://me.developers.google.com/u/me`).

## Architecture

```text
public/
├── favicon.svg
├── og-preview.jpg                  # 1200×630 Open Graph / Twitter social preview card
├── badges/                         # 11 extracted transparent developer achievement PNGs
└── previews/                       # Lightweight WebP previews (VU Navigator, CodeSound Sync, websites, BlenderAIStudio)
src/
├── main.tsx                        # React entrypoint
├── App.tsx                         # Station state, URL hash deep-linking, shortcuts, lazy 3D mount, 2D fallback
├── config/publicEnv.ts             # VITE_PUBLIC_* loader, HTTP(S) URL & email validation, fallbacks
├── utils/workshopHash.ts           # Shareable URL hash parser/serializer (#workstation, #websites, #workflows, #achievements, etc.)
├── types/workshop.ts               # Shared TypeScript interfaces
├── data/                           # portfolio.ts, expandedWork.ts, youtube.ts, badges.ts
├── styles/
│   ├── tokens.css                  # Light-mode-default design tokens (#F8F9F6 / #FFFFFF / #20221D / #C9ED72) + Dark Mode
│   ├── portfolio.css               # Light editorial layout, cards, responsive grids & badge modal styles
│   └── global.css                  # Base resets + scoped optional 3D Workshop HUD/drawer styles
├── experience/
│   ├── WorkshopExperience.ts       # Three.js renderer, OrbitControls, GSAP camera rig, raycasting (lazy-loaded)
│   ├── workshopWorld.ts            # Procedural architectural 3D studio, glowing YouTube sign & 3D badge wall
│   ├── textures.ts                 # Procedural studio textures + live WebP preview canvas on 3D workstation monitor
│   ├── shaders.ts                  # Custom GLSL hologram core & rising coffee steam shaders
│   └── soundEngine.ts              # Zero-asset Web Audio chill ambient music & tactile audio feedback
└── components/
    ├── portfolio/                  # Navbar, HeroSection, PortfolioProjects, PortfolioAbout, PortfolioSkills, PortfolioAchievements, PortfolioYouTube, PortfolioContact, PortfolioFooter
    ├── WorkshopCanvas.tsx          # Lazy-loaded Three.js canvas + spatial hotspot pins (on-demand 3D Studio)
    ├── IntroOverlay.tsx            # Optional 3D Workshop intro overlay
    ├── StudioHud.tsx               # 3D Studio controls (Pins, Music, 2D/3D View, Exit 3D Studio) + Station Dock
    ├── StationDrawer.tsx           # 3D Studio editorial panel with 1-click Copy Link button
    ├── FallbackStudioView.tsx      # 2D studio directory fallback inside 3D mode
    └── sections/                   # 3D Workshop station drawers (Projects, About, Achievements, Tech, YouTube, Contact)
e2e/
└── workshop.spec.ts                # Playwright E2E, hash deep-link & publicEnv validation suite
```

## Shareable Deep Links

Visitors and recruiters can open specific workshop stations directly (automatically bypassing the intro curtain) or click **Copy Link** in any open station header:

- `#workstation` — Featured Software Projects (`Victoria University Navigator` first)
- `#websites` — Websites & Digital Experiences
- `#workflows` — Creative Production Workflows (`BlenderAIStudio`)
- `#in-dev` — Currently In Development (`Surgeventa`)
- `#about` — Field Notebook (Story, Education & Creative Background)
- `#achievements` — Achievements & Developer Communities (11 badges)
- `#systems` — Systems Wall (AI-Powered Engineering & Verified Stack)
- `#youtube` — YouTube Wall Media Station
- `#contact` — Comms Console & Collaboration Brief

## Public Environment Configuration

Public portfolio metadata is read centrally from `src/config/publicEnv.ts` using Vite `VITE_PUBLIC_*` environment variables. Because Vite exposes `VITE_*` values in the client bundle, **use these strictly for public profile links and contact addresses—never store private credentials, API keys, or secrets here.**

1. Copy `.env.example` to `.env` for local overrides (`.env` is gitignored and must never be committed):

   ```bash
   cp .env.example .env
   ```

2. Supported variables:
   - `VITE_PUBLIC_NAME`
   - `VITE_PUBLIC_EMAIL`
   - `VITE_PUBLIC_GITHUB_URL`
   - `VITE_PUBLIC_X_URL`
   - `VITE_PUBLIC_LINKEDIN_URL`
   - `VITE_PUBLIC_YOUTUBE_URL`
   - `VITE_PUBLIC_TIKTOK_URL`
   - `VITE_PUBLIC_NAVIGATOR_GITHUB_URL`
   - `VITE_PUBLIC_NAVIGATOR_DEMO_URL`

All external URLs are validated to allow only `http:`/`https:` destinations before rendering clickable links, and sensible public fallbacks are applied if an optional variable is omitted.

## Local Development & Verification

### Prerequisites

- Node.js 20+ (verified on Node.js 26.13.0)
- npm 10+

### Commands

```bash
npm install         # Install dependencies
npm run dev         # Start local Vite dev server
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run build       # Typecheck + optimized Vite production bundle
npm run preview     # Preview production build locally
npm run test:e2e    # Run Playwright E2E + publicEnv validation suite
```

## Deployment (GitHub Pages)

This repository includes an automated GitHub Actions deployment workflow at `.github/workflows/deploy-pages.yml` configured with relative asset paths (`base: './'`) for GitHub Pages hosting at:

**Target URL:** `https://jeiso-n.github.io/joel-muganzi-portfolio/`

### One-Time GitHub Pages Enablement

1. Open your repository on GitHub: `https://github.com/jeiso-n/joel-muganzi-portfolio/settings/pages`
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Re-run the latest **Deploy Joel's Digital Workshop to GitHub Pages** workflow (or push a new commit to `main`).

Every subsequent push to `main` automatically runs `npm ci`, builds `dist/`, adds `.nojekyll`, and publishes to GitHub Pages.

The static `dist/` bundle also works out of the box on **Vercel**, **Netlify**, or **Cloudflare Pages** (`npm run build`, output directory `dist`).
