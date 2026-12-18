'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { leaveTo, previousPath } from '@/components/site/RouteTransition';
import { scrollToTarget } from '@/components/site/SmoothScroll';
import { POSITION_KEY, readPosition, savePosition } from '@/lib/corridor.mjs';
import s from './museum.module.css';

const session = () => { try { return window.sessionStorage; } catch { return null; } };

// The museum view: a tall section whose scroll walks a three.js corridor pinned in a sticky stage.
// The control bar names the frame you stand at and steps frame by frame or hall by hall.
export default function Museum({ works, halls, hall, onExit }) {
  const section = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const tip = useRef(null);
  const api = useRef({ scene: null, wake: () => {}, restored: false, report: () => {} });
  const [ready, setReady] = useState(false);
  const [walked, setWalked] = useState(false);
  const [current, setCurrent] = useState(0);
  const [walkedTo, setWalkedTo] = useState(0);
  const router = useRouter();

  const span = () => section.current.offsetHeight - stage.current.offsetHeight;
  const progress = () => {
    const sp = span();
    return sp > 0 ? Math.min(1, Math.max(0, -section.current.getBoundingClientRect().top / sp)) : 0;
  };
  const yFor = (p) => section.current.getBoundingClientRect().top + scrollY + p * span();

  useEffect(() => {
    let scene = null, raf = 0, last = 0, awakeUntil = 0, disposed = false;
    const frame = (now) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = progress();
      scene.setProgress(p);
      api.current.report(p);
      const moving = scene.update(dt);
      scene.render();
      if (moving || now < awakeUntil) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      awakeUntil = performance.now() + 400;
      if (scene && !raf && !disposed) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    const size = () => {
      if (!scene) return;
      const r = stage.current.getBoundingClientRect();
      scene.resize(r.width, r.height);
      wake();
    };
    const onScroll = () => { wake(); if (progress() > 0.004) setWalked(true); };
    api.current.wake = wake;

    Promise.all([import('three'), import('three/addons/objects/Reflector.js'), import('./museum-scene')]).then(([THREE, { Reflector }, { createMuseumScene }]) => {
      if (disposed) return;
      const reflective = innerWidth >= 768 && matchMedia('(pointer: fine)').matches;
      scene = createMuseumScene({ THREE, Reflector, canvas: canvas.current, works, halls, reflective, font: getComputedStyle(document.body).fontFamily });
      api.current.scene = scene;
      size();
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
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', size);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', size);
      scene?.dispose();
      api.current.scene = null;
    };
    // works and halls come from the server and never change while mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The frame the visitor stands at: the one whose spot on the walk is nearest.
  api.current.report = (p) => {
    const scene = api.current.scene;
    if (!scene) return;
    let best = 0;
    works.forEach((w, i) => {
      if (Math.abs(scene.progressOf(w.slug) - p) < Math.abs(scene.progressOf(works[best].slug) - p)) best = i;
    });
    setCurrent(best);
    setWalkedTo(p);
  };
  const go = (i) => {
    const scene = api.current.scene;
    const w = works[Math.max(0, Math.min(works.length - 1, i))];
    if (scene) scrollToTarget(yFor(scene.progressOf(w.slug)));
  };
  const goHall = (id) => {
    const scene = api.current.scene;
    if (scene) scrollToTarget(yFor(scene.hallProgress(id)));
  };

  // A hall filter in the page header walks to the start of that hall instead of hiding works.
  useEffect(() => {
    if (!ready || !api.current.scene) return;
    if (api.current.restored) { api.current.restored = false; return; }
    if (hall !== 'all') goHall(hall);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hall, ready]);

  // Left and right arrow keys step frame by frame while the museum fills the screen; Escape leaves it.
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || /input|textarea|select/i.test(e.target.tagName)) return;
      const r = stage.current?.getBoundingClientRect();
      if (!r || r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return;
      if (e.key === 'Escape' && !document.querySelector('.palette-overlay')) { onExit?.(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const point = (e) => {
    const r = stage.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  const onMove = (e) => {
    const scene = api.current.scene;
    if (!scene) return;
    const p = point(e);
    scene.setPointer((p.x / p.w) * 2 - 1, (p.y / p.h) * 2 - 1);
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
  const remember = () => {
    const store = session();
    if (store) savePosition(store, { hall, progress: progress() });
  };
  const onClick = (e) => {
    const scene = api.current.scene;
    if (!scene) return;
    const p = point(e);
    const hit = scene.pick((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1);
    if (!hit) return;
    remember();
    scene.focus(hit.slug);
    tip.current.style.opacity = 0;
    api.current.wake();
    leaveTo(router, `/gallery/${hit.slug}`, 560);
  };

  const work = works[current];
  const counts = halls.map((h) => ({ h, n: works.filter((w) => w.hall === h.id).length })).filter((x) => x.n);

  return (
    <section ref={section} className={s.museum} data-museum style={{ '--n': works.length }} aria-label="Museum: every project framed along a corridor">
      <div ref={stage} className={s.stage} onPointerMove={onMove} onPointerLeave={() => { tip.current.style.opacity = 0; }} onClick={onClick}>
        <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
        <div ref={tip} className={s.tip} aria-hidden="true"><b /><span /></div>
        {!ready && <p className={s.status}>Lighting the hall…</p>}
        {onExit && <button type="button" className={s.exit} onClick={(e) => { e.stopPropagation(); onExit(); }} onPointerMove={(e) => e.stopPropagation()}>Exit museum</button>}
        {ready && <p className={`${s.hint} ${walked ? s.gone : ''}`} aria-hidden="true">Scroll or use the arrows to walk. Click a frame to open it.</p>}
        {ready && (
          <div className={s.controls} onClick={(e) => e.stopPropagation()} onPointerMove={(e) => e.stopPropagation()}>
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
