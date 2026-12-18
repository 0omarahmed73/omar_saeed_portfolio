'use client';

import { useEffect } from 'react';
import { loadMotion } from '@/lib/motion';

let lenis = null;
// Scroll to a pixel offset or element, smoothly when Lenis is running.
export function scrollToTarget(target, opts = {}) {
  // Re-measure first: content may have grown since Lenis last looked (e.g. a pin spacer), and Lenis clamps to its stale limit.
  if (lenis) { lenis.resize(); lenis.scrollTo(target, opts); }
  else if (typeof target === 'number') window.scrollTo({ top: target });
  else target?.scrollIntoView?.();
}

// Jump straight to a pixel offset, even while scrolling is held (the museum stick drives the page itself, frame by frame).
export function scrollInstant(y) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

// Freeze page scrolling while something else owns the screen (the full-screen museum).
export function holdScroll(on) {
  if (lenis) { if (on) lenis.stop(); else lenis.start(); }
  document.documentElement.style.overflow = on ? 'hidden' : '';
}

export default function SmoothScroll({ children }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let stop = () => {};
    Promise.all([loadMotion(), import('lenis')]).then(([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.1, anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      const raf = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      stop = () => { gsap.ticker.remove(raf); lenis.destroy(); lenis = null; };
    });
    return () => { cancelled = true; stop(); };
  }, []);
  return children;
}
