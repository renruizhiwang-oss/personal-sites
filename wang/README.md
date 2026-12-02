# 王仁睿智 · 个人主页（课程作业）

> 「AI 辅助个人可分享网页设计」课程作业 · 个人站点（王仁睿智）

## 一、成品路径与打开方式

| 项目 | 内容 |
| --- | --- |
| 成品目录 | `C:\Users\Lenovo\Desktop\personal-sites\wang\` |
| 入口文件 | `index.html`（同目录 `styles.css`、`script.js`、`assets/`） |
| 本地链接 | `file:///C:/Users/Lenovo/Desktop/personal-sites/wang/index.html` |
| 打开方式 | 直接双击 `index.html`，无需服务器、无需构建、无网络请求 |

技术约束：纯 HTML + CSS + 原生 JS，**零外部依赖**（不引 CDN、不引 Google Fonts、不引任何外链图片/字体）。所有图像为本地 `assets/` 下的 SVG 文件。

## 二、身份设定与栏目结构

身份：**王仁睿智**，环境设计专业在读学生，作品方向为公共空间 / 展陈 / 景观小品。

| 序号 | 栏目 | 锚点 | 内容 |
| --- | --- | --- | --- |
| 1 | Hero 自我介绍 | `#home` | 姓名 + 英文名、一句话定位、两段自我介绍、5 个技能标签、两个 CTA、4 项数据（04 组课题 / 03 年图纸训练 / 12 次场地踏勘 / 1:50 工作模型）、工作室桌面插画、全宽公共空间横幅 |
| 2 | 设计理念 | `#idea` | 3 条理念，每条一句解释：① 先做减法 ② 让人有得坐 ③ 材料会变旧 |
| 3 | 作品集 | `#works` | 4 个作品卡片（≥3 要求），每张含封面图、标题、约 50 字说明；卡片背面是场地 / 面积 / 年份 + 设计策略 |
| 4 | 联系方式 | `#contact` | 邮箱 `wang.ruizhi@example.com`（mailto 可点）、微信 `wang_ruizhi_env`（占位）、所在地南京（占位说明已注明） |

作品清单：

1. **折叠街角 · 社区口袋公园**（公共空间 / 城市更新，380 ㎡，2024 秋）
2. **砖的第二层 · 旧厂房展陈空间**（展陈 / 工业遗产改造，860 ㎡，2025 春）
3. **水位线 · 滨水景观小品**（景观小品 / 滨水，耐候钢 + 防腐木，120 m 岸线，2025 秋）
4. **共享檐下 · 校园共享庭院**（公共空间 / 校园更新，520 ㎡，2026 春）

## 三、交互点（6 处，均已实测生效）

| # | 交互 | 实现方式 | 实测结论 |
| --- | --- | --- | --- |
| 1 | 滚动进入渐显 | `IntersectionObserver` + `.reveal` 类，按 `--d` 变量做交错延迟；`unobserve` 后不再回退 | 22/22 个 reveal 元素随滚动依次置为 `is-visible` |
| 2 | 作品卡片 3D 翻转 | `perspective` + `transform-style: preserve-3d` + `backface-visibility`；桌面 hover 翻转（`@media (hover:hover) and (pointer:fine)`），所有设备点击 / `Enter` / `Space` 翻转 | 点击后 `transform = matrix3d(-1,0,0,0, 0,1,0,0, 0,0,-1,0, 0,0,0,1)`（即 180°），`aria-expanded` 同步为 `true` |
| 3 | 日间 / 夜间主题切换 | `<html data-theme>` + CSS 变量整套换色，`localStorage` 记忆；`<head>` 内联脚本在首屏渲染前恢复，避免闪白 | 切换后 `data-theme=night`、`body` 背景 `rgb(22,28,24)`、`localStorage.wrrz-theme=night` |
| 4 | 导航平滑滚动 + 当前章节高亮 | CSS `scroll-behavior: smooth` + `scroll-margin-top` 抵消固定页头；滚动时按章节位置写 `aria-current` | 点「作品集」后 `#works` 顶部停在 92px（= 页头 + 间距），高亮切到「作品集」 |
| 5 | 顶部滚动进度条 | `scroll` 事件内 `requestAnimationFrame` 节流，写 `scaleX()` | 滚动到作品集时 `scaleX(0.6469…)` |
| 6 | 移动端汉堡菜单 | ≤768px 导航变为下拉面板，`aria-expanded` 同步；点击链接 / 点击外部 / `Esc` 均自动收起 | 390px 下点击后 `nav.is-open=true`，点链接后面板收起并跳到 `#works` |

另有轻量 hover 反馈：理念卡片上浮 + 底部渐变线展开、按钮上浮、封面图缓慢放大。

## 四、图片说明（全部本地 SVG，无外链）

宿主的 `generate_image` 渠道在此账号下所有 seedream 模型均返回 404（未在方舟控制台激活），因此按任务书允许的第二条路径执行：**程序化生成矢量插图**，风格统一为高调浅色、几何构成的建筑表现图，与深色杂志风形成明确区分。

| 文件 | 尺寸 | 用途 | 内容 |
| --- | --- | --- | --- |
| `assets/hero-pavilion.svg` | 1600×900 | Hero 全宽横幅 | 混凝土墙体、钢木格栅雨棚，格栅斜影落在砂色广场，坐凳与两个人物作尺度参照 |
| `assets/atelier-desk.svg` | 900×1100 | Hero 右侧竖图 | 俯视工作台：平面图纸、剖面草图、纸板模型块、比例尺、铅笔、咖啡杯 |
| `assets/work-01-pocket-park.svg` | 1200×900 | 作品 01 封面 | 老旧住宅之间的口袋公园：中央多干乔木、折线木坐凳、碎石铺地、低矮地被 |
| `assets/work-02-factory-gallery.svg` | 1200×900 | 作品 02 封面 | 砖厂房内部：红砖侧墙、钢桁架、插入的白色展墙、射灯与参观者剪影 |
| `assets/work-03-waterside.svg` | 1200×900 | 作品 03 封面 | 滨水木栈道、锈蚀钢环小品、水面倒影、芦苇与水位刻度 |
| `assets/work-04-courtyard.svg` | 1200×900 | 作品 04 封面 | 校园内院：折形雨棚、台阶坐凳、树池与人物 |

共 6 张，满足 4–6 张要求；均为手写 SVG（线性渐变 + 透视线 + 几何体块），可无损缩放。

## 五、响应式与可用性

- 断点：`1024px`（Hero 转单列）、`900px`（理念 / 联系转两列）、**`768px`（主断点：导航折叠为汉堡菜单、作品集转单列、Hero 收窄）**、`480px`（字号与内边距微调）。
- 横向滚动实测：1440px 下 `scrollWidth = clientWidth`；390px 下 `scrollWidth = clientWidth = 390`，逐元素扫描无越界元素。
- 卡片封面固定 `aspect-ratio: 4 / 3`，图片不被裁切；卡片高度由内容撑开，同一行自动等高。
- 无障碍：语义化 `section/header/nav/figure`、图片 `alt`、交互卡片 `role="button" tabindex="0" aria-expanded`、翻转后同步背面 `aria-hidden`、`:focus-visible` 描边、`prefers-reduced-motion` 下关闭位移动画并直接显示内容。

## 六、验证记录

| 验收项 | 方法 | 结果 |
| --- | --- | --- |
| 打开无报错 | Chrome（ego lite）`file://` 打开，注入 `error` / `unhandledrejection` 监听后重载 | 控制台错误 `[]` |
| 6 张图均加载 | `naturalWidth` 检查 | 6/6 非零（900/1600/1200 等原尺寸） |
| 桌面不横向滚动 | 1440×900 量 `scrollWidth` vs `clientWidth` | `1425 / 1425`，无越界元素 |
| 390px 不横向滚动 | 390×844 逐元素 `getBoundingClientRect` 扫描 | `sw = cw = 390`，越界元素 0 |
| 导航可跳转 | 点击导航链接后读 `#works.getBoundingClientRect().top` | 桌面 92px、移动端 80px（贴合 `scroll-margin-top`） |
| ≥2 处交互肉眼可见 | 翻转 / 主题 / 渐显 / 进度条逐项取值截图 | 全部生效（见上表） |
| 无 http(s) 外链资源 | 全目录检索 `https?://` | 仅命中 6 个 SVG 的 `xmlns="http://www.w3.org/2000/svg"`（XML 命名空间标识，不发起请求） |

## 七、截图（`preview/`，验证用，非站点依赖）

`preview/desktop-full.png`（1440 全页）、`preview/desktop-hero.png`、`preview/desktop-banner.png`、`preview/desktop-works.png`、`preview/desktop-works-row2.png`、`preview/desktop-flip.png`（卡片背面）、`preview/desktop-night-hero.png`、`preview/desktop-night-idea.png`、`preview/mobile-390-full.png`、`preview/mobile-390-hero.png`、`preview/mobile-390-menu.png`、`preview/mobile-390-works.png`。

> 截图注意事项：滚动渐显元素的初始状态是 `opacity: 0`，全页截图前需先分段滚动一遍（或分屏截取），否则未进入视口的章节会是空白。这是第 1 项交互的预期行为，不是渲染错误。

## 八、文件清单

```
personal-sites/wang/
├── index.html        # 单页结构（4 个栏目 + 页头/页脚）
├── styles.css        # 全部样式：变量、明暗主题、布局、翻转、响应式
├── script.js         # 6 项交互，零依赖
├── assets/           # 6 张手写 SVG 插图
├── preview/          # 验证截图（不参与站点渲染）
└── README.md
```
