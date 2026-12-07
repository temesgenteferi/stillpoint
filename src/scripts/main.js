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
    note.textContent = form.dataset.ok || "You're on the list. We'll be in touch, quietly.";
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
    '.table-wrap', '.bento > div', '.week-switch', '.week.solo', '.chips-row', '.more-row', '.story', '.facts', '.ways > div', '.team > .person', '.contact-main', '.contact-row', '.checker', '.swaps > .swap-card', '.templates > .template', '.timeline > .t', '.join-band', '.featured > .post', '.featured-side > .post', '.essay', '.stack > .s', '.benefits > .benefit', '.role', '.subscribe > div'];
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


/* Principles manifesto: settles into focus once, when it comes into view */
var manifesto = document.querySelector('.manifesto');
if (manifesto) whenVisible(manifesto, function () { manifesto.classList.add('settled'); }, '0px 0px -20% 0px');

/* Meeting guide: four-question check */
var checker = document.querySelector('[data-checker]');
if (checker) {
  var verdict = checker.querySelector('.verdict');
  var vText = verdict.querySelector('.verdict-text');
  var say = function (title, sub) {
    vText.innerHTML = '<b></b><span></span>';
    vText.querySelector('b').textContent = title;
    vText.querySelector('span').textContent = sub;
    vText.classList.remove('swap'); void vText.offsetWidth; vText.classList.add('swap');
  };
  checker.addEventListener('click', function (e) {
    var btn = e.target.closest('.q button');
    if (!btn) return;
    btn.parentElement.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    var qs = checker.querySelectorAll('.q'), answered = 0, meet = 0, note = 0;
    qs.forEach(function (q) {
      var on = q.querySelector('button[aria-pressed="true"]');
      if (!on) return;
      answered++;
      if (on.dataset.a === 'yes') { if (q.dataset.q === 'meet') meet++; else note++; }
    });
    if (answered < qs.length) { say((qs.length - answered) + ' to go.', 'Keep going. Nothing is saved or sent.'); verdict.classList.remove('done'); return; }
    verdict.classList.add('done');
    if (meet > note) say('Keep the meeting.', 'Share a short agenda first, and end with a written decision.');
    else if (note > meet) say('Make it a note.', 'Use a template below, and invite questions in writing.');
    else say('Try a note first.', 'Send it as a note this week, and meet only if questions pile up.');
  });
}

/* Templates: copy to clipboard */
document.querySelectorAll('.copy-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var label = btn.textContent; var text = btn.dataset.copy || btn.closest('.template').querySelector('pre').textContent;
    var done = function () { btn.textContent = 'Copied'; btn.classList.add('ok'); setTimeout(function () { btn.textContent = label; btn.classList.remove('ok'); }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
  });
});

/* Filter lists by chip (blog topics, careers teams) */
function chipFilter(groupSel, itemSel, key) {
  var group = document.querySelector(groupSel);
  if (!group) return;
  group.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    var v = btn.dataset[key];
    document.querySelectorAll(itemSel).forEach(function (el) {
      el.removeAttribute('data-reveal'); el.classList.remove('in');
      el.hidden = !(v === 'all' || el.dataset[key] === v);
      if (!el.hidden && !reduceMotion) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
    });
  });
}
chipFilter('[data-topics]', '.essay', 'topic');
chipFilter('[data-roles-filter]', '.role', 'dept');

/* About: numbers roll up like an odometer */
document.querySelectorAll('[data-roll]').forEach(function (el) {
  if (reduceMotion) return;
  var digits = el.dataset.roll.split('');
  el.innerHTML = '';
  el.setAttribute('aria-label', el.dataset.roll);
  var wrap = document.createElement('span'); wrap.className = 'roll'; wrap.setAttribute('aria-hidden', 'true');
  var cols = digits.map(function (d, i) {
    var col = document.createElement('span'); col.className = 'col';
    for (var n = 0; n <= 9; n++) { var s = document.createElement('span'); s.textContent = n; col.appendChild(s); }
    col.style.setProperty('--rd2', i * 120 + 'ms');
    wrap.appendChild(col);
    return { col: col, d: +d };
  });
  el.appendChild(wrap);
  whenVisible(el, function () { cols.forEach(function (c) { c.col.style.transform = 'translateY(-' + c.d * 1.15 + 'em)'; }); });
});

/* Home problem cards: each meeting becomes a note once its card is in view (staggered on desktop, one by one when stacked) */
var problem = document.querySelector("[data-problem]");
if (problem) {
  Array.prototype.forEach.call(problem.children, function (c, i) {
    c.style.setProperty("--pd", (window.innerWidth > 900 ? i * 350 : 0) + "ms");
    whenVisible(c, function () { setTimeout(function () { c.classList.add("done"); }, reduceMotion ? 0 : 900); }, "0px 0px -25% 0px");
  });
}

/* Contact: live Copenhagen time and studio status */
var clock = document.querySelector('[data-cph-clock]');
if (clock) {
  var tick = function () {
    var now = new Date();
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) { return; }
    var h = parseInt(parts.hour, 10), day = parts.weekday, time = parts.hour + ':' + parts.minute;
    var weekend = day === 'Sat' || day === 'Sun';
    var state, open = false;
    if (weekend) state = 'Weekend. We reply on Monday';
    else if (day === 'Fri') state = 'Quiet Friday. Replies may wait until Monday';
    else if (h >= 9 && h < 17) { state = 'In the studio, replying today'; open = true; }
    else state = 'After hours. We reply tomorrow';
    clock.classList.toggle('open', open);
    clock.lastElementChild.textContent = time + ' in Copenhagen · ' + state;
  };
  tick();
  setInterval(tick, 30000);
}

/* About: ledger bars fill on view */
var ledger = document.querySelector('[data-ledger]');
if (ledger) whenVisible(ledger, function () { ledger.classList.add('in'); }, '0px 0px -15% 0px');

/* Home hero: the week shelf. Nine meetings stand crowded; five tip over into a pile of notes. */
(function () {
  var shelf = document.querySelector('[data-shelf]');
  if (!shelf) return;
  var stage = shelf.querySelector('.shelf-stage');
  var stat = shelf.querySelector('[data-shelf-stat]');
  var pill = shelf.querySelector('.shelf-pill');
  var tagKeep = shelf.querySelector('.tag-keep');
  var tagNotes = shelf.querySelector('.tag-notes');
  var scanEl = shelf.querySelector('.shelf-scan');
  var aL = 0, aR = 0;
  var HEIGHT = { 30: 150, 45: 200, 60: 250, 90: 330 };
  var items = Array.prototype.map.call(shelf.querySelectorAll('.b'), function (el) {
    var k = el.dataset.k.split(' ');
    return { el: el, face: el.querySelector('.face'), w: +k[0].slice(1), h: HEIGHT[+k[1].slice(1)], lean: k.indexOf('lean') > -1, note: el.classList.contains('note') };
  });
  var notes = items.filter(function (d) { return d.note; });
  var keeps = items.filter(function (d) { return !d.note; });
  var jitterX = [-6, 7, -3, 5, 0], jitterR = [1.5, -1, 2, -1.5, 0.5];
  var s = 1, W = 0;

  function layout() {
    W = stage.clientWidth;
    s = W < 600 ? Math.min((W - 8) / 735, 0.47) : Math.max(0.36, Math.min(1, W / 860));
    stage.style.height = Math.round(330 * s + 64) + 'px';
    items.forEach(function (d) { d.W = d.w * s; d.H = d.h * s; d.el.style.width = d.W + 'px'; d.el.style.height = d.H + 'px'; });
    // A: crowded shelf, centred
    var gap = 5 * s, lean = 16 * s;
    var total = items.reduce(function (a, d) { return a + d.W; }, 0) + gap * (items.length - 1) + lean;
    var x = (W - total) / 2;
    items.forEach(function (d) {
      if (d.lean) x += lean;
      d.ax = x + d.W / 2; d.ay = 0; d.ar = d.lean ? -11 : 0;
      x += d.W + gap;
    });
    aL = items[0].ax - items[0].W / 2 - 14 * s;
    aR = items[items.length - 1].ax + items[items.length - 1].W / 2 + 14 * s;
    // B: kept meetings spread out on the left, notes lying in a pile on the right
    var left = W * 0.03, right = W * (W < 600 ? 0.6 : 0.64);
    var sumK = keeps.reduce(function (a, d) { return a + d.W; }, 0);
    var gapK = (right - left - sumK) / (keeps.length - 1);
    x = left;
    keeps.forEach(function (d) { d.bx = x + d.W / 2; d.by = 0; d.br = 0; x += d.W + gapK; });
    var pileX = W * (W < 600 ? 0.81 : 0.83), acc = 0;
    notes.slice().sort(function (a, b) { return b.H - a.H; }).forEach(function (d, i) {
      d.bx = pileX + d.H / 2 + jitterX[i] * s; d.by = acc + d.W / 2; d.br = -90 + jitterR[i];
      acc += d.W + 2 * s;
    });
    tagKeep.style.left = left + 'px';
    tagNotes.style.left = Math.max(0, Math.min(W - tagNotes.offsetWidth, pileX - tagNotes.offsetWidth / 2)) + 'px';
    tagNotes.style.top = Math.max(0, stage.clientHeight - acc - 34) + 'px';
    tagKeep.style.top = Math.max(0, stage.clientHeight - 330 * s - 34) + 'px';
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function mix(a, b, t) { return a + (b - a) * t; }

  function render(rise, scan, p) {
    var scanX = mix(aL, aR, ease(scan)), found = 0;
    scanEl.style.transform = "translateX(" + scanX.toFixed(1) + "px)";
    scanEl.style.opacity = (scan > 0 && scan < 1) ? Math.sin(Math.PI * scan).toFixed(3) : "0";
    items.forEach(function (d, i) {
      var r = ease(clamp((rise - i * 0.07) / 0.5));
      var t, lift = 0;
      if (d.note) {
        t = ease(clamp((p - notes.indexOf(d) * 0.11) / 0.5));
        lift = Math.sin(Math.PI * t) * 26 * s;
      } else {
        t = ease(clamp((p - 0.3) / 0.62));
      }
      var px = mix(d.ax, d.bx, t), py = mix(d.ay, d.by, t) + lift, rot = mix(d.ar, d.br, t);
      d.el.style.transform = 'translate(' + (px - d.W / 2).toFixed(1) + 'px,' + (-py + (1 - r) * 36).toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
      d.el.style.opacity = r.toFixed(3);
      if (d.face) d.face.style.opacity = clamp((t - 0.45) / 0.4).toFixed(3);
      if (d.note) {
        var hit = scan > 0 && scanX >= d.ax - d.W / 2;
        if (hit) found++;
        d.el.classList.toggle("found", hit && t < 0.6);
      }
    });
    var done = p > 0.92;
    shelf.classList.toggle('settled', done);
    var txt = p > 0.55 ? "4 meetings, 5 notes · 4.5 h back" : (scan > 0 ? (found ? found + " of 9 could be a note" : "Looking for meetings that could be a note") : "9 meetings this week");
    if (stat.textContent !== txt) stat.textContent = txt;
  }

  var start = 0, raf = 0, loopTimer = 0, visible = false, paused = false, waiting = false;
  // One loop: rise (0.9 s), find (1 s), turn into notes and give time back (2.7 s), rest (2.6 s), rewind (1.1 s)
  var RISE = 900, SCAN = 1000, SETTLE = 2700, REST = 2600, BACK = 1100;
  var btn = shelf.querySelector('[data-shelf-replay]');
  function frame(now) {
    var e = now - start;
    var rise = clamp(e / RISE);
    var scan = clamp((e - RISE) / SCAN);
    var p = clamp((e - RISE - SCAN) / SETTLE);
    render(rise, scan, p);
    if (p < 1) raf = requestAnimationFrame(frame);
    else { raf = 0; loopTimer = setTimeout(rewind, REST); }
  }
  function rewind() {
    if (paused) return;
    if (!visible) { waiting = true; return; }
    var t0 = performance.now();
    (function back(now) {
      if (paused) return;
      var k = clamp((now - t0) / BACK);
      render(1, 0, 1 - ease(k));
      if (k < 1) raf = requestAnimationFrame(back);
      else { start = performance.now() - RISE - 300; raf = requestAnimationFrame(frame); }
    })(t0);
  }
  function play() {
    cancelAnimationFrame(raf); clearTimeout(loopTimer);
    if (reduceMotion) { render(1, 1, 1); return; }
    start = performance.now();
    raf = requestAnimationFrame(frame);
  }

  layout();
  render(reduceMotion ? 1 : 0, reduceMotion ? 1 : 0, reduceMotion ? 1 : 0);
  whenVisible(shelf, play, '0px 0px -10% 0px');
  // Only loop while the shelf is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && waiting && !paused) { waiting = false; rewind(); }
    }).observe(shelf);
  } else { visible = true; }
  window.addEventListener('resize', function () {
    layout();
    if (!raf) { var st = shelf.classList.contains('settled') ? 1 : 0; render(1, st, st); }
  });
  if (btn && reduceMotion) btn.hidden = true;
  if (btn) btn.addEventListener('click', function () {
    paused = !paused;
    btn.textContent = paused ? 'Play the week' : 'Pause';
    btn.classList.toggle('is-paused', paused);
    btn.setAttribute('aria-pressed', String(paused));
    if (paused) {
      // stop where it is and leave the calm, settled week on screen
      cancelAnimationFrame(raf); clearTimeout(loopTimer); raf = 0; waiting = false;
      render(1, 1, 1);
    } else {
      rewind();
    }
  });

  if (window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('mousemove', function (e) {
      var b = e.target.closest('.b');
      if (!b) { pill.classList.remove('on'); return; }
      var r = stage.getBoundingClientRect();
      pill.textContent = b.dataset.label;
      var x = Math.min(r.width - pill.offsetWidth, Math.max(0, e.clientX - r.left + 14));
      pill.style.transform = 'translate(' + x + 'px,' + (e.clientY - r.top - 40) + 'px)';
      pill.classList.add('on');
    });
    stage.addEventListener('mouseleave', function () { pill.classList.remove('on'); });
  }
})();

/* Closing: the sun rises over the horizon line */
document.querySelectorAll('.sunrise').forEach(function (el) {
  whenVisible(el, function () { el.classList.add('up'); }, '0px 0px -15% 0px');
});
