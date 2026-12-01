// STC Educazione 2B : effets de navigation et de défilement
document.documentElement.classList.add('js');
(function () {
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu mobile
  var burger = document.querySelector('.burger'), nav = document.querySelector('.nav');
  if (burger) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    burger.textContent = o ? 'Fermer' : 'Menu';
    document.body.style.overflow = o ? 'hidden' : '';
  });

  // barre de progression et ombre de l'en-tête
  var barre = document.querySelector('.progress'), top = document.querySelector('.top');
  var maure = document.querySelector('.hero .maure'), slides = document.querySelectorAll('.hero .slide');
  function auDefilement() {
    var h = document.documentElement, y = h.scrollTop || document.body.scrollTop;
    var max = h.scrollHeight - h.clientHeight;
    if (barre) barre.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (top) top.classList.toggle('scrolled', y > 10);
    if (!reduit && y < 900) {
      if (maure) maure.style.transform = 'translateY(' + y * 0.25 + 'px) rotate(' + (12 + y * 0.02) + 'deg)';
      slides.forEach(function (s, i) {
        var r = parseFloat(getComputedStyle(s).getPropertyValue('--r')) || 0;
        s.style.transform = 'translateY(' + (-y * (i ? 0.18 : 0.08)) + 'px) rotate(' + (r + (i ? -1 : 1) * y * 0.006) + 'deg)';
      });
    }
  }
  window.addEventListener('scroll', auDefilement, { passive: true });
  auDefilement();

  // apparitions au défilement, en cascade dans un même groupe
  var vus = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduit) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, freres = el.parentNode ? [].filter.call(el.parentNode.children, function (c) { return c.classList.contains('rv'); }) : [el];
        el.style.transitionDelay = Math.min(freres.indexOf(el), 6) * 0.09 + 's';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    vus.forEach(function (el) { io.observe(el); });
  } else vus.forEach(function (el) { el.classList.add('in'); });

  // entrée du titre principal
  var hero = document.querySelector('.hero');
  if (hero) requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('go'); }, 80); });

  // compte à rebours jusqu'à la clôture du vote
  var cr = document.querySelector('[data-rebours]');
  if (cr) {
    var fin = new Date(cr.getAttribute('data-rebours')).getTime(), debut = new Date('2026-12-03T08:00:00+01:00').getTime();
    var titre = document.querySelector('[data-rebours-titre]');
    var tic = function () {
      var now = Date.now(), cible = now < debut ? debut : fin, d = Math.max(0, cible - now);
      if (titre) titre.textContent = now < debut ? 'Ouverture du vote dans' : (d > 0 ? 'Clôture du vote dans' : 'Le vote est clos. Merci !');
      var j = Math.floor(d / 864e5), h = Math.floor(d / 36e5) % 24, m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
      cr.innerHTML = [[j, 'jours'], [h, 'heures'], [m, 'min'], [s, 's']].map(function (x) {
        return '<div><b>' + String(x[0]).padStart(2, '0') + '</b><small>' + x[1] + '</small></div>';
      }).join('');
    };
    tic(); setInterval(tic, 1000);
  }

  // lecteur vidéo en plein écran
  var lect = document.querySelector('.lecteur');
  if (lect) {
    var v = lect.querySelector('video');
    document.querySelectorAll('[data-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        v.src = b.getAttribute('data-video'); v.poster = b.getAttribute('data-poster') || '';
        lect.classList.add('on'); v.play().catch(function () {});
      });
    });
    var fermer = function () { v.pause(); v.removeAttribute('src'); v.load(); lect.classList.remove('on'); };
    lect.querySelector('button').addEventListener('click', fermer);
    lect.addEventListener('click', function (e) { if (e.target === lect) fermer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
  }

  // sommaire : section en cours de lecture
  var liens = document.querySelectorAll('.sommaire a');
  if (liens.length && 'IntersectionObserver' in window) {
    var cibles = [].map.call(liens, function (a) { return document.querySelector(a.getAttribute('href')); });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) liens.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    cibles.forEach(function (c) { if (c) so.observe(c); });
  }

  // compteurs animés
  document.querySelectorAll('[data-compte]').forEach(function (el) {
    var cible = parseInt(el.getAttribute('data-compte'), 10);
    var lance = function () {
      var t0 = null;
      var pas = function (t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(cible * (1 - Math.pow(1 - p, 3))).toLocaleString('fr-FR'); if (p < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    };
    if (reduit || !('IntersectionObserver' in window)) { el.textContent = cible.toLocaleString('fr-FR'); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { lance(); o.disconnect(); } }, { threshold: .6 });
    o.observe(el);
  });
})();
