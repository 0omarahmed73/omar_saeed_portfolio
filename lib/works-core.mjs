// Pure helpers for the works collection. No framework imports, so they run under `node --test`.

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateWorks(works, halls, imageExists) {
  const errors = [];
  const hallIds = new Set(halls.map((h) => h.id));
  const seen = new Set();
  works.forEach((w, i) => {
    const at = `work #${i + 1} (${w.slug || 'no slug'})`;
    if (!w.slug) errors.push(`${at}: missing slug`);
    else if (!SLUG.test(w.slug)) errors.push(`${at}: invalid slug "${w.slug}"`);
    if (w.slug && seen.has(w.slug)) errors.push(`${at}: duplicate slug "${w.slug}"`);
    seen.add(w.slug);
    if (!w.title) errors.push(`${at}: missing title`);
    if (!hallIds.has(w.hall)) errors.push(`${at}: unknown hall "${w.hall}"`);
    if (!Array.isArray(w.medium) || w.medium.length === 0) errors.push(`${at}: empty medium`);
    if ('featured' in w && typeof w.featured !== 'boolean') errors.push(`${at}: featured must be true or false`);
    (w.images || []).forEach((p) => { if (!imageExists(p)) errors.push(`${at}: missing image ${p}`); });
  });
  return errors;
}

export function groupByHall(works, halls) {
  return [...halls]
    .sort((a, b) => a.order - b.order)
    .map((hall) => ({ hall, works: works.filter((w) => w.hall === hall.id) }));
}

// The works shown on the home page, in file order.
export const featuredOf = (works) => works.filter((w) => w.featured === true);

export function neighbours(works, slug) {
  const work = works.find((w) => w.slug === slug);
  if (!work) return { prev: null, next: null };
  const inHall = works.filter((w) => w.hall === work.hall);
  const i = inHall.indexOf(work);
  return { prev: inHall[i - 1] ?? null, next: inHall[i + 1] ?? null };
}

export function plaqueFields(work) {
  return [
    ['Client', work.client],
    ['Year', work.year == null ? '' : String(work.year)],
    ['Medium', (work.medium || []).join(' · ')],
    ['Role', work.role],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => ({ label, value }));
}

export function frameImage(work) {
  const src = work.images?.[0];
  if (!src) return null;
  return { src, src800: src.replace(/\.webp$/, '-800.webp') };
}

export function catalogueNumber(works, slug) {
  const i = works.findIndex((w) => w.slug === slug);
  return i < 0 ? '' : String(i + 1).padStart(2, '0');
}

// The plain, serialisable shape the gallery's client components receive.
export function toCard(work, no) {
  return {
    slug: work.slug,
    hall: work.hall,
    featured: work.featured === true,
    no,
    title: work.title,
    titleAr: work.titleAr || '',
    year: work.year == null ? '' : String(work.year),
    client: work.client || '',
    medium: (work.medium || []).join(' · '),
    summary: work.summary || '',
    frame: work.frame || 'normal',
    image: frameImage(work),
  };
}
