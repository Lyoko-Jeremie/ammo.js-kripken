#!/usr/bin/env node
/**
 * 由 ammo.idl 生成 types/ammo.d.ts。
 *
 * 必须使用 webidl2ts@1.0.4 + typescript@4.0.5：
 *  - webidl2ts 1.0.4 的 printEmscriptenModule 调用了 TS 4.0 风格的
 *    createTypeParameterDeclaration('T') / createFunctionDeclaration(..., string, ...)；
 *  - 在 TS 4.9+ 下这些调用会抛 TypeError（Cannot create property 'pos' on string 'T'）；
 *  - 另外 webidl2ts 自带的 yargs CLI 在 Node 24 下会报
 *    `missing required property "description"`，所以这里绕开 CLI 直接调 API。
 *
 * 用法：
 *   npm i -D webidl2ts@1.0.4 typescript@4.0.5
 *   node types/gen-ammo-dts.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'ammo.idl');
const OUT = path.join(__dirname, 'ammo.d.ts');

async function main() {
  const { parseIDL } = require('webidl2ts/dist/parse-idl');
  const { convertIDL } = require('webidl2ts/dist/convert-idl');
  const { printEmscriptenModule } = require('webidl2ts/dist/print-ts');
  const { fixes } = require('webidl2ts/dist/fixes');

  let idl = fs.readFileSync(SRC, 'utf8');
  idl = fixes.inheritance(idl);
  idl = fixes.array(idl);
  const parsed = await parseIDL(idl);
  const ts = convertIDL(parsed, { emscripten: true, defaultExport: true, module: 'Ammo' });
  const text = printEmscriptenModule('Ammo', ts, true);
  fs.writeFileSync(OUT, text);
  console.log(`written ${text.length} bytes -> ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
