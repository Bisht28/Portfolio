// ── Your links: paste the full profile URLs here and the buttons appear ──
const LINKS = {
  linkedin: 'https://www.linkedin.com/in/aryan-bisht-61573923a',
  github: 'https://github.com/Bisht28',
};
const EMAIL = 'bisht.aryannn@gmail.com';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// profile links
for (const [key, url] of Object.entries(LINKS)) {
  const a = $(`[data-link="${key}"]`);
  if (a && url) { a.href = url; a.hidden = false; }
}
$('#year').textContent = new Date().getFullYear();

// copy email
$('#copy').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied ✓'; }
  catch { b.textContent = EMAIL; }
  setTimeout(() => (b.textContent = 'Copy email'), 1800);
});

// scroll progress + nav state
const nav = $('#nav');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.documentElement.style.setProperty('--p', max > 0 ? scrollY / max : 0);
  nav.classList.toggle('scrolled', scrollY > 40);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// active nav link
const navLinks = $$('.nav nav a');
const spy = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    navLinks.forEach((a) => a.classList.toggle('active', a.hash === '#' + en.target.id));
  }
}, { rootMargin: '-40% 0px -55% 0px' });
$$('section[id]').forEach((s) => spy.observe(s));

// reveal on scroll (staggered among siblings)
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    en.target.classList.add('in');
    io.unobserve(en.target);
  }
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach((el) => {
  const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
  el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 80 + 'ms');
  io.observe(el);
});

// count-up stats
if (!reduced) {
  const cio = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
      const t0 = performance.now(), dur = 1100;
      const tick = (t) => {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  });
  $$('[data-count]').forEach((el) => cio.observe(el));
}

// typed headline
const typed = $('#typed');
const phrases = ['read documents.', 'answer questions.', 'see the world.', 'forecast the air.', 'ship to production.'];
if (!reduced) {
  let pi = 0, ci = phrases[0].length, del = true;
  const step = () => {
    const word = phrases[pi];
    ci += del ? -1 : 1;
    typed.textContent = word.slice(0, ci);
    let wait = del ? 32 : 62;
    if (!del && ci === word.length) { del = true; wait = 1900; }
    else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 320; }
    setTimeout(step, wait);
  };
  setTimeout(step, 2400);
}

// cursor spotlight on cards
$$('.card, .paper, .skill').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  });
});

// ── hero: neural-network canvas ──
(() => {
  const c = $('#net');
  const ctx = c.getContext('2d');
  let w = 0, h = 0, nodes = [], raf = 0, visible = true;
  const mouse = { x: -9999, y: -9999 };
  const LINK = 150;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(110, Math.round((w * h) / 14000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 0.6,
    }));
    draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > LINK * LINK) continue;
        const o = 1 - Math.sqrt(d2) / LINK;
        ctx.strokeStyle = `rgba(232,236,246,${o * 0.13})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const mdx = a.x - mouse.x, mdy = a.y - mouse.y, md = Math.hypot(mdx, mdy);
      const near = md < 190;
      if (near) {
        ctx.strokeStyle = `rgba(122,162,255,${(1 - md / 190) * 0.55})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = near ? '#7aa2ff' : 'rgba(232,236,246,.5)';
      ctx.beginPath(); ctx.arc(a.x, a.y, near ? a.r + 0.8 : a.r, 0, 6.2832); ctx.fill();
    }
  };

  const tick = () => {
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    draw();
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!reduced && visible && !raf && !document.hidden) raf = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const hero = c.parentElement;
  hero.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }).observe(c);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  addEventListener('resize', resize);
  resize();
  start();
})();

// ── project screenshot slideshows ──
document.querySelectorAll('[data-shots]').forEach((box, idx) => {
  const imgs = [...box.querySelectorAll('img')];
  const dots = [...box.querySelectorAll('.shots-dots button')];
  let i = 0, timer = 0;
  const show = (n) => {
    i = (n + imgs.length) % imgs.length;
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.toggleAttribute('aria-current', k === i); });
  };
  const play = () => { if (!reduced && !timer) timer = setInterval(() => show(i + 1), 3200); };
  const pause = () => { clearInterval(timer); timer = 0; };
  dots.forEach((d, k) => d.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); pause(); show(k); }));
  const card = box.closest('.card');
  card.addEventListener('pointerenter', pause);
  card.addEventListener('pointerleave', play);
  // stagger the cards so they don't all change at once
  setTimeout(play, idx * 800);
});
