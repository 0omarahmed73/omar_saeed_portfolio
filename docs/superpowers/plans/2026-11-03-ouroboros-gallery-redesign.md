# Eye Mark Gallery Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio as an espresso-brown site branded with the eye mark: a scroll-story homepage, a `/gallery` museum corridor with three halls of 18 works, and a static page per work.

**Architecture:** Next.js 16 App Router. Pure, framework-free logic (content validation, grouping, corridor geometry, position storage, story-path checks) lives in `.mjs` modules under `lib/` and is unit-tested with Node's built-in test runner. Pages are server components that read `content/works.json` and `content/halls.json`; motion lives in small client components (GSAP + ScrollTrigger + Lenis). The Three.js atmosphere is an optional, lazily loaded layer behind a fully working DOM corridor.

**Tech Stack:** Next.js 16.3.5, React 18.3.1, GSAP 3, Lenis 1, Three.js 0.169, Tailwind 3 (kept for utilities), `node --test` (built in, Node 24).

**Spec:** `docs/superpowers/specs/2026-11-03-ouroboros-gallery-redesign-design.md`

## Global Constraints

- No new runtime dependencies. No framework upgrades. Dev-only scripts may use tools already on the machine (`google-chrome`, ImageMagick `convert`).
- Before writing routing, metadata, `generateStaticParams`, `notFound` or font code, read the matching guide in `node_modules/next/dist/docs/` (per `AGENTS.md`). This Next.js has breaking changes.
- Palette tokens, exactly: `--espresso #2A1E15`, `--espresso-deep #1F160F`, `--coffee #3A2A1E`, `--frame #22180F`, `--papyrus #EFE6D2`, `--sand #D4C5AC`, `--gold-ochre #E0A86A`, `--copper #C98652` (mark and kohl-line node), `--ochre #B5452C` (on papyrus only), `--stone #4A443C` (on papyrus only).
- Fonts: Alexandria (300, 400, 600; subsets `arabic`, `latin`) and JetBrains Mono (400), via `next/font/google`.
- Site language is English with Arabic accents; Arabic runs get `lang="ar" dir="rtl"`.
- Copy: never invent facts. Empty optional fields (`year`, `titleAr`, `role`) are hidden, never shown as placeholders on the live site.
- Every animation honors `prefers-reduced-motion: reduce`.
- WCAG 2.2 AA: papyrus/sand text on espresso; red ochre only on papyrus.
- Performance: `/` under 200 KB JS gzipped excluding fonts; Three.js loads only on `/gallery`, after first paint.
- Do not push. Commit on `redesign/ouroboros-gallery`.

## Review Focus

1. **A work with no screenshots yet** (most private client systems at first): its frame must show a papyrus placeholder with the title, never a broken image. Pinned in Task 1 (`frameImage`) and Task 6.
2. **Missing optional data** (`year: null`, `titleAr: ""`, `role: ""`): plaque and work page show only the fields that exist, with no empty labels. Pinned in Task 1 (`plaqueFields`).
3. **A stale or corrupted saved corridor position** (old tab, hand-edited storage, `"abc"`, `7`): Back must land in a valid spot, not throw or jump past the end. Pinned in Task 2 (`readPosition`).
4. **An unknown work URL** (`/gallery/not-a-work`, a typo in a shared link): must return the 404 page, not a crash or an empty page. Pinned in Task 8.
5. **No WebGL, slow phone or reduced motion:** the corridor and every frame link must still work with the atmosphere layer off. Pinned in Task 2 (`shouldUseAtmosphere`) and Task 9.

---

## File Structure

| Path | Responsibility |
|---|---|
| `content/works.json` | All 18 works (shape from spec §7) |
| `content/halls.json` | The three halls: `id`, `order`, `num`, `name`, `nameAr` |
| `content/portfolio.json` | Profile, contact, CV URL (drop `stats`) |
| `lib/works-core.mjs` | Pure: `validateWorks`, `groupByHall`, `neighbours`, `plaqueFields`, `frameImage` |
| `lib/works.mjs` | Loads the JSON, runs validation at import time in dev/build, exports `getHalls`, `getGroups`, `getWork`, `getNeighbours`, `allSlugs` |
| `lib/corridor.mjs` | Pure: `corridorLayout`, `hallAtProgress`, `savePosition`, `readPosition`, `shouldUseAtmosphere` |
| `lib/story.mjs` | Pure: the four story beats (captions and which mark parts each shows) |
| `app/globals.css` | Rewritten: tokens, base type, focus styles, reduced-motion rules |
| `app/layout.js` | Fonts, metadata, `<TopBar/>`, `<CommandPalette/>` |
| `app/page.js` | Homepage (server): `<StoryHero/>`, `<About/>`, `<SiteFooter/>` |
| `app/gallery/page.js` | Gallery (server): passes groups to `<Corridor/>` and `<WorkList/>` |
| `app/gallery/[slug]/page.js` | Work page (server, static) |
| `app/not-found.js` | Branded 404 |
| `components/site/TopBar.js`, `CommandPalette.js`, `SiteFooter.js`, `SmoothScroll.js` | Shared chrome; `SmoothScroll` owns the single Lenis + ScrollTrigger hookup |
| `components/home/StoryHero.js`, `KohlLine.js`, `About.js` | Homepage pieces |
| `components/gallery/Corridor.js`, `Frame.js`, `Plaque.js`, `HallSign.js`, `FloorPlan.js`, `WorkList.js`, `Atmosphere.js` | Gallery pieces |
| `components/work/Screenshots.js` | Work-page screenshot viewer |
| `public/brand/` | Eye-mark SVGs (`eye-ivory.svg`, `eye-espresso.svg`, `compact-*.svg`); favicons go to `app/` (`icon.svg`, `favicon.ico`, `apple-icon.png`) |
| `public/works/<slug>/` | `cover.webp` (1600w), `cover-800.webp`, further shots |
| `scripts/capture-shots.mjs` | Dev-only screenshot capture |
| `tests/*.test.mjs` | Unit tests; run with `npm test` |

---

### Task 1: Content model and validation

**Files:**
- Create: `content/works.json`, `content/halls.json`, `lib/works-core.mjs`, `lib/works.mjs`, `tests/works-core.test.mjs`, `tests/content.test.mjs`
- Modify: `package.json` (add `"test": "node --test tests/"`), `content/portfolio.json` (remove `stats`)

**Interfaces:**
- Produces:
  - `validateWorks(works: Work[], halls: Hall[], imageExists: (publicPath: string) => boolean) => string[]` (empty array = valid)
  - `groupByHall(works: Work[], halls: Hall[]) => { hall: Hall, works: Work[] }[]` ordered by `hall.order`, works in file order
  - `neighbours(works: Work[], slug: string) => { prev: Work|null, next: Work|null }` within the same hall
  - `plaqueFields(work: Work) => { label: string, value: string, lang?: 'ar' }[]` in order Client, Year, Medium, Role; skips empty
  - `frameImage(work: Work) => { src: string, src800: string } | null` from `images[0]`; `src800` replaces `.webp` with `-800.webp`
  - From `lib/works.mjs`: `getHalls()`, `getGroups()`, `getWork(slug) => Work|undefined`, `getNeighbours(slug)`, `allSlugs() => string[]`

- [ ] **Step 1: Write `content/halls.json`**

```json
[
  { "id": "systems", "order": 1, "num": "I", "name": "The Hall of Systems", "nameAr": "قاعة الأنظمة" },
  { "id": "web", "order": 2, "num": "II", "name": "The Hall of the Web", "nameAr": "قاعة الويب" },
  { "id": "workshop", "order": 3, "num": "III", "name": "The Workshop", "nameAr": "الورشة" }
]
```

- [ ] **Step 2: Write `content/works.json`**

One object per work in the spec §7 shape, in this order. Copy `title`, `client`, `medium` (= tags) and `description` verbatim from the `projects` arrays in the current `lib/data.js`; `summary` = the first sentence of `description`; `year: null`, `titleAr: ""`, `role: ""`, `images: []` unless stated.

| hall | slug | source / notes | frame | links |
|---|---|---|---|---|
| systems | `moc` | data.js MOC | large | — |
| systems | `plementus` | data.js Plementus | normal | — |
| systems | `nob` | data.js NOB | normal | — |
| systems | `joviality` | data.js Joviality | normal | — |
| systems | `egyptwood` | data.js Egyptwood | normal | live |
| systems | `marseilia` | data.js Marseilia | normal | — |
| systems | `mrc` | data.js MRC | normal | — |
| web | `etatwir` | data.js Etatwir | large | live |
| web | `oddny` | data.js Oddny | normal | live |
| web | `united-elevators` | data.js United Elevators | normal | live |
| web | `indoqat` | data.js Indoqat | normal | live |
| web | `sarmad` | data.js Sarmad | normal | live |
| workshop | `taif` | data.js TAIF | large | live, source |
| workshop | `washij` | title "WASHIJ", titleAr "وَشيج", client "Arabic-first digital art museum", medium ["Web","Android"], summary/description from its README's first paragraph | large | live `https://washij.vercel.app`, source `https://github.com/0omarahmed73/WASHIJ` |
| workshop | `rafiq` | title "Rafiq", titleAr "رفيق", client "Arabic self-care app", medium ["React","TypeScript","PWA","Capacitor"], summary "A calm, private Arabic app for self-care; everything stays on the device." | normal | live `https://rafiq-iota-neon.vercel.app`, source `https://github.com/0omarahmed73/rafiq`, apk from README |
| workshop | `millennium-snake` | title "Millennium Snake", client "Game", medium ["React 19","TypeScript","Vite","Capacitor"], summary "Classic Snake, reborn in an Egyptian temple." | normal | live `https://millennium-snake.vercel.app`, source `https://github.com/0omarahmed73/Millennium_Snake` |
| workshop | `uns` | data.js UNS (titleAr "أُنس") | normal | source |
| workshop | `mashhad` | title "Mashhad", client "", medium ["TypeScript"], summary "" (awaiting Omar) | normal | source `https://github.com/0omarahmed73/Mashhad` |

- [ ] **Step 3: Write the failing tests in `tests/works-core.test.mjs`**

```js
import test from 'node:test'; import assert from 'node:assert/strict';
import { validateWorks, groupByHall, neighbours, plaqueFields, frameImage } from '../lib/works-core.mjs';
const halls = [{ id: 'a', order: 2, num: 'II', name: 'A', nameAr: '' }, { id: 'b', order: 1, num: 'I', name: 'B', nameAr: '' }];
const w = (o) => ({ slug: 'x', hall: 'a', title: 'X', titleAr: '', year: null, client: 'C', medium: ['M'], role: '', summary: 'S', description: 'D', links: {}, frame: 'normal', images: [], ...o });
test('valid works give no errors', () => assert.deepEqual(validateWorks([w()], halls, () => true), []));
test('duplicate slug, unknown hall, bad slug, missing image are reported', () => {
  const errs = validateWorks([w(), w(), w({ slug: 'Bad Slug', hall: 'zzz', images: ['/works/x/cover.webp'] })], halls, () => false);
  for (const s of ['duplicate slug "x"', 'unknown hall "zzz"', 'invalid slug "Bad Slug"', 'missing image /works/x/cover.webp']) assert.ok(errs.some(e => e.includes(s)), s);
});
test('missing title is reported', () => assert.ok(validateWorks([w({ title: '' })], halls, () => true).some(e => e.includes('title'))));
test('groupByHall orders halls by order and keeps file order', () => {
  const g = groupByHall([w({ slug: 'p' }), w({ slug: 'q', hall: 'b' }), w({ slug: 'r' })], halls);
  assert.deepEqual(g.map(x => x.hall.id), ['b', 'a']); assert.deepEqual(g[1].works.map(x => x.slug), ['p', 'r']);
});
test('neighbours stay within a hall', () => {
  const ws = [w({ slug: 'p' }), w({ slug: 'q', hall: 'b' }), w({ slug: 'r' })];
  assert.equal(neighbours(ws, 'p').prev, null); assert.equal(neighbours(ws, 'p').next.slug, 'r'); assert.equal(neighbours(ws, 'q').next, null);
});
test('plaqueFields hides empty optional fields', () => {
  assert.deepEqual(plaqueFields(w()).map(f => f.label), ['Client', 'Medium']);
  assert.deepEqual(plaqueFields(w({ year: 2025, role: 'Lead' })).map(f => f.label), ['Client', 'Year', 'Medium', 'Role']);
  assert.equal(plaqueFields(w()).find(f => f.label === 'Medium').value, 'M');
});
test('frameImage returns null without images and an 800 variant with', () => {
  assert.equal(frameImage(w()), null);
  assert.deepEqual(frameImage(w({ images: ['/works/x/cover.webp'] })), { src: '/works/x/cover.webp', src800: '/works/x/cover-800.webp' });
});
```

`tests/content.test.mjs`: imports both JSON files with `with { type: 'json' }`, asserts `validateWorks(works, halls, p => existsSync('public' + p))` is `[]`, there are 18 works, and hall counts are systems 7, web 5, workshop 6.

- [ ] **Step 4: Run** `npm test` — Expected: FAIL (`Cannot find module '../lib/works-core.mjs'`).
- [ ] **Step 5: Implement `lib/works-core.mjs`** with the signatures above. Slug rule: `/^[a-z0-9]+(-[a-z0-9]+)*$/`. Required non-empty fields: `slug`, `hall`, `title`, `medium` (non-empty array). `medium` values join with `" · "` in `plaqueFields`. Error strings must contain the substrings the test checks.
- [ ] **Step 6: Implement `lib/works.mjs`**: import the JSON with import attributes, call `validateWorks` with `fs.existsSync(path.join(process.cwd(), 'public', p))` and throw `new Error('Invalid content:\n' + errors.join('\n'))` if any; export the getters.
- [ ] **Step 7: Run** `npm test` — Expected: all PASS.
- [ ] **Step 8: Commit** `git add content lib/works-core.mjs lib/works.mjs tests package.json && git commit -m "feat: structured works and halls content with validation"`

---

### Task 2: Corridor geometry, position storage and atmosphere gate

**Files:**
- Create: `lib/corridor.mjs`, `tests/corridor.test.mjs`

**Interfaces:**
- Consumes: the `{ hall, works }[]` groups from Task 1.
- Produces:
  - `corridorLayout(groups, { frameW: number, largeW: number, gap: number, hallGap: number }) => { items: { slug, hallId, x, width }[], halls: { id, x }[], length: number }` — x increases left to right. Rule: each hall starts `hallGap` after the previous hall's last item ends (the first hall starts at `hallGap`), and that start is `halls[i].x`; items within a hall are separated by `gap`; width is `largeW` when `frame === 'large'`, else `frameW`; `length` = end of the last item.
  - `hallAtProgress(layout, progress: number, viewportW: number) => string` — hall id whose span contains the viewport centre.
  - `POSITION_KEY = 'gallery:progress'`; `savePosition(storage, progress: number) => void`; `readPosition(storage) => number | null` (parses float; returns `null` for missing/NaN; clamps to `[0, 1]`; never throws, including when `storage.getItem` throws).
  - `shouldUseAtmosphere({ reducedMotion: boolean, viewportW: number, webgl: boolean, saveData: boolean }) => boolean` — true only if all of: not reduced motion, `viewportW >= 768`, webgl, not saveData.

- [ ] **Step 1: Write failing tests** covering: two halls of [normal, large] and [normal] with `frameW 360, largeW 520, gap 72, hallGap 400` produce item x values `[400, 832, 1752]` and `length = 2112`; `hallAtProgress` returns the first hall at 0 and the last at 1 for `viewportW 1440`; `readPosition` returns `null` for missing, `'abc'` and a throwing storage, `1` for `'7'`, `0` for `'-2'`, `0.4` for `'0.4'`; `shouldUseAtmosphere` is false for each single failing condition and true when all pass.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement `lib/corridor.mjs`** to the signatures above.
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: corridor layout, saved position and atmosphere gate"`

---

### Task 3: Foundation — brand, fonts, chrome, Atlas removal

**Files:**
- Delete: `components/atlas/`, `components/Network.js`, `components/Splash.js`, `app/atlas.css`, `app/pantheon.css`, `app/splash.css`, `public/atlas/`, `app/icon.svg`, `lib/data.js` (after Task 1 owns the content; move `skills` and timeline into `content/portfolio.json` as `skills` and `timeline`)
- Create: `public/brand/eye-ivory.svg`, `public/brand/eye-espresso.svg`, `public/brand/compact-ivory.svg` (from `../logo/final/svg/`), `app/icon.svg` (= `logo/final/favicon/favicon.svg`, the compact mark), `app/favicon.ico`, `app/apple-icon.png`, `components/site/TopBar.js`, `components/site/SmoothScroll.js`, `components/site/SiteFooter.js`
- Modify: `app/globals.css` (rewrite), `app/layout.js`, `components/site/CommandPalette.js` (moved out of `app/page.js`), `tailwind.config.js` (colors → the tokens; fonts → `var(--f-sans)`, `var(--f-mono)`)

**Interfaces:**
- Produces: CSS custom properties from Global Constraints on `:root`; `--f-sans` (Alexandria) and `--f-mono` (JetBrains Mono); `<SmoothScroll>` client wrapper that creates one Lenis instance, drives `ScrollTrigger.update` from it, and skips smoothing under reduced motion; `<TopBar/>` (mark → `/`, "Gallery" → `/gallery`, "CV" → `portfolio.cvUrl`, ⌘K button); `<SiteFooter/>` (spec §4.4 content).
- `CommandPalette` commands: Home `/`, Gallery `/gallery`, About `/#about`, every work by title → `/gallery/<slug>`, Download CV.

- [ ] **Step 1:** Read `node_modules/next/dist/docs/` guides for layouts, `next/font`, metadata and app icons (run `npm install` first if `node_modules` is missing).
- [ ] **Step 2:** Make the deletions and moves above; `app/page.js` temporarily renders only `<main id="main"></main>`.
- [ ] **Step 3:** Rewrite `app/globals.css`: tokens, `html{background:var(--espresso);color-scheme:dark}`, body in `--f-sans` and papyrus, `a:focus-visible,button:focus-visible{outline:2px solid var(--gold-ochre);outline-offset:4px}`, a skip link class, and `@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}`.
- [ ] **Step 4:** Update `app/layout.js`: fonts, `metadata` (`title: 'Omar A. Saeed — Odoo & Full Stack Developer'`, description from `portfolio.profile.sub`), `<html lang="en">`, skip link to `#main`, `<TopBar/>`, `<SmoothScroll>{children}</SmoothScroll>`, `<CommandPalette/>`.
- [ ] **Step 5: Verify** `npm run build` succeeds and `grep -rn "atlas\|Atlas\|Anubis\|Orrery\|Network" app components lib` prints nothing.
- [ ] **Step 6: Verify** in headless Chrome at 1440 and 390 px: espresso background, cream mark in the top bar, no console errors (`google-chrome --headless=new --screenshot` against `npm run start`).
- [ ] **Step 7: Commit** `git commit -m "feat: espresso brand foundation; remove Atlas"`

---

### Task 4: Homepage scroll story hero

**Files:**
- Create: `lib/story.mjs`, `tests/story.test.mjs`, `components/home/StoryHero.js`
- Modify: `app/page.js`

**Interfaces:**
- Produces: `BEATS: { id: string, caption: string, show: string[] }[]` (four beats in spec order, captions verbatim from spec §4.1; `show` lists which mark parts are visible: `o`, `ain`, `ain-inside`, `lids`, `brow`, `drop`, `kohl`) and `<StoryHero/>` client component.

- [ ] **Step 1: Write failing test** `tests/story.test.mjs`: `BEATS.length === 4`; captions equal the four spec strings exactly; beat 1 shows only `o`, beat 2 only `ain`, beat 3 `o` + `ain-inside`, beat 4 every part; each beat's `show` is a superset of the previous beat's except that `ain` is replaced by `ain-inside` from beat 3.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL.
- [ ] **Step 3: Author `lib/story.mjs`** with the beats above. The drawings come from the brand-kit geometry (`logo/final/svg/eye-ivory.svg`): each part is its own `<path>`/`<circle>` with an `id`, so beats only toggle and stroke-reveal parts.
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Implement `<StoryHero/>`:** opening state = the full mark with the kohl line drawing once to its node, name EN + AR, role line, scroll cue. A ScrollTrigger pin of `300vh` (desktop) / `250vh` (`max-width: 767px`) with `scrub: true` reveals each beat’s parts with `stroke-dashoffset` and moves the ع into the O with a transform and swaps captions in an `aria-live="polite"` region. Reduced motion: no pin; render the four beats as a static row of small drawings with captions, then the mark.
- [ ] **Step 6: Verify** with headless Chrome screenshots at scroll 0, 25 %, 50 %, 75 % and 100 % of the pin (via `window.scrollTo` in a `--virtual-time-budget` run) at 1440 and 390 px; and one run with `--force-prefers-reduced-motion` showing the static row.
- [ ] **Step 7: Commit** `git commit -m "feat: two-alphabets scroll story hero"`

---

### Task 5: Kohl line, About me and footer

**Files:**
- Create: `components/home/KohlLine.js`, `components/home/About.js`
- Modify: `app/page.js`, `content/portfolio.json` (add `about: { heading, paragraphs[] , photo }`)

**Interfaces:**
- Consumes: `portfolio.skills`, `portfolio.timeline` (Task 3), `<SiteFooter/>` (Task 3).
- Produces: `<KohlLine/>` (an absolutely positioned SVG path from the hero's kohl-line node to the footer link; `stroke-dashoffset` scrubbed by page scroll; copper node at its head; static fully drawn under reduced motion).

- [ ] **Step 1:** Add `about` to `content/portfolio.json` with the heading "I build the systems businesses run on." and the two paragraphs from the approved prototype; `photo: ""` (hidden until supplied).
- [ ] **Step 2:** Implement `<About/>` per spec §4.3 (photo only when `photo` is set; skills as four inline groups; four timeline lines) and `<KohlLine/>`; assemble `app/page.js` = `StoryHero`, `KohlLine`, `About` (`id="about"`), `SiteFooter`.
- [ ] **Step 3: Verify** `npm run build` and screenshots at 1440 / 900 / 390 px: no horizontal overflow (`document.documentElement.scrollWidth === innerWidth`), footer "Enter the gallery" links to `/gallery`.
- [ ] **Step 4: Verify** the JS budget: `next build` output shows `/` first-load JS under 200 KB gzipped.
- [ ] **Step 5: Commit** `git commit -m "feat: about section, kohl line and footer"`

---

### Task 6: Gallery DOM corridor

**Files:**
- Create: `app/gallery/page.js`, `components/gallery/Corridor.js`, `Frame.js`, `Plaque.js`, `HallSign.js`, `FloorPlan.js`

**Interfaces:**
- Consumes: `getGroups()` (Task 1), `frameImage`, `plaqueFields` (Task 1), `corridorLayout`, `hallAtProgress`, `savePosition`, `readPosition` (Task 2).
- Produces: `<Corridor groups={...}/>` exposing its progress to children through a `progressRef` and an `onProgress(progress)` prop (used by Task 9).

- [ ] **Step 1:** Read the Next.js 16 guide for pages and `metadata` in `node_modules/next/dist/docs/`.
- [ ] **Step 2:** `app/gallery/page.js` (server): `metadata.title = 'The Collected Works — Omar A. Saeed'`; renders the entrance (title "The Collected Works · الأعمال", three hall links), `<Corridor/>`, and `<WorkList/>` (Task 7).
- [ ] **Step 3:** `<Corridor/>`: pinned section; vertical scroll maps to `translateX(-progress * (layout.length - viewportW))` of the track via ScrollTrigger; perspective floor and ceiling as CSS-transformed elements in `--espresso-deep`/`--coffee`; `<HallSign/>` at each `layout.halls[i].x`; frames at `items[i].x`. On mount, `readPosition(sessionStorage)` and scroll to it if not null.
- [ ] **Step 4:** `<Frame/>`: an `<a href="/gallery/<slug>">` in `--frame` wood with a papyrus mat; `<img>` from `frameImage` with `srcSet` (800w/1600w), fixed aspect ratio 16 / 10, `loading="lazy"`, `alt` = `"<title> — <summary>"`; when `frameImage` is null, a papyrus placeholder showing the title. On click: `savePosition(sessionStorage, progress)`, a 350 ms scale-toward-centre + hall dim, then `router.push`. Reduced motion: navigate immediately.
- [ ] **Step 5:** `<Plaque/>`: papyrus card with title, `titleAr` (only if set, `lang="ar" dir="rtl"`), then `plaqueFields` rows, then `summary`.
- [ ] **Step 6:** `<FloorPlan/>`: fixed bottom bar with one button per hall (`aria-current` on `hallAtProgress`); click scrolls to that hall's start.
- [ ] **Step 7:** Keyboard: frames are in DOM order by hall; `ArrowRight`/`ArrowLeft` while a frame has focus moves focus to the next/previous frame and scrolls it into view.
- [ ] **Step 8: Verify** screenshots at the entrance and inside each hall (1440 px), a frame with and without an image, keyboard focus ring visible on a frame.
- [ ] **Step 9: Commit** `git commit -m "feat: gallery corridor with halls, frames and plaques"`

---

### Task 7: Mobile corridor and plain work list

**Files:**
- Create: `components/gallery/WorkList.js`
- Modify: `components/gallery/Corridor.js`

- [ ] **Step 1:** Below 768 px: single wall, one frame centred at a time (`frameW = viewportW - 48`), reduced perspective; same scroll mapping.
- [ ] **Step 2:** `<WorkList groups/>` ("All works, in plain sight"): grouped by hall, each entry title, year (if set), `medium`, link to the work page; the skip link on `/gallery` targets it.
- [ ] **Step 3: Verify** at 390 px: no horizontal page overflow, each frame fully visible when centred, list reachable by the skip link.
- [ ] **Step 4: Commit** `git commit -m "feat: mobile corridor and accessible work list"`

---

### Task 8: Work pages

**Files:**
- Create: `app/gallery/[slug]/page.js`, `components/work/Screenshots.js`, `app/not-found.js`

**Interfaces:**
- Consumes: `allSlugs`, `getWork`, `getNeighbours`, `getHalls`, `plaqueFields` (Task 1).

- [ ] **Step 1:** Read the Next.js 16 guides for dynamic routes, `generateStaticParams`, `dynamicParams`, `generateMetadata` and `notFound`.
- [ ] **Step 2:** Implement the page per spec §6: `generateStaticParams` from `allSlugs()`; `dynamicParams = false`; `generateMetadata` with title, `summary` and the cover as Open Graph image; header "← Back to the gallery" linking to `/gallery` (the corridor restores its saved position); hall label; `<Screenshots/>` (cover first, click opens a full-size view with Escape to close); description; plaque; link buttons only for present links (`live` "Visit live site ↗", `source` "Source code ↗", `apk` "Download APK ↗"); prev/next within the hall from `getNeighbours`.
- [ ] **Step 3:** `app/not-found.js`: espresso page, cream mark, "This room is empty." and links to `/` and `/gallery`.
- [ ] **Step 4: Verify** `npm run build` lists 18 `/gallery/[slug]` pages; `npm run start` then `curl -s -o /dev/null -w "%{http_code}" localhost:3000/gallery/not-a-work` prints `404`; `/gallery/sarmad` returns 200 and contains "Visit live site".
- [ ] **Step 5: Verify** Back restore: headless run scrolls `/gallery` to a hall III frame, clicks it, goes back, and the floor plan's `aria-current` is still hall III.
- [ ] **Step 6: Commit** `git commit -m "feat: static work pages and branded 404"`

---

### Task 9: WebGL atmosphere layer

**Files:**
- Create: `components/gallery/Atmosphere.js`
- Modify: `components/gallery/Corridor.js`

**Interfaces:**
- Consumes: `shouldUseAtmosphere` (Task 2); `onProgress` and `layout.items` from `<Corridor/>` (Task 6).

- [ ] **Step 1:** In `<Corridor/>`, after first paint (`requestIdleCallback`, fallback `setTimeout(…, 1500)`), evaluate `shouldUseAtmosphere` with `matchMedia('(prefers-reduced-motion: reduce)')`, `innerWidth`, a WebGL context probe and `navigator.connection?.saveData`; only then `import('./Atmosphere')`.
- [ ] **Step 2:** `<Atmosphere/>`: a fixed canvas behind the track (`pointer-events:none`, `aria-hidden`), Three.js scene with a dark reflective floor plane and one warm spotlight cone per frame at its `x`; camera x follows progress. Pause rendering when the section is off-screen; dispose renderer, geometries and textures on unmount. If the first 30 frames average over 33 ms, unmount it and keep the CSS lighting.
- [ ] **Step 3: Verify** `next build` shows `three` only in the `/gallery` chunk graph and not in `/`; the gallery works with WebGL disabled (`google-chrome --disable-gpu --disable-webgl` run: frames visible and clickable, no console errors).
- [ ] **Step 4: Commit** `git commit -m "feat: optional Three.js atmosphere for the gallery"`

---

### Task 10: Screenshots and content fill-in

**Files:**
- Create: `scripts/capture-shots.mjs`, `public/works/<slug>/*`
- Modify: `content/works.json` (`images`), `package.json` (`"shots": "node scripts/capture-shots.mjs"`)

- [ ] **Step 1:** `scripts/capture-shots.mjs <slug> <url>`: runs `google-chrome --headless=new --window-size=1600,1000 --virtual-time-budget=20000 --screenshot`, then `convert` to `public/works/<slug>/cover.webp` (1600w) and `cover-800.webp`. Sites that only show a loader in headless mode (Etatwir, WASHIJ) are captured manually in a real browser and converted with the same `convert` settings.
- [ ] **Step 2:** Capture etatwir, oddny, united-elevators, indoqat, sarmad, egyptwood, taif, washij, rafiq, millennium-snake; add their `images`.
- [ ] **Step 3:** Add Omar's supplied screenshots and facts (spec §9) as they arrive: years, Mashhad line, private-system screenshots, optional Arabic titles and roles, photo, hero caption confirmation.
- [ ] **Step 4: Verify** `npm test` (content test checks every image path exists) and `npm run build`.
- [ ] **Step 5: Commit** `git commit -m "content: project screenshots"`

---

### Task 11: Final verification

- [ ] **Step 1:** `npm test` and `npm run build` pass.
- [ ] **Step 2:** Headless screenshots of every view in spec §10 at 1440, 900 and 390 px; check each by eye for overflow, clipping and contrast.
- [ ] **Step 3:** Lighthouse (`npx lighthouse` is not installed — use Chrome DevTools' Lighthouse manually, or skip and record it as not run) on `/` and `/gallery` in mobile mode: performance ≥ 85, accessibility ≥ 95.
- [ ] **Step 4:** Reduced-motion run of `/` and `/gallery` (`--force-prefers-reduced-motion`): static story, no pin, corridor usable.
- [ ] **Step 5:** Ask Omar to test real phone scroll on `/` and `/gallery`.
- [ ] **Step 6: Commit** any fixes; do not push.
