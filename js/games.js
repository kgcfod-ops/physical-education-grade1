/* الألعاب الرئيسية الثلاث عشرة — كل لعبة بآلية مختلفة، بلا مؤقت ضاغط، وباللمس أو النقر فقط */
(function () {
  'use strict';
  var U = window.PE_UI, el = U.el, ICONS = U.ICONS;
  var IMG = function (n) { return 'assets/images/' + n + '.svg'; };
  var reduced = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* ---------- هيكل مشترك: لوحة الجولة والنقاط ومساحة اللعب ---------- */
  function Shell(container, total, unitLabel) {
    var s = { score: 0, total: total, round: 0 };
    var hud = el('div', { class: 'hud', role: 'status', 'aria-live': 'polite' });
    var rEl = el('span', { class: 'rd' }), sEl = el('span', { class: 'sc' });
    hud.appendChild(rEl); hud.appendChild(sEl);
    var stage = el('div', { class: 'stage', 'data-stage': '1' });
    container.appendChild(hud); container.appendChild(stage);
    s.stage = stage;
    s.setRound = function (i, n, label) {
      s.round = i;
      rEl.textContent = (label || 'الجولة') + ' ' + i + ' من ' + n;
      hud.setAttribute('data-round', i);
    };
    s.add = function (k) { s.score += (k === undefined ? 1 : k); s.refresh(); };
    s.refresh = function () { sEl.textContent = 'النقاط: ' + s.score + ' من ' + s.total; hud.setAttribute('data-score', s.score); };
    s.clear = function () { stage.innerHTML = ''; return stage; };
    s.next = function (label, fn, holder) {
      var used = false;
      var b = el('button', { class: 'btn green', type: 'button', 'data-act': 'next' });
      b.innerHTML = '<span>' + label + '</span>' + ICONS.next;
      b.addEventListener('click', function () { if (used) return; used = true; b.disabled = true; fn(); });
      (holder || stage).appendChild(el('div', { class: 'actions' }, [b]));
      b.focus({ preventScroll: true });
      return b;
    };
    s.refresh();
    return s;
  }

  /* سؤال خطوة واحدة: تُعاد المحاولة حتى الإجابة الصحيحة، وتُحسب النقطة للمحاولة الأولى فقط */
  function ask(holder, prompt, options, onDone, opts) {
    opts = opts || {};
    var box = el('div', { class: 'askbox', 'data-ask': '1' });
    if (prompt) box.appendChild(el('h3', { text: prompt }));
    var wrap = el('div', { class: 'opts' + (opts.cls ? ' ' + opts.cls : '') });
    var fb = el('div', { 'aria-live': 'polite' });
    var first = true, finished = false;
    var order = opts.keepOrder ? options.map(function (_, i) { return i; }) : U.shuffle(options.map(function (_, i) { return i; }));
    order.forEach(function (i) {
      var o = options[i];
      var b = el('button', { class: 'opt', type: 'button', 'data-correct': o.correct ? '1' : '0' });
      if (o.img) b.appendChild(U.img(o.img, o.alt || o.label));
      b.appendChild(el('span', { text: o.label }));
      b.addEventListener('click', function () {
        if (finished || b.disabled) return;
        fb.innerHTML = '';
        if (o.correct) {
          finished = true;
          b.classList.add('right'); b.appendChild(U.markEl(true));
          Array.prototype.forEach.call(wrap.children, function (x) { x.disabled = true; });
          fb.appendChild(U.feedback(true, first ? U.pick(U.PRAISE) : 'أحسنتِ، وصلتِ إلى الإجابة الصحيحة.', o.why || opts.why));
          onDone(first);
        } else {
          first = false;
          b.classList.add('wrong'); b.disabled = true; b.appendChild(U.markEl(false));
          fb.appendChild(U.feedback(false, 'ليست هذه، جربي مرة أخرى.', o.hint || opts.hint));
        }
      });
      wrap.appendChild(b);
    });
    box.appendChild(wrap); box.appendChild(fb);
    holder.appendChild(box);
    return box;
  }

  var E = {};

  /* 1) مطابقة أدوات الإسعاف بعملها */
  E.pairs = function (c, g, finish) {
    var total = g.rounds.reduce(function (a, r) { return a + r.length; }, 0);
    var S = Shell(c, total);
    var ri = 0;
    function round() {
      var st = S.clear(); var items = g.rounds[ri];
      S.setRound(ri + 1, g.rounds.length);
      st.appendChild(el('h3', { text: 'اختاري أداة، ثم اختاري عملها' }));
      var cols = el('div', { class: 'match-cols' });
      var lc = el('div', { class: 'col' }), rc = el('div', { class: 'col' });
      cols.appendChild(lc); cols.appendChild(rc); st.appendChild(cols);
      var fb = el('div', { 'aria-live': 'polite' }); st.appendChild(fb);
      var active = null, matched = 0, missed = {};
      var tools = [];
      U.shuffle(items.map(function (_, i) { return i; })).forEach(function (i) {
        var b = el('button', { class: 'opt', type: 'button', 'data-tool': String(i), 'aria-pressed': 'false' }, [U.img(IMG(items[i][2]), items[i][0]), el('span', { text: items[i][0] })]);
        b.addEventListener('click', function () {
          if (b.disabled) return;
          active = i;
          tools.forEach(function (t) { var on = +t.getAttribute('data-tool') === i; t.classList.toggle('sel', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        });
        tools.push(b); lc.appendChild(b);
      });
      U.shuffle(items.map(function (_, i) { return i; })).forEach(function (i) {
        var b = el('button', { class: 'opt', type: 'button', 'data-use': String(i) }, [el('span', { text: items[i][1] })]);
        b.addEventListener('click', function () {
          if (b.disabled) return;
          fb.innerHTML = '';
          if (active === null) { fb.appendChild(U.feedback(false, 'اختاري أداة أولًا من العمود الأول.')); return; }
          if (active === i) {
            var tb = tools.filter(function (t) { return +t.getAttribute('data-tool') === i; })[0];
            tb.disabled = true; b.disabled = true; tb.classList.remove('sel');
            tb.classList.add('right'); b.classList.add('right'); tb.appendChild(U.markEl(true)); b.appendChild(U.markEl(true));
            if (!missed[i]) S.add();
            matched++; active = null;
            fb.appendChild(U.feedback(true, U.pick(U.PRAISE), items[i][0] + ': ' + items[i][1] + '.'));
            if (matched === items.length) {
              ri++;
              S.next(ri < g.rounds.length ? 'الجولة التالية' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, total); }, fb);
            }
          } else {
            missed[active] = true;
            fb.appendChild(U.feedback(false, 'ليس هذا عمل ' + items[active][0] + '، جربي مرة أخرى.'));
          }
        });
        rc.appendChild(b);
      });
    }
    round();
  };

  /* 2) الضغط على أجزاء الجسم */
  E.body = function (c, g, finish) {
    var S = Shell(c, g.rounds.length);
    var zones = { head: [36, 15, 28, 22], trunk: [39, 38, 22, 22], armR: [61, 30, 30, 16], armL: [9, 30, 30, 16], legs: [34, 61, 32, 34] };
    var names = { head: 'الرأس', trunk: 'الجذع', arms: 'الطرفان العلويان (اليدان)', legs: 'الطرفان السفليان (الرجلان)' };
    var ri = 0;
    function round() {
      var st = S.clear(); var r = g.rounds[ri]; var first = true, done = false;
      S.setRound(ri + 1, g.rounds.length);
      st.appendChild(el('h3', { text: 'اضغطي على: ' + r[1] }));
      var map = el('div', { class: 'body-map' }, [U.img(IMG('fig-arms-side'), 'طالبة تمد ذراعيها جانبًا')]);
      var fb = el('div', { 'aria-live': 'polite' });
      Object.keys(zones).forEach(function (z) {
        var part = z === 'armR' || z === 'armL' ? 'arms' : z;
        var p = zones[z];
        var h = el('button', { class: 'hot', type: 'button', 'data-part': part, 'aria-label': names[part], style: 'left:' + p[0] + '%;top:' + p[1] + '%;width:' + p[2] + '%;height:' + p[3] + '%' });
        h.addEventListener('click', function () {
          if (done) return;
          fb.innerHTML = '';
          if (part === r[0]) {
            done = true;
            map.querySelectorAll('.hot[data-part="' + part + '"]').forEach(function (x) { x.classList.add('right'); });
            if (first) S.add();
            fb.appendChild(U.feedback(true, U.pick(U.PRAISE), 'هذا هو ' + names[part] + '.'));
            ri++;
            S.next(ri < g.rounds.length ? 'التالي' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, S.total); }, fb);
          } else {
            first = false;
            fb.appendChild(U.feedback(false, 'هذا ' + names[part] + '، ابحثي عن ' + r[1] + '.'));
          }
        });
        map.appendChild(h);
      });
      st.appendChild(map); st.appendChild(fb);
    }
    round();
  };

  /* 3) الاتجاهات على شبكة ثم تمييز المسارات */
  E.paths = function (c, g, finish) {
    var total = g.grids.length + g.paths.length;
    var S = Shell(c, total);
    var gi = 0, pi = 0;
    var DIRS = { up: [0, -1, 'فوق'], down: [0, 1, 'تحت'], right: [1, 0, 'يمين'], left: [-1, 0, 'يسار'] };
    function grid() {
      var st = S.clear(); var G = g.grids[gi];
      S.setRound(gi + 1, total);
      var pos = G.start.slice(), moves = 0, done = false;
      var need = Math.abs(G.goal[0] - G.start[0]) + Math.abs(G.goal[1] - G.start[1]);
      st.appendChild(el('h3', { text: 'أوصلي الطالبة إلى النجمة بأقل عدد من الخطوات' }));
      var board = el('div', { class: 'gridboard', dir: 'ltr', 'aria-hidden': 'true' });
      st.appendChild(board);
      var info = el('p', { class: 'center', 'aria-live': 'polite' });
      st.appendChild(info);
      var visited = {};
      function draw() {
        board.innerHTML = '';
        for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) {
          var cell = el('div', { 'data-x': x, 'data-y': y });
          if (visited[x + ',' + y]) cell.classList.add('trail');
          if (x === pos[0] && y === pos[1]) cell.appendChild(U.img(IMG('fig-wave'), 'الطالبة'));
          else if (x === G.goal[0] && y === G.goal[1]) cell.appendChild(U.img(IMG('star'), 'النجمة'));
          board.appendChild(cell);
        }
        info.textContent = 'عدد الخطوات: ' + moves;
        board.setAttribute('data-pos', pos.join(','));
      }
      var pad = el('div', { class: 'arrows', role: 'group', 'aria-label': 'أزرار الاتجاهات' });
      var fb = el('div', { 'aria-live': 'polite' });
      Object.keys(DIRS).forEach(function (k) {
        var b = el('button', { class: 'btn yellow ' + k, type: 'button', 'data-dir': k, text: DIRS[k][2] });
        b.addEventListener('click', function () {
          if (done) return;
          var nx = pos[0] + DIRS[k][0], ny = pos[1] + DIRS[k][1];
          fb.innerHTML = '';
          if (nx < 0 || ny < 0 || nx > 4 || ny > 4) { fb.appendChild(U.feedback(false, 'لا يمكن التحرك ' + DIRS[k][2] + ' أكثر من ذلك.')); return; }
          visited[pos.join(',')] = true;
          pos = [nx, ny]; moves++;
          draw();
          if (nx === G.goal[0] && ny === G.goal[1]) {
            done = true;
            var best = moves === need;
            if (best) S.add();
            fb.appendChild(U.feedback(best, best ? 'وصلتِ بأقصر طريق! أحسنتِ.' : 'وصلتِ إلى النجمة! يمكن الوصول بخطوات أقل (' + need + ').'));
            gi++;
            S.next('التالي', function () { gi < g.grids.length ? grid() : path(); }, fb);
          }
        });
        pad.appendChild(b);
      });
      st.appendChild(pad); st.appendChild(fb);
      draw();
    }
    function path() {
      var st = S.clear(); var P = g.paths[pi];
      S.setRound(g.grids.length + pi + 1, total);
      st.appendChild(el('div', { class: 'center' }, [U.img(IMG(P[0]), 'خط مرسوم على الأرض', 'qimg')]));
      ask(st, 'ما نوع هذا المسار؟', g.pathNames.map(function (n, i) { return { label: n, correct: i === P[1] }; }), function (first) {
        if (first) S.add();
        pi++;
        S.next(pi < g.paths.length ? 'التالي' : 'النتيجة', function () { pi < g.paths.length ? path() : finish(S.score, total); });
      }, { keepOrder: true });
    }
    grid();
  };

  /* 4) ترتيب خطوات الحركة بالضغط المتتابع مع تحقق فوري */
  E.sequence = function (c, g, finish) {
    var S = Shell(c, g.rounds.length);
    var ri = 0;
    function round() {
      var st = S.clear(); var R = g.rounds[ri]; var nextI = 0, first = true;
      S.setRound(ri + 1, g.rounds.length);
      st.appendChild(el('h3', { text: R.title + ': ما الخطوة رقم 1؟' }));
      var h = st.lastChild;
      st.appendChild(el('div', { class: 'center' }, [U.img(IMG(R.img), R.title, 'qimg')]));
      var slots = el('ol', { class: 'slots' });
      R.items.forEach(function (_, i) { slots.appendChild(el('li', { class: 'slot' }, [el('span', { class: 'tag', text: String(i + 1) }), el('span', { class: 'st', text: '…' })])); });
      st.appendChild(slots);
      var pool = el('div', { class: 'opts' });
      var fb = el('div', { 'aria-live': 'polite' });
      U.shuffleIdx(R.items.length).forEach(function (i) {
        var b = el('button', { class: 'opt', type: 'button', 'data-i': String(i) }, [el('span', { text: R.items[i] })]);
        b.addEventListener('click', function () {
          if (b.disabled || nextI >= R.items.length) return;
          fb.innerHTML = '';
          if (i === nextI) {
            b.disabled = true; b.classList.add('right');
            var s = slots.children[nextI]; s.classList.add('right'); s.querySelector('.st').textContent = R.items[i];
            nextI++;
            if (nextI === R.items.length) {
              if (first) S.add();
              h.textContent = R.title + ': اكتمل الترتيب';
              fb.appendChild(U.feedback(true, first ? 'ترتيب صحيح من أول مرة! أحسنتِ.' : 'أحسنتِ، اكتمل الترتيب.'));
              ri++;
              S.next(ri < g.rounds.length ? 'الحركة التالية' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, S.total); }, fb);
            } else {
              h.textContent = R.title + ': ما الخطوة رقم ' + (nextI + 1) + '؟';
            }
          } else {
            first = false;
            fb.appendChild(U.feedback(false, 'ليست هذه الخطوة رقم ' + (nextI + 1) + '، فكري مرة أخرى.'));
          }
        });
        pool.appendChild(b);
      });
      st.appendChild(pool); st.appendChild(fb);
    }
    round();
  };

  /* 5) فرز السلوك: آمن / غير آمن */
  E.sort = function (c, g, finish) {
    var S = Shell(c, g.cards.length);
    var order = U.shuffle(g.cards.map(function (_, i) { return i; }));
    var k = 0;
    function round() {
      var st = S.clear(); var card = g.cards[order[k]]; var done = false;
      S.setRound(k + 1, g.cards.length, 'البطاقة');
      st.appendChild(el('div', { class: 'card center', 'data-card': '1' }, [el('h3', { text: card[0] })]));
      var row = el('div', { class: 'lanes' });
      var fb = el('div', { 'aria-live': 'polite' });
      g.bins.forEach(function (bn, bi) {
        var b = el('button', { class: 'lane', type: 'button', 'data-bin': String(bi), 'data-correct': bi === card[1] ? '1' : '0' });
        b.innerHTML = (bi === 0 ? ICONS.check : ICONS.cross).replace('<svg', '<svg width="54" height="54"');
        b.appendChild(el('span', { text: bn }));
        b.addEventListener('click', function () {
          if (done) return; done = true;
          var ok = bi === card[1];
          b.classList.add(ok ? 'right' : 'wrong');
          if (ok) S.add();
          fb.appendChild(U.feedback(ok, ok ? U.pick(U.PRAISE) : 'لا بأس، لنتعلم معًا.', 'هذا سلوك ' + g.bins[card[1]] + '.'));
          k++;
          S.next(k < g.cards.length ? 'البطاقة التالية' : 'النتيجة', function () { k < g.cards.length ? round() : finish(S.score, S.total); }, fb);
        });
        row.appendChild(b);
      });
      st.appendChild(row); st.appendChild(fb);
    }
    round();
  };

  /* 6) لقف الكرة: وضع الإبهامين حسب الارتفاع ثم ثني الذراعين */
  E.catch = function (c, g, finish) {
    var S = Shell(c, g.rounds.length);
    var ri = 0;
    function round() {
      var st = S.clear(); var high = g.rounds[ri] === 'high'; var ok1 = false;
      S.setRound(ri + 1, g.rounds.length);
      st.appendChild(el('div', { class: 'center', 'data-level': g.rounds[ri] }, [
        U.img(IMG(high ? 'fig-hold-over' : 'fig-hold-low'), high ? 'كرة قادمة من أعلى' : 'كرة قادمة من أسفل', 'qimg'),
        el('h3', { text: high ? 'الكرة قادمة عالية (من أعلى)' : 'الكرة قادمة منخفضة (من أسفل)' })
      ]));
      ask(st, 'كيف نضع الإبهامين؟', [
        { label: 'الإبهامان متقابلان للداخل', correct: high, hint: high ? 'الكرة العالية: الإبهامان للداخل.' : 'الكرة المنخفضة: الإبهامان للخارج.' },
        { label: 'الإبهامان متعاكسان للخارج', correct: !high, hint: high ? 'الكرة العالية: الإبهامان للداخل.' : 'الكرة المنخفضة: الإبهامان للخارج.' }
      ], function (first) {
        ok1 = first;
        ask(st, 'لحظة التقاء الكرة باليدين:', [
          { label: 'نثني الذراعين لامتصاص قوة الكرة', correct: true },
          { label: 'نبقي الذراعين مشدودتين', correct: false, hint: 'ثني الذراعين يمتص قوة اندفاع الكرة.' }
        ], function (first2) {
          if (ok1 && first2) S.add();
          ri++;
          S.next(ri < g.rounds.length ? 'الكرة التالية' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, S.total); });
        });
      }, { keepOrder: true });
    }
    round();
  };

  /* 7) ركل الكرة الثابتة: جزء القدم ← منتصف الكرة ← اتجاه الهدف */
  var BALL = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#1f3a36" stroke-width="4"/><path d="M50 30l17 12-6 20H39l-6-20z" fill="#1f3a36"/><path d="M50 30V6M67 42l22-8M61 62l13 20M39 62L26 82M33 42l-22-8" stroke="#1f3a36" stroke-width="3"/></svg>';
  E.kick = function (c, g, finish) {
    var S = Shell(c, g.rounds.length);
    var ri = 0;
    var posNames = ['يمين', 'وسط', 'يسار'];
    function round() {
      var st = S.clear(); var tgt = g.rounds[ri]; var okAll = true;
      S.setRound(ri + 1, g.rounds.length);
      st.appendChild(el('div', { class: 'center' }, [U.img(IMG('fig-kick'), 'طالبة تركل كرة ثابتة', 'qimg')]));
      ask(st, 'بأي جزء من القدم نركل الكرة؟', [
        { label: 'مقدمة القدم', correct: true },
        { label: 'العقب', correct: false, hint: 'نركل الكرة الثابتة بمقدمة القدم.' }
      ], function (f1) {
        okAll = okAll && f1;
        var box = el('div', { class: 'askbox' }, [el('h3', { text: 'اضغطي على الجزء الذي نركله من الكرة:' })]);
        var bz = el('div', { class: 'ballzones' }); bz.innerHTML = BALL;
        var fb = el('div', { 'aria-live': 'polite' });
        var first = true, done = false;
        [['top', 'أعلى الكرة', 2], ['mid', 'منتصف الكرة', 35], ['bot', 'أسفل الكرة', 68]].forEach(function (z) {
          var h = el('button', { class: 'hot', type: 'button', 'data-zone': z[0], 'aria-label': z[1], style: 'top:' + z[2] + '%' });
          h.addEventListener('click', function () {
            if (done) return; fb.innerHTML = '';
            if (z[0] === 'mid') {
              done = true; h.classList.add('right');
              fb.appendChild(U.feedback(true, U.pick(U.PRAISE), 'نركل الجزء الأوسط من الكرة.'));
              okAll = okAll && first;
              aim();
            } else { first = false; h.classList.add('wrong'); fb.appendChild(U.feedback(false, 'ليس هذا الجزء، جربي مرة أخرى.', 'نركل الكرة في جزئها الأوسط.')); }
          });
          bz.appendChild(h);
        });
        box.appendChild(bz); box.appendChild(fb); st.appendChild(box);
      });
      function aim() {
        var box = el('div', { class: 'askbox' }, [el('h3', { text: 'الهدف في جهة: ' + posNames[tgt] + ' — وجّهي الكرة نحوه' })]);
        var row = el('div', { class: 'lanes', style: 'grid-template-columns:repeat(3,1fr)', dir: 'ltr' });
        var fb = el('div', { 'aria-live': 'polite' });
        var done = false, first = true;
        [2, 1, 0].forEach(function (p) {
          var b = el('button', { class: 'lane', type: 'button', 'data-aim': String(p), dir: 'rtl' });
          if (p === tgt) b.appendChild(el('span', { html: ICONS.target.replace('<svg', '<svg width="54" height="54"') }));
          b.appendChild(el('span', { text: posNames[p] }));
          b.addEventListener('click', function () {
            if (done) return; fb.innerHTML = '';
            if (p === tgt) {
              done = true; b.classList.add('right');
              if (okAll && first) S.add();
              fb.appendChild(U.feedback(true, 'هدف! أحسنتِ.', 'نتابع الحركة بأرجحة الرجل الراكلة للأمام.'));
              ri++;
              S.next(ri < g.rounds.length ? 'الركلة التالية' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, S.total); }, fb);
            } else { first = false; b.classList.add('wrong'); fb.appendChild(U.feedback(false, 'الهدف ليس هنا، انظري أين العلامة.')); }
          });
          row.appendChild(b);
        });
        box.appendChild(row); box.appendChild(fb); st.appendChild(box);
      }
    }
    round();
  };

  /* 8) بطاقات الذاكرة */
  E.memory = function (c, g, finish) {
    var S = Shell(c, g.pairs.length);
    S.setRound(0, g.pairs.length, 'الأزواج المكتشفة');
    var st = S.stage;
    st.appendChild(el('h3', { text: 'اقلبي بطاقتين في كل مرة' }));
    var tries = 0, found = 0, open = [];
    var info = el('p', { class: 'center', 'aria-live': 'polite', text: 'المحاولات: 0' });
    var grid = el('div', { class: 'memory' });
    var deck = [];
    g.pairs.forEach(function (p, pi) { deck.push([pi, p[0]]); deck.push([pi, p[1]]); });
    var cards = U.shuffle(deck).map(function (d, k) {
      var b = el('button', { class: 'mcard', type: 'button', 'data-pair': String(d[0]), 'aria-label': 'بطاقة مقلوبة ' + (k + 1) });
      b.innerHTML = '<span class="back" aria-hidden="true">؟</span>';
      b._face = d[1]; b._pair = d[0];
      b.addEventListener('click', function () { flip(b); });
      grid.appendChild(b);
      return b;
    });
    function show(b) {
      b.classList.add('open'); b.innerHTML = '';
      if (b._face.img) b.appendChild(U.img(IMG(b._face.img), 'صورة مهارة'));
      if (!b._face.img) b.appendChild(el('span', { text: b._face.t }));
      b.setAttribute('aria-label', b._face.img ? 'صورة مهارة' : b._face.t);
    }
    function hide(b) { b.classList.remove('open'); b.innerHTML = '<span class="back" aria-hidden="true">؟</span>'; b.setAttribute('aria-label', 'بطاقة مقلوبة'); }
    var fb = el('div', { 'aria-live': 'polite' });
    function flip(b) {
      if (b.classList.contains('matched') || b.classList.contains('open')) return;
      if (open.length === 2) { open.forEach(hide); open = []; fb.innerHTML = ''; }
      show(b); open.push(b);
      if (open.length === 2) {
        tries++;
        info.textContent = 'المحاولات: ' + tries;
        if (open[0]._pair === open[1]._pair) {
          open.forEach(function (x) { x.classList.add('matched'); x.disabled = true; x.appendChild(U.markEl(true)); });
          open = []; found++; S.add(); S.setRound(found, g.pairs.length, 'الأزواج المكتشفة');
          fb.innerHTML = ''; fb.appendChild(U.feedback(true, 'زوج صحيح! أحسنتِ.'));
          if (found === g.pairs.length) {
            fb.appendChild(el('p', { text: 'وجدتِ كل الأزواج في ' + tries + ' محاولة.' }));
            S.next('النتيجة', function () { finish(S.score, S.total); }, fb);
          }
        } else {
          fb.innerHTML = ''; fb.appendChild(U.feedback(false, 'ليستا متطابقتين. اضغطي على بطاقة أخرى للمتابعة.'));
        }
      }
    }
    st.appendChild(info); st.appendChild(grid); st.appendChild(fb);
    void cards;
  };

  /* 9) إيقاف الكرة المتدحرجة في التوقيت المناسب (بلا عدّ تنازلي) */
  E.stopball = function (c, g, finish) {
    var S = Shell(c, g.rounds);
    var ri = 0, raf = null;
    function stopAnim() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    function round() {
      stopAnim();
      var st = S.clear(); var first = true, done = false;
      S.setRound(ri + 1, g.rounds);
      st.appendChild(el('h3', { text: 'أوقفي الكرة عندما تصل إلى منطقة القدم' }));
      st.appendChild(el('div', { class: 'center' }, [U.img(IMG('fig-stop-ball'), 'طالبة توقف الكرة بباطن قدمها', 'qimg')]));
      var track = el('div', { class: 'track', 'aria-hidden': 'true' });
      track.appendChild(el('div', { class: 'zone', text: 'منطقة القدم' }));
      var ball = el('div', { class: 'ballx', html: BALL });
      track.appendChild(ball); st.appendChild(track);
      var pos = 5 + Math.random() * 15, dir = 1, speed = 0.1 + ri * 0.015;
      var manual = reduced();
      function place() { ball.style.left = pos + '%'; track.setAttribute('data-pos', pos.toFixed(1)); }
      function inZone() { return pos >= 39 && pos <= 61; }
      place();
      var fb = el('div', { 'aria-live': 'polite' });
      var acts = el('div', { class: 'actions' });
      if (manual) {
        acts.appendChild(el('button', { class: 'btn secondary', type: 'button', 'data-act': 'step', text: 'حرّكي الكرة خطوة', onclick: function () {
          if (done) return; pos += dir * 8; if (pos > 95) { pos = 95; dir = -1; } if (pos < 5) { pos = 5; dir = 1; } place();
        } }));
      } else {
        var last = null;
        var tick = function (t) {
          if (last !== null && !done) {
            pos += dir * speed * Math.min(40, t - last) / 4;
            if (pos > 95) { pos = 95; dir = -1; } if (pos < 5) { pos = 5; dir = 1; }
            place();
          }
          last = t;
          if (!done && document.body.contains(track)) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
      var stopB = el('button', { class: 'btn coral', type: 'button', 'data-act': 'stop', text: 'أوقفي الكرة' });
      stopB.addEventListener('click', function () {
        if (done) return; fb.innerHTML = '';
        if (inZone()) {
          done = true; stopAnim(); stopB.disabled = true;
          if (first) S.add();
          fb.appendChild(U.feedback(true, 'أوقفتِ الكرة! أحسنتِ.', 'باطن القدم يقابل منتصف الكرة، فتتوقف بين القدم والأرض.'));
          ri++;
          S.next(ri < g.rounds ? 'الكرة التالية' : 'النتيجة', function () { ri < g.rounds ? round() : finish(S.score, S.total); }, fb);
        } else {
          first = false;
          fb.appendChild(U.feedback(false, 'الكرة ليست عند القدم بعد. انتظري حتى تدخل المنطقة الصفراء.'));
        }
      });
      acts.appendChild(stopB);
      st.appendChild(acts); st.appendChild(fb);
    }
    round();
    return { stop: stopAnim };
  };

  /* 10) الجري المتعرج بالكرة بين الأقماع */
  E.dribble = function (c, g, finish) {
    var total = g.cones.length + 1;
    var S = Shell(c, total);
    var k = 0;
    function step() {
      var st = S.clear(); var cone = g.cones[k]; var done = false;
      S.setRound(k + 1, total, 'الخطوة');
      st.appendChild(el('h3', { text: 'أين تمرّين بالكرة؟ تجنبي القمع' }));
      var dots = el('div', { class: 'dots', 'aria-hidden': 'true' });
      g.cones.forEach(function (_, i) { dots.appendChild(el('i', { class: i < k ? 'done' : i === k ? 'cur' : '' })); });
      st.appendChild(dots);
      var row = el('div', { class: 'lanes', dir: 'ltr' });
      var fb = el('div', { 'aria-live': 'polite' });
      [0, 1].forEach(function (lane) {
        var hasCone = lane === cone;
        var b = el('button', { class: 'lane', type: 'button', dir: 'rtl', 'data-lane': String(lane), 'data-cone': hasCone ? '1' : '0', 'aria-label': (lane === 0 ? 'المسار الأيسر' : 'المسار الأيمن') + (hasCone ? ' وفيه قمع' : ' وهو خالٍ') });
        if (hasCone) b.innerHTML = '<svg viewBox="0 0 40 40" width="64" height="64" aria-hidden="true"><path d="M20 4L32 34H8z" fill="#e8775f" stroke="#1f3a36" stroke-width="2"/><path d="M12 24h16" stroke="#fff" stroke-width="3"/><rect x="5" y="33" width="30" height="4" rx="2" fill="#1f3a36"/></svg>';
        else b.innerHTML = '<svg viewBox="0 0 40 40" width="64" height="64" aria-hidden="true"><path d="M20 34V8M12 16l8-8 8 8" fill="none" stroke="#2c8a58" stroke-width="4" stroke-linecap="round"/></svg>';
        b.appendChild(el('span', { text: hasCone ? 'قمع' : 'طريق خالٍ' }));
        b.addEventListener('click', function () {
          if (done) return; done = true;
          var ok = !hasCone;
          b.classList.add(ok ? 'right' : 'wrong');
          if (ok) S.add();
          fb.appendChild(U.feedback(ok, ok ? 'مررتِ بأمان والكرة قريبة من قدمك!' : 'اصطدمتِ بالقمع، في المرة القادمة اختاري الطريق الخالي.', ok ? 'نغيّر اتجاه الجسم مع المنحنى.' : null));
          k++;
          S.next(k < g.cones.length ? 'الخطوة التالية' : 'السؤال الأخير', function () { k < g.cones.length ? step() : last(); }, fb);
        });
        row.appendChild(b);
      });
      st.appendChild(row); st.appendChild(fb);
    }
    function last() {
      var st = S.clear();
      S.setRound(total, total, 'الخطوة');
      st.appendChild(el('div', { class: 'center' }, [U.img(IMG('fig-dribble'), 'طالبة تجري بالكرة', 'qimg')]));
      ask(st, 'عند الجري بالكرة يكون النظر:', [{ label: 'للأمام', correct: true }, { label: 'إلى الكرة فقط', correct: false, hint: 'يكون النظر متجهًا للأمام وليس للكرة.' }], function (first) {
        if (first) S.add();
        S.next('النتيجة', function () { finish(S.score, total); });
      });
    }
    step();
  };

  /* 11) زي التايكوندو ووقفاته */
  E.dojo = function (c, g, finish) {
    var total = g.dress.length + g.poses.length;
    var S = Shell(c, total);
    var k = 0;
    function dress() {
      var st = S.clear(); var D = g.dress[k];
      S.setRound(k + 1, total);
      ask(st, D.q, D.options.map(function (o, i) { return { label: o[1], img: IMG(o[0]), correct: i === D.answer, hint: 'المبتدئة ترتدي البدلة البيضاء (دوبوك) والحزام الأبيض.' }; }), function (first) {
        if (first) S.add();
        k++;
        S.next('التالي', function () { k < g.dress.length ? dress() : pose(); });
      });
    }
    var pi = 0;
    function pose() {
      var st = S.clear(); var P = g.poses[pi];
      S.setRound(g.dress.length + pi + 1, total);
      var others = U.shuffle(g.poses.filter(function (_, i) { return i !== pi; })).slice(0, 2);
      var opts = [{ label: '', img: IMG(P[1]), alt: 'صورة وقفة', correct: true }].concat(others.map(function (o) { return { label: '', img: IMG(o[1]), alt: 'صورة وقفة', correct: false, hint: 'هذه ' + o[0] + '.' }; }));
      ask(st, 'اختاري صورة: ' + P[0], opts, function (first) {
        if (first) S.add();
        pi++;
        S.next(pi < g.poses.length ? 'التالي' : 'النتيجة', function () { pi < g.poses.length ? pose() : finish(S.score, total); });
      });
    }
    dress();
  };

  /* 12) خطوات الجودو على البساط */
  var FEET = function (dir) {
    var arr = { up: 'M60 40V12M52 20l8-8 8 8', down: 'M60 12v28M52 32l8 8 8-8', right: 'M84 60h28M104 52l8 8-8 8', left: 'M36 60H8M16 52l-8 8 8 8', circle: 'M40 18a30 30 0 1 1-12 26M22 40l6 6 6-6' }[dir];
    return '<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><rect x="2" y="2" width="116" height="116" rx="12" fill="#cdebe6"/><ellipse cx="45" cy="72" rx="11" ry="20" fill="#fff" stroke="#1f3a36" stroke-width="3"/><ellipse cx="75" cy="72" rx="11" ry="20" fill="#fff" stroke="#1f3a36" stroke-width="3"/><text x="45" y="78" font-size="14" text-anchor="middle" fill="#1f3a36">ي</text><text x="75" y="78" font-size="14" text-anchor="middle" fill="#1f3a36">ر</text><path d="' + arr + '" fill="none" stroke="#d9604a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };
  E.mat = function (c, g, finish) {
    var S = Shell(c, g.rounds.length);
    var ri = 0;
    function round() {
      var st = S.clear(); var R = g.rounds[ri]; var ok1 = false;
      S.setRound(ri + 1, g.rounds.length);
      var fig = el('div', { class: 'center', 'data-dir': R.dir });
      fig.innerHTML = FEET(R.dir).replace('<text x="45" y="78" font-size="14" text-anchor="middle" fill="#1f3a36">ي</text><text x="75" y="78" font-size="14" text-anchor="middle" fill="#1f3a36">ر</text>', '');
      st.appendChild(fig);
      st.appendChild(el('h3', { text: R.name }));
      ask(st, 'أي قدم تتحرك أولًا؟', [
        { label: 'القدم اليمنى', correct: R.foot === 'R', hint: R.dir === 'circle' ? 'اليسرى هي قدم الارتكاز، فتتحرك اليمنى أولًا.' : 'فكري: في أي اتجاه نتحرك؟' },
        { label: 'القدم اليسرى', correct: R.foot === 'L', hint: 'فكري: في أي اتجاه نتحرك؟' }
      ], function (first) {
        ok1 = first;
        ask(st, 'كيف تتحرك القدم على البساط؟', [
          { label: 'بالزحف دون رفع القدم', correct: true },
          { label: 'برفع القدم والقفز', correct: false, hint: 'جميع التحركات في الجودو تتم بالزحف على البساط.' }
        ], function (f2) {
          if (ok1 && f2) S.add();
          ri++;
          S.next(ri < g.rounds.length ? 'الحركة التالية' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, S.total); });
        });
      }, { keepOrder: true });
    }
    round();
  };

  /* 13) عين المدرّبة: صحيح أم يحتاج تصحيحًا */
  E.coach = function (c, g, finish) {
    var S = Shell(c, g.rounds.length);
    var ri = 0;
    function round() {
      var st = S.clear(); var R = g.rounds[ri]; var done = false;
      S.setRound(ri + 1, g.rounds.length);
      st.appendChild(el('div', { class: 'center' }, [U.img(IMG(R[0]), R[1], 'qimg'), el('h3', { text: R[1] })]));
      var row = el('div', { class: 'lanes' });
      var fb = el('div', { 'aria-live': 'polite' });
      [[true, 'صحيح', ICONS.check], [false, 'يحتاج تصحيحًا', ICONS.cross]].forEach(function (o) {
        var b = el('button', { class: 'lane', type: 'button', 'data-judge': o[0] ? 'ok' : 'fix', 'data-correct': o[0] === R[2] ? '1' : '0' });
        b.innerHTML = o[2].replace('<svg', '<svg width="54" height="54"');
        b.appendChild(el('span', { text: o[1] }));
        b.addEventListener('click', function () {
          if (done) return; done = true;
          var ok = o[0] === R[2];
          b.classList.add(ok ? 'right' : 'wrong');
          if (ok) S.add();
          fb.appendChild(U.feedback(ok, ok ? U.pick(U.PRAISE) : 'لا بأس، انظري إلى التوضيح.', R[3]));
          ri++;
          S.next(ri < g.rounds.length ? 'الصورة التالية' : 'النتيجة', function () { ri < g.rounds.length ? round() : finish(S.score, S.total); }, fb);
        });
        row.appendChild(b);
      });
      st.appendChild(row); st.appendChild(fb);
    }
    round();
  };

  window.PE_GAMES = {
    engines: E,
    start: function (container, game, finish) {
      var f = E[game.engine];
      if (!f) throw new Error('محرك لعبة غير معروف: ' + game.engine);
      return f(container, game, finish) || null;
    }
  };
})();
