# 画板与输入字典

## 设计文件

画板各层由 SVG 元素构成，按纸张、页眉、标题、分类、编辑器、逐张票卡分组。画板正常浏览时需要同级目录的相对路径。可在浏览器中直接打开 SVG 文件，或从交付根目录运行 `python3 -m http.server 8080 --bind 127.0.0.1` 后打开 `/inputs/design/`。部分设计软件导入时忽略外部资源，像素基准以同名 PNG 为准。标注稿只用于量取坐标。

|状态|分层源稿|PNG 基准|尺寸标注|可视区域及坐标|
|---|---|---|---|---|
|默认|[desk](design/desk.svg)|[desk](design/desk.png)|[desk](design/desk-dimensions.svg)|1280 × 900，外边距 88，票墙左上 (312,172)，卡 208 × 298|
|扩宽|[wide](design/wide.svg)|[wide](design/wide.png)|[wide](design/wide-dimensions.svg)|1280 × 900，外边距 40，票墙左上 (264,172)，卡 232 × 298|
|手机|[pocket](design/pocket.svg)|[pocket](design/pocket.png)|[pocket](design/pocket-dimensions.svg)|390 × 844，边距 16，票墙左上 (16,296)，卡 173 × 254|

- 桌面页眉高 82，含顶端 5 px 航空条纹。侧栏 184，栏间 40，标题 30 px，图垫高 224，邮票未旋转时 144 × 180，卡片圆角 10，横纵间距均为 16。净宽含列距，不含侧栏。手机页眉高 66，标题 24 px，图垫高 188，邮票 120 × 150，横纵间距均为 12。
- 纸色 `#faf9f5`，面板 `#ffffff`，图垫 `#eeece6`，边线 `#dedfd9`，正文 `#222e35`，次要文字 `#687075`，强调 `#bd412a`，选中底 `#f6e8df`。本地字体见 `fonts/`，馆标英文用 DM Serif Display，其余用 Posta Sans 变量字重。稿内字体族别名为 Display、Posta。
- [measurements.json](design/measurements.json) 以画板名为键。size 为视口宽高，anchors 以元素角色对应的示例 CSS 选择器命名，各值为 [左, 上, 宽, 高]，包含视口下方的滚动内容。solid 各行为 [区域名, 左, 上, 宽, 高, RGB 十六进制色值]。单位为 CSS px，原点为页面左上，右下边界不计入。标注稿中的红框对应坐标与尺寸，蓝线标出净宽和间隔。
- SVG 源稿显示首屏及可见部分，滚动区依据下表与图录补全。全部 12 枚邮票各自有 paper、plate、type、ink 图层，画面尺寸 160 × 200。外沿齿孔为真实透明缺口。使用 `art/cancel.svg` 叠印盖销，`art/air.svg` 为侧栏装饰，`art/brand.svg` 为馆标，`art/stripe.svg` 为信封条纹，`art/icons.json` 按名称保存 24 × 24 图标路径。

## 参数

[case.json](case.json) 中仅 x 是本轮可编辑输入，其余为固定规格。界面中的「单卡宽度（像素）」给出宽屏预设下的值，折行显示实际列数的提示独立计算。

|字段|类型与量纲|约束和用途|
|---|---|---|
|x|JSON number，CSS px|画廊净宽，初始 880，范围 [720,976]，最多三位小数。字符串、null、缺项无效|
|min / max|整数，CSS px|合法区间端点 720 / 976|
|columns / gap|整数，列 / CSS px|宽屏四列，列间距 16|
|mobile.width / padding|整数，CSS px|手机参考宽 390，两侧各留 16|
|mobile.columns / gap|整数，列 / CSS px|手机两列，间距 12|

## 图录

[catalog.json](catalog.json) 为按档号排列的数组。所有描述为题用虚构数据，票图中 P 是虚拟面值单位。

|字段|类型|含义|
|---|---|---|
|id|string|三位档号，保留前导零。文件名为 art/档号.svg|
|name / series|string|中文标题及英文图案名|
|category|string|飞禽走兽、草木花果、山川地标、交通探索，手机短名为动物、植物、风景、交通|
|year / value|integer|示例年代及面值 P，排序时按数值|
|caption|string|大图阅览的图案说明|
|tilt|number|顺时针旋转角度，可为负数。仅票墙使用|
|used|boolean|是否另加邮戳，真值对应 002、007、010|

原创图稿、数据和文字由本题制作方用 AI 辅助设计，版本 1.0。授权复制、分发、展示、AI 训练、评测、改写与加工。字体软件按 [Noto 授权](fonts/Noto-OFL.txt) 和 [DM 授权](fonts/DM-OFL.txt) 分发，保留原声明。Posta Sans 为 Noto Sans SC 2.004 裁字后改名的题用版本，如增加新文字应检查字形覆盖。
