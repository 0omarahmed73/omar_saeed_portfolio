import Link from 'next/link';
import { getFeaturedCards } from '@/lib/works.mjs';
import WorkGrid from '@/components/showcase/WorkGrid';
import s from './featured.module.css';

export default function FeaturedWork() {
  return (
    <section id="work" className={`wrap ${s.section}`} aria-labelledby="work-title">
      <h2 id="work-title" className={s.heading}>Selected <i className="outline">projects</i></h2>
      <WorkGrid works={getFeaturedCards()} />
      <div className={s.more}>
        <Link href="/gallery" className="pill pill-solid">All projects</Link>
        <Link href="/gallery?view=museum" className="pill">Walk the museum</Link>
      </div>
    </section>
  );
}
