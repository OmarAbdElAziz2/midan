/* ميدان — مشهد ثلاثي الأبعاد للواجهة (three.js)
   Poster-first: الصورة تظهر أولًا، ثم يُحمَّل المشهد عند دخوله الشاشة. */
const host = document.querySelector('[data-hero3d]');
const poster = document.querySelector('[data-parallax]');

const SUBJECTS = [
  { name: 'الرياضيات', en: 'Maths', age: '6–8', tint: '#12547F', tint2: '#0B3C5D', ink: '#F8F0E1', glyph: '#' },
  { name: 'العلوم', en: 'Science', age: '8–10', tint: '#2E8C6A', tint2: '#1D6B4F', ink: '#F2FAF5', glyph: '△' },
  { name: 'العربية', en: 'Arabic', age: '6–8', tint: '#C0503A', tint2: '#8E3520', ink: '#FFF3EE', glyph: 'ع' },
  { name: 'الإنجليزية', en: 'English', age: '8–10', tint: '#B8892A', tint2: '#8A6416', ink: '#FFF8E8', glyph: 'A' },
  { name: 'المنطق', en: 'Logic', age: '10–12', tint: '#1E7F86', tint2: '#125E64', ink: '#EAF7F7', glyph: '◈' }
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

function cardTexture(THREE, s, w, h, dx, fs, cap) {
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
  const g = x.createLinearGradient(0, 0, w * 0.55, h);
  g.addColorStop(0, s.tint); g.addColorStop(1, s.tint2);
  x.fillStyle = g; x.fill();
  x.clip();
  // soft top light
  const hi = x.createLinearGradient(0, 0, 0, h * 0.5);
  hi.addColorStop(0, 'rgba(255,255,255,.20)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = hi; x.fillRect(0, 0, w, h * 0.5);
  // glyph
  x.fillStyle = 'rgba(255,255,255,.22)'; x.font = '800 ' + Math.round(w * 0.36) + 'px Tajawal, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(s.glyph, w / 2, h * 0.26);
  // name — side cards draw toward their outer edge so the front card cannot cover it
  const nx = w / 2 + (dx || 0) * w;
  let nf = fs || 0.155;
  const fit = (size) => { x.font = '800 ' + Math.round(w * size) + 'px Tajawal, sans-serif'; return x.measureText(s.name).width; };
  const maxw = w * (cap || 0.50);
  while (nf > 0.050 && fit(nf) > maxw) nf -= 0.004;
  x.fillStyle = s.ink; x.font = '800 ' + Math.round(w * nf) + 'px Tajawal, sans-serif';
  x.fillText(s.name, nx, h * 0.66);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '600 ' + Math.round(w * 0.085) + 'px "Plex Arabic", sans-serif';
  x.fillText(s.age, nx, h * 0.79);
  // progress
  x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(w * 0.16, h * 0.89, w * 0.68, 10);
  x.fillStyle = s.ink; x.fillRect(w * 0.16, h * 0.89, w * 0.42, 10);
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
  camera.position.set(0, 0, 6.95);

  const SPREAD = 1;
  const ring = new THREE.Group();
  ring.scale.setScalar(1.0);
  ring.position.y = 0.1;
  scene.add(ring);

  await document.fonts.ready.catch(() => {});
  const geo = new THREE.PlaneGeometry(2.02, 2.66);
  const LAYOUT = [
    { x: -3.05 * SPREAD, y: -0.14, z: -1.35, ry: 0.74, s: 0.72 },
    { x: -1.20 * SPREAD, y: 0.03, z: -0.5, ry: 0.44, s: 0.76 },
    { x: 0, y: 0, z: 0.1, ry: 0, s: 0.84 },
    { x: 1.20 * SPREAD, y: 0.03, z: -0.5, ry: -0.44, s: 0.76 },
    { x: 3.05 * SPREAD, y: -0.14, z: -1.35, ry: -0.74, s: 0.72 }
  ];
  SUBJECTS.forEach((s, i) => {
    const OFF = [{dx:0,fs:0.105,cap:0.44},{dx:-0.13,fs:0.118,cap:0.38},{dx:0,fs:0.155,cap:0.50},{dx:0.20,fs:0.118,cap:0.38},{dx:0,fs:0.105,cap:0.44}][i] || {dx:0,fs:0.155,cap:0.50};
    const tex = cardTexture(THREE, s, 512, 672, OFF.dx, OFF.fs, OFF.cap);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    const L = LAYOUT[i] || LAYOUT[2];
    mesh.position.set(L.x, L.y, L.z);
    mesh.rotation.y = L.ry;
    mesh.scale.setScalar(L.s);
    ring.add(mesh);
  });

  const state = { rot: 0.16, vel: 0, drag: false, px: 0, py: 0, tx: 0, ty: 0, visible: true, raf: 0, last: performance.now(), f: 0, n: 0, dead: false };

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
    if (!state.visible || state.dead) return;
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

    /* fill-rate guard: on a slow GPU cut resolution once, then fall back to the poster.
       Fill rate, not triangle count, is what makes mid-range phones stutter. */
    state.f += dt; state.n++;
    if (state.n >= 60) {
      const avg = (state.f / state.n) * 1000;
      state.f = 0; state.n = 0;
      if (avg > 22) {
        if (renderer.getPixelRatio() > 1) {
          renderer.setPixelRatio(1);
          renderer.setSize(host.clientWidth, host.clientHeight, false);
        } else if (avg > 26 && !FORCE) {
          state.dead = true;
          if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
          host.classList.remove('is-live');
          if (poster) poster.classList.remove('has-3d');
          renderer.dispose();
        }
      }
    }
  }

  // exposed for the offline frame renderer (build tooling, not used at runtime)
  window.__midan = { THREE, ring, camera, renderer, scene,
    stop() { state.dead = true; if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; } } };

  host.classList.add('is-live');
  if (poster) poster.classList.add('has-3d');
  state.raf = requestAnimationFrame(frame);

  // pause when out of view
  new IntersectionObserver((es) => {
    state.visible = es[0].isIntersecting;
    if (state.visible && !state.raf && !state.dead) { state.last = performance.now(); state.raf = requestAnimationFrame(frame); }
    if (!state.visible && state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
  }, { threshold: 0.01 }).observe(host);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
    else if (!document.hidden && !state.raf && state.visible && !state.dead) { state.last = performance.now(); state.raf = requestAnimationFrame(frame); }
  });
}

/* --- resting state: the pre-rendered loop, real-time only when the visitor touches --- */
const video = document.querySelector('[data-hero-video]');
const posterFig = document.querySelector('.hero__poster');
const reduceQ = matchMedia('(prefers-reduced-motion: reduce)');
const saveData = !!(navigator.connection && navigator.connection.saveData);

if (video && posterFig) {
  let inView = false, warmed = false, booting = false, built = false;

  function warm() {
    if (warmed) return; warmed = true;
    const pre = document.createElement('link');
    pre.rel = 'prefetch'; pre.as = 'script'; pre.href = 'assets/vendor/three.min.js';
    document.head.appendChild(pre);
  }
  function play() {
    if (reduceQ.matches || saveData || built) return;
    const r = video.play();
    if (r && r.catch) r.catch(() => {});
  }
  function halt() { try { video.pause(); } catch (e) {} }

  video.addEventListener('playing', () => posterFig.classList.add('is-playing'));
  video.addEventListener('loop', warm);
  if (!reduceQ.matches && !saveData) play();

  new IntersectionObserver((es) => {
    inView = es[0].isIntersecting;
    if (inView) play(); else halt();
  }, { threshold: 0.05 }).observe(video);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) halt();
    else if (inView) play();
  });
  reduceQ.addEventListener('change', () => {
    if (reduceQ.matches) { halt(); try { video.currentTime = 0; } catch (e) {} }
    else play();
  });

  function boot() {
    if (booting || built || !capable()) return;
    booting = true;
    build().then(() => { built = true; halt(); })
           .catch(() => { booting = false; play(); });
  }

  if (FORCE) boot();
  host.addEventListener('pointerdown', boot, { passive: true });
  if (matchMedia('(pointer: fine)').matches) {
    host.addEventListener('pointerenter', warm, { once: true });
    host.addEventListener('pointermove', function onMove() {
      host.removeEventListener('pointermove', onMove);
      setTimeout(boot, 500);
    }, { passive: true });
  }
}
