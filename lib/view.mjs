// The projects page state that lives in the URL: which view (grid or museum) and which hall is filtered.

const VIEWS = ['grid', 'museum'];
const params = (search) => new URLSearchParams(search || '');

export function readView(search, stored) {
  const v = params(search).get('view');
  if (VIEWS.includes(v)) return v;
  return VIEWS.includes(stored) ? stored : 'grid';
}

export function readHall(search, hallIds) {
  const h = params(search).get('hall');
  return hallIds.includes(h) ? h : 'all';
}

export function writeQuery({ view, hall }) {
  const p = new URLSearchParams();
  if (view === 'museum') p.set('view', 'museum');
  if (hall && hall !== 'all') p.set('hall', hall);
  const q = p.toString();
  return q ? `?${q}` : '';
}
