'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import WorkGrid from '@/components/showcase/WorkGrid';
import { readHall, readView, writeQuery } from '@/lib/view.mjs';
import { canUseWebGL } from '@/lib/webgl';
import { scrollToTarget } from '@/components/site/SmoothScroll';
import s from './gallery.module.css';

const VIEW_KEY = 'gallery:view';
// The museum (three.js corridor) is its own chunk: it loads only when someone chooses it.
const Museum = dynamic(() => import('@/components/museum/Museum'), { ssr: false, loading: () => <p className={s.loading}>Lighting the hall…</p> });

export default function GalleryView({ cards, halls }) {
  const [view, setView] = useState('grid');
  const [hall, setHall] = useState('all');
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    let stored = null;
    try { stored = localStorage.getItem(VIEW_KEY); } catch { /* storage blocked */ }
    const gl = canUseWebGL();
    setWebgl(gl);
    setView(gl ? readView(location.search, stored) : 'grid');
    setHall(readHall(location.search, halls.map((h) => h.id)));
  }, [halls]);

  const update = (next) => {
    const v = next.view ?? view;
    const h = next.hall ?? hall;
    setView(v);
    setHall(h);
    history.replaceState(history.state, '', location.pathname + writeQuery({ view: v, hall: h }));
    if (next.view) { try { localStorage.setItem(VIEW_KEY, v); } catch { /* storage blocked */ } }
  };

  const filters = [['all', 'All'], ...halls.map((h) => [h.id, h.short])];
  return (
    <>
      <header className={`sky ${s.head}`}>
        <div className="wrap">
          <div className={s.top}>
            <h1 id="projects-title" className={s.title}>Projects <span lang="ar" dir="rtl">الأعمال</span></h1>
            {webgl && (
              <div className={s.view} data-view={view} role="group" aria-label="View">
                <span className={s.thumb} aria-hidden="true" />
                <button type="button" aria-pressed={view === 'grid'} onClick={() => update({ view: 'grid' })}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></svg>
                  Grid
                </button>
                <button type="button" aria-pressed={view === 'museum'} onClick={() => update({ view: 'museum' })}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2" width="13" height="12" /><rect x="5.5" y="5.5" width="5" height="5" /><path d="M1.5 2 5.5 5.5M14.5 2 10.5 5.5M1.5 14 5.5 10.5M14.5 14 10.5 10.5" /></svg>
                  Museum
                </button>
              </div>
            )}
          </div>
          {view === 'grid' && <div className={s.filters} role="group" aria-label="Show projects of type">
            {filters.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={hall === id} onClick={() => update({ hall: id })}>{name}</button>
            ))}
          </div>}
        </div>
      </header>
      {view === 'museum' && webgl
        ? <Museum works={cards} halls={halls} hall={hall} onExit={() => { update({ view: 'grid' }); requestAnimationFrame(() => scrollToTarget(0)); }} />
        : <section className={`wrap ${s.body}`} aria-labelledby="projects-title"><WorkGrid works={cards} hall={hall} titleAs="h2" /></section>}
    </>
  );
}
