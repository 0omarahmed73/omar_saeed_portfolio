import s from './gallery.module.css';

// A framed work: spotlight, dark wood frame, bevel and cream mat around the screenshot (or a titled card when there is none).
export default function Frame({ work, detail = false }) {
  const img = work.image;
  return (
    <>
      <div className={s.spotlight} aria-hidden="true" />
      <div className={s.woodFrame}>
        <div className={s.bevel}>
          <div className={s.mat}>
            {img ? (
              <img className={s.shot} src={detail ? img.src : img.src800} alt={detail ? `Screenshot of ${work.title}` : ''} width={detail ? 1440 : 800} height={detail ? 900 : 500} loading={detail ? 'eager' : 'lazy'} decoding="async" />
            ) : (
              <div className={s.placeholder}><span>{work.title}</span></div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
