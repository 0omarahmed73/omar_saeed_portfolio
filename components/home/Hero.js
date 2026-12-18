import CodeEye from '@/components/brand/CodeEye';
import s from './hero.module.css';

// The code-eye mark builds itself once (O, brackets, cursor), then the name. CSS only, so it needs no JavaScript.
export default function Hero() {
  return (
    <section className={`sky ${s.hero}`} aria-labelledby="hero-name">
      <CodeEye className={s.mark} title="Omar A. Saeed's mark: code brackets around the letter O, with a cursor beneath" />
      <h1 id="hero-name" className={s.name}>Omar A. <i className="outline">Saeed</i></h1>
      <p className={s.nameAr} lang="ar" dir="rtl">عمر أ. سعيد</p>
      <p className={s.role}>Odoo and full stack web developer</p>
    </section>
  );
}
