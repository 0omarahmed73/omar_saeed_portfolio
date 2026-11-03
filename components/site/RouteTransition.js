'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { scrollToTarget } from './SmoothScroll';
import { loadMotion } from '@/lib/motion';

const LEAVE_MS = 380;
let safety = null;
let shownPath = null;

// The route shown before the current one. Pages read it in their own effects, which run before this component's.
export const previousPath = () => shownPath;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lift = () => { clearTimeout(safety); document.documentElement.classList.remove('is-leaving'); };

// Darken the page under a night-blue veil, then navigate; the veil lifts once the new route has rendered.
export function leaveTo(router, href, delay = LEAVE_MS) {
  if (reduced()) { router.push(href); return; }
  document.documentElement.classList.add('is-leaving');
  clearTimeout(safety);
  safety = setTimeout(lift, 2500); // never leave the veil down if navigation stalls
  setTimeout(() => router.push(href), delay);
}

export default function RouteTransition() {
  const pathname = usePathname();
  const router = useRouter();

  // A new route rendered: jump to its top (or its #anchor) without Lenis gliding from the old position, then lift the veil.
  useEffect(() => {
    shownPath = pathname;
    const anchor = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!anchor) {
      scrollToTarget(0, { immediate: true });
      requestAnimationFrame(lift);
      return;
    }
    // Content above an anchor grows once GSAP loads (the home story adds its pinned scroll space), so keep the veil
    // down until ScrollTrigger has laid out, then jump. Reduced motion never pins, so it can jump straight away.
    let cancelled = false;
    const jump = () => {
      if (cancelled) return;
      scrollToTarget(anchor, { immediate: true }); // [id] scroll-margin-top clears the top bar
      requestAnimationFrame(lift);
    };
    if (reduced()) jump();
    else loadMotion().then(({ ScrollTrigger }) => requestAnimationFrame(() => { ScrollTrigger.refresh(); jump(); }));
    return () => { cancelled = true; };
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.transition === 'none') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      leaveTo(router, url.pathname + url.search + url.hash);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  return <div className="route-veil" aria-hidden="true" />;
}
