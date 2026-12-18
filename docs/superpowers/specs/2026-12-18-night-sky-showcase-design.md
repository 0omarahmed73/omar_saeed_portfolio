# Simpler site, night-sky project showcase and an optional 3D museum

**Date:** 2026-12-18
**Owner:** Omar A. Saeed
**Status:** Direction approved by Omar in conversation (B as the default, A as an optional view). Supersedes the corridor and homepage story parts of `2026-11-03-ouroboros-gallery-redesign-design.md`; the brand system (palette, type, code-eye mark) in that spec still holds.

## 1. Why

The site feels slow and fussy: a 3-second splash on every full load, three screens of scroll explaining the logo before anything else, a gallery where 31 works hide behind four halls and arrow buttons, and decoration that reads as AI-made. At 1024×768 the gallery's bottom bar covers the plaques and the hall sign is clipped. Visitors (clients, recruiters) should see the work fast, and the work should look striking.

Success: a visitor sees real projects on the home page within one screen of scroll; every project is one click from the home page; the projects look alive (three.js) without making first paint wait; nothing overlaps or clips at 1024×768, 1440×900 or 375×812.

### Non-goals

- No new framework, no new runtime dependency beyond `three` (already installed), GSAP and Lenis.
- No Arabic/RTL version, no CMS, no backend.
- No change to the brand palette, the code-eye mark or the Alexandria / JetBrains Mono fonts.

### Anti-goals (a failure even if it works)

- First paint waits on three.js or on images.
- Any project reachable only through WebGL (keyboard, screen reader, no-WebGL and reduced-motion users must get every link).
- The museum view loads for visitors who never open it.

## 2. Approaches considered

Three throwaway prototypes were built and tried (`prototypes/directions/index.html`):

- **A. Real 3D museum corridor:** frames on both walls, reflective floor, walk by scrolling. Most striking; heaviest (reflection renders the scene twice); reaching the 31st work means walking the whole corridor; weak on narrow screens.
- **B. Night sky, no museum:** screenshots float as planes in a starry three.js scene, bow with scroll speed, ripple and regain full colour under the pointer, filter by type. Light, quick to scan, works as one column on phones.
- **C. B with thin frames and plaques.** Not chosen.

**Picked:** B everywhere as the default; A as an optional "Walk the museum" view. Omar liked both and asked to offer the museum as a choice.

## 3. Pages

### 3.1 Home `/`

1. **Hero** (one screen): the code-eye mark draws itself once on load (O, then brackets, then cursor, about 1 s, CSS only), name, Arabic name, role line. The pinned 300vh "how the mark is made" story is removed; its four captions go too.
2. **Selected work**: the 6 works marked `"featured": true` in `content/works.json`, shown with the B showcase (section 4). Initial set: moc, etatwir, taif, washij, mushaf-al-hafiz, website-lean (the works already marked `frame: "large"` minus detective-game). Below them two links: **All projects** (`/gallery`) and **Walk the museum** (`/gallery?view=museum`).
3. **About**: as now (heading, paragraph, skills, path), minus the decoration listed in section 6.
4. **Footer**: as now, minus decoration.

### 3.2 Projects `/gallery`

- Heading "Work" (Arabic accent kept: الأعمال), filter buttons **All / Systems / Web / Workshop / Odoo apps** (from `content/halls.json` `short`), and a view switch **Grid / Museum**.
- **Grid** (default): all 31 works in the B showcase. Filtering re-flows the grid with motion; hidden works fade out. The filter is reflected in the URL (`?hall=web`) so it can be shared; the view is `?view=museum`. The last chosen view is remembered in `localStorage` and used when the URL has no `view`.
- **Museum**: the A corridor, loaded on demand (separate chunk) only when chosen. Hall signs hang at the start of each hall; the filter jumps the camera to that hall instead of hiding works. Scroll / swipe / arrow keys walk; pointer looks around; clicking a frame steps toward it and opens the work page. The keyboard and screen-reader path is a list of the 31 works (links, titles only, no extra images) that lives inside the sticky stage, so it never scrolls away: it is visually hidden until one of its links has focus, and focusing a link scrolls the walk to that frame and shows its title (builder's call, see 3.4).
- The old CSS corridor, the floor plan mini-map, the "x of 31 works" counter and the duplicated "All works, in plain sight" index are removed. The grid itself is the plain index.

### 3.3 Work page `/gallery/[slug]`

Keeps its content and routes. Simplified: back link, title (+ Arabic title), the cover large without the wooden frame/mat/spotlight, description, facts list, links, more screenshots, previous/next in the same hall. Opening a work from the showcase: the clicked plane grows toward the viewer, the route veil fades, the page opens with the same cover at the top.

### 3.4 Accessibility and fallbacks

- The showcase is **HTML first**: each work is a real `<a href="/gallery/slug">` with the cover `<img>`, title and stack, laid out by CSS grid. three.js loads after hydration, reads each card's rect, and draws the cover as a plane exactly over its card; the DOM images are then hidden visually (kept for layout), titles and links stay in the DOM.
- No WebGL, `prefers-reduced-motion: reduce`, or a slow first second of frames (average frame time over ~45 ms): the WebGL layer is not created or is removed, and the plain grid stays. The museum button is hidden when WebGL is unavailable; with reduced motion the museum still opens but without camera easing.
- Keyboard: cards are links in reading order; focus shows a visible outline and triggers the same hover state as the pointer. In the museum, Tab moves frame to frame (camera follows) and Enter opens.

## 4. The B showcase (`components/showcase/`)

- One fixed, full-viewport, `pointer-events: none` canvas per page that has a showcase, behind the DOM cards (z-index below text). Planes sync to card rects every frame from the real page scroll (Lenis keeps driving scroll; no scroll hijacking).
- Planes stay locked to their cards so the real link's click area and focus outline always match what the visitor sees (builder's call). The prototype's staggered columns are kept in CSS; its column-speed parallax moves the DOM columns themselves (a small `translateY` driven by scroll on wide screens), so planes follow. The prototype's pointer-driven camera sway is dropped, because it would pull planes off their links.
- Plane shader: bow along x proportional to scroll velocity (clamped), slight RGB split proportional to velocity (small: about 1% of uv), hover ripple from the pointer's uv, idle colour slightly dimmed toward night blue and full colour on hover/focus, rounded corners matching the card radius.
- Background: sparse star points with gentle parallax on scroll (replacing the CSS `body::before` dots on pages with a canvas; other pages keep the CSS stars).
- Textures: the existing `cover-800.webp` files; a texture loads when its card comes within one viewport of the screen (IntersectionObserver). Until it loads, the DOM image shows.
- Rendering: device pixel ratio capped at 2 (1.5 on phones); the loop stops when nothing moves (no scroll, no hover easing) and when the section is off-screen; resumes on scroll/pointer.
- Click: the plane scales toward the viewer (~400 ms) while the route veil fades in, then navigates. Modifier-clicks and middle-clicks behave as normal links.

## 5. The A museum (`components/museum/`)

- Loaded with a dynamic import only when the museum view is chosen; shows a short "Lighting the hall…" state while textures for the first frames load.
- Ported from the prototype: corridor walls, ceiling stars, frames (dark frame, cream mat, screenshot), warm light pools on the wall, hanging hall signs, a camera lamp. Reflective floor (`Reflector`) on desktop only; phones get a plain glossy floor and DPR 1.
- Scroll maps to walking distance (page scroll over a tall section, so the scrollbar and Lenis still work); pointer adds a small look-around.
- Textures load nearest-first as the camera advances.
- Hover shows the work title and stack; click steps toward the frame and then opens the work page; Back returns to the same spot (`sessionStorage`, as the current corridor does).

## 6. Clean-up (unslop) and broken bits

- **Splash:** shown once per browser session (`sessionStorage`), shortened to about 1.2 s, skippable by click; never on later page loads in the same session.
- **Remove:** the custom star cursor, the yellow code line down the left of About, eyebrow labels, catalogue numbers and `01—04` counters, the ↘ arrow in the nav, `→` arrows on links (keep `↗` on links that leave the site), "Step closer", "Stepping closer…", the hero scroll cue text "Scroll — how the mark is made", em dashes in visible copy (site copy and `content/*.json`), title-case-only flourishes where they read as decoration.
- **Fix:** gallery overlaps at 1024×768 go away with the corridor; check the top bar, footer and work page at 1024×768, 1440×900 and 375×812.
- **Keep:** the command palette (⌘K), route veil transition, Lenis smooth scroll, the `while (true) { learn(); build(); ship(); }` signature in the footer, the Starry Night sky backgrounds.

## 7. Content model change

- `content/works.json`: add `"featured": true` to the 6 home works. No other field changes. `lib/works.mjs` gains `getFeatured()`.
- `content/halls.json`: unchanged; `short` names drive the filters and museum signs.

## 8. Performance budget

- three.js (~170 KB gzip) is a separate chunk loaded after hydration; not in the first-load JS of any page.
- Home loads 6 covers (~130 KB); the gallery loads covers as they approach the viewport (~21 KB each).
- The museum chunk and its reflection pass load only when the museum is opened.
- Lighthouse performance on `/` and `/gallery` in a production build should not drop compared with the current site.

## 9. Left to the builder

File and component names, shader details and constants, exact easing durations, how the WebGL layer measures card rects (ResizeObserver plus scroll), test coverage for pure helpers (filtering, featured selection, view preference parsing), and whether the home and gallery share one canvas component with props.

## 10. Addendum: museum full screen and touch controller (approved by Omar, 2026-12-18)

Why: on phones the previous / next arrows only jumped frame to frame, and the museum wanted to fill the screen.

- **Full screen** (top-right icon, or F; Escape or the same icon leaves): the stage covers the page and the top bar; the browser goes full screen where the Fullscreen API exists (not on iPhone, where only the page is covered). Page scroll is held; the wheel, arrow keys, swipes and the stick walk the hall instead. Leaving puts the page scroll back at the same spot.
- **Exit** is an icon too (top-left, ×), same look as the full-screen icon.
- **Touch controller** (shown on `pointer: coarse`, in place of the control bar), laid out like a game pad and drawn in the site's colours: a glass stick with a gold knob on the left (up and down walk at a speed set by the push; left and right turn the view, up to ~80° toward a wall, and it stays turned when you let go, as Omar asked after trying it; a double tap on the stick, or Next hall, looks down the hall again), and on the right a gold Open button with a smaller Next hall button. A small line between the top icons names the hall and the frame you face, with the walk progress.
- Desktop keeps the control bar; only the two icons are new.
