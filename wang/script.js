/* ============================================================
   王仁睿智 · 个人主页交互
   1) 滚动进入渐显（IntersectionObserver + 交错延迟）
   2) 作品卡片翻转（hover 由 CSS 负责，点击 / 键盘由这里处理）
   3) 日间 / 夜间主题切换（localStorage 记忆）
   4) 导航平滑滚动 + 当前章节高亮
   5) 顶部滚动进度条
   6) 移动端汉堡菜单
   零依赖：不使用任何外部库。
   ============================================================ */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 主题切换 ---------- */
  var THEME_KEY = "wrrz-theme";
  var themeToggle = document.getElementById("themeToggle");
  var themeLabel = document.getElementById("themeLabel");

  function applyTheme(theme) {
    var isNight = theme === "night";
    docEl.setAttribute("data-theme", isNight ? "night" : "light");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", isNight ? "true" : "false");
      themeToggle.setAttribute(
        "aria-label",
        isNight ? "切换到日间主题" : "切换到夜间主题"
      );
    }
    if (themeLabel) {
      themeLabel.textContent = isNight ? "日间" : "夜间";
    }
  }

  applyTheme(docEl.getAttribute("data-theme") === "night" ? "night" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = docEl.getAttribute("data-theme") === "night" ? "light" : "night";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* 隐私模式下忽略存储失败 */
      }
    });
  }

  /* ---------- 2. 滚动进入渐显 ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- 3. 作品卡片翻转（点击 / 键盘） ---------- */
  var workCards = Array.prototype.slice.call(document.querySelectorAll(".work"));

  workCards.forEach(function (card) {
    var inner = card.querySelector(".work__inner");
    var back = card.querySelector(".work__face--back");
    if (!inner) return;

    function toggleCard() {
      var flipped = card.classList.toggle("is-flipped");
      inner.setAttribute("aria-expanded", flipped ? "true" : "false");
      if (back) {
        back.setAttribute("aria-hidden", flipped ? "false" : "true");
      }
    }

    inner.addEventListener("click", toggleCard);

    inner.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        toggleCard();
      }
    });
  });

  /* ---------- 4. 导航：汉堡菜单 + 平滑滚动 ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("primaryNav");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "打开菜单");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var hash = link.getAttribute("href");
      var target = hash && hash.charAt(0) === "#" ? document.querySelector(hash) : null;
      closeMenu();

      if (!target) return;

      // 交给浏览器默认锚点跳转 + CSS scroll-behavior: smooth；
      // 这里只负责在动效降级时立即定位。
      if (reduceMotion) {
        event.preventDefault();
        target.scrollIntoView();
      }
    });
  });

  document.addEventListener("click", function (event) {
    if (!nav || !burger) return;
    if (!nav.classList.contains("is-open")) return;
    if (nav.contains(event.target) || burger.contains(event.target)) return;
    closeMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  /* ---------- 5. 当前章节高亮 + 滚动进度条 ---------- */
  var progressBar = document.getElementById("progressBar");
  var sections = ["home", "idea", "works", "contact"]
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);

  var ticking = false;

  function updateOnScroll() {
    ticking = false;

    // 进度条
    if (progressBar) {
      var scrollTop = window.pageYOffset || docEl.scrollTop;
      var scrollable = docEl.scrollHeight - window.innerHeight;
      var ratio = scrollable > 0 ? scrollTop / scrollable : 0;
      progressBar.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
    }

    // 当前章节
    if (sections.length) {
      var marker = (window.pageYOffset || docEl.scrollTop) + window.innerHeight * 0.32;
      var currentId = sections[0].id;
      sections.forEach(function (section) {
        if (section.offsetTop <= marker) currentId = section.id;
      });

      // 触底时强制高亮最后一节
      if (window.innerHeight + window.pageYOffset >= docEl.scrollHeight - 4) {
        currentId = sections[sections.length - 1].id;
      }

      navLinks.forEach(function (link) {
        var isCurrent = link.getAttribute("data-nav") === currentId;
        if (isCurrent) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateOnScroll();
})();
