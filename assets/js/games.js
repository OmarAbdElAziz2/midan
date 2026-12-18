/* ميدان — محرّك الألعاب: تحدي الأرقام، لعبة المطابقة، وعرض الصفحة الرئيسية */
(function () {
  'use strict';
  var I = window.MIDAN_ICON;

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function t(k) { return window.MIDAN_UI.t(k); }
  function fmt(n) { return window.MIDAN_UI.fmt(n); }
  function sub(s, m) { return window.MIDAN_UI.sub(s, m); }

  /* =======================================================================
     تحدي الأرقام
     ======================================================================= */
  var NUM = {
    level: 1, total: 10, index: 0, score: 0, streak: 0, best: 0,
    correct: 0, times: [], locked: false, current: null,
    ticker: null, deadline: 0, per: 20, answers: []
  };

  function makeNumberQuestion(level) {
    var a, b, c, q, ans;
    if (level === 1) {
      var pick = rnd(1, 10);
      if (pick <= 5) {
        a = rnd(2, 12); b = rnd(2, 8); q = a + ' + ' + b; ans = a + b;
      } else if (pick <= 8) {
        a = rnd(6, 20); b = rnd(1, a - 1); q = a + ' − ' + b; ans = a - b;
      } else {
        a = rnd(3, 12); b = rnd(1, 6); q = a + ' + ? = ' + (a + b); ans = b;
      }
    } else if (level === 2) {
      var pick2 = rnd(1, 10);
      if (pick2 <= 4) {
        a = rnd(2, 9); b = rnd(2, 9); q = a + ' × ' + b; ans = a * b;
      } else if (pick2 <= 6) {
        b = rnd(2, 9); ans = rnd(2, 9); a = b * ans; q = a + ' ÷ ' + b; ans = ans;
      } else if (pick2 <= 8) {
        a = rnd(23, 78); b = rnd(11, 19); q = a + ' + ' + b; ans = a + b;
      } else {
        a = rnd(45, 96); b = rnd(12, 44); q = a + ' − ' + b; ans = a - b;
      }
    } else {
      var pick3 = rnd(1, 10);
      if (pick3 <= 4) {
        a = rnd(2, 9); b = rnd(2, 9); c = rnd(2, 9); q = a + ' × ' + b + ' + ' + c; ans = a * b + c;
      } else if (pick3 <= 6) {
        a = rnd(2, 9); b = rnd(2, 9); c = rnd(2, 9); q = a + ' × ' + b + ' − ' + c; ans = a * b - c;
      } else if (pick3 <= 8) {
        b = rnd(3, 12); ans = rnd(3, 12); a = b * ans; q = a + ' ÷ ' + b; ans = ans;
      } else {
        a = rnd(6, 15); b = rnd(3, 9); q = '(' + a + ' + ' + b + ') × 2'; ans = (a + b) * 2;
      }
    }
    var opts = [ans];
    var deltas = [1, -1, 2, -2, 10, -10, 5, -5];
    shuffle(deltas);
    for (var i = 0; i < deltas.length && opts.length < 4; i++) {
      var cand = ans + deltas[i];
      if (cand >= 0 && opts.indexOf(cand) === -1) opts.push(cand);
    }
    var guard = 0;
    while (opts.length < 4 && guard++ < 40) {
      var r = ans + rnd(-12, 12);
      if (r >= 0 && opts.indexOf(r) === -1) opts.push(r);
    }
    return { q: q, answer: ans, options: shuffle(opts) };
  }

  function numStage() { return qs('[data-stage]'); }

  function numReady() {
    var stage = numStage();
    if (!stage) return;
    stage.innerHTML =
      '<div class="result">' +
        '<div class="play-title" style="justify-content:center"><span class="icon">' + I('numbers') + '</span><span><h2 style="font-size:1.4rem">' + t('pp.mode1') + '</h2><span>' + t('pp.level' + NUM.level) + '</span></span></div>' +
        '<p class="result__sub" style="margin-top:14px;max-width:44ch;margin-inline:auto">' + t('pp.readyDesc') + '</p>' +
        '<div class="result__stats"><div class="result__stat"><b>10</b><span>' + t('pp.question') + '</span></div>' +
          '<div class="result__stat"><b>20s</b><span>' + t('pp.time') + '</span></div>' +
          '<div class="result__stat"><b id="num-best">' + fmt(NUM.best) + '</b><span>' + t('pp.best') + '</span></div></div>' +
        '<div class="result__actions"><button class="btn btn--primary" data-num-start>' + I('play') + t('pp.start') + '</button>' +
        '<a class="btn btn--ghost" href="games.html">' + t('pp.toGames') + '</a></div>' +
        '<p class="note" style="margin-top:18px">' + t('pp.anon') + '</p>' +
      '</div>';
    qs('[data-num-start]', stage).addEventListener('click', numBegin);
  }

  function numBegin() {
    NUM.index = 0; NUM.score = 0; NUM.streak = 0; NUM.correct = 0; NUM.times = []; NUM.answers = [];
    NUM.locked = false;
    numNext();
  }

  function numNext() {
    var stage = numStage();
    if (!stage) return;
    if (NUM.index >= NUM.total) { numFinish(); return; }
    NUM.current = makeNumberQuestion(NUM.level);
    NUM.locked = false;
    var dots = '';
    for (var i = 0; i < NUM.total; i++) {
      dots += '<i class="' + (i < NUM.index ? (NUM.answers[i] ? 'done' : 'miss') : (i === NUM.index ? 'now' : '')) + '"></i>';
    }
    stage.innerHTML =
      '<div class="hud">' +
        '<span class="hud__item">' + I('target') + '<span>' + t('pp.question') + ' <bdi dir="ltr">' + (NUM.index + 1) + ' / ' + NUM.total + '</bdi></span></span>' +
        '<span class="hud__item">' + I('star') + '<span>' + t('pp.score') + ' <b data-score>' + NUM.score + '</b></span></span>' +
        '<span class="hud__item">' + I('flame') + '<span>' + t('pp.streak') + ' <b data-streak>' + NUM.streak + '</b></span></span>' +
        '<span class="hud__item hud__timer" data-timer><span class="bar"><i style="width:100%"></i></span></span>' +
      '</div>' +
      '<div class="progress">' + dots + '</div>' +
      '<div class="qbox"><span class="qbox__label">' + t('pp.mode1') + '</span><div class="qbox__q">' + NUM.current.q + '</div></div>' +
      '<div class="answers">' + NUM.current.options.map(function (o) {
        return '<button class="answer" data-answer="' + o + '">' + o + '</button>';
      }).join('') + '</div>' +
      '<p class="feedback" data-feedback></p>';

    qsa('[data-answer]', stage).forEach(function (b) {
      b.addEventListener('click', function () { numAnswer(parseInt(b.getAttribute('data-answer'), 10), b); });
    });
    NUM.deadline = Date.now() + NUM.per * 1000;
    NUM.startAt = Date.now();
    clearInterval(NUM.ticker);
    NUM.ticker = setInterval(numTick, 100);
    numTick();
  }

  function numTick() {
    var left = Math.max(0, NUM.deadline - Date.now());
    var bar = qs('[data-timer] .bar i');
    var wrap = qs('[data-timer]');
    if (!bar) { clearInterval(NUM.ticker); return; }
    bar.style.width = (left / (NUM.per * 1000) * 100) + '%';
    if (wrap) wrap.classList.toggle('is-low', left < 6000);
    if (left <= 0 && !NUM.locked) {
      NUM.locked = true;
      clearInterval(NUM.ticker);
      numResolve(null, null);
    }
  }

  function numAnswer(value, btn) {
    if (NUM.locked) return;
    NUM.locked = true;
    clearInterval(NUM.ticker);
    numResolve(value, btn);
  }

  function numResolve(value, btn) {
    var stage = numStage();
    var ok = value === NUM.current.answer;
    var fb = qs('[data-feedback]', stage);
    var spent = Math.min(NUM.per, Math.max(0.6, (Date.now() - NUM.startAt) / 1000));
    NUM.answers[NUM.index] = ok;
    if (ok) {
      NUM.correct++;
      NUM.streak++;
      NUM.times.push(spent);
      var timeBonus = Math.max(0, Math.round(5 * (NUM.deadline - Date.now()) / (NUM.per * 1000)));
      var streakBonus = NUM.streak >= 3 ? Math.min(NUM.streak, 6) * 2 : 0;
      NUM.score += 10 + timeBonus + streakBonus;
      if (btn) {
        btn.classList.add('is-right');
        var pop = document.createElement('span');
        pop.className = 'points-pop';
        pop.textContent = '+' + (10 + timeBonus + streakBonus);
        btn.appendChild(pop);
      }
      fb.textContent = t('pp.correct');
      fb.className = 'feedback ok';
    } else {
      NUM.streak = 0;
      if (btn) btn.classList.add('is-wrong');
      qsa('[data-answer]', stage).forEach(function (b) {
        if (parseInt(b.getAttribute('data-answer'), 10) === NUM.current.answer) b.classList.add('is-right');
        else b.classList.add('is-dim');
        b.disabled = true;
      });
      fb.textContent = value === null ? t('pp.timeup') + ' — ' + sub(t('pp.wrong'), { n: NUM.current.answer }) : sub(t('pp.wrong'), { n: NUM.current.answer });
      fb.className = 'feedback no';
    }
    qsa('[data-answer]', stage).forEach(function (b) { b.disabled = true; });
    var s = qs('[data-score]', stage), st = qs('[data-streak]', stage);
    if (s) s.textContent = NUM.score;
    if (st) st.textContent = NUM.streak;
    NUM.index++;
    setTimeout(function () {
      if (NUM.index >= NUM.total) numFinish();
      else numNext();
    }, ok ? 750 : 1500);
  }

  function numFinish() {
    clearInterval(NUM.ticker);
    var stage = numStage();
    if (!stage) return;
    var acc = Math.round((NUM.correct / NUM.total) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 50 ? 1 : 0;
    var avg = NUM.times.length ? (NUM.times.reduce(function (a, b) { return a + b; }, 0) / NUM.times.length).toFixed(1) : '—';
    var prevBest = NUM.best;
    var isBest = NUM.score > prevBest;
    if (isBest) {
      NUM.best = NUM.score;
      try { localStorage.setItem('midan.num.best', String(NUM.score)); } catch (e) {}
    }
    var starHtml = '';
    for (var i = 0; i < 3; i++) starHtml += '<svg class="' + (i < stars ? 'on' : '') + '" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M12 3.4l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.7l6.1-.7L12 3.4Z"/></svg>';
    stage.innerHTML =
      '<div class="result">' +
        '<div class="result__stars">' + starHtml + '</div>' +
        '<h2>' + t('pp.done') + '</h2>' +
        '<p class="result__sub">' + (stars === 3 ? 'ممتاز' : stars === 2 ? 'جيد جدًا' : stars === 1 ? 'بداية طيبة' : 'تحتاج محاولة أخرى') + '</p>' +
        '<div class="result__stats">' +
          '<div class="result__stat"><b>' + fmt(NUM.score) + '</b><span>' + t('pp.score') + '</span></div>' +
          '<div class="result__stat"><b>' + acc + '%</b><span>' + t('pp.accuracy') + '</span></div>' +
          '<div class="result__stat"><b>' + avg + 's</b><span>' + t('pp.avg') + '</span></div>' +
          '<div class="result__stat"><b>' + NUM.correct + '/' + NUM.total + '</b><span>' + t('pp.correct') + '</span></div>' +
        '</div>' +
        '<div class="result__actions">' +
          '<button class="btn btn--primary" data-num-again>' + I('play') + t('pp.again') + '</button>' +
          '<button class="btn btn--ghost" data-num-level>' + t('pp.changeLevel') + '</button>' +
          '<a class="btn btn--ghost" href="games.html">' + t('pp.toGames') + '</a>' +
        '</div>' +
        (isBest ? '<p class="best">' + I('trophy') + t('pp.newBest') + '</p>' : '<p class="best">' + I('trophy') + t('pp.best') + ': ' + fmt(NUM.best) + '</p>') +
        '<div class="board" data-board><h3>' + I('trophy') + t('pp.board') + '</h3><p class="board__note">' + t('pp.boardNote') + '</p></div>' +
      '</div>';
    qs('[data-num-again]', stage).addEventListener('click', numBegin);
    qs('[data-num-level]', stage).addEventListener('click', function () { setMode('numbers', true); });
    if (window.MIDAN_API) {
      window.MIDAN_API.submitSession('numbers-challenge', {
        mode: 'numbers', score: NUM.score, correct: NUM.correct, total: NUM.total,
        durationMs: Math.round(NUM.times.reduce(function (a, b) { return a + b; }, 0) * 1000),
        level: NUM.level, locale: document.documentElement.lang
      }).then(function (res) {
        if (res.mode === 'local' && window.MIDAN_API.addLocalScore) window.MIDAN_API.addLocalScore('numbers-challenge', NUM.score);
        loadBoard();
      });
    }
  }

  function loadBoard() {
    var box = qs('[data-board]');
    if (!box || !window.MIDAN_API) return;
    window.MIDAN_API.leaderboard('numbers-challenge').then(function (res) {
      var scores = res.scores || [];
      if (!scores.length) {
        box.innerHTML = '<h3>' + I('trophy') + t('pp.board') + '</h3><p class="board__note">' + t('pp.boardEmpty') + '</p>';
        return;
      }
      box.innerHTML = '<h3>' + I('trophy') + t('pp.board') + '</h3><ol>' + scores.map(function (s, i) {
        return '<li><span class="rank">' + (i + 1) + '</span><span>' + (s.name || (document.documentElement.lang === 'en' ? 'Guest' : 'زائر')) + '</span><span class="pts">' + fmt(s.score) + '</span></li>';
      }).join('') + '</ol><p class="board__note">' + t('pp.boardNote') + '</p>';
    });
  }

  /* =======================================================================
     لعبة المطابقة
     ======================================================================= */
  var MEM = { level: 1, first: null, locked: false, moves: 0, found: 0, startAt: 0, ticker: null, total: 6 };

  function memPairs(level) {
    var out = [], used = {}, guard = 0;
    while (out.length < MEM.total && guard++ < 200) {
      var a, b, q, ans;
      if (level === 1) {
        a = rnd(2, 9); b = rnd(1, 9); q = a + ' + ' + b; ans = a + b;
      } else if (level === 2) {
        a = rnd(2, 9); b = rnd(2, 9); q = a + ' × ' + b; ans = a * b;
      } else {
        if (Math.random() < 0.5) { a = rnd(3, 12); b = rnd(2, 9); q = a + ' × ' + b; ans = a * b; }
        else { b = rnd(2, 9); ans = rnd(2, 9); q = (b * ans) + ' ÷ ' + b; }
      }
      var key = q + '=' + ans;
      if (used[key]) continue;
      used[key] = 1;
      out.push({ q: q, a: String(ans), id: out.length });
    }
    return out;
  }

  function memReady() {
    var stage = numStage();
    if (!stage) return;
    stage.innerHTML =
      '<div class="result">' +
        '<div class="play-title" style="justify-content:center"><span class="icon">' + I('memory') + '</span><span><h2 style="font-size:1.4rem">' + t('pp.mode2') + '</h2><span>' + t('pp.level' + MEM.level) + '</span></span></div>' +
        '<p class="result__sub" style="margin-top:14px;max-width:44ch;margin-inline:auto">' + t('pp.readyMem') + '</p>' +
        '<div class="result__stats"><div class="result__stat"><b>12</b><span>' + t('pp.pairs') + '</span></div>' +
          '<div class="result__stat"><b>6</b><span>' + t('pp.pairs') + '</span></div></div>' +
        '<div class="result__actions"><button class="btn btn--primary" data-mem-start>' + I('play') + t('pp.start') + '</button>' +
        '<a class="btn btn--ghost" href="games.html">' + t('pp.toGames') + '</a></div>' +
        '<p class="note" style="margin-top:18px">' + t('pp.memoryHint') + '</p>' +
      '</div>';
    qs('[data-mem-start]', stage).addEventListener('click', memBegin);
  }

  function memBegin() {
    MEM.first = null; MEM.locked = false; MEM.moves = 0; MEM.found = 0; MEM.startAt = Date.now();
    var pairs = memPairs(MEM.level);
    var cards = [];
    pairs.forEach(function (p) {
      cards.push({ id: p.id, face: p.q, kind: 'q' });
      cards.push({ id: p.id, face: p.a, kind: 'a' });
    });
    shuffle(cards);
    var stage = numStage();
    stage.innerHTML =
      '<div class="hud">' +
        '<span class="hud__item">' + I('memory') + '<span>' + t('pp.pairs') + ' <b data-found>0</b>/6</span></span>' +
        '<span class="hud__item">' + I('target') + '<span>' + t('pp.moves') + ' <b data-moves>0</b></span></span>' +
        '<span class="hud__item">' + I('clock') + '<span>' + t('pp.time') + ' <b data-clock>0:00</b></span></span>' +
      '</div>' +
      '<div class="memory">' + cards.map(function (c, i) {
        return '<button class="mcard" data-card="' + i + '" data-pair="' + c.id + '" aria-pressed="false" aria-label="' + t('pp.memoryHint') + '">' +
          '<span class="mcard__inner"><span class="mcard__face mcard__back">?</span><span class="mcard__face mcard__front">' + c.face + '</span></span></button>';
      }).join('') + '</div>' +
      '<p class="feedback" data-feedback></p>';
    qsa('[data-card]', stage).forEach(function (b) {
      b.addEventListener('click', function () { memFlip(b); });
    });
    clearInterval(MEM.ticker);
    MEM.ticker = setInterval(function () {
      var el = qs('[data-clock]');
      if (!el) return;
      var s = Math.floor((Date.now() - MEM.startAt) / 1000);
      el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 500);
  }

  function memFlip(btn) {
    if (MEM.locked || btn.getAttribute('aria-pressed') === 'true' || btn.classList.contains('is-matched')) return;
    btn.setAttribute('aria-pressed', 'true');
    if (!MEM.first) { MEM.first = btn; return; }
    MEM.moves++;
    var m = qs('[data-moves]'); if (m) m.textContent = MEM.moves;
    var a = MEM.first, b = btn;
    if (a.getAttribute('data-pair') === b.getAttribute('data-pair')) {
      MEM.found++;
      a.classList.add('is-matched'); b.classList.add('is-matched');
      a.disabled = true; b.disabled = true;
      var f = qs('[data-found]'); if (f) f.textContent = MEM.found;
      MEM.first = null;
      if (MEM.found === MEM.total) setTimeout(memFinish, 500);
      return;
    }
    MEM.locked = true;
    var fb = qs('[data-feedback]');
    if (fb) { fb.textContent = '✕'; fb.className = 'feedback no'; }
    setTimeout(function () {
      a.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-pressed', 'false');
      MEM.first = null; MEM.locked = false;
      if (fb) { fb.textContent = ''; fb.className = 'feedback'; }
    }, 760);
  }

  function memFinish() {
    clearInterval(MEM.ticker);
    var secs = Math.round((Date.now() - MEM.startAt) / 1000);
    var time = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
    var stars = MEM.moves <= 8 ? 3 : MEM.moves <= 12 ? 2 : MEM.moves <= 16 ? 1 : 0;
    var starHtml = '';
    for (var i = 0; i < 3; i++) starHtml += '<svg class="' + (i < stars ? 'on' : '') + '" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M12 3.4l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.7l6.1-.7L12 3.4Z"/></svg>';
    var stage = numStage();
    stage.innerHTML =
      '<div class="result">' +
        '<div class="result__stars">' + starHtml + '</div>' +
        '<h2>' + t('pp.memDone') + '</h2>' +
        '<p class="result__sub">' + sub(t('pp.memSub'), { moves: MEM.moves, time: time }) + '</p>' +
        '<div class="result__stats">' +
          '<div class="result__stat"><b>' + MEM.moves + '</b><span>' + t('pp.moves') + '</span></div>' +
          '<div class="result__stat"><b>' + time + '</b><span>' + t('pp.time') + '</span></div>' +
          '<div class="result__stat"><b>6/6</b><span>' + t('pp.pairs') + '</span></div>' +
        '</div>' +
        '<div class="result__actions">' +
          '<button class="btn btn--primary" data-mem-again>' + I('play') + t('pp.again') + '</button>' +
          '<button class="btn btn--ghost" data-mem-level>' + t('pp.changeLevel') + '</button>' +
          '<a class="btn btn--ghost" href="games.html">' + t('pp.toGames') + '</a>' +
        '</div>' +
      '</div>';
    qs('[data-mem-again]', stage).addEventListener('click', memBegin);
    qs('[data-mem-level]', stage).addEventListener('click', function () { setMode('memory', true); });
    if (window.MIDAN_API) {
      window.MIDAN_API.submitSession('memory-match', {
        mode: 'memory', score: Math.max(0, 1000 - MEM.moves * 40 - secs * 2), correct: 6, total: 6,
        moves: MEM.moves, durationMs: secs * 1000, level: MEM.level, locale: document.documentElement.lang
      });
    }
  }

  /* =======================================================================
     حالة الصفحة
     ======================================================================= */
  var MODE = 'numbers';
  var SCREEN = 'ready';

  function setMode(mode, reset) {
    MODE = mode === 'memory' ? 'memory' : 'numbers';
    SCREEN = 'ready';
    qsa('[data-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-mode') === MODE ? 'true' : 'false');
    });
    var lv = qs('[data-levels]');
    if (lv) lv.hidden = false;
    if (MODE === 'numbers') numReady(); else memReady();
    if (reset) {
      var stage = numStage();
      if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function relabel() {
    if (SCREEN !== 'ready') return;
    if (MODE === 'numbers') numReady(); else memReady();
  }

  function initPlay() {
    var stage = numStage();
    if (!stage) return;
    try { NUM.best = parseInt(localStorage.getItem('midan.num.best') || '0', 10) || 0; } catch (e) {}
    qsa('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
    });
    qsa('[data-level]').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = parseInt(b.getAttribute('data-level'), 10);
        NUM.level = l; MEM.level = l;
        qsa('[data-level]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        SCREEN = 'ready';
        if (MODE === 'numbers') numReady(); else memReady();
      });
    });
    var g = new URLSearchParams(location.search).get('g');
    if (g === 'memory-match' || g === 'memory') setMode('memory');
    else setMode('numbers');
  }

  /* =======================================================================
     عرض الصفحة الرئيسية
     ======================================================================= */
  function initHeroDemo() {
    var box = qs('[data-demo]');
    if (!box) return;
    var opts = [12, 13, 14, 15];
    var q = qs('[data-demo-q]', box);
    if (q) q.textContent = '7 + 6';
    var wrap = qs('[data-demo-opts]', box);
    if (!wrap) return;
    wrap.innerHTML = opts.map(function (o) {
      return '<button class="demo__opt" data-o="' + o + '">' + o + '</button>';
    }).join('');
    qsa('[data-o]', wrap).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = parseInt(b.getAttribute('data-o'), 10);
        qsa('[data-o]', wrap).forEach(function (x) {
          x.disabled = true;
          if (parseInt(x.getAttribute('data-o'), 10) === 13) x.classList.add('is-right');
        });
        if (v !== 13) b.classList.add('is-wrong');
        var fb = qs('[data-demo-fb]', box);
        if (fb) {
          fb.textContent = v === 13 ? t('pp.correct') : sub(t('pp.wrong'), { n: 13 });
          fb.className = 'feedback ' + (v === 13 ? 'ok' : 'no');
        }
        var cta = qs('[data-demo-cta]', box);
        if (cta) cta.classList.add('is-ready');
      });
    });
  }

  ready(function () {
    initHeroDemo();
    initPlay();
  });

  window.MIDAN_GAMES = { relabel: relabel, setMode: setMode };
})();
