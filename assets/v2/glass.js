/* Mahavir Sarees · glass bubble on the phone bottom bar + light that follows the finger on buttons */
(function () {
  var d = document;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* light follows pointer on buttons */
  d.addEventListener('pointermove', function (e) {
    var b = e.target.closest && e.target.closest('.btn,.v2-btn,.ml-btn,.pz-buy,.pill,.header-call');
    if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    b.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });

  /* bottom bar bubble */
  var bar = d.querySelector('.mobile-bar');
  if (!bar) return;
  var links = [].slice.call(bar.querySelectorAll('a'));
  if (!links.length) return;
  var bub = d.createElement('span'); bub.className = 'lg-bubble'; bub.setAttribute('aria-hidden', 'true');
  bar.insertBefore(bub, bar.firstChild);

  /* damped spring with a small overshoot, like the iPhone glass bar */
  var z = 0.55, wn = 13, wd = wn * Math.sqrt(1 - z * z), k = z / Math.sqrt(1 - z * z);
  function sp(t) { return t <= 0 ? 0 : 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + k * Math.sin(wd * t)); }
  var cur = null, raf = 0;
  function target(a) { var br = bar.getBoundingClientRect(), r = a.getBoundingClientRect(); return { x: r.left - br.left + 4, w: r.width - 8 }; }
  function paint(p) { bub.style.transform = 'translateX(' + p.x.toFixed(1) + 'px)'; bub.style.width = p.w.toFixed(1) + 'px'; }
  function go(i, instant) {
    links.forEach(function (a, j) { a.classList.toggle('on', j === i); if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var to = target(links[i]);
    cancelAnimationFrame(raf);
    if (!cur || instant || reduce) { cur = to; paint(cur); return; }
    var from = { x: cur.x, w: cur.w }, t0 = performance.now();
    (function tick(now) {
      var t = (now - t0) / 1000, p = t > 1.1 ? 1 : sp(t);
      cur = { x: from.x + (to.x - from.x) * p, w: from.w + (to.w - from.w) * p };
      paint(cur);
      if (p !== 1) raf = requestAnimationFrame(tick);
    })(t0);
  }
  /* start on WhatsApp (main action), or on the item the page marks as current */
  var start = links.findIndex(function (a) { return /wa\.me/.test(a.href); });
  if (start < 0) start = 0;
  go(start, true);
  links.forEach(function (a, i) { a.addEventListener('pointerdown', function () { go(i); }); a.addEventListener('focus', function () { go(i); }); });
  addEventListener('resize', function () { var i = links.findIndex(function (a) { return a.classList.contains('on'); }); go(i < 0 ? 0 : i, true); });
})();
