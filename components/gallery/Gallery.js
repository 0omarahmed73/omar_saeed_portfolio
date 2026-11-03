'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Frame from './Frame';
import Plaque from './Plaque';
import { POSITION_KEY, readPosition, savePosition, stepTarget } from '@/lib/corridor.mjs';
import { scrollToTarget } from '@/components/site/SmoothScroll';
import { leaveTo, previousPath } from '@/components/site/RouteTransition';
import s from './gallery.module.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const session = () => { try { return window.sessionStorage; } catch { return null; } };

// The entrance and the corridor share one state: which hall you stand in, and how far along its wall.
export default function Gallery({ groups, total }) {
  const [pos, setPos] = useState({ hall: groups[0].hall.id, progress: 0 });
  const [approaching, setApproaching] = useState(null);
  const corridor = useRef(null);
  const rail = useRef(null);
  const router = useRouter();
  const group = groups.find((g) => g.hall.id === pos.hall);

  // Coming back from a work page: return to the hall and spot you left from, once.
  useEffect(() => {
    const store = session();
    if (!store) return;
    const saved = readPosition(store, groups.map((g) => g.hall.id));
    try { store.removeItem(POSITION_KEY); } catch { /* blocked storage: nothing to clear */ }
    if (saved && previousPath()?.startsWith('/gallery/')) { setPos(saved); requestAnimationFrame(() => scrollToTarget(corridor.current, { immediate: true })); }
  }, [groups]);

  useEffect(() => {
    const el = rail.current;
    if (el) el.scrollLeft = pos.progress * (el.scrollWidth - el.clientWidth);
  }, [pos]);

  // The corridor's scroll-margin-top already clears the sticky top bar, so no extra offset here.
  const enter = () => scrollToTarget(corridor.current);
  const goHall = (hall) => { setPos({ hall, progress: 0 }); scrollToTarget(corridor.current); };
  const step = (dir) => {
    const el = rail.current;
    if (!el) return;
    const frames = [...el.children].map((li) => ({ left: li.offsetLeft, width: li.offsetWidth }));
    const left = stepTarget(frames, el, dir);
    if (left != null) el.scrollTo({ left, behavior: reduced() ? 'auto' : 'smooth' });
  };

  const open = (e, work) => {
    const el = rail.current;
    const max = el.scrollWidth - el.clientWidth;
    const store = session();
    if (store) savePosition(store, { hall: pos.hall, progress: max > 0 ? el.scrollLeft / max : 0 });
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced()) return;
    e.preventDefault();
    if (work.image) new Image().src = work.image.src; // warm the large screenshot so the work page opens with it
    setApproaching(work);
    // The frame zooms toward you, then the night veil takes over and the work page opens beneath it.
    setTimeout(() => leaveTo(router, `/gallery/${work.slug}`, 340), 420);
  };

  return (
    <>
      <section className={`sky ${s.entrance}`} aria-labelledby="gallery-title">
        <div className={s.entranceCopy}>
          <p className="eyebrow">Omar A. Saeed · Selected works</p>
          <h1 id="gallery-title">The Collected<br /><i className="outline">Works</i></h1>
          <p className={s.arabicTitle} lang="ar">الأعمال</p>
          <p className={s.intro}>Digital systems, websites and experiments,<br /> curated as objects of craft.</p>
        </div>
        <nav className={s.miniMap} aria-label="Floor plan">
          <p className="mono">Floor plan <span>01—{String(groups.length).padStart(2, '0')}</span></p>
          <div>
            {groups.map(({ hall }) => (
              <button key={hall.id} type="button" onClick={() => goHall(hall.id)} aria-label={`Go to hall ${hall.num}, ${hall.name}`} className={hall.id === pos.hall ? s.here : undefined}>{hall.num}</button>
            ))}
          </div>
        </nav>
        <button type="button" className={s.scrollCue} onClick={enter}><span>Enter the gallery</span><i aria-hidden="true">↓</i></button>
      </section>

      <section ref={corridor} id="corridor" className={s.corridor} aria-labelledby="hall-name">
        <div className={s.ceiling} aria-hidden="true" />
        <div className={s.backWall} aria-hidden="true"><span /></div>
        <div className={s.hallSign}>
          <i aria-hidden="true" />
          <div aria-live="polite">
            <small className="mono">Hall {group.hall.num}</small>
            <h2 id="hall-name">{group.hall.name}</h2>
            <span lang="ar" dir="rtl">{group.hall.nameAr}</span>
          </div>
          <i aria-hidden="true" />
        </div>
        <ul ref={rail} className={s.rail} key={group.hall.id}>
          {group.works.map((w) => (
            <li key={w.slug} className={w.frame === 'large' ? s.large : undefined}>
              <Link href={`/gallery/${w.slug}`} className={s.artwork} data-transition="none" data-cursor="frame" onClick={(e) => open(e, w)} aria-label={`View ${w.title}`}>
                <Frame work={w} />
                <span className={`mono ${s.stepCloser}`} aria-hidden="true">Step closer <b>→</b></span>
                <Plaque work={w} />
              </Link>
            </li>
          ))}
        </ul>
        <div className={s.floorLines} aria-hidden="true"><i /><i /><i /><i /></div>
        <nav className={s.floorPlan} aria-label="Gallery halls">
          <div className={s.pills}>
            {groups.map(({ hall }) => (
              <button key={hall.id} type="button" aria-pressed={hall.id === pos.hall} onClick={() => setPos({ hall: hall.id, progress: 0 })}>
                <span className="mono">{hall.num}</span><b> · {hall.short}</b>
              </button>
            ))}
          </div>
          <div className={s.walk}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous work">←</button>
            <p className="mono"><span>{group.works.length}</span> of {total} works</p>
            <button type="button" onClick={() => step(1)} aria-label="Next work">→</button>
          </div>
        </nav>
        {approaching && (
          <div className={s.approach} aria-live="polite">
            <div><Frame work={approaching} /></div>
            <p className="mono">Stepping closer…</p>
          </div>
        )}
      </section>
    </>
  );
}
