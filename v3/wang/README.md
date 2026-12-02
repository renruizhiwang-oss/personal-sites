# 王仁睿智 · v3 滚动驱动 3D 电影感作品集

> 课程作业「AI 辅助个人可分享网页设计」· 第三版：滚动即镜头运动。

## 一、成品与打开方式

| 项目 | 内容 |
| --- | --- |
| 目录 | `C:\Users\Lenovo\Desktop\personal-sites\v3\wang\` |
| 入口 | `index.html`（同目录 `styles.css` / `script.js` / `assets/` / `preview/`） |
| 本地链接 | `file:///C:/Users/Lenovo/Desktop/personal-sites/v3/wang/index.html` |
| 双击打开 | 支持（无构建、无服务器依赖） |
| http 验证 | `python -m http.server 8765 --bind 127.0.0.1` → `http://127.0.0.1:8765/index.html` |
| 运行时外链 | **0**（HTML/CSS/JS 检索 `https?://` 只命中噪点 data-URI 里的 `xmlns="http://www.w3.org/2000/svg"`，属命名空间标识、不发起请求；真实外链只有 `mailto:`） |
| 依赖 | 纯 HTML + CSS + 原生 JS，零 CDN、零 Web Font、零第三方库 |

## 二、五章结构（滚动即镜头运动）

| 章 | 锚点 | 内容 | 滚动时的镜头行为 |
| --- | --- | --- | --- |
| 01 LOADER | `#loader` | 全屏遮罩、0–100 计数器、品牌字 mask 揭开、SKIP | 1.18s 计数 + 0.72s 文字上浮，遮罩整体上移淡出（总时长 ≈1.6s） |
| 02 HERO | `#hero` | 幽灵描边字 + 逐字入场的中文名 + 上下细线 + 暖金调色照片 + 鼠标视差 + 光扫按钮 + 竖排侧标 | 背景层随鼠标 ±12px/±8px 位移（lerp 0.08），3 层照片 6s 交叉淡入 |
| 03 Z-CORRIDOR | `#corridor` | 6 个作品卡沿 Z 轴排开（间距 420，相机 0→2100），焦点卡约 1000px 宽；底部左侧玻璃信息条 | 滚动 = 相机前进；焦点卡清晰占画面主体，远景卡虚化压暗，掠过相机的卡虚化淡出 |
| 04 PARALLAX STORY | `#story` | 3 层图片不同速度、文字 clip-path 逐行揭示、底部横向滚动字幕 | 层速度 0.10 / 0.22 / 0.34，位移分别为 −24 / −52.8 / −81.6px（p=0.4 时） |
| 05 TILT GALLERY + CONTACT | `#gallery` `#contact` | 6 张倾斜照片墙（≤10°）+ 灯箱；玻璃 Contact 卡 + 表单 + 页脚署名 | 鼠标驱动 rotateX/rotateY，离开回正 |

页面装饰：`grain`（SVG feTurbulence 噪点，纯 CSS，静态）+ `vignette`（径向暗角）+ 一层 canvas 微尘（≤60 粒子）。

## 三、交互实现与读数（全部实测）

### a) 顶部进度条 + 右侧章节圆点
- 进度条：`scrollY / (scrollHeight - innerHeight)` → `scaleX()`，2px 高，琥珀→冰蓝渐变。
- 圆点：5 个 `.chapter`，点击 `scrollIntoView({behavior:'smooth'})`；滚动时按 `offsetTop` 计算当前章节，写 `is-active` + `aria-current`。
- 读数：滚动到走廊段时右侧 `02 CORRIDOR` 高亮，到联系段时 `05 CONTACT` 高亮（见 `preview/contact.png`）。

### a2) HERO「高级感」组件（8 条）
| # | 组件 | 实现 | 实测 |
| --- | --- | --- | --- |
| 1 | 幽灵字层 | `.hero__ghost` 叠在主标题后，`-webkit-text-stroke: 1px rgba(232,241,236,.10)`，字号 **1.42×**、`letter-spacing: -0.05em`、`opacity .07`、整体 `translate(-6px,-10px)`（只从实字上方露一圈轮廓，不与实字笔画粘连） | 主标题 120px → 幽灵字 **170.4px**；opacity `0.07`；transform `matrix(1,0,0,1,-6,-10)` |
| 2 | 主标题排版 | 颜色 **奶白 `#EAF0EA`**（实色，无渐变）；字距 `-0.035em`；四字拆 `.ch`，`translateY(24px) + opacity 0→1`，间隔 70ms（0.05/0.12/0.19/0.26s），ease-out；`body.is-ready`（loader 结束时加）才启动 | `getComputedStyle(标题).color = rgb(234, 240, 234)`；`letter-spacing = -4.2px`；四字 opacity 均到 1 |
| 3 | 细线体系 | 标题上方 1px × 64px 金线 `rgba(201,162,39,.45)` + kicker；右侧 `EST. 2022 / NANJING`；标题下 1px 通栏线到 `min(46vw,620px)`，色 `rgba(232,241,236,.16)` | 见 `preview/hero.png` |
| 4 | 照片调色 | `.hero__layer { filter: saturate(.86) contrast(1.08) brightness(.96) }`；暖金 12% `mix-blend-mode: soft-light` 的 `.hero__grade` **放在 `#heroCarousel` 内部**（文字层之上不再有任何叠层） | 计算值 `saturate(0.86) contrast(1.08) brightness(0.96)`；标题 color = `rgb(234, 240, 234)`，未被染色 |
| 5 | 鼠标视差 | 背景容器 `translate3d(nx×12, ny×8, 0)`，`lerp 0.08`，鼠标离开归零；reduce / ≤768 不启用 | 中心 (720,450) → `translate3d(-0.05px,0.02px,0)`；右上 (1330,120) → `translate3d(10.12px,-5.84px,0)` |
| 6 | 光扫按钮 | `.mag::after` 26% 宽斜向白光，hover 时 `translateX(-160%) → 560%`，0.6s；静止内发光 `inset 0 1px 0 rgba(255,255,255,.25)` | 静止 `matrix(…, -44.15, 0)` → hover 中 `matrix(…, 194.75, 0)` |
| 7 | 竖排侧标 | 左 28px，`writing-mode: vertical-rl`，字距 .3em，opacity .5，文案 `SCROLL TO ENTER — 01/06` | 计算值 `vertical-rl`；≤768 隐藏 |
| 8 | 层次压边 | 顶部 120px、底部 180px 黑色渐隐 + `radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,.55))` | 见 `preview/hero.png` 四角 |

### a3) 微信号一键复制（联系方式）
- 卡片 `<button data-copy="Nishikigi200822">`，点击写剪贴板（`navigator.clipboard.writeText`，失败退回 `textarea + execCommand('copy')`），弹 toast「微信号已复制」，卡片描边短暂变绿。
- 小字「备注：作品集」；邮箱仍 `renruizhiwang@gmail.com`。
- 实测（http 授权后读回）：剪贴板内容 = **Nishikigi200822**；toast 文案 = 微信号已复制。

### b) 3D 走廊（核心，v2 返工版）
- 结构：`.corridor`（520vh）→ `.corridor__sticky`（sticky 100vh）→ `.scene3d`（perspective 1400px）。
- 卡片：`clamp(520px, 64vw, 1024px)`、16:10，1440 下焦点卡渲染宽 **998–1026px**。
- 相机：`camera = progress × 2100`；间距 **420**，焦点平面 **600**；每张卡 `d = 600 + i×420 − camera`（6 张卡共 5 段 = 2100，走廊总长 6×420≈2520）。
- 投影：`sProj = 1400/(1400+d)`，再乘补偿 `COMP = (1400+600)/1400 ≈ 1.4286`，使焦点卡渲染回 1:1。
- 峰值：`peak = 1 + 0.08 × clamp(1 − |d − 600| / 300)` → 掠过焦点时 1.0 → 1.08 → 1.0。
- 隧道错位：奇数卡在左壁、偶数卡在右壁，`x = ±6.5vw × s`、`rotateY = ∓7°`，并叠加 `sin` 微摆。
- 景深（按是否已越过焦点分两段，焦距约 220/80px 保持清晰）：
  - 焦点与中段：`blur = 0`（220 以内）/ 3px（d≈1000）/ 6px（d≥1300），`brightness` 1 → 0.42；
  - 已越过焦点朝相机靠近：`blur` 0 → 8px、`brightness` 1 → 0.35、`opacity` 1 → 0；
  - `d ≤ 0`：`blur 8px + opacity 0`，靠 `.card3d { transition: opacity .35s linear }` 淡出而不是瞬间消失；
  - 当前项目（active）永远强制 `blur 0 / brightness 1 / opacity 1`，保证"焦点卡清晰"。
- 右侧 HUD 改为**底部左侧横条**：`PROJECT 04/06 · 玻璃之后 BEHIND THE GLASS · 城市观察 · 2024` 一行标题 + 最多两行描述，宽 `min(46vw,720px)`，`blur(14px)` 玻璃底板，位置 `left 4vw / bottom 3vh`，不压焦点卡（焦点卡底边约 y=760，信息条顶边 y≈782）。

**四个滚动位置的中心卡读数（实测，1440×900）**

| 滚动 | 中心卡 | `getBoundingClientRect().width` | 焦点卡 filter | 远景卡 filter | transform |
| --- | --- | --- | --- | --- | --- |
| 0% | 01 折叠街角 | **998** | `blur(0px) brightness(1)` | `blur(6px) brightness(0.42)`（d=2700） | `translate3d(-101.1px,-10.8px,0) scale(1.08) rotateY(7deg)` |
| 35% | 03 水位线 | **924** | `blur(0px) brightness(1)` | `blur(6px) brightness(0.42)`（d=1965） | `translate3d(-93.6px,-10px,0) scale(0.9997) rotateY(5.41deg)` |
| 65% | 04 玻璃之后 | **1026** | `blur(0px) brightness(1)` | `blur(6px) brightness(0.42)`（d=1335） | `translate3d(103.9px,11.1px,0) scale(1.1103) rotateY(-5.65deg)` |
| 100% | 06 折光 | **997** | `blur(0px) brightness(1)` | `blur(0px) brightness(1)`（此刻无更远卡） | `translate3d(101.1px,10.8px,0) scale(1.08) rotateY(-8.04deg)` |

- 背景不再是纯黑：`.corridor__sticky::before` 叠了「中心暖光 `rgba(201,162,39,.15)` + 底部环境光 + 四周暗角」，`::after` 是 32vh 的底部渐隐。
- 键盘 ↑ ↓ 在走廊可见时接管，按卡片序号吸附滚动；圆点可直接跳章。

### c) 光标跟随小猫
- 复用 v2 的手绘 SVG（耳 / 头 / 身 / 尾 / 前爪），`rAF + lerp 0.10`，横向速度决定歪头（±16°），朝向用 `scaleX` 翻转，渲染偏移 `translate(-70%,-115%)` 让猫贴在光标左上方。
- 三档透明度：`0.45`（静止 1.6s）/ `0.6`（指针在玻璃 / 文字 / 按钮链接上）/ `1.0`（空白处），对应 class `is-live` / `tone-1` / `tone-2`。
- `pointer-events: none`（容器与 SVG 都设）；桌面端初始锚点在 **右下安全区**（距右 56、距底 92），并用 `avoid()` 把 CTA 按钮 / 引言段 / 右侧章节圆点三个包围盒纳入避让（重叠时向最近一条边推出 8px）；悬停在按钮/链接上时渲染偏移抬到 `translate(-70%,-195%)`，不再糊住控件。
- 读数：鼠标 (300,770) → `data-x=300.1 data-y=760.0 tone=2 scaleX(-1)`；鼠标 (1120,700) → `data-x=1119.9 data-y=700.0 tone=1 scaleX(1)`。
- 锚点读数：`data-x=1384 data-y=808`（= 1440-56 / 900-92）；猫 rect (1352,755,46×46) 与按钮 rect (148,592,138×54) 相交判定 false。
- 触摸设备 `.is-static` + `cat-breathe` 3.8s；`prefers-reduced-motion` 下隐藏。

### d) magnetic 按钮
- 半径 130px 内按 `0.22` 系数跟随光标，`clamp(±12px)`；离开归零。
- 读数：靠近时 `translate3d(8.73px, 5.14px, 0)`（`data-mx=8.73` `data-my=5.14`）→ 移开 `translate3d(0,0,0)`。

### e) 倾斜照片墙
- `mousemove` 取相对位置 → `rotateX(-py×20)`、`rotateY(px×20)`，各 `clamp(±10°)`，附 `translateZ(18px)`；`mouseleave` 归零。
- 读数：`rotateX(6.05deg) rotateY(6.97deg) translateZ(18px)` → 离开 `rotateX(0deg) rotateY(0deg)`（`data-rx/data-ry` 同步）。
- ≤768px 与 reduced-motion 下禁用（CSS `transform: none !important`）。

### f) 灯箱
- 每张倾斜卡 `data-img/title/en/desc/year`；点击或 Enter 打开，`1/N` 页码 + 左右箭头 + `←` `→` 切换 + `Esc` / 点遮罩关闭；`body.is-locked` 锁滚，焦点归还原元素。
- 读数：打开 `02 / 06 · 砖的第二层`、`body.is-locked=true`；`→` 后页码 `03`；`Esc` 后 `aria-hidden=true`、锁滚解除。

### g) 文字遮罩揭示
- `.line span` 初始 `clip-path: inset(0 0 105% 0)` + `translateY(12%)`，滚动到阈值后加 `.is-in` → `inset(0 0 -6% 0)`；三行阈值 0.14 / 0.22 / 0.32，触发一次后保持。
- 读数：`revealed = [true, true, true]`。

### h) 颗粒 + 暗角
- `.grain`：内联 SVG `feTurbulence` 生成的 180×180 噪点，`opacity .085`、`mix-blend-mode: overlay`，纯 CSS 静态，不跑动画。
- `.vignette`：径向 + 上下渐变压暗，`pointer-events: none`。

### i) canvas 微尘（加分项）
- 单层 canvas，粒子数 `min(60, max(24, 面积/26000))`，实测 **50** 粒；随滚动做 `offset` 视差；`visibilitychange` 时 `cancelAnimationFrame` 暂停，回到页面再恢复。
- 读数：`__dustState() → {count: 50, running: true}`；页面隐藏后 `running: false`。

## 四、图片（10 张，全部本地）

下载命令：`curl -f -o assets/<name>.jpg "https://images.unsplash.com/<photo-id>?w=1600&q=80"`（只在下载时联网，运行时零外链）。

| 文件 | Unsplash photo ID | 尺寸 | 用途 |
| --- | --- | --- | --- |
| `hero-01.jpg` | `photo-1487958449943-2429e8be8625` | 1600×1067 | HERO 轮播第 1 帧（白色折面建筑） |
| `hero-02.jpg` | `photo-1470071459604-3b5ec3a7fe05` | 1600×953 | HERO 轮播第 2 帧 + STORY 远景层 |
| `hero-03.jpg` | `photo-1519681393784-d120267933ba` | 1600×1068 | HERO 轮播第 3 帧 + STORY 前景层 |
| `story-01.jpg` | `photo-1503387762-592deb58ef4e` | 1600×900 | STORY 中景层 |
| `work-01.jpg` | `photo-1600585154340-be6161a56a0c` | 1600×1067 | 作品 01 折叠街角（走廊 / 倾斜墙 / 灯箱） |
| `work-02.jpg` | `photo-1600607687939-ce8a6c25118c` | 1600×1088 | 作品 02 砖的第二层 |
| `work-03.jpg` | `photo-1497366754035-f200968a6e72` | 1600×1068 | 作品 03 水位线 |
| `work-04.jpg` | `photo-1486406146926-c627a92ad1ab` | 1600×1067 | 作品 04 玻璃之后 |
| `work-05.jpg` | `photo-1518005020951-eccb494ad742` | 1600×2041 | 作品 05 上城仰望 |
| `work-06.jpg` | `photo-1441974231531-c6227db76b6e` | 1600×1066 | 作品 06 折光 |

校验（两道）：① 文件头三字节 `FF D8 FF`；② Pillow 打开取尺寸，宽度全部 1600 ≥ 1200。图片来源 Unsplash（Unsplash License）。

## 五、性能取舍

1. **只用 transform / opacity 做动画**：走廊每帧只写 `transform / opacity / filter`，不改布局属性；`will-change` 只给 `.card3d-anchor`、`.cat__body`、`.layer`、`.tilt` 这些真正运动的元素。
2. **单一滚动调度**：`scroll` 监听 `{passive:true}` + `requestAnimationFrame` 节流，一次 rAF 内同时更新进度条、章节、走廊、视差，避免多个监听器各自触发。
3. **走廊用"手动投影"而不是 `translateZ`**：`scale = P/(P+d)` 直接算，避开 `preserve-3d` 下 `z-index` 失效导致的遮挡错乱；同时避免 6 张卡在 3D 上下文里逐帧合成。
4. **噪点用 CSS 内联 SVG**，不跑 canvas；只有一层 canvas（微尘），且 `visibilitychange` 暂停、`prefers-reduced-motion` 与 ≤768px 直接不初始化。
5. **移动端降级**：走廊变纵向卡片流（`position: relative`，无 3D 计算），倾斜与灯箱倾斜感取消，猫改呼吸，微尘不启动，保证 390px 无横向滚动。
6. **加载**：图片全部 `loading="lazy"`（除 HERO 背景由 CSS 引入），首屏只等 3 张 hero。
7. 已知代价：520vh 的走廊意味着滚动距离较长；`filter: blur()` 在低端 GPU 上较贵，因此只在远离焦点（`|d|>2200` 或 `d<600`）时启用，且半径 ≤7px。

## 六、验证记录

| 验收项 | 方法 | 结果 |
| --- | --- | --- |
| file:// 零报错 | 注入 `error` / `unhandledrejection` 后重载 | `window.__errs = []` |
| http 零报错 | `python -m http.server 8765` 后访问 | `errs = []`，16 张 img 全部 `naturalWidth=1600` |
| 1440×900 无横向滚动 | `scrollWidth` vs `clientWidth` | 1425 / 1425 |
| 390×844 无横向滚动 | 同上 | 390 / 390 |
| 走廊四处读数不同 | 读取中心卡 transform / 宽度 / filter | 0/35/65/100% 四张卡宽 998/924/1026/997，filter 均 `blur(0) brightness(1)`，远景均 `blur(6px) brightness(.42)`；transform 四组互不相同 |
| 猫两处坐标不同 | CDP `mouseMoved` 两次 | (300.1,760.0) / (1119.9,700.0)，朝向相反 |
| magnetic 位移 | 靠近 / 离开读 `data-mx/my` | 8.73,5.14 → 0,0（≤12px 上限） |
| 倾斜卡读数 | mousemove / mouseleave | `rotateX 6.05° rotateY 6.97°` → `0°/0°` |
| 灯箱可开可关 | 点击 / → / Esc | `02/06` → `03` → `aria-hidden=true` |
| 文字揭示 | 读取 `.is-in` | `[true,true,true]` |
| 粒子层 | `__dustState()` | `{count:50, running:true}` |
| 减动效 | `Emulation.setEmulatedMedia` reduce | 走廊 `position: relative`、`dust display:none`、`cat display:none`、`sw=cw=1425`；HERO 视差 `data-px=0/py=0`、逐字 opacity 均 1 |
| HERO 视差 | 鼠标从中心移到右上读 `#heroCarousel` | `(-0.05px, 0.02px)` → `(10.12px, -5.84px)` |
| 按钮光扫 | hover 前后读 `::after` transform | `matrix(…,-44.15,0)` → `matrix(…,194.75,0)` |
| 微信复制 | 点击卡片后读剪贴板 + toast | 剪贴板 = `Nishikigi200822`；toast = 「微信号已复制」 |
| 标题配色 | `getComputedStyle(.hero__name .ch).color` | `rgb(234, 240, 234)`（#EAF0EA，无叠层染色） |
| 猫不压按钮 | `.cat` 与 `#magBtn` 的 rect 相交判断 | 猫 (1352,755) vs 按钮 (148,592) → 相交 false；hover 时抬到 (185,530) 仍 false |
| 移动端 | 390 触屏模拟 | 走廊纵向流、`cat is-static`（`cat-breathe`）、倾斜 `transform:none` |

## 七、截图（`preview/`）

`loader.png`（计数器 + 品牌 mask 揭开中）、`hero.png`（默认态）、`hero-hover.png`（悬停主按钮：光扫 + 背景视差）、`contact-copy.png`（微信号复制 toast）、`corridor-00.png`、`corridor-35.png`、`corridor-65.png`、`corridor-100.png`、`story.png`、`gallery.png`、`gallery-tilt.png`（倾斜生效）、`lightbox.png`、`contact.png`、`cat-1.png`、`cat-2.png`、`mobile-hero.png`、`mobile-corridor.png`、`mobile-contact.png`、`reduced-motion.png`、`http-hero.png`（http 下渲染）。

> 截图提示：走廊相关截图都是 `window.scrollTo({top, behavior:'instant'})` 后拍的；若用平滑滚动脚本抓图，需要等 400ms 以上再截。

## 八、文件清单

```
personal-sites/v3/wang/
├── index.html      # 5 章单页 + 灯箱 + toast + canvas
├── styles.css      # 变量、玻璃、走廊、视差、灯箱、响应式、减动效
├── script.js       # loader / 轮播 / 猫 / magnetic / 走廊 / 视差 / 倾斜 / 灯箱 / 表单 / 微尘
├── assets/         # 10 张本地 JPG（1600 宽）
├── preview/        # 17 张验证截图
└── README.md
```

## 九、与前两版的关系

- v1 `personal-sites/wang/`：浅色圆角卡片站（静态、纵向渐显）。
- v2 `personal-sites/v2/wang/`：深色场景式长页（背景轮播 + 光标小猫，仍是"分屏叙事"）。
- v3（本版）：把叙事改成**滚动驱动的镜头运动**——走廊用真实景深计算推进，视差层与文字遮罩都挂在同一套滚动调度上。三版互不依赖，可分别打开。
