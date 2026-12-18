'use client';

import { useEffect, useLayoutEffect } from 'react';
import { canUseWebGL, prefersReducedMotion } from '@/lib/webgl';

// Loads three.js after the page is up and hands the grid to the night-sky scene. Without WebGL, with reduced
// motion, or on a device that cannot keep up, it does nothing and the plain grid stays.
export default function SkyLayer({ list, api, hall }) {
  useEffect(() => {
    if (!list.current || prefersReducedMotion() || !canUseWebGL()) return;
    let scene = null;
    let cancelled = false;
    Promise.all([import('three'), import('./sky-scene')]).then(([THREE, { createSkyScene }]) => {
      if (cancelled || !list.current) return;
      scene = createSkyScene({ THREE, list: list.current, onFail: () => { api.current = null; } });
      api.current = scene;
    });
    return () => {
      cancelled = true;
      scene?.dispose();
      api.current = null;
    };
  }, [list, api]);

  // A filter changed which cards show: let the planes glide to the new layout before the browser paints it.
  useLayoutEffect(() => { api.current?.relayout(); }, [hall, api]);

  return null;
}
