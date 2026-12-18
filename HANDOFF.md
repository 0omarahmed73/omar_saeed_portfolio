# HANDOFF

## Goal

Omar A. Saeed's portfolio (Next.js 16.3, React 18, GSAP + Lenis, three.js). Current work: a simpler, smoother site with AI-looking decoration stripped, and projects shown as an HTML grid brought to life by a three.js layer, plus an optional 3D museum view.

- Design: `docs/superpowers/specs/2026-12-18-night-sky-showcase-design.md` (approved by Omar: grid "B" by default, museum "A" optional)
- Plan: `docs/superpowers/plans/2026-12-18-night-sky-showcase.md`

## Status (2026-12-18)

Done, checked in the browser (1920×1080, 1024×768, 516 wide, 375×812), `npm test` (25 pass) and `npm run build` (all routes static):

- **Clean-up:** splash plays once per browser session (~1.4 s; inline script in `app/layout.js` + `lib/splash.js`); pinned logo story, star cursor, code line, eyebrows, numbering, link arrows and em dashes removed; top bar reads Projects / About / CV / ⌘K.
- **Home:** short hero (mark builds itself in CSS) → "Selected projects" (6 works with `"featured": true` in `content/works.json`) → About → footer.
- **Projects `/gallery`:** `components/gallery/GalleryView.js`. The Grid / Museum switch sits in the title row (right of "Projects"; full width under it below 700px): one framed control with icons and a cream marker that slides to the chosen view (`?view=museum`, remembered in localStorage). Type filters (All / Systems / Web / Workshop / Odoo apps, `?hall=`) sit under the title, grid view only. Omar disliked the old placement (a second row of buttons under the filters).
- **Sky layer:** `components/showcase/WorkGrid.js` (real links) + `SkyLayer.js` + `sky-scene.js`: covers drawn as planes over their cards, bend with scroll speed, gold edge on hover, planes glide when filtering, click grows the plane then opens the page. Hover effect is **tilt** (Omar's pick): the card leans toward the pointer, the cover zooms a touch with a soft glare, the edge lights gold. The lens and swirl candidates and the `?fx=` switch were deleted. Loop sleeps when idle; falls back to the plain grid without WebGL, with reduced motion or on slow devices. three.js is not in first-load JS (checked in the build output).
- **Back to top:** `components/site/ToTop.js` (mounted in `app/layout.js`, styles `.to-top` in `app/globals.css`): floating square bottom-right, shows after the first screen, a gold ring fills with scroll progress, click scrolls up through Lenis. Hidden inside the museum (`html:has([data-museum])`) so it never covers the control bar.
- **Museum:** `components/museum/Museum.js` + `museum-scene.js` + `TouchPad.js` (loaded only when chosen). Top corners: × exits to the grid, the other icon (or F) toggles full screen (stage covers the page, page scroll held via `holdScroll` in `SmoothScroll.js`, browser full screen where the API exists, not on iPhone; leaving restores the scroll spot). Desktop: control bar with hall track, previous / next, Open, arrow keys. Touch (`pointer: coarse`): game-pad controller instead of the bar (stick walks; sideways turns the view via `scene.setYaw` and it stays turned, which Omar wants; double-tap the stick or Next hall to look down the hall; gold Open, Next hall) and a small info line between the icons. Reflective floor on desktop only. Back from a work page restores the spot. Spec addendum: section 10 of the design doc.
- **Work page:** frame removed, cover large, facts box, previous/next.
- **Content:** new Etatwir screenshots from the live site (cover + view-1..3, taken 2026-12-18 at 1440×900, instructors section skipped because it shows people). New CV at `public/cv.pdf` (from Omar's "Odoo Developer CV"), `cvUrl` is `/cv.pdf`; top bar opens it in a new tab, footer and ⌘K download it. Experience line renamed to "Odoo Frontend Technical Consultant Onboarding (FTCO)", as on the CV (`content/portfolio.json`).

PRs #5 (night sky showcase) and #6 (museum full screen and touch controller) are merged into `main`. The look-stick change (turn stays, double-tap to look ahead, no mouse-look on the touch layout) is on branch `claude/museum-look-stick`, open as a PR into `main`. `.claude/launch.json` (local preview config) is left untracked on purpose.

## Next steps

1. Omar tries the museum controller and full screen on a real phone (Android and iPhone); tune `WALK_SPEED`, `TURN_SPEED` and `MAX_YAW` in `Museum.js` (keep `MAX_YAW` in step with `museum-scene.js`) if needed.
2. Final unslop read of all visible copy; check `/gallery?view=museum` at 375×812 once more.
3. Omar reviews and merges the look-stick PR into `main`.

## Decisions and gotchas

- Planes are locked to their DOM cards (1 world unit = 1 CSS px, `lib/sky-math.mjs`) so click areas and focus outlines match; no pointer-driven camera sway, no column parallax (Omar asked for aligned rows).
- The sky canvas is `position: fixed; z-index: -1` on `body`; sections with backgrounds cover it on purpose. `html.has-sky` hides the CSS star dots while it runs.
- Links into work pages use `data-transition="none"` and call `leaveTo` themselves; the CV links use `target`/`download` so `RouteTransition` does not try to route to a PDF.
- Museum full screen: `release()` in `Museum.js` touches no React state so unmount can call it (always hand scroll back with `holdScroll(false)`). React nulls refs before effect cleanup, so the frame loop and the ResizeObserver callback guard against missing elements. On the touch layout the mouse-look is off entirely (a mouse in an emulator or on a touch laptop used to hold the view turned after the stick was let go); on desktop the view recentres when the mouse leaves the stage. The pad stops pointermove from reaching the stage.
- `InlineScript` must stay a client component (renders `text/plain` on the client to avoid React's script warning).
- The browser pane throttles rAF when hidden; show the pane before judging animation.
- Throwaway prototypes of the three directions: `prototypes/directions/index.html` (not committed). Serve the repo root: `python3 -m http.server 3200`, open `/prototypes/directions/#B`.
- `AGENTS.md` is rewritten by `next dev`; read `node_modules/next/dist/docs/` before Next-specific code.

## How to run / test

```bash
npm install
npm run dev          # .claude/launch.json uses port 3100
npm test             # node --test tests/*.test.mjs
npm run build
```

Etatwir screenshots were taken with the cached Playwright Chromium (`~/.cache/ms-playwright/chromium-1194`) and converted with Pillow to WebP (q82; 800×500 `cover-800`).

## Last updated

2026-12-18: the stick's turn now stays where you leave it (double-tap to look ahead), mouse-look off on the touch layout; open as a PR from `claude/museum-look-stick`.
