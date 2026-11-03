// Pure geometry and storage helpers for the gallery corridor.

export function corridorLayout(groups, { frameW, largeW, gap, hallGap }) {
  const items = [];
  const halls = [];
  let end = 0;
  for (const { hall, works } of groups) {
    let x = end + hallGap;
    halls.push({ id: hall.id, x });
    works.forEach((w, i) => {
      if (i > 0) x += gap;
      const width = w.frame === 'large' ? largeW : frameW;
      items.push({ slug: w.slug, hallId: hall.id, x, width });
      x += width;
    });
    end = x;
  }
  return { items, halls, length: end };
}

// The visitor stands at `progress * length` along the corridor (that point sits at the viewport centre).
export function hallAtProgress(layout, progress) {
  const at = progress * layout.length;
  let current = layout.halls[0]?.id;
  for (const h of layout.halls) if (at >= h.x) current = h.id;
  return current;
}

export const POSITION_KEY = 'gallery:progress';

export function savePosition(storage, progress) {
  try { storage.setItem(POSITION_KEY, String(progress)); } catch { /* storage full or blocked: losing the spot is fine */ }
}

export function readPosition(storage) {
  let raw;
  try { raw = storage.getItem(POSITION_KEY); } catch { return null; }
  if (raw == null) return null;
  const n = Number.parseFloat(raw);
  if (Number.isNaN(n)) return null;
  return Math.min(1, Math.max(0, n));
}

export function shouldUseAtmosphere({ reducedMotion, viewportW, webgl, saveData }) {
  return !reducedMotion && viewportW >= 768 && webgl && !saveData;
}
