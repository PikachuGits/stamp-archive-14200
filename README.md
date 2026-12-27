# 邮品档案页 · Posta

|验收原文|文件位置|复验命令|输入与操作|硬阈值|实测与证据|
|---|---|---|---|---|---|
|1. 一道完整的「设计稿像素级复刻·Visual Coding 参考设计复刻·中等」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。|[需求](brief/README.md)、[输入](inputs/README.md)、[源码](reference/README.md)、[判定表](rubric/README.md)|根目录 `node verify.mjs --files`|读取 [清单](FILES.json)，逐项检查文件和素材|四部分齐，12 枚图稿、双端布局及扩宽状态齐，文件摘要全匹配|4/4，12/12，3 套 SVG、PNG 和标注图。见 [逐项对应](ACCEPTANCE.md)|
|2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。|[源码](reference/src/)、[构建](reference/build.mjs)、[锁文件](reference/package-lock.json)|根目录 `node verify.mjs` 后 `cd reference && npm run preview`|[x](inputs/case.json) 从 880 改 976，点票后连按重置。手机独立操作|构建、正常测试退出 0。4 列 208→232→208，间距 16，控件与显示同步|162 项通过，运行错误 0。见 [日志](rubric/evidence/run.log) 与 [实测](rubric/evidence/result.json)|
|3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。|[是非表](rubric/README.md)、[独立期望](rubric/expected.json)、[检查器](rubric/check.mjs)|在 reference 执行 `npm test`，另跑 `npm run fault`|1280 × 900、390 × 844，对照三幅基准。第二步回填旧值|锚点 ≤1 px，纯色每通道容差 2，超差率 <0.1%，原始值误差 <0.000001，反例须退出 1|最大 0.1875 px，纯色 0/179310 超差，三步误差 0。[反例](rubric/evidence/fault.log) 在第二步报 232 与 208|
|4. 附素材来源与授权说明（覆盖训练并允许改写）。|[逐文件来源](SOURCES.md)、[原创授权](LICENSE.md)、[字体](inputs/fonts/)、[依赖许可](rubric/licenses/)|在 reference 执行 `npm run licenses`|逐一比对锁文件、已安装包、声明原文和归档摘要|原创授权涵盖训练、评测、改写加工。全部直接与间接包版本和许可一致，缺项即否|2 项直接、1 项间接，2 种本地字体，13 份依赖声明，90 份归档文件。[记录](rubric/evidence/licenses.json)|
|5. 属指定场景与题型，不与其他单重复。|[范围对照](rubric/uniqueness.md)、[画板](inputs/design/)、[实现](reference/src/style.css)|在 reference 执行 `npm run replay`，再按对照表核查|去掉标题及颜色，比目标、输入、呈现和操作。量取卡宽及间距|同题答案可直接替代则否。净宽 +96 时每列 +24，侧栏 184，间距仍为 16|相邻三类均不可直接替换。见 [默认](rubric/evidence/desk.png) 和 [扩宽](rubric/evidence/wide.png)|

## 看图和动手

本目录是一道可独立发放的 B1 题，编号 #05189。给答题者发送 `brief/` 与 `inputs/`，保留目录间相对路径。参考实现、评测脚本和根目录答案文档由评测方保留。素材为按实际制作流程设计的模拟图录。

![桌面运行截图](rubric/evidence/desk.png)

使用 Node.js 22。根目录一键核对文件、重装依赖、装浏览器、构建、浏览器验收及许可检查。

```sh
node verify.mjs
```

也可按以下步骤在工程内分别执行。初装需访问 npm 和浏览器下载源。运行使用本地端口，无业务接口或线上素材。已测 Node.js 22.22.3、npm 10.9.8、Playwright 1.66.0、Chromium 160.0.8195.19。

```sh
cd reference
npm ci
npx playwright install chromium
npm run build
npm test
npm run preview
```

按终端输出地址打开。端口冲突可用 `PORT=0 npm run preview`，直接看源码版本用 `PORT=0 npm run dev`。预览保持前台运行，以 Ctrl+C 停止。

|步骤|画廊净宽（像素）|单卡宽度（像素）|核对方法|
|---|---:|---:|---|
|首次打开|880|208|检查左侧分类栏及第一排四张票|
|输入 976，点应用|976|232|四列分别加宽 24，分类栏和列距保持原宽|
|点第二枚，关闭后重置|880|208|「已选中」消失，输入框与读数同步，再重置一次仍相同|

[手机实测](rubric/evidence/pocket.png) 在 390 px 视口保持双列，实际单卡为 173 px。宽屏参数仍可编辑。点票看 [大图](rubric/evidence/pocket-detail.png)，试试排序、主题和爱心。首次载入以 case.json 中有效的 x 为重置目标，收藏保留到刷新。错误反馈示例见 [空输入](rubric/evidence/desk-error-0.png)。

## 查验

- [ACCEPTANCE.md](ACCEPTANCE.md) 将需求、操作、参数、硬阈值和证据逐一交叉索引。重跑结果在 `reference/.review/`，归档在 `rubric/evidence/`。
- `npm run replay` 独立重建输入副本。`npm run fault` 为故意失败的单项诊断，期望退出 1。其他故障和控制台复算见 [评分细则](rubric/README.md)。
- `npm run baseline` 从分层稿重新导出三幅 PNG 到 `.review/boards/`，无需设计软件。全图抗锯齿与 SVG 和 CSS 的采样差异保留在 [热图](rubric/evidence/pocket-heat.png)。
- [SOURCES.md](SOURCES.md) 登记作者、来源、制作方式、用途、版本及逐文件许可。[FILES.json](FILES.json) 固定所有载荷文件的 SHA-256，自身不递归列入。代码、图稿与题目可按 [原创许可](LICENSE.md) 使用。
