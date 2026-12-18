# Night-sky showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the portfolio simpler and faster, strip AI-looking decoration, and show the projects as an HTML grid brought to life by a three.js layer (B), with an optional 3D museum view (A).

**Architecture:** Projects render as plain HTML cards (links, images, titles). A client-only three.js layer, imported after hydration, draws each card's cover as a plane positioned over the card's DOM rect (1 world unit = 1 CSS px), bending with scroll speed and rippling on hover. The museum is a separate client chunk loaded with `next/dynamic` only when chosen.

**Tech Stack:** Next.js 16.3 App Router (JS, no TS), React 18, three 0.169, GSAP + Lenis (existing), CSS Modules, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-18-night-sky-showcase-design.md`

## Global Constraints

- No new runtime dependencies. three.js must not be in any page's first-load JS (dynamic `import('three')` inside effects / `next/dynamic` with `ssr: false`).
- Every work stays a real `<a href="/gallery/<slug>">`; WebGL only paints images.
- No WebGL, `prefers-reduced-motion: reduce`, or average frame time > 45 ms over the first 60 frames: no canvas, plain grid.
- The museum chunk loads only when the museum view is chosen. `Reflector` only when `innerWidth >= 768` and pointer is fine.
- Copy: no em dashes in visible text, no eyebrow labels, no decorative numbering, no `→` on internal links (`↗` stays on external ones). One name for the section: **Projects** (URL stays `/gallery`).
- Brand unchanged: Starry Night tokens in `app/globals.css`, code-eye mark, Alexandria + JetBrains Mono.
- Featured works (home): moc, etatwir, taif, washij, mushaf-al-hafiz, website-lean.

## Review Focus

- Filtering to a hall and back: planes must follow their cards (no plane left floating where a hidden card was). Covered in Task 4 browser check.
- Resizing the window / rotating a phone while the canvas runs: planes re-sync to new rects. Task 4.
- Cmd/Ctrl/middle-click on a card opens a new tab normally (no launch animation). Task 4.
- Returning from a work page to the museum lands at the same spot. Task 5.
- Second full page load in the same session shows no splash and no paused entrance animations. Task 2.

---

### Task 1: Content flags and pure helpers

**Files:**
- Modify: `content/works.json` (add `"featured": true` to the 6 featured slugs)
- Modify: `lib/works-core.mjs`, `lib/works.mjs`
- Create: `lib/view.mjs`, `lib/sky-math.mjs`
- Test: `tests/works-core.test.mjs`, `tests/view.test.mjs`, `tests/sky-math.test.mjs`

**Interfaces:**
- Produces: `featuredOf(works) -> work[]` (in file order, `featured === true`); `validateWorks` also errors when `featured` is present and not boolean; `toCard` adds `hall` (id) and `featured` (bool). `getFeaturedCards() -> card[]` and `getCards() -> card[]` in `lib/works.mjs`.
- Produces: `readView(search: string, stored: string|null) -> 'grid'|'museum'`; `readHall(search: string, hallIds: string[]) -> string` (`'all'` when missing/invalid); `writeQuery({ view, hall }) -> string` (`''` for grid+all, else `?view=museum&hall=web` with defaults omitted).
- Produces: `cameraDistance(viewportHeight: number, fovDeg: number) -> number`; `rectToPlane(rect: {left, top, width, height}, vw, vh) -> { x, y, w, h }` (centre in px world space, y up); `scrollVelocity(dy: number) -> number` (dy/40 clamped to [-1, 1]).

- [ ] **Step 1: Write the failing tests**
  - `featuredOf` returns exactly `['moc','etatwir','taif','washij','mushaf-al-hafiz','website-lean']` for the real `content/works.json`.
  - `validateWorks` returns an error containing `featured` for `{ featured: 'yes' }`.
  - `readView('?view=museum', null) === 'museum'`; `readView('', 'museum') === 'museum'`; `readView('?view=nope', 'bad') === 'grid'`.
  - `readHall('?hall=web', ids) === 'web'`; `readHall('?hall=x', ids) === 'all'`.
  - `writeQuery({ view: 'grid', hall: 'all' }) === ''`; `writeQuery({ view: 'museum', hall: 'web' }) === '?view=museum&hall=web'`.
  - `rectToPlane({ left: 0, top: 0, width: 200, height: 100 }, 1000, 800)` → `{ x: -400, y: 350, w: 200, h: 100 }`.
  - `cameraDistance(800, 50)` ≈ `400 / Math.tan(25°)`.
  - `scrollVelocity(80) === 1`, `scrollVelocity(-20) === -0.5`.
- [ ] **Step 2:** `npm test` → new tests FAIL.
- [ ] **Step 3:** Implement the functions above.
- [ ] **Step 4:** `npm test` → all PASS.
- [ ] **Step 5:** Commit `feat(content): featured works and pure helpers for the showcase`.

### Task 2: Clean-up and broken bits (unslop)

**Files:**
- Modify: `app/layout.js`, `app/globals.css`, `components/site/Splash.js`, `components/site/splash.module.css`, `components/site/TopBar.js`, `components/site/SiteFooter.js`, `components/home/About.js`, `components/home/about.module.css`, `app/not-found.js`, `content/portfolio.json`
- Create: `components/home/Hero.js` (replaces `StoryHero.js`), keep `components/home/story.module.css` renamed to `hero.module.css`
- Delete: `components/site/StarCursor.js`, `components/home/StoryHero.js`, `components/home/CodeLine.js`, `lib/story.mjs`, `tests/story.test.mjs`

- [ ] **Step 1: Splash once per session.** Inline script in `<head>` (pattern from `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`): if `sessionStorage['splash:seen']` set `document.documentElement.dataset.splash = 'seen'`. `<html suppressHydrationWarning>`. CSS: `html[data-splash="seen"] [data-splash] { display: none }`; change the pause rule to `html:not([data-splash="seen"]):has([data-splash="playing"]) main *`. `Splash` on mount: if seen → state `done`; else set the key. Shorten: lift starts at 1.05 s, lasts .45 s.
- [ ] **Step 2: Hero.** Server component: mark (CodeEye) animates once with CSS (O scale-in, brackets slide, cursor in, as in the splash keyframes, total ~1 s), `h1` name, Arabic name, role line as plain text (not `.eyebrow`). No scroll cue, no pinned story.
- [ ] **Step 3: Remove** StarCursor (component, layout import, all `.star-*`, `.has-star-cursor` CSS), CodeLine, story files and test.
- [ ] **Step 4: Copy.** Titles use ` · ` instead of ` — ` (layout, not-found, gallery, work page). TopBar: drop the role `<p>` and the `↘`; nav reads Projects / About / CV / ⌘K. Footer: "Enter the gallery →" becomes "See all projects" (no arrow). About: drop the "About" eyebrow; "Craft" → "Skills", "Path" → "Experience"; `group — list` → `group: list`. `portfolio.json`: replace em dashes (`sub` sentence → comma; `Sep 2024 — now` → `Sep 2024 – now`). not-found: eyebrow becomes plain "404".
- [ ] **Step 5:** `npm test` PASS, `npm run build` succeeds, home renders with no console errors at 1024×768 and 375×812.
- [ ] **Step 6:** Commit `refactor: simpler home hero, splash once per session, strip decoration`.

### Task 3: HTML project grid, home section and gallery page

**Files:**
- Create: `components/showcase/WorkGrid.js` (client), `components/showcase/showcase.module.css`, `components/gallery/GalleryView.js` (client), `components/home/FeaturedWork.js`
- Modify: `app/page.js`, `app/gallery/page.js`, `app/gallery/[slug]/page.js` (imports only), `lib/corridor.mjs` (drop `stepTarget`), `tests/corridor.test.mjs`
- Delete: `components/gallery/Gallery.js`, `Frame.js`, `Plaque.js`, `WorkIndex.js`, corridor/index CSS in `gallery.module.css` (delete the file if nothing uses it)

**Interfaces:**
- Consumes: `getCards`, `getFeaturedCards`, `readView`, `readHall`, `writeQuery` (Task 1).
- Produces: `<WorkGrid works={card[]} hall="all" size="large|normal" />` renders `<ul data-showcase>` of `<li hidden={!visible}><a href data-work={slug} data-transition="none"><span data-media><img data-cover src={card.image.src800} …/></span><h3>{title}</h3><p>{medium}</p></a></li>`; exposes the `<ul>` element to the sky layer (Task 4) via a ref passed to `<SkyLayer list={ref} />`. Card clicks call `leaveTo(router, href)` (normal links keep modifier clicks).
- Produces: `<GalleryView groups halls cards />` with state `{ view, hall }`, filter buttons (`aria-pressed`), view switch Grid / Museum, `history.replaceState` with `writeQuery`, `localStorage['gallery:view']`.

- [ ] **Step 1:** Grid CSS: 3 columns ≥ 1100 px, 2 ≥ 700 px, 1 below; card media aspect 1.6, radius 10px; title 17px/600, stack 13px sky. Staggered middle column (`translateY` 12% of a row) on 3 columns only.
- [ ] **Step 2:** Home: `FeaturedWork` section after Hero: `h2` "Selected projects", WorkGrid of featured, then links "All projects" (`/gallery`) and "Walk the museum" (`/gallery?view=museum`).
- [ ] **Step 3:** Gallery page: `h1` "Projects" + Arabic "الأعمال", filters from halls (`All` + `short`), switch; museum branch renders a placeholder until Task 5.
- [ ] **Step 4:** Remove `stepTarget` and its tests; `npm test` PASS; `npm run build` OK; check `/` and `/gallery` at 1024×768 and 375×812, filters hide/show cards, URL updates.
- [ ] **Step 5:** Commit `feat(projects): HTML project grid on home and gallery, filters and view switch`.

### Task 4: Sky layer (three.js over the grid)

**Files:**
- Create: `components/showcase/SkyLayer.js` (client React glue), `components/showcase/sky-scene.js` (three code), `lib/webgl.js` (`canUseWebGL(): boolean`, `prefersReducedMotion(): boolean`)
- Modify: `components/showcase/WorkGrid.js`, `components/showcase/showcase.module.css`

**Interfaces:**
- Consumes: `rectToPlane`, `cameraDistance`, `scrollVelocity` (Task 1); the `<ul data-showcase>` markup (Task 3).
- Produces: `createSkyScene({ list: HTMLElement, THREE }) -> { sync(), launch(slug, done), dispose() }`. The canvas is appended to `document.body` (`position: fixed; inset: 0; z-index: -1; pointer-events: none`). When a card's texture is ready, its `<a>` gets `data-gl="ready"` and CSS hides its `<img>` (opacity 0, stays in layout).

- [ ] **Step 1:** Port the B shader from `prototypes/directions/index.html` (bow by velocity, RGB split 0.012, hover ripple, night tint when idle, rounded corners radius = 10 px in world units). Planes track each card's document position: damped toward `rect.top + scrollY` (so filtering animates) and placed at `docTop - scrollY` (so scroll is locked to the DOM). Hidden cards (`hidden` / zero rect) fade to alpha 0.
- [ ] **Step 2:** Hover/focus via `pointerenter`/`pointerleave`/`focus`/`blur` on the `<a>`; uv from pointer position in the card rect.
- [ ] **Step 3:** Textures load when a card is within one viewport (IntersectionObserver, `rootMargin: '100% 0px'`). DPR `min(devicePixelRatio, innerWidth < 768 ? 1.5 : 2)`. Stars: ~600 points behind, parallax `scrollY * 0.15`.
- [ ] **Step 4:** Loop runs only while the list intersects the viewport and something moves (|velocity| > 0.002, hover easing, layout easing, or within 400 ms of a scroll/pointer/resize event). Frame-time guard: first 60 frames average > 45 ms → `dispose()` and leave the plain grid.
- [ ] **Step 5:** Click (plain left click, no modifiers): `launch(slug)` scales the plane ~1.25 and moves it toward the viewport centre over 400 ms, then `leaveTo(router, href, 0)`.
- [ ] **Step 6:** Browser check (Review Focus items 1–3): filter to Web and back, resize 1440 → 375, Ctrl-click a card; reduced-motion emulation shows the plain grid; `npm run build` shows three in a separate chunk (not in `/` or `/gallery` first-load JS).
- [ ] **Step 7:** Commit `feat(projects): three.js night-sky layer over the project grid`.

### Task 5: Museum view

**Files:**
- Create: `components/museum/Museum.js` (client), `components/museum/museum-scene.js`, `components/museum/museum.module.css`
- Modify: `components/gallery/GalleryView.js` (`next/dynamic(() => import('@/components/museum/Museum'), { ssr: false })`)

**Interfaces:**
- Consumes: cards, halls, `savePosition`/`readPosition` from `lib/corridor.mjs`, `leaveTo`, `previousPath`.
- Produces: `createMuseumScene({ canvas, works, halls, THREE, Reflector, reflective }) -> { setProgress(p: 0..1), setPointer(x, y), pick(x, y) -> slug|null, focus(slug), resize(w, h), render(), dispose(), hallProgress(hallId) -> number }`.

- [ ] **Step 1:** Port the corridor from the prototype (walls, ceiling stars, frames, light pools, hall signs, camera lamp, Reflector when reflective). Textures nearest-first.
- [ ] **Step 2:** `Museum` renders a section `height: works.length * 45vh` with a sticky stage (`top: var(--bar)`, `height: calc(100svh - var(--bar))`); progress = section scroll fraction. Hover label (title + stack); click → `focus(slug)` (camera steps in ~500 ms) → `savePosition` → `leaveTo`. Hall filter scrolls to `hallProgress(hall)`. A focusable `<ol>` of links (visually hidden until focused) drives `focus` on keyboard focus and shows the focused title.
- [ ] **Step 3:** Returning from a work page (`previousPath()` starts with `/gallery/`) restores the saved progress once.
- [ ] **Step 4:** Browser check: open museum from home link, walk, click a frame, go back (lands at the same spot), switch back to grid; 375×812 runs without the reflective floor.
- [ ] **Step 5:** Commit `feat(projects): optional 3D museum view, loaded on demand`.

### Task 6: Work page

**Files:**
- Modify: `app/gallery/[slug]/page.js`, `app/gallery/[slug]/work.module.css`

- [ ] **Step 1:** Remove the wooden Frame, eyebrow (`Hall II · …`), "About the work" eyebrow (becomes a visually hidden `h2`), `→`/`←` on pager and back link text ("Back to projects"), "A full description is on its way." stays only when there is no text. Cover shown large (`cover.webp`, radius 10px, eager). Facts box loses the top accent stripe (U24), keeps a 1px border.
- [ ] **Step 2:** Check one work with and without extra images at 1024×768 and 375×812.
- [ ] **Step 3:** Commit `refactor(work): simpler work page`.

### Task 7: Verification and handoff

- [ ] `npm test`, `npm run build` (note first-load JS for `/` and `/gallery`), browser pass on `/`, `/gallery`, `/gallery?view=museum`, a work page, 404, at 1440×900, 1024×768, 375×812; console clean. Unslop final read of visible copy.
- [ ] Update `HANDOFF.md`; commit only if Omar asks.
