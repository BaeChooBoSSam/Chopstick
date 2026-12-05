// 모듈(src/*.js)을 UI 템플릿에 인라인해 단일 HTML을 만든다. 실행: node 육아/식단표/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(path.join(dir, 'src', f), 'utf8');
const strip = (src) => src.replace(/^import .*$/gm, '').replace(/^export /gm, '');

const modules = ['data.js', 'planner.js', 'shopping.js'].map((f) => `// ---- ${f} ----\n${strip(read(f))}`).join('\n');
const tpl = read('app.template.html');
if (!tpl.includes('/*__MODULES__*/')) throw new Error('template placeholder missing');
const out = tpl.replace('/*__MODULES__*/', () => modules);
writeFileSync(path.join(dir, '주간 저녁 식단표.html'), out);
console.log(`built 주간 저녁 식단표.html (${out.length} chars)`);
