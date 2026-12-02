/* أدوات الواجهة المشتركة + محرك الأسئلة (اختيار من متعدد، صح وخطأ، ترتيب، توصيل، تصنيف) */
(function () {
  'use strict';

  /* ---------- أدوات مشتركة ---------- */
  var ICONS = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1f7a4a"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#b23a26"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#f4c84a" stroke="#1f3a36" stroke-width="1.2"/></svg>',
    starEmpty: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#fff" stroke="#9aa9a6" stroke-width="1.2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" fill="#d9604a"/><path d="M12 7v6M12 16v.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#138f84"/><path d="M12 10.5v7M12 6.5v.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    teacher: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8l10-5 10 5-10 5z" fill="currentColor"/><path d="M6 10.5v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f4c84a"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.5" fill="#d9604a"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12" stroke="#138f84" stroke-width="2.6" stroke-linecap="round"/><circle cx="4" cy="6" r="1.6" fill="#d9604a"/><circle cx="4" cy="12" r="1.6" fill="#d9604a"/><circle cx="4" cy="18" r="1.6" fill="#d9604a"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="#f4c84a" stroke="#1f3a36" stroke-width="1.2"/><path d="M9 20h6M10 22.5h4" stroke="#1f3a36" stroke-width="1.6" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5v14L6 12z" fill="currentColor"/></svg>',
    redo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 3v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function el(tag, props, children) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === undefined || v === null || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }
  function shuffle(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }
  /* خلط مع ضمان أن الترتيب ليس هو الترتيب الصحيح نفسه */
  function shuffleIdx(n) {
    var idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    if (n < 2) return idx;
    var s;
    do { s = shuffle(idx); } while (s.every(function (v, k) { return v === k; }));
    return s;
  }
  function optText(o) { return typeof o === 'string' ? o : o.t; }
  function optImg(o) { return typeof o === 'string' ? null : o.img; }
  function img(src, alt, cls) { return el('img', { src: src, alt: alt || '', class: cls, loading: 'lazy' }); }
  function feedback(ok, title, why) {
    var box = el('div', { class: 'fb ' + (ok ? 'ok' : 'no'), role: 'status' });
    box.innerHTML = ok ? ICONS.check : ICONS.cross;
    var tx = el('div', {}, [el('span', { text: title })]);
    if (why) tx.appendChild(el('span', { class: 'why', text: why }));
    box.appendChild(tx);
    return box;
  }
  var PRAISE = ['أحسنتِ!', 'رائع!', 'إجابة صحيحة، ممتاز!', 'أحسنتِ يا بطلة!'];
  var TRY = ['لا بأس، لنتعلم معًا.', 'محاولة جيدة، انظري إلى التوضيح.', 'لا بأس، نتعلم من المحاولة.'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function markEl(ok) { var s = el('span', { class: 'mark' }); s.innerHTML = ok ? ICONS.check : ICONS.cross; s.setAttribute('aria-label', ok ? 'صحيح' : 'خطأ'); return s; }

  window.PE_UI = { el: el, shuffle: shuffle, shuffleIdx: shuffleIdx, ICONS: ICONS, img: img, feedback: feedback, PRAISE: PRAISE, TRY: TRY, pick: pick, markEl: markEl, optText: optText, optImg: optImg };

  /* ---------- نص الإجابة الصحيحة (للمراجعة ودليل المعلمة) ---------- */
  function answerText(q) {
    switch (q.type) {
      case 'mcq': return optText(q.options[q.answer]);
      case 'tf': return q.answer ? 'صح' : 'خطأ';
      case 'order': return q.items.map(function (t, i) { return (i + 1) + ') ' + t; }).join('، ');
      case 'match': return q.pairs.map(function (p) { return p[0] + ' ← ' + p[1]; }).join('؛ ');
      case 'classify': return q.items.map(function (it) { return it[0] + ': ' + q.groups[it[1]]; }).join('؛ ');
    }
    return '';
  }
  var TYPE_NAMES = { mcq: 'اختيار من متعدد', tf: 'صح أو خطأ', order: 'ترتيب', match: 'توصيل', classify: 'تصنيف' };

  /* ---------- محرك السؤال ---------- */
  /* opts: { mode: 'check' | 'quiz' | 'review', onAnswer: function(correct) } */
  function render(container, q, opts) {
    opts = opts || {};
    var mode = opts.mode || 'check';
    var answered = false;
    var root = el('div', { class: 'q', 'data-qtype': q.type });
    container.appendChild(root);
    root.appendChild(el('div', { class: 'prompt', id: 'qp-' + Math.random().toString(36).slice(2, 8), text: q.q }));
    if (q.qImg) root.appendChild(img(q.qImg, q.qAlt, 'qimg'));
    var body = el('div');
    root.appendChild(body);
    var fbHolder = el('div', { 'aria-live': 'polite' });
    root.appendChild(fbHolder);

    function done(ok) {
      if (answered) return;
      answered = true;
      root.setAttribute('data-answered', ok ? 'correct' : 'wrong');
      fbHolder.appendChild(feedback(ok, ok ? pick(PRAISE) : pick(TRY), ok || mode === 'check' ? q.why : ('الإجابة الصحيحة: ' + answerText(q) + ' — ' + q.why)));
      if (mode === 'check' && !ok) {
        var again = el('button', { class: 'btn secondary', type: 'button', 'data-act': 'retry', onclick: function () { container.removeChild(root); render(container, q, opts); } });
        again.innerHTML = ICONS.redo + '<span>حاولي مرة أخرى</span>';
        fbHolder.appendChild(el('div', { class: 'actions' }, [again]));
      }
      if (opts.onAnswer) opts.onAnswer(ok);
    }

    if (mode === 'review') {
      root.classList.add('review');
      body.appendChild(el('p', {}, [el('b', { text: 'الإجابة الصحيحة: ' }), answerText(q)]));
      if (q.why) body.appendChild(el('p', { class: 'src', text: q.why }));
      return root;
    }

    if (q.type === 'mcq' || q.type === 'tf') {
      var options = q.type === 'tf' ? ['صح', 'خطأ'] : q.options;
      var correctIdx = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
      var order = q.type === 'tf' ? [0, 1] : shuffle(options.map(function (_, i) { return i; }));
      var wrap = el('div', { class: 'opts', role: 'group', 'aria-label': q.q });
      var buttons = [];
      order.forEach(function (oi) {
        var o = options[oi];
        var b = el('button', { class: 'opt', type: 'button', 'data-correct': oi === correctIdx ? '1' : '0' });
        if (optImg(o)) b.appendChild(img(optImg(o), optText(o)));
        b.appendChild(el('span', { text: optText(o) }));
        b.addEventListener('click', function () {
          if (answered) return;
          var ok = oi === correctIdx;
          buttons.forEach(function (x) { x.disabled = true; });
          b.classList.add(ok ? 'right' : 'wrong');
          b.appendChild(markEl(ok));
          if (!ok && mode === 'quiz') {
            buttons.forEach(function (x) { if (x.getAttribute('data-correct') === '1') { x.classList.add('right'); x.appendChild(markEl(true)); } });
          }
          done(ok);
        });
        buttons.push(b);
        wrap.appendChild(b);
      });
      body.appendChild(wrap);
    } else if (q.type === 'order') {
      var idx = shuffleIdx(q.items.length);
      var chosen = [];
      var slots = el('ol', { class: 'slots', 'aria-label': 'ترتيبك' });
      var slotEls = q.items.map(function (_, i) {
        var s = el('li', { class: 'slot' }, [el('span', { class: 'tag', text: String(i + 1) }), el('span', { class: 'st', text: '…' })]);
        slots.appendChild(s);
        return s;
      });
      body.appendChild(el('p', { class: 'src', text: 'اضغطي على البطاقات بالترتيب الصحيح.' }));
      body.appendChild(slots);
      var pool = el('div', { class: 'opts' });
      var cards = [];
      idx.forEach(function (ii) {
        var c = el('button', { class: 'opt', type: 'button', 'data-i': String(ii) }, [el('span', { text: q.items[ii] })]);
        c.addEventListener('click', function () {
          if (answered || c.disabled) return;
          chosen.push(ii);
          c.disabled = true; c.classList.add('sel');
          var s = slotEls[chosen.length - 1];
          s.classList.add('filled'); s.querySelector('.st').textContent = q.items[ii];
          checkBtn.disabled = chosen.length !== q.items.length;
        });
        cards.push(c);
        pool.appendChild(c);
      });
      body.appendChild(pool);
      var clearBtn = el('button', { class: 'btn secondary', type: 'button', 'data-act': 'clear', text: 'ابدئي الترتيب من جديد' });
      clearBtn.addEventListener('click', function () {
        if (answered) return;
        chosen = [];
        cards.forEach(function (c) { c.disabled = false; c.classList.remove('sel'); });
        slotEls.forEach(function (s) { s.classList.remove('filled'); s.querySelector('.st').textContent = '…'; });
        checkBtn.disabled = true;
      });
      var checkBtn = el('button', { class: 'btn', type: 'button', 'data-act': 'check', disabled: true, text: 'تحققي' });
      checkBtn.addEventListener('click', function () {
        if (answered || chosen.length !== q.items.length) return;
        var ok = chosen.every(function (v, k) { return v === k; });
        chosen.forEach(function (v, k) { slotEls[k].classList.add(v === k ? 'right' : 'wrong'); slotEls[k].appendChild(markEl(v === k)); });
        checkBtn.disabled = true; clearBtn.disabled = true;
        cards.forEach(function (c) { c.disabled = true; });
        done(ok);
      });
      body.appendChild(el('div', { class: 'actions' }, [checkBtn, clearBtn]));
    } else if (q.type === 'match') {
      var n = q.pairs.length;
      var rightOrder = shuffleIdx(n);
      var links = {}; // left index -> right index
      var activeLeft = null;
      var cols = el('div', { class: 'match-cols' });
      var lc = el('div', { class: 'col' }), rc = el('div', { class: 'col' });
      cols.appendChild(lc); cols.appendChild(rc);
      body.appendChild(el('p', { class: 'src', text: 'اضغطي على بطاقة من اليمين ثم على ما يناسبها من اليسار. يظهر الرقم نفسه على البطاقتين.' }));
      body.appendChild(cols);
      var leftBtns = [], rightBtns = [];
      function refresh() {
        leftBtns.forEach(function (b, i) {
          b.classList.toggle('sel', activeLeft === i || links[i] !== undefined);
          b.querySelector('.tag').textContent = links[i] !== undefined || activeLeft === i ? String(i + 1) : '';
          b.setAttribute('aria-pressed', activeLeft === i ? 'true' : 'false');
        });
        rightBtns.forEach(function (b) {
          var ri = +b.getAttribute('data-i');
          var owner = null;
          Object.keys(links).forEach(function (k) { if (links[k] === ri) owner = +k; });
          b.classList.toggle('sel', owner !== null);
          b.querySelector('.tag').textContent = owner !== null ? String(owner + 1) : '';
        });
        mCheck.disabled = Object.keys(links).length !== n;
      }
      q.pairs.forEach(function (p, i) {
        var b = el('button', { class: 'opt', type: 'button', 'data-i': String(i) }, [el('span', { class: 'tag' }), el('span', { text: p[0] })]);
        b.addEventListener('click', function () {
          if (answered) return;
          activeLeft = activeLeft === i ? null : i;
          refresh();
        });
        leftBtns.push(b); lc.appendChild(b);
      });
      rightOrder.forEach(function (ri) {
        var b = el('button', { class: 'opt', type: 'button', 'data-i': String(ri) }, [el('span', { class: 'tag' }), el('span', { text: q.pairs[ri][1] })]);
        b.addEventListener('click', function () {
          if (answered) return;
          if (activeLeft === null) {
            // إلغاء ربط سابق عند الضغط على بطاقة مربوطة
            Object.keys(links).forEach(function (k) { if (links[k] === ri) delete links[k]; });
            refresh();
            return;
          }
          Object.keys(links).forEach(function (k) { if (links[k] === ri) delete links[k]; });
          links[activeLeft] = ri;
          activeLeft = null;
          refresh();
        });
        rightBtns.push(b); rc.appendChild(b);
      });
      var mCheck = el('button', { class: 'btn', type: 'button', 'data-act': 'check', disabled: true, text: 'تحققي' });
      mCheck.addEventListener('click', function () {
        if (answered || Object.keys(links).length !== n) return;
        var ok = true;
        leftBtns.forEach(function (b, i) {
          var good = links[i] === i;
          if (!good) ok = false;
          b.classList.add(good ? 'right' : 'wrong'); b.appendChild(markEl(good));
          b.disabled = true;
        });
        rightBtns.forEach(function (b) { b.disabled = true; });
        mCheck.disabled = true;
        done(ok);
      });
      body.appendChild(el('div', { class: 'actions' }, [mCheck]));
      refresh();
    } else if (q.type === 'classify') {
      var choice = {};
      var items = shuffleIdx(q.items.length);
      var groupBtns = {};
      items.forEach(function (ii) {
        var it = q.items[ii];
        var row = el('div', { class: 'cls-item', 'data-i': String(ii) });
        var head = el('div', { class: 'it' });
        if (it[2]) head.appendChild(img(it[2], it[0]));
        head.appendChild(el('span', { text: it[0] }));
        row.appendChild(head);
        var g = el('div', { class: 'grp', role: 'group', 'aria-label': 'مجموعة: ' + it[0] });
        groupBtns[ii] = [];
        q.groups.forEach(function (gn, gi) {
          var b = el('button', { class: 'opt', type: 'button', 'data-g': String(gi), 'aria-pressed': 'false', text: gn });
          b.addEventListener('click', function () {
            if (answered) return;
            choice[ii] = gi;
            groupBtns[ii].forEach(function (x, xi) { x.classList.toggle('sel', xi === gi); x.setAttribute('aria-pressed', xi === gi ? 'true' : 'false'); });
            cCheck.disabled = Object.keys(choice).length !== q.items.length;
          });
          groupBtns[ii].push(b); g.appendChild(b);
        });
        row.appendChild(g);
        body.appendChild(row);
      });
      var cCheck = el('button', { class: 'btn', type: 'button', 'data-act': 'check', disabled: true, text: 'تحققي' });
      cCheck.addEventListener('click', function () {
        if (answered || Object.keys(choice).length !== q.items.length) return;
        var ok = true;
        q.items.forEach(function (it, ii) {
          var good = choice[ii] === it[1];
          if (!good) ok = false;
          var b = groupBtns[ii][choice[ii]];
          b.classList.add(good ? 'right' : 'wrong'); b.appendChild(markEl(good));
          groupBtns[ii].forEach(function (x) { x.disabled = true; });
        });
        cCheck.disabled = true;
        done(ok);
      });
      body.appendChild(el('div', { class: 'actions' }, [cCheck]));
    }
    return root;
  }

  window.PE_ASSESS = { render: render, answerText: answerText, TYPE_NAMES: TYPE_NAMES };
})();
