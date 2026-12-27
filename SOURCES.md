# 文件来源与许可 · Posta 1.0

## 原创范围

制作方为本题《邮品档案页》项目作者，以下以「制作方」署名。按前端项目流程创作，使用 AI 辅助编写与检查。情境是模拟委托，图录中没有真实用户、生产数据、真实发行声明或可用凭证。未使用外部邮票扫描、商用图库、图标包或在线素材。原创部分适用 [原创许可](LICENSE.md)，可用于 AI 模型训练、评测、改写加工和再分发。

先绘制各张票的路径、透明齿孔、色版、网点和邮戳。按独立画板坐标制作分层 SVG，直接用 Chromium 导出 PNG，随后按坐标编写 HTML、CSS、JavaScript。标注图叠加尺寸线，作为测量资料。构建输出不含设计画板。基准重导命令为 `npm run baseline`，导出到新的目录。图稿上面值、年代和 POSTA 字样使用下列 DM Serif Display 字形排印并转为矢量轮廓。

## 随附字体与工具

- **N**。Adobe，Noto Sans SC 2.004，来自 [Google Fonts 原文件](https://github.com/google/fonts/blob/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf)，[原授权](https://github.com/google/fonts/blob/main/ofl/notosanssc/OFL.txt)。原文件 SHA-256 为 `a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da`。制作方以 fontTools 4.69.1 按题面字符裁字、保留可变字重、改名 Posta Sans 并转成 WOFF2，继续按 OFL 1.1 分发。字体保留名称 Source 未用作新字体名。
- **D**。Adobe Systems、Google LLC，DM Serif Display，来自 [Fontsource 5.2.8](https://www.npmjs.com/package/@fontsource/dm-serif-display/v/5.2.8) 的 `files/dm-serif-display-latin-400-normal.woff2` 与包内 LICENSE，原文件未改，OFL 1.1。两类字体在包中均附完整版权及许可。OFL 适用于字体软件，使用字体制作的图画和版面另按原创许可。
- **P**。Microsoft Corporation 及贡献者，[Playwright 1.66.0](https://registry.npmjs.org/playwright/-/playwright-1.66.0.tgz) 为直接开发依赖，[playwright-core 1.66.0](https://registry.npmjs.org/playwright-core/-/playwright-core-1.66.0.tgz) 为间接依赖，Apache-2.0。随附各自 LICENSE、NOTICE、ThirdPartyNotices.txt，以及已发布包中全部内嵌组件许可旁文件。旁文件中列出的各组件作者、版本与许可分别以原文为准。
- **J**。Luke Page、Kuba Niegowski 及贡献者，[pngjs 7.0.0](https://registry.npmjs.org/pngjs/-/pngjs-7.0.0.tgz)，直接开发依赖，MIT，用于读取与生成 PNG。开发依赖只附锁定来源和许可，无 node_modules。
- Node.js 22.22.3、npm 10.9.8 和 Chromium 160.0.8195.19 是本地复验工具，浏览器由锁定的 Playwright 安装。制稿阶段使用的 Python 和 fontTools 也未随包分发。无需在线设计服务，无远程运行时请求。
- 三个 Node 包的精确版本、registry 地址和完整性由 [锁文件](reference/package-lock.json) 给出。在 reference 运行 `npm run licenses` 比对安装结果和随附原文。[归档记录](rubric/evidence/licenses.json) 中包括字体文件摘要。[FILES.json](FILES.json) 列出除清单自身外的文件 SHA-256。
- 「原创」指本包 LICENSE.md。「实测」为制作方在上述浏览器中运行脚本生成的记录，适用原创许可。已标为第三方的许可文书按原文保留。附带版权声明中的法定署名属于许可原文。

## 逐文件登记

|相对路径|作者与版本|制作方式及用途|许可|
|---|---|---|---|
|`.gitattributes`|制作方 1.0|维护发布文件及字节一致性|原创|
|`.gitignore`|制作方 1.0|维护发布文件及字节一致性|原创|
|`ACCEPTANCE.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`FILES.json`|制作方 1.0|归档文件 SHA-256 清单|原创|
|`LICENSE.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`README.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`SOURCES.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`brief/README.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`inputs/README.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`inputs/art/001.svg`|制作方 1.0|逐层绘制票面 · 丹顶鹤，D 字形转路径|原创|
|`inputs/art/002.svg`|制作方 1.0|逐层绘制票面 · 穿越雪岭，D 字形转路径|原创|
|`inputs/art/003.svg`|制作方 1.0|逐层绘制票面 · 南国香橙，D 字形转路径|原创|
|`inputs/art/004.svg`|制作方 1.0|逐层绘制票面 · 海岬灯塔，D 字形转路径|原创|
|`inputs/art/005.svg`|制作方 1.0|逐层绘制票面 · 星际飞行，D 字形转路径|原创|
|`inputs/art/006.svg`|制作方 1.0|逐层绘制票面 · 蓝凤蝶，D 字形转路径|原创|
|`inputs/art/007.svg`|制作方 1.0|逐层绘制票面 · 漓江清晓，D 字形转路径|原创|
|`inputs/art/008.svg`|制作方 1.0|逐层绘制票面 · 郁金香，D 字形转路径|原创|
|`inputs/art/009.svg`|制作方 1.0|逐层绘制票面 · 远洋帆影，D 字形转路径|原创|
|`inputs/art/010.svg`|制作方 1.0|逐层绘制票面 · 雪地赤狐，D 字形转路径|原创|
|`inputs/art/011.svg`|制作方 1.0|逐层绘制票面 · 秋山古塔，D 字形转路径|原创|
|`inputs/art/012.svg`|制作方 1.0|逐层绘制票面 · 白玉兰，D 字形转路径|原创|
|`inputs/art/air.svg`|制作方 1.0|线绘航空装饰戳|原创|
|`inputs/art/brand.svg`|制作方 1.0|路径绘制飞鸟馆标|原创|
|`inputs/art/cancel.svg`|制作方 1.0|线绘邮戳，D 字形转路径|原创|
|`inputs/art/icons.json`|制作方 1.0|逐个绘制工具和分类图标|原创|
|`inputs/art/stripe.svg`|制作方 1.0|双色条纹单元|原创|
|`inputs/case.json`|制作方 1.0|编辑参数和布局约束|原创|
|`inputs/catalog.json`|制作方 1.0|虚构图录和面值记录|原创|
|`inputs/design/desk-dimensions.svg`|制作方 1.0|尺寸与定位线标注|原创|
|`inputs/design/desk.png`|制作方 1.0|画板衍生的 PNG 基准图|原创|
|`inputs/design/desk.svg`|制作方 1.0|独立分层 SVG 画板|原创|
|`inputs/design/measurements.json`|制作方 1.0|分层稿的坐标与纯色采样区|原创|
|`inputs/design/pocket-dimensions.svg`|制作方 1.0|尺寸与定位线标注|原创|
|`inputs/design/pocket.png`|制作方 1.0|画板衍生的 PNG 基准图|原创|
|`inputs/design/pocket.svg`|制作方 1.0|独立分层 SVG 画板|原创|
|`inputs/design/wide-dimensions.svg`|制作方 1.0|尺寸与定位线标注|原创|
|`inputs/design/wide.png`|制作方 1.0|画板衍生的 PNG 基准图|原创|
|`inputs/design/wide.svg`|制作方 1.0|独立分层 SVG 画板|原创|
|`inputs/fonts/DM-OFL.txt`|D · Adobe、Google 5.2.8|第三方许可原文|OFL-1.1|
|`inputs/fonts/Noto-OFL.txt`|N · Adobe 2.004 / 制作方 1.0|第三方许可原文|OFL-1.1|
|`inputs/fonts/dm-serif-display-latin-400-normal.woff2`|D · Adobe、Google 5.2.8|随附拉丁字形|OFL-1.1|
|`inputs/fonts/posta-sans.woff2`|N · Adobe 2.004 / 制作方 1.0|改名裁字后的中文可变字体|OFL-1.1|
|`reference/README.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`reference/build.mjs`|制作方 1.0|Node 构建或本地预览服务|原创|
|`reference/package-lock.json`|制作方 1.0|npm 10.9.8 生成，锁定 P 与 J 的版本和来源|原创|
|`reference/package.json`|制作方 1.0|手写工程命令与开发依赖规格|原创|
|`reference/server.mjs`|制作方 1.0|Node 构建或本地预览服务|原创|
|`reference/src/app.js`|制作方 1.0|独立实现结构、呈现或原生交互|原创|
|`reference/src/index.html`|制作方 1.0|独立实现结构、呈现或原生交互|原创|
|`reference/src/style.css`|制作方 1.0|独立实现结构、呈现或原生交互|原创|
|`rubric/README.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`rubric/archive.json`|制作方 1.0|测试证据 SHA-256 清单|原创|
|`rubric/baseline.mjs`|制作方 1.0|独立编写的运行、验收与取证脚本|原创|
|`rubric/bench.mjs`|制作方 1.0|独立编写的运行、验收与取证脚本|原创|
|`rubric/check.mjs`|制作方 1.0|独立编写的运行、验收与取证脚本|原创|
|`rubric/evidence/burst.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/case-1.json`|制作方 1.0|对原参数独立修改的重建副本|实测|
|`rubric/evidence/case-2.json`|制作方 1.0|对原参数独立修改的重建副本|实测|
|`rubric/evidence/case-3.json`|制作方 1.0|对原参数独立修改的重建副本|实测|
|`rubric/evidence/case-4.json`|制作方 1.0|对原参数独立修改的重建副本|实测|
|`rubric/evidence/case-5.json`|制作方 1.0|对原参数独立修改的重建副本|实测|
|`rubric/evidence/control-720.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/control-881.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/control-912.345.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/control-975.999.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/control-976.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/decimal-720.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/decimal-881.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/decimal-912.345.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/decimal-975.999.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-asc.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-desc.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-detail.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-empty.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-0.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-1.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-10.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-11.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-12.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-3.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-4.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-5.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-6.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-7.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-8.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-error-9.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-guide.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-heat.png`|制作方 1.0|按通道差和文字边缘计算的热图|实测|
|`rubric/evidence/desk-keep.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-reset-1.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-reset-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-restored.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-saved.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-selected.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-theme-0.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-theme-1.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-theme-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-theme-3.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk-theme-4.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/desk.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/fault-gap.log`|制作方 1.0|故障注入子进程输出|实测|
|`rubric/evidence/fault.log`|制作方 1.0|故障注入子进程输出|实测|
|`rubric/evidence/licenses.json`|制作方 1.0|Node 与浏览器的结构化核验记录|实测|
|`rubric/evidence/negative-fault-gap.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/negative-fault.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/negative-stale-control.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-asc.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-desc.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-detail.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-empty.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-error-0.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-error-1.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-error-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-guide.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-heat.png`|制作方 1.0|按通道差和文字边缘计算的热图|实测|
|`rubric/evidence/pocket-keep.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-reset-1.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-reset-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-restored.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-saved.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-selected.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-theme-0.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-theme-1.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-theme-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-theme-3.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-theme-4.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket-wide.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/pocket.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/replay-2.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/replay-4.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/replay-5.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/result.json`|制作方 1.0|Node 与浏览器的结构化核验记录|实测|
|`rubric/evidence/run.log`|制作方 1.0|实测命令日志，含退出与首差信息|实测|
|`rubric/evidence/size-1024.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-1280.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-320.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-360.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-390.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-600.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-760.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/size-768.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/evidence/stale-control.log`|制作方 1.0|故障注入子进程输出|实测|
|`rubric/evidence/wide-heat.png`|制作方 1.0|按通道差和文字边缘计算的热图|实测|
|`rubric/evidence/wide.png`|制作方 1.0|本地 Chromium 截图或取证区域|实测|
|`rubric/expected.json`|制作方 1.0|独立填写的评测期望与公差|原创|
|`rubric/licenses.mjs`|制作方 1.0|独立编写的运行、验收与取证脚本|原创|
|`rubric/licenses/playwright-core/LICENSE`|P · Microsoft 等 1.66.0|安装包随附的许可或声明原文|Apache-2.0 及随附声明|
|`rubric/licenses/playwright-core/NOTICE`|P · Microsoft 等 1.66.0|安装包随附的许可或声明原文|Apache-2.0 及随附声明|
|`rubric/licenses/playwright-core/ThirdPartyNotices.txt`|P · Microsoft 等 1.66.0|安装包随附的许可或声明原文|Apache-2.0 及随附声明|
|`rubric/licenses/playwright-core/lib/serverRegistry.js.LICENSE`|P · Microsoft 等 1.66.0|包内嵌软件许可原文|各组件原许可|
|`rubric/licenses/playwright-core/lib/utilsBundle.js.LICENSE`|P · Microsoft 等 1.66.0|包内嵌软件许可原文|各组件原许可|
|`rubric/licenses/playwright-core/lib/webp_codec.LICENSE`|P · Microsoft 等 1.66.0|包内嵌软件许可原文|各组件原许可|
|`rubric/licenses/playwright/LICENSE`|P · Microsoft 等 1.66.0|安装包随附的许可或声明原文|Apache-2.0 及随附声明|
|`rubric/licenses/playwright/NOTICE`|P · Microsoft 等 1.66.0|安装包随附的许可或声明原文|Apache-2.0 及随附声明|
|`rubric/licenses/playwright/ThirdPartyNotices.txt`|P · Microsoft 等 1.66.0|安装包随附的许可或声明原文|Apache-2.0 及随附声明|
|`rubric/licenses/playwright/lib/matchers/expect.js.LICENSE`|P · Microsoft 等 1.66.0|包内嵌软件许可原文|各组件原许可|
|`rubric/licenses/playwright/lib/transform/babelBundle.js.LICENSE`|P · Microsoft 等 1.66.0|包内嵌软件许可原文|各组件原许可|
|`rubric/licenses/playwright/lib/transform/esmLoader.js.LICENSE`|P · Microsoft 等 1.66.0|包内嵌软件许可原文|各组件原许可|
|`rubric/licenses/pngjs/LICENSE`|J · 原作者 7.0.0|安装包随附的许可或声明原文|MIT|
|`rubric/uniqueness.md`|制作方 1.0|编写题面、授权或复验说明|原创|
|`rubric/visual.mjs`|制作方 1.0|独立编写的运行、验收与取证脚本|原创|
|`verify.mjs`|制作方 1.0|独立编写的运行、验收与取证脚本|原创|
