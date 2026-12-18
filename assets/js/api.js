/* ميدان — طبقة الاتصال بالخادم (مع بديل محلي عندما لا يكون الخادم موصولًا) */
(function () {
  'use strict';
  var cfg = window.MIDAN_CONFIG || {};
  var base = String(cfg.apiBase || '').replace(/\/+$/, '');
  var slug = cfg.apiSlug || 'midan';
  var root = base ? base + '/api/' + slug : '';
  var mode = root ? 'unknown' : 'local';
  var probed = null;

  function jfetch(path, opts, ms) {
    opts = opts || {};
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, ms || 4500);
    opts.signal = ctl.signal;
    if (opts.body && !opts.headers) opts.headers = { 'Content-Type': 'application/json' };
    return fetch(root + path, opts).then(function (r) {
      clearTimeout(timer);
      var ct = r.headers.get('content-type') || '';
      var body = ct.indexOf('json') > -1 ? r.json() : r.text();
      return body.then(function (data) {
        if (!r.ok) {
          var err = new Error('http_' + r.status);
          err.status = r.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    }, function (e) { clearTimeout(timer); throw e; });
  }

  function probe() {
    if (!root) return Promise.resolve('local');
    if (probed) return probed;
    probed = jfetch('/health', {}, 2500).then(function (d) {
      mode = d && (d.ok || d.status === 'ok') ? 'live' : 'local';
      return mode;
    }).catch(function () { mode = 'local'; return 'local'; });
    return probed;
  }

  function localKey(k) { return 'midan.' + k; }
  function readLocal(k, fallback) {
    try { var v = localStorage.getItem(localKey(k)); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeLocal(k, v) {
    try { localStorage.setItem(localKey(k), JSON.stringify(v)); } catch (e) {}
  }

  /* ---------- enquiries ---------- */
  function submitEnquiry(payload) {
    var saved = Object.assign({}, payload, { createdAt: new Date().toISOString(), id: 'local-' + Date.now() });
    return probe().then(function (m) {
      if (m !== 'live') {
        var list = readLocal('enquiries', []);
        list.push(saved);
        writeLocal('enquiries', list.slice(-20));
        return { mode: 'local' };
      }
      return jfetch('/enquiries', { method: 'POST', body: JSON.stringify(payload) }, 8000)
        .then(function (res) { return { mode: 'live', id: res.id || (res.enquiry && res.enquiry.id) || null }; })
        .catch(function (err) {
          if (err && err.status === 422) throw err;
          var list = readLocal('enquiries', []);
          list.push(saved);
          writeLocal('enquiries', list.slice(-20));
          return { mode: 'local' };
        });
    });
  }

  /* ---------- sessions ---------- */
  function submitSession(game, data) {
    var local = readLocal('sessions', []);
    local.push(Object.assign({ game: game, at: Date.now() }, data));
    writeLocal('sessions', local.slice(-60));
    return probe().then(function (m) {
      if (m !== 'live') return { mode: 'local' };
      return jfetch('/games/' + encodeURIComponent(game) + '/sessions', {
        method: 'POST', body: JSON.stringify(data)
      }, 6000).then(function (res) { return { mode: 'live', result: res }; })
        .catch(function () { return { mode: 'local' }; });
    });
  }

  function leaderboard(game, period) {
    return probe().then(function (m) {
      if (m !== 'live') return { mode: 'local', scores: readLocal('board.' + game, []) };
      return jfetch('/games/' + encodeURIComponent(game) + '/scores?limit=8' + (period ? '&period=' + period : ''), {}, 4000)
        .then(function (res) { return { mode: 'live', scores: (res.scores || []).slice(0, 8) }; })
        .catch(function () { return { mode: 'local', scores: readLocal('board.' + game, []) }; });
    });
  }

  function addLocalScore(game, score) {
    var b = readLocal('board.' + game, []);
    b.push({ score: score, at: Date.now() });
    b.sort(function (a, c) { return c.score - a.score; });
    writeLocal('board.' + game, b.slice(0, 8));
  }

  window.MIDAN_API = {
    probe: probe,
    mode: function () { return mode; },
    submitEnquiry: submitEnquiry,
    submitSession: submitSession,
    leaderboard: leaderboard,
    addLocalScore: addLocalScore
  };
})();
