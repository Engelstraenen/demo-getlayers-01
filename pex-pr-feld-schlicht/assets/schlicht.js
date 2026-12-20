/* Feld & Partner – Schlichte Interaktion (kein Video, kein Pinning, kein Tracking) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sanftes Einfahren beim Scrollen */
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    var els = $$('[data-reveal]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = el.getAttribute('data-delay');
        if (delay) el.style.transitionDelay = delay + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    els.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('is-in');
      } else {
        io.observe(el);
      }
    });
  }

  /* 2. Mobiles Menü */
  var btn = $('[data-menu]');
  var nav = $('#nav');
  function setMenu(open) {
    if (!btn || !nav) return;
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    var t = $('.menu-btn__t', btn);
    if (t) t.textContent = open ? 'Schließen' : 'Menü';
  }
  if (btn && nav) {
    btn.addEventListener('click', function () {
      setMenu(btn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        btn.focus();
      }
    });
  }

  /* 3. Aktiver Navigationspunkt beim Scrollen */
  if ('IntersectionObserver' in window) {
    var navLinks = $$('.nav a[href^="#"]');
    var sections = navLinks.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    }).filter(Boolean);
    if (sections.length) {
      var navIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            if (a.getAttribute('href') === '#' + entry.target.id) {
              a.setAttribute('aria-current', 'true');
            } else {
              a.removeAttribute('aria-current');
            }
          });
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      sections.forEach(function (s) { navIo.observe(s); });
    }
  }

  /* 4. Thema vorwählen beim Klick auf "Erstgespräch zu diesem Thema" */
  $$('[data-topic]').forEach(function (link) {
    link.addEventListener('click', function () {
      var val = link.getAttribute('data-topic');
      var radio = $('input[name="thema"][value="' + val + '"]');
      if (radio) radio.checked = true;
    });
  });

  /* 5. Nächste Steuertermine dynamisch berechnen */
  var dl = $('[data-dates]');
  if (dl) {
    var WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    var shift = function (d) {
      while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
      return d;
    };
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var out = [];
    for (var i = 0; i < 14 && out.length < 4; i++) {
      var base = new Date(today.getFullYear(), today.getMonth() + i, 1);
      var d10 = shift(new Date(base.getFullYear(), base.getMonth(), 10));
      var mo = base.getMonth() + 1;
      var txt = 'Umsatzsteuer-Voranmeldung, Lohnsteuer-Anmeldung';
      if (mo % 3 === 0) txt = 'Umsatzsteuer, Lohnsteuer, Einkommen- und Körperschaftsteuer, Vorauszahlung';
      out.push([d10, txt]);
      if (mo % 3 === 2) {
        out.push([shift(new Date(base.getFullYear(), base.getMonth(), 15)), 'Gewerbesteuer und Grundsteuer, Vorauszahlung']);
      }
    }
    out = out.filter(function (x) { return x[0] >= today; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3);
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    dl.textContent = '';
    out.forEach(function (x) {
      var d = x[0];
      var li = document.createElement('li');
      var tm = document.createElement('time');
      var sp = document.createElement('span');
      tm.dateTime = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
      tm.textContent = WD[d.getDay()] + ', ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
      sp.textContent = x[1];
      li.appendChild(tm);
      li.appendChild(sp);
      dl.appendChild(li);
    });
  }

  /* 6. Lokale Demo-Bestätigung im Formular */
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-local-confirm]');
    if (!button) return;
    var demo = button.closest('[data-local-demo]');
    if (!demo) return;
    event.preventDefault();
    var status = demo.querySelector('.demo-local-status');
    if (status) {
      status.textContent = 'Lokal bestätigt – reine Demo. Es wurden keine Daten versendet oder gespeichert.';
      status.classList.add('is-confirmed');
    }
  });
})();
