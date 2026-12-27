# #05189 · 对应与复验

## 1. 一道完整的「设计稿像素级复刻·Visual Coding 参考设计复刻·中等」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。

在根执行 `node verify.mjs --files`。核查四部分与逐文件 SHA-256。四部分同级，源稿和实现可拆分。任何必需文件缺失均失败。

|部分|打开位置|交付内容与检查结果|
|---|---|---|
|原始需求|[brief](brief/README.md)|使用者、两轮委托、初始状态、操作顺序、边界与失败反馈，六项要求|
|输入|[inputs](inputs/README.md)|独立 [参数](inputs/case.json)、[图录](inputs/catalog.json)、字段字典、12 枚原创票、字体、分层稿与标注。桌面两状态和手机各一组|
|参考成品|[reference](reference/README.md)|原生源码、锁文件、构建、静态预览与开发入口。只将图录数据、图标、逐枚票面和本地字体等必要文件复制到 dist|
|验收|[rubric](rubric/README.md)|视觉 V1–V5、功能 F1–F11、定量 Q1–Q3，独立期望、真实浏览器操作、热图、是非记录与来源核验|

## 2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。

在根执行 `node verify.mjs`。手动命令见 [启动说明](reference/README.md)。构建、测试和授权核对均须退出 0，预览端口能加载 12 张票。已测 162 项通过，运行错误 0。以下使用 [实测记录](rubric/evidence/result.json) 的 id 作为检索键。

|需求|输入、动作与判是条件|实现位置|结果和截图|
|---|---|---|---|
|R1|desk 在 1280 × 900 打开。标题、筛选、首排和余下 8 枚须匹配标注，图像各自解码|[HTML](reference/src/index.html) 的 main、[CSS](reference/src/style.css) 的 #gallery、[JS](reference/src/app.js) 的 render|F1、V1、V2，12 枚全齐。[初始](rubric/evidence/desk.png)|
|R2|每组 3 枚，恢复 12 枚。年份顺序可逆。打开 002，向右到 003，再返回，Esc 后文字提示为「已选中」|rows、render、detail、turn|F2、F6、F7，均通过。[筛选](rubric/evidence/desk-theme-1.png)、[详情](rubric/evidence/desk-detail.png)、[选择](rubric/evidence/desk-selected.png)|
|R3|切换爱心，收藏视图按档号筛出 001。移除后须有空态，可返回并打开指南|save、bind、dialog|F8、F9。实际数量 1→0→返回全 12 枚。[空态](rubric/evidence/pocket-empty.png)、[指南](rubric/evidence/desk-guide.png)|
|R4|手机按 pocket 独立重排。两卡各 173，间距 12，标题与读数不遮挡，切换预设保持两列|CSS 媒体查询、describeLayout|V3、V4。8 种视口均通过。[手机](rubric/evidence/pocket.png)、[修改后](rubric/evidence/pocket-wide.png)|
|R5|先 880，输入 976 应用，单卡宽度 208→232。保留筛选、排序与临时选择。连改后立即重置，旧值不再覆盖。允许小数，原始值先于显示值校验|form、commit、#reading、CSS Grid|desk apply、Q2、F10、F11。[扩宽](rubric/evidence/wide.png)，[筛选后改宽](rubric/evidence/desk-keep.png)|
|R6|提交空串、空格、非数、上下界外或精度过高的值，提示字段 x 并保留 976 / 232。缺 x 与错误类型启动回退。连按重置必须恢复初态和控件|validate、feedback、#reset|F3–F5，两端各两次重置通过。[错误](rubric/evidence/desk-error-0.png)、[第二次重置](rubric/evidence/desk-reset-2.png)|

## 3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。

在 `reference/` 执行 `npm test`。见 [评分表及复算代码](rubric/README.md)、[独立常量](rubric/expected.json)、[图像比较](rubric/visual.mjs)。规定 Chromium 160.0.8195.19，100% 缩放，DPR 1，sRGB，简体中文，本地字体加载完毕。下列数值均来自 [本次日志](rubric/evidence/run.log)。

|画板|最大锚点误差 CSS px|纯色超差像素 / 采样数|文字边缘像素数|全图 RGB 通道平均绝对误差|热图|
|---|---:|---:|---:|---:|---|
|desk|0.1875|0 / 78552|16651|0.620896|[查看](rubric/evidence/desk-heat.png)|
|wide|0.1875|0 / 80760|16605|0.620898|[查看](rubric/evidence/wide-heat.png)|
|pocket|0.1875|0 / 19998|9489|1.164576|[查看](rubric/evidence/pocket-heat.png)|

每图 32 个锚点偏差均须 ≤1 CSS px，RGB 每通道容差 2，各纯色区超差率均须 <0.1%。全图复原时另查初态与两次重置，桌面超差 0，手机各有 2 个按钮边缘像素差异（占 329160 个像素约 0.000608%）。文字边缘独立统计且保留在全图比较中。

|单独命令|输入与核验|实测首差和退出码|
|---|---|---|
|`npm run replay`|把 880、976、880 写入 case 副本，每次重建，干净上下文。原始值误差 <0.000001，再量 DOM 和画面|208、232、208，原始误差 0。退出 0。[三份输入中的第二份](rubric/evidence/case-2.json)|
|`npm run fault`|第二步注入旧读数|[step=2 raw expected=232 actual=208](rubric/evidence/fault.log)，退出 1|
|`node ../rubric/check.mjs --stale-control`|读数正确但输入框仍停在旧值|[step=2 #width 期望 976，实际 880](rubric/evidence/stale-control.log)，退出 1|
|`node ../rubric/check.mjs --fault-gap`|把第二步实际 CSS 列距改为 20|[step=2 layout 期望 232 和 16，实际 229 和 20](rubric/evidence/fault-gap.log)，退出 1|

各断言必须通过，缺证、超时或首个不符均非零退出。自动检查还覆盖原始 216.08625 显示 216.09，原始 231.99975 显示 232，防止只比较格式化文本。

## 4. 附素材来源与授权说明（覆盖训练并允许改写）。

在 `reference/` 执行 `npm run licenses`，比较已安装版本、直接与传递依赖、许可及通知原文，并校验 90 个归档摘要。实测 3 个包、13 份原文、2 个字体文件和两份 OFL，见 [核对结果](rubric/evidence/licenses.json)。[来源清单](SOURCES.md) 明确逐文件来源和版本，[原创授权](LICENSE.md) 含 AI 模型训练、评测和改写加工。第三方字体、包及通知按随附原许可保留。没有真实用户或生产数据。

## 5. 属指定场景与题型，不与其他单重复。

该题以先行绘制的分层 SVG 和 PNG 作为输入，用独立 HTML/CSS/JS 复刻，属于 B1 中等设计稿像素级复刻。用 `npm run baseline` 从源稿另导出基准，`npm run replay` 核对真实重排。+96 px 对应每列 +24 px，侧栏宽仍为 184 px。按 [去标题对照](rubric/uniqueness.md) 检视相邻的产品、天文、物理三类任务，目标、输入结构、渲染方式与操作结果不能直接互换。
