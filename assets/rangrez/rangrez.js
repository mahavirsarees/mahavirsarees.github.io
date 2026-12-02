/* Rangrez page: gallery, scroll reveal, A+ wardrobe (doors open, photos turn like a rack). No libraries. */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('rz-js');

  /* gallery */
  var big = [].slice.call(d.querySelectorAll('.rz-main img'));
  var th = [].slice.call(d.querySelectorAll('.rz-thumbs button'));
  var num = d.querySelector('.rz-n b');
  function pick(n) {
    big.forEach(function (im, i) { im.classList.toggle('on', i === n); if (i === n && im.loading === 'lazy') im.loading = 'eager'; });
    th.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
    if (num) num.textContent = '0' + (n + 1);
  }
  th.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });

  /* reveal */
  var els = d.querySelectorAll('[data-rz]');
  if (reduce || !('IntersectionObserver' in window)) { [].forEach.call(els, function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    [].forEach.call(els, function (e) { io.observe(e); });
  }

  /* A+ wardrobe */
  var sec = d.querySelector('.rz-ap');
  if (!sec) return;
  var cards = [].slice.call(sec.querySelectorAll('.rz-card'));
  var caps = [].slice.call(sec.querySelectorAll('.rz-cap div'));
  var bars = [].slice.call(sec.querySelectorAll('.rz-prog i'));
  var dl = sec.querySelector('.rz-dl'), dr = sec.querySelector('.rz-dr'), hint = sec.querySelector('.rz-hint');
  var N = cards.length, cur = -1;
  function setCap(n) {
    if (n === cur) return; cur = n;
    caps.forEach(function (c, i) { c.classList.toggle('on', i === n); });
  }
  if (reduce) { cards.forEach(function (c, i) { c.style.transform = 'translate(-50%,-50%)'; c.style.opacity = i ? 0 : 1; }); setCap(0); return; }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function frame() {
    var r = sec.getBoundingClientRect(), vh = innerHeight;
    var p = clamp(-r.top / (r.height - vh), 0, 1);
    var o = ease(clamp(p / .16, 0, 1));                 /* doors */
    dl.style.transform = 'rotateY(' + (-112 * o).toFixed(2) + 'deg)';
    dr.style.transform = 'rotateY(' + (112 * o).toFixed(2) + 'deg)';
    dl.style.opacity = dr.style.opacity = (1 - clamp((o - .75) / .25, 0, 1)).toFixed(3);
    if (hint) hint.style.opacity = (1 - o).toFixed(2);
    var q = clamp((p - .18) / .78, 0, 1) * (N - 1);     /* rack turn */
    var wide = innerWidth > 860 ? 1 : .72;
    cards.forEach(function (c, i) {
      var k = i - q, a = Math.abs(k);
      var x = k * 46 * wide, z = -a * 230, ry = -k * 38, s = 1 - Math.min(a, 2) * .08;
      c.style.transform = 'translate(-50%,-50%) translateX(' + x.toFixed(1) + '%) translateZ(' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      c.style.opacity = clamp(1.6 - a, 0, 1).toFixed(3);
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.filter = 'brightness(' + (1 - Math.min(a, 1.5) * .3).toFixed(2) + ')';
    });
    setCap(clamp(Math.round(q), 0, N - 1));
    bars.forEach(function (b, i) { b.style.transform = 'scaleX(' + clamp(q - i + 1, 0, 1).toFixed(3) + ')'; });
  }
  var tick = false;
  function on() { if (tick) return; tick = true; requestAnimationFrame(function () { frame(); tick = false; }); }
  addEventListener('scroll', on, { passive: true });
  addEventListener('resize', on);
  frame();
})();
