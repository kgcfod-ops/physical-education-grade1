/* app.js — الموجّه والشاشات: الترحيب، الرئيسية، الأقسام، الوحدات، الخبرة، اللعبة، الاختبار، التقدم، دليل المعلمة، الاستخدام والسلامة */
(function () {
  'use strict';
  var D = window.PE_DATA, P = window.PE_PROGRESS, U = window.PE_UI, A = window.PE_ASSESS, G = window.PE_GAMES;
  var el = U.el, ICONS = U.ICONS;
  var IMG = function (n) { return 'assets/images/' + n + '.svg'; };
  var main = document.getElementById('main');
  var titleEl = document.getElementById('where-1'), subEl = document.getElementById('where-2');
  var backBtn = document.getElementById('btn-back'), homeBtn = document.getElementById('btn-home');
  var cleanup = null;
  var teacherMode = false;
  try { teacherMode = window.sessionStorage.getItem('pe-teacher') === '1'; } catch (e) { teacherMode = false; }

  var unitById = {}, expById = {}, gameByUnit = {}, quizByUnit = {}, expByUnit = {};
  D.units.forEach(function (u) { unitById[u.id] = u; expByUnit[u.id] = []; });
  D.experiences.forEach(function (x) { expById[x.id] = x; expByUnit[x.unit].push(x); });
  D.games.forEach(function (g) { gameByUnit[g.unit] = g; });
  D.quizzes.forEach(function (q) { quizByUnit[q.unit] = q; });
  var sectionById = {}; D.sections.forEach(function (s) { sectionById[s.id] = s; });

  function unitName(u) { return u.section === 'pe' ? u.title : 'الدفاع عن النفس: ' + u.title; }
  function pagesText(p) { return Array.isArray(p) ? (p.length > 1 ? 'صفحات المصدر: ' + p.join('، ') : 'صفحة المصدر: ' + p[0]) : 'صفحات المصدر: ' + p; }
  function stars(score, max) {
    var r = max ? score / max : 0;
    var n = r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1;
    var w = el('div', { class: 'stars', role: 'img', 'aria-label': n + ' نجوم من 3' });
    for (var i = 0; i < 3; i++) w.appendChild(el('span', { html: i < n ? ICONS.star : ICONS.starEmpty }));
    return w;
  }
  function encourage(score, max) {
    var r = max ? score / max : 0;
    if (r >= 0.9) return 'ممتاز يا بطلة! أداء رائع.';
    if (r >= 0.6) return 'أحسنتِ! يمكنكِ المحاولة مرة أخرى لتجمعي نجومًا أكثر.';
    return 'بداية جيدة! راجعي الخبرات ثم حاولي مرة أخرى، كل محاولة تعلّمنا شيئًا جديدًا.';
  }
  function progressBar(done, total, label) {
    var pct = total ? Math.round(done * 100 / total) : 0;
    var w = el('div', { class: 'pbar' });
    var bar = el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(done), 'aria-label': label || 'التقدم' });
    bar.appendChild(el('span', { style: 'width:' + pct + '%' }));
    w.appendChild(bar);
    w.appendChild(el('div', { class: 'progress-label', text: (label ? label + ': ' : '') + done + ' من ' + total }));
    return w;
  }
  function unitStats(uid) {
    var xs = expByUnit[uid];
    var done = xs.filter(function (x) { return P.checkDone(x.id); }).length;
    return { done: done, total: xs.length, game: P.game(gameByUnit[uid].id), quiz: P.quiz(quizByUnit[uid].id) };
  }
  function iconBtn(cls, label, icon, onclick, attrs) {
    var b = el('button', Object.assign({ class: cls, type: 'button', onclick: onclick }, attrs || {}));
    b.innerHTML = (icon || '') + '<span>' + label + '</span>';
    return b;
  }
  function link(cls, href, label, icon) {
    var a = el('a', { class: cls, href: href });
    a.innerHTML = (icon || '') + '<span>' + label + '</span>';
    return a;
  }
  function tile(href, imgSrc, title, sub, extra, cls, numText) {
    var a = el('a', { class: 'tile ' + (cls || ''), href: href });
    if (numText) a.appendChild(el('span', { class: 'num', text: numText }));
    if (imgSrc) a.appendChild(U.img(imgSrc, ''));
    var tx = el('span', { class: 'tx' }, [el('b', { text: title })]);
    if (sub) tx.appendChild(el('small', { text: sub }));
    if (extra) tx.appendChild(extra);
    a.appendChild(tx);
    return a;
  }
  function note(kind, title, text) {
    var n = el('div', { class: 'note ' + kind, role: 'note' });
    n.innerHTML = kind === 'info' ? ICONS.info : ICONS.shield;
    n.appendChild(el('div', {}, [el('b', { text: title }), el('span', { text: text })]));
    return n;
  }
  function header(title, sub, back) {
    titleEl.textContent = title;
    subEl.textContent = sub || '';
    document.title = title + ' — التربية البدنية والدفاع عن النفس';
    if (back) { backBtn.hidden = false; backBtn.setAttribute('data-href', back); } else { backBtn.hidden = true; }
  }
  function h1(text, imgSrc) {
    var w = el('div', { class: 'screen-title' });
    if (imgSrc) w.appendChild(U.img(imgSrc, ''));
    w.appendChild(el('h1', { tabindex: '-1', text: text }));
    return w;
  }
  function modal(title, text, okLabel, onOk) {
    var back = el('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mdl-t' });
    var close = function () { if (back.parentNode) back.parentNode.removeChild(back); };
    var ok = iconBtn('btn coral', okLabel, '', function () { close(); onOk(); }, { 'data-act': 'confirm' });
    var cancel = iconBtn('btn secondary', 'إلغاء', '', close, { 'data-act': 'cancel' });
    back.appendChild(el('div', { class: 'modal' }, [el('h2', { id: 'mdl-t', text: title }), el('p', { text: text }), el('div', { class: 'actions' }, [ok, cancel])]));
    back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.body.appendChild(back);
    cancel.focus();
  }
  function toast(text) {
    var t = el('div', { class: 'toast', role: 'status', text: text });
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }

  /* ---------- الشاشات ---------- */
  var R = {};

  R.welcome = function () {
    header('أهلًا بكِ', 'منصة التربية البدنية والدفاع عن النفس');
    main.appendChild(el('div', { class: 'hero' }, [
      U.img(IMG('fig-wave'), 'طالبة مبتسمة تلوّح بيدها'),
      el('div', { class: 'tx' }, [
        el('h1', { tabindex: '-1', text: 'التربية البدنية والدفاع عن النفس' }),
        el('p', { text: 'للصف الأول الابتدائي — طالبات' }),
        el('p', { text: 'هيا نتعلم الحركة الصحيحة، ونلعب، ونحافظ على سلامتنا!' })
      ])
    ]));
    var c = el('div', { class: 'card' }, [
      el('h2', { text: 'ماذا ستجدين هنا؟' }),
      el('ul', {}, [el('li', { text: 'خبرات قصيرة مع صور ونشاط تحقق.' }), el('li', { text: 'لعبة لكل وحدة.' }), el('li', { text: 'اختبار قصير في نهاية كل وحدة.' })]),
      note('safe', 'قبل أن نبدأ', 'نتحرك في مكان واسع وآمن، ونتوقف ونخبر المعلمة إذا شعرنا بألم أو دوار.')
    ]);
    main.appendChild(c);
    var start = iconBtn('btn coral', 'ابدئي', ICONS.play, function () { P.markWelcome(); location.hash = '#/home'; }, { 'data-act': 'start' });
    main.appendChild(el('div', { class: 'actions' }, [start]));
  };

  R.home = function () {
    header('الرئيسية', 'التربية البدنية والدفاع عن النفس — الصف الأول');
    var all = D.experiences.length;
    var done = D.experiences.filter(function (x) { return P.checkDone(x.id); }).length;
    main.appendChild(el('div', { class: 'hero' }, [
      U.img(IMG('fig-wave'), 'طالبة مبتسمة تلوّح بيدها'),
      el('div', { class: 'tx' }, [el('h1', { tabindex: '-1', text: 'أهلًا بكِ يا بطلة!' }), el('p', { text: 'اختاري ما تريدين تعلّمه اليوم.' }), progressBar(done, all, 'الخبرات المكتملة')])
    ]));
    if (!P.available()) main.appendChild(note('sup', 'تنبيه', 'لا يمكن حفظ التقدم على هذا الجهاز أو المتصفح؛ سيعمل كل شيء، لكن التقدم سيُمحى عند إغلاق الصفحة.'));
    var nextX = D.experiences.filter(function (x) { return !P.checkDone(x.id); })[0];
    if (nextX && done > 0) {
      main.appendChild(el('div', { class: 'actions' }, [link('btn green', '#/lesson/' + nextX.id, 'تابعي: ' + nextX.title, ICONS.play)]));
    }
    var g = el('div', { class: 'grid', style: 'margin-top:14px' });
    g.appendChild(tile('#/section/pe', IMG('fitness'), 'التربية البدنية', '10 وحدات للحركة والصحة واللياقة', null, 'big c-teal'));
    g.appendChild(tile('#/section/md', IMG('uniform-karate'), 'الدفاع عن النفس', 'التايكوندو والجودو والكاراتيه', null, 'big c-coral'));
    g.appendChild(tile('#/sections', IMG('heart'), 'كل الأقسام', 'القسمان وكل الوحدات', null, 'big c-green'));
    g.appendChild(tile('#/progress', IMG('star'), 'تقدّمي', 'النجوم والنتائج', null, 'big c-yellow'));
    g.appendChild(tile('#/teacher', IMG('teacher'), 'دليل المعلمة', 'مفاتيح الإجابات ووضع المعلمة', null, 'big c-green'));
    g.appendChild(tile('#/info', IMG('safety'), 'الاستخدام والسلامة', 'كيف نستخدم المنصة بأمان', null, 'big c-coral'));
    main.appendChild(g);
  };

  R.sections = function () {
    header('الأقسام', 'اختاري القسم', '#/home');
    main.appendChild(h1('الأقسام'));
    D.sections.forEach(function (s) {
      var us = D.units.filter(function (u) { return u.section === s.id; });
      var total = 0, done = 0;
      us.forEach(function (u) { var st = unitStats(u.id); total += st.total; done += st.done; });
      var card = el('div', { class: 'card', style: 'margin-bottom:14px' }, [
        tile('#/section/' + s.id, s.icon, s.title, s.desc + ' — ' + us.length + ' وحدات', null, 'big ' + (s.id === 'pe' ? 'c-teal' : 'c-coral')),
        progressBar(done, total, 'الخبرات المكتملة')
      ]);
      main.appendChild(card);
    });
  };

  R.section = function (sid) {
    var s = sectionById[sid];
    if (!s) return R.notFound();
    header(s.title, s.desc, '#/sections');
    main.appendChild(h1(s.title, s.icon));
    if (sid === 'md') main.appendChild(note('safe', 'مهم جدًا', D.MD_NOTE));
    var grid = el('div', { class: 'grid' });
    D.units.filter(function (u) { return u.section === sid; }).forEach(function (u) {
      var st = unitStats(u.id);
      var extra = el('span', {}, [el('span', { class: 'status ' + (st.done === st.total ? 'ok' : 'pending'), text: st.done + ' من ' + st.total + ' خبرات' })]);
      var first = expByUnit[u.id].slice(0, 2).map(function (x) { return x.title; }).join('، ');
      grid.appendChild(tile('#/unit/' + u.id, u.icon, u.title, first + '…', extra, st.done === st.total ? 'done' : '', String(u.num)));
    });
    main.appendChild(grid);
  };

  R.unit = function (uid) {
    var u = unitById[uid];
    if (!u) return R.notFound();
    var st = unitStats(uid);
    header(unitName(u), pagesText(u.pages), '#/section/' + u.section);
    main.appendChild(h1(u.title, u.icon));
    main.appendChild(progressBar(st.done, st.total, 'خبرات مكتملة'));
    if (u.section === 'md') main.appendChild(note('safe', 'مهم جدًا', D.MD_NOTE));
    main.appendChild(el('h2', { text: 'الخبرات', style: 'margin-top:14px' }));
    var list = el('div', { class: 'grid' });
    expByUnit[uid].forEach(function (x, i) {
      var ok = P.checkDone(x.id);
      var extra = el('span', {}, [el('span', { class: 'status ' + (ok ? 'ok' : 'pending'), text: ok ? 'مكتملة' : 'لم تكتمل بعد' })]);
      list.appendChild(tile('#/lesson/' + x.id, IMG(x.img), x.title, x.subtitle || null, extra, ok ? 'done' : '', String(i + 1)));
    });
    main.appendChild(list);
    var g = gameByUnit[uid], q = quizByUnit[uid];
    main.appendChild(el('h2', { text: 'العبي واختبري نفسك', style: 'margin-top:18px' }));
    var two = el('div', { class: 'grid' });
    two.appendChild(tile('#/game/' + g.id, IMG('star'), 'لعبة: ' + g.title, g.goal, st.game ? el('span', { class: 'status ok', text: 'أفضل نتيجة: ' + st.game.best + ' من ' + st.game.max }) : null, 'big c-yellow'));
    two.appendChild(tile('#/quiz/' + q.id, IMG('teacher'), 'اختبار ' + u.title, q.questions.length + ' أسئلة متنوعة', st.quiz ? el('span', { class: 'status ok', text: 'أفضل نتيجة: ' + st.quiz.best + ' من ' + st.quiz.max }) : null, 'big c-green'));
    main.appendChild(two);
  };

  function teacherBlock(x, open) {
    var t = x.teacher || {};
    var d = el('details', { class: 'teacher', open: open ? true : null });
    d.appendChild(el('summary', { text: 'ملاحظات المعلمة' }));
    if (t.term) d.appendChild(el('p', {}, [el('b', { text: 'المفهوم كما في المصدر: ' }), t.term]));
    if (t.details) d.appendChild(el('ul', {}, t.details.map(function (s) { return el('li', { text: s }); })));
    if (t.points) { d.appendChild(el('b', { text: 'النقاط الفنية:' })); d.appendChild(el('ul', {}, t.points.map(function (s) { return el('li', { text: s }); }))); }
    if (t.errors) { d.appendChild(el('b', { text: 'الأخطاء الشائعة:' })); d.appendChild(el('ul', {}, t.errors.map(function (s) { return el('li', { text: s }); }))); }
    if (t.supervise) d.appendChild(note('sup', 'إشراف وسلامة', t.supervise));
    d.appendChild(el('p', {}, [el('b', { text: 'إجابة نشاط التحقق: ' }), A.answerText(x.check)]));
    d.appendChild(el('p', { class: 'src', text: pagesText(x.pages) + ' — مستوى السلامة: ' + D.SAFETY_LEVELS[x.safety] + ' — نوع الخبرة: ' + x.kind }));
    return d;
  }

  R.lesson = function (id) {
    var x = expById[id];
    if (!x) return R.notFound();
    var u = unitById[x.unit], list = expByUnit[x.unit], idx = list.indexOf(x);
    header(x.title, unitName(u) + ' — الخبرة ' + (idx + 1) + ' من ' + list.length, '#/unit/' + u.id);
    P.markLesson(x.id);
    var dots = el('div', { class: 'dots', 'aria-label': 'موقعكِ في الوحدة: الخبرة ' + (idx + 1) + ' من ' + list.length, role: 'img' });
    list.forEach(function (y, i) { dots.appendChild(el('i', { class: (i === idx ? 'cur' : '') + (P.checkDone(y.id) ? ' done' : '') })); });
    main.appendChild(dots);
    var head = el('div', { class: 'lesson-head' });
    var tx = el('div', {}, [el('h1', { tabindex: '-1', text: x.title })]);
    if (x.subtitle) tx.appendChild(el('p', { class: 'src', text: x.subtitle }));
    tx.appendChild(el('p', { text: x.intro }));
    tx.appendChild(el('span', { class: 'pill ' + x.safety, text: 'السلامة: ' + D.SAFETY_LEVELS[x.safety] }));
    head.appendChild(tx);
    head.appendChild(el('div', { class: 'lesson-figure' }, [U.img(IMG(x.img), x.alt)]));
    main.appendChild(head);
    if (x.safety === 'demo' || x.introOnly) main.appendChild(note('safe', 'للتعرّف فقط', D.MD_NOTE));
    else if (x.safety === 'supervised') main.appendChild(note('sup', 'بإشراف المعلمة', 'لا نؤدي هذه الحركة إلا بوجود المعلمة وبأدوات مثبتة وآمنة.'));
    var c = el('div', { class: 'card block' });
    c.appendChild(el('h3', { html: '<span class="ic">' + ICONS.target + '</span><span>هدفي</span>' }));
    c.appendChild(el('p', { class: 'goal', text: x.goal }));
    c.appendChild(el('h3', { html: '<span class="ic">' + ICONS.bulb + '</span><span>نتعلّم</span>' }));
    c.appendChild(el('ul', {}, x.explain.map(function (s) { return el('li', { text: s }); })));
    if (x.steps && x.steps.length) {
      c.appendChild(el('h3', { html: '<span class="ic">' + ICONS.list + '</span><span></span>' }));
      c.lastChild.lastChild.textContent = x.stepsTitle || 'الخطوات';
      c.appendChild(el('ol', { class: 'steps' }, x.steps.map(function (s) { return el('li', { text: s }); })));
    }
    if (x.gallery && x.gallery.length) {
      c.appendChild(el('div', { class: 'gallery' }, x.gallery.map(function (gi) { return el('figure', {}, [U.img(gi.img, gi.t), el('figcaption', { text: gi.t })]); })));
    }
    if (x.generalSafety) c.appendChild(note('safe', 'تنبيه سلامة عام', x.generalSafety));
    main.appendChild(c);
    var chk = el('div', { class: 'card block', id: 'check' });
    chk.appendChild(el('h2', { text: 'نشاط التحقق' }));
    if (P.checkDone(x.id)) chk.appendChild(el('p', { class: 'status ok', text: 'أكملتِ هذا النشاط من قبل، ويمكنكِ إعادته.' }));
    var holder = el('div');
    chk.appendChild(holder);
    var navHolder = el('div');
    A.render(holder, x.check, { mode: 'check', onAnswer: function (ok) { if (ok) { P.markCheck(x.id); } } });
    main.appendChild(chk);
    if (teacherMode) main.appendChild(teacherBlock(x, true));
    var nav = el('div', { class: 'actions spread' });
    if (idx > 0) nav.appendChild(link('btn secondary', '#/lesson/' + list[idx - 1].id, 'الخبرة السابقة', ICONS.back));
    else nav.appendChild(link('btn secondary', '#/unit/' + u.id, 'صفحة الوحدة', ICONS.back));
    if (idx < list.length - 1) nav.appendChild(link('btn green', '#/lesson/' + list[idx + 1].id, 'الخبرة التالية', ICONS.next));
    else nav.appendChild(link('btn green', '#/game/' + gameByUnit[u.id].id, 'إلى لعبة الوحدة', ICONS.next));
    navHolder.appendChild(nav);
    main.appendChild(navHolder);
  };

  R.game = function (gid) {
    var g = D.games.filter(function (y) { return y.id === gid; })[0];
    if (!g) return R.notFound();
    var u = unitById[g.unit];
    header('لعبة: ' + g.title, unitName(u), '#/unit/' + u.id);
    var wrap = el('div');
    main.appendChild(wrap);
    function intro() {
      wrap.innerHTML = '';
      var best = P.game(g.id);
      var c = el('div', { class: 'card' }, [
        el('h1', { tabindex: '-1', text: g.title }),
        el('p', { class: 'goal', text: 'هدف اللعبة: ' + g.goal }),
        el('h3', { text: 'كيف ألعب؟' }),
        el('ol', {}, g.howto.map(function (s) { return el('li', { text: s }); })),
        el('p', { class: 'src', text: 'لا يوجد وقت محدد — خذي وقتك. ' + pagesText(g.pages) })
      ]);
      if (best) c.appendChild(el('p', { class: 'status ok', text: 'أفضل نتيجة سابقة: ' + best.best + ' من ' + best.max }));
      var b = iconBtn('btn coral', 'ابدئي اللعب', ICONS.play, function () { if (b.disabled) return; b.disabled = true; play(); }, { 'data-act': 'play' });
      c.appendChild(el('div', { class: 'actions' }, [b, link('btn secondary', '#/unit/' + u.id, 'العودة إلى الوحدة', ICONS.back)]));
      wrap.appendChild(c);
    }
    function play() {
      wrap.innerHTML = '';
      var finished = false;
      var h = G.start(wrap, g, function (score, max) {
        if (finished) return; finished = true;
        if (h && h.stop) h.stop();
        var rec = P.recordGame(g.id, score, max);
        result(score, max, rec);
      });
      cleanup = function () { if (h && h.stop) h.stop(); };
      window.scrollTo(0, 0);
    }
    function result(score, max, rec) {
      wrap.innerHTML = '';
      var c = el('div', { class: 'card result', 'data-result': score + '/' + max }, [
        U.img(IMG('fig-wave'), 'طالبة سعيدة تلوّح'),
        el('h1', { tabindex: '-1', text: 'انتهت اللعبة!' }),
        el('div', { class: 'score-big', text: score + ' من ' + max }),
        stars(score, max),
        el('p', { text: encourage(score, max) }),
        el('p', { class: 'src', text: 'أفضل نتيجة: ' + rec.best + ' من ' + rec.max + ' — عدد مرات اللعب: ' + rec.plays })
      ]);
      var again = iconBtn('btn coral', 'العبي مرة أخرى', ICONS.redo, function () { if (again.disabled) return; again.disabled = true; play(); }, { 'data-act': 'replay' });
      c.appendChild(el('div', { class: 'actions', style: 'justify-content:center' }, [again, link('btn green', '#/quiz/' + quizByUnit[u.id].id, 'اختبار الوحدة', ICONS.next), link('btn secondary', '#/unit/' + u.id, 'العودة إلى الوحدة', ICONS.back)]));
      wrap.appendChild(c);
      c.querySelector('h1').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    intro();
  };

  R.quiz = function (qid) {
    var q = D.quizzes.filter(function (y) { return y.id === qid; })[0];
    if (!q) return R.notFound();
    var u = unitById[q.unit];
    header('اختبار ' + u.title, unitName(u), '#/unit/' + u.id);
    var wrap = el('div');
    main.appendChild(wrap);
    function intro() {
      wrap.innerHTML = '';
      var best = P.quiz(q.id);
      var types = {};
      q.questions.forEach(function (x) { types[A.TYPE_NAMES[x.type]] = 1; });
      var c = el('div', { class: 'card' }, [
        el('h1', { tabindex: '-1', text: 'اختبار ' + u.title }),
        el('p', { text: 'عدد الأسئلة: ' + q.questions.length + ' — أنواعها: ' + Object.keys(types).join('، ') + '.' }),
        el('p', { text: 'أجيبي عن كل سؤال، وستعرفين الإجابة الصحيحة بعد المحاولة. لا يوجد وقت محدد.' })
      ]);
      if (best) c.appendChild(el('p', { class: 'status ok', text: 'أفضل نتيجة سابقة: ' + best.best + ' من ' + best.max }));
      var b = iconBtn('btn coral', 'ابدئي الاختبار', ICONS.play, function () { if (b.disabled) return; b.disabled = true; run(); }, { 'data-act': 'start-quiz' });
      var acts = el('div', { class: 'actions' }, [b]);
      if (teacherMode) acts.appendChild(iconBtn('btn yellow', 'مفتاح الإجابات (للمعلمة)', ICONS.teacher, review, { 'data-act': 'key' }));
      acts.appendChild(link('btn secondary', '#/unit/' + u.id, 'العودة إلى الوحدة', ICONS.back));
      c.appendChild(acts);
      wrap.appendChild(c);
    }
    function review() {
      wrap.innerHTML = '';
      wrap.appendChild(el('h1', { tabindex: '-1', text: 'مفتاح إجابات ' + u.title }));
      q.questions.forEach(function (x, i) {
        var box = el('div', { class: 'block' }, [el('p', { class: 'src', text: 'السؤال ' + (i + 1) + ' — ' + A.TYPE_NAMES[x.type] + ' — ' + pagesText(x.p) })]);
        A.render(box, x, { mode: 'review' });
        wrap.appendChild(box);
      });
      wrap.appendChild(el('div', { class: 'actions' }, [iconBtn('btn secondary', 'رجوع', ICONS.back, intro)]));
    }
    function run() {
      var i = 0, score = 0, log = [];
      function show() {
        wrap.innerHTML = '';
        var x = q.questions[i];
        var head = el('div', { class: 'quiz-head' }, [el('h1', { tabindex: '-1', style: 'font-size:1.2rem;margin:0', text: 'السؤال ' + (i + 1) + ' من ' + q.questions.length }), el('span', { class: 'pill', text: A.TYPE_NAMES[x.type] })]);
        wrap.appendChild(head);
        wrap.appendChild(progressBar(i, q.questions.length, 'الأسئلة المُجابة'));
        var holder = el('div', { class: 'block' });
        wrap.appendChild(holder);
        var answeredOnce = false;
        A.render(holder, x, { mode: 'quiz', onAnswer: function (ok) {
          if (answeredOnce) return; answeredOnce = true;
          if (ok) score++;
          log.push(ok);
          var last = i === q.questions.length - 1;
          var used = false;
          var nb = iconBtn('btn green', last ? 'عرض النتيجة' : 'السؤال التالي', ICONS.next, function () {
            if (used) return; used = true; nb.disabled = true;
            if (last) finish(); else { i++; show(); window.scrollTo(0, 0); }
          }, { 'data-act': 'next-q' });
          holder.appendChild(el('div', { class: 'actions' }, [nb]));
          nb.focus({ preventScroll: true });
        } });
        var f = wrap.querySelector('h1'); if (f) f.focus({ preventScroll: true });
      }
      function finish() {
        var max = q.questions.length;
        var rec = P.recordQuiz(q.id, score, max);
        wrap.innerHTML = '';
        var c = el('div', { class: 'card result', 'data-result': score + '/' + max }, [
          U.img(IMG('fig-wave'), 'طالبة سعيدة تلوّح'),
          el('h1', { tabindex: '-1', text: 'نتيجتكِ' }),
          el('div', { class: 'score-big', text: score + ' من ' + max }),
          stars(score, max),
          el('p', { text: encourage(score, max) }),
          el('p', { class: 'src', text: 'أفضل نتيجة: ' + rec.best + ' من ' + rec.max + ' — عدد المحاولات: ' + rec.attempts })
        ]);
        var again = iconBtn('btn coral', 'أعيدي الاختبار', ICONS.redo, function () { if (again.disabled) return; again.disabled = true; run(); }, { 'data-act': 'retry-quiz' });
        var idx = D.units.indexOf(u);
        var acts = el('div', { class: 'actions', style: 'justify-content:center' }, [again, link('btn secondary', '#/unit/' + u.id, 'العودة إلى الوحدة', ICONS.back)]);
        if (idx < D.units.length - 1) acts.appendChild(link('btn green', '#/unit/' + D.units[idx + 1].id, 'الوحدة التالية', ICONS.next));
        c.appendChild(acts);
        wrap.appendChild(c);
        var rv = el('div', { class: 'card block' }, [el('h2', { text: 'مراجعة الإجابات' })]);
        q.questions.forEach(function (x, k) {
          var ok = log[k];
          var it = el('div', { class: 'review-item ' + (ok ? 'ok' : 'no') });
          var t = el('p', {}, [el('span', { html: ok ? ICONS.check : ICONS.cross, style: 'display:inline-block;width:22px;height:22px;vertical-align:middle;margin-inline-end:6px' }), el('b', { text: (k + 1) + ') ' + x.q })]);
          it.appendChild(t);
          it.appendChild(el('p', { text: (ok ? 'إجابتكِ صحيحة. ' : 'الإجابة الصحيحة: ' + A.answerText(x) + '. ') + x.why }));
          rv.appendChild(it);
        });
        wrap.appendChild(rv);
        c.querySelector('h1').focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
      show();
    }
    intro();
  };

  R.progress = function () {
    header('تقدّمي', 'النتائج والنجوم', '#/home');
    main.appendChild(h1('تقدّمي', IMG('star')));
    if (!P.available()) main.appendChild(note('sup', 'تنبيه', 'التخزين المحلي غير متاح؛ التقدم محفوظ مؤقتًا حتى إغلاق الصفحة فقط.'));
    var all = D.experiences.length, done = D.experiences.filter(function (x) { return P.checkDone(x.id); }).length;
    main.appendChild(progressBar(done, all, 'كل الخبرات المكتملة'));
    var wrapT = el('div', { class: 'table-wrap', style: 'margin-top:14px' });
    var t = el('table', {}, [el('thead', {}, [el('tr', {}, ['الوحدة', 'الخبرات', 'اللعبة', 'الاختبار'].map(function (h) { return el('th', { scope: 'col', text: h }); }))])]);
    var tb = el('tbody');
    D.units.forEach(function (u) {
      var st = unitStats(u.id);
      tb.appendChild(el('tr', { 'data-unit': u.id }, [
        el('th', { scope: 'row' }, [el('a', { href: '#/unit/' + u.id, text: u.title })]),
        el('td', { text: st.done + ' من ' + st.total }),
        el('td', { text: st.game ? st.game.best + ' من ' + st.game.max : 'لم تُلعب بعد' }),
        el('td', { text: st.quiz ? st.quiz.best + ' من ' + st.quiz.max : 'لم يُحل بعد' })
      ]));
    });
    t.appendChild(tb); wrapT.appendChild(t); main.appendChild(wrapT);
    main.appendChild(note('info', 'الخصوصية', 'لا نجمع أي اسم أو بيانات شخصية. التقدم محفوظ على هذا الجهاز فقط، ولا يُرسل إلى أي مكان.'));
    var reset = iconBtn('btn coral', 'إعادة ضبط التقدم', ICONS.redo, function () {
      modal('إعادة ضبط التقدم', 'سيُمسح كل التقدم والنتائج المحفوظة على هذا الجهاز. هل أنتِ متأكدة؟', 'نعم، امسحي التقدم', function () { P.reset(); toast('تم مسح التقدم.'); route(); });
    }, { 'data-act': 'reset' });
    main.appendChild(el('div', { class: 'actions' }, [reset]));
  };

  R.teacher = function (uid) {
    if (uid) return teacherUnit(uid);
    header('دليل المعلمة', 'وضع المعلمة ومفاتيح الإجابات', '#/home');
    main.appendChild(h1('دليل المعلمة', IMG('teacher')));
    var c = el('div', { class: 'card' });
    c.appendChild(el('p', { text: 'وضع المعلمة يُظهر ملاحظات المصدر التفصيلية وإجابات أنشطة التحقق في صفحات الخبرات، ويتيح عرض مفتاح إجابات كل اختبار.' }));
    var tg = iconBtn('btn ' + (teacherMode ? 'secondary' : 'green'), teacherMode ? 'إيقاف وضع المعلمة' : 'تفعيل وضع المعلمة', ICONS.teacher, function () {
      if (teacherMode) stopTeacher(); else askTeacher();
    }, { 'data-act': 'teacher-toggle', 'aria-pressed': teacherMode ? 'true' : 'false' });
    c.appendChild(el('div', { class: 'actions' }, [tg]));
    c.appendChild(el('p', { class: 'src', text: 'الحالة الآن: ' + (teacherMode ? 'وضع المعلمة مفعّل.' : 'وضع الطالبة.') + ' يعود وضع الطالبة تلقائيًا عند إغلاق المتصفح.' }));
    c.appendChild(note('info', 'تنبيه مهم', 'وضع المعلمة وسيلة تنظيمية لإخفاء المفاتيح والملاحظات عن واجهة الطالبة، وليس نظام حماية أو تشفير؛ فملفات المنصة محلية ويمكن فحصها تقنيًا. أوقفي وضع المعلمة قبل تسليم الجهاز للطالبات.'));
    main.appendChild(c);
    var s = el('div', { class: 'card block' }, [
      el('h2', { text: 'إرشادات السلامة للمعلمة' }),
      el('ul', {}, [
        'تنفيذ الأنشطة في مكان واسع وآمن خالٍ من العوائق، مع مسافات كافية بين الطالبات.',
        'إيقاف النشاط فورًا عند الشعور بألم أو دوار أو تعب شديد.',
        'لا صعود لسلم أو قاعدة مرتفعة إلا بأدوات مثبتة وتحت إشراف مباشر.',
        'مهارات الدفاع عن النفس (اللكمات والركلات والصدّات والسقطات) للتعرّف فقط في المنصة، ولا تُمارَس إلا في حصة منظمة تحت إشراف معلمة مؤهلة، ودون أي تلامس أو أداء على زميلة.',
        'المعلومات الصحية التفصيلية في ملاحظات المعلمة منقولة من المصدر كما وردت؛ راجعي ملف SOURCE_ISSUES.md قبل عرضها.'
      ].map(function (x) { return el('li', { text: x }); }))
    ]);
    main.appendChild(s);
    main.appendChild(el('div', { class: 'card block' }, [
      el('h2', { text: 'أهداف المادة للصف الأول (ص2 من المصدر)' }),
      el('ul', {}, D.objectives.map(function (x) { return el('li', { text: x }); })),
      el('p', { class: 'src', text: 'ملاحظة: الهدف الأخير (تقدير الرياضيين السعوديين البارزين) لا تذكر صفحات المصدر أسماء رياضيين له (ص76 تذكر تأسيس الاتحاد السعودي للجودو فقط)، لذلك لم يُضَف محتوى من خارج المصدر.' })
    ]));
    main.appendChild(el('h2', { text: 'مفاتيح الإجابات حسب الوحدة', style: 'margin-top:16px' }));
    if (!teacherMode) { main.appendChild(el('p', { class: 'src', 'data-keys': 'hidden', text: 'تظهر مفاتيح الإجابات وملاحظات المعلمة بعد تفعيل وضع المعلمة.' })); return; }
    var g = el('div', { class: 'grid', 'data-keys': 'shown' });
    D.units.forEach(function (u) { g.appendChild(tile('#/teacher/' + u.id, u.icon, u.title, expByUnit[u.id].length + ' خبرات — ' + quizByUnit[u.id].questions.length + ' أسئلة', null, '', String(u.num))); });
    main.appendChild(g);
  };
  function teacherUnit(uid) {
    var u = unitById[uid];
    if (!u) return R.notFound();
    if (!teacherMode) {
      header('دليل المعلمة: ' + u.title, 'يتطلب وضع المعلمة', '#/teacher');
      main.appendChild(h1('دليل المعلمة — ' + u.title, u.icon));
      main.appendChild(el('div', { class: 'card', 'data-keys': 'hidden' }, [el('p', { text: 'هذه الصفحة تعرض مفاتيح الإجابات وملاحظات المصدر، وتظهر بعد تفعيل وضع المعلمة فقط.' }), el('div', { class: 'actions' }, [iconBtn('btn green', 'تفعيل وضع المعلمة', ICONS.teacher, askTeacher, { 'data-act': 'teacher-toggle' })])]));
      return;
    }
    header('دليل المعلمة: ' + u.title, pagesText(u.pages), '#/teacher');
    main.appendChild(h1('دليل المعلمة — ' + u.title, u.icon));
    expByUnit[uid].forEach(function (x, i) {
      var c = el('div', { class: 'card block' }, [el('h2', { text: (i + 1) + ') ' + x.title + (x.subtitle ? ' ' + x.subtitle : '') }), el('p', { class: 'goal', text: x.goal })]);
      c.appendChild(teacherBlock(x, true));
      main.appendChild(c);
    });
    var g = gameByUnit[uid];
    main.appendChild(el('div', { class: 'card block' }, [el('h2', { text: 'اللعبة: ' + g.title }), el('p', { text: g.goal }), el('ol', {}, g.howto.map(function (s) { return el('li', { text: s }); })), el('p', { class: 'src', text: pagesText(g.pages) })]));
    var q = quizByUnit[uid];
    var qc = el('div', { class: 'card block' }, [el('h2', { text: 'مفتاح إجابات الاختبار' })]);
    var ol = el('ol');
    q.questions.forEach(function (x) { ol.appendChild(el('li', {}, [el('span', { text: x.q + ' — ' }), el('span', { class: 'key-ans', text: A.answerText(x) }), el('span', { class: 'src', text: ' (' + pagesText(x.p) + ')' })])); });
    qc.appendChild(ol);
    main.appendChild(qc);
  }

  R.info = function () {
    header('الاستخدام والسلامة', 'معلومات مهمة', '#/home');
    main.appendChild(h1('الاستخدام والسلامة', IMG('safety')));
    main.appendChild(el('div', { class: 'card' }, [
      el('h2', { text: 'كيف أستخدم المنصة؟' }),
      el('ol', {}, ['اختاري القسم ثم الوحدة.', 'اقرئي الخبرة وانظري إلى الصورة، ثم حلّي نشاط التحقق.', 'العبي لعبة الوحدة.', 'حلّي اختبار الوحدة، ويمكنكِ إعادته.', 'زر «رجوع» يعيدكِ خطوة، وزر «الرئيسية» يعيدكِ إلى البداية.'].map(function (x) { return el('li', { text: x }); }))
    ]));
    main.appendChild(el('div', { class: 'card block' }, [
      el('h2', { text: 'قواعد السلامة' }),
      note('safe', 'تنبيه سلامة عام', 'نتحرك في مكان واسع وآمن بعيدًا عن الأثاث والزميلات.'),
      note('safe', 'تنبيه سلامة عام', 'إذا شعرتِ بألم أو دوار فتوقفي فورًا وأخبري المعلمة.'),
      note('sup', 'بإشراف المعلمة', 'لا نصعد سلمًا أو قاعدة مرتفعة إلا بوجود المعلمة وأدوات مثبتة.'),
      note('safe', 'الدفاع عن النفس', D.MD_NOTE)
    ]));
    main.appendChild(el('div', { class: 'card block' }, [
      el('h2', { text: 'الخصوصية والعمل دون إنترنت' }),
      el('ul', {}, ['تعمل المنصة دون إنترنت بعد فتح ملف index.html.', 'لا تطلب اسمًا أو بريدًا أو أي بيانات شخصية.', 'يُحفظ التقدم على هذا الجهاز فقط، ويمكن مسحه من صفحة «تقدّمي».', 'لا توجد أصوات تعمل تلقائيًا.'].map(function (x) { return el('li', { text: x }); }))
    ]));
    main.appendChild(el('div', { class: 'card block' }, [
      el('h2', { text: 'عن المحتوى' }),
      el('p', { text: 'المحتوى مأخوذ من ملف «الخبرات التعليمية — الصف الأول الابتدائي» للتربية البدنية والدفاع عن النفس (111 صفحة). الصور رسوم أصلية مبسطة أُعدّت للمنصة، ولا تتضمن صورًا حقيقية لأطفال.' }),
      el('p', { class: 'src', text: 'الإصدار ' + D.version })
    ]));
  };

  R.notFound = function () {
    header('الصفحة غير موجودة', '', '#/home');
    main.appendChild(h1('لم نجد هذه الصفحة'));
    main.appendChild(el('div', { class: 'actions' }, [link('btn', '#/home', 'العودة إلى الرئيسية', ICONS.home)]));
  };

  /* ---------- وضع المعلمة: تأكيد قبل التفعيل، وإيقاف ظاهر دائمًا أثناء تفعيله ---------- */
  function setTeacher(on) {
    teacherMode = on;
    try { window.sessionStorage.setItem('pe-teacher', on ? '1' : '0'); } catch (e) { /* تجاهل */ }
    applyMode(); route();
  }
  function askTeacher() {
    modal('تفعيل وضع المعلمة', 'هذا الوضع مخصص للمعلمة: يعرض ملاحظات المصدر ومفاتيح إجابات الأنشطة والاختبارات. هل تريدين تفعيله؟', 'نعم، فعّلي وضع المعلمة', function () { setTeacher(true); toast('تم تفعيل وضع المعلمة.'); });
  }
  function stopTeacher() { setTeacher(false); toast('تم إيقاف وضع المعلمة.'); }

  /* ---------- الموجّه ---------- */
  function applyMode() {
    document.body.classList.toggle('teacher-on', teacherMode);
    var b = document.getElementById('teacher-bar');
    if (b) b.hidden = !teacherMode;
  }
  document.getElementById('btn-teacher-off').addEventListener('click', stopTeacher);
  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { /* تجاهل */ } cleanup = null; }
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    main.innerHTML = '';
    if (!parts.length) parts = [P.seenWelcome() ? 'home' : 'welcome'];
    var name = parts[0], arg = parts[1];
    var fn = { welcome: R.welcome, home: R.home, sections: R.sections, section: R.section, unit: R.unit, lesson: R.lesson, game: R.game, quiz: R.quiz, progress: R.progress, teacher: R.teacher, info: R.info }[name];
    (fn || R.notFound)(arg);
    main.setAttribute('data-route', name);
    homeBtn.hidden = name === 'home' || name === 'welcome';
    window.scrollTo(0, 0);
    var f = main.querySelector('h1');
    if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
  }
  backBtn.addEventListener('click', function () { var t = backBtn.getAttribute('data-href'); if (t) location.hash = t; });
  homeBtn.addEventListener('click', function () { location.hash = '#/home'; });
  window.addEventListener('hashchange', route);
  applyMode();
  route();
})();
