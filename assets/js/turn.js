/* Starts the scroll-driven opening, the moving skill rows and the closing name. */
(() => {
  const split = el => { const s = el.textContent; el.setAttribute('aria-label', s.replace(/\n/g, ' ')); el.setAttribute('role', 'text'); el.textContent = ''; let i = 0;
    s.split(/(\s)/).forEach(w => { if (/^\s$/.test(w)) { el.append(w); return; } const b = document.createElement('b'); b.style.cssText = 'white-space:nowrap;font-weight:inherit'; b.setAttribute('aria-hidden', 'true');
      for (const c of w) { const x = document.createElement('span'); x.textContent = c; x.style.setProperty('--i', i++); b.append(x); } el.append(b); }); };
  const turn = document.getElementById('start'), head = document.querySelector('.site-header'), name = document.querySelector('.bigname');
  turn.querySelectorAll('.turn-step strong').forEach(split); split(name);
  document.querySelectorAll('.marquee div').forEach(d => { d.innerHTML = d.innerHTML.repeat(4); });
  new IntersectionObserver(e => name.classList.toggle('in', e[0].isIntersecting), { threshold: .2 }).observe(name);
  new IntersectionObserver(e => head.classList.toggle('on-stage', e[0].isIntersecting), { rootMargin: '0px 0px -80% 0px' }).observe(turn);
  const gl = (() => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } })();
  const flat = () => turn.classList.add('flat');
  if (gl) import(new URL('turn3d.js', document.currentScript.src)).then(m => m.start(turn)).catch(e => { console.warn(e); flat(); }); else flat();
})();
