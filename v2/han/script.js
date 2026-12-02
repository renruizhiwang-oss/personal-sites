/* ═══════════════════════════════════════════════════════════════
   韩广豫 / HAN GUANGYU — script.js
   原生 JS · 无依赖 · 可离线运行（file:// 直接打开即可）
   模块：开场轮播 / 场景指示 / 滚动进度 / 揭示动画 / 视差 /
        作品灯箱 / 表单校验 / 复制微信号 / 动效开关
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root  = document.documentElement;
  var body  = document.body;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motionOn = true;               // 可被顶栏「动效」按钮关闭
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── 0. 载入 ───────────────────────────────────────────────── */
  window.addEventListener('load', function () { body.classList.remove('is-loading'); });
  // 兜底：即使 load 未触发也移除
  setTimeout(function () { body.classList.remove('is-loading'); }, 1200);

  function animate() { return motionOn && !reduceQuery.matches; }

  /* ── 1. 开场轮播（含轻微亮度呼吸） ──────────────────────────── */
  var slides   = $$('.hero__slide');
  var bloom    = $('.hero__bloom');
  var idxOut   = $('[data-slide-index]');
  var cntOut   = $('[data-slide-count]');
  var heroSec  = $('#scene-hero');
  var cur      = 0;
  var timer    = null;
  var DWELL    = 7600;

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function setSlide(next, withBreathe) {
    if (!slides.length) return;
    var len = slides.length;
    cur = ((next % len) + len) % len;

    slides.forEach(function (s, i) {
      if (i === cur) {
        s.classList.add('is-active');
        s.classList.remove('is-breathing');
        if (withBreathe && animate()) {
          // 强制重排后再加类，保证动画可重复触发
          void s.offsetWidth;
          s.classList.add('is-breathing');
          if (bloom) {
            bloom.classList.remove('is-pulsing');
            void bloom.offsetWidth;
            bloom.classList.add('is-pulsing');
          }
        }
      } else {
        s.classList.remove('is-active', 'is-breathing');
      }
    });

    if (idxOut) idxOut.textContent = pad2(cur + 1);
    if (cntOut) cntOut.textContent = pad2(cur + 1);

    var dots = $$('.dots__item');
    // 轮播只影响开场场景内部计数，不改场景圆点
    void dots;
  }

  function startAuto() {
    stopAuto();
    if (!animate()) return;
    timer = window.setInterval(function () {
      if (document.hidden) return;
      setSlide(cur + 1, true);
    }, DWELL);
  }
  function stopAuto() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }

  var prevBtn = $('[data-slide="prev"]');
  var nextBtn = $('[data-slide="next"]');
  if (prevBtn) prevBtn.addEventListener('click', function () { setSlide(cur - 1, true); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { setSlide(cur + 1, true); startAuto(); });

  // 首帧也做一次轻呼吸，进入时更有电影感
  if (slides.length) {
    setSlide(0, false);
    window.setTimeout(function () {
      if (!animate()) return;
      var first = slides[0];
      void first.offsetWidth;
      first.classList.add('is-breathing');
      if (bloom) {
        bloom.classList.remove('is-pulsing');
        void bloom.offsetWidth;
        bloom.classList.add('is-pulsing');
      }
    }, 420);
    startAuto();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopAuto(); else startAuto();
  });

  /* ── 2. 场景指示 + 顶栏标签 ───────────────────────────────── */
  var scenes = [
    { el: $('#scene-hero'),    label: 'SCENE 01 / NIGHT' },
    { el: $('#scene-field'),   label: 'SCENE 02 / LIGHT FIELD' },
    { el: $('#scene-works'),   label: 'SCENE 03 / WORKS' },
    { el: $('#scene-contact'), label: 'SCENE 04 / CONTACT' }
  ].filter(function (s) { return s.el; });

  var sceneLabel = $('[data-scene-label]');
  var dotEls = $$('.dots__item');

  function markScene(i) {
    dotEls.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
    if (sceneLabel) sceneLabel.textContent = scenes[i] ? scenes[i].label : scenes[0].label;
  }

  if ('IntersectionObserver' in window && scenes.length) {
    var sceneIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = scenes.findIndex(function (s) { return s.el === en.target; });
        if (i > -1) markScene(i);
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    scenes.forEach(function (s) { sceneIO.observe(s.el); });
  }

  /* ── 3. 滚动进度 + 视差 ──────────────────────────────────── */
  var bar = $('.progress__bar');
  var floats = $$('.float');
  var ticking = false;

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';

    if (floats.length && animate() && window.innerWidth > 980) {
      floats.forEach(function (f) {
        var depth = parseFloat(f.getAttribute('data-depth')) || 0.1;
        var rect = f.getBoundingClientRect();
        var center = rect.top + rect.height / 2 - window.innerHeight / 2;
        f.style.setProperty('--py', (-center * depth).toFixed(1) + 'px');
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ── 4. 揭示动画 ─────────────────────────────────────────── */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (r) { revealIO.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add('is-in'); });
  }

  /* ── 5. 作品数据 + 灯箱 ──────────────────────────────────── */
  var WORKS = [
    {
      kicker: 'WORK 01 / 2024 — 装置',
      title: '街角光盒',
      en: 'CORNER LIGHT BOX',
      img: 'assets/work-01-lightbox.jpg',
      alt: '街角光盒：夜间街角的霓虹灯箱与湿润路面反光',
      desc: '路口东南角的乳白盒子：白天是一块安静的城市家具，入夜后收集街角的杂散光，' +
            '再以 0.4 Hz 的节奏吐回给等红灯的人。亮度上限锁在 42 lx —— 刚好够看清彼此的脸，又不足以刺眼。',
      meta: [['地点', '上海 · 淮海中路口'], ['尺寸', '3.2 × 3.2 × 0.6 m'], ['材料', '乳白亚克力 / LED / 光敏电阻'], ['周期', '2024 · 常设']]
    },
    {
      kicker: 'WORK 02 / 2025 — 声光',
      title: '桥下声光',
      en: 'UNDERPASS NOISE',
      img: 'assets/work-02-underbridge.jpg',
      alt: '桥下声光：演出灯光下的人群剪影与紫色光束',
      desc: '一段 18 m 的高架桥底。我把车流声压成实时频谱，低频推亮紫色灯带，高频让它碎裂成白点。' +
            '没有观众的时候，它自己听风；有列车经过时，整条桥洞会短暂地变成一次呼吸。',
      meta: [['地点', '杭州 · 秋涛高架桥下'], ['尺寸', '18 m 连续灯带'], ['材料', '麦克风阵列 / DMX / 霓虹管'], ['周期', '2025 · 三个月']]
    },
    {
      kicker: 'WORK 03 / 2023 — 光装置',
      title: '屋顶星图',
      en: 'ROOFTOP STAR MAP',
      img: 'assets/work-03-starmap.jpg',
      alt: '屋顶星图：银河横过雪山之上的夜空',
      desc: '天台上 24 盏 2200K 的灯，按当晚真实星等排布。亮到暗的顺序与头顶的银河同步，' +
            '云层变厚时它们会一起暗下去，像一次很慢的呼吸。城市里看不见星星，我就先摆一份在地上。',
      meta: [['地点', '上海 · 老厂房天台'], ['尺寸', '24 盏 / 2200K'], ['材料', '可调光灯 / 星等数据 / 云量传感'], ['周期', '2023 · 常设']]
    },
    {
      kicker: 'WORK 04 / 2024 — 立面',
      title: '24 小时橱窗',
      en: 'WINDOW 24H',
      img: 'assets/work-04-window-24h.jpg',
      alt: '24 小时橱窗：夜间成排的暖色灯箱与街市',
      desc: '一块从不熄灭的橱窗。亮度跟着整条街的流水起伏：晚八点最亮，凌晨三点只剩 8 lx 的底光。' +
            '它不卖东西，只负责让路过的人知道 —— 这条街一直有人醒着。',
      meta: [['地点', '杭州 · 中山中路'], ['尺寸', '6.0 × 2.4 m 立面'], ['材料', '调光玻璃 / 客流传感'], ['周期', '2024 · 常设']]
    }
  ];

  var modal     = $('#workModal');
  var modalImg  = $('#modalImg');
  var modalKick = $('#modalKicker');
  var modalTtl  = $('#modalTitle');
  var modalDesc = $('#modalDesc');
  var modalMeta = $('#modalMeta');
  var modalIdx  = $('#modalIndex');
  var cards     = $$('.card[data-work]');
  var lastFocus = null;
  var openWork  = 0;

  function fillModal(i) {
    var w = WORKS[i];
    if (!w) return;
    openWork = i;
    if (modalImg) { modalImg.src = w.img; modalImg.alt = w.alt; }
    if (modalKick) modalKick.textContent = w.kicker;
    if (modalTtl) modalTtl.textContent = w.title;
    if (modalDesc) modalDesc.textContent = w.desc;
    if (modalIdx) modalIdx.textContent = String(i + 1);
    if (modalMeta) {
      modalMeta.innerHTML = '';
      w.meta.forEach(function (pair) {
        var row = document.createElement('div');
        row.className = 'meta__row';
        var dt = document.createElement('dt');
        dt.textContent = pair[0];
        var dd = document.createElement('dd');
        dd.textContent = pair[1];
        row.appendChild(dt); row.appendChild(dd);
        modalMeta.appendChild(row);
      });
    }
  }

  function openModal(i) {
    if (!modal) return;
    lastFocus = document.activeElement;
    fillModal(i);
    modal.hidden = false;
    root.style.overflow = 'hidden';
    var closeBtn = $('.modal__close', modal);
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    root.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      openModal(parseInt(c.getAttribute('data-work'), 10) || 0);
    });
  });

  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { closeModal(); return; }
      if (e.target.closest('[data-prev]')) { fillModal((openWork - 1 + WORKS.length) % WORKS.length); return; }
      if (e.target.closest('[data-next]')) { fillModal((openWork + 1) % WORKS.length); return; }
    });

    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { closeModal(); }
      else if (e.key === 'ArrowLeft') { fillModal((openWork - 1 + WORKS.length) % WORKS.length); }
      else if (e.key === 'ArrowRight') { fillModal((openWork + 1) % WORKS.length); }
      else if (e.key === 'Tab') {
        // 简易焦点约束
        var f = $$('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])', modal)
          .filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ── 6. 表单（本地演示，无网络请求） ─────────────────────── */
  var form = $('#contactForm');
  var status = $('#formStatus');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#f-name'), mail = $('#f-mail'), msg = $('#f-msg');
      var fields = [name, mail, msg].filter(Boolean);
      fields.forEach(function (f) { f.closest('.field').classList.remove('is-bad'); });

      var bad = [];
      if (!name || !name.value.trim()) bad.push(name);
      if (!mail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim())) bad.push(mail);
      if (!msg || msg.value.trim().length < 6) bad.push(msg);

      if (bad.length) {
        bad.forEach(function (f) { if (f) f.closest('.field').classList.add('is-bad'); });
        if (status) {
          status.textContent = '还差一点：请填写姓名、有效邮箱与至少 6 个字的留言。';
          status.classList.add('is-warn');
        }
        if (bad[0]) bad[0].focus();
        return;
      }

      if (status) {
        status.classList.remove('is-warn');
        status.textContent = '校验通过 —— 这是本地演示表单，没有发送请求。可直接写信到 2491053751@qq.com。';
      }
      var btn = $('.submit', form);
      if (btn) {
        var label = btn.textContent;
        btn.disabled = true;
        btn.textContent = '已记录 ✓';
        window.setTimeout(function () { btn.disabled = false; btn.textContent = label; }, 2600);
      }
    });
  }

  /* ── 7. 复制微信号 ──────────────────────────────────────── */
  var copyBtn = $('[data-copy]');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy') || '';
      var done = function () {
        copyBtn.textContent = '已复制 ' + text;
        copyBtn.classList.add('is-done');
        window.setTimeout(function () {
          copyBtn.textContent = '复制微信号';
          copyBtn.classList.remove('is-done');
        }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  }
  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      done();
    } catch (err) {
      var btn = $('[data-copy]');
      if (btn) btn.textContent = '微信号：' + text;
    }
  }

  /* ── 8. 动效开关 ─────────────────────────────────────────── */
  var toggle = $('#motionToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      motionOn = !motionOn;
      toggle.setAttribute('aria-pressed', motionOn ? 'true' : 'false');
      toggle.textContent = motionOn ? '动效 ON' : '动效 OFF';
      root.classList.toggle('motion-off', !motionOn);
      if (motionOn) { startAuto(); onScroll(); } else { stopAuto(); }
    });
  }

  /* ── 9. 场景圆点平滑跳转（file:// 下也安全） ─────────────── */
  $$('.dots__item, .cue, .chrome__mark').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#' || href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: animate() ? 'smooth' : 'auto', block: 'start' });
      history.replaceState(null, '', href);
    });
  });

  /* ── 10. 光标跟随黑猫（霓虹描边 · 装饰层） ───────────────────
     载入 0.6（右下安全区：距右 56 / 距底 92）→ 移动 1.0 跟随
     → 静止 2s 回落 0.45（永不归零）；横向速度决定歪头与 scaleX 翻转，
     纵向不动。触屏 / prefers-reduced-motion 退化为原地呼吸。
     容器与 SVG 都 pointer-events:none，且用 avoid() 把猫推离
     Hero 玻璃卡与联系表单的包围盒，保证永不压住按钮/输入框。 */
  var catEl = $('#cat');
  if (catEl) {
    var catArt   = $('.cat__art', catEl);
    var finePointer = window.matchMedia('(hover:hover) and (pointer:fine)');
    var LERP  = 0.10;               // 缓动系数 0.09–0.11
    var pos = { x: 0, y: 0 };
    var target = { x: 0, y: 0 };
    var vx = 0, flip = 1, raf = null, idleTimer = null, live = false;

    function isStaticCat() { return !finePointer.matches || reduceQuery.matches; }
    function catSize() { return catEl.offsetWidth || 44; }
    /* 锚点边距以 CSS 变量为准（桌面 56 / 92，触屏 16 / 14） */
    function catEdges() {
      var cs = window.getComputedStyle(catEl);
      return {
        r: parseFloat(cs.getPropertyValue('--cat-r')) || 56,
        b: parseFloat(cs.getPropertyValue('--cat-b')) || 92
      };
    }

    function cornerTarget() {
      var s = catSize(), e = catEdges();
      return { x: window.innerWidth - e.r - s, y: window.innerHeight - e.b - s };
    }

    /* 把猫推离玻璃面板/表单的包围盒（猫绝不压在卡上）。
       依次尝试「上方 / 左方 / 右方 / 下方」四个落点，取第一个完整落在视口内的，
       这样即使障碍物铺满整宽（手机上的表单），也能退到它上方而不是硬挤。 */
    function avoid(x, y) {
      var s = catSize();
      var W = window.innerWidth, H = window.innerHeight;
      var list = [$('.hero__panel'), $('.contact__form')];
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el) continue;
        var r = el.getBoundingClientRect();
        if (!r.width || r.bottom < -260 || r.top > H + 260) continue;
        if (!(x + s > r.left && x < r.right && y + s > r.top && y < r.bottom)) continue;
        var cands = [
          { x: x,             y: r.top - s - 3 },   // 上方
          { x: r.left - s - 3, y: y },              // 左方
          { x: r.right + 3,    y: y },              // 右方
          { x: x,             y: r.bottom + 3 }     // 下方
        ];
        for (var k = 0; k < cands.length; k++) {
          var c = cands[k];
          if (c.x >= 4 && c.y >= 4 && c.x + s <= W - 4 && c.y + s <= H - 4) {
            x = c.x; y = c.y; break;
          }
        }
      }
      x = Math.max(4, Math.min(W - s - 4, x));
      y = Math.max(4, Math.min(H - s - 4, y));
      return { x: x, y: y };
    }

    function renderCat() {
      catEl.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px,0)';
      if (catArt) {
        var tilt = Math.max(-14, Math.min(14, vx * 3.4));   // 只由横向速度决定
        catArt.style.transform = 'rotate(' + tilt.toFixed(2) + 'deg) scaleX(' + flip + ')';
      }
    }

    function frame() {
      var nx = pos.x + (target.x - pos.x) * LERP;
      var ny = pos.y + (target.y - pos.y) * LERP;
      var dx = nx - pos.x;
      pos.x = nx; pos.y = ny;
      vx = vx * 0.8 + dx * 0.2;
      if (vx < -0.45) flip = -1; else if (vx > 0.45) flip = 1;
      renderCat();
      raf = window.requestAnimationFrame(frame);
    }
    function startLoop() { if (!raf) raf = window.requestAnimationFrame(frame); }
    function stopLoop() { if (raf) { window.cancelAnimationFrame(raf); raf = null; } }

    function toCorner() {
      var c = cornerTarget();
      pos = { x: c.x, y: c.y };
      target = { x: c.x, y: c.y };
      vx = 0; flip = 1;
      renderCat();
    }

    function onCatMove(e) {
      if (isStaticCat()) return;
      var s = catSize();
      var p = avoid(e.clientX - s * 0.62, e.clientY - s * 1.02);   // 贴在指针左上方
      target = { x: p.x, y: p.y };
      if (!live) { live = true; catEl.classList.add('is-live'); }
      catEl.style.opacity = '1';
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(function () {
        catEl.style.opacity = '.45';       // 静止 2s 回落，但永不归零
      }, 2000);
      startLoop();
    }

    function onCatResize() {
      if (isStaticCat()) { return; }
      if (!live) { settleCorner(); return; }
      var p = avoid(target.x, target.y);
      target = { x: p.x, y: p.y };
    }

    /* 版式/字体/图片落位后再校一次锚点，保证“距右 56 / 距底 92”
       是在最终布局上测得的，而不是首帧的中间态 */
    function settleCorner() {
      if (isStaticCat()) { placeStatic(); return; }
      if (live) return;
      var c = cornerTarget();
      var p = avoid(c.x, c.y);
      pos = { x: p.x, y: p.y };
      target = { x: p.x, y: p.y };
      renderCat();
    }

    /* 触屏 / 减动效：原地呼吸，但仍避开玻璃卡与表单（滚动时重算） */
    var staticTicking = false;
    function placeStatic() {
      var c = cornerTarget();
      var p = avoid(c.x, c.y);
      pos = { x: p.x, y: p.y };
      target = { x: p.x, y: p.y };
      catEl.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0)';
    }
    function onStaticScroll() {
      if (!isStaticCat() || staticTicking) return;
      staticTicking = true;
      window.requestAnimationFrame(function () { staticTicking = false; placeStatic(); });
    }

    function applyCatMode() {
      var st = isStaticCat();
      catEl.classList.toggle('is-static', st);
      catEl.classList.toggle('is-reduced', reduceQuery.matches);
      stopLoop();
      catEl.classList.add('is-live');     // 两种模式都用 transform 定位
      if (st) {
        /* 触屏 / 减少动效：原地呼吸，不跟随、不位移 */
        catEl.style.opacity = '.6';
        if (catArt) catArt.style.transform = '';
        window.removeEventListener('pointermove', onCatMove);
        window.addEventListener('scroll', onStaticScroll, { passive: true });
        placeStatic();
      } else {
        window.removeEventListener('scroll', onStaticScroll);
        catEl.style.opacity = '.6';        // 载入态
        window.addEventListener('pointermove', onCatMove, { passive: true });
        toCorner();                        // 先落右下安全区，不从屏幕中间游过来
        // 锚点若与玻璃卡相交，立刻按 avoid 让开
        var p0 = avoid(pos.x, pos.y);
        pos = { x: p0.x, y: p0.y };
        target = { x: p0.x, y: p0.y };
        renderCat();
      }
    }

    applyCatMode();
    window.addEventListener('resize', onCatResize);
    window.addEventListener('load', settleCorner);
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(settleCorner).catch(function () {});
    }
    window.setTimeout(settleCorner, 700);
    if (finePointer.addEventListener) finePointer.addEventListener('change', applyCatMode);
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', applyCatMode);

    /* 回归测试读数 */
    window.__hanCat = {
      state: function () {
        var r = catEl.getBoundingClientRect();
        return {
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
          rightGap: Math.round(window.innerWidth - r.right),
          bottomGap: Math.round(window.innerHeight - r.bottom),
          opacity: parseFloat(getComputedStyle(catEl).opacity),
          pointerEvents: getComputedStyle(catEl).pointerEvents,
          svgPointerEvents: getComputedStyle($('svg', catEl)).pointerEvents,
          static: isStaticCat(),
          live: catEl.classList.contains('is-live'),
          artTransform: catArt ? getComputedStyle(catArt).transform : '',
          artAnimation: catArt ? getComputedStyle(catArt).animationName : ''
        };
      }
    };
  }

  /* ── 11. 截图 / 回归测试用的确定性钩子 ───────────────────── */
  window.__hanHero = {
    set: function (i) { stopAuto(); setSlide(i, false); startAuto(); },
    stop: stopAuto,
    start: startAuto,
    index: function () { return cur; }
  };

})();
