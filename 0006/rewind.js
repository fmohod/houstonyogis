/* 0006 — The 5-Day Rewind. Enhancement only.
   With this file off the page is still whole: every screen shows its still and
   every word is in the markup. With it on: the bar floats over the first clip,
   silent clips play while they are on screen (one at a time), the pictures
   drift a little as the page moves, and a tape counter runs backward from the
   length of the series to zero as the reader scrolls. Reduced motion and data
   saver get the stills and the counter, and no clips. */
(function () {
  'use strict';
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saver = !!(navigator.connection && navigator.connection.saveData);
  var moving = !still && !saver && 'IntersectionObserver' in window;
  var upright = window.matchMedia('(max-aspect-ratio: 4/5)');
  var mast = document.querySelector('.masthead');
  var hud = document.querySelector('.rw-hud');
  var mode = document.querySelector('.rw-hud-mode');
  var time = document.querySelector('.rw-hud-time');
  var btn = document.querySelector('.rw-hud-btn');
  var vids = Array.prototype.slice.call(document.querySelectorAll('.rw-vid'));
  var drift = vids.filter(function (v) { return v.hasAttribute('data-par'); });
  var TOTAL = 35 * 60 + 13;            // the five days together, in seconds
  var paused = false, ratio = [], lastY = 0, idle = 0, ticking = false;

  root.classList.add('rw-js', 'has-scenes');

  /* an upright screen takes the upright cut and its still */
  function pick(v) { return (upright.matches && v.getAttribute('data-tall')) || v.getAttribute('data-wide'); }
  vids.forEach(function (v) {
    if (upright.matches && v.getAttribute('data-poster-tall')) v.poster = v.getAttribute('data-poster-tall');
  });

  /* one clip at a time: the one most on screen */
  function choose() {
    var best = -1, top = 0.3;
    for (var i = 0; i < vids.length; i++) { if ((ratio[i] || 0) > top) { top = ratio[i]; best = i; } }
    vids.forEach(function (v, i) {
      if (i === best && !paused) {
        if (!v.getAttribute('src')) { v.src = pick(v); }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) { v.pause(); }
    });
  }
  if (moving) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ratio[vids.indexOf(e.target)] = e.isIntersecting ? e.intersectionRatio : 0; });
      choose();
    }, { threshold: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1] });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* a clip that cannot end where it began dips to dark over its last moments, like a cut on a tape */
  if (moving) {
    vids.forEach(function (v) {
      if (!v.hasAttribute('data-fade')) return;
      v.addEventListener('timeupdate', function () {
        var d = v.duration || 0;
        v.classList.toggle('rw-out', d > 0 && d - v.currentTime < 0.45);
      });
    });
  }

  /* the opening clip runs backward for a few seconds; the display says so while it does */
  if (moving) {
    var hv = document.querySelector('.rw-hero .rw-vid[data-rew]');
    var word = document.querySelector('.rw-osd-play b'), mark = document.querySelector('.rw-osd-play span');
    if (hv && word && mark) {
      var span = hv.getAttribute('data-rew').split(','), from = +span[0], to = +span[1], was = null;
      hv.addEventListener('timeupdate', function () {
        var rew = hv.currentTime >= from && hv.currentTime < to;
        if (rew === was) return; was = rew;
        word.textContent = rew ? 'REW' : 'PLAY';
        mark.textContent = rew ? '\u25C0\u25C0' : '\u25B6';
      });
    }
  }

  /* things that arrive as they come on screen */
  var arrive = Array.prototype.slice.call(document.querySelectorAll('.rw-day, .rw-menu, .rw-blue'));
  if ('IntersectionObserver' in window && !still) {
    var ao = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ao.unobserve(e.target); } });
    }, { threshold: 0.2 });
    arrive.forEach(function (el) { ao.observe(el); });
  } else {
    arrive.forEach(function (el) { el.classList.add('in'); });
  }

  /* the menu's highlight walks down its three lines */
  var items = Array.prototype.slice.call(document.querySelectorAll('.rw-menu-list li')), at = 0;
  if (items.length) {
    items[0].classList.add('on');
    if (moving) {
      window.setInterval(function () {
        if (paused || document.hidden) return;
        items[at].classList.remove('on'); at = (at + 1) % items.length; items[at].classList.add('on');
      }, 2200);
    }
  }

  function clock(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return '0:' + (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function frame() {
    ticking = false;
    var y = window.pageYOffset || 0;
    var vh = window.innerHeight;
    var span = Math.max(1, document.documentElement.scrollHeight - vh);
    var p = Math.min(1, Math.max(0, y / span));

    if (mast) mast.classList.toggle('is-solid', y > 24);

    if (time) time.textContent = clock(Math.round((1 - p) * TOTAL));
    if (mode) {
      var word = p >= 0.995 ? 'STOP \u25A0' : p <= 0.004 ? 'PLAY \u25B6' : y > lastY ? '\u25C0\u25C0 REW' : y < lastY ? 'FF \u25B6\u25B6' : null;
      if (word) mode.textContent = word;
      window.clearTimeout(idle);
      idle = window.setTimeout(function () {
        var q = (window.pageYOffset || 0) / span;
        mode.textContent = q >= 0.995 ? 'STOP \u25A0' : 'PLAY \u25B6';
      }, 700);
    }
    lastY = y;
    place();

    if (moving && !paused) {
      drift.forEach(function (v) {
        var box = v.parentNode.getBoundingClientRect();
        if (box.bottom < -50 || box.top > vh + 50) return;
        var off = (box.top + box.height / 2 - vh / 2) * -parseFloat(v.getAttribute('data-par'));
        var lim = box.height * 0.1;
        v.style.transform = 'translate3d(0,' + Math.max(-lim, Math.min(lim, off)).toFixed(1) + 'px,0)';
      });
    }
  }
  /* The counter sits at the bottom left. When a line of the opening words is under that
     spot it takes the first clear corner instead (top left, bottom right, top right), and
     comes back once the words have passed. In a top corner it stands in for the mark there. */
  var words = Array.prototype.slice.call(document.querySelectorAll('.rw-hero-text > *'));
  function place() {
    if (!hud || hud.hidden) return;
    var gap = 12, w = hud.offsetWidth, h = hud.offsetHeight;
    var vh = window.innerHeight, vw = root.clientWidth;
    var bar = mast ? Math.max(0, mast.getBoundingClientRect().bottom) : 0;
    var lines = [];
    words.forEach(function (el) {
      var box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) return;
      var range = document.createRange();
      range.selectNodeContents(el);
      lines.push.apply(lines, range.getClientRects());
    });
    function clear(left, top) {
      return !lines.some(function (r) {
        return r.width > 0 && r.left < left + w && r.right > left && r.top < top + h && r.bottom > top;
      });
    }
    var low = vh - gap - h, high = bar + gap, far = vw - gap - w;
    var up = false, right = false;
    if (!clear(gap, low)) {
      if (clear(gap, high)) { up = true; }
      else if (clear(far, low)) { right = true; }
      else if (clear(far, high)) { up = true; right = true; }
    }
    hud.style.setProperty('--rw-hud-top', high + 'px');
    hud.classList.toggle('rw-hud-up', up);
    hud.classList.toggle('rw-hud-right', right);
    root.classList.toggle('rw-hud-is-up', up && !right);
    root.classList.toggle('rw-hud-is-up-right', up && right);
  }
  function ask() { if (!ticking) { ticking = true; window.requestAnimationFrame(frame); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);

  if (hud) {
    hud.hidden = false;
    if (!moving && btn) { btn.hidden = true; }
    if (btn) {
      btn.addEventListener('click', function () {
        paused = !paused;
        root.classList.toggle('rw-paused', paused);
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        btn.textContent = paused ? '\u25B6' : '\u275A\u275A';
        btn.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' the moving pictures on this page');
        choose();
      });
    }
  }
  frame();
})();
