/* =========================================================
   宋世绚 · 个人主页交互
   0 依赖，file:// 直接打开可用
   1) 光标跟随光斑（桌面）
   2) 顶部滚动进度 + 导航高亮
   3) 作品横向滚动廊：滚轮 / 拖动 / 方向键 / 按钮 + 进度条
   4) 理念条目手风琴
   5) 数字递增
   6) 复制微信号
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobileQuery = window.matchMedia('(max-width: 768px)');

  /* ---------------------------------------------------- 1. 光斑 */
  (function spotlight() {
    var el = document.getElementById('spotlight');
    if (!el || reduceMotion) return;
    if (window.matchMedia('(hover: none)').matches) return;

    var x = window.innerWidth * 0.65;
    var y = window.innerHeight * 0.35;
    var tx = x;
    var ty = y;
    var raf = null;

    function loop() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      tx = e.clientX;
      ty = e.clientY;
      el.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      el.classList.remove('is-on');
    });
  })();

  /* --------------------------------------- 2. 进度条 + 导航高亮 */
  (function progress() {
    var bar = document.getElementById('progressBar');
    var topbar = document.querySelector('.topbar');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));

    function onScroll() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || doc.scrollTop || 0;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
      if (topbar) topbar.classList.toggle('is-scrolled', y > 40);

      var current = '';
      for (var i = 0; i < navLinks.length; i++) {
        var id = navLinks[i].getAttribute('data-nav');
        var sec = document.getElementById(id);
        if (!sec) continue;
        var top = sec.getBoundingClientRect().top;
        if (top <= window.innerHeight * 0.4) current = id;
      }
      navLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('data-nav') === current);
      });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        onScroll();
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener('resize', onScroll);
    onScroll();
  })();

  /* ------------------------------------------------ 3. 滚动显现 */
  (function reveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    /* Hero 区域进场：不依赖观察器，保证首屏一定有动画 */
    var hero = document.getElementById('hero');
    var heroItems = hero
      ? Array.prototype.slice.call(hero.querySelectorAll('[data-reveal]'))
      : [];
    heroItems.forEach(function (el, i) {
      el.style.transitionDelay = Math.round(i * 110) + 'ms';
      el.classList.add('is-in');
    });

    var rest = items.filter(function (el) { return heroItems.indexOf(el) === -1; });

    if (!('IntersectionObserver' in window) || reduceMotion) {
      rest.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        var idx = siblings.indexOf(el);
        var delay = Math.min(240, Math.max(0, idx) * 70);
        el.style.transitionDelay = delay + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    rest.forEach(function (el) { io.observe(el); });
  })();

  /* ------------------------------------------------ 4. 数字递增 */
  (function counters() {
    var nums = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    if (!nums.length) return;

    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduceMotion) { el.textContent = String(target); return; }
      var start = null;
      var dur = 1200;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      nums.forEach(run);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    nums.forEach(function (el) { io.observe(el); });
  })();

  /* -------------------------------------------- 5. 作品横向滚动 */
  (function rail() {
    var railEl = document.getElementById('rail');
    if (!railEl) return;

    var cards = Array.prototype.slice.call(railEl.querySelectorAll('.card'));
    var prevBtn = document.getElementById('railPrev');
    var nextBtn = document.getElementById('railNext');
    var indexEl = document.getElementById('railIndex');
    var totalEl = document.getElementById('railTotal');
    var progressEl = document.getElementById('railProgress');

    if (totalEl) totalEl.textContent = String(cards.length).padStart(2, '0');

    function isMobile() { return mobileQuery.matches; }

    function step() {
      if (!cards.length) return 320;
      var gap = parseFloat(getComputedStyle(railEl).columnGap || '0') || 0;
      return cards[0].getBoundingClientRect().width + gap;
    }

    function maxScroll() {
      return railEl.scrollWidth - railEl.clientWidth;
    }

    function currentIndex() {
      if (!cards.length) return 0;
      var best = 0;
      var bestDist = Infinity;
      var left = railEl.scrollLeft;
      cards.forEach(function (card, i) {
        var dist = Math.abs(card.offsetLeft - railEl.offsetLeft - left);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      return best;
    }

    function sync() {
      if (isMobile()) return;
      var idx = currentIndex();
      if (indexEl) indexEl.textContent = String(idx + 1).padStart(2, '0');

      if (progressEl) {
        var max = maxScroll();
        var visible = railEl.clientWidth / railEl.scrollWidth;
        var thumb = Math.max(0.12, Math.min(1, visible));
        var p = max > 0 ? Math.min(1, Math.max(0, railEl.scrollLeft / max)) : 0;
        progressEl.style.width = (thumb * 100).toFixed(2) + '%';
        progressEl.style.left = (p * (1 - thumb) * 100).toFixed(2) + '%';
      }
    }

    function scrollByStep(dir) {
      railEl.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollByStep(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollByStep(1); });

    railEl.addEventListener('scroll', function () {
      window.requestAnimationFrame(sync);
    }, { passive: true });

    /* 滚轮：竖向滚轮 -> 横向位移（仅在可横向滚动时接管） */
    railEl.addEventListener('wheel', function (e) {
      if (isMobile()) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var max = maxScroll();
      if (max <= 0) return;
      var next = railEl.scrollLeft + e.deltaY;
      if ((next <= 0 && e.deltaY < 0) || (next >= max && e.deltaY > 0)) return;
      e.preventDefault();
      railEl.scrollLeft = next;
    }, { passive: false });

    /* 拖动 */
    var dragging = false;
    var startX = 0;
    var startLeft = 0;
    var moved = false;

    railEl.addEventListener('pointerdown', function (e) {
      if (isMobile() || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = railEl.scrollLeft;
      railEl.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      railEl.scrollLeft = startLeft - dx;
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      railEl.classList.remove('is-dragging');
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    railEl.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); moved = false; }
    }, true);

    /* 方向键 */
    railEl.addEventListener('keydown', function (e) {
      if (isMobile()) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); scrollByStep(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByStep(-1); }
    });

    window.addEventListener('resize', sync);
    sync();
  })();

  /* -------------------------------------------- 6. 理念手风琴 */
  (function principles() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.principle'));
    if (!items.length) return;

    items.forEach(function (item) {
      var btn = item.querySelector('.principle-head');
      var body = item.querySelector('.principle-body');
      if (!btn || !body) return;

      btn.addEventListener('click', function () {
        var open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        body.hidden = !open;

        items.forEach(function (other) {
          if (other === item) return;
          other.classList.remove('is-open');
          var ob = other.querySelector('.principle-head');
          var obody = other.querySelector('.principle-body');
          if (ob) ob.setAttribute('aria-expanded', 'false');
          if (obody) obody.hidden = true;
        });
      });
    });
  })();

  /* ---------------------------------------------- 7. 复制微信号 */
  (function copy() {
    var btn = document.getElementById('copyBtn');
    var toast = document.getElementById('toast');
    if (!btn || !toast) return;

    var timer = null;

    function showToast(text) {
      toast.textContent = text;
      toast.classList.add('is-on');
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        toast.classList.remove('is-on');
      }, 2000);
    }

    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    /* 复制失败时把微信号选中，用户可直接 Ctrl+C */
    function selectWechat() {
      var target = document.getElementById('wechatValue');
      if (!target) return false;
      try {
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        return true;
      } catch (err) {
        return false;
      }
    }

    function done() {
      showToast('已复制微信号：' + (btn.getAttribute('data-copy') || ''));
    }

    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      if (!text) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (fallbackCopy(text)) { done(); return; }
          selectWechat();
          showToast('已选中微信号，按 Ctrl + C 复制');
        });
      } else if (fallbackCopy(text)) {
        done();
      } else {
        selectWechat();
        showToast('已选中微信号，按 Ctrl + C 复制');
      }
    });
  })();

  /* --------------------------------------------------- 8. 时钟 */
  (function clock() {
    var el = document.getElementById('clock');
    if (!el) return;

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function tick() {
      var d = new Date();
      el.textContent = 'NJ ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }

    tick();
    window.setInterval(tick, 1000);
  })();
})();
