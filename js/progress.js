/* حفظ التقدم محليًا على الجهاز فقط — بدون أي بيانات شخصية وبدون إنترنت */
(function () {
  'use strict';
  var KEY = 'pe-grade1-progress-v1';
  var memory = null;
  var storageOK = true;

  function empty() {
    return { v: 1, seenWelcome: false, lessons: {}, checks: {}, games: {}, quizzes: {} };
  }
  function testStorage() {
    try {
      var k = '__pe_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }
  storageOK = testStorage();

  function load() {
    if (memory) return memory;
    var data = null;
    if (storageOK) {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw) data = JSON.parse(raw);
      } catch (e) { data = null; }
    }
    var base = empty();
    if (data && typeof data === 'object') {
      ['lessons', 'checks', 'games', 'quizzes'].forEach(function (k) {
        if (data[k] && typeof data[k] === 'object') base[k] = data[k];
      });
      base.seenWelcome = !!data.seenWelcome;
    }
    memory = base;
    return memory;
  }
  function save() {
    if (!storageOK) return false;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(memory));
      return true;
    } catch (e) {
      storageOK = false;
      return false;
    }
  }

  var P = {
    available: function () { return storageOK; },
    data: function () { return load(); },
    seenWelcome: function () { return load().seenWelcome; },
    markWelcome: function () { load().seenWelcome = true; save(); },
    lessonDone: function (id) { return !!load().lessons[id]; },
    markLesson: function (id) { var d = load(); if (!d.lessons[id]) { d.lessons[id] = true; save(); } },
    checkDone: function (id) { return !!load().checks[id]; },
    markCheck: function (id) { var d = load(); if (!d.checks[id]) { d.checks[id] = true; save(); } },
    game: function (id) { return load().games[id] || null; },
    recordGame: function (id, score, max) {
      var d = load();
      var g = d.games[id] || { best: 0, max: max, plays: 0 };
      g.plays += 1; g.max = max; g.last = score;
      if (score > g.best) g.best = score;
      d.games[id] = g; save();
      return g;
    },
    quiz: function (id) { return load().quizzes[id] || null; },
    recordQuiz: function (id, score, max) {
      var d = load();
      var q = d.quizzes[id] || { best: 0, max: max, attempts: 0 };
      q.attempts += 1; q.max = max; q.last = score;
      if (score > q.best) q.best = score;
      d.quizzes[id] = q; save();
      return q;
    },
    reset: function () {
      memory = empty();
      memory.seenWelcome = true;
      if (storageOK) {
        try { window.localStorage.removeItem(KEY); } catch (e) { /* تجاهل */ }
      }
      save();
    }
  };
  window.PE_PROGRESS = P;
})();
