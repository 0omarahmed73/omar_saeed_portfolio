'use client';

import { useEffect, useState } from 'react';
import CodeEye from '@/components/brand/CodeEye';
import { SPLASH_KEY } from '@/lib/splash';
import s from './splash.module.css';

// Shown on the first full page load of a browser session (later loads are hidden before paint by the inline
// script in the root layout). The whole sequence is CSS, so it covers the page from the first paint. A click skips it.
// While it plays, the page's own entrance animations wait (globals.css); they start as the splash lifts.
export default function Splash() {
  const [state, setState] = useState('playing');
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SPLASH_KEY)) { setState('done'); return; }
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch { /* storage blocked: the splash simply plays */ }
  }, []);
  if (state === 'done') return null;
  return (
    <div
      className={`${s.splash} ${state === 'skipping' ? s.skip : ''}`}
      aria-hidden="true"
      data-splash={state}
      onClick={() => setState('skipping')}
      onAnimationStart={(e) => { if (e.target === e.currentTarget && state === 'playing') setState('lifting'); }}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) setState('done'); }}
    >
      <div className={`sky ${s.sky}`}>
        <div className={s.centre}>
          <CodeEye className={s.mark} />
          <p className={s.name}>Omar A. Saeed</p>
          <p className={s.nameAr} lang="ar">عمر أ. سعيد</p>
        </div>
      </div>
    </div>
  );
}
