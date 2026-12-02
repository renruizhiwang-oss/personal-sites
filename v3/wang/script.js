/* ============================================================
   WANG RENRUIZHI · v3 滚动驱动 3D 作品集
   模块：loader / hero 轮播 / 猫 / magnetic / 进度+章节 /
         Z 走廊 / 视差叙事 / 倾斜墙 / 灯箱 / 表单 / 微尘
   零依赖，仅 transform & opacity 参与动画
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mqMobile = window.matchMedia("(max-width: 768px)");
  var isCompact = function () { return mqMobile.matches; };

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* =========================================================
     0. LOADER（≤1.6s，可 Skip）
     ========================================================= */
  (function loader() {
    var el = document.getElementById("loader");
    if (!el) return;
    var num = document.getElementById("loadNum");
    var bar = document.getElementById("loadBar");
    var skip = document.getElementById("skipBtn");
    var DUR = reduceMotion ? 220 : 1180;
    var start = performance.now();
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      el.classList.add("is-done");
      document.documentElement.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      window.setTimeout(function () {
        el.style.display = "none";
      }, 900);
    }

    // 品牌字一开始就用 mask 揭开，计数条同时跑到 100
    window.setTimeout(function () {
      el.classList.add("is-revealed");
    }, 60);

    function tick(now) {
      var n = Math.min(100, ((now - start) / DUR) * 100);
      if (num) num.textContent = String(Math.round(n));
      if (bar) bar.style.transform = "scaleX(" + (n / 100).toFixed(3) + ")";
      if (n >= 100) {
        if (num) num.textContent = "100";
        if (bar) bar.style.transform = "scaleX(1)";
        window.setTimeout(finish, reduceMotion ? 40 : 260);
        return;
      }
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);

    if (skip) {
      skip.addEventListener("click", function () {
        if (num) num.textContent = "100";
        if (bar) bar.style.transform = "scaleX(1)";
        finish();
      });
    }
  })();

  /* =========================================================
     1. HERO 轮播（3 层 · 6s 交叉淡入）
     ========================================================= */
  (function heroCarousel() {
    var layers = Array.prototype.slice.call(document.querySelectorAll(".hero__layer"));
    if (layers.length < 2) return;
    var i = 0;
    var timer = null;

    function step() {
      layers[i].classList.remove("is-active");
      i = (i + 1) % layers.length;
      layers[i].classList.add("is-active");
    }

    function start() {
      if (!timer) timer = window.setInterval(step, 6000);
    }

    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }

    start();
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
  })();

  /* =========================================================
     1.5 HERO 鼠标视差（背景层 ±12px / ±8px，lerp 0.08）
     ========================================================= */
  (function heroParallax() {
    var wrap = document.getElementById("heroCarousel");
    var hero = document.getElementById("hero");
    if (!wrap || !hero) return;

    if (reduceMotion || isCompact() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      wrap.style.transform = "translate3d(0,0,0)";
      wrap.setAttribute("data-px", "0");
      wrap.setAttribute("data-py", "0");
      return;
    }

    var tx = 0, ty = 0, x = 0, y = 0, raf = null;

    function render() {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      wrap.style.transform =
        "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      wrap.setAttribute("data-px", x.toFixed(2));
      wrap.setAttribute("data-py", y.toFixed(2));
      if (Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05) {
        raf = null;
        return;
      }
      raf = window.requestAnimationFrame(render);
    }

    function wake() {
      if (raf === null) raf = window.requestAnimationFrame(render);
    }

    document.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var nx = (e.clientX / window.innerWidth - 0.5) * 2;
      var ny = (e.clientY / window.innerHeight - 0.5) * 2;
      tx = nx * 12;
      ty = ny * 8;
      wake();
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      tx = 0;
      ty = 0;
      wake();
    });

    wrap.setAttribute("data-px", "0");
    wrap.setAttribute("data-py", "0");
  })();

  /* =========================================================
     2. 光标小猫：lerp 0.10 / 歪头 / scaleX / 三档透明度
     ========================================================= */
  (function catCursor() {
    var cat = document.getElementById("cat");
    if (!cat) return;
    var body = cat.querySelector(".cat__body");
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (!fine || reduceMotion || isCompact()) {
      cat.classList.add("is-static");
      return;
    }

    // 初始锚点：右下安全区（距右 56、距底 92），并自动避开 CTA / 引言 / 圆点
    var CAT_W = 46;
    var CAT_H = 46;

    function catBox(px, py) {
      // 渲染偏移 translate(-70%,-115%)
      return {
        left: px - CAT_W * 0.7,
        right: px + CAT_W * 0.3,
        top: py - CAT_H * 1.15,
        bottom: py - CAT_H * 0.15
      };
    }

    function avoid(px, py) {
      var nodes = [
        document.getElementById("magBtn"),
        document.querySelector(".hero__quote"),
        document.getElementById("chapters")
      ];
      var rects = [];
      nodes.forEach(function (el) {
        if (el) rects.push(el.getBoundingClientRect());
      });

      for (var iter = 0; iter < 4; iter++) {
        var b = catBox(px, py);
        var hit = null;
        for (var i = 0; i < rects.length; i++) {
          var r = rects[i];
          if (b.right > r.left + 4 && b.left < r.right - 4 && b.bottom > r.top + 4 && b.top < r.bottom - 4) {
            hit = r;
            break;
          }
        }
        if (!hit) break;

        var up = b.bottom - hit.top + 8;
        var down = hit.bottom - b.top + 8;
        var left = b.right - hit.left + 8;
        var right = hit.right - b.left + 8;
        var m = Math.min(up, down, left, right);
        if (m === up) py -= up;
        else if (m === down) py += down;
        else if (m === left) px -= left;
        else px += right;
      }
      return { x: px, y: py };
    }

    var start = avoid(window.innerWidth - 56, window.innerHeight - 92);
    var x = clamp(start.x, 26, window.innerWidth - 26);
    var y = clamp(start.y, 30, window.innerHeight - 16);
    var tx = x;
    var ty = y;
    var rot = 0;
    var flipped = false;
    var raf = null;
    var idleTimer = null;
    var lift = 1.15; // 抬起倍率：落在控件上时抬高，避免糊住按钮/链接

    function render() {
      cat.style.transform =
        "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) translate(-70%," +
        (-lift * 100).toFixed(0) + "%) scaleX(" + (flipped ? -1 : 1) + ")";
      body.style.transform = "rotate(" + rot.toFixed(2) + "deg)";
      cat.setAttribute("data-x", x.toFixed(1));
      cat.setAttribute("data-y", y.toFixed(1));
    }

    function setTone(tone) {
      cat.classList.remove("tone-1", "tone-2");
      if (tone === 1) cat.classList.add("tone-1");
      else if (tone === 2) cat.classList.add("tone-2");
      cat.setAttribute("data-tone", String(tone));
    }

    function tick() {
      var dx = tx - x;
      var dy = ty - y;

      x += dx * 0.1;   // lerp 0.10
      y += dy * 0.1;

      x = clamp(x, 26, window.innerWidth - 26);
      y = clamp(y, 30, window.innerHeight - 16);

      var tilt = clamp(dx * 0.42, -16, 16);
      rot += (tilt - rot) * 0.12;

      if (dx < -0.8) flipped = true;
      else if (dx > 0.8) flipped = false;

      render();

      if (Math.abs(dx) < 0.12 && Math.abs(dy) < 0.12 && Math.abs(tilt) < 0.04) {
        raf = null;
        return;
      }
      raf = window.requestAnimationFrame(tick);
    }

    function wake() {
      if (raf === null) raf = window.requestAnimationFrame(tick);
    }

    document.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      wake();

      // 档位：文字 / 玻璃 / 可点控件上 0.6，空白 1.0；控件上再抬高一点
      var t = e.target;
      var overText = t && t.closest &&
        t.closest(".hud, .hero__inner, .story__text, .contact__left, .contact__form, .sec-head, .tilt figcaption, .mag, .social, .chapter, button, a");
      var overControl = t && t.closest &&
        t.closest(".mag, .social, .chapter, button, a");
      setTone(overText ? 1 : 2);
      lift = overControl ? 1.95 : 1.15;
      wake();

      // 静止 1.6s 后降到 0.45
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(function () { setTone(0); }, 1600);
    }, { passive: true });

    document.addEventListener("mouseleave", function () { setTone(0); });
    window.addEventListener("resize", function () {
      tx = clamp(tx, 26, window.innerWidth - 26);
      ty = clamp(ty, 30, window.innerHeight - 16);
      wake();
    });

    render();
    setTone(0);
    window.setTimeout(function () { cat.classList.add("is-live"); }, 120);
  })();

  /* =========================================================
     3. magnetic 按钮（靠近位移 ≤12px，离开归零）
     ========================================================= */
  (function magnetic() {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-mag]"));
    if (!items.length) return;

    var RADIUS = 130;
    var STRENGTH = 0.22;
    var MAX = 12;

    function reset(el) {
      el.style.transform = "translate3d(0,0,0)";
      el.setAttribute("data-mx", "0");
      el.setAttribute("data-my", "0");
    }

    items.forEach(function (el) {
      el.addEventListener("mouseleave", function () { reset(el); });
      el.addEventListener("blur", function () { reset(el); });
    });

    if (reduceMotion) return;

    document.addEventListener("mousemove", function (e) {
      items.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > window.innerHeight + 40) return;
        var cx = r.left + r.width / 2;
        var cy = r.top + r.height / 2;
        var dx = e.clientX - cx;
        var dy = e.clientY - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > Math.max(RADIUS, r.width / 2 + 60)) {
          if (el.getAttribute("data-mx") !== "0") reset(el);
          return;
        }
        var mx = clamp(dx * STRENGTH, -MAX, MAX);
        var my = clamp(dy * STRENGTH, -MAX, MAX);
        el.style.transform = "translate3d(" + mx.toFixed(2) + "px," + my.toFixed(2) + "px,0)";
        el.setAttribute("data-mx", mx.toFixed(2));
        el.setAttribute("data-my", my.toFixed(2));
      });
    }, { passive: true });
  })();

  /* =========================================================
     4. 进度条 + 章节圆点
     ========================================================= */
  var chapterEls = Array.prototype.slice.call(document.querySelectorAll(".chapter"));
  var progressBar = document.getElementById("progressBar");
  var sections = chapterEls.map(function (b) {
    return document.getElementById(b.getAttribute("data-target"));
  });

  chapterEls.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      var sec = sections[idx];
      if (!sec) return;
      sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    if (progressBar) progressBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }

  function updateChapters() {
    var marker = window.pageYOffset + window.innerHeight * 0.4;
    var active = 0;
    sections.forEach(function (sec, idx) {
      if (sec && sec.offsetTop <= marker) active = idx;
    });
    if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4) {
      active = sections.length - 1;
    }
    chapterEls.forEach(function (b, idx) {
      var on = idx === active;
      b.classList.toggle("is-active", on);
      if (on) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }

  /* =========================================================
     5. Z-CORRIDOR
     ========================================================= */
  var corridorState = { p: 0, camera: 0, active: 0, transform: "" };

  (function corridor() {
    var section = document.getElementById("corridor");
    var scene = document.getElementById("scene3d");
    if (!section || !scene) return;

    var cards = Array.prototype.slice.call(scene.querySelectorAll(".card3d"));

    // 每张卡包一层 0×0 的锚点：外层做屏幕位移 + 深度缩放，内层图片不受偏移影响
    cards.forEach(function (card) {
      var anchor = document.createElement("div");
      anchor.className = "card3d-anchor";
      scene.insertBefore(anchor, card);
      anchor.appendChild(card);
      card.__anchor = anchor;
    });

    var hudTitle = document.getElementById("hudTitle");
    var hudEn = document.getElementById("hudEn");
    var hudCat = document.getElementById("hudCat");
    var hudDesc = document.getElementById("hudDesc");
    var hudIdx = document.getElementById("hudIdx");
    var railFill = document.getElementById("railFill");

    var FOCUS = 600;      // 焦点平面距相机
    var SPACING = 420;    // 卡片间距（收紧后的走廊）
    var TRAVEL = SPACING * (cards.length - 1); // 相机行程 0 → 2100（6 卡 × 420 ≈ 2520 的走廊长度）
    var MAX_D = 3600;
    var PERSPECTIVE = 1400;
    // 让焦点卡渲染尺寸回到 1:1（P/(P+FOCUS) 的补偿）
    var COMP = (PERSPECTIVE + FOCUS) / PERSPECTIVE;

    var activeIndex = -1;

    function pad(n) { return n < 10 ? "0" + n : String(n); }

    function setHud(idx) {
      if (idx === activeIndex) return;
      activeIndex = idx;
      var card = cards[idx];
      if (!card) return;
      if (hudIdx) hudIdx.textContent = pad(idx + 1);
      if (hudTitle) hudTitle.textContent = card.getAttribute("data-title");
      if (hudEn) hudEn.textContent = card.getAttribute("data-en");
      if (hudCat) {
        hudCat.textContent = card.getAttribute("data-cat") + " · " + card.getAttribute("data-year");
      }
      if (hudDesc) hudDesc.textContent = card.getAttribute("data-desc");
      scene.setAttribute("data-active", String(idx));
    }

    function render() {
      var rect = section.getBoundingClientRect();
      var total = section.offsetHeight - window.innerHeight;
      var p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
      var camera = p * TRAVEL;
      var active = clamp(Math.round(camera / SPACING), 0, cards.length - 1);

      cards.forEach(function (card, i) {
        var d = FOCUS + i * SPACING - camera;      // 距相机
        var sProj = PERSPECTIVE / (PERSPECTIVE + d);

        // 掠过焦点时的速度峰值：Δ<300 区间内 1.0 → 1.08 → 1.0
        var peak = 1 + 0.08 * clamp(1 - Math.abs(d - FOCUS) / 300, 0, 1);
        var s = sProj * COMP * peak;

        var farGap = d - FOCUS;      // >0：焦点之后（更远）
        var nearGap = FOCUS - d;     // >0：已越过焦点，正朝相机靠近

        // 景深：焦点 0 · 中段 ~3px/0.71 · 远段 6px/0.42 · 越过焦点 8px
        var blur;
        var brightness;
        if (d <= 0) {
          blur = 8;
          brightness = 0.3;
        } else if (farGap >= 0) {
          blur = farGap <= 220 ? 0 : Math.min(6, (3 * (farGap - 220)) / 240);
          brightness = 1 - 0.58 * clamp((farGap - 220) / 440, 0, 1);
        } else {
          blur = nearGap <= 80 ? 0 : Math.min(8, (8 * (nearGap - 80)) / 200);
          brightness = 1 - 0.65 * clamp((nearGap - 80) / 300, 0, 1);
        }

        var opacity;
        if (d <= 0) opacity = 0;
        else if (d < 540) opacity = clamp((d - 140) / 400, 0, 1);
        else if (d > 2400) opacity = 0.72;
        else opacity = 1;

        // 当前项目永远是清晰主角（即使滚动停在两张卡之间）
        if (i === active) {
          blur = 0;
          brightness = 1;
          opacity = 1;
        }

        // 隧道错位：奇偶卡分列左右壁面，±6.5vw + ±7deg
        var side = i % 2 === 0 ? -1 : 1;
        var worldX = side * 0.065 * window.innerWidth;
        var x = worldX * s;
        var y = side * 10 * s;
        var ry = -side * 7 + Math.sin(camera * 0.0016 + i * 1.7) * 1.6;

        var anchor = card.__anchor;
        if (anchor) {
          anchor.style.transform =
            "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" +
            s.toFixed(4) + ") rotateY(" + ry.toFixed(2) + "deg)";
          // 越近的卡片越在上层
          anchor.style.zIndex = String(clamp(Math.round(1000 - d * 0.35), 1, 999));
          card.setAttribute("data-z", (-d).toFixed(1));
          card.setAttribute("data-scale", s.toFixed(4));
        } else {
          card.style.transform = "translate(-50%,-50%) scale(" + s.toFixed(3) + ")";
        }

        card.style.opacity = opacity.toFixed(3);
        card.style.filter = "blur(" + blur.toFixed(2) + "px) brightness(" + brightness.toFixed(2) + ")";
      });

      setHud(active);

      if (railFill) railFill.style.transform = "scaleX(" + p.toFixed(4) + ")";

      corridorState.p = +p.toFixed(4);
      corridorState.camera = +camera.toFixed(1);
      corridorState.active = active;
      var activeCard = cards[active];
      corridorState.transform =
        activeCard && activeCard.__anchor
          ? activeCard.__anchor.style.transform + " | " + (activeCard.getAttribute("data-z") || "")
          : "";
      scene.setAttribute("data-progress", p.toFixed(3));
      scene.setAttribute("data-camera", camera.toFixed(0));
    }

    // 键盘 ↑ ↓ 推进（仅在走廊可见时接管）
    document.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      if (isCompact() || reduceMotion) return;
      var rect = section.getBoundingClientRect();
      var inView = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5;
      if (!inView) return;

      e.preventDefault();
      var total = section.offsetHeight - window.innerHeight;
      var current = clamp(Math.round(corridorState.p * (cards.length - 1)), 0, cards.length - 1);
      var next = clamp(current + (e.key === "ArrowDown" ? 1 : -1), 0, cards.length - 1);
      window.scrollTo({
        top: section.offsetTop + (next / (cards.length - 1)) * total,
        behavior: reduceMotion ? "auto" : "smooth"
      });
    });

    window.__readCorridor = function () {
      var rect = section.getBoundingClientRect();
      var activeCard = cards[corridorState.active];
      var ar = activeCard ? activeCard.getBoundingClientRect() : null;

      // 最远一张仍在镜头前方的卡（用于核对远景虚化）
      var farCard = null;
      var farD = -1;
      cards.forEach(function (card) {
        var z = parseFloat(card.getAttribute("data-z") || "0");
        var d = -z;
        if (d > farD) { farD = d; farCard = card; }
      });

      return {
        progress: corridorState.p,
        camera: corridorState.camera,
        active: corridorState.active,
        transform: corridorState.transform,
        focusWidth: ar ? Math.round(ar.width) : 0,
        focusFilter: activeCard ? activeCard.style.filter : "",
        farFilter: farCard ? farCard.style.filter : "",
        farD: farD.toFixed(1),
        sectionTop: Math.round(rect.top),
        sectionH: section.offsetHeight
      };
    };

    window.__corridorRender = render;

    render();
  })();

  /* =========================================================
     6. PARALLAX STORY + 逐行遮罩揭示
     ========================================================= */
  var storyDone = false;

  (function story() {
    var section = document.getElementById("story");
    if (!section) return;
    var layers = [
      { el: section.querySelector(".layer--back"), speed: 0.1 },
      { el: section.querySelector(".layer--mid"), speed: 0.22 },
      { el: section.querySelector(".layer--front"), speed: 0.34 }
    ];
    var lines = [
      document.getElementById("line01"),
      document.getElementById("line02"),
      document.getElementById("line03")
    ];

    function render() {
      if (isCompact() || reduceMotion) {
        lines.forEach(function (l) { if (l) l.classList.add("is-in"); });
        storyDone = true;
        return;
      }
      var rect = section.getBoundingClientRect();
      var total = section.offsetHeight - window.innerHeight;
      var p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;

      layers.forEach(function (l) {
        if (!l.el) return;
        var y = (p - 0.5) * l.speed * 2400;
        l.el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
      });

      if (lines[0] && p > 0.14) lines[0].classList.add("is-in");
      if (lines[1] && p > 0.22) lines[1].classList.add("is-in");
      if (lines[2] && p > 0.32) lines[2].classList.add("is-in");
      if (p > 0.32) storyDone = true;
    }

    window.__storyState = function () {
      return {
        revealed: lines.map(function (l) { return l ? l.classList.contains("is-in") : false; }),
        offsets: layers.map(function (l) { return l.el ? l.el.style.transform : ""; })
      };
    };

    render();
    window.__storyRender = render;
  })();

  /* =========================================================
     7. 滚动总调度（passive + rAF 节流）
     ========================================================= */
  var ticking = false;

  function frameUpdate() {
    updateProgress();
    updateChapters();
    if (!isCompact() && !reduceMotion && window.__corridorRender) window.__corridorRender();
    if (window.__storyRender) window.__storyRender();
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      frameUpdate();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* =========================================================
     8. 倾斜照片墙
     ========================================================= */
  (function tilt() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".tilt"));
    if (!cards.length) return;

    function reset(el) {
      el.style.transform = "rotateX(0deg) rotateY(0deg) translateZ(0)";
      el.setAttribute("data-rx", "0");
      el.setAttribute("data-ry", "0");
    }

    cards.forEach(function (el) {
      reset(el);
      if (reduceMotion || isCompact()) return;

      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        var ry = clamp(px * 20, -10, 10);
        var rx = clamp(-py * 20, -10, 10);
        el.style.transform =
          "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateZ(18px)";
        el.setAttribute("data-rx", rx.toFixed(2));
        el.setAttribute("data-ry", ry.toFixed(2));
      }, { passive: true });

      el.addEventListener("mouseleave", function () { reset(el); });
    });
  })();

  /* =========================================================
     9. 灯箱
     ========================================================= */
  (function lightbox() {
    var figures = Array.prototype.slice.call(document.querySelectorAll(".tilt"));
    var box = document.getElementById("lightbox");
    if (!figures.length || !box) return;

    var items = figures.map(function (f) {
      return {
        img: f.getAttribute("data-img"),
        title: f.getAttribute("data-title"),
        en: f.getAttribute("data-en"),
        desc: f.getAttribute("data-desc"),
        year: f.getAttribute("data-year")
      };
    });

    var img = document.getElementById("lbImage");
    var ttl = document.getElementById("lbTitle");
    var en = document.getElementById("lbEn");
    var desc = document.getElementById("lbDesc");
    var year = document.getElementById("lbYear");
    var idxEl = document.getElementById("lbIdx");
    var totalEl = document.getElementById("lbTotal");
    var closeBtn = document.getElementById("lbClose");
    var prev = document.getElementById("lbPrev");
    var next = document.getElementById("lbNext");

    var i = 0;
    var open = false;
    var lastFocus = null;

    function pad(n) { return n < 10 ? "0" + n : String(n); }
    if (totalEl) totalEl.textContent = pad(items.length);

    function paint() {
      var it = items[i];
      img.src = it.img;
      img.alt = it.title;
      ttl.textContent = it.title;
      en.textContent = it.en;
      desc.textContent = it.desc;
      year.textContent = it.year;
      idxEl.textContent = pad(i + 1);
    }

    function openAt(k) {
      i = k;
      lastFocus = document.activeElement;
      paint();
      box.classList.add("is-open");
      box.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      open = true;
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function close() {
      if (!open) return;
      open = false;
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    function move(d) {
      i = (i + d + items.length) % items.length;
      paint();
    }

    figures.forEach(function (f, k) {
      f.addEventListener("click", function () { openAt(k); });
      f.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          openAt(k);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (prev) prev.addEventListener("click", function () { move(-1); });
    if (next) next.addEventListener("click", function () { move(1); });

    box.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) close();
    });

    document.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
    });
  })();

  /* =========================================================
     10. 表单（仅前端校验）
     ========================================================= */
  (function form() {
    var el = document.getElementById("contactForm");
    var toastEl = document.getElementById("toast");
    if (!el || !toastEl) return;

    var name = document.getElementById("fName");
    var email = document.getElementById("fEmail");
    var msg = document.getElementById("fMsg");
    var timer = null;

    function toast(text, isError) {
      toastEl.textContent = text;
      toastEl.classList.toggle("is-error", !!isError);
      toastEl.classList.add("is-show");
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () { toastEl.classList.remove("is-show"); }, 3400);
    }

    function setErr(input, text) {
      var field = input.closest(".field");
      var slot = el.querySelector('[data-err="' + input.id + '"]');
      if (field) field.classList.toggle("is-invalid", !!text);
      if (slot) slot.textContent = text || "";
      return !!text;
    }

    function cName() { return setErr(name, name.value.trim().length < 2 ? "请填写至少 2 个字符的称呼" : ""); }
    function cMail() {
      var v = email.value.trim();
      if (!v) return setErr(email, "请填写邮箱");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setErr(email, "邮箱格式看起来不太对");
      return setErr(email, "");
    }
    function cMsg() { return setErr(msg, msg.value.trim().length < 10 ? "再多写几个字吧（不少于 10 个字符）" : ""); }

    [name, email, msg].forEach(function (input) {
      input.addEventListener("input", function () {
        var f = input.closest(".field");
        if (f && f.classList.contains("is-invalid")) {
          if (input === name) cName();
          else if (input === email) cMail();
          else cMsg();
        }
      });
    });

    el.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = [cName(), cMail(), cMsg()].filter(Boolean).length;
      if (bad > 0) { toast("还有 " + bad + " 处需要修正", true); return; }
      toast("校验通过 —— 演示站点，不会发送任何网络请求");
      el.reset();
      [name, email, msg].forEach(function (input) { setErr(input, ""); });
    });
  })();

  /* =========================================================
     10.5 微信号一键复制
     ========================================================= */
  (function wechatCopy() {
    var btn = document.getElementById("wechatCard");
    var toastEl = document.getElementById("toast");
    if (!btn || !toastEl) return;

    var text = btn.getAttribute("data-copy") || "";
    var timer = null;

    function toast(message) {
      toastEl.textContent = message;
      toastEl.classList.remove("is-error");
      toastEl.classList.add("is-show");
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () { toastEl.classList.remove("is-show"); }, 2600);
    }

    function legacyCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (err) { /* 忽略 */ }
      document.body.removeChild(ta);
    }

    btn.addEventListener("click", function () {
      var done = function () {
        toast("微信号已复制");
        btn.classList.add("is-copied");
        window.setTimeout(function () { btn.classList.remove("is-copied"); }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          legacyCopy();
          done();
        });
      } else {
        legacyCopy();
        done();
      }
    });
  })();

  /* =========================================================
     11. canvas 微尘（≤60 粒子，滚动视差，页面隐藏暂停）
     ========================================================= */
  (function dust() {
    var canvas = document.getElementById("dust");
    if (!canvas || reduceMotion || isCompact()) return;

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;
    var parts = [];
    var count = 0;
    var raf = null;
    var lastScroll = window.pageYOffset;
    var offset = 0;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      count = Math.min(60, Math.max(24, Math.round((w * h) / 26000)));
      parts = [];
      for (var i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + Math.random() * 1.7,
          vy: -0.08 - Math.random() * 0.22,
          a: 0.12 + Math.random() * 0.45,
          drift: (Math.random() - 0.5) * 0.12
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      var sc = window.pageYOffset;
      offset += (sc - lastScroll) * 0.18;
      lastScroll = sc;

      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y += p.vy;
        p.x += p.drift;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        var y = p.y + offset * 0.4;
        y = ((y % (h + 40)) + (h + 40)) % (h + 40) - 20;

        ctx.beginPath();
        ctx.arc(p.x, y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(243,239,230," + p.a * 0.55 + ")";
        ctx.fill();
      }
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      if (raf === null) raf = window.requestAnimationFrame(frame);
    }
    function stop() {
      if (raf !== null) { window.cancelAnimationFrame(raf); raf = null; }
    }

    resize();
    start();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    window.__dustState = function () { return { count: parts.length, running: raf !== null }; };
  })();

  /* =========================================================
     12. 启动一次全量更新
     ========================================================= */
  window.requestAnimationFrame(function () {
    updateProgress();
    updateChapters();
    var evt = new Event("scroll");
    window.dispatchEvent(evt);
  });
})();
