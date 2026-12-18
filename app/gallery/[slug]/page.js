import Link from 'next/link';
import { notFound } from 'next/navigation';
import Frame from '@/components/gallery/Frame';
import SiteFooter from '@/components/site/SiteFooter';
import { allSlugs, getWork, getCard, getHalls, getNeighbours } from '@/lib/works.mjs';
import { plaqueFields } from '@/lib/works-core.mjs';
import g from '@/components/gallery/gallery.module.css';
import s from './work.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => allSlugs().map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const work = getWork((await params).slug);
  if (!work) return {};
  return { title: `${work.title} — Omar A. Saeed`, description: work.summary || undefined };
}

const LINKS = [['live', 'Visit live site'], ['store', 'Odoo App Store'], ['play', 'Google Play'], ['source', 'Source code'], ['apk', 'Download APK']];

export default async function WorkPage({ params }) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();
  const card = getCard(slug);
  const hall = getHalls().find((h) => h.id === work.hall);
  const { prev, next } = getNeighbours(slug);
  const links = LINKS.filter(([k]) => work.links?.[k]);
  const text = work.description || work.summary;

  return (
    <>
      <main id="main" className={s.page}>
        <div className={`sky ${s.heading}`}>
          <div>
            <Link href="/gallery" className={s.back}>← Back to the gallery</Link>
            <p className="eyebrow">Hall {hall.num} · {hall.name}</p>
            <h1>{work.title} {work.titleAr && <span lang="ar" dir="rtl">{work.titleAr}</span>}</h1>
          </div>
        </div>
        <div className={s.stage}>
          <div className={`${g.artwork} ${s.detail}`}><Frame work={card} detail /></div>
        </div>
        <section className={s.details} aria-labelledby="about-work">
          <div>
            <p className="eyebrow" id="about-work">About the work</p>
            {text ? <p className={s.text}>{text}</p> : <p className={s.text}>A full description is on its way.</p>}
            {links.length > 0 && (
              <div className={s.actions}>
                {links.map(([k, label]) => (
                  <a key={k} href={work.links[k]} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>
                ))}
              </div>
            )}
          </div>
          <dl className={s.facts}>
            {plaqueFields(work).map(({ label, value }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>
        {work.images.length > 1 && (
          <section className={s.more} aria-label="More views">
            {work.images.slice(1).map((src) => <img key={src} src={src} alt={`Another view of ${work.title}`} loading="lazy" />)}
          </section>
        )}
        <nav className={s.pager} aria-label="More works in this hall">
          {prev ? <Link href={`/gallery/${prev.slug}`}><span>← Previous work</span><strong>{prev.title}</strong></Link> : <span />}
          {next ? <Link href={`/gallery/${next.slug}`}><span>Next work →</span><strong>{next.title}</strong></Link> : <span />}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
