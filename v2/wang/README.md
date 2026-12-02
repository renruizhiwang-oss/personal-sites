# 王仁睿智 · 电影感作品集 v2（课程作业）

> 「AI 辅助个人可分享网页设计」· 第二版：复刻 ryota.top 那类「场景式电影长页」语言。

## 一、成品与打开方式

| 项目 | 内容 |
| --- | --- |
| 成品目录 | `C:\Users\Lenovo\Desktop\personal-sites\v2\wang\` |
| 入口 | `index.html`（同目录 `styles.css` / `script.js` / `assets/`） |
| 本地链接 | `file:///C:/Users/Lenovo/Desktop/personal-sites/v2/wang/index.html` |
| 打开方式 | 双击 `index.html` 即可，无需服务器、无需构建 |
| 运行时外链 | **0 个**（HTML / CSS / JS 全文检索 `https?://` 无命中；图片全部本地 `assets/*.jpg`） |

## 二、结构（6 个 100vh 场景）

每个场景都是「全幅背景图 + 深色渐层 + 玻璃面板 + 左上角 mono 小标」，面板统一 `backdrop-filter: blur(18px) saturate(140%)`。

| 场景 | 锚点 | mono 小标 | 内容 |
| --- | --- | --- | --- |
| 01 OPENING | `#scene-01` | `SCENE 01 / OPENING` | 3 张全屏背景图轮播（6s 交叉淡入）+ 小引言 + 超大中文名（clamp 40→96px）+ 英文名 + 主按钮「进入作品集」+ 次级按钮 + 三项数据 |
| 02 ABOUT | `#scene-02` | `SCENE 02 / ABOUT` | 自我介绍：方向、工作方法、「有地方可坐」的底线 + 三格数据 |
| 03 WORKS | `#scene-03` | `SCENE 03 / WORKS` | 5 个作品卡片（顶行 2 张 2.5:1 影视画幅 + 底行 3 张），图 + 中文标题 + 英文副标 + 分类胶囊；点击进灯箱 |
| 04 NOTES | `#scene-04` | `SCENE 04 / NOTES` | 拼贴手账：5 张宝丽来式图片，`rotate(-4°/+4°)` 错落 + 长阴影，hover 回正 |
| 05 QUOTE | `#scene-05` | `SCENE 05 / QUOTE` | 大字引言「空间不是被看见的，是被用旧的。」 |
| 06 CONTACT | `#scene-06` | `SCENE 06 / CONTACT` | 左：超大 Contact / 联系我 / 大号邮箱 / 两张玻璃社交卡；右：玻璃表单 |

页面底部是 mono 页脚；顶栏固定左上两行 logo（`王仁睿智` / `WANG RENRUIZHI · STUDIO`），右上 6 个场景圆点。

场景高度实测（1440×900，`Emulation.setDeviceMetricsOverride` 后读取 `getBoundingClientRect`）：**六个场景全部 = 900px，正好 100vh**。WORKS 原本因 5 张卡片完整网格撑到 1051px，现已压缩为「2 张 2.5:1 + 3 张 1.68:1」的紧凑网格并把面板内边距收到 22px、该场景底部内边距收到 2.6vh，面板高 753px、网格底边距场景底 54px，既不出 900px 也不裁切。

## 三、交互清单

| # | 交互 | 实现 | 实测 |
| --- | --- | --- | --- |
| 1 | 背景轮播 | 3 层 `.carousel__layer`，`setInterval` 6000ms 切换 `is-active`，`opacity 1.7s` 交叉淡入 + 缓慢推近；标签页隐藏时暂停 | 6.5s 后 active 索引 0 → 1，两张截图不同 |
| 2 | 光标跟随小猫 | 手绘 SVG 黑猫剪影（耳朵 / 头 / 身体 / 尾巴 / 前爪，自绘 path，非素材照搬）。**初始锚点在右下角安全区（距右 56px、距底 92px）**，加载后先淡入 0.4s 再开始跟随，绝不压住引言/标题；跟随用 `requestAnimationFrame` + `lerp 0.105`，横向速度决定歪头（±16°）与朝向翻转（`scaleX`），渲染时 `translate(-70%,-115%)` 让猫贴在光标**左上方**而不是盖住指针所指的文字；位置夹在视口内 | 默认位置实测 rect = (1352, 755)、46×46、`opacity .85`、`pointer-events: none`，与 hero 面板 rect 无交集；鼠标移到 (320,826) 后猫落到 (288,773) 且 `scaleX(-1)`，两处截图不同且都不压字 |
| 3 | 触摸设备降级 | `(hover:hover) and (pointer:fine)` 不成立 → 加 `.is-static`，固定右下角，`cat-breathe` 3.8s 呼吸动画，不跟随 | 390 触屏模拟下 class=`cat is-static`，`animationName=cat-breathe` |
| 4 | 减动效 | `prefers-reduced-motion: reduce` → 不启动 rAF、不呼吸、轮播瞬时切换 | CSS 媒体查询 + JS 判断双重生效 |
| 5 | 场景圆点导航 | 点击 `scrollIntoView({behavior:'smooth'})`；滚动时按 `offsetTop` 计算当前场景，写 `is-active` + `aria-current` | 点击后对应 dot 高亮（OPENING → WORKS → CONTACT 逐屏验证） |
| 6 | 灯箱画廊 | 点击 / Enter 打开；大图 + 标题 + 英文副标 + 一句描述 + 年份 + `01 / 05` 页码 + 左右箭头；`←` `→` 切换、`Esc` 关闭、点遮罩关闭、`body` 锁滚、焦点归位 | 打开后 `is-open=true`、`aria-hidden=false`、`body.is-locked`；→ 后页码 01→02；Esc 后关闭且解锁 |
| 7 | 表单校验 + toast | Name ≥2 字符、Email 正则、Message ≥10 字符；逐字段错误文案 + 底部玻璃 toast；**不发任何网络请求** | 空提交：「还有 3 处需要修正」+ 3 条错误；合法提交：「校验通过 —— 演示站点，不会发送任何网络请求」并清空 |

## 四、视觉规范

- 底色 `#07110F`，文字 `#E8F1EC`，强调青绿 `#4FD1A5`，辅铜 `#C9A227`；全站无纯黑 `#000`（阴影用 `rgba(2,12,9,…)`）。
- 标题 `font-size: clamp(40px, 7vw, 96px)`、`letter-spacing: -0.03em`（中文名、Contact 同规格）。
- 字体：系统栈 `PingFang SC → Noto Sans SC → Microsoft YaHei → …`，等宽标签用 `ui-monospace / Consolas`，无 Web Font 请求。
- 玻璃面板：`background: rgba(9,26,22,.46)` + `backdrop-filter: blur(18px) saturate(140%)` + 1px 半透明描边。
- 光标小猫：`opacity: .85`（压在玻璃上不做「贴纸」）、`pointer-events: none`（永不挡住按钮/链接）、双层 `drop-shadow` 含一层青绿微光。

## 五、图片（9 张，全部本地，curl 下载）

下载命令格式：`curl -f -o assets/<name>.jpg "https://images.unsplash.com/<photo-id>?w=1600&q=80"`（仅下载时联网，运行时零外链）。

| 文件 | Unsplash photo ID | 尺寸 | 大小 | 用途 |
| --- | --- | --- | --- | --- |
| `scene-01.jpg` | `photo-1487958449943-2429e8be8625` | 1600×1067 | 213 KB | 开场轮播 1（白色折面建筑） |
| `scene-02.jpg` | `photo-1470071459604-3b5ec3a7fe05` | 1600×953 | 275 KB | 开场轮播 2 + SCENE 02 背景（雾中山脊） |
| `scene-03.jpg` | `photo-1519681393784-d120267933ba` | 1600×1068 | 332 KB | 开场轮播 3 + SCENE 05 背景（星空雪山） |
| `work-01.jpg` | `photo-1600585154340-be6161a56a0c` | 1600×1067 | 396 KB | 作品《折叠街角》+ 手账 02 |
| `work-02.jpg` | `photo-1600607687939-ce8a6c25118c` | 1600×1088 | 294 KB | 作品《砖的第二层》+ 手账 03 |
| `work-03.jpg` | `photo-1497366754035-f200968a6e72` | 1600×1068 | 235 KB | 作品《玻璃之后》+ SCENE 06 背景 |
| `work-04.jpg` | `photo-1486406146926-c627a92ad1ab` | 1600×1067 | 346 KB | 作品《上城仰望》+ SCENE 03 背景 |
| `work-05.jpg` | `photo-1518005020951-eccb494ad742` | 1600×2041 | 409 KB | 作品《折光》+ 手账 04 |
| `note-01.jpg` | `photo-1441974231531-c6227db76b6e` | 1600×1066 | 511 KB | 手账 01 + SCENE 04 背景（林间步道） |

校验方式（两道）：

1. 文件头三字节 == `FF D8 FF`（PowerShell `[System.IO.File]::ReadAllBytes` 读取）；
2. Pillow 打开取尺寸，宽度 1600 ≥ 1200 全部达标。

图片来源：Unsplash（Unsplash License，可免费商用与修改，无需署名）。photo ID 即 Unsplash 图片页 `https://unsplash.com/photos/<id>` 的后半段。

## 六、验证记录

| 验收项 | 方法 | 结果 |
| --- | --- | --- |
| `file://` 打开 0 报错 | Chrome（ego lite）打开，注入 `error` / `unhandledrejection` 监听后重载 | `window.__errs = []` |
| 1440 无横向滚动 | `documentElement.scrollWidth` vs `clientWidth` | 1425 / 1425 |
| 390 无横向滚动 | 同上 + 逐元素 `getBoundingClientRect` 越界扫描 | 390 / 390，无越界（轮播层与背景层的 `scale` 溢出被 `.scene{overflow:hidden}` 裁切，不产生滚动） |
| 小猫跟随位置不同 | CDP 派发 `mouseMoved`，读 `#cat` 的 `transform` 与 `getBoundingClientRect` 并各截一图 | 默认 (1352,755) → 移动后 (288,773)，朝向 `scaleX(-1)`，截图不同；两次都与 hero 玻璃面板无遮挡关系 |
| 小猫不挡字 | 读取 `.cat` 与 `.hero` 的 rect 做相交判断 | `overlapPanel: false`（默认位与跟随位均不覆盖引言/标题/按钮） |
| 场景高度 | 1440×900 下逐场景 `getBoundingClientRect().height` | 六个场景均 900px = 100vh |
| 轮播两次不同 | 记录 `.is-active` 索引并截图 | 0 → 1，截图不同 |
| 灯箱可开可关 | 点击卡片、按 `→`、按 `Esc` | 打开 `is-open`、页码 01→02、关闭后 `aria-hidden=true` 且解锁滚动 |
| 图片 9 张可用 | 文件头 + Pillow 尺寸 | 9/9 `FFD8FF`，均 1600 宽 |
| 无外链 | `Select-String 'https?://'` 扫 HTML/CSS/JS | 无命中（仅 `mailto:`） |

## 七、截图（`preview/`，验证用，非站点依赖）

`desktop-01.png`（开场 + 猫在左上）、`desktop-01-cat-b.png`（猫移到右下）、`desktop-02.png`、`desktop-03.png` + `desktop-03-hover.png`（作品网格与 hover 上浮）、`desktop-04.png`（拼贴手账）、`desktop-05.png`（引言）、`desktop-06.png`（联系分栏）、`lightbox-open.png` / `lightbox-next.png`（灯箱与翻页）、`carousel-a.png` / `carousel-b.png`（轮播两帧）、`form-invalid.png` / `form-valid.png`（表单校验）、`mobile-01.png`、`mobile-03.png`、`mobile-06.png`（390 宽）。

## 八、文件清单

```
personal-sites/v2/wang/
├── index.html      # 6 场景单页 + 灯箱 + toast
├── styles.css      # 变量、玻璃、轮播、拼贴、灯箱、响应式、减动效
├── script.js       # 轮播 / 小猫 / 圆点导航 / 灯箱 / 表单（零依赖）
├── assets/         # 9 张本地 JPG（1600 宽）
├── preview/        # 验证截图
└── README.md
```

## 九、与第一版（`personal-sites/wang/`）的区别

第一版是浅色、圆角卡片、纵向渐显的「作品集网站」；这一版是深色、全屏场景、背景轮播 + 光标小猫的「电影长页」。两版共用同一身份设定（王仁睿智 · 环境设计），但版式、动效与素材完全不同。
