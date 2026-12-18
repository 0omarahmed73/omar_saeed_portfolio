'use client';

import { useEffect, useRef, useState } from 'react';
import { scrollToTarget } from './SmoothScroll';

// Floating "back to top": appears after the first screen; the gold line around it fills as you read down the page.
// Hidden inside the museum (globals.css), where scrolling walks the corridor and the control bar sits at the bottom.
export default function ToTop() {
  const [shown, setShown] = useState(false);
  const ring = useRef(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      setShown(y > innerHeight * 0.9);
      if (ring.current) ring.current.style.strokeDashoffset = String(1 - (max > 0 ? Math.min(1, y / max) : 0));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => { removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf); };
  }, []);

  return (
    <button type="button" className="to-top" data-shown={shown ? '' : undefined} aria-label="Back to top" onClick={() => scrollToTarget(0)}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect className="to-top-track" x="1" y="1" width="46" height="46" pathLength="1" />
        <rect ref={ring} className="to-top-ring" x="1" y="1" width="46" height="46" pathLength="1" />
        <path className="to-top-arrow" d="M17 25.5 24 18.5l7 7M24 18.5V31" />
      </svg>
    </button>
  );
}
