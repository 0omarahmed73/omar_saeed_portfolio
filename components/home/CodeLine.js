'use client';

import { useEffect, useRef } from 'react';
import { loadMotion } from '@/lib/motion';

// The hero's cursor continues as a thin line down the left edge of the content it wraps, drawn as you scroll.
export default function CodeLine({ children }) {
  const wrap = useRef(null);
  const line = useRef(null);
  const head = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let ctx = null;
    let cancelled = false;
    loadMotion().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.set(line.current, { scaleY: 0, transformOrigin: 'top' });
        gsap.set(head.current, { top: '0%' });
        const st = { trigger: wrap.current, start: 'top 70%', end: 'bottom bottom', scrub: true };
        gsap.to(line.current, { scaleY: 1, ease: 'none', scrollTrigger: st });
        gsap.to(head.current, { top: '100%', ease: 'none', scrollTrigger: { ...st } });
      }, wrap);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <div ref={wrap} style={{ position: 'relative' }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: 'max(16px, calc((100% - var(--max)) / 2 + var(--gutter)))', top: 0, bottom: 0, width: 2 }}>
        <div ref={line} style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(201,134,82,0), rgba(201,134,82,.55) 12%, rgba(201,134,82,.55) 88%, rgba(201,134,82,0))', borderRadius: 2 }} />
        <div ref={head} style={{ position: 'absolute', top: '100%', left: -8, width: 19, height: 6, borderRadius: 2, background: 'var(--copper)', transform: 'translateY(-50%)' }} />
      </div>
      {children}
    </div>
  );
}
