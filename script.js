const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mobile menu */
const burger = $('.burger'), menu = $('#menu');
burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
menu.onclick = e => { if (e.target.tagName === 'A') menu.classList.remove('open'); };

/* Scroll progress bar + active nav link */
addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#bar').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
}, { passive: true });
const links = $$('#menu a');
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => navIO.observe(s));

/* Reveal on scroll + counters */
const count = el => {
  const end = +el.dataset.to;
  if (reduce) { el.textContent = end; return; }
  let t0 = null;
  const step = t => {
    t0 = t0 || t;
    const p = Math.min((t - t0) / 1200, 1);
    el.textContent = Math.round(end * p);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  $$('[data-to]', e.target).forEach(count);
  io.unobserve(e.target);
}), { threshold: .15 });
$$('.reveal').forEach(el => io.observe(el));
$$('.hero [data-to]').forEach(count);
$$('.steps li').forEach((li, i) => li.style.setProperty('--i', i));

/* Typing effect */
const roles = ['actionable insights.', 'predictive models.', 'clear dashboards.', 'business decisions.'];
const typed = $('#typed');
let ri = 0, ci = 0, del = false;
(function type() {
  if (reduce) { typed.textContent = roles[0]; return; }
  const word = roles[ri];
  typed.textContent = word.slice(0, del ? --ci : ++ci);
  let wait = del ? 35 : 80;
  if (!del && ci === word.length) { del = true; wait = 1400; }
  else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; wait = 300; }
  setTimeout(type, wait);
})();

/* Dynamic CSS variables: page glow, card spotlight, 3D tilt */
addEventListener('pointermove', e => {
  document.body.style.setProperty('--mx', e.clientX + 'px');
  document.body.style.setProperty('--my', e.clientY + scrollY + 'px');
});
$$('.spot').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--cx', e.clientX - r.left + 'px');
  c.style.setProperty('--cy', e.clientY - r.top + 'px');
}));
if (!reduce && matchMedia('(hover:hover)').matches) {
  $$('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
      c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 8 + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}

/* Skill tabs */
$$('.tabs button').forEach(b => b.onclick = () => {
  $$('.tabs button').forEach(x => x.classList.toggle('on', x === b));
  $$('.panel').forEach(p => {
    const on = p.id === b.dataset.tab;
    p.classList.toggle('on', on);
    if (on) $$('.chips span', p).forEach((s, i) => s.style.setProperty('--i', i));
  });
});
$$('.panel .chips span').forEach((s, i) => s.style.setProperty('--i', i % 12));

/* Profile photo: hide the image if the file is missing so the initials show */
const pf = $('.avatar img');
pf.addEventListener('error', () => pf.classList.add('bad'));

/* PDF viewer */
const pm = $('#pm'), pmf = $('#pmf');
$$('.pdfbtn').forEach(b => b.onclick = () => {
  const src = b.dataset.pdf;
  $('#pmt').textContent = b.dataset.title;
  $('#pmo').href = src; $('#pmd').href = src;
  pmf.src = src + '#view=FitH';
  pm.hidden = false; $('#pmc').focus();
});
const closePdf = () => { pm.hidden = true; pmf.src = 'about:blank'; };
$('#pmc').onclick = closePdf;
pm.addEventListener('click', e => { if (e.target === pm) closePdf(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !pm.hidden) closePdf(); });

/* Video: hide the placeholder only when a real video loads */
const vid = $('#vid');
vid.addEventListener('loadeddata', () => { vid.classList.add('ok'); $('#vph').hidden = true; });

/* Dashboard images: placeholder stays until the image file exists; click to enlarge */
$$('.shot img').forEach(img => img.addEventListener('error', () => img.classList.add('bad')));
const lb = $('#lb');
$$('.shot').forEach(b => b.onclick = () => {
  const img = $('img', b);
  if (img.classList.contains('bad')) return;
  $('img', lb).src = img.src; $('img', lb).alt = img.alt; lb.hidden = false;
});
lb.onclick = () => { lb.hidden = true; };
addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

/* Data-network background */
const cv = $('#net'), ctx = cv.getContext('2d');
let W, H, pts = [];
const size = () => {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  pts = Array.from({ length: Math.min(70, Math.floor(W / 20)) }, () => ({
    x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
  }));
};
size(); addEventListener('resize', size);
(function draw() {
  ctx.clearRect(0, 0, W, H);
  pts.forEach((p, i) => {
    if (!reduce) { p.x += p.vx; p.y += p.vy; }
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    ctx.fillStyle = 'rgba(34,211,238,.8)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 7); ctx.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) { ctx.strokeStyle = `rgba(139,92,246,${.35 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
  });
  if (!reduce) requestAnimationFrame(draw);
})();

/* Email links open a Gmail compose window */
$$('a[href^="mailto:"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const to = a.getAttribute('href').replace('mailto:', '');
  const su = encodeURIComponent('Hello Parth, I’d like to connect');
  open(`https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}`, '_blank', 'noopener');
}));
