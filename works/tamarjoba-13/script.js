/* ==========================================================================
   TAMARJOBA 13 — script.js (правки школы №3, 30.11.2026)
   1. Сменный баннер первого экрана из promo.js
   2. Кнопка-приветствие со звуком («Нажимай и учи первые слова»)
   3. Окна по центру: тест, форматы, видеокурсы, гражданство, дети, педагог, магазин
   4. Карусель отзывов
   5. Форма записи, свои выпадающие списки
   6. Меню-бургер, мягкое появление блоков, отклик света на карточках
   ========================================================================== */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phoneMq = window.matchMedia('(max-width: 720px)');

  /* --------------------------------------------------------------------------
     Мягкий синтезатор Web Audio для карточек букв и игры
     -------------------------------------------------------------------------- */
  var audioCtx = null;
  function playTone(freq, duration, type) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq || 440, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (duration || 0.22));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (duration || 0.22));
    } catch (e) {}
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* --------------------------------------------------------------------------
     1. СМЕННЫЙ БАННЕР ПЕРВОГО ЭКРАНА (данные — promo.js)
        Слайд с полем video на телефоне играет ролик (на компьютере он не грузится).
        Два слайда и больше — смена раз в 6 секунд; на паузе при наведении, в фоне и вне экрана.
     -------------------------------------------------------------------------- */
  var promoFrame = document.getElementById('tja-promo-frame');
  var promoDots = document.getElementById('tja-promo-dots');
  var promoData = (window.TJA_PROMO && window.TJA_PROMO.length) ? window.TJA_PROMO : null;
  var promoSlides = [];
  var promoIdx = 0, promoTimer = null, promoHover = false, promoVisible = true;

  function setPromo(idx) {
    promoIdx = (idx + promoSlides.length) % promoSlides.length;
    for (var i = 0; i < promoSlides.length; i++) {
      var on = i === promoIdx;
      promoSlides[i].node.classList.toggle('is-on', on);
      promoSlides[i].node.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (promoSlides[i].dot) {
        promoSlides[i].dot.classList.toggle('is-on', on);
        promoSlides[i].dot.setAttribute('aria-current', on ? 'true' : 'false');
      }
      var v = promoSlides[i].video;
      if (v) { if (on && phoneMq.matches && !reducedMotion) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }
    }
  }
  function promoTick() {
    if (promoSlides.length < 2 || promoHover || !promoVisible || document.hidden || reducedMotion) return;
    setPromo(promoIdx + 1);
  }

  if (promoFrame && promoData) {
    promoFrame.innerHTML = '';
    for (var pi = 0; pi < promoData.length; pi++) {
      (function (d, i) {
        var slide = el('div', 'tja-promo__slide');
        var hasVideo = !!(d.video && phoneMq.matches);
        if (d.video) slide.classList.add('tja-promo__slide--video');
        var img = document.createElement('img');
        img.src = d.img;
        img.alt = d.alt || '';
        img.width = d.w || 1200; img.height = d.h || 1000; img.decoding = 'async';
        if (i === 0) img.setAttribute('fetchpriority', 'high'); else img.loading = 'lazy';
        slide.appendChild(img);
        var video = null;
        if (hasVideo) {
          video = document.createElement('video');
          video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
          video.setAttribute('aria-hidden', 'true');
          if (d.poster) video.poster = d.poster;
          if (!reducedMotion) {
            video.src = d.video;
            video.defaultPlaybackRate = 0.8;
            video.playbackRate = 0.8;
            video.addEventListener('loadedmetadata', function () { video.playbackRate = 0.8; });
          }
          slide.appendChild(video);
          document.documentElement.classList.add('tja-has-video');
        }
        if (d.title) {
          var card = el('div', 'tja-promo__card');
          card.appendChild(el('strong', 'tja-promo__title', d.title));
          if (d.text) card.appendChild(el('p', 'tja-promo__text', d.text));
          if (d.button) {
            var btn = el('a', 'tja-cta tja-cta--red tja-promo__btn', d.button);
            btn.href = d.link || '#contacts';
            if (/^https?:/.test(btn.href) && btn.href.indexOf(location.origin) !== 0) { btn.target = '_blank'; btn.rel = 'noopener'; }
            card.appendChild(btn);
          }
          slide.appendChild(card);
        }
        promoFrame.appendChild(slide);
        var rec = { node: slide, video: video, dot: null };
        if (promoData.length > 1 && promoDots) {
          var dot = el('button', 'tja-promo__dot');
          dot.type = 'button';
          dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
          dot.addEventListener('click', function () { setPromo(i); });
          promoDots.appendChild(dot);
          rec.dot = dot;
        }
        promoSlides.push(rec);
      })(promoData[pi], pi);
    }
    setPromo(0);
    if (promoSlides.length > 1 && !reducedMotion) {
      promoTimer = setInterval(promoTick, 6000);
      promoFrame.addEventListener('pointerenter', function () { promoHover = true; });
      promoFrame.addEventListener('pointerleave', function () { promoHover = false; });
      promoFrame.addEventListener('focusin', function () { promoHover = true; });
      promoFrame.addEventListener('focusout', function () { promoHover = false; });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        promoVisible = en[0].isIntersecting;
        for (var s = 0; s < promoSlides.length; s++) {
          var v2 = promoSlides[s].video;
          if (!v2) continue;
          if (!promoVisible) v2.pause();
          else if (promoSlides[s].node.classList.contains('is-on') && phoneMq.matches && !reducedMotion) { var p2 = v2.play(); if (p2 && p2.catch) p2.catch(function () {}); }
        }
      }, { threshold: 0.15 }).observe(promoFrame);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) for (var s = 0; s < promoSlides.length; s++) if (promoSlides[s].video) promoSlides[s].video.pause();
    });
  }

  /* --------------------------------------------------------------------------
     2. КНОПКА-ПРИВЕТСТВИЕ გამარჯობა («Выучи первые слова»)
     -------------------------------------------------------------------------- */
  var helloBtn = document.getElementById('tja-hello-btn');
  var helloTr = document.getElementById('tja-hello-tr');
  var greetings = [
    { geo: 'გამარჯობა', tr: 'Гамарджоба · Здравствуйте!', freq: 523.25, audio: 'audio/gamarjoba.mp3?v=tamara1' },
    { geo: 'როგორ ხარ?', tr: 'Рогор хар · Как дела?', freq: 587.33, audio: 'audio/rogor-khar.mp3?v=tamara1' },
    { geo: 'მადლობა', tr: 'Мадлоба · Спасибо!', freq: 659.25, audio: 'audio/madloba.mp3?v=tamara1' },
    { geo: 'საქართველო', tr: 'Сакартвело · Грузия!', freq: 698.46, audio: 'audio/sakartvelo.mp3?v=tamara1' },
    /* 30.11: ещё 10 самых частых слов (слово Романа) */
    { geo: 'კი', tr: 'Ки · Да', freq: 523.25, audio: 'audio/ki.mp3?v=tamara1' },
    { geo: 'არა', tr: 'Ара · Нет', freq: 587.33, audio: 'audio/ara.mp3?v=tamara1' },
    { geo: 'გთხოვთ', tr: 'Гтховт · Пожалуйста', freq: 659.25, audio: 'audio/gtkhovt.mp3?v=tamara1' },
    { geo: 'არაფრის', tr: 'Арафрис · Не за что', freq: 698.46, audio: 'audio/arafris.mp3?v=tamara1' },
    { geo: 'ბოდიში', tr: 'Бодиши · Извините', freq: 523.25, audio: 'audio/bodishi.mp3?v=tamara1' },
    { geo: 'კარგად', tr: 'Каргад · Хорошо', freq: 587.33, audio: 'audio/kargad.mp3?v=tamara1' },
    { geo: 'რა ღირს?', tr: 'Ра гирс · Сколько стоит?', freq: 659.25, audio: 'audio/ra-ghirs.mp3?v=tamara1' },
    { geo: 'მიყვარხარ', tr: 'Миквархар · Люблю тебя', freq: 698.46, audio: 'audio/miqvarkhar.mp3?v=tamara1' },
    { geo: 'გაუმარჯოს!', tr: 'Гаумарджос · Будем здоровы!', freq: 523.25, audio: 'audio/gaumarjos.mp3?v=tamara1' },
    { geo: 'ნახვამდის', tr: 'Нахвамдис · До свидания!', freq: 587.33, audio: 'audio/nakhvamdis.mp3?v=tamara1' }
  ];
  // озвучка — временный голос Microsoft (ka-GE-EkaNeural, 04.11); потом заменить записью голоса Тамары с теми же именами файлов
  var greetIdx = 0, greetHeard = false, greetSound = null;
  function sayGreeting(item) {
    try {
      if (greetSound) greetSound.pause();
      greetSound = new Audio(item.audio);
      var p = greetSound.play();
      if (p && p.catch) p.catch(function () { playTone(item.freq, 0.26, 'triangle'); });
    } catch (err) { playTone(item.freq, 0.26, 'triangle'); }
  }
  if (helloBtn && helloTr) {
    helloBtn.addEventListener('click', function () {
      if (greetHeard) greetIdx = (greetIdx + 1) % greetings.length;
      greetHeard = true;
      var item = greetings[greetIdx];
      var geoSpan = helloBtn.querySelector('.tja-hello-btn__geo');
      if (geoSpan) geoSpan.textContent = item.geo;
      helloTr.textContent = item.tr;
      sayGreeting(item);
    });
  }

  // тексты педагогов — с их сайта tamarjoba.com (карточки преподавателей, demo/tamarjoba/_src/skachano/prepod-N.png)
  var TEACHER_DOSSIERS = {
    '1': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Виктория',
      lead: '«За любые наши труды нас ждёт хорошее вознаграждение».',
      photo: 'img/prepod-1.jpg?v=2',
      about: [
        'Люблю читать и развиваться, обожаю солнце и поэтому живу в солнечной Грузии.',
        'Я всегда в поиске нового, но в то же время предпочитаю старые устои.',
        'Любимая цитата: სწავლის ძირი მწარე არის, კენწეროში გატკბილდების.'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    },
    '2': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Нана Оболадзе',
      lead: '«Учитель может сделать только одно — указать дорогу».',
      photo: 'img/prepod-2.jpg?v=2',
      about: [
        'Люблю общаться с интересными людьми, рисовать и вообще заниматься творчеством. Стараюсь идти по жизни так, будто впереди всегда есть чему научиться.',
        'Если запастись терпением и проявить старание, то семена знания непременно дадут добрые всходы: «Учения корень горек, но плод сладок» (Леонардо да Винчи).'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    },
    '3': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Ануш',
      lead: '«Я преподаватель и филолог грузинского языка, трилингв».',
      photo: 'img/prepod-3.jpg',
      about: [
        'Мне нравится быть полезной и делиться знаниями. Стараюсь развиваться и получать всё больше знаний, вдохновляюсь хорошими людьми и солнцем.',
        'На изучение нового языка нужно терпение, и я с терпением всегда помогаю моим ученикам достигать намеченной цели — овладеть грузинским языком.',
        'На моих уроках всегда комфортно и интересно, а ещё вы найдёте все ответы на ваши вопросы о чудесном и древнем ქართული ენა.'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    },
    '4': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Элене Горадзе',
      lead: '«Стоит только поверить, что вы можете, — и вы уже на полпути к цели».',
      photo: 'img/prepod-4.jpg',
      about: [
        'Я люблю учить иностранные языки — говорю на пяти, читать книги, путешествовать и играть в волейбол.',
        'Люблю свою работу и общение с людьми: всегда можно узнать что-то новое и интересное. Хочу помочь вам изучать грузинский язык в приятной и дружелюбной обстановке.'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    },
    '9': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'София',
      lead: '«Никогда не поздно учиться новому».',
      photo: 'img/prepod-9.jpg',
      about: [
        'Я София — преподаватель грузинского языка. Специализируюсь на онлайн-преподавании, считаю, что онлайн-образование — лучшее, что может быть в жизни современного человека.',
        'Люблю свою работу, горю ей всем сердцем. Понимание, поддержка и мотивация учеников — моя сила! Увлекаюсь психологией, грузинскими танцами.'
      ],
      selectVal: 'Помогите выбрать формат',
      tiers: [],
      bullets: []
    },
    '10': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Тамара',
      lead: '«Отдавая — приобретаешь».',
      photo: 'img/prepod-10.jpg',
      about: [
        '10 лет в преподавании, включая университетскую практику, два высших образования и три языка — фундамент, который помогает мне объяснять всё просто, чётко и с любовью к делу.'
      ],
      selectVal: 'Помогите выбрать формат',
      tiers: [],
      bullets: []
    },
    '6': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Майя Горгошидзе',
      lead: '«Улыбчивость, оптимизм и энтузиазм — мои помощники на каждом занятии».',
      photo: 'img/prepod-6.jpg?v=2',
      about: [
        'Я грузинка со славянскими корнями. Люблю помогать ученикам в получении знаний, придавать больше уверенности в себе.',
        'На занятии создаю эмоционально комфортную обстановку, проявляю уважение к индивидуальности ученика и использую разные стратегии обучения.'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    },
    '7': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Инга',
      lead: '«Вы можете жить так, будто всё в этом мире является чудом».',
      photo: 'img/prepod-7.jpg?v=2',
      about: [
        'Есть два способа жить: вы можете жить так, как будто чудес не бывает, и вы можете жить так, как будто всё в этом мире является чудом.'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    },
    '8': {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: 'Нино',
      lead: '«Давайте говорить на грузинском вместе!»',
      photo: 'img/prepod-8.jpg?v=2',
      about: [
        'Я люблю общаться и знакомиться с новыми людьми, ценю доброжелательность и искренность в общении и дружбе.',
        'На моих уроках комфортно и очень интересно! Мы много говорим на грузинском с учениками — это самый важный и кратчайший путь к владению языком.'
      ],
      selectVal: 'Индивидуальные уроки',
      tiers: [],
      bullets: []
    }
  };

  /* --------------------------------------------------------------------------
     3г. МЕНЕДЖЕР ОКОН ДЕРЕВА: открытие по центру, закрытие крестиком, фоном, Esc и кнопкой «назад»,
         адрес #test открывает тест, #shop — магазин; остальные окна — по кнопкам «Подробнее»
     -------------------------------------------------------------------------- */
  var MODALS = {
    test: 'tja-m-test', shop: 'tja-m-shop',
    'fmt-live': 'tja-m-fmt-live', 'fmt-online': 'tja-m-fmt-online', 'fmt-indiv': 'tja-m-fmt-indiv', 'fmt-video': 'tja-m-fmt-video',
    'cit-print': 'tja-m-cit-print', 'cit-trainer': 'tja-m-cit-trainer', 'cit-pack': 'tja-m-cit-pack',
    'kids-prop': 'tja-m-kids-prop', 'kids-nino': 'tja-m-kids-nino'
  };
  var testStart = null, testStop = null; // подключает блок теста ниже
  var openStack = [];
  var lastTrigger = null;
  var skipPops = 0;
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e0) {}

  function focusables(root) {
    return root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
  }
  function stripHash() {
    if (location.hash && MODALS[location.hash.slice(1)]) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
  }
  function openModal(id, trigger, opts) {
    opts = opts || {};
    var mb = document.getElementById(id);
    if (!mb || !mb.hidden) return;
    lastTrigger = trigger || document.activeElement;
    mb.hidden = false;
    document.body.classList.add('is-modal-open');
    openStack.push(mb);
    mb._pushed = false;
    if (!opts.noPush) {
      try { history.pushState({ tja: 1 }, '', opts.hash ? '#' + opts.hash : location.href); mb._pushed = true; } catch (e) {}
    }
    var inner = mb.querySelector('.tja-modal');
    if (inner) inner.scrollTop = 0;
    mb.scrollTop = 0;
    var x = mb.querySelector('[data-close]');
    if (x) x.focus({ preventScroll: true });
    if (id === 'tja-m-test' && testStart) testStart();
    playTone(587.33, 0.16, 'sine');
  }
  function closeModal(mb, fromPop) {
    if (!mb || mb.hidden) return;
    mb.hidden = true;
    var k = openStack.indexOf(mb);
    if (k >= 0) openStack.splice(k, 1);
    if (!openStack.length) document.body.classList.remove('is-modal-open');
    if (mb.id === 'tja-m-test' && testStop) testStop();
    if (mb._pushed && !fromPop) { skipPops++; history.back(); }
    else if (!mb._pushed && !fromPop) stripHash();
    mb._pushed = false;
    if (lastTrigger && lastTrigger.focus) { try { lastTrigger.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closeAllModals() {
    var pushed = 0;
    while (openStack.length) {
      var mb = openStack.pop();
      if (mb._pushed) pushed++;
      mb._pushed = false;
      mb.hidden = true;
      if (mb.id === 'tja-m-test' && testStop) testStop();
    }
    document.body.classList.remove('is-modal-open');
    if (pushed) { skipPops++; history.go(-pushed); } else stripHash();
  }

  var mbs = document.querySelectorAll('.tja-mb');
  for (var mi = 0; mi < mbs.length; mi++) {
    (function (mb) {
      mb.addEventListener('mousedown', function (e) { if (e.target === mb) closeModal(mb); });
      var xs = mb.querySelectorAll('[data-close]');
      for (var xi = 0; xi < xs.length; xi++) xs[xi].addEventListener('click', function () { closeModal(mb); });
      mb.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var f = focusables(mb);
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    })(mbs[mi]);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openStack.length) { e.preventDefault(); closeModal(openStack[openStack.length - 1]); }
  });

  /* раскрывающийся список (программа A1) */
  var toggles = document.querySelectorAll('[data-toggle]');
  for (var tg = 0; tg < toggles.length; tg++) {
    toggles[tg].addEventListener('click', function (e) {
      var b = e.currentTarget, box = document.getElementById(b.getAttribute('data-toggle'));
      if (!box) return;
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      box.hidden = !open;
    });
  }

  function openByKey(key, trigger, opts) {
    var id = MODALS[key];
    if (!id) return false;
    closeMenu();
    opts = opts || {};
    opts.hash = key;
    openModal(id, trigger, opts);
    return true;
  }
  /* любая ссылка на #ключ окна открывает окно; кнопки data-open-modal — так же */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) {
      var key = a.getAttribute('href').slice(1);
      if (MODALS[key]) { e.preventDefault(); openByKey(key, a); return; }
    }
    var b = e.target.closest && e.target.closest('[data-open-modal]');
    if (b) { e.preventDefault(); openByKey(b.getAttribute('data-open-modal'), b); }
  });
  /* «назад» на телефоне закрывает верхнее окно; вперёд по адресу окна — открывает */
  window.addEventListener('popstate', function () {
    if (skipPops > 0) { skipPops--; return; }
    if (openStack.length) { closeModal(openStack[openStack.length - 1], true); return; }
    var k = location.hash.slice(1);
    if (MODALS[k]) openByKey(k, null, { noPush: true });
  });
  /* страница открыта по адресу окна: #test, #shop */
  /* отложено до конца скрипта: блок теста ниже ещё не подключил запуск, иначе окно теста открывалось пустым */
  setTimeout(function () {
    var k0 = location.hash.slice(1);
    if (MODALS[k0]) openByKey(k0, null, { noPush: true });
  }, 0);

  /* окно педагога */
  var drawerBadge = document.getElementById('tja-drawer-badge');
  var drawerTitle = document.getElementById('tja-drawer-title');
  var drawerLead = document.getElementById('tja-drawer-lead');
  var drawerTiers = document.getElementById('tja-drawer-tiers');
  var drawerList = document.getElementById('tja-drawer-list');
  var drawerBookBtn = document.getElementById('tja-drawer-book');
  var activeSelectValue = 'Индивидуальные уроки';

  /* карточка без записи в TEACHER_DOSSIERS (новые педагоги, добавленные только в HTML): окно строится из самой карточки */
  function dossierFromCard(card) {
    var img = card.querySelector('.tja-team-item__img');
    var nm = card.querySelector('.tja-team-item__name');
    var role = card.querySelector('.tja-team-item__role');
    return {
      badge: 'ПРЕПОДАВАТЕЛЬ TAMARJOBA',
      title: nm ? nm.textContent : '',
      lead: role ? role.textContent : '',
      photo: img ? img.getAttribute('src') : '',
      about: [],
      selectVal: 'Индивидуальные уроки'
    };
  }

  function openDossier(data, trigger) {
    if (!data) return;
    activeSelectValue = data.selectVal || 'Помогите выбрать формат';
    drawerBadge.textContent = data.badge || '';
    drawerTitle.textContent = data.title || '';
    drawerLead.textContent = data.lead || '';
    drawerLead.hidden = !data.lead;
    var aboutBox = document.getElementById('tja-drawer-about');
    var about = data.about || [];
    aboutBox.hidden = !about.length;
    var aboutText = document.getElementById('tja-drawer-text');
    var aboutPhoto = document.getElementById('tja-drawer-photo');
    if (data.photo) { aboutPhoto.src = data.photo; aboutPhoto.alt = data.title || ''; }
    aboutText.innerHTML = '';
    for (var ap = 0; ap < about.length; ap++) aboutText.appendChild(el('p', null, about[ap]));
    drawerTiers.innerHTML = '';
    drawerList.innerHTML = '';
    openModal('tja-m-drawer', trigger);
  }

  /* выбранное направление — в форму и прокрутка к контактам */
  function selectCourseAndScroll(courseValue) {
    closeAllModals();
    closeMenu();
    var selectEl = document.getElementById('tja-select-course');
    if (selectEl && courseValue) {
      for (var i2 = 0; i2 < selectEl.options.length; i2++) {
        if (selectEl.options[i2].value === courseValue) {
          selectEl.selectedIndex = i2;
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          break;
        }
      }
    }
    var bookSec = document.getElementById('contacts');
    if (bookSec) {
      setTimeout(function () {
        bookSec.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        var nameInp = document.getElementById('tja-inp-name');
        if (nameInp) setTimeout(function () { nameInp.focus({ preventScroll: true }); }, 600);
      }, 60);
    }
  }

  var teacherTriggers = document.querySelectorAll('[data-open-teacher]');
  for (var tt = 0; tt < teacherTriggers.length; tt++) {
    teacherTriggers[tt].addEventListener('click', function (e) {
      var card = e.currentTarget;
      openDossier(TEACHER_DOSSIERS[card.getAttribute('data-open-teacher')] || dossierFromCard(card), card);
    });
  }
  if (drawerBookBtn) drawerBookBtn.addEventListener('click', function () { selectCourseAndScroll(activeSelectValue); });
  var bookBtns = document.querySelectorAll('[data-book]');
  for (var bb = 0; bb < bookBtns.length; bb++) {
    bookBtns[bb].addEventListener('click', function (e) { selectCourseAndScroll(e.currentTarget.getAttribute('data-book')); });
  }

  /* ленты вбок: стрелки для компьютера (на телефоне лента листается пальцем) */
  var lentRoots = document.querySelectorAll('[data-lent-root]');
  for (var lr = 0; lr < lentRoots.length; lr++) {
    (function (root) {
      var track = root.querySelector('[data-lent-track]');
      var prev = root.querySelector('[data-lent="prev"]');
      var next = root.querySelector('[data-lent="next"]');
      if (!track || !prev || !next) return;
      function upd() {
        prev.disabled = track.scrollLeft < 4;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      }
      function go(dir) { track.scrollBy({ left: dir * Math.max(240, track.clientWidth * 0.7), behavior: reducedMotion ? 'auto' : 'smooth' }); }
      prev.addEventListener('click', function () { go(-1); });
      next.addEventListener('click', function () { go(1); });
      track.addEventListener('scroll', upd, { passive: true });
      window.addEventListener('resize', upd);
      upd();
    })(lentRoots[lr]);
  }

  /* кнопки WhatsApp с готовым текстом: «Узнать о пакете» */
  var waLinks = document.querySelectorAll('[data-wa]');
  for (var wl = 0; wl < waLinks.length; wl++) {
    waLinks[wl].href = 'https://wa.me/995551160580?text=' + encodeURIComponent(waLinks[wl].getAttribute('data-wa'));
  }

  /* «Магазин»: «Заказать» открывает WhatsApp школы с готовой фразой */
  var orderLinks = document.querySelectorAll('[data-order]');
  for (var ol = 0; ol < orderLinks.length; ol++) {
    orderLinks[ol].href = 'https://wa.me/995551160580?text=' + encodeURIComponent('Здравствуйте! Хочу заказать: ' + orderLinks[ol].getAttribute('data-order'));
  }

  /* --------------------------------------------------------------------------
     4. ОТЗЫВЫ: видеоотзывы и снимки переписки от школы (11.12), три текстовых — с сайта школы
     -------------------------------------------------------------------------- */
  var REVIEWS = [
    {
      author: 'Светлана',
      text: '«Вы доступно объясняете! Занятия каждый день держат в тонусе и погружают в язык. Я очень довольна, спасибо вам огромное!»'
    },
    {
      author: 'Алёна',
      text: '«Только закончила ваш курс A1. Информация подана настолько понятно и структурированно, что прогресс пошёл. Я уже два года учу грузинский, и этот курс — лучшее, что у меня было».'
    },
    {
      author: 'София',
      text: '«Занимаюсь ночами — по-другому не выходит. Уроки такие интересные, что жду возможности присесть за урок, как отдыха за сериалом».'
    }
  ];

  var revStage = document.getElementById('tja-rev-stage');
  var revCount = document.getElementById('tja-rev-count');
  var revBox = document.getElementById('tja-reviews-box');
  var revNodes = [];
  var revIdx = 0, revTimer = null, revHover = false, revVisible = true;
  if (revStage) {
    for (var r = 0; r < REVIEWS.length; r++) {
      var fig = el('figure', 'tja-rev');
      fig.appendChild(el('blockquote', null, REVIEWS[r].text));
      fig.appendChild(el('figcaption', null, REVIEWS[r].author));
      fig.setAttribute('aria-hidden', 'true');
      revStage.appendChild(fig);
      revNodes.push(fig);
    }
  }
  function showReview(idx) {
    if (!revNodes.length) return;
    var prev = revIdx;
    revIdx = (idx + revNodes.length) % revNodes.length;
    for (var n = 0; n < revNodes.length; n++) {
      var node = revNodes[n];
      node.classList.remove('is-out');
      if (n === revIdx) { node.classList.add('is-on'); node.setAttribute('aria-hidden', 'false'); }
      else {
        if (n === prev && prev !== revIdx && !reducedMotion) node.classList.add('is-out');
        node.classList.remove('is-on');
        node.setAttribute('aria-hidden', 'true');
      }
    }
    if (revCount) revCount.textContent = (revIdx + 1) + ' / ' + revNodes.length;
  }
  showReview(0);
  if (revBox && !reducedMotion && revNodes.length > 1) {
    revTimer = setInterval(function () { if (!revHover && revVisible && !document.hidden) showReview(revIdx + 1); }, 5500);
    revBox.addEventListener('pointerenter', function () { revHover = true; });
    revBox.addEventListener('pointerleave', function () { revHover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { revVisible = en[0].isIntersecting; }, { threshold: 0.2 }).observe(revBox);
  }


  /* видеоотзывы: играет только один, кнопка «смотреть» прячется во время показа */
  var vItems = document.querySelectorAll('.tja-vrev__item');
  var vVideos = [];
  for (var vi = 0; vi < vItems.length; vi++) {
    (function (item) {
      var v = item.querySelector('video'), b = item.querySelector('.tja-vrev__play');
      if (!v) return;
      vVideos.push(v);
      if (b) b.addEventListener('click', function () { v.controls = true; v.play(); });
      v.addEventListener('play', function () {
        item.classList.add('is-playing');
        for (var k = 0; k < vVideos.length; k++) if (vVideos[k] !== v) vVideos[k].pause();
      });
      v.addEventListener('pause', function () { item.classList.remove('is-playing'); });
      v.addEventListener('ended', function () { item.classList.remove('is-playing'); });
    })(vItems[vi]);
  }

  /* отзывы-картинки: окно просмотра со стрелками, свайпом и клавишами */
  var shotBtns = document.querySelectorAll('button.tja-shots__item');
  var lb = document.getElementById('tja-lb'), lbImg = document.getElementById('tja-lb-img'), lbCount = document.getElementById('tja-lb-count');
  var lbIdx = 0, lbLastFocus = null;
  function lbShow(i) {
    lbIdx = (i + shotBtns.length) % shotBtns.length;
    var src = shotBtns[lbIdx].querySelector('img').getAttribute('src').replace('-m.jpg', '.jpg');
    lbImg.src = src;
    if (lbCount) lbCount.textContent = (lbIdx + 1) + ' / ' + shotBtns.length;
  }
  function lbOpen(i) {
    if (!lb) return;
    lbLastFocus = document.activeElement;
    lbShow(i);
    lb.hidden = false;
    document.documentElement.classList.add('tja-lb-open');
    lb.querySelector('.tja-lb__close').focus();
  }
  function lbClose() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.documentElement.classList.remove('tja-lb-open');
    if (lbLastFocus) lbLastFocus.focus();
  }
  if (lb && shotBtns.length) {
    for (var sb = 0; sb < shotBtns.length; sb++) {
      (function (i) { shotBtns[i].addEventListener('click', function () { lbOpen(i); }); })(sb);
    }
    lb.querySelector('.tja-lb__close').addEventListener('click', lbClose);
    lb.querySelector('.tja-lb__nav--prev').addEventListener('click', function () { lbShow(lbIdx - 1); });
    lb.querySelector('.tja-lb__nav--next').addEventListener('click', function () { lbShow(lbIdx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      else if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    });
    var lbX = null;
    lb.addEventListener('touchstart', function (e) { lbX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (lbX === null) return;
      var dx = e.changedTouches[0].clientX - lbX; lbX = null;
      if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* акции и события: данные — в akcii.js, блок виден только если включён и есть карточки */
  (function () {
    var cfg = window.TJA_AKCII, sec = document.getElementById('akcii'), list = document.getElementById('tja-akcii-list');
    if (!cfg || !sec || !list || !cfg.pokazyvat) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var shown = 0;
    (cfg.spisok || []).forEach(function (a) {
      if (a.do) { var end = new Date(a.do + 'T23:59:59'); if (!isNaN(end) && end < today) return; }
      var card = el('article', 'tja-akc');
      if (a.metka) card.appendChild(el('span', 'tja-akc__tag', a.metka));
      card.appendChild(el('h3', 'tja-akc__title', a.zagolovok || ''));
      if (a.tekst) card.appendChild(el('p', 'tja-akc__text', a.tekst));
      if (a.knopka && a.ssylka) {
        var btn = el('a', 'tja-akc__btn', a.knopka);
        btn.href = a.ssylka;
        if (/^https?:/.test(a.ssylka)) { btn.target = '_blank'; btn.rel = 'noopener'; }
        btn.appendChild(el('span', 'tja-akc__arrow', '→'));
        card.appendChild(btn);
      }
      list.appendChild(card);
      shown++;
    });
    if (shown) { sec.hidden = false; list.classList.add('tja-akcii__list--n' + Math.min(shown, 3)); }
  })();

  /* --------------------------------------------------------------------------
     5. ФОРМА ЗАПИСИ (активация по чекбоксу, подтверждение на месте)
     -------------------------------------------------------------------------- */
  var consentChk = document.getElementById('tja-consent-chk');
  var submitBtn = document.getElementById('tja-submit-btn');
  var bookingForm = document.getElementById('tja-booking-form');
  var formOk = document.getElementById('tja-form-ok');
  if (consentChk) consentChk.addEventListener('change', function () {
    var kn = document.querySelectorAll('#tja-booking-form [data-kanal]');
    for (var k = 0; k < kn.length; k++) kn[k].disabled = !consentChk.checked;
  });
  /* 14.12 (слово школы): школа сама не связывается — форма открывает WhatsApp или Telegram с готовым сообщением */
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = ((document.getElementById('tja-inp-name') || {}).value || '').trim();
      var courseVal = (document.getElementById('tja-select-course') || {}).value || 'Помогите выбрать формат';
      var text = 'Здравствуйте!' + (nameVal ? ' Меня зовут ' + nameVal + '.' : '') + ' Хочу записаться: ' + courseVal + '.';
      var tg = e.submitter && e.submitter.getAttribute('data-kanal') === 'tg';
      if (tg) {
        try { navigator.clipboard.writeText(text); } catch (er) {}
        window.open('https://t.me/tamarjobasales', '_blank', 'noopener');
        if (formOk) { formOk.hidden = false; formOk.textContent = 'Сообщение скопировано — вставьте его в чат Telegram и отправьте.'; }
      } else {
        window.open('https://wa.me/995551160580?text=' + encodeURIComponent(text), '_blank', 'noopener');
        if (formOk) formOk.hidden = true;
      }
      playTone(659.25, 0.3, 'triangle');
    });
  }

  /* --------------------------------------------------------------------------
     5б. ВЫПАДАЮЩИЕ СПИСКИ ФОРМЫ — СВОЙ СПИСОК ВМЕСТО СИСТЕМНОЙ ТАБЛИЦЫ (образец — .tja-pick из 9а)
     -------------------------------------------------------------------------- */
  var picks = [];
  function closeAllPicks(except) {
    for (var cp = 0; cp < picks.length; cp++) if (picks[cp] !== except) picks[cp].close(false);
  }
  var nativeSelects = document.querySelectorAll('.tja-form select.tja-input');
  for (var ns = 0; ns < nativeSelects.length; ns++) {
    (function (sel) {
      var wrap = document.createElement('div');
      wrap.className = 'tja-pick';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tja-pick__b';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      var val = document.createElement('span');
      val.className = 'tja-pick__v';
      btn.appendChild(val);
      var chev = document.createElement('span');
      chev.className = 'tja-pick__c';
      chev.setAttribute('aria-hidden', 'true');
      btn.appendChild(chev);
      var list = document.createElement('ul');
      list.className = 'tja-pick__list';
      list.setAttribute('role', 'listbox');
      list.tabIndex = -1;
      list.id = sel.id + '-list';
      btn.setAttribute('aria-controls', list.id);
      var lab = sel.closest('label');
      var labText = lab && lab.querySelector('.tja-field__label');
      if (labText) { labText.id = labText.id || sel.id + '-lbl'; list.setAttribute('aria-labelledby', labText.id); btn.setAttribute('aria-labelledby', labText.id + ' ' + sel.id + '-val'); }
      val.id = sel.id + '-val';
      var opts = [], cur = -1;
      for (var o = 0; o < sel.options.length; o++) {
        var li = document.createElement('li');
        li.className = 'tja-opt';
        li.id = sel.id + '-opt-' + o;
        li.setAttribute('role', 'option');
        li.textContent = sel.options[o].text;
        list.appendChild(li);
        opts.push(li);
      }
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(btn);
      wrap.appendChild(list);
      wrap.appendChild(sel);
      sel.classList.add('tja-pick__native');
      sel.tabIndex = -1;
      sel.setAttribute('aria-hidden', 'true');
      // label с select внутри открывал системный список по клику на подпись — теперь подпись ведёт к кнопке
      if (lab) lab.addEventListener('click', function (e) { if (e.target === labText) { e.preventDefault(); btn.focus(); } });

      function sync() {
        val.textContent = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
        for (var k = 0; k < opts.length; k++) opts[k].setAttribute('aria-selected', k === sel.selectedIndex ? 'true' : 'false');
      }
      function setCur(i) {
        cur = Math.max(0, Math.min(opts.length - 1, i));
        for (var k = 0; k < opts.length; k++) opts[k].classList.toggle('is-cur', k === cur);
        list.setAttribute('aria-activedescendant', opts[cur].id);
        var top = opts[cur].offsetTop, bot = top + opts[cur].offsetHeight;
        if (top < list.scrollTop) list.scrollTop = top - 6;
        else if (bot > list.scrollTop + list.clientHeight) list.scrollTop = bot - list.clientHeight + 6;
      }
      function open() {
        if (wrap.classList.contains('is-open')) return;
        closeAllPicks(api);
        wrap.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        setCur(sel.selectedIndex);
        list.focus({ preventScroll: true });
      }
      function close(back) {
        if (!wrap.classList.contains('is-open')) return;
        wrap.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        if (back) btn.focus({ preventScroll: true });
      }
      function choose(i) {
        if (i < 0 || !opts[i]) return;
        sel.selectedIndex = i;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        close(true);
        playTone(523.25, 0.12, 'sine');
      }
      var api = { close: close };
      picks.push(api);
      btn.addEventListener('click', function () { if (wrap.classList.contains('is-open')) close(true); else open(); });
      btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
      list.addEventListener('click', function (e) { var li = e.target.closest('.tja-opt'); if (li) choose(opts.indexOf(li)); });
      list.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowDown') { e.preventDefault(); setCur(cur + 1); }
        else if (k === 'ArrowUp') { e.preventDefault(); setCur(cur - 1); }
        else if (k === 'Home') { e.preventDefault(); setCur(0); }
        else if (k === 'End') { e.preventDefault(); setCur(opts.length - 1); }
        else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(cur); }
        else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
        else if (k === 'Tab') close(false);
      });
      sel.addEventListener('change', sync);
      sync();
    })(nativeSelects[ns]);
  }
  document.addEventListener('pointerdown', function (e) {
    if (!e.target.closest('.tja-pick')) closeAllPicks(null);
  });

  /* --------------------------------------------------------------------------
     6. МЕНЮ-БУРГЕР (телефон и узкий экран)
     -------------------------------------------------------------------------- */
  var header = document.getElementById('tja-header');
  var burger = document.getElementById('tja-burger');
  function closeMenu() {
    if (!header || !header.classList.contains('is-open')) return;
    header.classList.remove('is-open');
    document.documentElement.classList.remove('tja-menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
  }
  if (burger && header) {
    burger.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      document.documentElement.classList.toggle('tja-menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    header.addEventListener('click', function (e) {
      if (e.target.closest('.tja-panel a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    /* 23.11 слово Романа: меню не закрывается от прокрутки — только крестиком или касанием (не свайпом) по свободному месту.
       click после свайпа браузер не присылает, поэтому прокрутка меню не трогает. */
    document.addEventListener('click', function (e) { if (!e.target.closest('#tja-header')) closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1320) closeMenu(); });
  }

  /* 30.11: путь ученика — кружки краснеют по очереди только пока блок на экране */
  var stepsBox = document.querySelector('.tja-steps');
  if (stepsBox && !reducedMotion && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { stepsBox.classList.toggle('is-live', en[0].isIntersecting); }, { threshold: 0.3 }).observe(stepsBox);
  }

  /* 30.11: телефон — ленты «Форматы», «О школе», «Статьи» сами медленно едут вбок (туда и обратно);
     палец останавливает ход, через 3,5 с покоя лента едет дальше. Работает только пока лента на экране. */
  if (!reducedMotion && 'IntersectionObserver' in window) {
    var autoTracks = document.querySelectorAll('.tja-formats, #about [data-lent-track], .tja-blog, #tja-shots');
    for (var at = 0; at < autoTracks.length; at++) {
      (function (track) {
        var SPEED = 24; /* пикселей в секунду */
        var dir = 1, pos = 0, last = 0, raf = 0, visible = false, held = false, resumeT = 0;
        function max() { return track.scrollWidth - track.clientWidth; }
        function stop() {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          track.style.scrollSnapType = '';
        }
        function frame(t) {
          raf = 0;
          if (!visible || held || document.hidden || !phoneMq.matches || max() < 8 || track.querySelector('.is-playing')) { stop(); return; }
          var dt = Math.min(64, t - (last || t)); last = t;
          pos += dir * SPEED * dt / 1000;
          if (pos >= max()) { pos = max(); dir = -1; }
          else if (pos <= 0) { pos = 0; dir = 1; }
          track.scrollLeft = pos;
          raf = requestAnimationFrame(frame);
        }
        function start() {
          if (raf || !visible || held || !phoneMq.matches) return;
          track.style.scrollSnapType = 'none'; /* с «прилипанием» плавный ход невозможен */
          pos = track.scrollLeft; last = 0;
          raf = requestAnimationFrame(frame);
        }
        function hold() { held = true; clearTimeout(resumeT); stop(); }
        function release() { clearTimeout(resumeT); resumeT = setTimeout(function () { held = false; start(); }, 3500); }
        track.addEventListener('touchstart', hold, { passive: true });
        track.addEventListener('ended', function () { start(); }, true); /* видеоотзыв досмотрен — лента снова едет */
        track.addEventListener('touchend', release, { passive: true });
        track.addEventListener('touchcancel', release, { passive: true });
        track.addEventListener('wheel', function () { hold(); release(); }, { passive: true });
        document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); else stop(); }, { threshold: 0.35 }).observe(track);
      })(autoTracks[at]);
    }
  }

  /* --------------------------------------------------------------------------
     7. МЯГКОЕ ПОЯВЛЕНИЕ БЛОКОВ: прячем только то, что ниже экрана на момент загрузки
     -------------------------------------------------------------------------- */
  var rvs = document.querySelectorAll('.tja-rv');
  if ('IntersectionObserver' in window && !reducedMotion && rvs.length) {
    var vh = window.innerHeight;
    var below = [];
    for (var v = 0; v < rvs.length; v++) {
      if (rvs[v].getBoundingClientRect().top > vh * 0.95) below.push(rvs[v]);
    }
    if (below.length) {
      document.documentElement.classList.add('tja-reveal');
      var rvIo = new IntersectionObserver(function (en) {
        for (var q = 0; q < en.length; q++) {
          if (en[q].isIntersecting) { en[q].target.classList.add('is-in'); rvIo.unobserve(en[q].target); }
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
      for (var bi = 0; bi < rvs.length; bi++) {
        if (below.indexOf(rvs[bi]) < 0) rvs[bi].classList.add('is-in');
        else rvIo.observe(rvs[bi]);
      }
    }
  }

  /* --------------------------------------------------------------------------
     7б. ТЕСТ НА ЗНАНИЕ ЯЗЫКА: окно по центру (#tja-m-test), вопросы и уровни — test-data.js
         открывается кнопкой шапки и шагом 01 «Пути ученика», сразу с первого вопроса;
         итог ведёт на наши окна: онлайн-группы (со ступенью уровня), запись, индивидуальные, видеокурс
     -------------------------------------------------------------------------- */
  (function () {
    var T = window.TJA_TEST;
    var card = document.getElementById('tja-lvl');
    if (!T || !card || !T.parts) return;
    var quiz = document.getElementById('tja-lvl-quiz');
    var res = document.getElementById('tja-lvl-res');
    var P = T.parts;
    var pi = 0, qi = 0, partScore = 0, total = 0, answered = 0;
    var locked = false, active = false, timer = 0;
    var body, bar, cnt, partEl, skipBtn, built = false;

    function sizeTo(fn) {
      /* карточка плавно растёт: фиксируем старую высоту, меняем содержимое, едем к новой */
      var h0 = card.offsetHeight;
      card.style.height = h0 + 'px';
      fn();
      var h1 = card.scrollHeight;
      if (reducedMotion || h0 === h1) { card.style.height = ''; return; }
      void card.offsetHeight;
      card.style.height = h1 + 'px';
      var done = function () { card.style.height = ''; card.removeEventListener('transitionend', onEnd); };
      var onEnd = function (e) { if (e.target === card && e.propertyName === 'height') done(); };
      card.addEventListener('transitionend', onEnd);
      setTimeout(done, 700);
    }

    function build() {
      quiz.innerHTML = '';
      var top = el('div', 'tja-lvl__top');
      partEl = el('span', 'tja-lvl__part');
      cnt = el('span', 'tja-lvl__cnt');
      top.appendChild(partEl); top.appendChild(cnt);
      var track = el('div', 'tja-lvl__bar');
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-valuemin', '0');
      bar = el('i'); track.appendChild(bar);
      body = el('div', 'tja-lvl__qb');
      body.setAttribute('aria-live', 'polite');
      skipBtn = el('button', 'tja-lvl__skip', 'Пропустить');
      skipBtn.type = 'button';
      skipBtn.addEventListener('click', function () { answer(-1); });
      quiz.appendChild(top); quiz.appendChild(track); quiz.appendChild(body); quiz.appendChild(skipBtn);
      built = true;
    }

    function render(i) {
      var Qs = P[pi].questions, q = Qs[i], M = Qs.length;
      partEl.textContent = P[pi].name;
      cnt.textContent = 'Вопрос ' + (i + 1) + ' из ' + M;
      bar.style.width = (i / M * 100) + '%';
      bar.parentNode.setAttribute('aria-valuemax', String(M));
      bar.parentNode.setAttribute('aria-valuenow', String(i));
      body.innerHTML = '';
      body.appendChild(el('span', 'tja-lvl__task', q.title));
      if (q.q) {
        var ph = el('p', 'tja-lvl__q');
        ph.lang = 'ka';
        var chunks = q.q.split(/_{2,}/);
        for (var k = 0; k < chunks.length; k++) {
          ph.appendChild(document.createTextNode(chunks[k]));
          if (k < chunks.length - 1) ph.appendChild(el('span', 'tja-lvl__gap'));
        }
        body.appendChild(ph);
      }
      var list = el('div', 'tja-lvl__opts');
      for (var o = 0; o < q.options.length; o++) {
        var b = el('button', 'tja-lvl__opt', q.options[o]);
        b.type = 'button';
        if (/[Ⴀ-ჿ]/.test(q.options[o])) b.lang = 'ka'; else b.classList.add('is-ru');
        b.setAttribute('data-i', String(o));
        b.addEventListener('click', function (e) { answer(+e.currentTarget.getAttribute('data-i')); });
        list.appendChild(b);
      }
      body.appendChild(list);
      locked = false;
      skipBtn.disabled = false;
    }

    function answer(choice) {
      if (locked || !active) return;
      locked = true;
      skipBtn.disabled = true;
      var q = P[pi].questions[qi];
      var ok = choice === q.answer;
      answered++;
      if (ok) { partScore++; total++; }
      var opts = body.querySelectorAll('.tja-lvl__opt');
      for (var i = 0; i < opts.length; i++) {
        opts[i].disabled = true;
        if (i === q.answer) opts[i].classList.add('is-right');
        else if (i === choice) opts[i].classList.add('is-wrong');
        else opts[i].classList.add('is-dim');
      }
      if (choice >= 0) {
        var gaps = body.querySelectorAll('.tja-lvl__gap');
        var pieces = q.options[choice].split(/\s*\.\.\.\s*/);
        var fillIt = (gaps.length === 1 && pieces.length === 1) || (gaps.length > 1 && pieces.length === gaps.length);
        for (var g = 0; fillIt && g < gaps.length; g++) {
          gaps[g].textContent = pieces[g];
          gaps[g].classList.add('is-filled', ok ? 'is-right' : 'is-wrong');
        }
      }
      playTone(ok ? 659.25 : 220, 0.12, 'sine');
      timer = setTimeout(next, choice < 0 ? 350 : 900);
    }

    function next() {
      var M = P[pi].questions.length;
      qi++;
      bar.style.width = (qi / M * 100) + '%';
      if (qi >= M) { endPart(); return; }
      swap(function () { render(qi); });
    }

    function swap(fn) {
      body.classList.add('is-out');
      timer = setTimeout(function () {
        fn();
        body.classList.remove('is-out');
        body.classList.add('is-in');
        setTimeout(function () { body.classList.remove('is-in'); }, 400);
      }, reducedMotion ? 0 : 220);
    }

    function endPart() {
      var M = P[pi].questions.length;
      if (partScore >= T.passMin && pi < P.length - 1) {
        var msg = 'Часть пройдена: ' + partScore + ' из ' + M + '. Дальше — ' + P[pi + 1].name;
        swap(function () {
          body.innerHTML = '';
          body.appendChild(el('p', 'tja-lvl__pass', msg));
          skipBtn.disabled = true;
          timer = setTimeout(function () {
            pi++; qi = 0; partScore = 0;
            measure();
            body.classList.add('is-in');
            setTimeout(function () { body.classList.remove('is-in'); }, 400);
          }, 1200);
        });
        return;
      }
      showResult(partScore >= T.passMin ? T.final : { name: P[pi].name, group: P[pi].group });
    }

    function measure() {
      /* карточка держит высоту самого высокого вопроса текущей части — окно не прыгает */
      quiz.style.minHeight = '';
      var keep = qi, mx = 0, Qs = P[pi].questions;
      for (var i = 0; i < Qs.length; i++) { render(i); mx = Math.max(mx, quiz.offsetHeight); }
      quiz.style.minHeight = mx + 'px';
      render(keep);
    }

    function start() {
      clearTimeout(timer);
      pi = 0; qi = 0; partScore = 0; total = 0; answered = 0; active = true;
      if (!built) build();
      card.style.height = '';
      res.hidden = true; quiz.hidden = false;
      card.setAttribute('data-state', 'quiz');
      measure();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (active && !quiz.hidden && qi === 0 && pi === 0 && !locked) { card.style.height = ''; measure(); }
        });
      }
    }
    function stop() { clearTimeout(timer); active = false; }
    testStart = start;
    testStop = stop;

    function lnk(cls, text, fn) {
      var b = el('button', cls, text);
      b.type = 'button';
      b.addEventListener('click', fn);
      return b;
    }

    /* ступень уровня в окне «Онлайн-группы»: рамка алым и метка «Ваш уровень» */
    function markStep(step) {
      var all = document.querySelectorAll('.tja-lv[data-step]');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-yours', all[i].getAttribute('data-step') === step);
    }

    function showResult(L) {
      active = false;
      var course = T.courses[L.group];
      var score = total, N = answered;
      sizeTo(function () {
        quiz.hidden = true; res.hidden = false;
        card.setAttribute('data-state', 'result');
        res.innerHTML = '';
        var R = 54, C = 2 * Math.PI * R;
        var ring = el('div', 'tja-lvl__ring');
        ring.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true"><circle class="tja-lvl__ring-bg" cx="64" cy="64" r="' + R + '"/><circle class="tja-lvl__ring-fg" cx="64" cy="64" r="' + R + '" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '" transform="rotate(-90 64 64)"/></svg>';
        ring.appendChild(el('b', null, score + '/' + N));
        res.appendChild(ring);
        var info = el('div', 'tja-lvl__info');
        info.appendChild(el('span', 'tja-lvl__tag', 'Тест завершён'));
        var h = el('h3', 'tja-lvl__level');
        h.appendChild(document.createTextNode('Ваш уровень: '));
        h.appendChild(el('em', null, L.name));
        info.appendChild(h);
        info.appendChild(el('p', 'tja-lvl__score', 'Результат: ' + score + ' из ' + N));
        info.appendChild(el('p', 'tja-lvl__text', course.text));
        var acts = el('div', 'tja-lvl__acts');
        acts.appendChild(lnk('tja-cta tja-cta--red', 'Перейти к курсу ' + L.group, function () { openByKey('fmt-online', null); markStep(course.step); }));
        acts.appendChild(lnk('tja-cta tja-cta--ghost', 'Записаться в группу ' + L.group, function () { selectCourseAndScroll('Онлайн-группы'); }));
        info.appendChild(acts);
        var more = el('div', 'tja-lvl__more');
        if (L.name === 'A1 часть 1') more.appendChild(lnk('tja-lvl__lnk', 'Начать с видеокурса «Алфавит»', function () { openByKey('fmt-video', null); }));
        more.appendChild(lnk('tja-lvl__lnk', 'Индивидуально', function () { openByKey('fmt-indiv', null); }));
        more.appendChild(lnk('tja-lvl__lnk', 'Пройти ещё раз', start));
        info.appendChild(more);
        res.appendChild(info);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          var fg = res.querySelector('.tja-lvl__ring-fg');
          if (fg) fg.setAttribute('stroke-dashoffset', (C * (1 - (N ? score / N : 0))).toFixed(1));
        }); });
      });
    }

    var rzT = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { if (active && !quiz.hidden && !locked) { card.style.height = ''; measure(); } }, 200);
    });
  })();

  /* --------------------------------------------------------------------------
     8. СВЕТОВОЙ ОТКЛИК (--mx, --my) только у карточки под курсором
     -------------------------------------------------------------------------- */
  if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
    var spotRaf = 0, spotEv = null;
    document.addEventListener('pointermove', function (e) {
      spotEv = e;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(function () {
        spotRaf = 0;
        var s = spotEv.target.closest && spotEv.target.closest('.tja-spot');
        if (!s) return;
        var rc = s.getBoundingClientRect();
        s.style.setProperty('--mx', (spotEv.clientX - rc.left) + 'px');
        s.style.setProperty('--my', (spotEv.clientY - rc.top) + 'px');
      });
    }, { passive: true });
  }
})();
