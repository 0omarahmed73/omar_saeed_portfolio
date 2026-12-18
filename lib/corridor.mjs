// Pure storage helpers for the museum view: which hall filter was on, and how far along the corridor the visitor stood.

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
