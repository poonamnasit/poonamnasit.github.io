/* 3D test track for the hero: an evasive overtaking manoeuvre around a stopped vehicle.
   Loaded only on wider screens with WebGL. Three.js is self-hosted in assets/vendor. */
import * as THREE from '../vendor/three.module.min.js';
import { OrbitControls } from '../vendor/OrbitControls.js';

export function start(host) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const col = n => new THREE.Color(css(n));

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 2, 0.1, 400);
  camera.position.set(-23, 18, 21);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(4, 0, 1);
  controls.enableZoom = false;          // never hijack page scrolling
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.32;
  controls.rotateSpeed = 0.6;

  /* ---------- Light ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-14, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -30, right: 40, top: 14, bottom: -14, near: 1, far: 80 });
  sun.shadow.radius = 4;
  scene.add(sun);

  /* ---------- Materials (re-coloured on theme change) ---------- */
  const M = {
    ground: new THREE.MeshStandardMaterial({ roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ roughness: .95 }),
    lane: new THREE.MeshStandardMaterial({ roughness: .8 }),
    ego: new THREE.MeshStandardMaterial({ roughness: .35, metalness: .15 }),
    other: new THREE.MeshStandardMaterial({ roughness: .5, metalness: .1 }),
    glass: new THREE.MeshStandardMaterial({ roughness: .15, metalness: .3 }),
    tyre: new THREE.MeshStandardMaterial({ roughness: .9 }),
    red: new THREE.MeshStandardMaterial({ roughness: .4, emissiveIntensity: .35 }),
    blue: new THREE.MeshStandardMaterial({ roughness: .4, emissiveIntensity: .25 }),
    ring: new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    radar: new THREE.MeshBasicMaterial({ transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false }),
    rejected: new THREE.LineDashedMaterial({ dashSize: .5, gapSize: .35, transparent: true, opacity: .9 }),
    candidate: new THREE.LineBasicMaterial({ transparent: true, opacity: .45 })
  };
  const recolor = () => {
    const dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
    scene.background = col('--road');
    scene.fog = new THREE.Fog(col('--road'), 55, 120);
    M.ground.color = col('--road');
    M.road.color = dark ? new THREE.Color('#252f3c') : new THREE.Color('#b9c3ce');
    M.lane.color = dark ? col('--faint') : new THREE.Color('#ffffff');
    M.ego.color = dark ? new THREE.Color('#dfe6ee') : new THREE.Color('#ffffff');
    M.other.color = col('--other');
    M.glass.color = col('--glass').lerp(col('--ink'), .35);
    M.tyre.color = col('--ink').lerp(new THREE.Color('#000'), .3);
    M.red.color = col('--red'); M.red.emissive = col('--red');
    M.blue.color = col('--blue'); M.blue.emissive = col('--blue');
    rings.forEach(r => (r.material.color = col('--blue'))); M.radar.color = col('--blue');
    M.rejected.color = col('--red'); M.candidate.color = col('--blue');
    hemi.intensity = dark ? 1.0 : 1.6;
    sun.intensity = dark ? 1.4 : 2.2;
    renderOnce();
  };

  /* ---------- Track ---------- */
  const LANE = 3.5, EGO_Z = LANE / 2, LEFT_Z = -LANE / 2;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, LANE * 2 + 1.2), M.road);
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; scene.add(road);
  const mark = (x, z, len, w = .15) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), M.lane);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.01, z); m.receiveShadow = true; scene.add(m);
  };
  mark(0, LANE, 400); mark(0, -LANE, 400);
  for (let x = -200; x < 200; x += 9) mark(x, 0, 4.5);

  /* ---------- Cars ---------- */
  const rounded = (w, h, d, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 3 });
    g.rotateX(-Math.PI / 2); g.translate(0, 0, 0);
    return g;
  };
  const makeCar = (bodyMat, ego) => {
    const car = new THREE.Group();
    const body = new THREE.Mesh(rounded(4.4, .62, 1.84, .38), bodyMat);
    body.position.y = .38; body.castShadow = true; body.receiveShadow = true; car.add(body);
    const cabin = new THREE.Mesh(rounded(2.3, .5, 1.6, .3), M.glass);
    cabin.position.set(-.25, 1.0, 0); cabin.castShadow = true; car.add(cabin);
    const roof = new THREE.Mesh(rounded(1.9, .08, 1.5, .28), bodyMat);
    roof.position.set(-.35, 1.5, 0); roof.castShadow = true; car.add(roof);
    const tyreG = new THREE.CylinderGeometry(.36, .36, .28, 20); tyreG.rotateX(Math.PI / 2);
    for (const [x, z] of [[1.35, .86], [1.35, -.86], [-1.35, .86], [-1.35, -.86]]) {
      const t = new THREE.Mesh(tyreG, M.tyre); t.position.set(x, .36, z); t.castShadow = true; car.add(t);
    }
    // rear lights
    for (const z of [.62, -.62]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(.08, .14, .34), M.red);
      l.position.set(-2.24, .78, z); car.add(l);
    }
    if (ego) {
      // sensor pod on the roof and the brake ECU marker (red) under the bonnet
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .22, 20), M.blue);
      pod.position.set(-.3, 1.72, 0); pod.castShadow = true; car.add(pod);
      const ecu = new THREE.Mesh(new THREE.BoxGeometry(.42, .16, .42), M.red);
      ecu.position.set(1.4, 1.07, 0); car.add(ecu);
    }
    return car;
  };
  const ego = makeCar(M.ego, true);
  const other = makeCar(M.other, false);
  const OBST_X = 12;
  other.position.set(OBST_X, 0, EGO_Z); scene.add(other); scene.add(ego);

  // radar fan in front of the ego car
  const radar = new THREE.Mesh(new THREE.CircleGeometry(16, 40, -0.32, 0.64), M.radar);
  radar.rotation.x = -Math.PI / 2; radar.position.set(2.2, 0.03, 0); ego.add(radar);

  // UWB rings around the ego car
  const rings = [0, 1, 2].map(() => {
    const r = new THREE.Mesh(new THREE.RingGeometry(1, 1.06, 64), M.ring.clone());
    r.rotation.x = -Math.PI / 2; r.position.y = .04; ego.add(r); return r;
  });

  /* ---------- Trajectories ---------- */
  const START_X = -16, LC_START = -8;
  const laneChange = (x0, x1, z0, z1) => x => {
    if (x <= x0) return z0; if (x >= x1) return z1;
    const s = (x - x0) / (x1 - x0);
    return z0 + (z1 - z0) * (s - Math.sin(2 * Math.PI * s) / (2 * Math.PI));
  };
  // rejected and possible candidates: fan of lateral offsets ending just behind the obstacle
  const cands = new THREE.Group(); scene.add(cands);
  for (let k = 0; k < 7; k++) {
    const d = (LANE * k) / 6, f = laneChange(LC_START, OBST_X - 3.2, EGO_Z, EGO_Z - d), pts = [];
    for (let x = LC_START - 2; x <= OBST_X - 3.2; x += .25) pts.push(new THREE.Vector3(x, .06, f(x)));
    const bad = d < 2.6;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), bad ? M.rejected : M.candidate);
    if (bad) line.computeLineDistances();
    cands.add(line);
    if (bad) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 12), M.red);
      dot.position.copy(pts[pts.length - 1]); cands.add(dot);
    }
  }
  // the chosen path: out, past, and back
  const out1 = laneChange(LC_START, OBST_X - 4, EGO_Z, LEFT_Z), back = laneChange(OBST_X + 6, OBST_X + 18, LEFT_Z, EGO_Z);
  const pathZ = x => (x < OBST_X + 6 ? out1(x) : back(x));
  const P = []; for (let x = START_X; x <= 60; x += .3) P.push(new THREE.Vector3(x, .07, pathZ(x)));
  const curve = new THREE.CatmullRomCurve3(P);
  const tubeG = new THREE.TubeGeometry(curve, 600, .09, 8, false);
  const tube = new THREE.Mesh(tubeG, M.blue); scene.add(tube);
  const TOTAL = tubeG.index.count;

  /* ---------- Animation ---------- */
  const DRAW = 1.6, DRIVE = 6.5, HOLD = 1.6, LOOP = DRAW + DRIVE + HOLD;
  let t0 = performance.now(), raf = 0, running = false, visible = true;
  const placeEgo = x => {
    const z = pathZ(x), dz = pathZ(x + .5) - z;
    ego.position.set(x, 0, z); ego.rotation.y = -Math.atan2(dz, .5);
  };
  const setFrame = t => {
    const draw = Math.min(1, t / DRAW);
    tubeG.setDrawRange(0, Math.floor(TOTAL * (1 - Math.pow(1 - draw, 3)) / 3) * 3);
    cands.children.forEach(c => { if (c.isLine) c.material.opacity = c.material === M.candidate ? .45 * draw : .9 * draw; else c.scale.setScalar(Math.max(.001, draw)); });
    const d = Math.max(0, Math.min(1, (t - DRAW) / DRIVE)), e = d < .5 ? 2 * d * d : 1 - Math.pow(-2 * d + 2, 2) / 2;
    placeEgo(START_X + e * (OBST_X + 26 - START_X));
    rings.forEach((r, i) => {
      const p = ((t / 1.6) + i / 3) % 1;
      r.scale.setScalar(1.6 + p * 5); r.material.opacity = (1 - p) * .55;
    });
  };
  const renderOnce = () => { controls.update(); renderer.render(scene, camera); };
  const loop = now => {
    const t = ((now - t0) / 1000) % LOOP;
    setFrame(t); renderOnce();
    raf = requestAnimationFrame(loop);
  };
  const play = () => { if (!running && visible && !still) { running = true; raf = requestAnimationFrame(loop); } };
  const pause = () => { running = false; cancelAnimationFrame(raf); };

  controls.addEventListener('change', () => { if (!running) renderer.render(scene, camera); });

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const a = w / h; camera.fov = a < 1 ? 52 : a < 1.4 ? 44 : a < 1.8 ? 38 : 32;
    camera.updateProjectionMatrix();
    renderOnce();
  };
  new ResizeObserver(resize).observe(host);

  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; visible ? play() : pause(); })).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  window.addEventListener('themechange', recolor);

  const replay = host.querySelector('.replay');
  if (replay) {
    replay.hidden = still;
    replay.addEventListener('click', () => { t0 = performance.now(); play(); });
  }

  recolor(); resize();
  if (still) { setFrame(DRAW + DRIVE * .45); renderOnce(); } else play();
  host.classList.add('is-3d');
}
