/* =========================================================
   Yago the Bear | draft 01
   - Variantes : attributs data-* sur <body>, miroir dans l'URL.
   - Toutes les anims GSAP vivent dans build() : on change de variante,
     on revert() le contexte et on reconstruit.
   - Sans JS ou en mouvement réduit, la page est lisible telle quelle
     (les états CSS par défaut sont les états finaux).
   Timings repris de l'étude de références : notes/ref-study.md
   ========================================================= */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const body = document.body, d = body.dataset;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOVER = matchMedia('(hover: hover) and (pointer: fine)').matches;
const MOBILE = () => innerWidth < 760;
const hasGsap = !!(window.gsap && window.ScrollTrigger);
if (hasGsap) gsap.registerPlugin(ScrollTrigger);

/* ---------- axes de variantes : [valeur, libellé, reco?] ---------- */
const AXES = [
  { key: 'arrivee',   label: 'Arrivée',        go: '#top',    opts: [['hero', 'A. Hero photo'], ['intro', 'B. Intro anneaux', 1]] },
  { key: 'cta',       label: 'CTA bulle',      go: null,      opts: [['hover', 'Pop au survol'], ['scroll', 'Pop au scroll', 1]] },
  { key: 'styles',    label: 'Bloc 3 styles',  go: '#styles', opts: [['panneaux', 'A. Panneaux côte à côte'], ['onglets', 'B. Onglets verticaux'], ['nuage', 'C. Onglets + nuage', 1]] },
  { key: 'habillage', label: 'Habillage styles', go: '#styles', opts: [['patchs', 'Patchs'], ['aplats', 'Aplats', 1]] },
  { key: 'fond',      label: 'Fond',           go: null,      opts: [['papier', 'Papier embossé'], ['trame', 'Trame de points', 1], ['uni', 'Uni']] },
  { key: 'faq',       label: 'FAQ',            go: '#faq',    opts: [['resume', 'Résumé + fiche'], ['complet', 'Réponse complète', 1]] },
  { key: 'stickers',  label: 'Stickers',       go: null,      opts: [['chande', 'Arrivée tampon', 1], ['statiques', 'Statiques'], ['aucun', 'Aucun']] },
  { key: 'avis',      label: 'Avis Google',    go: '#avis',   opts: [['off', 'Masqués', 1], ['on', 'Visibles']] },
  { key: 'theme',     label: 'Thème',          go: null,      opts: [['sombre', 'Sombre', 1], ['clair', 'Clair']] },
];

/* ---------- smooth scroll (souris uniquement) ---------- */
let lenis = null;
if (hasGsap && !RM && window.Lenis && HOVER) {
  lenis = new Lenis({ lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToY = (y, immediate) => {
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.2 });
  else window.scrollTo({ top: y, behavior: immediate || RM ? 'auto' : 'smooth' });
};
const jumpTo = (sel, immediate) => {
  const el = sel === '#top' ? null : $(sel);
  if (sel !== '#top' && (!el || !el.offsetParent)) return;
  scrollToY(el ? el.getBoundingClientRect().top + scrollY - 84 : 0, immediate);
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href').length < 2) return;
  const t = $(a.getAttribute('href'));
  if (!t) return e.preventDefault(); // pages pas encore créées (fiches, parcours complet)
  e.preventDefault(); jumpTo(a.getAttribute('href'));
});

/* =========================================================
   Préparation du DOM (une seule fois)
   ========================================================= */
// Karaoké : un <span class="w"> par mot
(function splitWords() {
  const p = $('[data-karaoke]'); if (!p) return;
  const wrap = (node) => {
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((t) => {
      if (!t) return;
      if (/^\s+$/.test(t)) return frag.append(' ');
      const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s);
    });
    node.replaceWith(frag);
  };
  [...p.childNodes].forEach((n) => (n.nodeType === 3 ? wrap(n) : [...n.childNodes].forEach((m) => m.nodeType === 3 && wrap(m))));
})();

// Compteurs odomètre : une colonne par chiffre, la cible est en haut de la bande
$$('.odo').forEach((el) => {
  const v = el.dataset.value; el.setAttribute('aria-label', v); el.textContent = '';
  [...v].forEach((ch, i) => {
    const col = document.createElement('span'); col.className = 'odo__col'; col.setAttribute('aria-hidden', 'true');
    const strip = document.createElement('span'); strip.className = 'odo__strip';
    const n = 9 + i * 3;
    for (let k = 0; k < n; k++) { const b = document.createElement('b'); b.textContent = (+ch + k * 3) % 10; strip.append(b); }
    const size = document.createElement('i'); size.className = 'odo__size'; size.textContent = ch; // donne sa largeur à la colonne
    col.append(size, strip); el.append(col);
  });
});

// Nuage : grappe serrée de bulles photo (phyllotaxie)
(function cloudDots() {
  const host = $('.cloud__dots'); if (!host) return;
  const pal = [['#7a4fd6', '#ff6fa8'], ['#3f7df0', '#9fd0ff'], ['#6cc04a', '#ffd23f'], ['#ffd23f', '#fff3b0'], ['#ff6fa8', '#ffd0e0'], ['#4b2f9a', '#3f7df0'], ['#3fae6a', '#a8e6b0']];
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39996, r = 3.5 * Math.sqrt(i + 0.6), el = document.createElement('i');
    el.className = 'cloud__dot ph';
    el.style.cssText = `--x:${(Math.cos(a) * r).toFixed(2)}em;--y:${(Math.sin(a) * r).toFixed(2)}em;--s:${5.5 + ((i * 7) % 5) * 1.5}em;--pa:${pal[i % 7][0]};--pb:${pal[i % 7][1]}`;
    el.dataset.a = a; el.dataset.k = i % 7; host.append(el);
  }
})();

/* =========================================================
   Interactions (indépendantes de GSAP)
   ========================================================= */
let refreshT;
const refreshSoon = () => { if (!hasGsap) return; clearTimeout(refreshT); refreshT = setTimeout(() => ScrollTrigger.refresh(), 650); };

// Styles. Onglets : un onglet ouvert à la fois. Panneaux : le texte apparaît au survol,
// et au tap sur écran tactile (un second tap referme).
const styleEls = $$('.style');
const isPan = () => d.styles === 'panneaux';
const setActive = (el) => styleEls.forEach((s) => { const on = s === el; s.classList.toggle('is-active', on); $('.style__head', s).setAttribute('aria-expanded', on); });
styleEls.forEach((el) => {
  el.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    if (isPan()) setActive(!HOVER && el.classList.contains('is-active') ? null : el);
    else { if (el.classList.contains('is-active')) return; setActive(el); refreshSoon(); }
  });
  el.addEventListener('mouseenter', () => { if (HOVER && isPan()) setActive(el); });
  el.addEventListener('mouseleave', () => { if (HOVER && isPan()) setActive(null); });
  el.addEventListener('focusin', () => { if (isPan() && !el.classList.contains('is-active')) setActive(el); });
});

// FAQ : un seul item ouvert à la fois
$$('.qa').forEach((qa) => $('.qa__q', qa).addEventListener('click', () => {
  const open = !qa.classList.contains('is-open');
  $$('.qa').forEach((o) => { const on = o === qa && open; o.classList.toggle('is-open', on); $('.qa__q', o).setAttribute('aria-expanded', on); });
  refreshSoon();
}));

// Carrousels : flèches + glisser à la souris (le tactile scrolle nativement)
$$('[data-car]').forEach((car) => {
  const track = $('.car__track', car);
  const step = () => { const it = track.firstElementChild; return it ? it.getBoundingClientRect().width + 14 : 300; };
  $('[data-car-prev]', car).addEventListener('click', () => track.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' }));
  $('[data-car-next]', car).addEventListener('click', () => track.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' }));
  let x0 = null, s0 = 0;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = track.scrollLeft; track.classList.add('is-drag'); track.setPointerCapture(e.pointerId); });
  track.addEventListener('pointermove', (e) => { if (x0 !== null) track.scrollLeft = s0 - (e.clientX - x0); });
  const up = () => { x0 = null; track.classList.remove('is-drag'); };
  track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
});

/* =========================================================
   Fond "trame de points" : demi-teinte qui se densifie par zones
   (vagues lentes + scroll + proximité du pointeur)
   ========================================================= */
const Trame = (() => {
  const c = $('#trame'), x = c.getContext('2d');
  let w = 0, h = 0, raf = 0, on = false, px = -9999, py = -9999, last = 0, ink = '#7a4fd6', alpha = 0.2;
  const size = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const draw = (t) => {
    const s = w < 760 ? 13 : 16, sy = s * 0.866, time = t * 0.00022, sc = scrollY * 0.0016;
    x.clearRect(0, 0, w, h); x.fillStyle = ink; x.globalAlpha = alpha; x.beginPath();
    for (let j = 0, y = 0; y < h + s; j++, y += sy) {
      const off = (j & 1) * s / 2;
      for (let X = -off; X < w + s; X += s) {
        let v = 0.46 + 0.28 * Math.sin(X * 0.0052 + time * 3 + sc) + 0.26 * Math.sin(y * 0.0068 - time * 2.2 + sc * 1.7) + 0.2 * Math.sin((X + y) * 0.0031 + time * 1.3);
        const dx = X - px, dy = y - py; v += 0.7 * Math.exp(-(dx * dx + dy * dy) / 26000);
        v = v < 0 ? 0 : v > 1.22 ? 1.22 : v;
        const r = s * 0.5 * v * v;
        if (r > 0.4) { x.moveTo(X + r, y); x.arc(X, y, r, 0, 6.2832); }
      }
    }
    x.fill();
  };
  const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last < 32 || document.hidden) return; last = t; draw(t); };
  addEventListener('resize', () => { if (on) { size(); draw(last); } });
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  addEventListener('touchend', () => { px = py = -9999; }, { passive: true });
  return {
    set(active) {
      const cs = getComputedStyle(body); // couleur et opacité des points : variables du thème
      ink = cs.getPropertyValue('--trame').trim() || ink; alpha = parseFloat(cs.getPropertyValue('--trame-a')) || 0.2;
      if (active === on) { if (on) draw(last); return; } on = active; cancelAnimationFrame(raf);
      if (!on) return;
      size(); draw(0);
      if (!RM) raf = requestAnimationFrame(loop);
    },
  };
})();

/* =========================================================
   Animations (reconstruites à chaque changement de variante)
   ========================================================= */
let ctx = null, popT = [];
function build(playLoad) {
  Trame.set(d.fond === 'trame');
  popT.forEach(clearTimeout); popT = [];
  $$('.is-popped').forEach((e) => e.classList.remove('is-popped'));
  // panneaux : rien d'ouvert à la souris (survol) ; sur tactile le premier est ouvert, on tape pour changer
  if (isPan()) setActive(HOVER && !MOBILE() ? null : styleEls[0]); else if (!$('.style.is-active')) setActive(styleEls[0]);
  const popOnScroll = d.cta === 'scroll' || !HOVER;
  if (!hasGsap) return;
  if (ctx) ctx.revert();
  if (RM) { if (popOnScroll) $$('.cta--bubble').forEach((e) => e.classList.add('is-popped')); return; }

  ctx = gsap.context(() => {
    const heroCta = $('.top .cta--bubble');
    const pop = (el, on, delay = 0.15) => popT.push(setTimeout(() => el.classList.toggle('is-popped', on), delay * 1000));

    /* ---------- ARRIVÉE A : hero photo + typo outline ---------- */
    if (d.arrivee === 'hero') {
      if (playLoad) {
        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .fromTo('.hero__photo', { clipPath: 'inset(16% 12% 16% 12% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'power3.inOut' }, 0)
          .from('.hero__photo-in', { scale: 1.35, duration: 2, ease: 'power4.out' }, 0)      // 1.35 -> 1, comme Breakpoint
          .from('.hero__title .line__in', { yPercent: 112, duration: 1, stagger: 0.07 }, 0.4)
          .from(heroCta, { autoAlpha: 0, duration: 0.6 }, 1.05)
          .from('.hero__badge', { scale: 0, duration: 0.8, ease: 'back.out(2)' }, 0.25);
      }
      gsap.to('.hero__photo-in', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__badge', { rotation: 40, yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: 0.6 } });
      gsap.to('.hero__content', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: true } });
    }

    /* ---------- ARRIVÉE B : logo + anneaux, on plonge, les photos volent ---------- */
    if (d.arrivee === 'intro') {
      if (playLoad) {
        gsap.from('.intro__rings', { scale: 0.2, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.5)' });
        gsap.from('.intro__badge', { scale: 0, duration: 0.8, ease: 'back.out(2)', delay: 0.3 });
        gsap.from('.intro__txt, .intro__hint', { autoAlpha: 0, duration: 0.7, delay: 0.75 });
      }
      const cover = () => Math.hypot(innerWidth, innerHeight);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.top', start: 'top top', end: () => '+=' + (MOBILE() ? 160 : 230) + '%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (st) => { if (popOnScroll) heroCta.classList.toggle('is-popped', st.progress > 0.93); },
        },
      });
      tl.to('.intro__hint', { autoAlpha: 0, duration: 0.05 }, 0)
        .to('.intro__center', { yPercent: -60, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0)
        .to('.ring', { scale: (i, el) => (cover() / el.offsetWidth) * 1.12, duration: 0.5, ease: 'power2.in', stagger: 0.04 }, 0.03)
        .set('.intro', { autoAlpha: 0 }, 0.84)
        .fromTo('.flyp', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.16, ease: 'back.out(1.6)', stagger: { amount: 0.14, from: 'random' } }, 0.8)
        .fromTo('.hero__title .line__in', { yPercent: 112 }, { yPercent: 0, duration: 0.18, ease: 'power3.out', stagger: 0.02 }, 0.8)
        .fromTo(heroCta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.92)
        .to({}, { duration: 0.1 });
    }

    /* ---------- CTA bulle : pop à l'entrée dans l'écran ---------- */
    if (popOnScroll) {
      $$('.cta--bubble').forEach((el) => {
        if (el === heroCta && d.arrivee === 'intro') return; // géré par la timeline de l'intro
        ScrollTrigger.create({
          trigger: el, start: el === heroCta ? 'top bottom' : 'top 88%', end: 'bottom 6%',
          onEnter: () => pop(el, true, el === heroCta && playLoad ? 1.7 : 0.2), onEnterBack: () => pop(el, true),
          onLeave: () => pop(el, false, 0), onLeaveBack: () => pop(el, false, 0),
        });
      });
    }

    /* ---------- Titres (lignes masquées) et révélations simples ---------- */
    $$('[data-lines]').forEach((el) => {
      if (el.closest('.top')) return;
      gsap.from($$('.line__in', el), { yPercent: 112, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('[data-reveal]').forEach((el) => {
      gsap.from(el, { autoAlpha: 0, y: el.matches('.cta') ? 0 : 28, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    /* ---------- NUAGE (variante C) : la grappe se disperse et nous traverse ---------- */
    if (d.styles === 'nuage') {
      gsap.from('.cloud__dots', { scale: 0.3, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.cloud', start: 'top 60%', once: true } });
      // Les bulles s'écartent en ellipse et s'arrêtent au bord de l'écran : elles encadrent les mots
      // (qui passent devant elles) au lieu de les couvrir, et l'écran n'est jamais vide.
      gsap.timeline({ scrollTrigger: { trigger: '.cloud', start: 'top top', end: () => '+=' + (MOBILE() ? 95 : 150) + '%', pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true } })
        .to('.cloud__dot', {
          x: (i, el) => Math.cos(el.dataset.a) * innerWidth * (0.46 + (i % 5) * 0.045) - el.offsetLeft * 0.6,
          y: (i, el) => Math.sin(el.dataset.a) * innerHeight * (0.4 + (i % 4) * 0.035) - el.offsetTop * 0.6,
          scale: (i) => 1.5 + (i % 4) * 0.45, duration: 0.75, ease: 'power2.inOut', stagger: { amount: 0.2, from: 'end' },
        }, 0)
        .fromTo('.cloud__title span', { yPercent: 60, autoAlpha: 0, scale: 0.7 }, { yPercent: 0, autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)', stagger: 0.09 }, 0.32)
        .to({}, { duration: 0.08 });
    }

    /* ---------- BLOC STYLES : photos et anneaux qui volent ---------- */
    $$('.fly__i').forEach((el, i) => {
      const depth = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 1;
      // arrivée : valeurs Breakpoint (scale .6 -> 1, .6s, back.out(1.6), ordre aléatoire)
      gsap.from(el, { autoAlpha: 0, scale: 0.6, duration: 0.6, ease: 'back.out(1.6)', delay: gsap.utils.random(0, 0.35), scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
      gsap.fromTo(el, { y: depth * 130 }, { y: -depth * 250, ease: 'none', scrollTrigger: { trigger: '.styles', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
    gsap.from('.style', { autoAlpha: 0, y: 70, duration: 0.9, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.styles__list', start: 'top 86%', once: true } });

    /* ---------- PRÉSENTATION : karaoké + sticker baladeur ---------- */
    const wrap = $('.about__wrap'), face = $('.about__face');
    const kst = { trigger: wrap, start: 'top 76%', end: 'bottom 50%' };
    gsap.fromTo('.about__text .w', { opacity: 0.14 }, { opacity: 1, ease: 'none', duration: 1, stagger: 0.5, scrollTrigger: { ...kst, scrub: 0.5 } });
    gsap.timeline({ scrollTrigger: { ...kst, scrub: 0.9, invalidateOnRefresh: true } })
      .to(face, { y: () => wrap.offsetHeight - face.offsetHeight, ease: 'none', duration: 1 }, 0)
      .to(face, { keyframes: { xPercent: [0, -38, 14, -46, 6, -20], rotation: [8, -16, 12, -12, 16, -6], easeEach: 'sine.inOut' }, ease: 'none', duration: 1 }, 0);

    /* ---------- CHIFFRES : odomètre (1.6s, power2.inOut, .07s par chiffre, .12s par bloc) ---------- */
    $$('.odo').forEach((odo, g) => {
      gsap.from($$('.odo__strip', odo), {
        yPercent: (i, el) => (-100 * (el.children.length - 1)) / el.children.length,
        duration: 1.6, ease: 'power2.inOut', stagger: 0.07, delay: g * 0.12,
        scrollTrigger: { trigger: '.figures', start: 'top 80%', once: true },
      });
    });
    gsap.from('.figure__l, .figure__n small', { autoAlpha: 0, y: 16, duration: 0.7, ease: 'power3.out', stagger: 0.06, delay: 0.9, scrollTrigger: { trigger: '.figures', start: 'top 80%', once: true } });

    /* ---------- CARROUSELS ---------- */
    $$('[data-car]').forEach((car) => {
      if (!car.offsetParent) return;
      gsap.from($$('.car__track > *', car), { autoAlpha: 0, x: 90, rotation: 5, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: car, start: 'top 85%', once: true } });
    });
    gsap.from('.qa', { autoAlpha: 0, y: 30, duration: 0.7, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: '.faq__list', start: 'top 86%', once: true } });

    /* ---------- STICKERS : arrivée "tampon" (grand, écrasé, rebond) ---------- */
    if (d.stickers === 'chande') {
      $$('.stk').forEach((el) => {
        const rot = parseFloat(getComputedStyle(el).getPropertyValue('--sr')) || 0; // GSAP absorbe le rotate CSS : on y revient explicitement
        gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none reset' } })
          .fromTo(el, { autoAlpha: 0, scale: 2.4, rotation: rot + gsap.utils.random(-45, 45) }, { autoAlpha: 1, scale: 0.88, rotation: rot, duration: 0.24, ease: 'power3.in' })
          .to(el, { scale: 1, duration: 0.55, ease: 'elastic.out(1,0.45)' });
      });
    }
  });
  ScrollTrigger.refresh();
}

/* =========================================================
   Panneau Variantes
   ========================================================= */
const vp = $('#vp'), panel = $('.vp__panel', vp), toggle = $('.vp__toggle', vp), axesHost = $('.vp__axes', vp);
AXES.forEach((ax) => {
  const box = document.createElement('div'); box.className = 'vp__axis';
  box.innerHTML = `<h4>${ax.label}</h4><div class="vp__opts" role="group" aria-label="${ax.label}"></div>`;
  ax.opts.forEach(([val, label, reco]) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.key = ax.key; b.dataset.val = val;
    b.innerHTML = label + (reco ? ' <small>(reco)</small>' : '');
    b.addEventListener('click', () => setAxis(ax, val));
    box.lastElementChild.append(b);
  });
  axesHost.append(box);
});
const syncPanel = () => $$('.vp__opts button', vp).forEach((b) => b.setAttribute('aria-pressed', d[b.dataset.key] === b.dataset.val));
const syncUrl = () => {
  const q = new URLSearchParams(); AXES.forEach((ax) => q.set(ax.key, d[ax.key]));
  history.replaceState(null, '', location.pathname + '?' + q + location.hash);
};
function setAxis(ax, val, jump = true) {
  if (d[ax.key] === val) return;
  d[ax.key] = val; syncPanel(); syncUrl();
  build(ax.key === 'arrivee');
  if (jump && ax.go) requestAnimationFrame(() => jumpTo(ax.go, true));
}
const openPanel = (open) => { panel.hidden = !open; toggle.setAttribute('aria-expanded', open); };
toggle.addEventListener('click', () => openPanel(panel.hidden));
document.addEventListener('keydown', (e) => e.key === 'Escape' && openPanel(false));
document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !vp.contains(e.target)) openPanel(false); });
$('[data-vp-reco]', vp).addEventListener('click', () => {
  let changed = false;
  AXES.forEach((ax) => { const r = ax.opts.find((o) => o[2])[0]; if (d[ax.key] !== r) { d[ax.key] = r; changed = true; } });
  if (changed) { syncPanel(); syncUrl(); build(true); scrollToY(0, true); }
});
$('[data-vp-copy]', vp).addEventListener('click', (e) => {
  syncUrl();
  const done = () => { e.target.textContent = 'Lien copié'; setTimeout(() => (e.target.textContent = 'Copier le lien'), 1600); };
  navigator.clipboard ? navigator.clipboard.writeText(location.href).then(done, done) : done();
});


/* =========================================================
   Roue chromatique : couleur d'accent libre (le fond reste #1b1626)
   Tout est dérivé de la teinte choisie (0-359, teinte HSL classique) :
     --acc       accent vif                       hsl(h, 96%, 61%), éclairci si besoin pour >= 3:1 sur le fond
     --acc-soft  accent du texte sur fond sombre  hsl(h, 96%, 78%), éclairci jusqu'à >= 4.5:1 sur le fond
     --block     aplats chiffres + footer :
                   teintes chaudes (345°-110° : rouge, orange, jaune, citron) -> l'accent vif, texte encre foncée
                   (un ton sombre de ces teintes donne du marron, de l'olive ou du bordeaux : interdit) ;
                   ailleurs -> ton profond hsl(h, 58%, 20%), texte crème ; entre 300° et 345° la teinte du bloc
                   est ramenée à 295° (un rose profond tirerait vers le bordeaux).
                 Le texte du bloc est vérifié à >= 4.5:1 (on assombrit / éclaircit le bloc sinon).
     cartes      si la teinte est proche d'une carte de style (jaune, rose, violet) ou du bandeau goodies,
                 cette carte passe sur une couleur de rechange.
   ========================================================= */
const Accent = (() => {
  const BG = '#1b1626', CREAM = '#fbeed2', INK = '#15101f';
  const hsl = (h, s, l) => { // -> #rrggbb
    s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, '0');
    return '#' + f(0) + f(8) + f(4);
  };
  const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
  const near = (h, target, d) => Math.abs(((h - target + 540) % 360) - 180) <= d;
  const NAMES = [[15, 'rouge'], [22, 'corail'], [40, 'orange'], [58, 'jaune'], [85, 'citron'], [150, 'vert'], [185, 'turquoise'], [212, 'ciel'], [245, 'bleu'], [285, 'violet'], [318, 'fuchsia'], [345, 'rose'], [360, 'rouge']];
  const name = (h) => NAMES.find((n) => h < n[0])[1];
  const isWarm = (h) => h >= 345 || h <= 110;

  function derive(h) {
    h = ((Math.round(h) % 360) + 360) % 360;
    let l = 61; while (ratio(hsl(h, 96, l), BG) < 3 && l < 90) l += 1;
    const acc = hsl(h, 96, l);
    let ls = 78; while (ratio(hsl(h, 96, ls), BG) < 4.5 && ls < 96) ls += 1;
    const soft = hsl(h, 96, ls);
    const vivid = isWarm(h);
    let block, onBlock, pop, deep;
    if (vivid) {
      let lb = l; while (ratio(INK, hsl(h, 96, lb)) < 4.5 && lb < 92) lb += 1; // texte encre sur bloc vif
      block = hsl(h, 96, lb); onBlock = INK; deep = '#241d33';
      pop = ratio('#3d1a8f', block) >= 4.5 ? '#3d1a8f' : INK;
    } else {
      const hb = h > 300 && h < 345 ? 295 : h;
      let lb = 20; while (ratio(CREAM, hsl(hb, 58, lb)) < 4.5 && lb > 6) lb -= 1; // texte crème sur bloc profond
      block = hsl(hb, 58, lb); onBlock = CREAM; deep = block;
      pop = ratio(soft, block) >= 4.5 ? soft : CREAM;
    }
    const vars = {
      '--acc': acc, '--acc-soft': soft, '--acc-deep': deep, '--block': block, '--disc': deep, '--on-block': onBlock,
      '--red': soft, '--pop': pop, '--trame': acc, '--trame-a': vivid ? 0.85 : lum(acc) > 0.4 ? 0.5 : 0.62,
      '--gloss': vivid ? 'linear-gradient(180deg,#3d1a8f,#15101f)' : 'linear-gradient(180deg,#fffde0 8%,#ffe491 46%,#ff9fd0 92%)',
      '--marq': vivid ? INK : '#ffd766',
      // cartes de styles et bandeau goodies : couleur de rechange si l'accent leur ressemble
      '--olive': near(h, 50, 16) ? '#8fb3ff' : '#ffd766',      // Cartoon (jaune)
      '--tangerine': near(h, 333, 24) ? '#8fb3ff' : '#ff8fbf', // Sticker (rose)
      '--sand': near(h, 255, 24) ? '#8ed972' : '#a78bfa',      // N&G (violet)
      '--goodies': near(h, 55, 22) ? '#ff8fbf' : '#ffd766',
    };
    return { h, name: name(h), kind: vivid ? 'vif' : 'profond', vars, checks: { softOnBg: ratio(soft, BG), accOnBg: ratio(acc, BG), textOnBlock: ratio(onBlock, block), popOnBlock: ratio(pop, block) } };
  }
  return { derive, hsl, ratio };
})();
window.YagoAccent = Accent; // pour vérifier les règles depuis la console

(function accentPicker() {
  const box = $('.themes'); if (!box) return;
  const toggle = $('.themes__toggle', box), wheel = $('.wheel', box), label = $('.wheel__mid b', box), deg = $('.wheel__mid small', box);
  const OLD = {"violet": 259, "lilas": 254, "bleu": 222, "ciel": 200, "turquoise": 170, "vert": 130, "citron": 68, "jaune": 48, "orange": 26, "corail": 18, "rose": 335, "fuchsia": 305}; // anciens noms de préréglages -> teinte
  const toHue = (v) => (v == null || v === '' ? null : OLD[v] != null ? OLD[v] : /^\d{1,3}$/.test(v) ? +v % 360 : null);
  let hue = 26, pending = null, saveT = 0;

  const paint = (h) => {
    const a = Accent.derive(h); hue = a.h;
    if (d.theme !== 'clair') {
      Object.entries(a.vars).forEach(([k, v]) => body.style.setProperty(k, v));
      d.accent = 'roue'; d.accentKind = a.kind;
      Trame.set(d.fond === 'trame'); // la trame relit sa couleur et se redessine
    }
    wheel.style.setProperty('--h', a.h);
    wheel.setAttribute('aria-valuenow', a.h); wheel.setAttribute('aria-valuetext', `Teinte ${a.h}°, ${a.name}`);
    label.textContent = a.name; deg.textContent = a.h + '°';
    clearTimeout(saveT);
    saveT = setTimeout(() => { try { localStorage.setItem('yago-accent', a.h); localStorage.setItem('yago-accent-vars', JSON.stringify({ kind: a.kind, vars: a.vars })); } catch (e) { /* stockage indisponible */ } }, 200);
  };
  const set = (h) => { // au plus une mise à jour par image pendant le glissement
    if (pending === null) requestAnimationFrame(() => { const v = pending; pending = null; paint(v); });
    pending = h;
  };
  const fromPointer = (e) => { const r = wheel.getBoundingClientRect(); return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI + 360) % 360; };
  wheel.addEventListener('pointerdown', (e) => { try { wheel.setPointerCapture(e.pointerId); } catch (err) { /* pointeur synthétique */ } wheel.dataset.drag = '1'; set(fromPointer(e)); e.preventDefault(); });
  wheel.addEventListener('pointermove', (e) => { if (wheel.dataset.drag) set(fromPointer(e)); });
  const end = () => { delete wheel.dataset.drag; };
  wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
  wheel.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 15 : 3;
    const map = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 30, PageDown: -30 };
    if (e.key === 'Home') { set(0); e.preventDefault(); } else if (e.key === 'End') { set(359); e.preventDefault(); } else if (map[e.key]) { set(((pending ?? hue) + map[e.key] + 360) % 360); e.preventDefault(); }
  });
  $$('[data-hue]', box).forEach((b) => b.addEventListener('click', () => set(+b.dataset.hue)));

  const open = (on) => { box.classList.toggle('is-open', on); toggle.setAttribute('aria-expanded', on); };
  toggle.addEventListener('click', () => open(!box.classList.contains('is-open')));
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) open(false); });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && open(false));

  // départ : ?accent= (teinte ou ancien nom) > choix mémorisé (teinte, ou ancien nom à migrer) > orange
  let stored = null; try { stored = localStorage.getItem('yago-accent'); } catch (e) { /* ignore */ }
  const start = toHue(new URLSearchParams(location.search).get('accent')) ?? toHue(stored) ?? 26;
  paint(start);
})();

/* ---------- démarrage ---------- */
syncPanel();
const start = () => build(true);
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start, start);
addEventListener('load', () => hasGsap && ScrollTrigger.refresh());
})();
