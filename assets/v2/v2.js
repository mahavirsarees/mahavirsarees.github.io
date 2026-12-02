/* Mahavir Sarees · homepage v2 (T51): headline reveal, hero crossfade, parallax, scroll reveal. ~1.5 KB, no libraries. */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('v2-js');
  function ready() { requestAnimationFrame(function () { root.classList.add('v2-ready'); }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();

  /* hero crossfade (option A) */
  var slides = [].slice.call(d.querySelectorAll('.v2-a .v2-slide'));
  var dots = [].slice.call(d.querySelectorAll('.v2-dots button'));
  var i = 0, timer = null;
  function show(n) {
    if (!slides.length) return;
    slides[i].classList.remove('on'); if (dots[i]) dots[i].removeAttribute('aria-current');
    i = (n + slides.length) % slides.length;
    var img = slides[i].querySelector('img'); if (img && img.loading === 'lazy') img.loading = 'eager';
    slides[i].classList.add('on'); if (dots[i]) dots[i].setAttribute('aria-current', 'true');
  }
  function play() { if (reduce || slides.length < 2) return; clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 6500); }
  dots.forEach(function (b, n) { b.addEventListener('click', function () { show(n); play(); }); });
  d.addEventListener('visibilitychange', function () { if (d.hidden) clearInterval(timer); else play(); });
  play();

  /* gentle parallax on the hero image */
  var media = d.querySelector('.v2-a .v2-media'), hero = d.querySelector('.v2-hero');
  if (media && !reduce) {
    var ticking = false;
    addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(scrollY, hero.offsetHeight);
        media.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* scroll reveal */
  var els = d.querySelectorAll('[data-v2in]');
  if (!('IntersectionObserver' in window) || reduce) { [].forEach.call(els, function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  [].forEach.call(els, function (e, n) { e.style.transitionDelay = (n % 3) * 0.12 + 's'; io.observe(e); });
})();
