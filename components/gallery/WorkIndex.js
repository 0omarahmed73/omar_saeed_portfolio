import Link from 'next/link';
import s from './gallery.module.css';

// Every work as a plain list: the accessible way through the gallery.
export default function WorkIndex({ groups }) {
  return (
    <section id="all-works" className={s.index} aria-labelledby="index-title">
      <p className="eyebrow">Index</p>
      <h2 id="index-title">All works, <i className="outline">in plain sight.</i></h2>
      {groups.map(({ hall, works }) => (
        <div className={s.indexHall} key={hall.id}>
          <h3>{hall.num} · {hall.name} <span lang="ar" dir="rtl">{hall.nameAr}</span></h3>
          {works.map((w) => (
            <Link href={`/gallery/${w.slug}`} key={w.slug}>
              <strong>{w.title}</strong>
              <span>{w.year || ''}</span>
              <span>{w.medium}</span>
              <b className="mono">View →</b>
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
