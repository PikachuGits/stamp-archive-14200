import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const local=createRequire(resolve(root,'reference/package.json'));
export const {chromium}=local('playwright');
export const {PNG}=local('pngjs');
export const options={deviceScaleFactor:1,locale:'zh-CN',timezoneId:'UTC',colorScheme:'light',reducedMotion:'reduce'};
export const launch=()=>chromium.launch({headless:true,args:['--force-color-profile=srgb','--font-render-hinting=none','--disable-lcd-text']});
export const boards=[
  ['desk',1280,900,880],
  ['wide',1280,900,976],
  ['pocket',390,844,880]
];
