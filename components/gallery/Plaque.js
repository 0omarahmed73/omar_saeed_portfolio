import s from './gallery.module.css';

export default function Plaque({ work }) {
  return (
    <div className={s.plaque}>
      <p className={s.catalogue}><em>{work.no}</em>{work.year ? ` · ${work.year}` : ''}</p>
      <h3>{work.title} {work.titleAr && <span lang="ar" dir="rtl">{work.titleAr}</span>}</h3>
      {work.client && <p className={s.client}>{work.client}</p>}
      <p className={s.medium}>{work.medium}</p>
      {work.summary && <p className={s.summary}>{work.summary}</p>}
    </div>
  );
}
