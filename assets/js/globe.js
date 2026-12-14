/* 3D globe for "Ten years, three places": Gujarat → Bangalore → Bavaria.
   Land dots come from Natural Earth (public domain) via world-atlas, pre-sampled into assets/data/land-dots.json. */
import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

const PLACES = [
  { key: 'gujarat', lat: 22.7, lon: 71.6 },     // Gujarat, India (GTU)
  { key: 'bangalore', lat: 12.97, lon: 77.59 }, // Bangalore, India
  { key: 'bavaria', lat: 48.77, lon: 11.42 }    // Ingolstadt / Regensburg, Bavaria
];

export async function start(host, base) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const col = n => new THREE.Color(css(n));
  const deg = Math.PI / 180;
  const R = 1;
  const vec = (lat, lon, r = R) => {
    const phi = (90 - lat) * deg, th = (lon + 180) * deg;
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
  };

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
  camera.position.set(0, 0, 4.6);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = .08;
  controls.rotateSpeed = .5; controls.minPolarAngle = .6; controls.maxPolarAngle = 2.5;

  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 3, 5); scene.add(key);

  const globe = new THREE.Group(); scene.add(globe);
  // face India and Europe towards the viewer
  const home = { x: 24 * deg, y: -(45 + 90) * deg };
  globe.rotation.set(home.x, home.y, 0, 'XYZ');

  const M = {
    sphere: new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 }),
    halo: new THREE.MeshBasicMaterial({ transparent: true, opacity: .12, side: THREE.BackSide }),
    dot: new THREE.MeshBasicMaterial(),
    arc: new THREE.MeshBasicMaterial(),
    pin: new THREE.MeshBasicMaterial(),
    ring: new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    comet: new THREE.MeshBasicMaterial()
  };
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * .995, 64, 48), M.sphere));
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 48, 32), M.halo));

  // land as dots
  const data = await fetch(base + 'assets/data/land-dots.json').then(r => r.json());
  const n = data.length / 2;
  const dotG = new THREE.CircleGeometry(.0072, 6);
  const dots = new THREE.InstancedMesh(dotG, M.dot, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const p = vec(data[2 * i] / 10, data[2 * i + 1] / 10, R * 1.001);
    q.setFromUnitVectors(z, p.clone().normalize());
    m4.compose(p, q, one); dots.setMatrixAt(i, m4);
  }
  globe.add(dots);

  // pins
  const pins = PLACES.map(pl => {
    const p = vec(pl.lat, pl.lon, R * 1.002), g = new THREE.Group();
    g.position.copy(p); g.quaternion.setFromUnitVectors(z, p.clone().normalize());
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.022, 24), M.pin); dot.position.z = .002; g.add(dot);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.03, .036, 40), M.ring.clone()); ring.position.z = .003; g.add(ring);
    globe.add(g);
    return { ...pl, g, ring, label: host.querySelector(`[data-place="${pl.key}"]`) };
  });

  // arcs between the places
  const arcs = [];
  for (let i = 0; i < PLACES.length - 1; i++) {
    const a = vec(PLACES[i].lat, PLACES[i].lon), b = vec(PLACES[i + 1].lat, PLACES[i + 1].lon);
    const mid = a.clone().add(b).multiplyScalar(.5), h = 1 + a.distanceTo(b) * .42;
    mid.normalize().multiplyScalar(h);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 120, .0065, 8, false);
    const mesh = new THREE.Mesh(geo, M.arc); globe.add(mesh);
    const comet = new THREE.Mesh(new THREE.SphereGeometry(.018, 16, 16), M.comet); globe.add(comet);
    arcs.push({ curve, geo, mesh, comet, total: geo.index.count });
  }

  const recolor = () => {
    const dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
    M.sphere.color = dark ? new THREE.Color('#152232') : new THREE.Color('#e7eef6');
    M.halo.color = col('--blue');
    M.dot.color = dark ? new THREE.Color('#5d7a99') : new THREE.Color('#8aa3bd');
    M.arc.color = col('--red'); M.comet.color = col('--red');
    M.pin.color = col('--blue');
    pins.forEach(p => (p.ring.material.color = col('--blue')));
  };

  /* timeline: 0–1.6 s Gujarat, arc to Bangalore, 1.6–4.4 s Bangalore, arc to Bavaria, then Bavaria */
  const rows = [...document.querySelectorAll('.jrow')];
  const LOOP = 10;
  const set = t => {
    const a1 = Math.min(1, Math.max(0, (t - .6) / 1.4)), a2 = Math.min(1, Math.max(0, (t - 3.2) / 1.8));
    [a1, a2].forEach((k, i) => {
      const e = 1 - Math.pow(1 - k, 3), A = arcs[i];
      A.geo.setDrawRange(0, Math.floor(A.total * e / 3) * 3);
      A.comet.visible = k > 0 && k < 1;
      A.comet.position.copy(A.curve.getPoint(e));
    });
    const active = t < 1.6 ? 0 : t < 4.4 ? 1 : 2;
    rows.forEach((r, i) => r.classList.toggle('active', i === active));
    pins.forEach((p, i) => {
      const s = ((t * .8) + i * .3) % 1;
      p.ring.scale.setScalar(i === active ? 1 + s * 2.6 : 1);
      p.ring.material.opacity = i === active ? (1 - s) * .9 : .35;
    });
  };

  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  const place = () => {
    const w = host.clientWidth, h = host.clientHeight;
    camera.getWorldDirection(camDir);
    pins.forEach(p => {
      if (!p.label) return;
      p.g.getWorldPosition(tmp);
      const facing = tmp.clone().normalize().dot(camDir) < -.15;
      tmp.project(camera);
      const px = (tmp.x * .5 + .5) * w, py = (-tmp.y * .5 + .5) * h, flip = px > w * .62;
      p.label.style.transform = `translate(${px}px, ${py}px)` + (flip ? ' translateX(calc(-100% - 20px))' : '');
      p.label.style.opacity = facing ? 1 : 0;
    });
  };

  let t0 = performance.now(), raf = 0, running = false, visible = false, dragging = false;
  controls.addEventListener('start', () => (dragging = true));
  controls.addEventListener('end', () => (dragging = false));
  const draw = () => { controls.update(); renderer.render(scene, camera); place(); };
  const loop = now => {
    const t = ((now - t0) / 1000) % LOOP;
    set(t);
    if (!dragging) globe.rotation.y = home.y + Math.sin(now / 5200) * .32;
    draw(); raf = requestAnimationFrame(loop);
  };
  const play = () => { if (!running && visible && !still) { running = true; raf = requestAnimationFrame(loop); } };
  const pause = () => { running = false; cancelAnimationFrame(raf); };
  controls.addEventListener('change', () => { if (!running) draw(); });

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); draw();
  };
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; visible ? play() : pause(); })).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  addEventListener('themechange', () => { recolor(); draw(); });

  recolor(); resize();
  if (still) { set(LOOP - .1); rows.forEach(r => r.classList.remove('active')); draw(); }
  host.classList.add('is-3d');
}
