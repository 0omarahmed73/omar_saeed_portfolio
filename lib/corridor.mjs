// Pure storage helpers for the gallery corridor: which hall the visitor stood in, and how far along its rail.

export const POSITION_KEY = 'gallery:position';

export function savePosition(storage, { hall, progress }) {
  try { storage.setItem(POSITION_KEY, JSON.stringify({ hall, progress })); } catch { /* storage full or blocked: losing the spot is fine */ }
}

export function readPosition(storage, hallIds) {
  let saved;
  try { saved = JSON.parse(storage.getItem(POSITION_KEY)); } catch { return null; }
  if (!saved || typeof saved !== 'object' || !hallIds.includes(saved.hall)) return null;
  const n = Number(saved.progress);
  return { hall: saved.hall, progress: Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0 };
}

const NEAR = 80;

// Where the rail should scroll to show the next (dir 1) or previous (dir -1) frame centred; null when there is none.
// frames: [{ left, width }] relative to the rail; rail: { scrollLeft, clientWidth, scrollWidth }.
export function stepTarget(frames, { scrollLeft, clientWidth, scrollWidth }, dir) {
  const max = scrollWidth - clientWidth;
  const view = scrollLeft + clientWidth / 2;
  const ordered = dir > 0 ? frames : [...frames].reverse();
  for (const f of ordered) {
    const centre = f.left + f.width / 2;
    if (dir > 0 ? centre <= view + NEAR : centre >= view - NEAR) continue; // already (almost) centred
    const target = Math.min(max, Math.max(0, centre - clientWidth / 2));
    if (Math.abs(target - scrollLeft) > 1) return target;
  }
  return null;
}
