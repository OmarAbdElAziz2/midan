/* ميدان — مشهد ثلاثي الأبعاد للواجهة (three.js)
   Poster-first: الصورة تظهر أولًا، ثم يُحمَّل المشهد عند دخوله الشاشة. */
const host = document.querySelector('[data-hero3d]');
const poster = document.querySelector('[data-parallax]');

const SUBJECTS = [
  { name: 'الرياضيات', en: 'Maths', age: '6–8', tint: '#DCEBF4', ink: '#12547F', glyph: '#' },
  { name: 'العلوم', en: 'Science', age: '8–10', tint: '#E3F2EB', ink: '#2E8C6A', glyph: '△' },
  { name: 'العربية', en: 'Arabic', age: '6–8', tint: '#FBE7E2', ink: '#BE4A32', glyph: 'ع' },
  { name: 'الإنجليزية', en: 'English', age: '8–10', tint: '#FBF0D9', ink: '#A97A16', glyph: 'A' },
  { name: 'المنطق', en: 'Logic', age: '10–12', tint: '#E0F1F1', ink: '#1E7F86', glyph: '◈' }
];

const FORCE = new URLSearchParams(location.search).has('force3d');

function capable() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (FORCE) return true;
  if (navigator.connection && navigator.connection.saveData) return false;
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  return mem >= 4 && cores >= 4;
}

function cardTexture(THREE, s, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  const r = 44;
  x.clearRect(0, 0, w, h);
  // card body
  x.save();
  x.beginPath();
  x.moveTo(r, 0); x.lineTo(w - r, 0); x.quadraticCurveTo(w, 0, w, r);
  x.lineTo(w, h - r); x.quadraticCurveTo(w, h, w - r, h);
  x.lineTo(r, h); x.quadraticCurveTo(0, h, 0, h - r);
  x.lineTo(0, r); x.quadraticCurveTo(0, 0, r, 0);
  x.closePath();
  const g = x.createLinearGradient(0, 0, w * 0.4, h);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#F7EFE1');
  x.fillStyle = g; x.fill();
  x.clip();
  // tint band
  x.fillStyle = s.tint; x.fillRect(0, 0, w, h * 0.46);
  // glyph
  x.fillStyle = s.ink; x.font = '800 ' + Math.round(w * 0.34) + 'px Tajawal, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(s.glyph, w / 2, h * 0.24);
  // name
  x.fillStyle = '#0A2439'; x.font = '800 ' + Math.round(w * 0.13) + 'px Tajawal, sans-serif';
  x.fillText(s.name, w / 2, h * 0.66);
  x.fillStyle = '#54708A'; x.font = '600 ' + Math.round(w * 0.075) + 'px "Plex Arabic", sans-serif';
  x.fillText(s.age, w / 2, h * 0.78);
  // progress
  x.fillStyle = 'rgba(10,36,57,.10)'; x.fillRect(w * 0.16, h * 0.88, w * 0.68, 10);
  x.fillStyle = s.ink; x.fillRect(w * 0.16, h * 0.88, w * 0.42, 10);
  x.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  return tex;
}

async function build() {
  const THREE = await import('../vendor/three.min.js');
  const canvas = host.querySelector('canvas');
  const mobile = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 8.1);

  const ring = new THREE.Group();
  ring.scale.setScalar(0.9);
  ring.position.y = 0.14;
  scene.add(ring);

  await document.fonts.ready.catch(() => {});
  const geo = new THREE.PlaneGeometry(1.72, 2.26);
  const LAYOUT = [
    { x: -1.66, y: -0.16, z: -1.05, ry: 0.5, s: 0.84 },
    { x: -0.88, y: 0.05, z: -0.45, ry: 0.26, s: 0.92 },
    { x: 0, y: 0, z: 0.18, ry: 0, s: 1 },
    { x: 0.88, y: 0.05, z: -0.45, ry: -0.26, s: 0.92 },
    { x: 1.66, y: -0.16, z: -1.05, ry: -0.5, s: 0.84 }
  ];
  SUBJECTS.forEach((s, i) => {
    const tex = cardTexture(THREE, s, 512, 672);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    const L = LAYOUT[i] || LAYOUT[2];
    mesh.position.set(L.x, L.y, L.z);
    mesh.rotation.y = L.ry;
    mesh.scale.setScalar(L.s);
    ring.add(mesh);
  });

  const state = { rot: 0.3, vel: 0, drag: false, px: 0, py: 0, tx: 0, ty: 0, visible: true, raf: 0, last: performance.now() };

  function resize() {
    const w = host.clientWidth || 400, h = host.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);

  host.addEventListener('pointerdown', (e) => { state.drag = true; state.lastX = e.clientX; host.setPointerCapture && host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    state.tx = ((e.clientX - r.left) / r.width - 0.5) * 0.42;
    state.ty = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
    if (state.drag) {
      const dx = e.clientX - (state.lastX || e.clientX);
      state.vel = dx * 0.006;
      state.rot += state.vel;
      state.lastX = e.clientX;
    }
  });
  const endDrag = () => { state.drag = false; state.lastX = null; };
  host.addEventListener('pointerup', endDrag);
  host.addEventListener('pointercancel', endDrag);
  host.addEventListener('pointerleave', () => { state.tx = 0; state.ty = 0; endDrag(); });

  function frame(now) {
    state.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    if (!state.visible) return;
    if (!state.drag) {
      state.rot += state.vel;
      state.vel *= 0.92;
    }
    ring.rotation.y = Math.max(-0.55, Math.min(0.55, state.rot + Math.sin(now * 0.0004) * 0.06));
    ring.rotation.x = Math.sin(now * 0.0003) * 0.02;
    state.px += (state.tx - state.px) * 0.06;
    state.py += (state.ty - state.py) * 0.06;
    camera.position.x = state.px;
    camera.position.y = -state.py;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  host.classList.add('is-live');
  if (poster) poster.classList.add('has-3d');
  state.raf = requestAnimationFrame(frame);

  // pause when out of view
  new IntersectionObserver((es) => {
    state.visible = es[0].isIntersecting;
    if (state.visible && !state.raf) { state.last = performance.now(); state.raf = requestAnimationFrame(frame); }
    if (!state.visible && state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
  }, { threshold: 0.01 }).observe(host);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
    else if (!document.hidden && !state.raf && state.visible) { state.last = performance.now(); state.raf = requestAnimationFrame(frame); }
  });
}

if (host && capable()) {
  let started = false;
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      io.disconnect();
      build().catch(() => { /* poster stays */ });
    }
  }, { rootMargin: '120px', threshold: 0.01 });
  io.observe(host);
}
