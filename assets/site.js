// STC Educazione 2B : effets de navigation et de défilement
document.documentElement.classList.add('js');
(function () {
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu mobile
  var burger = document.querySelector('.burger'), nav = document.querySelector('.rubriques');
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

  // ancre au chargement : on se recale une fois les polices et images chargées
  if (location.hash.length > 1) window.addEventListener('load', function () { var c = document.getElementById(location.hash.slice(1)); if (c) setTimeout(function () { c.scrollIntoView(); }, 60); });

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

  // partage natif (téléphone) : la vidéo elle-même si possible, sinon le lien
  var partagerNatif = function (mp4, titre, page) {
    var texte = titre + ' · STC Educazione 2B';
    var parLien = function () { return navigator.share({ title: texte, text: texte, url: page }).catch(function () {}); };
    if (navigator.canShare && window.File) {
      return fetch(mp4).then(function (r) { return r.blob(); }).then(function (bl) {
        var f = new File([bl], mp4.split('/').pop(), { type: 'video/mp4' });
        if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: texte, text: texte + ' ' + page });
        return parLien();
      }).catch(function (e) { if (!e || e.name !== 'AbortError') return parLien(); });
    }
    return parLien();
  };
  document.querySelectorAll('[data-partager-video]').forEach(function (b) {
    if (!navigator.share) return;
    b.hidden = false;
    b.addEventListener('click', function () { partagerNatif(b.getAttribute('data-partager-video'), b.getAttribute('data-titre'), b.getAttribute('data-page')); });
  });

  // lecteur vidéo en plein écran, avec partage
  var lect = document.querySelector('.lecteur');
  if (lect) {
    var v = lect.querySelector('video'), cour = {};
    var wa = lect.querySelector('.lp-wa'), fb = lect.querySelector('.lp-fb'), cp = lect.querySelector('.lp-copier'), nat = lect.querySelector('.lp-natif'), dl = lect.querySelector('.lp-dl');
    if (navigator.share && nat) { nat.hidden = false; nat.addEventListener('click', function () { partagerNatif(cour.mp4, cour.titre, cour.page); }); }
    document.querySelectorAll('[data-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        cour = { mp4: b.getAttribute('data-video'), titre: b.getAttribute('data-titre') || 'Vidéo', page: b.getAttribute('data-page') || location.href };
        v.src = cour.mp4; v.poster = b.getAttribute('data-poster') || '';
        var t = encodeURIComponent(cour.titre + ' · STC Educazione 2B ');
        if (wa) wa.href = 'https://wa.me/?text=' + t + encodeURIComponent(cour.page);
        if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(cour.page);
        if (cp) cp.setAttribute('data-copier', cour.page);
        if (dl) dl.href = cour.mp4;
        lect.classList.add('on'); v.play().catch(function () {});
      });
    });
    var fermer = function () { v.pause(); v.removeAttribute('src'); v.load(); lect.classList.remove('on'); };
    lect.querySelector('.fermer-lecteur').addEventListener('click', fermer);
    lect.addEventListener('click', function (e) { if (e.target === lect) fermer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lect.classList.contains('on')) fermer(); });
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
  // recherche dans le site (index généré au build)
  var rech = document.querySelector('.recherche'), racine = document.body.getAttribute('data-racine') || '';
  if (rech) {
    var champ = rech.querySelector('input'), res = rech.querySelector('.res'), idx = null, sel = -1;
    var norm = function (t) { return (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var ouvrir = function () {
      rech.classList.add('on'); document.body.style.overflow = 'hidden'; champ.value = ''; afficher('');
      setTimeout(function () { champ.focus(); }, 30);
      if (!idx) fetch(racine + 'assets/recherche.json').then(function (r) { return r.json(); }).then(function (d) { idx = d; afficher(champ.value); }).catch(function () { idx = []; });
    };
    var fermerR = function () { rech.classList.remove('on'); document.body.style.overflow = ''; };
    var afficher = function (q) {
      if (!idx) { res.innerHTML = ''; return; }
      var mots = norm(q).split(/\s+/).filter(Boolean), out;
      if (!mots.length) out = idx.filter(function (e) { return e.c !== 'Page'; }).slice(0, 6);
      else out = idx.map(function (e) {
        var t = norm(e.t), d = norm(e.d + ' ' + e.x), sc = 0;
        for (var i = 0; i < mots.length; i++) { if (t.indexOf(mots[i]) > -1) sc += 5; else if (d.indexOf(mots[i]) > -1) sc += 1; else return null; }
        return { e: e, sc: sc };
      }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 8).map(function (o) { return o.e; });
      sel = -1;
      res.innerHTML = out.length ? out.map(function (e) {
        return '<li><a href="' + racine + e.u + '"><small>' + e.c + '</small><b>' + e.t + '</b><span>' + e.d + '</span></a></li>';
      }).join('') : '<li class="vide">Aucun résultat. Essayez un autre mot, ou écrivez-nous.</li>';
    };
    champ.addEventListener('input', function () { afficher(champ.value); });
    champ.addEventListener('keydown', function (e) {
      var liens = res.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); sel = Math.max(0, Math.min(liens.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
        liens.forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
      } else if (e.key === 'Enter' && liens.length) { location.href = liens[Math.max(sel, 0)].href; }
    });
    document.querySelectorAll('.cherche').forEach(function (b) { b.addEventListener('click', ouvrir); });
    rech.querySelector('.fermer').addEventListener('click', fermerR);
    rech.addEventListener('click', function (e) { if (e.target === rech) fermerR(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fermerR();
      if (e.key === '/' && !rech.classList.contains('on') && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); ouvrir(); }
    });
  }

  // filtres des actualités
  var puces = document.querySelectorAll('.puce');
  puces.forEach(function (p) {
    p.addEventListener('click', function () {
      var f = p.getAttribute('data-filtre');
      puces.forEach(function (q) { q.classList.toggle('on', q === p); });
      document.querySelectorAll('.liste-art .art').forEach(function (a) {
        var ok = !f || a.getAttribute('data-cat') === f;
        a.classList.toggle('cache', !ok);
        if (ok) { a.classList.remove('in'); void a.offsetWidth; a.classList.add('in'); }
      });
    });
  });

  // copier le lien d'un article
  document.querySelectorAll('[data-copier]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copier'), ok = function () { b.textContent = 'Lien copié ✓'; setTimeout(function () { b.textContent = 'Copier le lien'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt('Lien de l\'article :', t); });
      else prompt('Lien de l\'article :', t);
    });
  });
})();
