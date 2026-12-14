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
const DOCS = path.join(ROOT, 'docs', 'ammo-docs.json');
// 手写片段：Emscripten 运行时成员（addFunction / removeFunction / wrapPointer /
// INTERNAL_TICK_CALLBACK_SIGNATURE）。这些不在 ammo.idl 里，生成后追加到 ammo.d.ts 末尾，
// 使其与 declare function Ammo 处于同一文件作用域并合并进 typeof Ammo。
const EXTRA = path.join(__dirname, 'ammo-runtime-extra.d.ts');

function setDoc(ts, node, text) {
  const lines = String(text).split(/\r?\n/);
  // 末尾换行让 "*/" 单独占一行，与 "/**" 对齐。
  const body = lines.map((line, i) => (i === 0 ? '* ' : ' * ') + line).join('\n') + '\n ';
  // hasTrailingNewLine=true 保证打印成 "*/" 后换行，而不是 "*/ class ..." 同行。
  ts.addSyntheticLeadingComment(
    node,
    ts.SyntaxKind.MultiLineCommentTrivia,
    body,
    true,
  );
}

/**
 * 把 docs/ammo-docs.json 里的 JSDoc 注入到 webidl2ts 生成的 AST。
 * 只按「IDL 类名.成员名」匹配，未出现在 json 里的成员保持原样。
 */
function renderDoc(entry) {
  if (!entry) return '';
  if (typeof entry === 'string') return entry; // 兼容旧版 docs json
  const lines = [];
  if (entry.doc) lines.push(entry.doc);
  if (entry.idl) lines.push(`@remarks IDL: \`${entry.idl}\``);
  if (entry.cpp) {
    const where = entry.header ? ` (${entry.header})` : '';
    lines.push(`@remarks C++: \`${entry.cpp}\`${where}`);
  } else if (entry.header) {
    lines.push(`@remarks C++: ${entry.header}`);
  }
  return lines.join('\n');
}

function injectDocs(tsModule, ast, docs) {
  const classes = (docs && docs.classes) || {};
  let count = 0;
  const visit = (node) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (tsModule.isClassDeclaration(node) && node.name) {
      const entry = classes[node.name.text];
      if (entry) {
        const classDoc = renderDoc(entry);
        if (classDoc) {
          setDoc(tsModule, node, classDoc);
          count += 1;
        }
        for (const member of node.members) {
          if (!member.name) continue;
          const key = member.name.text;
          const value = entry.members && Object.prototype.hasOwnProperty.call(entry.members, key)
            ? entry.members[key]
            : undefined;
          const memberDoc = renderDoc(value);
          if (memberDoc) {
            setDoc(tsModule, member, memberDoc);
            count += 1;
          }
        }
      }
    }
    tsModule.forEachChild(node, visit);
  };
  visit(ast);
  console.log(`injected ${count} doc comments`);
}

async function main() {
  const { parseIDL } = require('webidl2ts/dist/parse-idl');
  const { convertIDL } = require('webidl2ts/dist/convert-idl');
  const { printEmscriptenModule } = require('webidl2ts/dist/print-ts');
  const { fixes } = require('webidl2ts/dist/fixes');
  const tsModule = require('typescript');

  let idl = fs.readFileSync(SRC, 'utf8');
  idl = fixes.inheritance(idl);
  idl = fixes.array(idl);
  const parsed = await parseIDL(idl);
  const ast = convertIDL(parsed, { emscripten: true, defaultExport: true, module: 'Ammo' });
  if (fs.existsSync(DOCS)) {
    injectDocs(tsModule, ast, JSON.parse(fs.readFileSync(DOCS, 'utf8')));
  } else {
    console.warn(`docs file not found: ${DOCS}`);
  }
  let text = printEmscriptenModule('Ammo', ast, true);
  if (fs.existsSync(EXTRA)) {
    const extra = fs.readFileSync(EXTRA, 'utf8').replace(/\r\n/g, '\n').trimEnd();
    if (extra) {
      text = `${text.replace(/\r\n/g, '\n').trimEnd()}\n\n`
        + `/* ===== Emscripten 运行时手写片段（types/ammo-runtime-extra.d.ts），由 gen-ammo-dts.js 追加 ===== */\n`
        + `${extra}\n`;
    }
  } else {
    console.warn(`runtime extra fragment not found: ${EXTRA}`);
  }
  fs.writeFileSync(OUT, text);
  console.log(`written ${text.length} bytes -> ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
