/* ميدان — واجهة الموقع: اللغة، القائمة، الحركة، وعرض المحتوى */
(function () {
  'use strict';
  var D = window.MIDAN_DATA, T = window.MIDAN_I18N, I = window.MIDAN_ICON;
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TINT = {
    blue: ['#E2F0F8', '#12547F'],
    green: ['#E3F2EB', '#2E8C6A'],
    coral: ['#FBE7E2', '#BE4A32'],
    gold: ['#FBF0D9', '#A97A16'],
    teal: ['#E0F1F1', '#1E7F86'],
    sand: ['#F7EEDF', '#8A6A3A']
  };
  function tint(name) {
    var c = TINT[name] || TINT.blue;
    return '--g-tint:' + c[0] + ';--g-ink:' + c[1] + ';--j-tint:' + c[0] + ';--j-ink:' + c[1];
  }

  function lang() { return document.body.getAttribute('data-lang') === 'en' ? 'en' : 'ar'; }
  function t(key) {
    var d = T[lang()] || T.ar;
    if (d[key] !== undefined) return d[key];
    return T.ar[key] !== undefined ? T.ar[key] : key;
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function sub(str, map) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
  }

  /* ---------------- language ---------------- */
  function applyLang(next) {
    var l = next === 'en' ? 'en' : 'ar';
    document.body.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    try { localStorage.setItem('midan.lang', l); } catch (e) {}

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split('|').forEach(function (pair) {
        var bits = pair.split(':');
        if (bits.length === 2) el.setAttribute(bits[0].trim(), t(bits[1].trim()));
      });
    });

    document.querySelectorAll('[data-badge-i18n]').forEach(function (el) {
      el.setAttribute('data-badge', t(el.getAttribute('data-badge-i18n')));
    });
    var langBtn = document.querySelector('[data-lang-toggle]');
    if (langBtn) {
      langBtn.textContent = t('lang.label');
      langBtn.setAttribute('aria-label', t('lang.aria'));
      langBtn.setAttribute('lang', l === 'ar' ? 'en' : 'ar');
    }
    var ta = document.body.getAttribute('data-title-' + l);
    if (ta) document.title = ta;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) {
      var d = document.body.getAttribute('data-desc-' + l);
      if (d) desc.setAttribute('content', d);
    }
    render();
    document.dispatchEvent(new CustomEvent('midan:lang', { detail: l }));
  }

  function initLang() {
    var stored = null;
    try { stored = localStorage.getItem('midan.lang'); } catch (e) {}
    var l = stored === 'en' ? 'en' : 'ar';
    var btn = document.querySelector('[data-lang-toggle]');
    if (btn) {
      btn.addEventListener('click', function () {
        applyLang(lang() === 'ar' ? 'en' : 'ar');
      });
    }
    applyLang(l);
  }

  /* ---------------- header ---------------- */
  function initHeader() {
    var header = document.querySelector('.header');
    if (header) {
      var onScroll = function () {
        header.classList.toggle('is-stuck', window.scrollY > 8);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    var burger = document.querySelector('[data-burger]');
    var menu = document.querySelector('[data-mobile-menu]');
    if (burger && menu) {
      burger.addEventListener('click', function () {
        var open = document.body.classList.toggle('nav-open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.hidden = false;
        document.body.style.overflow = open ? 'hidden' : '';
      });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          document.body.classList.remove('nav-open');
          burger.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
          document.body.classList.remove('nav-open');
          burger.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
          burger.focus();
        }
      });
    }
    var path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav a, .mobile-menu a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('?')[0];
      if (href === path) a.setAttribute('aria-current', 'page');
    });
    var yr = document.querySelector('[data-year]');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  /* ---------------- motion ---------------- */
  var io = null;
  function observeReveals() {
    if (reduce) return;
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    document.querySelectorAll('[data-reveal]:not(.in)').forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    var run = function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduce) { el.textContent = fmt(target); return; }
      var start = performance.now(), dur = 1100;
      var step = function (now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var o = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); o.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { o.observe(el); });
  }

  function initTilt() {
    if (reduce || !window.matchMedia('(pointer:fine)').matches) return;
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest ? e.target.closest('.game') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(700px) rotateX(' + (-py * 4).toFixed(2) + 'deg) rotateY(' + (px * 5).toFixed(2) + 'deg) translateY(-4px)';
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var card = e.target.closest ? e.target.closest('.game') : null;
      if (card) card.style.transform = '';
    }, { passive: true });
  }

  function initDeck() {
    var poster = document.querySelector('[data-parallax]');
    if (!poster || reduce) return;
    if (!window.matchMedia('(pointer:fine)').matches) return;
    var hero = poster.closest('.hero');
    if (!hero) return;
    var visible = true, raf = null, tx = 0, ty = 0;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(poster);
    }
    hero.addEventListener('pointermove', function (e) {
      if (!visible) return;
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 16;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 12;
      if (!raf) raf = requestAnimationFrame(function () {
        poster.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
        raf = null;
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      poster.style.transform = '';
    });
  }

  /* ---------------- renderers ---------------- */
  function subjectName(id) {
    var s = D.subject(id);
    return s ? s[lang()] : id;
  }

  function renderStats() {
    document.querySelectorAll('[data-render="stats"]').forEach(function (box) {
      box.innerHTML = D.stats.map(function (s, i) {
        return '<div class="hero__stat" data-reveal style="--d:' + (i * 80) + 'ms"><b data-count="' + s.value + '">0</b><span>' + t('stats.' + ['games', 'journeys', 'subjects', 'bands'][i]) + '</span></div>';
      }).join('');
    });
    initCounters();
  }

  function renderJourneys() {
    document.querySelectorAll('[data-render="journeys"]').forEach(function (box) {
      var limit = parseInt(box.getAttribute('data-limit') || '0', 10);
      var list = limit ? D.journeys.slice(0, limit) : D.journeys;
      box.innerHTML = list.map(function (j, i) {
        var s = D.subject(j.subject);
        return '<a class="journey" href="journeys.html#' + j.slug + '" data-reveal style="--d:' + (i * 60) + 'ms;' + tint(j.accent) + '">' +
          '<div class="journey__top"><span class="journey__ghost">' + I(s.icon) + '</span><span class="icon">' + I(s.icon) + '</span><span class="journey__age" dir="ltr">' + j.ages[0] + '–' + j.ages[1] + '</span></div>' +
          '<div class="journey__body"><h3>' + j[lang()].title + '</h3><p>' + j[lang()].summary + '</p>' +
          '<div class="journey__bar"><i style="--p:' + (35 + (i * 9) % 55) + '%"></i></div>' +
          '<div class="journey__meta"><span>' + I('gamepad') + j.games + ' ' + t('journeys.games') + '</span><span>' + I('clock') + j.minutes + ' ' + t('journeys.minutes') + '</span></div></div></a>';
      }).join('');
      box.classList.remove('grid');
    });
    observeReveals();
  }

  function gameCard(g, i) {
    return '<a class="game" href="play.html?g=' + g.slug + '" data-subject="' + g.subject + '" data-ages="' + g.ages.join(',') + '" data-reveal style="--d:' + (i * 45) + 'ms;' + tint(D.subject(g.subject).accent) + '">' +
      '<div class="game__art"><span class="game__subj">' + subjectName(g.subject) + '</span>' + I(g.icon) + '</div>' +
      '<h3>' + g[lang()].title + '</h3><p>' + g[lang()].desc + '</p>' +
      '<div class="game__foot"><span class="rate">' + I('star') + g.rating.toFixed(1) + '</span><span>' + fmt(g.plays) + ' ' + t('games.plays') + '</span></div>' +
      '<span class="game__play"><span>' + I('play') + t('games.play') + '</span></span></a>';
  }

  function renderGames() {
    document.querySelectorAll('[data-render="games"]').forEach(function (box) {
      var limit = parseInt(box.getAttribute('data-limit') || '0', 10);
      var onlyFeatured = box.getAttribute('data-featured') === 'true';
      var list = D.games.filter(function (g) { return !onlyFeatured || g.featured; });
      if (limit) list = list.slice(0, limit);
      box.innerHTML = list.map(gameCard).join('');
    });
    observeReveals();
  }

  function renderQuotes() {
    document.querySelectorAll('[data-render="quotes"]').forEach(function (box) {
      box.innerHTML = D.testimonials.map(function (q, i) {
        var c = q[lang()];
        var stars = '';
        for (var s = 0; s < 5; s++) stars += I('star');
        return '<figure class="quote" data-reveal style="--d:' + (i * 80) + 'ms"><div class="quote__stars">' + stars + '</div><blockquote><p>' + c.quote + '</p></blockquote>' +
          '<figcaption class="quote__who"><span class="avatar">' + c.name.trim().charAt(0) + '</span><span><b>' + c.name + '</b><span>' + c.role + '</span></span></figcaption></figure>';
      }).join('');
    });
    observeReveals();
  }

  function renderFaq() {
    document.querySelectorAll('[data-render="faq"]').forEach(function (box) {
      box.innerHTML = D.faqs.map(function (f) {
        var c = f[lang()];
        return '<details><summary>' + c.q + '</summary><p>' + c.a + '</p></details>';
      }).join('');
    });
  }


  /* ---------------- journeys page ---------------- */
  function firstGameFor(j) {
    for (var i = 0; i < D.games.length; i++) {
      var g = D.games[i];
      if (g.subject === j.subject && g.ages[0] === j.ages[0]) return g;
    }
    return D.games[0];
  }

  function renderJourneyList() {
    document.querySelectorAll('[data-render="journey-list"]').forEach(function (box) {
      box.innerHTML = D.journeys.map(function (j, i) {
        var s = D.subject(j.subject);
        var g = firstGameFor(j);
        return '<article class="jrow" id="' + j.slug + '" data-reveal style="--d:' + (i * 50) + 'ms;' + tint(j.accent) + '">' +
          '<div><div class="jrow__head"><span class="icon">' + I(s.icon) + '</span><div><h3>' + j[lang()].title + '</h3>' +
          '<div class="jrow__sub">' + subjectName(j.subject) + ' · ' + t('journeys.ages') + ' ' + j.ages[0] + '–' + j.ages[1] + '</div></div></div>' +
          '<p>' + j[lang()].summary + '</p>' +
          '<div class="jrow__meta"><span>' + I('gamepad') + j.games + ' ' + t('journeys.games') + '</span>' +
          '<span>' + I('clock') + j.minutes + ' ' + t('journeys.minutes') + '</span>' +
          '<span>' + I('chart') + j.stages.length + ' ' + t('jp.stages') + '</span></div>' +
          '<div class="btn-row" style="margin-top:18px"><a class="btn btn--primary btn--sm" href="play.html?g=' + g.slug + '">' + I('play') + t('games.play') + '</a>' +
          '<a class="btn btn--ghost btn--sm" href="games.html">' + t('jp.cta') + '</a></div></div>' +
          '<ol class="track">' + j.stages.map(function (st, k) {
            return '<li>' + st[lang()] + '<small>' + t('jp.stages') + ' ' + (k + 1) + '</small></li>';
          }).join('') + '</ol></article>';
      }).join('');
      box.classList.remove('journey-list');
    });
    observeReveals();
  }

  /* ---------------- games filters ---------------- */
  var GF = { subject: 'all', age: 'all', q: '' };

  function applyGameFilter() {
    var box = document.querySelector('[data-render="games"]');
    if (!box || box.getAttribute('data-filter') !== 'true') return;
    var cards = box.querySelectorAll('.game');
    var shown = 0;
    cards.forEach(function (c) {
      var okS = GF.subject === 'all' || c.getAttribute('data-subject') === GF.subject;
      var ages = (c.getAttribute('data-ages') || '').split(',').map(Number);
      var okA = GF.age === 'all' || ages[0] === Number(GF.age);
      var okQ = !GF.q || c.textContent.toLowerCase().indexOf(GF.q) > -1;
      c.hidden = !(okS && okA && okQ);
      if (!c.hidden) shown++;
    });
    var out = document.querySelector('[data-count-out]');
    if (out) out.textContent = shown;
    var empty = document.querySelector('[data-empty]');
    if (empty) empty.hidden = shown > 0;
  }

  function initGameFilters() {
    var chips = document.querySelectorAll('[data-subject-filter]');
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        GF.subject = b.getAttribute('data-subject-filter');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        applyGameFilter();
      });
    });
    var age = document.querySelector('[data-age-filter]');
    if (age) age.addEventListener('change', function () { GF.age = age.value; applyGameFilter(); });
    var search = document.querySelector('[data-search]');
    if (search) search.addEventListener('input', function () { GF.q = search.value.trim().toLowerCase(); applyGameFilter(); });
  }

  function render() {
    renderStats();
    renderJourneys();
    renderGames();
    renderQuotes();
    renderFaq();
    renderJourneyList();
    applyGameFilter();
    if (window.MIDAN_GAMES) window.MIDAN_GAMES.relabel();
    observeReveals();
  }

  window.MIDAN_UI = {
    t: t, lang: lang, fmt: fmt, sub: sub, tint: tint, render: render,
    applyLang: applyLang, observeReveals: observeReveals, subjectName: subjectName
  };

  document.addEventListener('DOMContentLoaded', function () {
    document.body.classList.remove('no-js');
    initLang();
    initHeader();
    initTilt();
    initDeck();
    initGameFilters();
    observeReveals();
    initCounters();
  });
})();
