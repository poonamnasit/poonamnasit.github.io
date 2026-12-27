/* Scroll-driven opening: scrolling turns the car through 360° while it goes see-through
   and shows brake ECUs + CAN bus, then UWB ranging, then path planning.
   Three.js is self-hosted in assets/vendor. */
import * as THREE from '../vendor/three.module.min.js';

export function start(section) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host = section.querySelector('.turn-canvas');
  const RED = 0xff3b4e, BLUE = 0x5fb0ff;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 720 ? 1.75 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 100);

  /* ---------- Studio light: soft boxes baked into an environment map ---------- */
  {
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x0a0e14);
    const box = (w, h, d, x, y, z, k, c = 0xffffff) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }));
      m.position.set(x, y, z); env.add(m);
    };
    box(12, .2, 3, 0, 8, 0, 9); box(.2, 3, 10, -10, 4, 0, 5, 0xdcebff); box(.2, 3, 10, 10, 4, 0, 5, 0xdcebff);
    box(10, 2, .2, 0, 3.5, 10, 4); box(10, 1.4, .2, 0, 5, -10, 4); box(40, .2, 40, 0, -3, 0, .06);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, .03).texture;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 7, 6); scene.add(key);

  /* ---------- Materials ---------- */
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xdfe5ec, metalness: .35, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide, transparent: true });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b1118, metalness: .2, roughness: .06, clearcoat: 1, side: THREE.DoubleSide, transparent: true });
  // when see-through, keep the outline visible: edges facing away stay brighter
  for (const m of [paint, glass]) m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      'float rim = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.2);\n diffuseColor.a = mix(diffuseColor.a, 1., (1. - diffuseColor.a) * rim * .75);\n#include <opaque_fragment>');
  };
  const dark = new THREE.MeshStandardMaterial({ color: 0x10151c, roughness: .8 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0f13, roughness: .85 });
  const alloy = new THREE.MeshStandardMaterial({ color: 0xb9c2cc, metalness: .9, roughness: .3 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x8b95a1, metalness: .9, roughness: .4, emissive: RED, emissiveIntensity: 0 });
  const red = new THREE.MeshStandardMaterial({ color: RED, emissive: RED, emissiveIntensity: .5, roughness: .4 });
  const blue = new THREE.MeshStandardMaterial({ color: BLUE, emissive: BLUE, emissiveIntensity: .5, roughness: .4 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f3ff, emissiveIntensity: 2.2, side: THREE.DoubleSide });
  const tail = new THREE.MeshStandardMaterial({ color: RED, emissive: 0xff1f33, emissiveIntensity: .7, side: THREE.DoubleSide });

  /* ---------- Car body: cross-sections lofted along the length (front = +x) ---------- */
  const curve = pts => x => { // smooth interpolation through points sorted by x
    let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], a = pts[i - 1], b = pts[i + 2];
    const s = (y1 - y0) / (x1 - x0), h = x1 - x0;
    const m0 = a ? (s + (y0 - a[1]) / (x0 - a[0])) / 2 : s, m1 = b ? (s + (b[1] - y1) / (b[0] - x1)) / 2 : s;
    const t = Math.min(1, Math.max(0, (x - x0) / h)), t2 = t * t, t3 = t2 * t;
    return y0 * (2 * t3 - 3 * t2 + 1) + m0 * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m1 * h * (t3 - t2);
  };
  const END = 2.36, WHEELS = [1.42, -1.38], ARCH = .43, WR = .355;
  const belt = curve([[-2.32, .93], [-1.9, .98], [-1.2, .97], [0, .93], [.95, .9], [1.7, .8], [2.15, .69], [2.32, .62]]);
  const roof = curve([[-1.95, .98], [-1.5, 1.2], [-1, 1.38], [-.4, 1.45], [.1, 1.41], [.55, 1.19], [1.02, .9]]);
  const xs = [];
  for (let i = 0; i <= 130; i++) { const u = i / 65 - 1; xs.push(2.325 * Math.sign(u) * (1 - Math.pow(1 - Math.abs(u), 1.35))); }
  for (const w of WHEELS) for (const e of [-ARCH, -ARCH + .001, -ARCH + .015, -ARCH + .05, ARCH - .05, ARCH - .015, ARCH - .001, ARCH]) xs.push(w + e);
  xs.push(-.36, -.44); xs.sort((a, b) => a - b);
  const S1 = 9, S2 = 7, S3 = 10; // rows: door side, window side, top
  const section2 = x => {
    const e = Math.pow(1 - Math.pow(Math.abs(x) / END, 12), .25), W = .93 * Math.pow(1 - Math.pow(Math.abs(x) / END, 9), .32);
    let lo = .2; const mid = .52;
    lo = mid + (lo - mid) * e;
    for (const w of WHEELS) { const d = Math.abs(x - w); if (d < ARCH) lo = Math.max(lo, WR + Math.sqrt(ARCH * ARCH - d * d)); }
    const B = mid + (belt(x) - mid) * (.35 + .65 * e), R = x > -1.95 && x < 1.02 ? Math.max(B, roof(x)) : B, h = R - B;
    const half = [];
    for (let i = 0; i <= S1; i++) { const t = i / S1, y = lo + (B - lo) * t, k = (y - .2) / .75; half.push([y, W * (.93 + .1 * Math.sin(Math.min(1, k * 1.15) * Math.PI * .62) - .05 * k * k)]); }
    const zb = half[S1][1], zr = zb - Math.min(.3, h * .62) - .02;
    for (let i = 1; i <= S2; i++) { const t = i / S2; half.push([B + h * (1 - Math.pow(1 - t, 1.12)), zb + (zr - zb) * Math.pow(t, 1.25)]); }
    const crown = .035 + .02 * Math.min(1, h * 3);
    for (let i = 1; i <= S3 / 2; i++) { const t = i / (S3 / 2); half.push([R + crown * Math.sin(t * Math.PI / 2) * e, zr * (1 - t)]); }
    return [...half.map(([y, z]) => [x, y, z]), ...half.slice(0, -1).reverse().map(([y, z]) => [x, y, -z])];
  };
  const rowsX = xs.map(section2), N = rowsX[0].length, pos = rowsX.flat(2);
  const G = { paint: [], glass: [], lamp: [], tail: [] };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < N - 1; j++) {
    const x = (xs[i] + xs[i + 1]) / 2, r = j < N / 2 - .5 ? j : N - 2 - j, h = roof(x) - belt(x), cab = x > -1.95 && x < 1.02;
    let g = 'paint';
    if (cab && r >= S1 + 1 && r < S1 + S2 - 1 && h > .1 && x > -1.62 && x < .82 && !(x > -.45 && x < -.35)) g = 'glass';
    if (cab && r >= S1 + S2 && ((x > .2 && x < .98) || (x < -1.08 && x > -1.8))) g = 'glass';
    if (x > 1.98 && (r === S1 - 3 || r === S1 - 2)) g = 'lamp';
    if (x < -2.08 && (r === S1 - 3 || r === S1 - 2)) g = 'tail';
    const a = i * N + j, b = a + N; G[g].push(a, a + 1, b, b, a + 1, b + 1);
  }
  const car = new THREE.Group(); scene.add(car);
  const all = new THREE.BufferGeometry();
  all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  all.setIndex([...G.paint, ...G.glass, ...G.lamp, ...G.tail]); all.computeVertexNormals();
  const part = (idx, mat, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', all.attributes.position); g.setAttribute('normal', all.attributes.normal); g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.renderOrder = order; car.add(m); return m; };
  part(G.paint, paint, 3); part(G.glass, glass, 4); part(G.lamp, lamp, 2); part(G.tail, tail, 2);
  // nose and tail panels
  for (const i of [0, xs.length - 1]) {
    const ring = rowsX[i], c = [ring[0][0], .5, 0], p = [], sgn = Math.sign(c[0]);
    for (let j = 0; j < N; j++) { const a = ring[j], b = ring[(j + 1) % N]; p.push(...c, ...a, ...b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, paint); m.renderOrder = 3; car.add(m);
    const w = Math.abs(ring[S1 - 2][2]) * 2, y = ring[S1 - 2][1];
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.025, .035, w), sgn > 0 ? lamp : tail); bar.position.set(c[0] + sgn * .008, y, 0); car.add(bar);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(.03, .11, w * .8), dark); grille.position.set(c[0] + sgn * .005, .37, 0); car.add(grille);
  }
  const mesh = (g, m, x, y, z, parent = car) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };
  mesh(new THREE.BoxGeometry(4.1, .07, 1.2), dark, 0, .24, 0);
  mesh(new THREE.BoxGeometry(1.9, .07, 1.66), dark, 0, .24, 0);
  for (const z of [1, -1]) { const m = mesh(new THREE.SphereGeometry(.1, 20, 14), paint, .72, 1, z * .99); m.scale.set(.7, .62, 1.1); m.renderOrder = 3; }

  /* wheels with the brake disc and caliper behind the spokes */
  const wheels = [], X = Math.PI / 2;
  for (const x of WHEELS) for (const s of [1, -1]) {
    const hub = new THREE.Group(); hub.position.set(x, WR, s * .8); hub.scale.z = s; car.add(hub);
    const spin = new THREE.Group(); hub.add(spin); wheels.push([spin, s]);
    const ty = new THREE.TorusGeometry(.285, .075, 14, 48); ty.scale(1, 1, 1.35); mesh(ty, rubber, 0, 0, 0, spin);
    mesh(new THREE.TorusGeometry(.225, .016, 10, 48), alloy, 0, 0, .085, spin);
    for (let k = 0; k < 10; k++) { const g = new THREE.BoxGeometry(.2, .026, .022); g.translate(.12, 0, 0); const o = mesh(g, alloy, 0, 0, .085, spin); o.rotation.z = k * Math.PI / 5 + (k % 2 ? .16 : -.16); }
    const cap = new THREE.CylinderGeometry(.05, .05, .04, 20); cap.rotateX(X); mesh(cap, alloy, 0, 0, .085, spin);
    const disc = new THREE.CylinderGeometry(.185, .185, .024, 40); disc.rotateX(X); mesh(disc, steel, 0, 0, .02, spin);
    const cal = new THREE.TorusGeometry(.165, .036, 8, 16, 1.1); const c = mesh(cal, red, 0, 0, .025, hub); c.rotation.z = x > 0 ? 2.6 : -.55;
  }

  /* electronics: brake ECU, gateway, digital key ECU and the CAN pair between them */
  const inner = new THREE.Group(); car.add(inner);
  const ecu = (m, x, z, w = .3) => mesh(new THREE.BoxGeometry(w, .11, .26), m, x, .52, z, inner);
  ecu(red, 1.42, 0, .36); ecu(blue, .25, 0); ecu(blue, -1.38, 0);
  const buses = [];
  const wire = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .05); mesh(new THREE.TubeGeometry(c, 60, .012, 8), blue, 0, 0, 0, inner); buses.push(c); };
  for (const z of [.05, -.05]) wire([[1.42, .5, z], [.25, .5, z], [-1.38, .5, z]]);
  for (const x of WHEELS) for (const s of [1, -1]) wire([[x, .5, s * .1], [x, .5, s * .45], [x, WR, s * .74]]);
  const packets = buses.flatMap((c, i) => (i < 2 ? [0, .33, .66] : [0]).map(o => { const m = mesh(new THREE.SphereGeometry(.036, 12, 10), lamp, 0, 0, 0, inner); return { m, c, o, dir: i % 2 ? -1 : 1 }; }));

  /* UWB ranging rings and the phone key */
  const flat = m => { m.rotation.x = -X; return m; };
  const basic = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false });
  const rings = [0, 1, 2, 3].map(() => flat(mesh(new THREE.RingGeometry(.985, 1, 96), basic(BLUE, 0), 0, .03, 0)));
  const keyG = new THREE.Group(); scene.add(keyG);
  const ph = new THREE.MeshStandardMaterial({ color: 0x18222e, metalness: .6, roughness: .3 });
  mesh(new THREE.BoxGeometry(.3, .58, .035), ph, 0, 0, 0, keyG); mesh(new THREE.PlaneGeometry(.26, .53), blue, 0, 0, .019, keyG);
  const tick = mesh(new THREE.TorusGeometry(.055, .014, 8, 24), lamp, 0, .04, .025, keyG); mesh(new THREE.BoxGeometry(.15, .1, .012), lamp, 0, -.03, .025, keyG); tick.renderOrder = 1;

  /* path planning: a fan of candidates in front of the car, one chosen */
  const portrait0 = innerWidth < innerHeight;
  const plan = new THREE.Group(); car.add(plan);
  const paths = [-1.5, -.9, -.3, .3, .9, 1.5].map((d, i) => {
    const p = []; for (let k = 0; k <= 24; k++) { const t = k / 24; p.push(new THREE.Vector3(2.4 + t * (portrait0 ? 1 : 1.5), .03, (portrait0 ? .7 : .75) * d * t * t * (3 - 2 * t))); }
    const on = i === 4, bad = i < 2, g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 48, on ? .035 : .012, 6);
    const m = new THREE.Mesh(g, basic(bad ? RED : BLUE, 1)); plan.add(m); return { m, g, n: g.index.count, on };
  });

  /* stage floor */
  const shade = document.createElement('canvas'); shade.width = shade.height = 256;
  { const c = shade.getContext('2d'), g = c.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.55, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
  const sh = flat(mesh(new THREE.PlaneGeometry(5.7, 2.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shade), transparent: true, depthWrite: false }), 0, .008, 0)); sh.renderOrder = -1;
  const dial = new THREE.Group(); scene.add(dial);
  flat(mesh(new THREE.RingGeometry(2.86, 2.875, 128), basic(0xffffff, .35), 0, 0, 0, dial));
  for (let k = 0; k < 72; k++) { const g = new THREE.PlaneGeometry(k % 6 ? .07 : .17, .012); g.translate(2.98, 0, 0); g.rotateZ(k * Math.PI / 36); flat(mesh(g, basic(0xffffff, k % 6 ? .22 : .55), 0, 0, 0, dial)); }

  /* ---------- Scroll → pose ---------- */
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const steps = [...section.querySelectorAll('.turn-step')], bar = section.querySelector('.turn-bar i');
  let target = 0, p = 0, stage = -1, raf = 0, seen = true, portrait = false;
  const measure = () => { const r = section.getBoundingClientRect(), d = r.height - host.clientHeight; target = still || d < 10 ? 0 : Math.min(1, Math.max(0, (61 - r.top) / d)); };
  const pose = now => {
    const t = now / 1000, see = ss(.2, .3, p) * (1 - ss(.72, .82, p)), brake = ss(.2, .3, p) * (1 - ss(.46, .56, p)), uwb = ss(.46, .55, p) * (1 - ss(.7, .77, p)), drive = ss(.76, .92, p);
    car.rotation.y = -.72 + p * Math.PI * 2 - (portrait ? drive * .55 : 0);
    dial.rotation.y = car.rotation.y;
    paint.opacity = 1 - see * .9; glass.opacity = 1 - see * .88;
    paint.depthWrite = glass.depthWrite = see < .02;
    inner.visible = see > .02;
    steel.emissiveIntensity = brake * .7; red.emissiveIntensity = .3 + brake * (.35 + .2 * Math.sin(t * 4)); blue.emissiveIntensity = .3 + see * .25;
    wheels.forEach(([w]) => { w.rotation.z = -p * 22; });
    packets.forEach(k => { let u = (t * .45 + k.o) % 1; if (k.dir < 0) u = 1 - u; k.c.getPoint(u, k.m.position); });
    rings.forEach((r, i) => { const u = (t / 3 + i / 4) % 1; r.scale.setScalar(1.2 + u * 2.5); r.material.opacity = uwb * (1 - u) * .85; r.visible = uwb > .01; });
    keyG.visible = uwb > .01; keyG.scale.setScalar(Math.max(.001, uwb));
    keyG.position.set(portrait ? 1.15 : 2.15, .75 + Math.sin(t * 1.4) * .04, portrait ? 1.7 : 1.5); keyG.rotation.y = -.3 + Math.sin(t) * .15;
    plan.visible = drive > .01;
    paths.forEach(k => { k.g.setDrawRange(0, Math.floor(k.n * drive / 3) * 3); k.m.material.opacity = k.on ? 1 : .55; });
    const s = Math.min(steps.length - 1, Math.floor(p * steps.length));
    if (s !== stage) { stage = s; steps.forEach((el, i) => { el.classList.toggle('on', i === s); el.classList.toggle('past', i < s); }); }
    if (bar) bar.style.transform = `scaleX(${p})`;
    renderer.render(scene, camera);
  };
  const loop = now => { measure(); p += (target - p) * .11; if (Math.abs(target - p) < .0004) p = target; pose(now); raf = seen && !document.hidden && !still ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!raf && !still) raf = requestAnimationFrame(loop); };
  new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; portrait = w / h < .95;
    // fit the turntable: full width on phones, about half the width on desktop
    const span = portrait ? 5.7 : Math.max(10.3, 5.6 * w / h * .72), dist = span / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
    camera.position.set(0, dist * .25 + .5, dist * .97); camera.lookAt(0, portrait ? .62 : .5, 0); camera.updateProjectionMatrix();
    measure(); if (still) pose(0);
  }).observe(host);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(section);
  document.addEventListener('visibilitychange', wake);
  measure(); p = target; pose(performance.now()); section.classList.add('ready'); wake();
}
