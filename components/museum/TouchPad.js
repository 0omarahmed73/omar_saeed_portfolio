'use client';

import { useRef } from 'react';
import s from './museum.module.css';

const TRAVEL = 34; // px the knob can move away from the centre
const DEAD = 0.15; // pushes smaller than this do nothing
const DOUBLE_TAP_MS = 320;

const tick = () => { try { navigator.vibrate?.(8); } catch { /* not supported */ } };

// The touch controller, laid out like a game pad: a stick on the left (up and down walk, left and right turn
// the view, which stays turned; a double tap looks down the hall again) and on the right a gold Open button
// with a smaller Next hall button beside it. onStick(x, y, held) gets -1..1 on both axes; y is negative when pushed up.
export default function TouchPad({ onStick, onLookAhead, onOpen, onNextHall, openLabel }) {
  const base = useRef(null);
  const knob = useRef(null);
  const finger = useRef(null);
  const lastTap = useRef(0);

  const move = (e) => {
    const r = base.current.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > TRAVEL) { dx *= TRAVEL / len; dy *= TRAVEL / len; }
    knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
    const m = Math.min(1, len / TRAVEL);
    const k = m < DEAD ? 0 : (m - DEAD) / (1 - DEAD) / m;
    onStick((dx / TRAVEL) * k, (dy / TRAVEL) * k, true);
  };
  const down = (e) => {
    if (finger.current !== null) return;
    finger.current = e.pointerId;
    const now = performance.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) { lastTap.current = 0; tick(); onLookAhead(); } else lastTap.current = now;
    base.current.setPointerCapture(e.pointerId);
    base.current.dataset.active = '';
    move(e);
  };
  const up = (e) => {
    if (e.pointerId !== finger.current) return;
    finger.current = null;
    delete base.current.dataset.active;
    knob.current.style.transform = '';
    onStick(0, 0, false);
  };

  return (
    <div className={s.pad} onClick={(e) => e.stopPropagation()} onPointerMove={(e) => e.stopPropagation()}>
      <div ref={base} className={s.stick} aria-hidden="true" onPointerDown={down} onPointerMove={(e) => e.pointerId === finger.current && move(e)} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
        <svg viewBox="0 0 120 120"><path d="M54 21l6-6 6 6M54 99l6 6 6-6M21 54l-6 6 6 6M99 54l6 6-6 6" /></svg>
        <span ref={knob} className={s.knob} />
      </div>
      <div className={s.actions}>
        <button type="button" className={s.hallBtn} aria-label="Next hall" title="Next hall" onClick={() => { tick(); onNextHall(); }}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4.5 13 10l-8 5.5zM15.5 4.5v11" /></svg>
        </button>
        <button type="button" className={s.openBtn} aria-label={`Open ${openLabel}`} onClick={() => { tick(); onOpen(); }}>Open</button>
      </div>
    </div>
  );
}
