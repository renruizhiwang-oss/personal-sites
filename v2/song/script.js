/* =========================================================
   宋世绚 · v2 电影感作品集 — 交互脚本（原生 JS，0 依赖）
   1 开场背景轮播   2 光标跟随小猫   3 玻璃卡倾斜
   4 项目灯箱（右侧半屏） 5 拼贴视差   6 场景点导航
   7 进场显现       8 复制微信     9 顶栏状态
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobile = window.matchMedia('(max-width: 768px)');
  var mqTouch = window.matchMedia('(hover: none)');

  /* ---------------------------------------------- 1. 开场轮播 */
  (function heroCarousel() {
    var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hdot'));
    var indexEl = document.getElementById('heroIndex');
    if (!slides.length) return;

    var current = 0;
    var timer = null;
    var DELAY = 5600;

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === current); });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === current);
        d.setAttribute('aria-selected', k === current ? 'true' : 'false');
      });
      if (indexEl) indexEl.textContent = pad(current + 1);
    }

    function start() {
      stop();
      if (reduceMotion) return;
      timer = window.setInterval(function () {
        if (document.hidden) return;
        show(current + 1);
      }, DELAY);
    }

    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }

    dots.forEach(function (d, k) {
      d.addEventListener('click', function () {
        show(k);
        start();
      });
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    show(0);
    start();
  })();

  /* -------------------------------------------- 2. 光标小猫 */
  (function catFollow() {
    var cat = document.getElementById('cat');
    if (!cat) return;
    if (mqMobile.matches) return;

    var canFollow = !reduceMotion && !mqTouch.matches;

    /* 安全区起点：右下角，落在信息表下方、SCROLL 提示左侧 */
    var factsEl = document.querySelector('.hero__facts');
    var factsBottom = factsEl ? factsEl.getBoundingClientRect().bottom : window.innerHeight - 170;
    var x = window.innerWidth - 250;
    var y = Math.min(window.innerHeight - 42, Math.max(200, factsBottom + 62));
    var tx = x;
    var ty = y;
    var dir = 1;
    var lastX = x;
    var raf = null;
    var idleTimer = null;

    function place() {
      cat.style.transform =
        'translate3d(' + (x - 38).toFixed(1) + 'px,' + (y - 46).toFixed(1) + 'px,0) ' +
        'scaleX(' + dir + ') rotate(0deg)';
    }

    place();

    /* 进入页面：先在右下安全区淡入到 0.6，保持常驻存在感 */
    window.setTimeout(function () {
      cat.classList.add('is-live');
    }, 480);

    if (!canFollow) return;

    function toIdle() {
      cat.classList.remove('is-active');
      cat.classList.add('is-idle'); /* 0.45，永不归零 */
    }

    function loop() {
      var ease = 0.085;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      var vx = tx - lastX;
      lastX = tx;
      if (Math.abs(vx) > 1.2) dir = vx > 0 ? 1 : -1;
      var tilt = Math.max(-8, Math.min(8, -vx * 0.6));
      cat.style.transform =
        'translate3d(' + (x - 38).toFixed(1) + 'px,' + (y - 46).toFixed(1) + 'px,0) ' +
        'scaleX(' + dir + ') rotate(' + tilt.toFixed(2) + 'deg)';

      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) {
        raf = window.requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    function wake() {
      cat.classList.remove('is-idle');
      cat.classList.add('is-live', 'is-active');
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(toIdle, 2000);
    }

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      tx = e.clientX + 40;
      ty = e.clientY + 34;
      wake();
      if (!raf) raf = window.requestAnimationFrame(loop);
    }, { passive: true });

    window.addEventListener('pointerdown', function () {
      cat.style.filter = 'drop-shadow(0 0 22px rgba(255,122,71,.85))';
      window.setTimeout(function () { cat.style.filter = ''; }, 380);
    }, { passive: true });

    window.addEventListener('mouseleave', toIdle);
  })();

  /* ------------------------------------------ 3. 玻璃卡倾斜 */
  (function glassTilt() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));
    if (!cards.length || reduceMotion || mqTouch.matches) return;

    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (px * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 10).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  })();

  /* ------------------------------------- 4. 项目灯箱（右侧半屏） */
  (function lightbox() {
    var box = document.getElementById('lightbox');
    var panel = box ? box.querySelector('.lightbox__panel') : null;
    var openers = Array.prototype.slice.call(document.querySelectorAll('[data-work]'));
    if (!box || !panel || !openers.length) return;

    var works = [
      {
        title: '苔痕客厅 · Mossy Living',
        tag: '室内软装 · 2025',
        img: 'assets/04-taihen-living.jpg',
        alt: '苔痕客厅：暖色客厅里植物与木色家具',
        desc: '32㎡ 出租屋的软装改造。把绿色压进织物与阴影里，只在灯槽留一道荧光绿；白天是一个安静的暖色房间，夜里开灯后绿才从布料里浮出来。',
        points: [
          '面积 32㎡，软装预算 1.8 万（含窗帘、地毯、三组靠枕）',
          '三种织物同色不同光：亚麻哑光、丝绒反光、圈圈纱吸光',
          '灯槽 1 道 4.2m，荧光绿仅在夜间开启'
        ]
      },
      {
        title: '材料标本室 · Specimen Room',
        tag: '材料实验 · 2025',
        img: 'assets/05-material-linen.jpg',
        alt: '材料标本室：亚麻与陶土色靠枕的织物细节',
        desc: '把 68 种回收与低耗材料切成同一尺寸，做成可抽拉的样板盒。每一格记录成本、回收路径，以及在 2700K / 5000K 两种光下的表现。',
        points: [
          '68 种材料，统一切成 120×120mm 样板',
          '每格附成本、回收方式、两种色温下的照片',
          '样板盒可抽拉，可整箱搬到现场比对'
        ]
      },
      {
        title: '色彩夹 · Color Deck',
        tag: '色彩研究 · 2025',
        img: 'assets/06-color-rug.jpg',
        alt: '色彩夹：卷起的纹样织物，暖米与灰绿叠压',
        desc: '24 组低照度配比实验。用样板卡叠压的方式，记录相邻色在弱光下如何互相污染，最后输出一套软装用色索引。',
        points: [
          '24 组配比 × 2 种色温 = 48 次对照',
          '叠压顺序决定结果：谁在上面，谁先被污染',
          '输出 A6 索引卡，可直接带去选布'
        ]
      },
      {
        title: '十一张板 · Eleven Sheets',
        tag: '可持续设计 · 2024',
        img: 'assets/07-board-shelf.jpg',
        alt: '十一张板：木色搁架与墙面的层叠构造',
        desc: '瓦楞纸板加菌丝体填充做的一凳一几。全部插接与榫舌，不用一滴胶；报废时拆成十一张平板压平运输，纸板回收、菌丝体堆肥。',
        points: [
          '11 张平板，全部插接，无胶无钉',
          '承重 120kg，单件自重 4.6kg',
          '拆装一次约 6 分钟，可平板运输'
        ]
      }
    ];

    var lbIndex = document.getElementById('lbIndex');
    var lbTitle = document.getElementById('lbTitle');
    var lbTag = document.getElementById('lbTag');
    var lbDesc = document.getElementById('lbDesc');
    var lbPoints = document.getElementById('lbPoints');
    var lbImage = document.getElementById('lbImage');
    var lbClose = document.getElementById('lbClose');
    var lbPrev = document.getElementById('lbPrev');
    var lbNext = document.getElementById('lbNext');

    var active = 0;
    var lastFocus = null;
    var prevOverflow = '';

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function fill(i) {
      active = (i + works.length) % works.length;
      var w = works[active];
      lbTitle.textContent = w.title;
      lbTag.textContent = w.tag;
      lbDesc.textContent = w.desc;
      lbImage.src = w.img;
      lbImage.alt = w.alt;
      lbIndex.textContent = pad(active + 1) + ' / ' + pad(works.length);

      lbPoints.innerHTML = '';
      w.points.forEach(function (text, k) {
        var li = document.createElement('li');
        li.setAttribute('data-n', pad(k + 1));
        li.textContent = text;
        lbPoints.appendChild(li);
      });
    }

    function open(i, trigger) {
      lastFocus = trigger || document.activeElement;
      fill(i);
      box.hidden = false;
      prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.classList.add('is-locked');
      window.requestAnimationFrame(function () {
        box.classList.add('is-open');
        if (lbClose) lbClose.focus();
      });
    }

    function close() {
      box.classList.remove('is-open');
      document.documentElement.style.overflow = prevOverflow;
      document.documentElement.classList.remove('is-locked');
      window.setTimeout(function () {
        box.hidden = true;
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }, 620);
    }

    openers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        open(parseInt(btn.getAttribute('data-work'), 10) || 0, btn);
      });
    });

    if (lbClose) lbClose.addEventListener('click', close);
    box.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', close);
    });
    if (lbPrev) lbPrev.addEventListener('click', function () { fill(active - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { fill(active + 1); });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); fill(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); fill(active - 1); }
      else if (e.key === 'Tab') {
        /* 简易焦点循环，避免 Tab 跑出面板 */
        var focusables = panel.querySelectorAll('button, a[href]');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        }
      }
    });
  })();

  /* ---------------------------------------------- 5. 拼贴视差 */
  (function parallax() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var stage = document.getElementById('collage');
    if (!items.length || !stage || reduceMotion) return;

    var ticking = false;

    function update() {
      if (mqMobile.matches) {
        items.forEach(function (el) { el.style.setProperty('--ty', '0px'); });
        return;
      }
      var rect = stage.getBoundingClientRect();
      var progress = (window.innerHeight / 2 - (rect.top + rect.height / 2)) / window.innerHeight;
      items.forEach(function (el) {
        var f = parseFloat(el.getAttribute('data-parallax')) || 0.06;
        var ty = Math.max(-70, Math.min(70, progress * f * 900));
        el.style.setProperty('--ty', ty.toFixed(1) + 'px');
      });
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  })();

  /* ------------------------------------------- 6. 场景点导航 */
  (function sceneDots() {
    var dots = Array.prototype.slice.call(document.querySelectorAll('.scene'));
    if (!dots.length) return;

    var map = {};
    dots.forEach(function (d) { map[d.getAttribute('data-dot')] = d; });

    function activate(id) {
      dots.forEach(function (d) {
        d.classList.toggle('is-active', d.getAttribute('data-dot') === id);
      });
    }

    if (!('IntersectionObserver' in window)) { activate('scene-hero'); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) activate(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) io.observe(section);
    });

    activate('scene-hero');
  })();

  /* ----------------------------------------------- 7. 进场显现 */
  (function reveal() {
    var selector = [
      '.kicker', '.h2', '.hero__lede', '.hero__facts',
      '.glass__lede', '.glass-card', '.works__hint',
      '.work', '.snip', '.collage__note',
      '.contact__lede', '.contact__mail', '.contact__list'
    ].join(',');

    var items = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!items.length) return;

    items.forEach(function (el) {
      var fadeOnly = el.classList.contains('snip') || el.classList.contains('glass-card');
      el.classList.add(fadeOnly ? 'reveal-fade' : 'reveal');
    });

    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        var idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(260, idx * 70) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });

    items.forEach(function (el) { io.observe(el); });
  })();

  /* --------------------------------------------- 8. 复制微信号 */
  (function copyWechat() {
    var btn = document.getElementById('copyWechat');
    var hint = document.getElementById('copyHint');
    if (!btn) return;

    function flash(text, ok) {
      if (!hint) return;
      hint.textContent = text;
      hint.classList.toggle('is-done', !!ok);
      window.setTimeout(function () {
        hint.textContent = '点击复制';
        hint.classList.remove('is-done');
      }, 2400);
    }

    function fallback(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      if (!text) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          flash('已复制 · COPIED', true);
        }, function () {
          var ok = fallback(text);
          flash(ok ? '已复制 · COPIED' : '复制失败，请手动选择', ok);
        });
      } else {
        var ok2 = fallback(text);
        flash(ok2 ? '已复制 · COPIED' : '复制失败，请手动选择', ok2);
      }
    });
  })();

  /* ------------------------------------------------- 9. 顶栏 */
  (function barState() {
    var bar = document.querySelector('.bar');
    if (!bar) return;
    var ticking = false;

    function update() {
      bar.classList.toggle('is-scrolled', (window.pageYOffset || 0) > 40);
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });

    update();
  })();
})();
