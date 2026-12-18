// The museum: a corridor with every project framed on its walls. Scroll walks it, the pointer looks around,
// and the touch stick turns the view toward a wall (setYaw), where it stays until turned back.
// Pure three.js, driven by Museum.js; it never touches the page layout.

const STEP = 1.7;   // distance between frames along the corridor
const HALF = 2.95;  // half the corridor width
const H = 4.2;      // wall height
const START = 4;    // camera z at progress 0
const MAX_YAW = 1.4; // the stick turns the view at most this far (~80°), about square to a wall; keep in step with Museum.js

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function canvasTexture(THREE, w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createMuseumScene({ THREE, Reflector, canvas, works, halls, reflective, font }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050d1f');
  scene.fog = new THREE.Fog('#050d1f', 9, 32);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 80);
  const length = works.length * STEP + 8;
  const walk = length - 9;
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };

  scene.add(new THREE.HemisphereLight('#b9c9e4', '#0b1e3f', 1.7));
  const lamp = new THREE.PointLight('#f5d76e', 22, 11, 1.3);
  scene.add(lamp);

  const floorGeo = keep(new THREE.PlaneGeometry(HALF * 2, length + 10));
  if (reflective) {
    const mirror = new Reflector(floorGeo, { textureWidth: innerWidth * 0.6, textureHeight: innerHeight * 0.6, color: 0x4a5878 });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.z = -length / 2 + 4;
    scene.add(mirror);
    disposables.push(mirror.getRenderTarget(), mirror.material);
  }
  const sheen = new THREE.Mesh(floorGeo, keep(new THREE.MeshStandardMaterial({ color: '#081631', transparent: reflective, opacity: reflective ? 0.84 : 1, roughness: reflective ? 0.55 : 0.35, metalness: 0.25 })));
  sheen.rotation.x = -Math.PI / 2;
  sheen.position.set(0, 0.003, -length / 2 + 4);
  scene.add(sheen);

  const wallGeo = keep(new THREE.PlaneGeometry(length + 10, H));
  const wallMat = keep(new THREE.MeshStandardMaterial({ color: '#1a3d70', roughness: 0.9 }));
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.rotation.y = -side * Math.PI / 2;
    wall.position.set(side * (HALF + 0.02), H / 2, -length / 2 + 4);
    scene.add(wall);
  }
  const ceiling = new THREE.Mesh(floorGeo, keep(new THREE.MeshBasicMaterial({ color: '#040b1a' })));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, H, -length / 2 + 4);
  scene.add(ceiling);

  // Stars painted on the ceiling, after The Starry Night.
  const starCount = 900;
  const starPos = new Float32Array(starCount * 3), starCol = new Float32Array(starCount * 3);
  const palette = [new THREE.Color('#F2EBD3'), new THREE.Color('#B9C9E4'), new THREE.Color('#F2C94C')];
  for (let i = 0; i < starCount; i++) {
    starPos.set([(Math.random() * 2 - 1) * HALF, H - 0.015, 6 - Math.random() * (length + 6)], i * 3);
    const c = palette[i % 7 === 0 ? 2 : i % 2];
    starCol.set([c.r, c.g, c.b], i * 3);
  }
  const starGeo = keep(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  scene.add(new THREE.Points(starGeo, keep(new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }))));

  const glow = keep(canvasTexture(THREE, 256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(245,215,110,.55)'); r.addColorStop(0.45, 'rgba(242,201,76,.16)'); r.addColorStop(1, 'rgba(242,201,76,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  }));
  const poolGeo = keep(new THREE.PlaneGeometry(3, 3.6));
  const poolMat = keep(new THREE.MeshBasicMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
  const frameMat = keep(new THREE.MeshStandardMaterial({ color: '#0a1530', metalness: 0.55, roughness: 0.35 }));
  const matMat = keep(new THREE.MeshStandardMaterial({ color: '#ece5cc', roughness: 1 }));
  const blank = keep(new THREE.MeshBasicMaterial({ color: '#163a6b', toneMapped: false }));
  const loader = new THREE.TextureLoader();

  const frames = [];
  const hallStart = {};
  works.forEach((w, i) => {
    const side = i % 2 ? 1 : -1;
    const z = -i * STEP - 3;
    const big = w.frame === 'large' ? 1.18 : 1;
    const iw = 1.6 * big, ih = 1.0 * big;
    const g = new THREE.Group();
    const frame = new THREE.Mesh(keep(new THREE.BoxGeometry(iw + 0.44, ih + 0.44, 0.08)), frameMat);
    const mat = new THREE.Mesh(keep(new THREE.PlaneGeometry(iw + 0.26, ih + 0.26)), matMat);
    mat.position.z = 0.041;
    const img = new THREE.Mesh(keep(new THREE.PlaneGeometry(iw, ih)), blank);
    img.position.z = 0.043;
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.position.set(0, 0.5, -0.035);
    g.add(pool, frame, mat, img);
    g.position.set(side * (HALF - 0.04), 1.75, z);
    g.rotation.y = -side * Math.PI / 2;
    scene.add(g);
    const item = { work: w, z, img, loaded: false, progress: Math.min(1, Math.max(0, (START - (z + 2.2)) / walk)), focusPos: new THREE.Vector3(side * (HALF - 1.75), 1.75, z), lookAt: new THREE.Vector3(side * HALF, 1.75, z) };
    img.userData.item = item;
    frames.push(item);

    if (!(w.hall in hallStart)) {
      hallStart[w.hall] = item.progress;
      const hall = halls.find((h) => h.id === w.hall);
      const sign = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.4, 0.6)), keep(new THREE.MeshBasicMaterial({ toneMapped: false, map: keep(canvasTexture(THREE, 960, 240, (c, cw, chh) => {
        c.fillStyle = '#0B1E3F'; c.fillRect(0, 0, cw, chh);
        c.strokeStyle = '#2E5C99'; c.lineWidth = 6; c.strokeRect(3, 3, cw - 6, chh - 6);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#F2EBD3'; c.font = `600 64px ${font}`;
        c.fillText(hall?.name || w.hall, cw / 2, chh * 0.4);
        c.fillStyle = '#F2C94C'; c.font = `300 40px ${font}`;
        c.fillText(hall?.nameAr || '', cw / 2, chh * 0.76);
      })) })));
      sign.position.set(0, 3.4, z + 1.6);
      scene.add(sign);
    }
  });
  const targets = frames.map((f) => f.img);

  // Screenshots load nearest-first as the camera walks.
  function loadNear(camZ) {
    for (const f of frames) {
      if (f.loaded || f.z > camZ + 3 || f.z < camZ - 16) continue;
      f.loaded = true;
      loader.load(f.work.image?.src800 || '', (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        f.img.material = keep(new THREE.MeshBasicMaterial({ map: keep(t), toneMapped: false }));
        dirty = true;
      });
    }
  }

  let progress = 0, px = 0, py = 0, yaw = 0, focused = null, dirty = true;
  const camPos = new THREE.Vector3(0, 1.6, START), look = new THREE.Vector3(0, 1.6, START - 5);
  const goalPos = new THREE.Vector3(), goalLook = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const seen = new THREE.Vector3();

  function update(dt) {
    if (focused) {
      goalPos.copy(focused.focusPos);
      goalLook.copy(focused.lookAt);
    } else {
      const z = START - progress * walk;
      goalPos.set(px * 0.5, 1.6, z);
      // Look 5 units ahead, swung by the pointer and turned by the stick (yaw, radians, + is right).
      const dx = px * 1.7, dz = -5;
      goalLook.set(goalPos.x + dx * Math.cos(yaw) - dz * Math.sin(yaw), 1.6 - py * 0.5, z + dx * Math.sin(yaw) + dz * Math.cos(yaw));
    }
    const k = focused ? 4 : 6;
    camPos.set(damp(camPos.x, goalPos.x, k, dt), damp(camPos.y, goalPos.y, k, dt), damp(camPos.z, goalPos.z, k, dt));
    look.set(damp(look.x, goalLook.x, k, dt), damp(look.y, goalLook.y, k, dt), damp(look.z, goalLook.z, k, dt));
    camera.position.copy(camPos);
    camera.lookAt(look);
    lamp.position.set(camPos.x, 3.2, camPos.z - 2.5);
    loadNear(camPos.z);
    const moving = camPos.distanceToSquared(goalPos) > 1e-6 || look.distanceToSquared(goalLook) > 1e-6;
    return moving || dirty;
  }

  function render() {
    renderer.render(scene, camera);
    dirty = false;
  }

  return {
    walkLength: walk,
    setProgress(p) { progress = Math.min(1, Math.max(0, p)); },
    setPointer(x, y) { px = x; py = y; },
    setYaw(a) { yaw = Math.max(-MAX_YAW, Math.min(MAX_YAW, a)); },
    // The frame under a point of the canvas, as a work card, or null.
    pick(nx, ny) {
      ndc.set(nx, ny);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObjects(targets, false)[0]?.object.userData.item.work ?? null;
    },
    // The nearby frame closest to the middle of the screen (what you face after turning toward a wall), or null.
    facing() {
      let best = null, bestX = 0.7;
      for (const f of frames) {
        if (camera.position.distanceTo(f.lookAt) > 6.5) continue;
        seen.copy(f.lookAt).project(camera);
        if (seen.z > 1 || Math.abs(seen.y) > 0.9 || Math.abs(seen.x) >= bestX) continue;
        bestX = Math.abs(seen.x);
        best = f;
      }
      return best?.work ?? null;
    },
    focus(slug) { focused = frames.find((f) => f.work.slug === slug) ?? null; },
    progressOf(slug) { return frames.find((f) => f.work.slug === slug)?.progress ?? 0; },
    hallProgress(hallId) { return hallStart[hallId] ?? 0; },
    resize(w, h) {
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, reflective ? 1.75 : 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirty = true;
    },
    update,
    render,
    dispose() {
      for (const d of disposables) d.dispose?.();
      renderer.dispose();
    },
  };
}
