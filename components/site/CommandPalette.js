'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const OPEN_EVENT = 'palette:open';
export const openPalette = () => window.dispatchEvent(new Event(OPEN_EVENT));

export default function CommandPalette({ commands }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((v) => !v); }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(OPEN_EVENT, onOpen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    requestAnimationFrame(() => inputRef.current?.focus());
    const trap = (e) => {
      if (e.key !== 'Tab' || !panelRef.current) return;
      const els = [...panelRef.current.querySelectorAll('a,input')];
      const first = els[0], last = els.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', trap);
    return () => document.removeEventListener('keydown', trap);
  }, [open]);

  if (!open) return null;
  const q = query.trim().toLowerCase();
  const shown = commands.filter((c) => c.label.toLowerCase().includes(q));
  const close = () => setOpen(false);
  return (
    <div className="palette-overlay" role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="palette">
        <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jump to a page or a work…" aria-label="Search pages and works" />
        <ul>
          {shown.map((c) => (
            <li key={c.href}>
              {c.download
                ? <a href={c.href} download={c.download} onClick={close}><span>{c.label}</span>{c.hint && <small>{c.hint}</small>}</a>
                : <Link href={c.href} onClick={close}><span>{c.label}</span>{c.hint && <small>{c.hint}</small>}</Link>}
            </li>
          ))}
        </ul>
        {!shown.length && <p className="palette-empty">Nothing matches “{query}”.</p>}
      </div>
    </div>
  );
}
