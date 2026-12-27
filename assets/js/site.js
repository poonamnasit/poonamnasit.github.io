/* Poonam Nasit — page behaviour. No cookies, no tracking; only localStorage for theme and language. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = root.lang === 'de' ? 'de' : 'en';
  const T = {
    en: { system: 'Theme: system', light: 'Theme: light', dark: 'Theme: dark', copied: 'Copied', copy: 'Copy email' },
    de: { system: 'Design: System', light: 'Design: hell', dark: 'Design: dunkel', copied: 'Kopiert', copy: 'E-Mail kopieren' }
  }[lang];

  /* ---------- Theme: system → light → dark ---------- */
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  };
  const btn = document.getElementById('theme');
  const icons = {
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
  };
  const apply = mode => {
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode);
    else root.removeAttribute('data-theme');
    if (btn) { btn.innerHTML = icons[mode]; btn.setAttribute('aria-label', T[mode]); btn.title = T[mode]; }
    const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', dark ? '#0d1218' : '#f6f8fa'));
    window.dispatchEvent(new CustomEvent('themechange'));
  };
  let mode = store.get('theme') || 'system';
  apply(mode);
  btn && btn.addEventListener('click', () => {
    mode = { system: 'light', light: 'dark', dark: 'system' }[mode];
    store.set('theme', mode === 'system' ? null : mode);
    apply(mode);
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => mode === 'system' && apply(mode));

  /* ---------- Language choice is remembered; never auto-redirected ---------- */
  document.querySelectorAll('[data-setlang]').forEach(a => a.addEventListener('click', () => store.set('lang', a.dataset.setlang)));

  /* ---------- Email: assembled here so simple bots can't harvest it ---------- */
  const addr = ['poonamnasit99', 'gmail.com'].join('@');
  document.querySelectorAll('[data-mail]').forEach(a => {
    a.href = 'mailto:' + addr;
    if (a.dataset.mail === 'text') a.textContent = addr;
  });
  const copy = document.getElementById('copy');
  copy && copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(addr); } catch (e) {
      const t = document.createElement('textarea'); t.value = addr; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    }
    copy.textContent = T.copied;
    setTimeout(() => (copy.textContent = T.copy), 1800);
  });

  /* ---------- CV buttons appear only once a PDF is in the cv/ folder ---------- */
  document.querySelectorAll('[data-cv]').forEach(async a => {
    for (const url of a.dataset.cv.split(' ')) {
      try {
        const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        if (r.ok) { a.href = url; a.hidden = false; const pick = a.closest('.cv-pick'); if (pick) pick.hidden = false; return; }
      } catch (e) {}
    }
  });

  /* the CV language menu closes after a choice, a click elsewhere or Escape */
  const picks = [...document.querySelectorAll('.cv-pick')];
  document.addEventListener('click', e => picks.forEach(p => { if (!p.contains(e.target) || e.target.closest('.cv-menu a')) p.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') picks.forEach(p => { if (p.open) { p.open = false; p.querySelector('summary').focus(); } }); });

  /* ---------- Run something once when it scrolls into view ---------- */
  const onView = (el, fn, threshold = .35) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return fn(el);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { io.disconnect(); fn(el); }
    }), { threshold });
    io.observe(el);
  };
  const whileVisible = (el, start, stop) => {
    if (!el || !('IntersectionObserver' in window)) return start && start();
    new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? start() : stop()))).observe(el);
  };
  onView(document.getElementById('journey'), el => el.classList.add('play'), .25);

  const NS = 'http://www.w3.org/2000/svg';
  const css = name => getComputedStyle(root).getPropertyValue(name).trim();

  /* ---------- Hero fallback: SVG test track (phones, reduced motion, no WebGL) ---------- */
  const scene = document.getElementById('scene');
  let svgPlayed = false;
  const drawScene = (animate) => {
    if (!scene) return;
    const W = scene.clientWidth, H = scene.clientHeight; if (!W || !H) return;
    scene.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const top = H * .14, bot = H * .86, laneH = (bot - top) / 2;
    const L = Math.min(laneH * 1.15, W * .22), w = L * .46;
    const ex = Math.max(W * .14, L * .7), ey = top + laneH * 1.5, yUp = top + laneH * .5, ox = W * .66;
    const car = (x, y, ego) => {
      let o = '';
      for (const [fx, sd] of [[-.3, -1], [-.3, 1], [.3, -1], [.3, 1]]) {
        o += `<rect x="${x + fx * L - L * .09}" y="${y + sd * (w / 2 - 2) - w * .11}" width="${L * .18}" height="${w * .22}" rx="3" fill="var(--ink)"/>`;
      }
      o += `<rect x="${x - L / 2}" y="${y - w / 2}" width="${L}" height="${w}" rx="${w * .28}" fill="${ego ? 'var(--car)' : 'var(--other)'}" stroke="${ego ? 'var(--ink)' : 'var(--faint)'}" stroke-width="1.6"/>`;
      o += `<rect x="${x + L * .1}" y="${y - w * .36}" width="${L * .17}" height="${w * .72}" rx="${w * .12}" fill="var(--glass)"/>`;
      o += `<rect x="${x - L * .4}" y="${y - w * .3}" width="${L * .09}" height="${w * .6}" rx="${w * .08}" fill="var(--glass)"/>`;
      if (ego) o += `<rect x="${x + L * .33}" y="${y - w * .1}" width="${w * .2}" height="${w * .2}" rx="2" fill="var(--red)"/>`;
      return o;
    };
    const fx = ex + L / 2, a = ox - L * .7, b = ox + L * .7, c = b + (a - fx);
    let o = `<rect x="0" y="${top}" width="${W}" height="${bot - top}" fill="var(--road)"/>`;
    o += `<path d="M0 ${top}H${W}M0 ${bot}H${W}" stroke="var(--faint)" stroke-width="2" opacity=".55"/>`;
    o += `<path d="M0 ${top + laneH}H${W}" stroke="var(--faint)" stroke-width="2" stroke-dasharray="22 16" opacity=".6"/>`;
    [1.1, .85, .6].forEach((r, i) => (o += `<circle cx="${ex}" cy="${ey}" r="${L * r}" fill="none" stroke="var(--blue)" stroke-width="1.5" opacity="${[.18, .32, .5][i]}"/>`));
    for (let k = 0; k < 6; k++) {
      const d = laneH * k / 6, bad = d < w * 1.3, end = ox - L * .62, c1 = fx + (end - fx) * .5;
      o += `<path d="M${fx} ${ey}C${c1} ${ey} ${c1} ${ey - d} ${end} ${ey - d}" fill="none" stroke="${bad ? 'var(--red)' : 'var(--blue)'}" stroke-width="1.4" ${bad ? 'stroke-dasharray="5 5"' : ''} opacity="${bad ? .85 : .4}"/>`;
    }
    o += `<path id="chosen" d="M${fx} ${ey}C${(fx + a) / 2} ${ey} ${(fx + a) / 2} ${yUp} ${a} ${yUp}H${b}C${(b + c) / 2} ${yUp} ${(b + c) / 2} ${ey} ${c} ${ey}H${W + 20}" fill="none" stroke="var(--blue)" stroke-width="3.5" stroke-linecap="round"/>`;
    o += car(ox, ey, false) + car(ex, ey, true);
    scene.innerHTML = o;
    const p = scene.querySelector('#chosen');
    if (animate && !still && !svgPlayed && p.getTotalLength) {
      svgPlayed = true;
      const n = p.getTotalLength();
      p.style.strokeDasharray = n; p.style.strokeDashoffset = n; p.getBoundingClientRect();
      p.style.transition = 'stroke-dashoffset 1.8s ease-in-out .3s'; p.style.strokeDashoffset = 0;
    }
  };
  if (scene) {
    drawScene(true);
    new ResizeObserver(() => drawScene(false)).observe(scene);
  }

  /* ---------- Brake ECU: request vs. response, scope cursor + CAN log ---------- */
  const can = document.getElementById('can-body');
  if (can) {
    const ids = [['0x1A0', 'BrakeReq', '8'], ['0x2B4', 'WheelSpd_FL', '8'], ['0x2B5', 'WheelSpd_FR', '8'], ['0x1A1', 'BrakeResp', '8'], ['0x3C0', 'ECU_Status', '4'], ['0x2B6', 'WheelSpd_RL', '8']];
    const hex = () => Array.from({ length: 4 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(' ');
    let t = 1.2041, n = 0, timer;
    const row = (bad) => {
      const [id, name, dlc] = bad ? ['0x1A1', 'BrakeResp', '8'] : ids[n++ % ids.length];
      t += .01 + Math.random() * .004;
      const tr = document.createElement('tr'); if (bad) tr.className = 'bad';
      tr.innerHTML = `<td>${t.toFixed(4)}</td><td>${id}</td><td>${name}</td><td>${dlc}</td><td>${bad ? 'timeout' : hex()}</td>`;
      can.prepend(tr);
      while (can.children.length > 6) can.lastChild.remove();
    };
    for (let i = 0; i < 6; i++) row(false);
    let k = 0;
    const tick = () => { k++; row(k % 9 === 3); };
    if (!still) whileVisible(can.closest('.viz'), () => { clearInterval(timer); timer = setInterval(tick, 650); }, () => clearInterval(timer));
    else { row(true); }
  }

  /* ---------- Digital key: phone approaches, distance readout, lock state ---------- */
  const key = document.getElementById('key-svg');
  if (key) {
    const phone = key.querySelector('#phone'), dist = key.querySelector('#dist'), lock = key.querySelector('#lock'), rings = key.querySelectorAll('.ring');
    const cx = 200, cy = 92;
    let raf, t0;
    const frame = ts => {
      if (!t0) t0 = ts;
      const s = ((ts - t0) / 6000) % 1;
      const x = 360 - 210 * (0.5 - 0.5 * Math.cos(s * Math.PI * 2));
      phone.setAttribute('transform', `translate(${x} 110)`);
      const d = Math.max(0.3, (x - 230) / 40).toFixed(1);
      dist.textContent = `${d} m`;
      const near = x < 290;
      lock.textContent = near ? lock.dataset.open : lock.dataset.closed;
      lock.style.fill = near ? 'var(--blue)' : 'var(--faint)';
      rings.forEach((r, i) => {
        const p = ((ts - t0) / 1800 + i / 3) % 1;
        r.setAttribute('r', 28 + p * 70); r.setAttribute('opacity', (1 - p) * .6);
      });
      raf = requestAnimationFrame(frame);
    };
    if (!still) whileVisible(key, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }, () => cancelAnimationFrame(raf));
    else { phone.setAttribute('transform', 'translate(270 110)'); dist.textContent = '1.0 m'; }
  }

  /* ---------- Evasive manoeuvre: candidate paths + a car that drives the plan ---------- */
  const plan = document.getElementById('plan-svg'), range = document.getElementById('gap'), out = document.getElementById('gap-out');
  if (plan && range) {
    const g = plan.querySelector('#cands'), egoCar = plan.querySelector('#ego'), obst = plan.querySelector('#obst'), verdict = plan.querySelector('#verdict');
    const x0 = 50, y0 = 150, scale = 6.2;
    let route = null, stopX = 0, touched = false, demo = 0, phase = 0, last = 0, raf2 = 0;
    const demoGaps = [40, 31, 47, 24, 36];
    const draw = () => {
      const gap = +range.value;               // distance to the stopped vehicle in metres
      out.value = `${gap} m`;
      const ox = x0 + gap * scale;
      obst.setAttribute('transform', `translate(${ox} 150)`);
      let o = '', best = null;
      for (let k = 0; k < 7; k++) {
        const len = 14 + k * 4.5;            // lateral move finishes after len metres
        const endX = x0 + len * scale;
        const aLat = 2 * Math.PI * 3.5 * 11.1 * 11.1 / (len * len); // peak lateral accel, sine lane change, 3.5 m at 40 km/h
        const ok = len < gap - 2 && aLat < 3.0;
        if (ok && !best) best = { endX };
        const c = (x0 + endX) / 2;
        o += `<path class="cand" style="--d:${k * 70}ms" d="M${x0} ${y0}C${c} ${y0} ${c} ${y0 - 70} ${endX} ${y0 - 70}H${Math.max(endX, ox + 70)}" fill="none" stroke="${ok ? 'var(--blue)' : 'var(--red)'}" stroke-width="1.5" ${ok ? '' : 'stroke-dasharray="5 5"'} opacity="${ok ? .4 : .75}"/>`;
      }
      if (best) {
        const c = (x0 + best.endX) / 2, back = Math.max(best.endX, ox + 70);
        o += `<path id="route" d="M${x0} ${y0}C${c} ${y0} ${c} ${y0 - 70} ${best.endX} ${y0 - 70}H${back}C${back + 40} ${y0 - 70} ${back + 40} ${y0} ${back + 80} ${y0}H460" fill="none" stroke="var(--blue)" stroke-width="4" stroke-linecap="round"/>`;
      } else {
        o += `<path d="M${x0} ${y0}H${ox - 34}" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/><path d="M${ox - 30} ${y0 - 14}V${y0 + 14}" stroke="var(--red)" stroke-width="3"/>`;
      }
      g.innerHTML = o;
      route = best ? g.querySelector('#route') : null;
      stopX = ox - 52;
      verdict.textContent = best ? plan.dataset.ok : plan.dataset.stop;
      verdict.style.fill = best ? 'var(--blue)' : 'var(--red)';
      plan.classList.remove('fresh'); void plan.getBoundingClientRect(); plan.classList.add('fresh');
      phase = 0;
    };
    const placeCar = (x, y, ang) => egoCar.setAttribute('transform', `translate(${x} ${y}) rotate(${ang})`);
    const tick = now => {
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      phase += dt / 3.6;                     // one run takes 3.6 s
      const p = Math.min(1, Math.max(0, (phase - .15) / .85)), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      if (route) {
        const L = route.getTotalLength(), d = e * L, a = route.getPointAtLength(d), b = route.getPointAtLength(Math.min(L, d + 2));
        placeCar(a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
      } else {
        const k = 1 - Math.pow(1 - p, 2.2);    // brakes to a stop behind the obstacle
        placeCar(x0 + (stopX - x0) * k, y0, 0);
      }
      if (phase > 1.35) {
        if (!touched) { demo = (demo + 1) % demoGaps.length; range.value = demoGaps[demo]; draw(); }
        else phase = 0;
      }
      raf2 = requestAnimationFrame(tick);
    };
    range.addEventListener('input', () => { touched = true; draw(); });
    draw();
    if (!still) whileVisible(plan, () => { cancelAnimationFrame(raf2); last = 0; raf2 = requestAnimationFrame(tick); }, () => cancelAnimationFrame(raf2));
    else placeCar(x0, y0, 0);
  }

  /* ---------- Oscilloscope cursor over brake request / ECU response ---------- */
  const scope = document.getElementById('scope-cursor');
  if (scope && !still) {
    let r3 = 0, s0 = 0;
    const sweep = ts => { if (!s0) s0 = ts; const x = ((ts - s0) / 3200 % 1) * 400; scope.setAttribute('transform', `translate(${x} 0)`); r3 = requestAnimationFrame(sweep); };
    whileVisible(scope.closest('svg'), () => { cancelAnimationFrame(r3); r3 = requestAnimationFrame(sweep); }, () => cancelAnimationFrame(r3));
  }


  /* ---------- Experience: a car drives down the career road as you scroll ---------- */
  const road = document.getElementById('career-road');
  if (road) {
    const car = road.querySelector('.road-car'), fill = road.querySelector('.road-fill'), stops = [...road.parentElement.querySelectorAll('.job')];
    let ticking = false;
    const upd = () => {
      ticking = false;
      const r = road.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * .55 - r.top) / r.height));
      car.style.transform = `translate(-50%, ${p * (r.height - 34)}px) rotate(180deg)`;
      fill.style.height = `${p * 100}%`;
      const y = r.top + p * r.height;
      stops.forEach(j => j.classList.toggle('passed', j.getBoundingClientRect().top < y + 10));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd); upd();
  }

  /* ---------- V-model: a test signal runs down the left side and back up the right ---------- */
  const vm = document.getElementById('vmodel');
  if (vm) {
    const path = vm.querySelector('#vpath'), pulse = vm.querySelector('#vpulse'), nodes = [...vm.querySelectorAll('.vnode')];
    const L = path.getTotalLength();
    let r4 = 0, v0 = 0;
    const run = ts => {
      if (!v0) v0 = ts;
      const k = ((ts - v0) / 7000) % 1, pt = path.getPointAtLength(k * L);
      pulse.setAttribute('cx', pt.x); pulse.setAttribute('cy', pt.y);
      const idx = Math.min(nodes.length - 1, Math.floor(k * nodes.length));
      nodes.forEach((n, i) => n.classList.toggle('lit', i === idx));
      r4 = requestAnimationFrame(run);
    };
    if (!still) whileVisible(vm, () => { cancelAnimationFrame(r4); r4 = requestAnimationFrame(run); }, () => cancelAnimationFrame(r4));
  }

  /* ---------- Skills: a 3D sphere of tools, drag to spin ---------- */
  const sph = document.getElementById('skill-sphere');
  if (sph) {
    const tags = [...sph.querySelectorAll('span')], N = tags.length;
    const pos = tags.map((_, i) => {
      const y = 1 - (i + .5) * 2 / N, r = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(th) * r, y, Math.sin(th) * r];
    });
    let ax = -.25, ay = 0, vx = 0, vy = .0035, drag = null, r5 = 0;
    const render = () => {
      const R = Math.min(sph.clientWidth * (sph.clientWidth < 520 ? .27 : .4), sph.clientHeight * .46), cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      pos.forEach(([x, y, z], i) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const sc = .62 + (z2 + 1) * .3;
        const t = tags[i];
        t.style.transform = `translate(-50%, -50%) translate3d(${x1 * R}px, ${y2 * R}px, 0) scale(${sc})`;
        t.style.opacity = .25 + (z2 + 1) * .375;
        t.style.zIndex = Math.round((z2 + 1) * 100);
      });
    };
    const spin = () => { if (!drag) { ay += vy; ax += vx; vx *= .96; vy = vy * .985 + .0035 * .015; } render(); r5 = requestAnimationFrame(spin); };
    sph.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; sph.setPointerCapture(e.pointerId); });
    sph.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
      ay += dx * .008; ax -= dy * .008; vy = dx * .0015; vx = -dy * .0015; render();
    });
    addEventListener('pointerup', () => (drag = null));
    new ResizeObserver(render).observe(sph);
    if (!still) whileVisible(sph, () => { cancelAnimationFrame(r5); r5 = requestAnimationFrame(spin); }, () => cancelAnimationFrame(r5));
    else render();
  }

  /* ---------- Education and awards: cards tilt towards the pointer ---------- */
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg) translateZ(0)`;
        c.style.setProperty('--gx', `${(x + .5) * 100}%`); c.style.setProperty('--gy', `${(y + .5) * 100}%`);
      });
      c.addEventListener('pointerleave', () => (c.style.transform = ''));
    });
  }

  /* ---------- Contact band: a live CAN bus signal (CAN_H / CAN_L) ---------- */
  const cv = document.getElementById('canwave');
  if (cv) {
    const ctx = cv.getContext('2d');
    const bits = Array.from({ length: 400 }, () => (Math.random() < .45 ? 0 : 1));
    let r6 = 0, off = 0;
    const paint = () => {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const bw = 26, mid = h - 46, amp = 14;
      const lines = [[-1, 'rgba(255,255,255,.55)'], [1, 'rgba(255,120,130,.65)']];
      lines.forEach(([sgn, c]) => {
        ctx.beginPath(); ctx.strokeStyle = c; ctx.lineWidth = 1.6;
        const base = Math.floor(off / bw), sh = off % bw;
        for (let j = 0; j * bw - sh < w + bw; j++) {
          const b = bits[(base + j) % 400], x = j * bw - sh, y = mid + (b ? 0 : sgn * amp) + sgn * 6;
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          ctx.lineTo(x + bw, y);
        }
        ctx.stroke();
      });
      off += .6; r6 = requestAnimationFrame(paint);
    };
    if (!still) whileVisible(cv, () => { cancelAnimationFrame(r6); r6 = requestAnimationFrame(paint); }, () => cancelAnimationFrame(r6));
  }

  /* ---------- Gentle entrance for the larger visuals ---------- */
  document.querySelectorAll('.rise').forEach(el => (still ? el.classList.add('in') : onView(el, e => e.classList.add('in'), .12)));

  /* ---------- 3D globe for the journey, loaded only when it comes near ---------- */
  const gl3 = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  const globeHost = document.getElementById('globe');
  if (globeHost && gl3) {
    const io2 = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) {
        io2.disconnect();
        import(new URL(globeHost.dataset.src, location.href).href).then(m => m.start(globeHost, globeHost.dataset.base)).catch(() => {});
      }
    }, { rootMargin: '400px' });
    io2.observe(globeHost);
  }

  /* ---------- Robot: signals travel along the buses ---------- */
  const bus = document.querySelectorAll('.bus');
  if (bus.length && !still) bus.forEach(p => p.classList.add('flow'));
})();
