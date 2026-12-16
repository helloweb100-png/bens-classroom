/* =====================================================================
   Ben's Classroom · «El pasaporte al inglés»
   Núcleo vanilla. anime.js (opcional) solo para contadores.
   Todo el contenido es visible por defecto: el JS solo lo mejora.
   ===================================================================== */
document.documentElement.classList.add('js');

/* ---- ÚNICA constante de WhatsApp (número con lada de país, sin + ni espacios) ---- */
const WHATSAPP_NUMBER = "523151136888";

(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktopMQ = matchMedia('(min-width: 1024px)');
  const safe = (fn, name) => { try { fn(); } catch (e) { console.warn('[bens] ' + (name || fn.name), e); } };

  let started = false;      // la página ya salió del cargador
  let pinned = false;       // modo anclado (≥1024 y sin reduced-motion)

  /* ===================================================================
     WHATSAPP
     =================================================================== */
  const hasWA = String(WHATSAPP_NUMBER || '').replace(/\D/g, '').length >= 10;
  function waLink(texto) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);
  }
  const WA_MSG = {
    general: 'Hola Teacher Ben, quiero información de las clases de inglés.',
    header: 'Hola Teacher Ben, quiero información de las clases de inglés.',
    hero: 'Hola Teacher Ben, quiero mi primera clase de inglés. ¿Me compartes informes?',
    presencial: 'Hola Teacher Ben, quiero información de las clases presenciales en mi comunidad.',
    particulares: 'Hola Teacher Ben, quiero información de las clases particulares de inglés.',
    linea: 'Hola Teacher Ben, quiero información de las clases de inglés en línea.',
    teacher: 'Hola Teacher Ben, me gustaría conocerte y saber cómo son tus clases.',
    galeria: 'Hola Teacher Ben, quiero ser parte de tus clases de inglés. ¿Cómo empiezo?',
    aula: 'Hola Teacher Ben, te cuento lo que necesito para aprender inglés.',
    faq: 'Hola Teacher Ben, tengo una duda sobre las clases.',
    cierre: 'Hola Teacher Ben, estoy listo para empezar con mis clases de inglés.',
    float: 'Hola Teacher Ben, quiero información de las clases de inglés.',
    cambridge: 'Hola Teacher Ben, quiero información sobre la preparación para los exámenes Cambridge.',
    extranjeros: 'Hola Teacher Ben, quiero información sobre las prácticas con extranjeros.',
    spanish: "Hi Teacher Ben! I'd like information about your Spanish classes.",
    suc_melaque: 'Hola Teacher Ben, quiero información de la sucursal de Melaque.',
    suc_barra: 'Hola Teacher Ben, quiero información de la sucursal de Barra de Navidad.',
    suc_jaluco: 'Hola Teacher Ben, quiero información de la sucursal de Jaluco.',
    suc_cihuatlan: 'Hola Teacher Ben, quiero información de la sucursal de Cihuatlán.'
  };
  safe(function setupWA() {
    if (!hasWA) {
      root.classList.add('no-wa');
      $$('[data-wa]').forEach(el => { el.hidden = true; });
      const fab = $('#fabWrap'); if (fab) fab.hidden = true;
      return;
    }
    $$('[data-wa]').forEach(el => {
      el.href = waLink(WA_MSG[el.dataset.wa] || WA_MSG.general);
      el.target = '_blank';
      el.rel = 'noopener';
    });
  }, 'whatsapp');

  /* ===================================================================
     UTILIDADES DE TEXTO (partir en letras / palabras)
     =================================================================== */
  function mk(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

  function splitLetters(el) {
    let i = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const txt = n.textContent;
          const frag = document.createDocumentFragment();
          txt.split(/(\s+)/).forEach((part, idx) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const prev = idx === 0 ? n.previousSibling : null;
            if (prev && prev.nodeType === 1 && prev.classList.contains('w') && /^[.,;:!?¿¡)]+$/.test(part)) {
              prev.lastElementChild.appendChild(document.createTextNode(part));
              return;
            }
            const w = mk('span', 'w');
            Array.from(part).forEach(ch => {
              const l = mk('span', 'l'); l.textContent = ch; l.style.setProperty('--i', i++); w.appendChild(l);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          if (n.hasAttribute('data-nosplit')) {
            const w = mk('span', 'w'), l = mk('span', 'l');
            l.style.setProperty('--i', i++); n.style.whiteSpace = 'nowrap';
            n.replaceWith(w); l.appendChild(n); w.appendChild(l);
          } else if (n.tagName.toLowerCase() !== 'svg') walk(n);
        }
      });
    })(el);
  }

  function splitWords(el) {
    const words = [];
    (function walk(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = mk('span', 'mw'); s.textContent = part; frag.appendChild(s); words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
    return words;
  }

  safe(function () { const h = $('#h1'); if (h) splitLetters(h); }, 'split h1');
  const maniWords = (function () { const t = $('#maniText'); let w = []; safe(() => { if (t) w = splitWords(t); }, 'split mani'); return w; })();

  /* ===================================================================
     CARGADOR
     =================================================================== */
  const loader = $('#loader');
  const LD_WORDS = ['Hello', 'Hola', "Let's talk", '¡Vamos!'];
  const ldStart = performance.now();
  let ldExited = false;

  function ldTick() {
    const t = performance.now() - ldStart;
    const pct = Math.min(100, Math.round((t / 1350) * 100));
    const p = $('#ldPct'); if (p) p.textContent = pct;
    const w = $('#ldWord'); if (w) w.textContent = LD_WORDS[Math.floor(t / 450) % LD_WORDS.length];
    if (t < 1400 && !ldExited) requestAnimationFrame(ldTick);
  }
  function exitLoader() {
    if (ldExited) return; ldExited = true;
    const p = $('#ldPct'); if (p) p.textContent = 100;
    if (loader) {
      loader.classList.add('out');
      setTimeout(() => { loader.hidden = true; loader.remove(); }, 640);
    }
    setTimeout(startPage, 220);
  }
  if (loader) {
    requestAnimationFrame(ldTick);
    setTimeout(exitLoader, 1400);
  }
  setTimeout(() => { exitLoader(); startPage(); }, 2400); // respaldo

  function startPage() {
    if (started) return;
    started = true;
    root.classList.add('hero-ready');
    safe(initReveal, 'reveal');
    onScroll();
  }

  /* ===================================================================
     REVELADOS (IntersectionObserver + respaldo por geometría)
     =================================================================== */
  const revealEls = $$('.reveal, .reveal-x');
  function runCounter(node) {
    if (node.dataset.counted) return;
    node.dataset.counted = '1';
    const target = parseInt(node.dataset.count, 10) || 0;
    if (reduced) { node.textContent = target; return; }
    const obj = { v: 0 };
    if (window.anime) {
      window.anime({ targets: obj, v: target, round: 1, duration: 1400, easing: 'easeOutExpo', update: () => { node.textContent = obj.v; } });
    } else {
      const t0 = performance.now();
      (function step(now) {
        const k = clamp((now - t0) / 1400);
        node.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
  }
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    setTimeout(() => el.classList.add('done'), 1900);
    $$('[data-count]', el).forEach(runCounter);
  }
  function sweep() {
    if (!started) return;
    const vh = innerHeight;
    revealEls.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh * 0.94) show(el);
    });
  }
  function initReveal() {
    if (reduced) { revealEls.forEach(show); $$('[data-count]').forEach(runCounter); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(el => io.observe(el));
    }
    sweep();
    setTimeout(sweep, 2000);
  }
  // Respaldo duro: si por algo el arranque nunca ocurrió, nada se queda oculto
  setTimeout(() => { if (!started) startPage(); sweep(); }, 3200);

  /* ===================================================================
     MARQUEE · barras de audio · typewriter
     =================================================================== */
  safe(function marquee() {
    $$('.mq-track').forEach(track => {
      const g = $('.mq-group', track);
      if (!g) return;
      for (let i = 0; i < 3; i++) { const c = g.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); }
    });
  }, 'marquee');
  safe(function bars() {
    $$('.wave[data-bars]').forEach(w => {
      const n = parseInt(w.dataset.bars, 10) || 24;
      for (let i = 0; i < n; i++) { const b = document.createElement('i'); b.style.setProperty('--k', i); w.appendChild(b); }
    });
  }, 'bars');
  safe(function typewriter() {
    const el = $('#typeTxt'); if (!el || reduced) return;
    const full = el.dataset.type || el.textContent;
    const ticks = $('.ticks');
    let i = 0, dir = 1;
    el.textContent = '';
    (function loop() {
      let delay = 55;
      if (dir === 1) {
        i++; el.textContent = full.slice(0, i);
        if (i >= full.length) { if (ticks) ticks.classList.add('on'); dir = 0; delay = 2600; }
      } else if (dir === 0) {
        if (ticks) ticks.classList.remove('on'); dir = -1; delay = 300;
      } else {
        el.textContent = ''; i = 0; dir = 1; delay = 600;
      }
      setTimeout(loop, delay);
    })();
  }, 'typewriter');

  /* ===================================================================
     CANVAS «alphabet drift» (hero y cierre)
     =================================================================== */
  function Drift(canvas, count, palette, alphaRange) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], running = false, visible = true, last = 0;
    const mouse = { x: -999, y: -999 };
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const rnd = (a, b) => a + Math.random() * (b - a);

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(initial) {
      const s = rnd(16, 72);
      return {
        x0: rnd(0, w), y: initial ? rnd(0, h) : h + s, s, vy: -rnd(.12, .4), ph: rnd(0, 6.28), amp: rnd(8, 30),
        sp: rnd(.4, 1.1), rot: rnd(-.4, .4), vr: rnd(-.004, .004), ch: letters[Math.floor(Math.random() * 26)],
        col: palette[Math.floor(Math.random() * palette.length)], a: rnd(alphaRange[0], alphaRange[1]), ox: 0, oy: 0
      };
    }
    function init() { resize(); parts = []; const n = w < 720 ? Math.round(count * .5) : count; for (let i = 0; i < n; i++) parts.push(make(true)); }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      parts.forEach(p => {
        const x = p.x0 + Math.sin(t * .001 * p.sp + p.ph) * p.amp + p.ox;
        const y = p.y + p.oy;
        ctx.save();
        ctx.translate(x, y); ctx.rotate(p.rot);
        ctx.font = '800 ' + p.s + 'px "Bricolage Grotesque", "Segoe UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(' + p.col + ',' + p.a + ')';
        ctx.fillText(p.ch, 0, 0);
        ctx.restore();
      });
    }
    function update(dt, t) {
      parts.forEach((p, i) => {
        p.y += p.vy * dt * 60 / 16.6667 * 1; p.rot += p.vr * dt / 16.6667;
        const x = p.x0 + Math.sin(t * .001 * p.sp + p.ph) * p.amp;
        const dx = x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140 && d > 0) { const f = (140 - d) / 140; p.ox += (dx / d) * f * 3; p.oy += (dy / d) * f * 3; }
        p.ox *= .93; p.oy *= .93;
        if (p.y < -p.s) parts[i] = make(false);
      });
    }
    function loop(now) {
      if (!running) return;
      const dt = Math.min(50, now - (last || now)); last = now;
      update(dt, now); draw(now);
      requestAnimationFrame(loop);
    }
    function start() { if (running || reduced) return; running = true; last = 0; requestAnimationFrame(loop); }
    function stop() { running = false; }

    init();
    if (reduced) { draw(0); } else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }, { threshold: 0 }).observe(canvas);
      } else start();
      if (finePointer) window.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      }, { passive: true });
    }
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { init(); if (reduced) draw(0); }, 200); });
  }
  safe(function () { const c = $('#fx'); if (c) Drift(c, 60, ['180,0,0', '15,150,212', '11,43,94'], [.08, .22]); }, 'fx hero');
  safe(function () { const c = $('#fx2'); if (c) Drift(c, 28, ['251,247,240', '15,150,212', '214,42,30'], [.07, .2]); }, 'fx cierre');

  /* ===================================================================
     HEADER · MENÚ
     =================================================================== */
  safe(function menu() {
    const burger = $('#burger'), menuEl = $('#menu');
    if (!burger || !menuEl) return;
    function set(open) {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menuEl.setAttribute('aria-hidden', String(!open));
    }
    burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    $$('a', menuEl).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    desktopMQ.addEventListener && desktopMQ.addEventListener('change', e => { if (e.matches) set(false); });
  }, 'menu');

  /* ===================================================================
     CURSOR · MAGNÉTICO · INCLINACIÓN DEL PASAPORTE
     =================================================================== */
  safe(function cursor() {
    if (!finePointer || reduced || !desktopMQ.matches) return;
    const c = $('#cursor'); if (!c) return;
    root.classList.add('cursor-on');
    let tx = -100, ty = -100, x = -100, y = -100, running = false;
    function loop() {
      x += (tx - x) * .18; y += (ty - y) * .18;
      c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      if (Math.abs(tx - x) + Math.abs(ty - y) > .3) requestAnimationFrame(loop); else running = false;
    }
    window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!running) { running = true; requestAnimationFrame(loop); } }, { passive: true });
    document.addEventListener('mouseover', e => {
      c.classList.toggle('big', !!e.target.closest('a, button, summary, .rchip, [data-cursor]'));
    });
  }, 'cursor');

  safe(function magnetic() {
    if (!finePointer || reduced || !desktopMQ.matches) return;
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + (dx * .25).toFixed(1) + 'px,' + (dy * .35).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }, 'magnetic');

  safe(function tilt() {
    const hero = $('#inicio'), card = $('.pp-card');
    if (!hero || !card || !finePointer || reduced) return;
    let rx = 0, ry = 0, trx = 0, try_ = 0, running = false;
    function loop() {
      rx += (trx - rx) * .09; ry += (try_ - ry) * .09;
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      if (Math.abs(trx - rx) + Math.abs(try_ - ry) > .02) requestAnimationFrame(loop); else running = false;
    }
    const go = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      try_ = nx * 16; trx = -ny * 16; go();
    });
    hero.addEventListener('pointerleave', () => { trx = 0; try_ = 0; go(); });
  }, 'tilt');

  /* ===================================================================
     TARJETAS «CAMINO»: sellos, ruta y avión
     =================================================================== */
  const camino = $('#ruta'), rail = $('#rail'), railWrap = $('#railWrap');
  const routePath = $('#routePath'), plane = $('#plane');
  const stamps = $$('.st');
  let routeLen = 0;
  safe(function () { if (routePath && routePath.getTotalLength) routeLen = routePath.getTotalLength(); }, 'route len');

  function updateRoute(p) {
    if (!pinned || !routeLen || !plane) return;
    const box = routePath.ownerSVGElement.getBoundingClientRect();
    const k = box.width / 1000;
    const l = routeLen * p;
    const a = routePath.getPointAtLength(l), b = routePath.getPointAtLength(Math.min(routeLen, l + 2));
    routePath.style.strokeDasharray = routeLen;
    routePath.style.strokeDashoffset = routeLen * (1 - p);
    plane.style.left = (a.x * k) + 'px';
    plane.style.top = a.y + 'px';
    const ang = Math.atan2(b.y - a.y, (b.x - a.x) * k) * 180 / Math.PI;
    plane.style.transform = 'rotate(' + (ang + 20).toFixed(1) + 'deg)';
  }
  function checkStamps() {
    if (!camino) return;
    const vh = innerHeight, vw = innerWidth;
    stamps.forEach(st => {
      const stamp = $('.stamp', st);
      if (!stamp || stamp.classList.contains('on')) return;
      const r = st.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      if (r.top < vh * .92 && r.bottom > vh * .08 && cx > vw * .06 && cx < vw * .8) stamp.classList.add('on');
    });
  }
  if (railWrap) railWrap.addEventListener('scroll', () => onScroll(), { passive: true });
  setTimeout(() => $$('.stamp').forEach(s => { const r = s.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0) s.classList.add('on'); }), 2600);

  /* ===================================================================
     MEDIDAS (modo anclado)
     =================================================================== */
  const tb = $('#teacher-ben');
  function measure() {
    pinned = desktopMQ.matches && !reduced;
    root.classList.toggle('pinned', pinned);
    if (camino && rail) {
      if (pinned) {
        const shift = Math.max(0, rail.scrollWidth - innerWidth + 24);
        camino.style.setProperty('--shift', shift);
        camino.style.height = (innerHeight + shift) + 'px';
      } else {
        camino.style.removeProperty('--shift');
        camino.style.height = '';
        if (routePath) { routePath.style.strokeDasharray = ''; routePath.style.strokeDashoffset = ''; }
      }
    }
    if (tb && !pinned) { tb.style.removeProperty('--p1'); tb.style.removeProperty('--p2'); }
  }

  /* ===================================================================
     MOTOR DE SCROLL (un solo rAF por evento)
     =================================================================== */
  const progEls = $$('[data-progress]');
  const cards = $$('.mcard');
  const header = $('#header');
  const mqs = $$('.mq');
  const auto = { aulaFrame: $('#aulaFrame') };
  let ticking = false, lastY = scrollY, skew = 0, lastMani = -1;

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = Math.max(1, root.scrollHeight - vh);
    root.style.setProperty('--scroll', clamp(y / max).toFixed(4));
    if (header) header.classList.toggle('scrolled', y > 40);

    /* velocidad → inclinación de la cinta */
    const dy = y - lastY; lastY = y;
    const target = clamp(dy * .12, -4, 4);
    skew += (target - skew) * .25;
    if (!reduced) mqs.forEach(m => m.style.setProperty('--skew', skew.toFixed(2)));

    /* progreso por sección */
    progEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) return;
      let p;
      if (el.dataset.progress === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh));
      else p = clamp((vh - r.top) / (vh + r.height));
      el.style.setProperty('--p', p.toFixed(4));

      if (el.id === 'ruta') updateRoute(p);
      else if (el.id === 'teacher-ben' && pinned) {
        el.style.setProperty('--p1', clamp(p / .5).toFixed(4));
        el.style.setProperty('--p2', clamp((p - .5) / .5).toFixed(4));
      } else if (el.id === 'aula' && !reduced) {
        el.style.setProperty('--pa', clamp((p - .18) / .3).toFixed(4));
      } else if (el.id === 'manifiesto' && maniWords.length) {
        const n = maniWords.length;
        const lit = reduced ? n : Math.round(clamp(p / .78) * n);
        if (lit !== lastMani) { lastMani = lit; maniWords.forEach((w, i) => w.classList.toggle('lit', i < lit)); }
      }
    });

    /* tarjetas apiladas */
    if (!reduced) {
      for (let i = 0; i < cards.length - 1; i++) {
        const top = cards[i + 1].getBoundingClientRect().top;
        const stick = 84 + (i + 1) * 18;
        cards[i].style.setProperty('--p', clamp((vh * .95 - top) / (vh * .95 - stick)).toFixed(3));
      }
    }

    checkStamps();
    sweep();
    if (Math.abs(skew) > .03 && Math.abs(target) < .01) requestAnimationFrame(() => { ticking = false; onScroll(); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { measure(); onScroll(); }, 120);
    onScroll();
  });
  window.addEventListener('load', () => { measure(); onScroll(); });
  measure();
  frame();

  /* ===================================================================
     BENTO: borde que sigue al puntero
     =================================================================== */
  safe(function bento() {
    if (!finePointer) return;
    $$('.bcard').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  }, 'bento');

  /* ===================================================================
     AULA: puntos interactivos
     =================================================================== */
  safe(function aula() {
    const info = $('#hsInfo'), title = $('#hsTitle'), text = $('#hsText');
    const pts = $$('.hs'); if (!info || !pts.length) return;
    const DATA = [
      { t: 'Televisión', x: 'Videos de situaciones reales para practicar listening.' },
      { t: 'Placa del logo', x: "Un salón con la identidad de Ben's Classroom." },
      { t: 'Pizarrón', x: 'Frases del día a día, como “Could I have a coffee, please?”.' },
      { t: 'Tablet', x: 'Ejercicios de listening en la mesa de cada alumno.' }
    ];
    let cur = 0, lastUser = 0;
    function set(i, user) {
      if (user) lastUser = Date.now();
      if (i === cur && title.textContent === DATA[i].t) { pts.forEach((p, k) => p.classList.toggle('on', k === i)); return; }
      cur = i;
      pts.forEach((p, k) => { p.classList.toggle('on', k === i); p.setAttribute('aria-pressed', String(k === i)); });
      info.classList.add('swap');
      setTimeout(() => {
        title.textContent = DATA[i].t; text.textContent = DATA[i].x;
        info.classList.toggle('top', parseFloat(pts[i].style.getPropertyValue('--y')) > 50);
        info.classList.remove('swap');
      }, reduced ? 0 : 220);
    }
    pts.forEach((p, i) => {
      p.addEventListener('pointerenter', () => set(i, true));
      p.addEventListener('focus', () => set(i, true));
      p.addEventListener('click', () => set(i, true));
    });
    set(0, false);
    if (!reduced) setInterval(() => { if (Date.now() - lastUser > 8000) set((cur + 1) % pts.length, false); }, 3000);
  }, 'aula');

  /* ===================================================================
     FORMULARIO EN 3 PASOS → WHATSAPP
     =================================================================== */
  safe(function form() {
    const f = $('#contactForm'); if (!f) return;
    const steps = $$('.step', f), bars = $$('.steps-bar i', f);
    const next = $('#btnNext'), back = $('#btnBack'), send = $('#btnSend');
    const msg = $('#formMsg'), ok = $('#formOk'), okLink = $('#okLink');
    const phMsg = $('#phMsg'), phTxt = $('#phTxt');
    let cur = 0, typingT = null;

    const val = n => { const r = f.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; };
    function build(preview) {
      const quien = val('quien') || (preview ? '[quién aprende]' : '');
      const mod = val('modalidad') || (preview ? '[modalidad]' : '');
      const nombre = ($('#f-nombre').value || '').trim() || (preview ? '[tu nombre]' : '');
      const com = $('#f-comunidad').value;
      const nota = ($('#f-nota').value || '').trim();
      return 'Hola Teacher Ben, soy ' + nombre + '. Quiero información de clases de inglés (' + mod + ') para ' + quien + '. Comunidad: ' + com + '.' + (nota ? ' ' + nota : '');
    }
    function preview() {
      if (!phMsg) return;
      phMsg.classList.add('typing');
      clearTimeout(typingT);
      typingT = setTimeout(() => { phTxt.textContent = build(true); phMsg.classList.remove('typing'); }, reduced ? 0 : 650);
    }
    function show(n) {
      cur = n;
      steps.forEach((s, i) => s.classList.toggle('active', i === n));
      bars.forEach((b, i) => b.classList.toggle('on', i <= n));
      back.hidden = n === 0; next.hidden = n === 2; send.hidden = n !== 2;
      msg.textContent = '';
    }
    next.addEventListener('click', () => {
      if (cur === 0 && !val('quien')) { msg.textContent = 'Elige quién va a aprender para continuar.'; return; }
      if (cur === 1 && !val('modalidad')) { msg.textContent = 'Elige cómo te gustaría aprender para continuar.'; return; }
      show(cur + 1);
    });
    back.addEventListener('click', () => show(Math.max(0, cur - 1)));
    f.addEventListener('change', preview);
    f.addEventListener('input', e => { if (e.target.matches('#f-nombre,#f-nota')) { clearTimeout(f._t); f._t = setTimeout(preview, 350); } });
    phTxt.textContent = build(true);

    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!hasWA) return;
      if (!val('quien')) { show(0); msg.textContent = 'Elige quién va a aprender.'; return; }
      if (!val('modalidad')) { show(1); msg.textContent = 'Elige cómo te gustaría aprender.'; return; }
      const nombre = ($('#f-nombre').value || '').trim();
      if (!nombre) { show(2); msg.textContent = 'Escribe tu nombre para que Teacher Ben sepa con quién habla.'; $('#f-nombre').focus(); return; }
      const url = waLink(build(false));
      okLink.href = url;
      ok.hidden = false;
      msg.textContent = '';
      confetti();
      window.open(url, '_blank', 'noopener');
    });
  }, 'form');

  function confetti() {
    const c = $('#confetti'); if (!c || reduced) return;
    const ctx = c.getContext('2d');
    const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = r.width * dpr; c.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#B40000', '#0F96D4', '#0B2B5E', '#D62A1E'];
    const ps = Array.from({ length: 42 }, () => ({
      x: Math.random() * r.width, y: -20 - Math.random() * 60, vy: 1.5 + Math.random() * 2.5, vx: (Math.random() - .5) * 2,
      s: 14 + Math.random() * 18, ch: String.fromCharCode(65 + Math.floor(Math.random() * 26)), c: cols[Math.floor(Math.random() * 4)], rot: Math.random() * 6
    }));
    const t0 = performance.now();
    (function step(now) {
      const t = now - t0;
      ctx.clearRect(0, 0, r.width, r.height);
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += .05;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = clamp(1 - t / 2200);
        ctx.fillStyle = p.c; ctx.font = '800 ' + p.s + 'px "Bricolage Grotesque", sans-serif'; ctx.fillText(p.ch, 0, 0); ctx.restore();
      });
      if (t < 2200) requestAnimationFrame(step); else ctx.clearRect(0, 0, r.width, r.height);
    })(t0);
  }

  /* ===================================================================
     BOTÓN FLOTANTE · GLOBO
     =================================================================== */
  safe(function fab() {
    const b = $('#fabBubble'); if (!b || !hasWA) return;
    function cycle() {
      b.classList.add('show');
      setTimeout(() => b.classList.remove('show'), 5000);
    }
    setTimeout(function again() { cycle(); setTimeout(again, 30000); }, 6000);
  }, 'fab');

  /* ===================================================================
     VIDEO DE TEACHER BEN (ventana; el video se descarga solo al abrirla)
     =================================================================== */
  safe(function tbVideo() {
    const openers = $$('#tbPlay, [data-video-open]'), dlg = $('#tbVideo'), vid = $('#tbVideoEl'), close = $('#tbVideoClose');
    if (!openers.length || !dlg || !vid) return;
    let last = null;
    openers.forEach(btn => btn.addEventListener('click', () => {
      /* celulares viejos sin <dialog>: el video se abre en el reproductor del navegador */
      if (typeof dlg.showModal !== 'function') { window.open('assets/video/teacher-ben-diplomas.mp4', '_blank', 'noopener'); return; }
      last = btn;
      dlg.showModal();
      const pr = vid.play(); if (pr && pr.catch) pr.catch(() => {});
    }));
    if (close) close.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { vid.pause(); if (last) last.focus(); });
  }, 'video');

  /* ===================================================================
     ENLACES A LAS TARJETAS APILADAS (Particulares, En línea)
     Una tarjeta «pegajosa» se mueve al apilarse, y el salto nativo caía en otra tarjeta
     (desde abajo, «Clases particulares» llevaba a En línea). Se usa su posición natural.
     =================================================================== */
  safe(function stackLinks() {
    const stack = $$('.mcard[id]');
    if (!stack.length) return;
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const card = stack.find(c => '#' + c.id === a.getAttribute('href'));
      if (!card) return;
      e.preventDefault();
      const st = card.style, keep = [st.position, st.top, st.transform];
      st.position = 'relative'; st.top = '0px'; st.transform = 'none';
      const natural = card.getBoundingClientRect().top + scrollY;
      st.position = keep[0]; st.top = keep[1]; st.transform = keep[2];
      const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      scrollTo({ top: Math.max(0, natural - pad - 12), behavior: reduced ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', '#' + card.id);
    });
  }, 'stack-links');

  /* ===================================================================
     PIE
     =================================================================== */
  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

})();
