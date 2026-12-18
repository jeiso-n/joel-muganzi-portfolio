# Joel Muganzi — Digital Workshop Portfolio (`current report.md`)

- **Date:** 2026-12-18
- **Repository:** `D:\Projects\joel-muganzi-portfolio` (`main`)
- **Remote:** `https://github.com/jeiso-n/joel-muganzi-portfolio.git`
- **Live Site (GitHub Pages):** `https://jeiso-n.github.io/joel-muganzi-portfolio/`
- **Status:** Completed **Unified Projects Grid, Fresh VU Navigator Preview & Staggered Scroll Fade-In Polish**:
  1. **Unified Projects Section (`PortfolioProjects.tsx`):** Merged Websites and Software into ONE unified `Projects (8)` grid (alongside `Workflows (1)` and `In Dev (1)`), ordered strictly **Websites first → Live web app with screenshot → Projects without screenshots last**: `01 Enjo Constructions`, `02 Vee Creations`, `03 T&T Junior School`, `04 Victoria University Navigator` (`PRIMARY FEATURE PROJECT`), `05 CodeSound Sync`, `06 TAP Report`, `07 Nexus`, `08 Musomi Manager`.
  2. **Fresh Victoria University Navigator Screenshot & Removed CodeSound Sync Image:** Captured a crisp uncropped `1280×720` (`81.2 KB`) homepage screenshot of the live Victoria University Navigator (`public/previews/vu-navigator-3d.webp`), and removed `public/previews/codesound-sync.webp` so CodeSound Sync sits cleanly with the non-screenshot architecture cards at the bottom.
  3. **Streamlined Hero 3D Card (`HeroSection.tsx`):** Removed the `Scroll / CAD / Orbital` buttons beneath the interactive 3D canvas while keeping full drag-to-rotate and scroll-linked 3D motion.
  4. **Staggered Scroll Fade-In Animations (`useScroll3DEffects.ts`, `portfolio.css`):** Added smooth cascading fade-in + 3D rise animations (`opacity: 0 → 1`, `translateY(32px) → 0`) on individual cards and section headers backed by both a scroll-position sweep and a `MutationObserver` so tab switches and mobile scrolling never leave elements invisible.
  Verified with `npm run build` (`5.93s`), `5/5` Playwright E2E tests (`0` console/page errors), visual QA inspection, and pushed directly to `origin/main` for live GitHub Pages deployment. Awaiting independent ChatGPT review.

---

## 1. What the Portfolio Is, Purpose & Intended Audience

**Joel's Digital Workshop** is an interactive 3D personal developer portfolio built for **Joel Muganzi** (`@jeiso-n`). Its purpose is to present Joel's engineering identity, live software products, AI-assisted development workflow, learning journey, creative perspective, and educational YouTube content inside a cohesive architectural 3D studio—rather than a conventional scrolling résumé template.

**Intended audience:** potential employers, technical collaborators, product founders, university peers, developer community organizers, and learners discovering Joel's tutorials and open-source repositories.

---

## 2. Architecture & Technologies

- **Core Stack:** React 19, TypeScript (strict), Vite 6, Three.js (`r174`, lazy-loaded on demand), GSAP 3, Lucide React, Modern CSS (`src/styles/tokens.css`, `src/styles/portfolio.css`, `src/styles/global.css`), Playwright (`@playwright/test`).
- **Light-Mode Editorial Portfolio (Default Experience — `src/components/portfolio/`):**
  - **Brand Palette (`src/styles/tokens.css`):** Main background `#F8F9F6`, card background `#FFFFFF`, primary text `#20221D`, secondary text `#686B63`, signature lime accent `#C9ED72` (paired with `#20221D` ink for WCAG AAA contrast), borders `#E9ECE6`, plus cohesive optional `[data-theme="dark"]` override (`#131512` charcoal / `#1B1E19` cards / `#C9ED72` accent).
  - **Modular Sections:** `Navbar` (minimal sticky bar with `Home`, `About`, `Projects`, `Skills`, `Achievements`, `Contact`, `3D Studio` launcher, Light/Dark toggle, and mobile drawer), `HeroSection` (availability pill, bold headline, CTAs, and live `Victoria University Navigator` showcase card), `PortfolioProjects` (4-category tabs preserving exact 5-project order with wide featured hero card, real WebP previews, light architectural blueprint cards for non-screenshot projects, and expandable technical scope), `PortfolioAbout` (2-column editorial story, Victoria University SE studies, honest cybersecurity self-learning, Blender 3D creativity, and SQL/database learning), `PortfolioSkills` (interactive 6-pillar AI engineering framework + 4-category Verified Technologies grid with zero progress bars), `PortfolioAchievements` (all 11 original badge PNGs, category tabs, Google Developer Profile link, and themed `createPortal` detail modal), `PortfolioYouTube` (6 verified videos + click-to-play `youtube-nocookie.com` embeds), `PortfolioContact` (all 6 env-driven channels + Collaboration Brief Composer), and `PortfolioFooter`.
  - **Interactive Scroll-Driven 3D Choreography (`ScrollScene3D.tsx`, `useScroll3DEffects.ts`):** Real-time Three.js **Kinetic Architectural Sculpture** (ceramic white, matte charcoal, brushed sage, and `#C9ED72` lime orbital rings + 11 orbiting precision nodes) embedded directly in the Hero with touch/mouse drag-to-spin and 3 formation tabs (`Scroll Sync`, `CAD Explode`, `Orbital AI`) for crystal-clear mobile & desktop interactivity, paired on desktop (`> 1024px`) with a scroll-choreographed ambient 3D backdrop that fades in as visitors scroll past the Hero, plus smooth `[data-scroll-3d]` 3D perspective section reveals and desktop card pointer tilt (respecting `prefers-reduced-motion`).
- **Preserved Optional 3D Workshop Engine (High-Contrast Dark Studio — `src/experience/`, launched via `3D Studio` or `#3d-workshop`):**
  - Strictly maintains its dark cinematic studio environment and dark 2D fallback (`FallbackStudioView`) so white objects (coffee mug, notebook, YouTube play emblem) and glowing monitors retain maximum contrast.
- **Social Sharing & Performance (`index.html`, `public/og-preview.jpg`, `public/previews/*.webp`):**
  - Open Graph (`og:url`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`) and Twitter (`summary_large_image`) metadata pointing to the updated `1200×630` light editorial hero preview (`public/og-preview.jpg`, `129.3 KB`).
  - All 6 optimized `.webp` previews in `public/previews/` totaling **`342.7 KB`** (`vu-navigator-3d`, `codesound-sync`, `enjo-constructions`, `vee-creations`, `tt-junior-school`, `blender-ai-studio`).

---

## 3. Major Sections & Exact Project Hierarchy

### 3.1 Project Hierarchy (Strictly Preserved Order)

1. **01 — Victoria University Navigator (`PRIMARY FEATURE PROJECT` · `Live Product`)**
   - Live Demo: `https://jeiso-n.github.io/victoria-university-navigator/` (verified HTTP `200`, live 3D dark-mode preview captured into `public/previews/vu-navigator-3d.png`)
   - Source: `https://github.com/jeiso-n/victoria-university-navigator`
   - Verified scope: Unified 2D SVG + procedural Three.js 3D indoor navigation across 12 levels (`B2`–`Floor 9`) of Victoria University, Market Plaza Tower, 138 mapped spaces, multi-floor A* elevator/stairs routing, `campus.blend` reference asset, and 19 Node + 8 Chrome E2E checks. Dual prominent actions: **Explore Live Project** and **View Source Code**.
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

### 3.1b Expanded Workstation Categories (`src/data/expandedWork.ts`, `src/components/sections/ProjectsSection.tsx`)

All three new categories integrate inside **Station 01 · Workstation** via a 4-tab switcher (`Software (5)`, `Websites (3)`, `Workflows (1)`, `In Dev (1)`), dynamically updating the 3D Workstation primary monitor (`MonitorDisplayPayload`) and exposed via direct category shortcuts in **2D Fallback Mode**:

- **Websites & Digital Experiences (`Websites` tab):**
  1. **Enjo Constructions** (`https://enjocontructions.netlify.app/`, verified source `https://github.com/jeiso-n/enjo_constructions`, real screenshot `public/previews/enjo-constructions.png`) — Ugandan residential house designs, floor plans, and building tips site.
  2. **Vee Creations** (`https://jeiso-n.github.io/vee-creations/`, verified source `https://github.com/jeiso-n/vee-creations`, real screenshot `public/previews/vee-creations.png`) — Kampala floral, handcrafted décor, and bespoke gift hampers showcase.
  3. **T&T Junior School** (`https://tandtjuniorschool.com/`, real screenshot `public/previews/tt-junior-school.png`, no unverified GitHub repo invented) — Official web presence for T & T Nursery and Junior School in Kasenge, Wakiso, Uganda.
- **Creative Production Workflows (`Workflows` tab):**
  - **BlenderAIStudio** (`https://github.com/jeiso-n/BlenderAIStudio`) — Explicitly presented as an AI-directed 3D production workflow / reference repository (NOT a standalone app), detailing its 5-stage pipeline (Creative Brief → Live Blender 5.3 via BlendRelay MCP → Eevee Preview → FFprobe Verification → Hybrid Audio Post-Production Standard), verified integration smoke test, and in-review *Pole Drift* preview.
- **Currently in Development (`In Dev` tab):**
  - **Surgeventa** (`https://github.com/jeiso-n/surgeventa` — note: `https://github.com/jeiso-n/surgevent` returned `404`; inspected local `D:\Projects\surgeventa` and verified the live public GitHub repo `jeiso-n/surgeventa`, reflecting official brand update in commit `aeda0fd`) — Zero-spend unified social media publishing workspace (`Next.js 16`, `React 19`, `TypeScript`, `Neon PostgreSQL`, `Drizzle ORM`, `Better Auth`), honestly labeled **In Development · Milestone 2 Verified** with verified progress and upcoming milestones (no invented live demo).

### 3.2 Identity, Education, AI Engineering, Cybersecurity Learning, Blender & YouTube

- **Professional & Educational Positioning (`Field Notebook`):** Software Developer, AI-assisted Software Builder, Product Developer, Technology Enthusiast, Aspiring Technology Entrepreneur, Developer Community Organizer, Technical Content Creator, and 3D Animation & Digital Creativity Enthusiast; pursuing a **Software Engineering certificate at Victoria University** (no fabricated graduation date).
- **AI-Powered Engineering (`Systems Wall` — *Building With AI. Engineering With Discipline.*):** Interactive 6-pillar workflow explorer covering AI-Assisted Implementation, Secure Agent Workflows, Cybersecurity Fundamentals (Learning), Verification & Quality Control, Multi-Agent Source of Truth, and Professional Git & Delivery.
- **Cybersecurity Learning Journey:** Honestly framed as independent self-directed fundamentals study alongside Software Engineering coursework (application security basics, credential hygiene, input/URL validation, least-privilege agent boundaries)—zero fabricated certifications or security-expert claims.
- **Creative Technology — Blender & 3D Animation (`Field Notebook`):** Dedicated subsection explaining honestly how Joel's background exploring 3D animation in Blender inspired the Digital Workshop concept and spatial presentation (and noting the `campus.blend` reference asset in Victoria University Navigator without fabricating a 3D art portfolio).
- **Achievements & Developer Communities (`src/data/badges.ts`, `src/components/sections/AchievementsSection.tsx`, `public/badges/*.png`, `src/experience/workshopWorld.ts`):**
  - Integrated directly inside **Station 02 · Field Notebook** (with a top 1-click jump button and a direct **`Achievements & Badges (11)`** shortcut in 2D Studio Mode) plus an illuminated 11-medallion 3D achievement display frame mounted on the left-back architectural wall above the Field Notebook wing (preserving existing 6-item dock navigation without adding an unnecessary station).
  - Extracted all **11 original badge artworks** cleanly into transparent `240×240` PNGs under `public/badges/` without modifying any source screenshots:
    1. `microsoft-copilot-proficiency.png` — Microsoft Pro Badge — GitHub Copilot Proficiency (`Microsoft / GitHub`, `AI & Development Tools`, verified proficiency / date not listed)
    2. `google-developer-program.png` — Joined the Google Developer Program (`Developer Programs`, September 15, 2026)
    3. `gdg-cloud-kampala.png` — GDG Cloud Kampala Member (`Developer Communities & Events`, September 15, 2026)
    4. `gdg-discovery.png` — Google Developer Group Discovery (`Developer Communities & Events`, September 15, 2026)
    5. `gdg-member.png` — Google Developer Group Member (`Developer Communities & Events`, September 15, 2026)
    6. `gdg-events.png` — GDG Events (`Developer Communities & Events`, DevFest Kampala 2026 — October 31, 2026, preserving the `"1"` pill intact)
    7. `devfest-2026.png` — DevFest 2026 Attendee (`Developer Communities & Events`, October 31, 2026, separate attendee badge)
    8. `google-developer-premium.png` — Google Developer Program Premium Tier (`Developer Programs`, November 4, 2026)
    9. `gemini-agent-ready.png` — Gemini Agent Ready (`AI & Development Tools`, earned date not visible — no date invented)
    10. `android-studio-user.png` — Android Studio User (`AI & Development Tools`, November 24, 2026)
    11. `google-cloud-nvidia.png` — Google Cloud & NVIDIA Community Member (`Developer Communities & Events`, November 7, 2026)
  - Includes category filter tabs (`All (11)` default so zero badges are hidden), full-viewport accessible badge detail modal (`createPortal`, `role="dialog"`, `Prev`/`Next`/`Esc` without closing the drawer), and **View Google Developer Profile** (`https://me.developers.google.com/u/me`) without claiming profile publicity.

- **The Learning Lab & Station 04 · YouTube Wall (`src/data/youtube.ts`, `src/components/sections/YouTubeSection.tsx`, `src/experience/workshopWorld.ts`):**
  - **Physical 3D Glowing YouTube Wall Sign:** Sculpted metallic housing with brass wall standoffs, rounded-rectangle red 3D play emblem, illuminated white play triangle, neon crimson perimeter frame, illuminated `YOUTUBE • @JEISON_MUGANZI` nameplate, and synced local crimson wall-wash `PointLight` mounted on the unobstructed left architectural wall bay above the botanical plant. Smoothly cycles ON and OFF (~4.4s eased wave) inside the existing `workshopWorld.update()` loop with hover boost, pointer cursor, and direct click opening `https://www.youtube.com/@jeison_muganzi` in a new tab (plus accessible glowing wall sign link in 2D Fallback Mode).
  - **Data-Driven Workshop Media Station (`04 · YouTube Wall`, shortcut `4`):** Filterable across `All`, `3D Animation`, `Cybersecurity`, `Linux`, and `Database Tutorials`, with real YouTube oEmbed-verified thumbnails, **click-to-play privacy-enhanced YouTube embeds (`youtube-nocookie.com`, zero autoplay)**, graceful direct YouTube fallback links, and a featured creative highlight for **Blender 3D Animation — Four Months Behind One Minute** (`https://youtu.be/o4-yHdBj5II`), alongside **John the Ripper Password Cracking Demonstration** (`https://youtu.be/JQ5HfuUe6pg`), **Introduction to Kali Linux** (`https://youtu.be/ZTe_zz4czzg`), and all **3 verified MySQL Workbench tutorials** (`SOe3XJszoKc`, `TO9nwUG8cFA`, `mHTPVD2xers`).

---

## 4. Environment Configuration & Contact Channels

Centralized in `src/config/publicEnv.ts` reading all 9 `VITE_PUBLIC_*` public browser variables (`VITE_PUBLIC_NAME`, `VITE_PUBLIC_EMAIL`, `VITE_PUBLIC_GITHUB_URL`, `VITE_PUBLIC_X_URL`, `VITE_PUBLIC_LINKEDIN_URL`, `VITE_PUBLIC_YOUTUBE_URL`, `VITE_PUBLIC_TIKTOK_URL`, `VITE_PUBLIC_NAVIGATOR_GITHUB_URL`, `VITE_PUBLIC_NAVIGATOR_DEMO_URL`):
- Validates every external URL strictly to `http:`/`https:` (rejecting `javascript:`, `data:`, and malformed URLs; normalizing bare hosts such as `tiktok.com/@jeiso_n`) and validates email format before rendering `mailto:`.
- Provides sensible public fallbacks if an optional variable is missing.
- `.env.example` updated with safe placeholder values; local `.env` verified ignored by `.gitignore:8:.env` and never staged or committed.
- **Comms Console** renders all 6 verified channels: Email (`mailto:jeisonmuganzi255@gmail.com`), GitHub, X, LinkedIn, YouTube, and TikTok, plus the Collaboration Brief Composer.

---

## 5. Verification Performed & Actual Outcomes

| Check | Command | Actual Outcome |
| :--- | :--- | :--- |
| TypeScript strict check + Vite production build | `npm run build` | **PASS** — `tsc --noEmit` exit `0`; Vite built in `4.50s` (`dist/assets/index-*.css` 10.61 kB gzip, app 127.18 kB gzip, lazy `three-*.js` 130.27 kB gzip only loaded when opening 3D Studio) |
| Public env, URL validation & hash routing unit tests | `npm run test:e2e` (Tests 1–2) | **PASS** (`15ms` + `13ms`) — verified `http:`/`https:` validation, `tiktok.com/@jeiso_n` normalization, rejection of unsafe URLs, email validation, empty-env fallbacks, and `parseWorkshopHash` / `buildWorkshopHash` including `#3d-workshop` |
| Desktop Light-Mode E2E (`1440×900`) | `npm run test:e2e` (Test 3) | **PASS** (`13.2s`) — verified default light theme (`rgb(248, 249, 246)` `#F8F9F6`), minimal sticky navbar, Hero + decoded VU Navigator preview, exact 5-project priority order (`Victoria University Navigator` #1 → `Musomi Manager` #5), `CodeSound Sync` real WebP preview, expandable scope details, all 3 Websites WebP previews, `BlenderAIStudio` workflow + Eevee preview, `Surgeventa` In Dev, About section, AI pillars + 4-category Skills grid, all 11 badge PNGs & modal, YouTube click-to-play embed (zero autoplay), all 6 Comms channels, Dark Mode toggle & return to Light, optional `3D Studio` launch & `Exit 3D Studio`, **`0` console errors**, **`0` page errors** |
| Mobile (`390×844`) & Tablet (`768×1024`) Responsive E2E | `npm run test:e2e` (Test 4) | **PASS** (`2.1s`) — verified zero horizontal overflow at both `390px` and `768px`, mobile drawer menu open/navigate/close, **`0` page errors** |
| Deep-Linking & Open Graph Metadata E2E | `npm run test:e2e` (Test 5) | **PASS** (`1.4s`) — verified direct navigation to `/#workflows`, `/#websites`, and `/#achievements`, plus `og:image` and `twitter:card` tags, **`0` page errors** |
| Visual QA Inspection | Inspected desktop Light Hero/Projects/Skills/Achievements, Dark Mode Hero, Mobile Hero (`390px`), and `public/og-preview.jpg` (`1200×630`) | **PASS** — Caught and fixed 3 visual micro-issues during inspection: tight `box-decoration-break: clone` highlight pill with dark charcoal ink across both themes, frameless project details toggle button, and bottom-right project index badge placement |
| Secret & Gitignore Check | `git check-ignore -v .env` & staged diff audit | **PASS** — `.gitignore:8:.env` confirmed; zero `.env`, secrets, or credentials committed |

---

## 6. Milestone Commits Pushed to GitHub (`origin/main`)

1. `7d95348` — `feat(portfolio): build Joel's Digital Workshop 3D interactive portfolio`
2. `875c066` — `feat(workshop): prioritize Victoria University Navigator, AI workflow, Blender story, YouTube lab, and env-driven socials`
3. `bc133b7` — `test(workshop): verify 5-project hierarchy, env validation, and polish 3D monitor framing`
4. `764bfad` — `docs: update README and current report for Digital Workshop revision`
5. `c25aaa2` — `feat(audio): add chill calm generative ambient studio background music` (verified with `npm run build` + `3/3` Playwright E2E tests including `Music On / Music Off` toggle and `0` console errors; pushed & verified via `git ls-remote origin main`)
6. `dd32edf` — `ci(pages): configure relative asset paths and GitHub Pages deployment workflow`
7. `7756d06` — `docs(pages): remove PAT-only enablement flag and document GitHub Pages setup`
8. `6084aeb` — `docs: record verified live GitHub Pages deployment in current report`
9. `d3f8b25` — `feat(youtube): add glowing ON/OFF 3D YouTube wall sign and Workshop Media Station` (pushed to `origin/main`; GitHub Actions run `45814102352` succeeded; live verified on GitHub Pages).
10. `bf31952` — `feat(portfolio): add Websites, BlenderAIStudio workflow, and Surgeventa in-development categories` (GitHub Actions run `45966803910` succeeded; live verified on GitHub Pages).
11. `243216f` — `feat(achievements): add 11 verified developer badges, detail modal, and 3D badge display` (GitHub Actions run `49279079870` succeeded; live verified `11/11` badges).
12. `702a91d` — `perf(portfolio): optimize WebP previews, add OG card, real previews, and URL deep-linking` (GitHub Actions run `49286252932` succeeded; live verified).
13. `e7158a8` — `feat(design): redesign portfolio with light editorial studio default, dark mode toggle, and on-demand 3D workshop` (GitHub Actions run `50056149705` succeeded; live verified).
14. `6bc28c3` — `feat(3d): add scroll-driven interactive 3D animations and Daylight Light Mode for 3D Workshop` (GitHub Actions run `50071858944` succeeded).
15. `4a7fc19` — `fix(ux): remove 3D workshop light mode, cut copy bloat by 58%, fix mobile scroll visibility, and add mobile thumb dock` (GitHub Actions run `50260599114` succeeded).
16. `c4f08e6` — `feat(projects): unify websites and software grid, refresh VU Navigator preview, drop 3D buttons, and add staggered scroll fade-ins` (GitHub Actions run `50352533989` succeeded).
17. Link-share metadata polish (`fix(seo): rewrite share preview metadata to concise personal developer positioning`) — updated `index.html` title, description, Open Graph, and Twitter Card metadata so shared links display Joel's direct builder identity instead of a project list; built, verified, and pushed directly to `origin/main`.

---

## 7. Outstanding Items & Recommended Next Steps

- **Independent ChatGPT Review:** Ready for review against all acceptance criteria.
