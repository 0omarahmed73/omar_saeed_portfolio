'use client';

// GSAP + ScrollTrigger are loaded on demand so they stay out of the first-load bundle.
let ready = null;
export function loadMotion() {
  if (!ready) {
    ready = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => {
      const gsap = g.gsap || g.default;
      gsap.registerPlugin(st.ScrollTrigger);
      return { gsap, ScrollTrigger: st.ScrollTrigger };
    });
  }
  return ready;
}
