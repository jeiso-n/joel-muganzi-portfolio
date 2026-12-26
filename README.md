# Joel Muganzi — 3D Digital Workshop Portfolio

An interactive, **3D-first Luxury Dark-Atelier developer portfolio** for **Joel Muganzi** (`@jeiso-n`), built with React 19, TypeScript, Vite 6, Three.js (`r174` with `RoomEnvironment` IBL & selective `UnrealBloomPass`), GSAP 3, Lucide React, and Playwright.

Opening the site launches **directly into the live interactive 3D Digital Workshop**—zero 2D landing page, zero blocking intro curtain, and zero fallback clutter—uniting sculpted dark architectural 3D craft (beveled terrazzo plinth, fluted smoked-walnut acoustics, Kampala golden-twilight window light shafts, ergonomic designer chair, dual live-synced workstation monitors, illuminated 11-badge 3D museum gallery, multi-ring holographic AI core, glowing crimson YouTube neon wall sign, and broadcast comms console) with a cohesive **Warm Obsidian, Champagne Gold (`#E8B86D`), Warm Ivory (`#F5F1EA`), Sage-Teal (`#5EEAD4`), and Creator Crimson (`#F43F5E`)** spatial HUD and editorial station drawers.

## Interactive Stations

| Station | 3D Focus | What Visitors Explore |
| :--- | :--- | :--- |
| **00 · Studio Overview** | Full architectural floating dark-atelier diorama | Immediate 3D orbit & pointer parallax, floating collapsible welcome card, spatial pulsing hotspot beacons, unified top utility pill (`Pins`, live `Audio` equalizer, `Reset`, `?` shortcuts), and keyboard navigation (`0`–`5`, `←`/`→`, `H`, `M`, `R`, `?`, `Esc`) |
| **01 · Workstation** | Mitered walnut desk, VESA dual monitors, sculpted mechanical keyboard & brass task lamp | Live-synced 3D monitor showcase across 4 tabs: **Software (5)** led by **Victoria University Navigator** (`PRIMARY FEATURE PROJECT`), **Websites (3)**, **Workflows (1)**, and **In Dev (1)** |
| **02 · Field Notebook** | Arched dot-grid journal, brass pen, steaming ceramic mug & glass-fronted 11-badge 3D gallery | Joel's story, Victoria University Software Engineering studies, independent cybersecurity learning, **Blender & 3D Creativity**, **Engineering Principles**, and **Achievements & Developer Communities** (11 verified Microsoft/GitHub & Google Developer badges + keyboard-navigable detail modal) |
| **03 · Systems Wall** | Recessed architectural server monolith & multi-ring GLSL holographic prism | **Building With AI. Engineering With Discipline.** interactive 6-pillar workflow explorer + filterable verified tech stack with click-to-jump project chips |
| **04 · YouTube Wall** | Seamless double-halo neon crimson 3D YouTube wall sign | Direct-click 3D wall sign opening `@jeison_muganzi` in a new tab + **Workshop Media Station** featuring Blender 3D animation, John the Ripper demo, Kali Linux intro, and MySQL Workbench tutorials with zero-autoplay click-to-play `youtube-nocookie.com` embeds |
| **05 · Comms Console** | Slatted smoked-walnut credenza, signal oscilloscope & articulated broadcast boom mic | Hero Direct Email card with one-click Copy Email, 2-column verified social bento (`GitHub`, `X`, `LinkedIn`, `YouTube`, `TikTok`), and Collaboration Brief Composer |

## Portfolio Information Architecture (`Station 01 · Workstation`)

The Workstation organizes Joel's verified work cleanly while strictly preserving the 5 core software projects:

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

Displays **11 verified developer badges** extracted cleanly from original earned screenshots into `public/badges/` and defined centrally in `src/data/badges.ts`, mounted both in an interactive vitrine gallery inside Station 02 and on the illuminated 3D museum gallery frame inside the workshop:

- **Developer Programs (2):** Joined the Google Developer Program (Sep 15, 2026), Google Developer Program Premium Tier (Nov 4, 2026)
- **Developer Communities & Events (6):** GDG Cloud Kampala Member (Sep 15, 2026), Google Developer Group Discovery (Sep 15, 2026), Google Developer Group Member (Sep 15, 2026), GDG Events — DevFest Kampala 2026 (Oct 31, 2026), DevFest 2026 Attendee (Oct 31, 2026), Google Cloud & NVIDIA Community Member (Nov 7, 2026)
- **AI & Development Tools (3):** Microsoft Pro Badge — GitHub Copilot Proficiency (verified proficiency, date not listed), Gemini Agent Ready (date not visible), Android Studio User (Nov 24, 2026)

Includes category filtering, an accessible keyboard-navigable badge detail modal (`Prev`/`Next`/`Esc`), and a **View Google Developer Profile** link (`https://me.developers.google.com/u/me`).

## Architecture

```text
public/
├── favicon.svg
├── og-preview.jpg                  # 1200×630 live-rendered 3D Dark-Atelier Open Graph preview
├── badges/                         # 11 extracted transparent developer achievement PNGs
└── previews/                       # Lightweight WebP previews (VU Navigator, websites, BlenderAIStudio)
src/
├── main.tsx                        # React entrypoint
├── App.tsx                         # Direct 3D Workshop shell, URL hash sync, layered keyboard shortcuts
├── config/publicEnv.ts             # VITE_PUBLIC_* loader, HTTP(S) URL & email validation, fallbacks
├── utils/workshopHash.ts           # Shareable URL hash parser/serializer (#workstation, #websites, #workflows, #achievements, etc.)
├── types/workshop.ts               # Shared TypeScript interfaces
├── data/                           # portfolio.ts, expandedWork.ts, youtube.ts, badges.ts
├── styles/
│   ├── tokens.css                  # Luxury Dark-Atelier design tokens (Obsidian / Champagne Gold / Sage-Teal / Crimson)
│   └── global.css                  # Spatial HUD, OverviewCard, Hotspot Beacons, Capsule Dock, Station Drawer & Section styles
├── experience/
│   ├── WorkshopExperience.ts       # Three.js renderer, RoomEnvironment IBL, EffectComposer/UnrealBloomPass, OrbitControls, GSAP camera rig
│   ├── workshopWorld.ts            # Sculpted architectural 3D studio, 9-light rig, 3D badge gallery & glowing YouTube sign
│   ├── textures.ts                 # High-res procedural PBR textures, 11-badge gallery canvas & live 3D workstation monitor
│   ├── shaders.ts                  # Bespoke GLSL hologram, rising coffee steam, volumetric twilight window beam & stage glow shaders
│   └── soundEngine.ts              # Zero-asset Web Audio chill ambient music & tactile audio feedback
└── components/
    ├── WorkshopCanvas.tsx          # Full-viewport Three.js canvas + spatial pulsing hotspot beacons
    ├── OverviewCard.tsx            # Collapsible floating editorial welcome card (expanded desktop, collapsed mobile)
    ├── StudioHud.tsx               # Brand pill, unified utility pill (Pins, Audio bars, Reset, ? Shortcuts), adaptive capsule dock
    ├── StationDrawer.tsx           # Sculpted floating station drawer with accent glow, progress pips, Prev/Next & Copy Link
    └── sections/                   # ProjectsSection, AboutSection, AchievementsSection, TechSection, YouTubeSection, ContactSection
e2e/
└── workshop.spec.ts                # Playwright E2E, responsive, hash deep-link & publicEnv validation suite
```

## Shareable Deep Links

Visitors and recruiters can open specific 3D stations directly or click **Copy Link** inside any station drawer header:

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

Every push to `main` automatically runs `npm ci`, builds `dist/`, adds `.nojekyll`, and publishes to GitHub Pages. The static `dist/` bundle also works out of the box on **Vercel**, **Netlify**, or **Cloudflare Pages** (`npm run build`, output directory `dist`).
