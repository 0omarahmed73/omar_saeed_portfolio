# Portfolio redesign: Eye mark brand + museum gallery

> **Revision (2026-11-03):** the Ouroboros snake mark was replaced by the **eye mark** (an almond eye with a brow and a Horus-style drop; the iris is the letter O with ع inside; the kohl line ends in a copper node). The link between O and ع is visual only: the site makes no claim about the letters' historical origin. File names keep "ouroboros" for history.

**Date:** 2026-11-03
**Owner:** Omar A. Saeed
**Status:** Design approved in conversation; awaiting spec review

## 1. Goal

Rebuild the portfolio around the new personal brand (the eye mark: O as the iris, ع inside it) and show Omar's work as a walk-through museum.

In the first five seconds a visitor should feel: **this person is creative, this person is serious, this is different.**

### Success criteria

- The homepage tells the story of the mark through scroll and ends with a clear path into the gallery, the CV and contact.
- The gallery shows all 18 works, grouped in three halls, each with a real screenshot and a plaque, and each opening its own shareable page.
- Every work is reachable without the animation (keyboard, screen reader, reduced motion, slow phone).
- Adding a new work later means adding one data entry and its screenshots, with no layout code changes.

### Non-goals

- A full Arabic / RTL version. The site is English with Arabic brand accents only.
- A free-roam 3D game (WASD walking). The corridor is a guided scroll path.
- New CMS or backend. Content stays in the repo.
- Framework upgrades or new runtime dependencies beyond what is listed in section 8.

## 2. Brand system

The whole site is one warm espresso-brown world (chosen by Omar over a light homepage).

| Token | Value | Use |
|---|---|---|
| `--espresso` | `#2A1E15` | Ground of every page |
| `--espresso-deep` | `#1F160F` | Footer, featured panels, gallery shadows and floor |
| `--coffee` | `#3A2A1E` | Cards, story panels, floor highlights |
| `--frame` | `#22180F` | Picture-frame wood in the gallery |
| `--papyrus` | `#EFE6D2` | Body text, the mark (cream version), museum plaques and hall signs |
| `--sand` | `#D4C5AC` | Secondary text on brown |
| `--gold-ochre` | `#E0A86A` | One accent per view: links on hover, labels |
| `--copper` | `#C98652` | The mark's node, the kohl-line node, thin rules in lockups |
| `--ochre` | `#B5452C` | Accent on papyrus only (plaque and sign numbers); too dark for text on brown |
| `--stone` | `#4A443C` | Secondary text on papyrus plaques |

- **Type:** Alexandria (Arabic + Latin; 300 / 400 / 600) and JetBrains Mono (code accents), both self-hosted through `next/font/google`.
- **Logo:** the eye-mark SVGs from the brand kit (`logo/final/svg/`: `eye-ivory.svg` on espresso, `eye-espresso.svg` on ivory, `compact-*.svg` = O + ع only for 48 px and below), copied into `public/brand/`. The favicon set (compact mark) replaces `app/icon.svg`.
- **Voice:** calm and exact. One code line is used as a signature: `while (true) { learn(); build(); ship(); }`.

## 3. Information architecture

| Route | Purpose | Theme |
|---|---|---|
| `/` | Hero story, About me, slim footer | Espresso |
| `/gallery` | Museum corridor with three halls | Espresso, spotlit |
| `/gallery/[slug]` | One work: screenshots, full plaque, links | Espresso |

Global: a small top bar with the mark (links to `/`), **Gallery**, **CV**, and the ⌘K command palette (kept, its commands updated to the new routes and to every work by name).

## 4. Homepage `/`

### 4.1 Hero: the eye and the two-letters story

- **On load:** the eye mark large in the center (ivory on espresso); the kohl line draws itself once from the eye's corner to its copper node. Name beneath: "Omar A. Saeed · عمر أ. سعيد", role line "Odoo · Full Stack Web Developer". A scroll cue.
- **On scroll** (pinned, about 300vh desktop / 250vh mobile, driven by GSAP ScrollTrigger with `scrub`), four beats, each with a one-line caption. The link between the letters is shown, never claimed as history:
  1. A single **O** drawn as a ring.
  2. A single **ع** drawn in the same stroke.
  3. The ع settles **inside** the O: the compact mark.
  4. The eye (lids, brow, drop) draws **around** them, and the kohl line extends past the copper node into a single line that continues down the page.
- Captions (draft, to confirm): "O — for Omar." / "ع — for عمر." / "Two alphabets, one mark." / "An eye for systems, and for detail."
- **Drawing:** SVG strokes revealed with `stroke-dashoffset` and the ع/O moved with transforms; no path morphing is needed, so no morph plugin.
- **Reduced motion:** no pin. The four beats render as a static row of four small drawings with their captions, followed by the full mark.

### 4.2 The kohl line

After the hero, the kohl line becomes a thin papyrus line (with the copper node as its leading point) that runs down the left side of the page and is drawn as you scroll (`stroke-dashoffset` scrub). It ends at the footer's "Enter the gallery" link.

### 4.3 About me

- Photo (supplied by Omar), short story: who he is, why ancient worlds and code, where he works (Plementus) and what he builds.
- Compact skills and experience as a few lines, reusing the existing `skills` and timeline data:
  - Skills grouped Odoo / Frontend / Backend / Tools as inline lists.
  - Experience: four lines (Plementus, FTCO certification, Route Node.js diploma, Benha University B.Sc.).

### 4.4 Slim footer

**Enter the gallery →** (primary), Download CV, email, WhatsApp, LinkedIn, GitHub, © year, "Cairo / Egypt", the code signature line.

## 5. Gallery `/gallery`

### 5.1 The corridor (approach C: 2.5D + light Three.js)

- **DOM layer (the real content):** a pinned section; vertical scroll is mapped to horizontal travel along a CSS 3D corridor (`perspective` on the viewport, left/right walls, floor and ceiling planes as transformed elements). Frames are real `<a>` elements on the walls. Lenis provides smoothing; ScrollTrigger maps progress to `translateX` of the corridor track.
- **WebGL layer (atmosphere only):** a Three.js canvas behind the DOM, lazy-loaded after first paint, rendering a dark reflective floor and warm spotlight cones aligned to frame positions. It reads frame positions from the same progress value. It renders nothing interactive and can be removed without losing content.
- **Fallback:** if WebGL is unavailable, slow (first frames over budget) or reduced motion is on, the WebGL layer is skipped and the DOM corridor uses CSS gradients for floor and light.
- **Entrance:** a short hall with the gallery title "The Collected Works · الأعمال" and the three hall names as a floor plan; clicking a hall jumps there.
- **Hall signs:** at the start of each hall, a sign hangs from the ceiling: "I · The Hall of Systems · قاعة الأنظمة", "II · The Hall of the Web · قاعة الويب", "III · The Workshop · الورشة".
- **Progress:** a thin floor-plan bar at the bottom shows the three halls and your position; clicking it scrolls there.

### 5.2 Halls and works

| Hall | Works |
|---|---|
| I · Systems · الأنظمة | MOC Internal Management System, Plementus Website & Team Dashboard, NOB Employee Dashboard, Joviality, Egyptwood, Marseilia, MRC |
| II · Web · الويب | Etatwir E-learning Platform, Oddny, United Elevators, Indoqat, Sarmad |
| III · Workshop · الورشة | TAIF, WASHIJ, Rafiq, Millennium Snake, UNS, Mashhad |

### 5.3 Frame and plaque

- **Frame:** a dark wood (`--frame`) museum frame with a papyrus mat, holding the project's cover screenshot (WebP, lazy-loaded, fixed aspect ratio per frame to avoid layout shift). Larger works (MOC, Etatwir, TAIF, WASHIJ) hang in larger frames.
- **Plaque** (beside the frame): English title, Arabic title, year, client, "Medium:" tech stack, one-line description. Real text, readable at a glance.

### 5.4 Stepping closer

- Clicking a frame stores the current corridor progress in `sessionStorage`, runs a short camera move (scale the frame toward the viewport center, dim the hall), then navigates to `/gallery/[slug]`.
- **Back** (browser or on-page) restores the stored progress so the visitor is where they left.
- Keyboard: frames are in tab order in hall sequence; `Enter` opens the work. Left/right arrow keys move frame to frame.

### 5.5 Mobile

- Same corridor, simplified: one wall, frames centered one at a time, less perspective, WebGL off by default below 768px.
- Below the corridor (and on all sizes, for accessibility): **"All works, in plain sight"**, a plain list grouped by hall with title, year, stack and a link to each work page.

## 6. Work page `/gallery/[slug]`

- Statically generated for every work (`generateStaticParams`), with its own `<title>`, description and Open Graph image (the cover screenshot).
- Layout: large screenshot gallery (cover first, then the rest; click to enlarge), the full plaque (titles, year, client, hall, medium, role), the description, and links (live site, source, APK where present).
- Navigation: previous / next work within the hall, and "Back to the gallery" (restores corridor position).

## 7. Content model

All works move from the positional arrays in `lib/data.js` into one file, `content/works.json`, with this shape per work:

```json
{
  "slug": "etatwir",
  "hall": "web",
  "title": "Etatwir E-learning Platform",
  "titleAr": "",
  "year": 2025,
  "client": "Odoo / E-learning",
  "medium": ["Odoo Website", "Dashboards", "Multi-role"],
  "role": "",
  "summary": "One line for the plaque.",
  "description": "Longer text for the work page.",
  "links": { "live": "https://www.etatwir.com/", "source": "", "apk": "" },
  "frame": "large",
  "images": ["/works/etatwir/cover.webp", "/works/etatwir/02.webp"]
}
```

- Halls are defined once (`content/halls.json`: id, order, English and Arabic names).
- `content/portfolio.json` keeps profile, contact and CV URL; `stats` are dropped (the homepage no longer shows them).
- Screenshots live in `public/works/<slug>/`, exported as WebP at 1600px wide plus a 800px variant.
- Existing descriptions are kept as written; nothing is invented. Empty fields (`role`, `titleAr`, `year` where unknown) are hidden, never filled with placeholders.

## 8. Technical notes

- **Stack:** stays on Next.js 16 (App Router), React 18, GSAP + ScrollTrigger, Lenis, Three.js, Tailwind. Per `AGENTS.md`, read the Next.js 16 docs in `node_modules/next/dist/docs/` before writing routing or metadata code.
- **No new runtime dependencies.** Screenshot capture during development uses headless Chrome already on the machine (a dev-only script, not shipped).
- **Removed:** `components/atlas/*`, `components/Network.js`, `components/Splash.js`, `app/atlas.css`, `app/pantheon.css`, `app/splash.css`, `public/atlas/*` (including `atlas.glb`), the Atlas/Anubis CC BY credit, and the Cormorant / Instrument Sans / Bricolage / Inter fonts. `prototypes/pantheon/` is kept as history but excluded from the build (it already is).
- **Client vs server:** pages are server components; the hero, kohl line, corridor and WebGL layer are client components loaded with `dynamic()` where they are heavy (Three.js only on `/gallery`).
- **Performance budget:** homepage under 200 KB JS gzipped excluding fonts; gallery initial load without Three.js, Three.js chunk loaded after first paint; Lighthouse performance ≥ 85 on mobile for `/` and `/gallery`.
- **Accessibility:** WCAG 2.2 AA contrast (papyrus and sand text on espresso; red ochre only on papyrus, never as text on brown), visible focus, skip link to "All works", `prefers-reduced-motion` honored everywhere, all images with alt text from the work title and a short description.

## 9. Content still needed from Omar

1. **Year** for each of the 18 works.
2. **One line about Mashhad** (what it is, links if public).
3. **Screenshots of private client systems:** MOC, Plementus dashboard, NOB, Joviality, Marseilia, MRC, Egyptwood (backend). Public sites (Etatwir, Oddny, United Elevators, Indoqat, Sarmad, TAIF, WASHIJ, Rafiq, Millennium Snake) will be captured from their live URLs; UNS from the repo/APK.
4. **Arabic titles** for works that should have one (optional; hidden if empty).
5. **Role** per work (optional; hidden if empty).
6. **Photo** for About me, and the About me text (a draft will be proposed for him to edit).
7. Confirmation of the hero captions in 4.1.

Until screenshots arrive, frames show a papyrus placeholder with the work's title, so the corridor can be built and tested.

## 10. Testing

- **Unit:** data loader validates `works.json` (required fields, hall ids exist, slugs unique, image paths exist).
- **Build:** `next build` succeeds; every work page is generated.
- **Browser checks** (headless Chrome screenshots): homepage at hero start, each story beat, About and footer; gallery entrance, each hall, a frame hover, a work page; at 1440px, 900px and 390px widths.
- **Behavior:** corridor position restore after Back; keyboard navigation through frames; reduced-motion mode renders static story and plain corridor; WebGL failure leaves the DOM corridor intact.
- **Manual (Omar):** real phone scroll feel on `/` and `/gallery`.

## 11. Delivery phases

1. **Foundation:** brand tokens, fonts, logo/favicons, layout and top bar; remove Atlas code and assets; `works.json` + `halls.json` + loader.
2. **Homepage:** hero story, kohl line, About me, footer.
3. **Gallery DOM corridor:** halls, frames, plaques, entrance, floor plan, mobile and plain list.
4. **Work pages:** static generation, screenshots, navigation, position restore.
5. **WebGL atmosphere layer** with fallbacks.
6. **Screenshots and content fill-in,** then polish, accessibility and performance passes.
