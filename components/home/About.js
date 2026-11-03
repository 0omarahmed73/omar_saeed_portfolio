import portfolio from '@/content/portfolio.json';
import s from './about.module.css';

export default function About() {
  const { about, skills, timeline } = portfolio;
  // The last three words of the heading are drawn in outline, like the gallery's "The Collected / Works".
  const words = about.heading.split(' ');
  const solid = words.slice(0, -3).join(' ');
  const outlined = words.slice(-3).join(' ');
  return (
    <section id="about" className={`wrap ${s.about}`} aria-labelledby="about-title">
      {about.photo && <img className={s.photo} src={about.photo} alt="Omar A. Saeed" width="320" height="400" />}
      <div className={s.body}>
        <p className="eyebrow">About</p>
        <h2 id="about-title" className={s.title}>{solid} <i className="outline">{outlined}</i></h2>
        {about.paragraphs.map((t) => <p key={t} className={s.lede}>{t}</p>)}
        <div className={s.grid}>
          <div>
            <h3 className={s.label}>Craft</h3>
            {Object.entries(skills).map(([group, list]) => (
              <p key={group} className={s.line}><b>{group}</b> — {list.join(', ')}</p>
            ))}
          </div>
          <div>
            <h3 className={s.label}>Path</h3>
            {timeline.map((t) => (
              <p key={t.title} className={s.line}><b>{t.when}</b> · {t.title}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
