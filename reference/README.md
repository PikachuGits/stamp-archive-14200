# 本地构建与预览

请保留相邻的 `inputs/` 和 `rubric/`。Node.js 22.x、npm，已测 Node.js 22.22.3、npm 10.9.8。进入本目录依次执行。

```sh
npm ci
npx playwright install chromium
npm run build
npm test
npm run preview
```

浏览器访问终端打印的本地地址。默认端口 4173，若忙可用 `PORT=0 npm run preview` 自动选择空闲端口，Ctrl+C 结束自己的预览。开发时 `PORT=0 npm run dev` 直接提供源码和输入，改动后刷新即可。首次安装需要包源、Playwright 下载源和系统浏览器运行库。已安装且缓存完备时构建、测试、预览不访问网络。Linux 精简镜像需预装 Chromium 系统依赖。

- `build.mjs` 只复制 `src/` 三个文件、case、catalog、art 和 fonts 到本项目的 dist。可直接在本地静态 HTTP 服务提供 dist。设计稿、基准和评分器均未进入运行时。
- `src/index.html` 提供语义控件及原生 dialog。样式使用真实网格轨道与独立图片。`src/app.js` 同步校验并提交净宽，保留未舍入值。无延迟队列，重置不会被旧回调覆盖。可在控制台读取 `document.querySelector('#reading').dataset.raw`。
- `npm run baseline` 只从分层 SVG 重新导出 PNG 到 `.review/boards/`。不修改基准图。`npm run replay` 单独用多份 case 重建。全测及反例说明在 [rubric](../rubric/README.md)。
- `npm run licenses` 核对锁定包、许可原文与归档证据。首次构建前如果只想看页面，直接运行 `npm run dev` 即可。收藏只存于页面内存，无后端、账户、持久化或远程分析。
