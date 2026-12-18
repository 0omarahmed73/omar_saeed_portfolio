import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/site/SiteFooter';
import { allSlugs, getWork, getCard, getNeighbours } from '@/lib/works.mjs';
import { plaqueFields } from '@/lib/works-core.mjs';
import s from './work.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => allSlugs().map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const work = getWork((await params).slug);
  if (!work) return {};
  return { title: `${work.title} · Omar A. Saeed`, description: work.summary || undefined };
}

const LINKS = [['live', 'Visit live site'], ['store', 'Odoo App Store'], ['play', 'Google Play'], ['source', 'Source code'], ['apk', 'Download APK']];

export default async function WorkPage({ params }) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();
  const card = getCard(slug);
  const { prev, next } = getNeighbours(slug);
  const links = LINKS.filter(([k]) => work.links?.[k]);
  const text = work.description || work.summary;

  return (
    <>
      <main id="main" className={s.page}>
        <header className={`sky ${s.heading}`}>
          <div className="wrap">
            <Link href="/gallery" className={s.back}>Back to projects</Link>
            <h1>{work.title} {work.titleAr && <span lang="ar" dir="rtl">{work.titleAr}</span>}</h1>
          </div>
        </header>
        {card.image && (
          <div className={`wrap ${s.stage}`}>
            <img className={s.cover} src={card.image.src} alt={`Screenshot of ${work.title}`} width="1440" height="900" fetchPriority="high" />
          </div>
        )}
        <section className={`wrap ${s.details}`} aria-labelledby="about-work">
          <div>
            <h2 id="about-work" className="sr-only">About the work</h2>
            <p className={s.text}>{text || 'A full description is on its way.'}</p>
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
          <section className={`wrap ${s.more}`} aria-label="More views">
            {work.images.slice(1).map((src) => <img key={src} src={src} alt={`Another view of ${work.title}`} loading="lazy" decoding="async" />)}
          </section>
        )}
        <nav className={s.pager} aria-label="More projects of this type">
          {prev ? <Link href={`/gallery/${prev.slug}`}><span>Previous</span><strong>{prev.title}</strong></Link> : <span />}
          {next ? <Link href={`/gallery/${next.slug}`}><span>Next</span><strong>{next.title}</strong></Link> : <span />}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
