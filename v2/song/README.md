# 宋世绚 · SONG SHIXUAN — v2 电影感作品集（暖橙变体）

课程作业「AI 辅助个人可分享网页设计」第二轮迭代 · 与 `v2/wang`（王仁睿智·青绿变体）同功能集、不同视觉。

- **成品路径**：`C:\Users\Lenovo\Desktop\personal-sites\v2\song\index.html`（双击即开）
- **本地链接**：`file:///C:/Users/Lenovo/Desktop/personal-sites/v2/song/index.html`
  也可在 `personal-sites/` 下 `python -m http.server 8811`，访问 `http://127.0.0.1:8811/v2/song/`
- **身份**：宋世绚 / SONG SHIXUAN · 环境设计（室内软装 / 材料与色彩实验 / 可持续设计）
- **邮箱**：songshixua_2026@qq.com（`mailto:`）· **微信**：song_sx_studio（点击复制）

---

## 1. 文件结构

```
v2/song/
├── index.html                 单页（语义化 + ARIA）
├── styles.css                 全部样式（1024 / 768 断点 + reduced-motion）
├── script.js                  9 个交互模块（原生 JS，0 依赖）
├── assets/                    9 张暖调照片（本地 JPG，pipeline 见第 4 节）
│   ├── 01-hero-amber-living.jpg   1600×1600   开场轮播 1 · 暖橙客厅（藤灯）
│   ├── 02-hero-wood-room.jpg      1600×844    开场轮播 2 · 木色客厅
│   ├── 03-hero-orange-sofa.jpg    1600×1600   开场轮播 3 · 赤陶色沙发
│   ├── 04-taihen-living.jpg       1600×1200   作品 01 苔痕客厅
│   ├── 05-material-linen.jpg      1600×2400   作品 02 材料标本室（亚麻/陶土靠枕）
│   ├── 06-color-rug.jpg           1600×2140   作品 03 色彩夹（纹样织物）
│   ├── 07-board-shelf.jpg         1600×1200   作品 04 十一张板（木色搁架）
│   ├── 08-bedroom-lamp.jpg        1600×1067   玻璃场景背景（暖光卧室）
│   └── 09-rattan-corner.jpg       1600×2844   拼贴 · 藤编角落
├── preview/                   自测截图（桌面 6 张 + 移动 6 张 + wang v2 参考 1 张）
└── README.md
```

---

## 2. 九个模块（与 v2 王仁睿智同功能集）

| # | 模块 | 实现位置 | 说明 |
| --- | --- | --- | --- |
| 1 | **开场背景轮播** | `.hero__slides` + `heroCarousel()` | 3 张实拍交替，1.8s 交叉淡入 + 26s Ken Burns 缓慢推近；每 5.6s 自动切换，右下进度条点击可跳，底部 `01 / 03` 同步；页面隐藏时暂停 |
| 2 | **光标跟随小猫** | `#cat` + `catFollow()` | 内联 SVG 橘猫，**常驻角色**：进入页面先在右下安全区淡入到 `opacity .6`；鼠标移动时升到 `1.0` 并以 `rAF` 0.085 插值追随，按移动方向翻转朝向、随速度轻微倾斜；停手 2s 后回落到 `.45`（**永不归零**）；落点自动避开信息表与 SCROLL 提示（实测 1695 / 1440 两档均无重叠）；点击时短暂发光；触屏与 `prefers-reduced-motion` 下只静态显示、不跟随 |
| 3 | **玻璃场景** | `#scene-glass` + `glassTilt()` | 暖光卧室背景 + 3 张 `backdrop-filter: blur(18px)` 磨砂卡（材料 / 色彩 / 光），指针悬停时按位置做 ±10° 3D 倾斜 |
| 4 | **项目网格** | `#grid` `.work` | 4 个项目 2×2（移动端 1 列），悬停图像 1.06 放大 + 暖色遮罩减淡；整卡是 `<button>`，可键盘聚焦 |
| 5 | **灯箱（右侧半屏）** | `.lightbox` | **从右侧滑出 52vw 半屏面板**（非居中），左侧遮罩模糊背景；含大图、标题、说明、3 条要点、上一个/下一个；`Esc` 关闭、`←/→` 切换、`Tab` 焦点循环、焦点归还触发按钮、打开时锁定滚动 |
| 6 | **拼贴** | `#collage` | 5 张拍立得式图片（含白边与 mono 图注），旋转 −7° / +4.5° / −3.2° / +6.5° / −5.5°（**全部在 ±7° 内**），滚动视差 `--ty`（0.05–0.20 系数，±70px 夹取）；移动端改为两列网格，旋转收小到 ±3° |
| 7 | **Contact 分栏** | `#scene-contact` | 左：大字标题 + 说明；右：邮箱大字 `mailto` + `WECHAT / BASE / OPEN TO / NOTE` 四行 `<dl>`，中间竖分隔线；768px 以下堆叠 |
| 8 | **场景点导航** | `.scenes` | 固定右侧 5 个圆点，`IntersectionObserver`（-45%/-45%）判定当前场景；激活点发光并显示中文标签；悬停显示标签 |
| 9 | **mono 小标** | `.mono` | 全站等宽字体小标：`SCENE 0x — 中文 / ENGLISH`、编号、图注、元信息，统一 `letter-spacing: .2em` + 大写 |

---

## 3. 视觉规范（本变体与 wang 的硬性差异）

| 项 | 宋世绚（本页） | 王仁睿智（`v2/wang`） |
| --- | --- | --- |
| 底色 | `#120B0A` 暖黑（暗红棕） | `#07110F` 墨黑绿 |
| 文字 | `#F5E9E3` 暖白 | `#E8F1EC` 冷白绿 |
| 强调 | `#FF7A47` 橙 | `#4FD1A5` 薄荷绿 |
| 辅色 | `#7A2E24` 暗红棕 | 深青 / 雾绿 |
| 标题 | `font-weight: 900`，`clamp(56px, 11.4vw, 112px)`，字距 `-0.05em` | `font-weight: 800`，96px |
| 首屏版式 | 全幅背景 + 左下压字 + 右下信息表 | 居中磨砂玻璃卡 + CTA 按钮 + 数据条 |
| 小猫 | 橙色（`#FF7A47`）72px | 黑色小猫 |
| 拼贴旋转 | −7° ~ +6.5°（±7° 上限） | 更收敛的小角度 |
| 灯箱 | **右侧半屏 52vw 抽屉** | 居中弹层 |
| 图片调性 | 暖光、藤编、亚麻、赤陶 | 冷调建筑、青灰玻璃、雾面 |

配色令牌（`styles.css` `:root`）：

```
--bg #120B0A   --bg-2 #1A100D   --bg-3 #24140F
--ink #F5E9E3  --accent #FF7A47 --accent-dim #7A2E24
--muted rgba(245,233,227,.62)   --line rgba(245,233,227,.14)
```

字体：系统栈（`Helvetica Neue / Segoe UI / PingFang SC / Microsoft YaHei`）+ `ui-monospace` 做 mono 小标，**不引任何外部字体**。

---

## 4. 图片：curl 下载 + 文件头/宽度校验

来源：Unsplash 官方 CDN（`images.unsplash.com`，Unsplash License，可免费用于课程展示；此处保留 photo ID 以便溯源）。

下载命令（示例）：

```powershell
curl.exe -sS -L --max-time 60 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" `
  -o assets/01-hero-amber-living.jpg `
  "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=1800&q=82&fm=jpg&fit=max"
```

| 文件 | Unsplash photo ID | 原始宽 | 最终尺寸 | 用途 |
| --- | --- | --- | --- | --- |
| 01-hero-amber-living.jpg | `1615529182904-14819c35db37` | 1800 | 1600×1600 | 开场轮播 1 / 拼贴 s1 |
| 02-hero-wood-room.jpg | `1618221195710-dd6b41faaea6` | 1800 | 1600×844 | 开场轮播 2 / 拼贴 s4 |
| 03-hero-orange-sofa.jpg | `1567016432779-094069958ea5` | 1800 | 1600×1600 | 开场轮播 3 / 拼贴 s3 |
| 04-taihen-living.jpg | `1600210492486-724fe5c67fb0` | 1800 | 1600×1200 | 作品 01 |
| 05-material-linen.jpg | `1616627561950-9f746e330187` | 1800 | 1600×2400 | 作品 02 / 拼贴 s5 |
| 06-color-rug.jpg | `1594736797933-d0501ba2fe65` | 1800 | 1600×2140 | 作品 03 |
| 07-board-shelf.jpg | `1600494603989-9650cf6ddd3d` | 1800 | 1600×1200 | 作品 04 |
| 08-bedroom-lamp.jpg | `1505693416388-ac5ce068fe85` | 1800 | 1600×1067 | 玻璃场景背景 |
| 09-rattan-corner.jpg | `1618219908412-a29a1bb7b86e` | 1800 | 1600×2844 | 拼贴 s2 |

**校验方式（两张表都跑过）**

1. 文件头：逐字节读前 3 字节须为 `FF D8 FF`（JPEG SOI + APP0）。
2. 宽度：用 Pillow 打开确认真实像素宽度，确保最宽边为 1600 且无损坏文件；随后统一重压缩（`quality=80`、`progressive`、`subsampling=1`）控制总体积。

```powershell
# 1) 文件头
$b=[System.IO.File]::ReadAllBytes("assets/01-hero-amber-living.jpg"); "{0:X2}{1:X2}{2:X2}" -f $b[0],$b[1],$b[2]
# 2) 宽度 / 尺寸（Pillow）
python -c "from PIL import Image; import glob; [print(f, Image.open(f).size) for f in sorted(glob.glob('assets/*.jpg'))]"
```

实测结果：9/9 文件头为 `FFD8FF`；宽度均为 1600；总体积 ≈ 3.2 MB。

---

## 5. 自测记录（ego lite / Chromium 内核，桌面 1695×931、移动 390×844）

| 检查项 | 结果 |
| --- | --- |
| 页面标题 | ✅ 宋世绚 · SONG SHIXUAN — 室内软装 / 材料与色彩实验 / 可持续设计 |
| JS 运行时错误（加载 + 全交互） | ✅ 0 条（注入 `window.onerror` / `unhandledrejection` 采集，全程空数组） |
| 外部请求 | ✅ 0（`[src]/[href]` 中无 `http(s)`；源码里 2 处 `http` 仅为 data URI 内 SVG 的 `xmlns` 与内联 favicon） |
| 桌面横向滚动 | ✅ 无（scrollWidth 1680 = clientWidth 1680） |
| 移动横向滚动 | ✅ 无（scrollWidth 390 = clientWidth 390） |
| 图片加载 | ✅ 14/14（滚动到视口后全部 `naturalWidth > 0`） |
| 开场轮播自动切换 | ✅ 6.2s 后 `01 → 02`，`.slide.is-on` 跟随 |
| 小猫常驻与跟随 | ✅ 载入 1.7s 后 `opacity .6`（停在右下安全区，不压信息表与 SCROLL）；`pointermove` 后升到 `1.0` 且 transform 跟随；静止 2s 回落到 `.45`，永不归零；1695×931 与 1440×900 两档实测均与信息表、SCROLL 无重叠 |
| 玻璃倾斜 | ✅ 指针进入后 `--rx: 3.09deg / --ry: -2.16deg` |
| 拼贴视差 | ✅ 滚动 160px 后 5 张 snip `--ty` 依次为 −11.5 / −23.0 / −7.2 / −28.7 / −17.2px |
| 灯箱 | ✅ 右侧面板 760×931（52vw），`01→02`、`→` 键 `03/04`、`Esc` 关闭、焦点归还、滚动锁定解除 |
| 复制微信 | ✅ 点击后提示切换为「已复制 · COPIED」 |
| 响应式 | ✅ 768px：网格 1 列、拼贴 2 列、灯箱全宽、场景点导航与小猫隐藏 |
| 右下信息区与点导航 | ✅ 点导航整体上移 40px（`top: calc(50% - 40px)`）+ 信息表右内收 26px（`margin-right: 26px`），1440 宽下二者不再处于同一水平带 |

自测截图见 `preview/`：`desktop-hero.jpg`、`desktop-hero-cat.jpg`、`desktop-glass.jpg`、`desktop-works.jpg`、`desktop-collage.jpg`、`desktop-contact.jpg`、`desktop-lightbox.jpg`，以及 `mobile-*.jpg` 六张。

---

## 6. 与 v2 王仁睿智的并排对比（证明不是同一套模板）

把两页并排打开（`v2/wang/index.html` 与 `v2/song/index.html`），第一眼的差别来自三处硬指标：

1. **主色**：wang 是「墨黑绿底 `#07110F` + 薄荷绿 `#4FD1A5` + 冷白字」，整页偏冷、偏青，像夜景里的玻璃建筑；本页是「暖黑 `#120B0A` + 橙 `#FF7A47` + 暗红棕 `#7A2E24` + 暖白 `#F5E9E3`」，所有高光都落在橙与赤陶上，像 2700K 台灯下的房间。前者是夜间城市，后者是傍晚室内——色温完全相反。
2. **字体与版式**：wang 首屏用 96px / 800 的居中磨砂卡，卡里塞 CTA 与数据条，接近产品落地页；本页是 112px / 900、字距收紧的全幅压字，信息表压到右下角，没有任何按钮卡，接近杂志封面。两页的大标题字号、字重、对齐方式、首屏结构都不同。
3. **动效**：wang 的动效偏「界面反馈」——卡片悬停、表单校验、居中弹层；本页偏「影像感」——背景 26s Ken Burns 推近 + 1.8s 交叉溶解、拼贴随滚动差速位移（±70px）、玻璃卡按指针位置做 3D 倾斜，灯箱从**右侧半屏**滑入而不是居中弹层。小猫也不一样：wang 是黑色小挂件，本页是橙色、会随移动方向翻转朝向并在停手 2.6s 后自动隐藏。

一句话：**同一套功能清单，两套互不相同的视觉与动效语言**；把两张首屏截图（`preview/desktop-hero.jpg` 与 `preview/_ref-wang-v2.jpg`）并排，颜色、字号、构图、动效方向没有一处重合。

---

## 7. 已知限制

- 作品内容、面积/预算/材料数量等数字为**课程作业占位**，非真实项目数据。
- 邮箱与微信为占位信息，正式提交前可替换（`index.html` 内两处文本 + `data-copy` 属性）。
- 图片来自 Unsplash（Unsplash License），仅用于课程展示；如需商用请自行替换为自有作品照片（卡片按 4:5 / 4:3 裁切，替换同名文件即可）。
- 小猫在 ≤768px 与触屏设备上不渲染（`display: none`）；在桌面且开启 `prefers-reduced-motion` 时静态显示（`.6`，不跟随、不倾斜）。玻璃卡 3D 倾斜仅在精确指针设备 + 非 reduced-motion 环境启用。
