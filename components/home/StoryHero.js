'use client';

import { useEffect, useRef, useState } from 'react';
import CodeEye from '@/components/brand/CodeEye';
import { BEATS } from '@/lib/story.mjs';
import { loadMotion } from '@/lib/motion';
import s from './story.module.css';

export default function StoryHero() {
  const section = useRef(null);
  const stage = useRef(null);
  const mark = useRef(null);
  const [beat, setBeat] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setStill(true); return; }
    const svg = mark.current;
    const part = (p) => svg.querySelector(`[data-part="${p}"]`);
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    let ctx = null;
    let cancelled = false;
    loadMotion().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
      // Beat 1 starts with the O already drawn, so the first screen is never empty.
      gsap.set(part('line'), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(part('bracket-l'), { x: -70, opacity: 0 });
      gsap.set(part('bracket-r'), { x: 70, opacity: 0 });
      gsap.set(part('cursor'), { opacity: 0, scaleX: 0, transformOrigin: '50% 50%' });
      gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: section.current, start: 'top top', end: mobile ? '+=250%' : '+=300%', pin: stage.current, scrub: true,
          onUpdate: (self) => setBeat(Math.min(BEATS.length - 1, Math.floor(self.progress * BEATS.length))),
        },
      })
        .fromTo(part('o'), { scale: 0.92, transformOrigin: '50% 50%' }, { scale: 1 })
        .to([part('bracket-l'), part('bracket-r')], { x: 0, opacity: 1 })
        .to(part('cursor'), { opacity: 1, scaleX: 1 })
        .to(part('line'), { strokeDashoffset: 0 });
      }, section);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <>
      <section className={`sky ${s.intro}`} aria-labelledby="hero-name">
        <CodeEye className={s.introMark} title="Omar A. Saeed's mark: code brackets around the letter O, with a cursor beneath" />
        <p className="eyebrow">Odoo · Full Stack Web Developer</p>
        <h1 id="hero-name" className={s.name}>Omar A. <i className="outline">Saeed</i></h1>
        <p className={s.nameAr} lang="ar" dir="rtl">عمر أ. سعيد</p>
        <p className={s.cue}><span>Scroll — how the mark is made</span><i aria-hidden="true">↓</i></p>
      </section>

      {still ? (
        <section className={`wrap ${s.row}`} aria-label="How the mark is made">
          {BEATS.map((b) => (
            <figure key={b.id} className={s.beatCard}>
              <CodeEye parts={b.show} withLine={b.show.includes('line')} className={s.beatMark} />
              <figcaption>{b.caption}</figcaption>
            </figure>
          ))}
        </section>
      ) : (
        <section ref={section} className={s.story} aria-label="How the mark is made">
          <div ref={stage} className={s.stage}>
            <CodeEye ref={mark} parts={['o', 'brackets', 'cursor']} withLine className={s.storyMark} />
            <ol className={s.steps}>
              {BEATS.map((b, i) => (
                <li key={b.id} className={i === beat ? s.active : undefined} aria-current={i === beat ? 'step' : undefined}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>{b.caption}
                </li>
              ))}
            </ol>
            <p className={s.live} aria-live="polite">{BEATS[beat].caption}</p>
          </div>
        </section>
      )}
    </>
  );
}
