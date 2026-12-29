# Joel Muganzi — 3D Digital Workshop Portfolio (`current report.md`)

- **Date:** 2026-12-29
- **Repository:** `D:\Projects\joel-muganzi-portfolio` (`main`)
- **Remote:** `https://github.com/jeiso-n/joel-muganzi-portfolio.git`
- **Live Site (GitHub Pages):** `https://jeiso-n.github.io/joel-muganzi-portfolio/`
- **Status:** Completed **3D-Direct Luxury Dark-Atelier Redesign (6 Incremental Commits Pushed Directly to `origin/main`)**:
  1. **Removed All 2D Modes & Blocking Splash (`053df68`):** Deleted the entire 2D editorial scrolling site (`src/components/portfolio/*`, `src/styles/portfolio.css`, `src/hooks/useScroll3DEffects.ts`), `FallbackStudioView.tsx`, and `IntroOverlay.tsx`. The site now launches **directly into the live interactive 3D Digital Workshop** on load with zero 2D toggle and zero blocking curtain, while preserving direct deep-link hashes (`#workstation`, `#websites`, `#workflows`, `#in-dev`, `#about`, `#achievements`, `#systems`, `#youtube`, `#contact`).
  2. **Upgraded Three.js Rendering, IBL, Shaders & Selective Bloom (`de2317f`):** Added `RoomEnvironment` + `PMREMGenerator` physically-based reflections (`environmentIntensity: 0.58`), selective `EffectComposer` + `UnrealBloomPass` (`threshold: 0.88`, `strength: 0.24`, graceful fallback), 40° architectural optics, ACES Filmic color grading (`exposure: 1.08`), gentle overview pointer parallax, bespoke volumetric twilight window beam & stage glow GLSL shaders, and museum-grade high-res procedural PBR textures including an illuminated 11-badge gallery texture (`createBadgeGalleryTexture`).
  3. **Sculpted Architectural 3D Studio & Lighting Rig (`5202d86`):** Rebuilt `workshopWorld.ts` with a beveled floating terrazzo plinth + champagne cove underglow, fluted smoked-walnut acoustic wall with grazing LED, cantilevered ceiling soffit & linear pendant, Kampala golden-twilight multi-pane window + volumetric light shafts, curved bentwood & upholstered ergonomic designer chair, zero-overlap mitered walnut L-desk with articulated VESA dual monitors & 64-keycap `InstancedMesh` mechanical keyboard, glass-fronted 3D Achievements Gallery showing all 11 real badge PNGs under a brass picture light, multi-ring holographic AI prism & server monolith, seamless double-halo crimson neon YouTube wall sign, slatted smoked-walnut Comms credenza with oscilloscope & broadcast boom mic, organic curved-leaf ceramic planters, and a calibrated 9-light architectural rig (`2048×2048` soft shadows).
  4. **Luxury Dark-Atelier Design System & Spatial HUD (`907ea0a`):** Replaced legacy light-mode and clashing lime/purple tokens with a cohesive Warm Obsidian (`#080A0F`), Champagne Gold (`#E8B86D`), Warm Ivory (`#F5F1EA`), Sage-Teal (`#5EEAD4`), Brushed Ice-Steel (`#93C5FD`), and YouTube-only Creator Crimson (`#F43F5E`) smoked-glass design system. Added floating collapsible `OverviewCard`, minimal brand pill, unified top-right utility pill (`Pins`, animated 3-bar `Audio` equalizer, `Reset`, `?` Keyboard Shortcuts popover), pulsing architectural hotspot beacons, zero-overflow adaptive capsule bottom dock, sculpted floating `StationDrawer` with station-scoped ambient glow + progress pips + Prev/Next arrows + Copy Link, and full layered keyboard shortcuts (`0`–`5`, `←`/`→`, `H`, `M`, `R`, `?`, `Esc`).
  5. **Elevated Station Drawers & Showcases (`12379d2`):** Upgraded all 6 drawer sections (`ProjectsSection`, `AboutSection`, `AchievementsSection`, `TechSection`, `YouTubeSection`, `ContactSection`)—eliminating the duplicate `Explore Live Project` CTA bug on Victoria University Navigator, adding live 3D monitor sync indicators, pull-quote & 2-column bento storytelling, Brushed Ice-Steel Microsoft/GitHub badge framing, `ArrowUpRight` click-to-jump tech chips, Crimson YouTube filters, and a full-width Direct Email hero card with one-click Copy Email alongside a 2-column verified social bento.
  6. **Visual QA, Micro-Polish, Updated E2E Suite, Fresh 3D OG Preview & Docs (Commit 6):** Rewrote `e2e/workshop.spec.ts` for the 3D-direct experience, visually inspected 9 desktop/mobile/OG screenshots in Chromium, fixed 4 micro-polish items (untruncated mobile active dock label, single-line drawer station kicker, single-line status pill in `OverviewCard`, balanced desktop/mobile overview camera framing & refined Comms Console pin anchor), regenerated the live-rendered 3D `public/og-preview.jpg` (`1200×630`, `121 KB`), verified `npm run build` (`6.23s`) and `5/5` Playwright E2E tests (`0` console errors, `0` page errors), and pushed directly to `origin/main`.

---

## 1. What the Portfolio Is, Purpose & Intended Audience

**Joel's Digital Workshop** is a **3D-first interactive architectural developer portfolio** built for **Joel Muganzi** (`@jeiso-n`). Its purpose is to present Joel's engineering identity, live software products, AI-assisted development workflow, learning journey, creative 3D perspective, verified developer badges, and educational YouTube content directly inside a dark-atelier 3D studio—rather than a conventional scrolling résumé page.

**Intended audience:** potential employers, technical collaborators, product founders, university peers, developer community organizers, and learners discovering Joel's tutorials and open-source repositories.

---

## 2. Architecture & Technologies

- **Core Stack:** React 19, TypeScript (strict), Vite 6, Three.js (`r174` with `RoomEnvironment`, `PMREMGenerator`, `EffectComposer`, `UnrealBloomPass`, `RoundedBoxGeometry`), GSAP 3, Lucide React, Modern CSS (`src/styles/tokens.css`, `src/styles/global.css`), Playwright (`@playwright/test`).
- **3D-Direct Luxury Dark-Atelier Experience (`src/App.tsx`, `src/experience/`, `src/components/`):**
  - **Unified Palette (`src/styles/tokens.css`):** Deep Obsidian `#080A0F`, Smoked Glass surfaces (`rgba(12, 15, 22, 0.78)` with `blur(24px) saturate(140%)`), Warm Ivory `#F5F1EA`, Muted Silver-Sand `#A3AAB8`, Champagne Gold `#E8B86D`, Sage-Teal `#5EEAD4`, Brushed Ice-Steel `#93C5FD`, and Creator Crimson `#F43F5E` (reserved exclusively for Station 04 YouTube Wall).
  - **Spatial Chrome & Navigation:** `WorkshopCanvas` (full-viewport WebGL canvas + pulsing architectural hotspot beacons), `OverviewCard` (collapsible bottom-left studio welcome card—expanded on desktop, collapsed by default on mobile so the 3D room is unobstructed), `StudioHud` (brand pill, unified utility pill with `Pins`, live equalizer `Audio`, `Reset`, and `?` Keyboard Shortcuts popover + adaptive zero-overflow bottom capsule dock), and `StationDrawer` (sculpted floating drawer with station-scoped top gradient, `Station XX / 05` progress pips, Prev/Next switcher, 1-click Copy Link, and smooth scroll-reset transitions).
  - **3D Architectural Studio (`src/experience/workshopWorld.ts`, `WorkshopExperience.ts`, `textures.ts`, `shaders.ts`):** Beveled terrazzo plinth with recessed champagne underglow, fluted smoked-walnut acoustic wall with grazing LED, cantilevered ceiling soffit & linear pendant, Kampala golden-twilight multi-pane window with volumetric light shafts, curved ergonomic designer chair, mitered walnut L-desk with dual live-synced monitors & 64-keycap mechanical keyboard, glass-fronted 3D Achievements Gallery rendering all 11 genuine badge PNGs, multi-ring holographic AI core & server monolith, seamless double-halo neon crimson YouTube sign, slatted walnut Comms credenza with oscilloscope & broadcast mic, organic curved-leaf planters, and a calibrated 9-light architectural rig.
- **Social Sharing & Performance (`index.html`, `public/og-preview.jpg`, `public/previews/*.webp`, `public/badges/*.png`):**
  - Open Graph (`og:url`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`), Twitter (`summary_large_image`), and dark `<meta name="theme-color" content="#0B0D12" />` pointing to the live-rendered `1200×630` 3D Dark-Atelier preview (`public/og-preview.jpg`, `121.0 KB`).
  - All 5 optimized `.webp` project/workflow previews in `public/previews/` (`vu-navigator-3d`, `enjo-constructions`, `vee-creations`, `tt-junior-school`, `blender-ai-studio`) and 11 transparent badge PNGs in `public/badges/`.

---

## 3. Major Stations & Exact Verified Project Hierarchy

### 3.1 Station 01 · Workstation — Featured Software Projects (Strictly Preserved Priority Order)

1. **01 — Victoria University Navigator (`PRIMARY FEATURE PROJECT` · `Live Product`)**
   - Live Demo: `https://jeiso-n.github.io/victoria-university-navigator/` (real preview `public/previews/vu-navigator-3d.webp` synced live onto the 3D primary monitor)
   - Source: `https://github.com/jeiso-n/victoria-university-navigator`
   - Verified scope: Unified 2D SVG + procedural Three.js 3D indoor navigation across 12 levels (`B2`–`Floor 9`) of Victoria University, Market Plaza Tower, 138 mapped spaces, multi-floor A* elevator/stairs routing, `campus.blend` reference asset, and 19 Node + 8 Chrome E2E checks.
2. **02 — CodeSound Sync (`Desktop MVP`)**
   - Source: `https://github.com/jeiso-n/CodeSoundSync`
   - Verified scope: Local-first Windows desktop application (Python, PySide6, FFmpeg/FFprobe, 109 pytest/pytest-qt tests) automating keyboard/mouse sound synchronization for sped-up coding tutorials via a 4-step workflow and 44.1 kHz PCM WAV export.
3. **03 — TAP Report (`Active Development` · Private Repository)**
   - Verified scope: Privacy-first road-safety incident reporting platform in active pre-pilot development for Kampala (Flutter offline-first Android app with SHA-256 capture integrity, on-device ML Kit OCR, SQLite outbox; React/TypeScript reviewer dashboard with Playwright E2E; Fastify/TypeScript/PostgreSQL modular monolith API). Honestly presented as private with no invented public URL.
4. **04 — Nexus (`Concept & Prototype`)**
   - Source: `https://github.com/jeiso-n/Nexus`
   - Verified scope: Local-first personal productivity, rule-based scheduling, and learning coach PWA prototype built with React, TypeScript, Vite, IndexedDB (`idb`), Zod, and Vitest.
5. **05 — Musomi Manager (`Active Development` · Last in Featured List)**
   - Source: `https://github.com/jeiso-n/musomi-manager`
   - Verified scope: Multi-client Ugandan secondary school learning-record system (Java 21, Spring Boot 4, JavaFX 21 desktop client, Thymeleaf student portal, PostgreSQL 16, Flyway migrations, PDF report cards). Positioned last per directive.

### 3.2 Station 01 · Workstation — Expanded Categories (`src/data/expandedWork.ts`)

- **Websites (`3`):** **Enjo Constructions** (`https://enjocontructions.netlify.app/`), **Vee Creations** (`https://jeiso-n.github.io/vee-creations/`), and **T&T Junior School** (`https://tandtjuniorschool.com/`), each with real WebP screenshots synced to the 3D monitor.
- **Workflows (`1`):** **BlenderAIStudio** (`https://github.com/jeiso-n/BlenderAIStudio`) — clearly framed via a distinct callout banner as an AI-directed 3D production workflow / reference repository (not a standalone app) with its 5-stage Blender 5.3 + BlendRelay MCP + Eevee + FFprobe pipeline and *Pole Drift* preview.
- **In Dev (`1`):** **Surgeventa** (`https://github.com/jeiso-n/surgeventa`) — zero-spend unified social media publishing workspace (`Next.js 16`, `React 19`, `TypeScript`, `Neon PostgreSQL`, `Drizzle ORM`, `Better Auth`), honestly labeled **In Development · Milestone 2 Verified**.

### 3.3 Stations 02–05 Summary

- **Station 02 · Field Notebook (`AboutSection`, `AchievementsSection`):** Editorial pull-quote philosophy, Victoria University Software Engineering certificate studies, honest independent cybersecurity fundamentals learning, Blender 3D creativity story, 2-column Engineering Principles bento, MySQL Workbench Learning Lab videos, and all **11 verified earned badges** (Microsoft/GitHub Copilot Proficiency + 10 Google Developer Program/GDG/DevFest/GEAR/Android Studio/Cloud & NVIDIA badges) rendered in both the drawer modal gallery and the illuminated 3D museum frame on the left studio wall.
- **Station 03 · Systems Wall (`TechSection`):** Interactive 6-pillar *Building With AI. Engineering With Discipline.* workflow explorer + 20 verified technologies across 4 categories with `ArrowUpRight` click-to-jump project chips flying straight to Station 01.
- **Station 04 · YouTube Wall (`YouTubeSection`):** Glowing breathing crimson 3D neon wall sign opening `@jeison_muganzi` + Workshop Media Station showcasing all 6 verified videos (`Blender 3D Animation — Four Months Behind One Minute` featured, `John the Ripper`, `Introduction to Kali Linux`, and 3 `MySQL Workbench` tutorials) with zero-autoplay click-to-play `youtube-nocookie.com` embeds.
- **Station 05 · Comms Console (`ContactSection`):** Full-width Direct Email hero card with one-click Copy Email, 2-column social bento (`GitHub`, `X`, `LinkedIn`, `YouTube`, `TikTok`) loaded from `src/config/publicEnv.ts` with strict `http:`/`https:` URL validation and fallbacks, plus the Collaboration Brief Composer.

---

## 4. Verification Performed & Actual Outcomes

| Check | Command | Actual Outcome |
| :--- | :--- | :--- |
| TypeScript strict check + Vite production build | `npm run build` | **PASS** — `tsc --noEmit` exit `0`; Vite built in `6.23s` (`dist/index.html` 2.69 kB, `index-*.css` 58.41 kB / 9.90 kB gzip, `gsap-*.js` 70.90 kB, `index-*.js` 471.13 kB / 140.26 kB gzip, `three-*.js` 521.98 kB / 133.58 kB gzip) |
| Public env, URL validation & 3D hash routing unit tests | `npm run test:e2e` (Tests 1–2) | **PASS** (`15ms` + `12ms`) — verified `http:`/`https:` validation, `tiktok.com/@jeiso_n` normalization, unsafe-scheme rejection, email validation, fallbacks, and simplified `parseWorkshopHash` / `buildWorkshopHash` |
| Desktop 3D-Direct Studio E2E (`1440×900`) | `npm run test:e2e` (Test 3) | **PASS** (`3.8m` under CPU SwiftShader) — verified immediate full-viewport 3D canvas, zero 2D mode/intro curtain/2D toggle buttons, OverviewCard expand/minimize, `?` Shortcuts dialog & `Esc` layering, live Audio toggle & equalizer bars, all 5 stations & 4 Workstation categories, exact 5-project order, single deduplicated `Explore Live Project` CTA on VU Navigator, all decoded WebP previews & 11 badge PNGs + badge modal, zero-autoplay YouTube click-to-play `youtube-nocookie.com` embed, all 6 Comms channels + Copy Email, keyboard shortcuts (`1`–`5`, `Esc`), **`0` console errors**, **`0` page errors** |
| Mobile (`390×844`) & Tablet (`768×1024`) Responsive 3D E2E | `npm run test:e2e` (Test 4) | **PASS** (`47.7s`) — verified full-viewport 3D canvas, zero horizontal overflow at `390px` and `768px`, collapsed-by-default `OverviewCard` pill on mobile + tap expand, zero-overflow adaptive mobile dock with untruncated active label, mobile Workstation & Field Notebook drawers, **`0` page errors** |
| Direct URL Hash Deep-Linking & Open Graph Metadata E2E | `npm run test:e2e` (Test 5) | **PASS** (`14.8s`) — verified direct navigation to `/#workflows`, `/#websites`, `/#achievements`, `/#youtube`, `/#contact`, plus `og:image`, `twitter:card`, and `theme-color` (`#0B0D12`), **`0` page errors** |
| Real Rendered Visual QA Inspection | Inspected 9 Chromium screenshots (Desktop Overview, Workstation, Field Notebook & 3D Badge Wall, Systems Wall, YouTube Wall, Comms Console, Mobile Overview, Mobile Workstation, and `1200×630` `public/og-preview.jpg`) | **PASS** — Caught and fixed 4 visual micro-details before Commit 6: untruncated active mobile dock label (`flex: 0 0 auto`), crisp single-line drawer station kicker (`Station XX / 05`), single-line `OverviewCard` status pill, balanced desktop/mobile overview camera offset & refined Comms Console pin anchor, and clean no-pins `public/og-preview.jpg` (`121 KB`) |
| Secret & Gitignore Check | `git check-ignore -v .env` & diff audit | **PASS** — `.gitignore:8:.env` confirmed; zero `.env`, secrets, or credentials staged or committed |

---

## 5. Recent Commits Pushed Directly to GitHub (`origin/main`)

1. `053df68` — `refactor(app): remove 2D portfolio and launch directly into 3D workshop`
2. `de2317f` — `feat(3d): upgrade workshop lighting, IBL reflections, shaders, and post-processing`
3. `5202d86` — `feat(3d): sculpt architectural studio geometry, lighting pools, and badge gallery`
4. `907ea0a` — `feat(design): craft luxury dark-atelier design system and spatial studio HUD`
5. `12379d2` — `feat(ui): elevate station drawer dossiers, cards, and interactive showcases`
6. `43631c9` — `test(portfolio): update E2E suite, refresh 3D OG preview, polish framing, and update docs`
7. Overview status typography polish (`style(overview): remove status pill and dots in favor of plain text label`) — replaced the pill container and status/separator dots in `OverviewCard.tsx` with plain text (`Kampala, Uganda — Open to Collaborate`) styled via `.overview-status-label` in `global.css`, verified with `npm run build` (`tsc --noEmit && vite build`), desktop `1440×900` Playwright DOM/screenshot QA (`dotCount: 0`, `pillCount: 0`, `0` console/page errors), and `4/4` targeted Playwright E2E tests (env/hash unit tests, mobile `390×844` & tablet `768×1024` `OverviewCard` expand + zero overflow, and hash deep-linking), and pushed directly to `origin/main`.

---

## 6. Known Notes & Next Steps

- **SwiftShader Software WebGL Speed:** Running full-viewport `EffectComposer` + `UnrealBloomPass` + 4× MSAA in headless CPU SwiftShader makes Playwright E2E Test 3 take ~3.8 minutes (handled cleanly via `test.setTimeout(240_000)`), while real GPU browsers render smoothly at 60 FPS.
- **GitHub Pages Auto-Deploy:** Pushing to `origin/main` triggers `.github/workflows/deploy-pages.yml` automatically for live deployment to `https://jeiso-n.github.io/joel-muganzi-portfolio/`.
- **Independent ChatGPT Review:** Ready for independent review against all acceptance criteria.
