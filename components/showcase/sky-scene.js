// The night-sky layer: draws each project cover as a plane exactly over its HTML card (1 world unit = 1 CSS px),
// bending with scroll speed; the hovered or focused one tilts toward the pointer (see FRAG). The DOM stays the real content; this only paints.
import { cameraDistance, rectToPlane, scrollVelocity } from '@/lib/sky-math.mjs';

const FOV = 35;
const SLOW_FRAME_MS = 45;

const VERT = /* glsl */ `
  uniform float uVel; uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float bow = sin(uv.x * 3.14159);
    p.z += bow * uVel * uSize.x * 0.11;
    p.y += bow * uVel * 0.035;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

// Hover: the card tilts toward the pointer (in frame()), the cover zooms a touch and slides against it,
// a soft glare follows the pointer and the rounded edge lights up in gold.
const FRAG = /* glsl */ `
  uniform sampler2D uTex; uniform float uVel; uniform float uHover; uniform float uAlpha; uniform vec2 uSize; uniform vec2 uMouse;
  varying vec2 vUv;
  float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  void main() {
    float d = distance(vUv * uSize, uMouse * uSize);
    vec2 uv = 0.5 + (vUv - 0.5) / (1.0 + 0.06 * uHover) - (uMouse - 0.5) * 0.035 * uHover;
    vec3 add = lin(vec3(0.95, 0.92, 0.83)) * exp(-pow(d / (uSize.x * 0.28), 2.0)) * 0.07 * uHover;
    float sd = box((vUv - 0.5) * uSize, uSize * 0.5, 10.0);
    float edge = smoothstep(-2.5, -1.2, sd) * (1.0 - smoothstep(-1.2, 0.0, sd));
    add += lin(vec3(0.96, 0.84, 0.43)) * edge * uHover * 0.55;

    uv = clamp(uv, 0.0, 1.0);
    float s = uVel * 0.012;
    vec3 col = vec3(texture2D(uTex, uv + vec2(0.0, s)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(0.0, s)).b);
    vec3 night = vec3(0.004, 0.013, 0.05);
    col = mix(mix(col, night, 0.16) * 0.9, col, uHover) + add;
    gl_FragColor = vec4(col, (1.0 - smoothstep(-1.0, 0.0, sd)) * uAlpha);
    #include <colorspace_fragment>
  }`;

const STAR_VERT = /* glsl */ `
  uniform float uScroll; uniform float uSpan; uniform float uPx;
  attribute float aSize; attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vec3 p = position;
    float depth = -p.z / 900.0;
    p.y = mod(p.y + uScroll * (0.55 - depth * 0.35) + uSpan * 0.5, uSpan) - uSpan * 0.5;
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uPx;
    gl_Position = projectionMatrix * mv;
  }`;

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.1, d) * 0.85);
    #include <colorspace_fragment>
  }`;

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function createSkyScene({ THREE, list, onFail }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'sky-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  document.documentElement.classList.add('has-sky');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 6000);
  const geo = new THREE.PlaneGeometry(1, 1, 24, 16);
  const items = new Map();
  let vw = 0, vh = 0;

  // Stars: a few hundred points behind the planes, drifting with scroll at depth-dependent speeds.
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3), starSize = new Float32Array(starCount), starColor = new Float32Array(starCount * 3);
  const palette = [new THREE.Color('#F2EBD3'), new THREE.Color('#B9C9E4'), new THREE.Color('#F2C94C')];
  const starMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, transparent: true, depthWrite: false,
    uniforms: { uScroll: { value: 0 }, uSpan: { value: 2000 }, uPx: { value: 1 } },
  });
  const starGeo = new THREE.BufferGeometry();
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);
  function seedStars() {
    const span = vh * 1.6;
    for (let i = 0; i < starCount; i++) {
      const z = -150 - Math.random() * 750;
      const spread = 1 + -z / cameraDistance(vh, FOV);
      starPos.set([(Math.random() - 0.5) * vw * spread, (Math.random() - 0.5) * span, z], i * 3);
      starSize[i] = 1.2 + Math.random() * 1.8;
      const c = palette[i % 9 === 0 ? 2 : i % 2];
      starColor.set([c.r, c.g, c.b], i * 3);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColor, 3));
    starMat.uniforms.uSpan.value = span;
  }

  function resize() {
    vw = innerWidth; vh = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, vw < 768 ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.position.set(0, 0, cameraDistance(vh, FOV));
    camera.updateProjectionMatrix();
    starMat.uniforms.uPx.value = dpr;
    seedStars();
    wake();
  }

  // Covers come from the DOM <img> itself, so nothing downloads twice.
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { loadTexture(e.target.__sky); near.unobserve(e.target); }
  }, { rootMargin: '100% 0px' });

  function loadTexture(item) {
    if (!item || item.texture || !item.img) return;
    const ready = () => {
      if (disposed || item.texture) return;
      const t = new THREE.Texture(item.img);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
      item.texture = t;
      item.uniforms.uTex.value = t;
      item.mesh.visible = true;
      wake();
    };
    if (item.img.complete && item.img.naturalWidth) ready();
    else item.img.addEventListener('load', ready, { once: true });
  }

  function addItem(link) {
    const media = link.querySelector('[data-cover]')?.parentElement;
    const img = link.querySelector('img[data-cover]');
    if (!media || !img) return null;
    const uniforms = {
      uTex: { value: null }, uVel: { value: 0 }, uHover: { value: 0 }, uAlpha: { value: 0 }, uSize: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    };
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false }));
    mesh.visible = false;
    scene.add(mesh);
    const item = { link, media, img, mesh, uniforms, texture: null, shown: false, last: null, ox: 0, oy: 0, alpha: 0, hover: 0, hoverTarget: 0, mx: 0.5, my: 0.5, launch: 0 };
    media.__sky = item;
    near.observe(media);
    return item;
  }

  function sync() {
    const seen = new Set();
    for (const link of list.querySelectorAll('a[data-work]')) {
      const slug = link.dataset.work;
      seen.add(slug);
      if (!items.has(slug)) { const it = addItem(link); if (it) items.set(slug, it); }
    }
    for (const [slug, it] of items) if (!seen.has(slug)) removeItem(slug, it);
  }

  function removeItem(slug, it) {
    near.unobserve(it.media);
    scene.remove(it.mesh);
    it.mesh.material.dispose();
    it.texture?.dispose();
    delete it.link.dataset.gl;
    items.delete(slug);
  }

  // Layout changed under us (a filter): planes glide from where they were to their new cards (FLIP).
  function relayout() {
    sync();
    const sy = scrollY;
    for (const it of items.values()) {
      const r = it.media.getBoundingClientRect();
      if (!r.width || !it.last) continue;
      it.ox = it.last.x + it.ox - r.left;
      it.oy = it.last.y + it.oy - (r.top + sy);
    }
    wake();
  }

  // Pointer and keyboard: the hovered or focused card comes alive where the pointer is (the centre for keyboard focus).
  const itemFrom = (target) => {
    const link = target.closest?.('a[data-work]');
    return link ? items.get(link.dataset.work) : null;
  };
  let hovered = null;
  const onMove = (e) => {
    const it = itemFrom(e.target);
    if (hovered && hovered !== it) hovered.hoverTarget = 0;
    hovered = it;
    if (it) {
      const r = it.media.getBoundingClientRect();
      it.mx = (e.clientX - r.left) / r.width;
      it.my = 1 - (e.clientY - r.top) / r.height;
      if (it.hover < 0.02) it.uniforms.uMouse.value.set(it.mx, it.my);
      it.hoverTarget = 1;
    }
    wake();
  };
  const onLeave = () => { if (hovered) hovered.hoverTarget = 0; hovered = null; wake(); };
  const onFocus = (e) => { const it = itemFrom(e.target); if (it) { it.mx = it.my = 0.5; it.hoverTarget = 1; wake(); } };
  const onBlur = (e) => { const it = itemFrom(e.target); if (it && it !== hovered) { it.hoverTarget = 0; wake(); } };
  list.addEventListener('pointermove', onMove);
  list.addEventListener('pointerleave', onLeave);
  list.addEventListener('focusin', onFocus);
  list.addEventListener('focusout', onBlur);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', resize);

  // The loop sleeps when nothing moves, so an idle page costs nothing.
  let raf = 0, last = 0, awakeUntil = 0, lastSy = scrollY, vel = 0, inView = true, disposed = false;
  let frames = 0, frameTotal = 0;
  const seenView = new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); });
  seenView.observe(list);

  function wake() {
    awakeUntil = performance.now() + 450;
    if (!raf && !disposed) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const sy = scrollY;
    vel = damp(vel, scrollVelocity(sy - lastSy), 10, dt);
    lastSy = sy;
    let moving = Math.abs(vel) > 0.002;

    if (inView) {
      for (const it of items.values()) {
        const r = it.media.getBoundingClientRect();
        const visible = r.width > 0;
        if (visible) it.last = { x: r.left, y: r.top + sy, w: r.width, h: r.height };
        if (!it.last) continue;
        it.ox = damp(it.ox, 0, 7, dt);
        it.oy = damp(it.oy, 0, 7, dt);
        if (Math.abs(it.ox) < 0.3) it.ox = 0;
        if (Math.abs(it.oy) < 0.3) it.oy = 0;
        it.alpha = damp(it.alpha, visible && it.texture ? 1 : 0, 8, dt);
        it.hover = damp(it.hover, it.hoverTarget, 7, dt);
        const p = rectToPlane({ left: it.last.x + it.ox, top: it.last.y - sy + it.oy, width: it.last.w, height: it.last.h }, vw, vh);
        let scale = 1 + it.hover * 0.03;
        const mouse = it.uniforms.uMouse.value;
        mouse.set(damp(mouse.x, it.mx, 10, dt), damp(mouse.y, it.my, 10, dt));
        const tilt = it.launch ? 0 : it.hover;
        it.mesh.rotation.set(-(mouse.y - 0.5) * 0.18 * tilt, (mouse.x - 0.5) * 0.24 * tilt, 0);
        if (it.launch) {
          // Open a project: the plane grows toward the middle of the screen while the night veil falls.
          const t = Math.min(1, (now - it.launch) / 420);
          const e = 1 - Math.pow(1 - t, 3);
          p.x *= 1 - e; p.y *= 1 - e;
          scale *= 1 + e * (Math.min(vw * 0.8 / p.w, vh * 0.7 / p.h) - 1);
          moving = true;
        }
        it.mesh.position.set(p.x, p.y, 0);
        it.mesh.scale.set(p.w * scale, p.h * scale, 1);
        it.uniforms.uSize.value.set(p.w * scale, p.h * scale);
        it.uniforms.uVel.value = vel;
        it.uniforms.uHover.value = it.hover;
        it.uniforms.uAlpha.value = it.alpha;
        it.mesh.visible = !!it.texture && it.alpha > 0.005;
        if (it.ox || it.oy || Math.abs(it.alpha - (visible && it.texture ? 1 : 0)) > 0.004 || Math.abs(it.hover - it.hoverTarget) > 0.004 || Math.abs(mouse.x - it.mx) + Math.abs(mouse.y - it.my) > 0.002) moving = true;
      }
    }
    starMat.uniforms.uScroll.value = sy;
    renderer.render(scene, camera);

    // The covers are drawn now: hide the DOM images underneath (they stay for layout).
    for (const it of items.values()) {
      if (it.texture && !it.shown && it.alpha > 0.5) { it.shown = true; it.link.dataset.gl = 'ready'; }
    }

    // A device that cannot keep up gets the plain grid instead.
    if (frames < 60) {
      frames++;
      frameTotal += dt * 1000;
      if (frames === 60 && frameTotal / 60 > SLOW_FRAME_MS) { dispose(); onFail?.(); return; }
    }
    if (moving || now < awakeUntil) raf = requestAnimationFrame(frame);
  }

  canvas.addEventListener('webglcontextlost', () => { dispose(); onFail?.(); });

  function launch(slug) {
    const it = items.get(slug);
    if (!it || !it.texture) return;
    it.launch = performance.now();
    wake();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    near.disconnect();
    seenView.disconnect();
    list.removeEventListener('pointermove', onMove);
    list.removeEventListener('pointerleave', onLeave);
    list.removeEventListener('focusin', onFocus);
    list.removeEventListener('focusout', onBlur);
    removeEventListener('scroll', wake);
    removeEventListener('resize', resize);
    for (const [slug, it] of items) removeItem(slug, it);
    geo.dispose();
    starGeo.dispose();
    starMat.dispose();
    renderer.dispose();
    canvas.remove();
    if (!document.querySelector('.sky-canvas')) document.documentElement.classList.remove('has-sky');
  }

  sync();
  resize();
  return { sync, relayout, launch, dispose };
}
