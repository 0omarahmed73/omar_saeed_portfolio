'use client';

import { useEffect, useRef } from 'react';

// A star-yellow dot with a sky ring trailing behind it. The ring grows over links and opens into "Step closer" over gallery frames.
// Only for a fine pointer that can hover; touch devices keep their native behaviour.
export default function StarCursor() {
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    root.classList.add('has-star-cursor', 'star-cursor-out'); // hidden until the first move, so it never sits at the corner
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;

    const tick = () => {
      const k = still ? 1 : 0.2;
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      root.classList.remove('star-cursor-out');
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor="frame"], a, button, [role="button"], label, select');
      const mode = !t ? '' : t.dataset.cursor === 'frame' ? 'frame' : 'link';
      ring.current.dataset.mode = mode;
      dot.current.dataset.mode = mode;
    };
    const out = (e) => { if (!e.relatedTarget) root.classList.add('star-cursor-out'); };
    const down = () => root.classList.add('star-cursor-down');
    const up = () => root.classList.remove('star-cursor-down');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-star-cursor', 'star-cursor-out', 'star-cursor-down');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="star-ring" aria-hidden="true"><span>Step closer <b>→</b></span></div>
      <div ref={dot} className="star-dot" aria-hidden="true" />
    </>
  );
}
