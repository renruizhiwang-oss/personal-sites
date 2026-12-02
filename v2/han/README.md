# 韩广豫 / HAN GUANGYU · 夜景照明与光环境设计

> 课程作业「AI 辅助个人可分享网页设计」— v2 蓝紫夜城变体
> 一句话：电影感的四幕夜城场景，光当材料，做一件件能被晚归的人记住的装置。

---

## 1. 交付物

| 项目 | 位置 |
| --- | --- |
| 站点入口 | `index.html`（单页，四个全屏场景） |
| 样式 | `styles.css` |
| 交互 | `script.js`（原生 JS，无框架、无依赖） |
| 视觉资产 | `assets/` 9 张夜景 / 霓虹 / 城市照片（本地文件） |
| 截图 | `preview/*.png`（桌面 1440×900、移动 390×844、整页长图、灯箱、表单） |
| 二维码 | `preview/han-qr.png`（396×396，指向本地服务器地址） |
| 回归工具 | `tools/fetch_assets.ps1`、`tools/shoot.mjs`、`tools/tune.mjs` |

### 本地可访问链接

1. **零依赖打开（离线）**：双击 `index.html`，或把
   `file:///C:/Users/Lenovo/Desktop/personal-sites/v2/han/index.html` 粘到浏览器地址栏。
2. **局域网 / 二维码**（在 `personal-sites/` 目录下起服务）：

   ```powershell
   cd C:\Users\Lenovo\Desktop\personal-sites
   python -m http.server 8080 --bind 127.0.0.1
   # 打开 http://127.0.0.1:8080/v2/han/
   ```

   二维码 `preview/han-qr.png` 编码的正是 `http://127.0.0.1:8080/v2/han/`。
   需要手机扫码访问时把 `--bind` 换成 `0.0.0.0`，再用本机局域网 IP 重新生成二维码。

两种方式的资源路径都是相对路径，均已实测 200（见第 8 节）。

---

## 2. 身份与内容

- **姓名**：韩广豫 / HAN GUANGYU
- **身份**：城市夜景照明、光环境设计、装置艺术
- **邮箱**：`2491053751@qq.com`（全站 `mailto:`，页脚 / 资料面板 / 联系卡片三处可点）
- **微信**：`han_light_lab`（占位，附「复制微信号」按钮）
- **常驻**：上海 · 杭州

四个作品（卡片 → 灯箱详情）：

| # | 作品 | 类型 | 年份 | 一句话 |
| --- | --- | --- | --- | --- |
| 01 | 街角光盒 CORNER LIGHT BOX | 装置 / 街角 | 2024 | 收集街角杂光，以 0.4 Hz 吐回等红灯的人，上限 42 lx |
| 02 | 桥下声光 UNDERPASS NOISE | 声光 / 公共空间 | 2025 | 车流声压成频谱，推动 18 m 紫色灯带 |
| 03 | 屋顶星图 ROOFTOP STAR MAP | 光装置 / 天台 | 2023 | 24 盏 2200K 灯按当晚真实星等逐一点亮 |
| 04 | 24 小时橱窗 WINDOW 24H | 立面 / 商业 | 2024 | 从不熄灭，亮度跟着整条街的流水起伏 |

---

## 3. 四幕结构（影视化叙事）

| 幕 | 锚点 | 内容 |
| --- | --- | --- |
| 01 | `#scene-hero` | 深夜城市天际线轮播（4 帧）+ 主标题 + 玻璃资料面板 |
| 02 | `#scene-field` | 光场：测光取样，4 张浮动照片 + 测光日志（色温 / 照度） |
| 03 | `#scene-works` | 项目作品：2×2 玻璃卡片，点击进入灯箱 |
| 04 | `#scene-contact` | Contact / 联系我：邮箱、微信、常驻 + 留言表单 + 页脚 |

固定顶栏：左侧工作室字号 `● HAN / LIGHT STUDIO`，右侧当前场景标签、四枚场景圆点（可点击跳转）、动效开关。
顶部 2px 霓虹渐变进度条随滚动推进。

**一幕一屏**：桌面 1440×900 下四幕实测 900 / 900 / 900 / 900（整页 3600px），1024×768 下 768×4；
移动端首屏 845px ≈ 1 屏，其后各幕按内容自然加长（单列卡片、表单展开）。

---

## 4. 设计系统（蓝紫夜城霓虹）

### 4.1 色彩令牌

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--ink` | `#080A16` | 页面底色（深夜蓝黑） |
| `--ink-2` / `--ink-3` | `#0B0E20` / `#11142B` | 图底、输入框底 |
| `--text` | `#E6E9FF` | 主文字（冷白） |
| `--accent` | `#6C7BFF` | 主强调（蓝）：编号、圆点、链接 |
| `--accent-2` | `#B14CFF` | 辅强调（紫）：latin 副标、悬停辉光 |
| `--muted` | `rgba(230,233,255,.60)` | 正文辅助 |
| `--faint` | `rgba(230,233,255,.46)` | 标签 / mono 小字 |
| `--line` | `rgba(150,163,255,.20)` | 玻璃面板描边 |

### 4.2 玻璃面板 + 霓虹内发光

```css
.glass{
  background:linear-gradient(158deg,rgba(27,33,68,.62),rgba(12,15,32,.78) 55%,rgba(8,10,22,.88));
  border:1px solid rgba(150,163,255,.20);
  box-shadow:
    inset 0 1px 0 rgba(230,233,255,.10),      /* 顶部高光 */
    inset 0 0 22px rgba(108,123,255,.17),     /* 蓝内发光 */
    inset 0 -38px 66px rgba(177,76,255,.12),  /* 紫内发光 */
    0 30px 74px rgba(0,0,0,.58);              /* 外投影 */
  backdrop-filter:blur(20px) saturate(145%);
}
```

面板顶部再加一条 `linear-gradient(90deg, 透明 → 紫 → 蓝 → 透明)` 的 1px 霓虹灯管（`.glass::before`）。

### 4.3 排版

- 中文：`PingFang SC / HarmonyOS Sans SC / Microsoft YaHei Light` 系统栈（**零外链**，保证离线可用）
- 西文大标题：`Segoe UI Variable Display`，`font-weight:200`，`letter-spacing:-.045em`
- 标签 / 编号 / 日志：`Cascadia Mono / Consolas`，`letter-spacing:.2em`，全大写
- 主标题 `clamp(2.35rem, 5.9vw, 5.15rem)`，`line-height:1.04`；第二行用 白→紫 渐变裁切文字

### 4.4 断点

| 断点 | 行为 |
| --- | --- |
| ≥981px | 双栏：左文案 + 右玻璃面板 / 2×2 卡片 |
| 681–980px | 单栏，面板转为通栏，卡片仍 2 列 |
| ≤680px | 单栏；光场浮动拼贴变 2 列静态网格；作品卡 1 列；灯箱左右键隐藏、改用滑动 |
| 横屏矮屏 | 各幕 `min-height:auto`，压缩上下留白 |

---

## 5. 动效（含「轮播切换的轻微亮度呼吸」）

| 动效 | 实现 |
| --- | --- |
| **轮播亮度呼吸** | 切帧时给新帧加 `.is-breathing`，关键帧 `brightness(.84)→(1.12)→(1.03)→(1)` + `scale(1.06)→1`，同时叠一层 `mix-blend-mode:screen` 的紫色光晕脉冲（`bloomPulse`）。每 7.6 s 自动切帧，首帧进入时也呼吸一次 |
| 场景切换 | 四帧 `opacity` 交叉淡入 + 9 s 极慢 `scale` 推近（Ken Burns） |
| 浮动照片 | 滚动时按 `data-depth` 做视差 `translate3d`（仅桌面），悬停加霓虹描边 |
| 揭示 | `IntersectionObserver` 触发 `opacity/translateY` 入场 |
| 灯箱 | 遮罩模糊淡入 + 面板上浮，切换作品时图片重播一次轻微呼吸 |
| 常驻微动 | 胶片颗粒抖动、工作室圆点脉冲 |
| **光标黑猫** | `rAF` + `lerp 0.10` 跟随；横向速度控制歪头（±14°）与 `scaleX` 翻转，纵向不转；三档透明度 0.6 / 1.0 / 0.45；触屏与 `prefers-reduced-motion` 退化为原地 `catBreathe` |

**降级**：顶栏「动效 ON/OFF」按钮可即时关闭全部动效（同时停止自动切帧、解除视差）；
`prefers-reduced-motion: reduce` 时动画时长收敛到 0.001ms，页面静态可用。

---

## 6. 图片资产（9 张，全部本地）

来源：Unsplash（Unsplash License），用 `curl` 以 `?w=1920&q=80` 下载原图；
每张都校验 **HTTP 200 + JPEG 文件头 `FF D8 FF` + 位图可解码 + 宽度 ≥ 1200**。

| 文件 | Unsplash Photo ID | 尺寸 | 体积 | 头 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `hero-01-skyline.jpg` | `1496568816309-51d7c20e3b21` | 1920×1080 | 342 KB | FFD8FF | Hero 轮播 01 · 深夜城市天际线（航拍蓝调） |
| `hero-02-harbour.jpg` | `1523482580672-f109ba8cb9be` | 1920×905 | 200 KB | FFD8FF | Hero 轮播 02 · 夜间滨水天际线 |
| `hero-03-avenue.jpg` | `1519501025264-65ba15a82390` | 1920×2402 | 722 KB | FFD8FF | Hero 轮播 03 · 高楼间的夜间街谷；移动端首帧；联系页背景 |
| `hero-04-neon-street.jpg` | `1542051841857-5f90071e7989` | 1920×1281 | 634 KB | FFD8FF | Hero 轮播 04 · 霓虹商业街；光场拼贴 |
| `work-01-lightbox.jpg` | `1519608487953-e999c86e7455` | 1920×1280 | 325 KB | FFD8FF | 作品 01 街角光盒 · 夜间街角灯箱 |
| `work-02-underbridge.jpg` | `1516450360452-9312f5e86fc7` | 1920×1280 | 376 KB | FFD8FF | 作品 02 桥下声光 · 演出光与人群剪影 |
| `work-03-starmap.jpg` | `1519681393784-d120267933ba` | 1920×1281 | 466 KB | FFD8FF | 作品 03 屋顶星图 · 银河夜空 |
| `work-04-window-24h.jpg` | `1554797589-7241bb691973` | 1920×2560 | 679 KB | FFD8FF | 作品 04 24 小时橱窗 · 夜间街市灯箱 |
| `gallery-neon-crossing.jpg` | `1540959733332-eab4deabeeaf` | 1920×1246 | 801 KB | FFD8FF | 光场主图 + 拼贴（霓虹路口） |

合计约 **4.4 MB**，全部相对路径引用，无任何 CDN / 字体 / 图标外链。

### 响应式艺术指导

Hero 四帧都用 `<picture>` 做了移动端换图（`max-width:680px`）：
竖屏首帧改用 1920×2402 的街谷竖图，其余三帧换成更适合竖向裁切的夜景，
避免宽幅航拍在城市天际线以外的区域被裁成一片雾面。桌面端仍用原图。

### 复现下载

```powershell
cd C:\Users\Lenovo\Desktop\personal-sites\v2\han
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\fetch_assets.ps1
```

脚本逐张打印 `OK / 尺寸 / 体积`，任一张不满足校验会直接抛错。

---

## 7. 交互与可访问性

- **光标跟随黑猫（霓虹描边）**：自绘 SVG 黑猫（`fill #06070F` + `stroke: url(#catNeon)` 的 `#6C7BFF → #B14CFF` 线性渐变，双层 `drop-shadow` 霓虹发光 + 一层深色垫底保证亮背景也读得清；两只 `#CDA9FF` 发光眼）。
  - 跟随：`requestAnimationFrame` + `lerp 0.10`（0.09–0.11 区间）；只按**横向**速度决定歪头（±14°）与 `scaleX(-1)` 翻转，纵向不转
  - 三档不透明度：载入 **0.6**（右下安全区，距右 **56px** / 距底 **92px**）→ 移动 **1.0** → 停手 2 s 回落 **0.45**，**永不归零**
  - 容器与 `<svg>` 都 `pointer-events: none`；并用 `avoid()` 把猫推离 Hero 玻璃卡与联系表单的包围盒（依次尝试上/左/右/下四个落点，取第一个仍完整在视口内的），保证**永不压住卡片/按钮/输入框** —— 桌面跟随态与触屏滚动到联系页都已实测 `overlap = false`
  - 降级：`(hover:hover) and (pointer:fine)` 不成立（触屏）→ 原地 `catBreathe` 呼吸（固定右下角，鼠标事件不再改变位置，滚动时仍会避开表单）；`prefers-reduced-motion: reduce` → 既不跟随也不位移（`animation: none`）
  - 锚点边距由 CSS 变量 `--cat-r / --cat-b` 提供（桌面 56 / 92，触屏 16 / 14），JS 读取同一份数值，避免两处硬编码走偏
- **轮播**：`‹ / ›` 按钮、自动播放（7.6 s）、切帧带亮度呼吸；标签页隐藏时暂停
- **场景导航**：四枚圆点平滑跳转，当前场景高亮，顶栏标签同步（`SCENE 01…04`）
- **作品灯箱**：卡片即按钮；`←/→` 切换作品、`Esc` 关闭、`Tab` 焦点限制在面板内、关闭后焦点回到原卡片
- **表单**：本地校验（姓名非空 / 邮箱格式 / 留言 ≥ 6 字），错误字段描边 + `aria-live` 状态文案，提交后按钮进入「已记录」态；**不发任何网络请求**
- **复制微信号**：`navigator.clipboard`，失败回退 `execCommand`，成功后按钮文案变「已复制」
- **可访问性**：跳转链接「跳到作品」、`aria-label` 分组、`aria-pressed` 动效开关、`:focus-visible` 双像素焦点环、装饰图 `alt=""`（小猫整体 `aria-hidden="true"`）、`prefers-reduced-motion` 降级、无 JS 时 `.reveal` 内容直接可见

---

## 8. 验收自查（v2 王仁睿智同标准）

自动化脚本：`node tools/shoot.mjs`（Edge headless + 原生 CDP，无第三方依赖），
产物为 `preview/*.png` 与 `preview/report.json`，**23 项检查全部 PASS，控制台 0 error**。
另有 `python tools/check_html.py` 做静态体检（标签配对 / 重复 id / `alt` 缺失 / 外链扫描 / CSS 括号与令牌），退出码 0。

**场景高度实测**（`node tools/measure.mjs`，`getBoundingClientRect`）：

```
[desktop 1440×900] 视口=900 页面总高=3600   ← 四幕 900/900/900/900，正好一屏一幕
[tablet  1024×768] 视口=768 页面总高=3072   ← 四幕 768/768/768/768
[mobile   390×844] 视口=844 页面总高=5020   ← 首屏 845（≈1 屏），其后各幕按内容自然加长
```

| # | 验收项 | 结果 | 证据 |
| --- | --- | --- | --- |
| 1 | 可离线双击打开，无外部请求 | PASS | `performance.getEntriesByType('resource')` 中 http(s) 条目为空；DOM 中 `src/href` 无 http(s) |
| 2 | 桌面 1440×900 四幕各占满一屏 | PASS | 四幕高度差均 ≤1px，整页 3600 = 4×900 |
| 3 | 桌面 1440×900 首屏完整 | PASS | `preview/desktop-1440x900.png` |
| 4 | 移动 390×844 无横向溢出 | PASS | `scrollWidth === clientWidth === 390` |
| 5 | 移动端 hero 换用竖图 | PASS | `currentSrc = hero-03-avenue.jpg (1920×2402)` |
| 6 | 4 张背景轮播可切换 | PASS | 点下一帧：index 0→1，`.is-breathing` 为 true，计数 01→02 |
| 7 | 轮播切换带轻微亮度呼吸 | PASS | `class .is-breathing` + `@keyframes breathe/bloomPulse`；快照 `preview/desktop-hero-breathe.png` |
| 8 | 场景圆点 / 标签同步 | PASS | 滚到联系页：`[false,false,false,true]`，标签 `SCENE 04 / CONTACT` |
| 9 | 4 个作品卡片 → 灯箱详情 | PASS | 点第 2 张：`桥下声光 2/4`，图片 `naturalWidth>0`，`→` 切到 `屋顶星图 3/4`，`Esc` 关闭 |
| 10 | 表单空提交提示 / 合法提交通过 | PASS | 3 个字段标红 + 提示文案；填好后状态转「校验通过」且 `is-warn=false` |
| 11 | 邮箱 `mailto:` 正确 | PASS | `mailto:2491053751@qq.com` |
| 12 | 关键文案齐全 | PASS | `韩广豫 / HAN GUANGYU / 2491053751@qq.com / han_light_lab / 四个作品名` 全部命中 |
| 13 | 16 张 `<img>` 全部加载成功 | PASS | `broken = []` |
| 14 | 控制台无报错 | PASS | `consoleErrors = []` |
| 15 | 静态体检（标签/id/alt/外链） | PASS | `check_html.py` 退出码 0，无未闭合标签、无重复 id、无缺 `alt`、无外链 |
| 16 | 小猫载入态：0.6 / 距右 56 / 距底 92 | PASS | rect = (1340, 764, 44×44)，`rightGap 56`、`bottomGap 92`、`opacity .6` |
| 17 | 小猫 `pointer-events: none`（容器 + SVG） | PASS | `pointerEvents = none`（容器）与 `none`（`svg`）双读数 |
| 18 | 小猫与 Hero 玻璃卡不交叠 | PASS | 猫 (1340,764)–(1384,808) vs 卡 (1057,395)–(1388,753) → `overlap = false`（11px 间距） |
| 19 | 小猫跟随鼠标、横向翻转 | PASS | 鼠标移到 (560,250) 后猫落到 (533,205)，位移 982px，`opacity 1`，`art = scaleX(-1)` |
| 20 | 静止 2 s 回落 0.45（不归零） | PASS | 停手 2.5 s 后 `opacity 0.45`，全程无 0 |
| 21 | 触屏原地呼吸 / 减动效不跟随 | PASS | 触屏：`static=true, animationName=catBreathe`，且派发 `pointermove` 前后 rect 均为 (340,796)；`prefers-reduced-motion: reduce`：鼠标移动前后 rect 均为 (1340,764)、`animationName=none` |
| 22 | 触屏首屏：猫不压玻璃卡与轮播计数 | PASS | 猫 (340,796) vs 卡 (398–754)、计数框：`panelInter=false`、`counterInter=false` |
| 23 | 触屏联系页：猫不压表单 | PASS | 滚动到联系页后猫退到表单上方 (340,726)，`form.top=763` → `overlap=false` |

补充实测（HTTP 方式，`python -m http.server 8080`）：

```
200 17340  http://127.0.0.1:8080/v2/han/                      （index.html）
200 36569  http://127.0.0.1:8080/v2/han/styles.css
200 17273  http://127.0.0.1:8080/v2/han/script.js
200 350344 http://127.0.0.1:8080/v2/han/assets/hero-01-skyline.jpg
200 1968   http://127.0.0.1:8080/v2/han/preview/han-qr.png
```

---

## 9. 截图清单

| 文件 | 说明 |
| --- | --- |
| `preview/desktop-1440x900.png` | 桌面首屏（轮播第 1 帧） |
| `preview/desktop-hero-breathe.png` | 切帧亮度呼吸峰值时刻 |
| `preview/cat-idle.png` | 小猫无操作态（右下安全区，opacity 0.6，距右 56 / 距底 92） |
| `preview/cat-follow.png` | 小猫跟随态（鼠标移到左上天空区，猫到 (533,205)，opacity 1.0，位移 982px） |
| `preview/desktop-field.png` | 场景 02 光场（浮动拼贴 + 测光日志） |
| `preview/desktop-works.png` | 场景 03 项目作品（2×2 玻璃卡） |
| `preview/desktop-modal.png` | 作品灯箱（桥下声光 2/4） |
| `preview/desktop-contact.png` | 场景 04 联系（邮箱 / 微信 / 表单） |
| `preview/desktop-form-ok.png` | 表单通过校验的状态 |
| `preview/desktop-1440x900-full.png` | 桌面整页长图（1440×3728） |
| `preview/mobile-390x844.png` | 移动首屏 |
| `preview/mobile-390-field.png` | 移动光场（静态 2 列拼贴） |
| `preview/mobile-390-works.png` | 移动作品（单列） |
| `preview/mobile-390-contact.png` | 移动联系 |
| `preview/mobile-390x844-full.png` | 移动整页长图 |
| `preview/han-qr.png` | 二维码 → `http://127.0.0.1:8080/v2/han/` |

---

## 10. 目录结构

```
v2/han/
├── index.html              单页四幕
├── styles.css              设计令牌 + 玻璃/霓虹 + 响应式
├── script.js               轮播 / 场景 / 灯箱 / 表单 / 动效开关
├── README.md
├── assets/                 9 张夜景照片（本地、已校验）
├── preview/                截图 + 二维码 + report.json
└── tools/
    ├── fetch_assets.ps1    curl 下载 + 文件头/宽度校验
    ├── shoot.mjs           CDP 截图 + 23 项交互回归（含四幕一屏、小猫 8 项）
    ├── measure.mjs         三档视口下逐幕高度测量
    ├── check_html.py       静态体检（标签/id/alt/外链/CSS 括号）
    └── tune.mjs            移动端首帧换图选型试片
```

---

## 11. 已知限制

- 留言表单是**本地演示**：只做校验与状态反馈，不发请求（已写在表单底部与状态文案里）。
- 微信号 `han_light_lab` 是占位，复制按钮复制的是这个占位串。
- 微信二维码 / 真实社交链接未提供，故只放文字与复制按钮。
- 图片为第三方图库素材，仅用于课程作业展示；正式上线应替换为本人拍摄的夜景测光原片。
- 自动播放尊重 `document.hidden` 与系统「减少动效」设置；如需完全静止，点顶栏「动效 ON」切到 OFF。
- 光标小猫是**装饰层**（`aria-hidden`、`pointer-events: none`）：桌面端跟随鼠标，触屏设备固定在右下角（34px，距右 16 / 距底 14）只做呼吸，`prefers-reduced-motion` 下完全静止。

---

## 12. 版权与致谢

- 摄影素材：Unsplash（https://unsplash.com/license），摄影师归各自所有，Photo ID 见第 6 节。
- 站点代码（HTML / CSS / JS）为本作业原创，未使用任何前端框架或第三方库。
- 视觉参考：`ryota.top` 的录屏拆帧（`dsh-chaoxing/ref_frames/f_01…f_10.jpg`），只借鉴「全屏电影场景 + 玻璃面板 + 大字号联系页」的叙事结构，配色、版式与文案均为本变体重新设计（蓝紫夜城霓虹）。
