'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { leaveTo } from '@/components/site/RouteTransition';
import SkyLayer from './SkyLayer';
import s from './showcase.module.css';

// Every work as a real link with its cover, title and stack. The sky layer (three.js) paints the covers on top
// once it loads; without it, this grid is the whole experience.
export default function WorkGrid({ works, hall = 'all', titleAs: Title = 'h3', label }) {
  const list = useRef(null);
  const sky = useRef(null);
  const router = useRouter();

  const open = (e, slug) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    sky.current?.launch(slug);
    leaveTo(router, `/gallery/${slug}`, sky.current ? 420 : undefined);
  };

  return (
    <>
      <ul ref={list} className={s.grid} aria-label={label}>
        {works.map((w) => {
          const visible = hall === 'all' || w.hall === hall;
          return (
            <li key={w.slug} hidden={!visible}>
              <Link href={`/gallery/${w.slug}`} className={s.card} data-work={w.slug} data-transition="none" onClick={(e) => open(e, w.slug)}>
                <span className={s.media}>
                  {w.image
                    ? <img data-cover src={w.image.src800} alt="" width="800" height="500" loading="lazy" decoding="async" />
                    : <span className={s.placeholder}>{w.title}</span>}
                </span>
                <Title className={s.title}>{w.title}</Title>
                <span className={s.medium}>{w.medium}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <SkyLayer list={list} api={sky} hall={hall} />
    </>
  );
}
