/* Stillpoint site scripts. Everything here is optional polish: the pages read fine without JS. */
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

/* Waitlist forms: client-side validation only (no backend yet) */
document.querySelectorAll('[data-form]').forEach(function (form) {
  var input = form.querySelector('input');
  var note = form.nextElementSibling;
  var original = note.textContent;
  input.addEventListener('input', function () { note.className = 'form-note'; note.textContent = original; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      note.className = 'form-note err';
      note.textContent = 'Enter a work email, like you@team.com.';
      input.focus();
      return;
    }
    note.className = 'form-note ok';
    note.textContent = "You're on the list. We'll be in touch, quietly.";
    input.value = '';
  });
});

/* Nav: firms up after a little scroll, hides while scrolling down, slides back in on any scroll up */
var nav = document.querySelector('.nav');
if (nav) {
  var root = document.documentElement;
  var menuBtn = nav.querySelector('.menu-btn');
  var menu = nav.querySelector('.menu-panel');
  var lastY = window.scrollY, ticking = false;
  var setMenu = function (open) {
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    menu.classList.toggle('open', open);
  };
  var update = function () {
    var y = Math.max(window.scrollY, 0);
    var menuOpen = menu && menu.classList.contains('open');
    nav.classList.toggle('scrolled', y > 24);
    if (y > 160 && y > lastY + 6 && !menuOpen) nav.classList.add('hide');
    else if (y < lastY - 6 || y <= 160) nav.classList.remove('hide');
    root.classList.toggle('nav-up', y > 160 && !nav.classList.contains('hide'));
    if (Math.abs(y - lastY) > 6) lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
  }
  /* Keyboard users: tabbing into the nav always reveals it */
  nav.addEventListener('focusin', function () { nav.classList.remove('hide'); });
}

/* Run fn once when el scrolls into view */
function whenVisible(el, fn, margin) {
  if (!('IntersectionObserver' in window)) { fn(); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { io.disconnect(); fn(); } });
  }, { rootMargin: margin || '0px 0px -12% 0px' });
  io.observe(el);
}

/* Scroll reveal, staggered within each group. The attribute is removed afterwards so hover transitions take over. */
if (!reduceMotion) {
  var groups = ['.head', '.problem-row > div', '.steps > .step', '.principles > .principle', '.pricing > .plan',
    '.feature', '.stats > .stat', '.quotes > .quote', '.wont > div', '.p-row', '.letter', '.faq',
    '.table-wrap', '.bento > div', '.week-switch', '.week.solo', '.chips-row', '.more-row'];
  document.querySelectorAll(groups.join(',')).forEach(function (el) {
    if (el.closest('.hero')) return;
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(groups.join(',')); });
    el.style.setProperty('--rd', Math.min(sibs.indexOf(el), 5) * 80 + 'ms');
    el.setAttribute('data-reveal', '');
    whenVisible(el, function () {
      el.classList.add('in');
      setTimeout(function () { el.removeAttribute('data-reveal'); el.classList.remove('in'); el.style.removeProperty('--rd'); }, 1300);
    });
  });
}

/* Pricing: monthly / yearly toggle */
var billing = document.querySelector('[data-billing]');
if (billing) {
  billing.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
    var mode = btn.dataset.mode;
    billing.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    document.querySelectorAll('[data-monthly]').forEach(function (el) {
      el.textContent = el.dataset[mode];
      el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
    });
  });
}

/* How it works: sticky step switcher with a sliding pill */
var tabs = document.querySelector('[data-step-tabs]');
if (tabs) {
  var links = tabs.querySelectorAll('a');
  var slider = tabs.querySelector('.slider');
  var setActive = function (id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('on', on);
      if (on) { slider.style.width = a.offsetWidth + 'px'; slider.style.transform = 'translateX(' + a.offsetLeft + 'px)'; }
    });
  };
  setActive(links[0].getAttribute('href').slice(1));
  window.addEventListener('resize', function () { var on = tabs.querySelector('a.on'); if (on) setActive(on.getAttribute('href').slice(1)); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
  }
}

/* With / without week: switches to "with" the first time it scrolls into view */
var week = document.querySelector('.week.solo');
var weekSwitch = document.querySelector('[data-week]');
if (week && weekSwitch) {
  week.querySelectorAll('.week-day').forEach(function (day, d) {
    day.querySelectorAll('i').forEach(function (cell, s) { cell.style.setProperty('--d', (d * 70 + s * 25) + 'ms'); });
  });
  var setWeek = function (state) {
    week.dataset.state = state;
    weekSwitch.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.state === state)); });
    week.querySelectorAll('[data-before]').forEach(function (el) { el.textContent = el.dataset[state]; });
  };
  weekSwitch.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setWeek(b.dataset.state); });
  if (!reduceMotion) whenVisible(week, function () { setTimeout(function () { if (week.dataset.state === 'before') setWeek('after'); }, 900); }, '0px 0px -30% 0px');
}

/* Count up numbers once visible */
document.querySelectorAll('[data-count]').forEach(function (el) {
  if (reduceMotion) return;
  var end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suffix = el.dataset.suffix || '';
  el.textContent = (0).toFixed(dec) + suffix;
  whenVisible(el, function () {
    var t0 = null, dur = 1200;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
});

/* Decorative switches in the bento */
document.querySelectorAll('.toggle').forEach(function (t) {
  t.addEventListener('click', function () { t.setAttribute('aria-checked', String(t.getAttribute('aria-checked') !== 'true')); });
});

/* Principles manifesto: words light up as it passes through the viewport */
var manifesto = document.querySelector('.manifesto');
if (manifesto) {
  var wrapWords = function (node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) { wrapWords(n); }
    });
  };
  wrapWords(manifesto);
  var words = manifesto.querySelectorAll('.w');
  var light = function () {
    var r = manifesto.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduceMotion ? 1 : Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.55)));
    var n = Math.round(p * words.length);
    words.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
  };
  window.addEventListener('scroll', light, { passive: true });
  light();
}
