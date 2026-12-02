/* ============================================================
   WANG RENRUIZHI · v2 电影感作品集
   1) 背景轮播（3 张 · 6s 交叉淡入）
   2) 光标跟随小猫（rAF + lerp 0.105；触摸 / 减动效改为静止呼吸）
   3) 场景圆点导航（平滑滚动 + 当前高亮）
   4) 作品灯箱（← → / Esc / 遮罩关闭）
   5) 联系表单（前端校验 + toast，不发起网络请求）
   零依赖。
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 1. 背景轮播 ---------- */
  (function carousel() {
    var layers = Array.prototype.slice.call(document.querySelectorAll(".carousel__layer"));
    if (layers.length < 2) return;

    var current = 0;
    var timer = null;
    var DELAY = 6000;

    function step() {
      layers[current].classList.remove("is-active");
      current = (current + 1) % layers.length;
      layers[current].classList.add("is-active");
    }

    function start() {
      if (timer) return;
      timer = window.setInterval(step, DELAY);
    }

    function stop() {
      if (!timer) return;
      window.clearInterval(timer);
      timer = null;
    }

    start();

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
  })();

  /* ---------- 2. 光标跟随小猫 ---------- */
  (function catCursor() {
    var cat = document.getElementById("cat");
    if (!cat) return;

    var body = cat.querySelector(".cat__body");

    // 触摸设备 / 减动效：固定在右下角，只做呼吸
    if (!finePointer || reduceMotion) {
      cat.classList.add("is-static");
      return;
    }

    // 初始锚点：右下角安全区（距右 56px、距底 92px），不压任何文字
    var CORNER_X = 56;
    var CORNER_Y = 92;
    var targetX = Math.max(80, window.innerWidth - CORNER_X);
    var targetY = Math.max(120, window.innerHeight - CORNER_Y);
    var x = targetX;
    var y = targetY;
    var rot = 0;
    var flipped = false;
    var raf = null;

    function render() {
      // translate(-70%,-115%)：猫贴着光标上方偏左，不糊住指针所指的文字/按钮
      cat.style.transform =
        "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) translate(-70%,-115%) scaleX(" +
        (flipped ? -1 : 1) + ")";
      body.style.transform = "rotate(" + rot.toFixed(2) + "deg)";
    }

    function tick() {
      var dx = targetX - x;
      var dy = targetY - y;

      // lerp 0.105 ≈ 0.08–0.12 的延迟带
      x += dx * 0.105;
      y += dy * 0.105;

      // 不让小猫停在视口外
      x = Math.max(26, Math.min(window.innerWidth - 26, x));
      y = Math.max(30, Math.min(window.innerHeight - 18, y));

      // 横向速度决定歪头角度
      var tilt = Math.max(-16, Math.min(16, dx * 0.45));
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

    document.addEventListener(
      "mousemove",
      function (event) {
        targetX = event.clientX;
        targetY = event.clientY;
        wake();
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", function () {
      cat.classList.remove("is-live");
    });

    document.addEventListener("mouseenter", function () {
      cat.classList.add("is-live");
    });

    render();
    wake();

    // 先在角落淡入 0.4s，再开始跟随鼠标
    window.setTimeout(function () {
      cat.classList.add("is-live");
    }, 120);
  })();

  /* ---------- 3. 场景圆点导航 ---------- */
  (function sceneNav() {
    var spots = Array.prototype.slice.call(document.querySelectorAll(".spot"));
    if (!spots.length) return;

    var scenes = spots.map(function (spot) {
      return document.getElementById(spot.getAttribute("data-target"));
    });

    spots.forEach(function (spot, index) {
      spot.addEventListener("click", function () {
        var scene = scenes[index];
        if (!scene) return;
        scene.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start"
        });
      });
    });

    function sync() {
      var marker = window.pageYOffset + window.innerHeight * 0.42;
      var active = 0;

      scenes.forEach(function (scene, index) {
        if (scene && scene.offsetTop <= marker) active = index;
      });

      if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4) {
        active = scenes.length - 1;
      }

      spots.forEach(function (spot, index) {
        var on = index === active;
        spot.classList.toggle("is-active", on);
        if (on) spot.setAttribute("aria-current", "true");
        else spot.removeAttribute("aria-current");
      });
    }

    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          ticking = false;
          sync();
        });
      },
      { passive: true }
    );
    window.addEventListener("resize", sync);
    sync();
  })();

  /* ---------- 4. 作品灯箱 ---------- */
  (function lightbox() {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
    var box = document.getElementById("lightbox");
    if (!cards.length || !box) return;

    var items = cards.map(function (card) {
      return {
        img: card.getAttribute("data-img"),
        title: card.getAttribute("data-title"),
        en: card.getAttribute("data-en"),
        cat: card.getAttribute("data-cat"),
        desc: card.getAttribute("data-desc"),
        year: card.getAttribute("data-year")
      };
    });

    var lbImage = document.getElementById("lbImage");
    var lbTitle = document.getElementById("lbTitle");
    var lbEn = document.getElementById("lbEn");
    var lbDesc = document.getElementById("lbDesc");
    var lbYear = document.getElementById("lbYear");
    var lbIndex = document.getElementById("lbIndex");
    var lbTotal = document.getElementById("lbTotal");
    var closeBtn = document.getElementById("lbClose");
    var prevBtn = document.getElementById("lbPrev");
    var nextBtn = document.getElementById("lbNext");

    var index = 0;
    var isOpen = false;
    var lastFocus = null;

    lbTotal.textContent = pad(items.length);

    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function paint() {
      var item = items[index];
      lbImage.src = item.img;
      lbImage.alt = item.title + " · " + item.cat;
      lbTitle.textContent = item.title;
      lbEn.textContent = item.en + " · " + item.cat;
      lbDesc.textContent = item.desc;
      lbYear.textContent = item.year;
      lbIndex.textContent = pad(index + 1);
    }

    function open(at) {
      index = at;
      lastFocus = document.activeElement;
      paint();
      box.classList.add("is-open");
      box.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      isOpen = true;
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus({ preventScroll: true });
      }
    }

    function move(delta) {
      index = (index + delta + items.length) % items.length;
      paint();
    }

    cards.forEach(function (card, i) {
      card.addEventListener("click", function () {
        open(i);
      });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          open(i);
        }
      });
    });

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () {
      move(-1);
    });
    nextBtn.addEventListener("click", function () {
      move(1);
    });

    box.addEventListener("click", function (event) {
      if (event.target.hasAttribute("data-close")) close();
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      }
    });
  })();

  /* ---------- 5. 联系表单（仅前端校验） ---------- */
  (function contactForm() {
    var form = document.getElementById("contactForm");
    var toastEl = document.getElementById("toast");
    if (!form || !toastEl) return;

    var nameEl = document.getElementById("fName");
    var emailEl = document.getElementById("fEmail");
    var msgEl = document.getElementById("fMessage");
    var toastTimer = null;

    function toast(message, isError) {
      toastEl.textContent = message;
      toastEl.classList.toggle("is-error", !!isError);
      toastEl.classList.add("is-show");
      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () {
        toastEl.classList.remove("is-show");
      }, 3400);
    }

    function setError(input, message) {
      var field = input.closest(".field");
      var slot = form.querySelector('[data-err="' + input.id + '"]');
      if (field) field.classList.toggle("is-invalid", !!message);
      if (slot) slot.textContent = message || "";
      return !!message;
    }

    function checkName() {
      var v = nameEl.value.trim();
      if (v.length < 2) return setError(nameEl, "请填写至少 2 个字符的称呼");
      return setError(nameEl, "");
    }

    function checkEmail() {
      var v = emailEl.value.trim();
      if (!v) return setError(emailEl, "请填写邮箱");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setError(emailEl, "邮箱格式看起来不太对");
      return setError(emailEl, "");
    }

    function checkMessage() {
      var v = msgEl.value.trim();
      if (v.length < 10) return setError(msgEl, "再多写几个字吧（不少于 10 个字符）");
      return setError(msgEl, "");
    }

    [nameEl, emailEl, msgEl].forEach(function (el) {
      el.addEventListener("input", function () {
        var field = el.closest(".field");
        if (field && field.classList.contains("is-invalid")) {
          if (el === nameEl) checkName();
          else if (el === emailEl) checkEmail();
          else checkMessage();
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var bad = [checkName(), checkEmail(), checkMessage()].filter(Boolean).length;

      if (bad > 0) {
        toast("还有 " + bad + " 处需要修正", true);
        return;
      }

      toast("校验通过 —— 演示站点，不会发送任何网络请求");
      form.reset();
      [nameEl, emailEl, msgEl].forEach(function (el) {
        setError(el, "");
      });
    });
  })();
})();
