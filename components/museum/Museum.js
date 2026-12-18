'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { leaveTo, previousPath } from '@/components/site/RouteTransition';
import { holdScroll, scrollInstant, scrollToTarget } from '@/components/site/SmoothScroll';
import { POSITION_KEY, readPosition, savePosition } from '@/lib/corridor.mjs';
import TouchPad from './TouchPad';
import s from './museum.module.css';

const session = () => { try { return window.sessionStorage; } catch { return null; } };
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const WALK_SPEED = 2.6; // corridor units per second with the stick pushed all the way
const TURN_SPEED = 1.5; // radians per second with the stick pushed all the way sideways (eased: a light push turns slowly)
const MAX_YAW = 1.4;    // keep in step with museum-scene.js
const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;

// The museum view: a tall section whose scroll walks a three.js corridor pinned in a sticky stage.
// Full screen pins the stage over the whole page and the museum walks itself (wheel, keys, swipes, stick).
// Touch screens get a game-pad controller instead of the control bar.
export default function Museum({ works, halls, hall, onExit }) {
  const section = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const tip = useRef(null);
  const api = useRef({ scene: null, wake: () => {}, restored: false, report: () => {} });
  // walk.p is where we stand while the museum drives itself (full screen, or the stick is held); stick is the touch stick.
  const walk = useRef({ p: 0, target: 0, span: 1, full: false, yaw: 0 });
  const stick = useRef({ x: 0, y: 0, active: false });
  const swipe = useRef({ id: null, y: 0, from: 0, moved: false });
  const [ready, setReady] = useState(false);
  const [walked, setWalked] = useState(false);
  const [current, setCurrent] = useState(0);
  const [aim, setAim] = useState(null);
  const [walkedTo, setWalkedTo] = useState(0);
  const [full, setFull] = useState(false);
  const [touch, setTouch] = useState(false);
  const router = useRouter();

  const span = () => section.current.offsetHeight - stage.current.offsetHeight;
  const progress = () => {
    const sp = span();
    return sp > 0 ? clamp01(-section.current.getBoundingClientRect().top / sp) : 0;
  };
  const yFor = (p) => section.current.getBoundingClientRect().top + scrollY + p * span();
  const here = () => (walk.current.full || stick.current.active ? walk.current.p : progress());

  useEffect(() => {
    let scene = null, raf = 0, last = 0, awakeUntil = 0, disposed = false;
    const frame = (now) => {
      raf = 0;
      if (!section.current) return; // unmounting: React has already let go of the elements
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const w = walk.current, st = stick.current;
      let busy = false;
      // Sideways on the stick turns the view, and it stays turned when you let go (like a game's look stick).
      if (st.active && st.x) { w.yaw = Math.max(-MAX_YAW, Math.min(MAX_YAW, w.yaw + st.x * Math.abs(st.x) * TURN_SPEED * dt)); scene.setYaw(w.yaw); }
      if (w.full || st.active) {
        if (st.active && st.y) w.target = clamp01(w.target - (st.y * WALK_SPEED * dt) / scene.walkLength);
        w.p = w.full ? damp(w.p, w.target, 9, dt) : w.target;
        if (!w.full) scrollInstant(yFor(w.p)); // keep the page in step, so letting go leaves you where you walked
        busy = st.active || Math.abs(w.p - w.target) > 1e-4;
      } else {
        w.p = w.target = progress();
      }
      scene.setProgress(w.p);
      api.current.report(w.p);
      const moving = scene.update(dt);
      scene.render();
      if (moving || busy || now < awakeUntil) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      awakeUntil = performance.now() + 400;
      if (scene && !raf && !disposed) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    const size = () => {
      if (!scene || !stage.current) return;
      const r = stage.current.getBoundingClientRect();
      scene.resize(r.width, r.height);
      wake();
    };
    const resized = new ResizeObserver(size);
    api.current.wake = wake;
    setTouch(matchMedia('(pointer: coarse)').matches);

    Promise.all([import('three'), import('three/addons/objects/Reflector.js'), import('./museum-scene')]).then(([THREE, { Reflector }, { createMuseumScene }]) => {
      if (disposed) return;
      const reflective = innerWidth >= 768 && matchMedia('(pointer: fine)').matches;
      scene = createMuseumScene({ THREE, Reflector, canvas: canvas.current, works, halls, reflective, font: getComputedStyle(document.body).fontFamily });
      api.current.scene = scene;
      size();
      resized.observe(stage.current);
      // Back from a work page: stand where the visitor left, once.
      const store = session();
      const saved = store && readPosition(store, ['all', ...halls.map((h) => h.id)]);
      try { store?.removeItem(POSITION_KEY); } catch { /* storage blocked */ }
      if (saved && previousPath()?.startsWith('/gallery/')) {
        api.current.restored = true;
        scrollToTarget(yFor(saved.progress), { immediate: true });
      } else if (scrollY < yFor(0) - 4) {
        scrollToTarget(yFor(0)); // bring the whole corridor into view
      }
      setReady(true);
    });
    addEventListener('scroll', wake, { passive: true });
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      removeEventListener('scroll', wake);
      resized.disconnect();
      if (walk.current.full) release();
      scene?.dispose();
      api.current.scene = null;
    };
    // works and halls come from the server and never change while mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The frame the visitor stands at (the nearest spot on the walk) and, once the view is turned toward a wall, the frame they face.
  api.current.report = (p) => {
    const scene = api.current.scene;
    if (!scene) return;
    let best = 0;
    works.forEach((w, i) => {
      if (Math.abs(scene.progressOf(w.slug) - p) < Math.abs(scene.progressOf(works[best].slug) - p)) best = i;
    });
    setCurrent(best);
    setWalkedTo(p);
    if (p > 0.004) setWalked(true);
    setAim(touch && Math.abs(walk.current.yaw) > 0.3 ? scene.facing()?.slug ?? null : null);
  };

  // Walk to a spot: glide there in full screen, scroll the page there otherwise.
  const walkTo = (p) => {
    const w = walk.current;
    if (w.full) { w.target = clamp01(p); api.current.wake(); }
    else scrollToTarget(yFor(p));
  };
  const go = (i) => {
    const scene = api.current.scene;
    const w = works[Math.max(0, Math.min(works.length - 1, i))];
    if (scene) walkTo(scene.progressOf(w.slug));
  };
  const goHall = (id) => {
    const scene = api.current.scene;
    if (scene) walkTo(scene.hallProgress(id));
  };

  // Full screen: the stage covers the page (and the browser UI where the Fullscreen API exists; not on iPhone).
  const enterFull = () => {
    const w = walk.current;
    w.span = Math.max(1, span());
    w.p = w.target = progress();
    w.full = true;
    setFull(true);
    holdScroll(true);
    const root = document.documentElement;
    const ask = root.requestFullscreen || root.webkitRequestFullscreen;
    try { ask?.call(root)?.catch?.(() => {}); } catch { /* refused: the stage still covers the page */ }
    api.current.wake();
  };
  // Hand the page back: scrolling on, the browser out of full screen. No React state, so unmounting can call it too.
  function release() {
    walk.current.full = false;
    holdScroll(false);
    if (fullscreenElement()) {
      const quit = document.exitFullscreen || document.webkitExitFullscreen;
      try { quit?.call(document)?.catch?.(() => {}); } catch { /* already out */ }
    }
  }
  function leaveFull(keepPlace = true) {
    const w = walk.current;
    if (!w.full) return;
    const at = w.p;
    flushSync(() => setFull(false));
    release();
    if (!keepPlace) return;
    // Stand on the page where you were in the hall; again once the browser UI comes back and the page resizes.
    const place = () => scrollInstant(yFor(at));
    place();
    const again = () => requestAnimationFrame(place);
    addEventListener('resize', again);
    setTimeout(() => removeEventListener('resize', again), 1200);
    api.current.wake();
  }

  // The browser's own Escape (or a swipe) leaves real full screen: follow it.
  useEffect(() => {
    const onChange = () => { if (!fullscreenElement() && walk.current.full) leaveFull(); };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // In full screen the wheel walks the hall instead of scrolling the page.
  useEffect(() => {
    const el = stage.current;
    const onWheel = (e) => {
      const w = walk.current;
      if (!w.full) return;
      e.preventDefault();
      w.target = clamp01(w.target + (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) / w.span);
      api.current.wake();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // A hall filter in the page header walks to the start of that hall instead of hiding works.
  useEffect(() => {
    if (!ready || !api.current.scene) return;
    if (api.current.restored) { api.current.restored = false; return; }
    if (hall !== 'all') goHall(hall);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hall, ready]);

  // Keys while the museum fills the screen: arrows step frame by frame, F toggles full screen, Escape leaves.
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || /input|textarea|select/i.test(e.target.tagName)) return;
      const r = stage.current?.getBoundingClientRect();
      if (!r || r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return;
      if (e.key === 'Escape' && !document.querySelector('.palette-overlay')) { if (walk.current.full) leaveFull(); else onExit?.(); return; }
      if (e.key === 'f' || e.key === 'F') { if (walk.current.full) leaveFull(); else enterFull(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const onStick = (x, y, held) => {
    const st = stick.current, w = walk.current;
    if (held && !st.active && !w.full) w.p = w.target = progress();
    st.active = held; st.x = x; st.y = y;
    if (held) setWalked(true);
    api.current.wake();
  };

  const point = (e) => {
    const r = stage.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  // Full screen on touch: dragging the picture walks, like scrolling did.
  const onDown = (e) => {
    if (e.pointerType !== 'touch' || !walk.current.full || e.target !== canvas.current) return;
    swipe.current = { id: e.pointerId, y: e.clientY, from: walk.current.target, moved: false };
  };
  const onUp = (e) => { if (e.pointerId === swipe.current.id) swipe.current.id = null; };
  const onMove = (e) => {
    const scene = api.current.scene;
    if (!scene) return;
    if (e.pointerType === 'touch') {
      const sw = swipe.current;
      if (sw.id !== e.pointerId) return;
      const dy = e.clientY - sw.y;
      if (Math.abs(dy) > 8) sw.moved = true;
      walk.current.target = clamp01(sw.from - (dy * 1.6) / walk.current.span);
      setWalked(true);
      api.current.wake();
      return;
    }
    const p = point(e);
    // On the touch layout the stick does the looking; a mouse there (an emulator, a touch laptop) must not fight it.
    if (!touch) scene.setPointer((p.x / p.w) * 2 - 1, (p.y / p.h) * 2 - 1);
    const hit = scene.pick((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1);
    const t = tip.current;
    if (hit) {
      t.querySelector('b').textContent = hit.title;
      t.querySelector('span').textContent = hit.medium;
      t.style.transform = `translate(${Math.min(p.x + 18, p.w - 260)}px, ${p.y + 18}px)`;
    }
    t.style.opacity = hit ? 1 : 0;
    stage.current.style.cursor = hit ? 'pointer' : '';
    api.current.wake();
  };
  // The mouse left the museum: look straight down the hall again.
  const onLeave = () => {
    tip.current.style.opacity = 0;
    api.current.scene?.setPointer(0, 0);
    api.current.wake();
  };
  const remember = () => {
    const store = session();
    if (store) savePosition(store, { hall, progress: here() });
  };
  const open = (work) => {
    remember();
    api.current.scene?.focus(work.slug);
    tip.current.style.opacity = 0;
    api.current.wake();
    leaveTo(router, `/gallery/${work.slug}`, 560);
  };
  const onClick = (e) => {
    if (swipe.current.moved) { swipe.current.moved = false; return; }
    const scene = api.current.scene;
    if (!scene) return;
    const p = point(e);
    const hit = scene.pick((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1);
    if (hit) open(hit);
  };

  const work = (aim && works.find((w) => w.slug === aim)) || works[current];
  const counts = halls.map((h) => ({ h, n: works.filter((w) => w.hall === h.id).length })).filter((x) => x.n);
  // Look straight down the hall again (double-tap on the stick, or before jumping to the next hall).
  const lookAhead = () => {
    walk.current.yaw = 0;
    api.current.scene?.setYaw(0);
    api.current.wake();
  };
  const nextHall = () => {
    lookAhead();
    const ids = counts.map((c) => c.h.id);
    goHall(ids[(ids.indexOf(work.hall) + 1) % ids.length]);
  };
  const keep = (e) => e.stopPropagation();

  return (
    <section ref={section} className={s.museum} data-museum style={{ '--n': works.length }} aria-label="Museum: every project framed along a corridor">
      <div ref={stage} className={`${s.stage} ${full ? s.full : ''} ${touch ? s.touch : ''}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={onLeave} onClick={onClick}>
        <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
        <div ref={tip} className={s.tip} aria-hidden="true"><b /><span /></div>
        {!ready && <p className={s.status}>Lighting the hall…</p>}
        {onExit && (
          <button type="button" className={`${s.icon} ${s.exit}`} aria-label="Exit museum" title="Exit museum" onPointerMove={keep} onClick={(e) => { keep(e); leaveFull(false); onExit(); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" /></svg>
          </button>
        )}
        {ready && (
          <button type="button" className={`${s.icon} ${s.fullBtn}`} aria-label={full ? 'Leave full screen' : 'Full screen'} title={full ? 'Leave full screen' : 'Full screen'} onPointerMove={keep} onClick={(e) => { keep(e); if (full) leaveFull(); else enterFull(); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d={full ? 'M7 3v4H3M13 3v4h4M17 13h-4v4M3 13h4v4' : 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4'} />
            </svg>
          </button>
        )}
        {ready && <p className={`${s.hint} ${walked ? s.gone : ''}`} aria-hidden="true">{touch ? 'Push the stick to walk and turn. Double-tap it to look down the hall.' : 'Scroll or use the arrows to walk. Click a frame to open it.'}</p>}
        {ready && touch && (
          <>
            <div className={s.hud} aria-live="polite">
              <span className={s.hudHall}>{halls.find((h) => h.id === work.hall)?.short}</span>
              <b className={s.hudTitle}>{work.title}</b>
              <i className={s.track} aria-hidden="true"><b style={{ transform: `scaleX(${walkedTo})` }} /></i>
            </div>
            <TouchPad onStick={onStick} onLookAhead={lookAhead} onOpen={() => open(work)} onNextHall={nextHall} openLabel={work.title} />
          </>
        )}
        {ready && !touch && (
          <div className={s.controls} onClick={keep} onPointerMove={keep}>
            <div className={s.halls} role="group" aria-label="Halls">
              {counts.map(({ h, n }) => (
                <button key={h.id} type="button" style={{ flexGrow: n }} aria-pressed={work.hall === h.id} onClick={() => goHall(h.id)}>{h.short}</button>
              ))}
              <i className={s.track} aria-hidden="true"><b style={{ transform: `scaleX(${walkedTo})` }} /></i>
            </div>
            <div className={s.row}>
              <button type="button" className={s.step} onClick={() => go(current - 1)} disabled={current === 0} aria-label="Previous project">←</button>
              <div className={s.now} aria-live="polite">
                <b>{work.title}</b>
                <span>{work.medium}</span>
              </div>
              <Link href={`/gallery/${work.slug}`} className={s.open} onClick={remember}>Open</Link>
              <button type="button" className={s.step} onClick={() => go(current + 1)} disabled={current === works.length - 1} aria-label="Next project">→</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
