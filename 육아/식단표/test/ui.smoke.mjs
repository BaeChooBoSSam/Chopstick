// 실행: node 육아/식단표/test/ui.smoke.mjs [스크린샷 폴더]  (빌드된 HTML을 Playwright로 열어 확인)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // 전역 설치본 사용
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const url = pathToFileURL(path.join(dir, '..', '주간 저녁 식단표.html')).href;
const shots = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|fonts\./.test(m.text())) errors.push(m.text()); });
await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());

await page.goto(url);
const names = () => page.$$eval('.day .menu', (els) => els.map((e) => e.textContent));
assert.equal((await names()).length, 7, 'first load shows 7 cards');
if (shots) await page.screenshot({ path: `${shots}/week.png`, fullPage: true });

const before = await names();
await page.click('#regen');
const after = await names();
assert.equal(after.length, 7);
assert.notDeepEqual(after, before, 'regen changes menus');

const b2 = await names();
await page.click('.day:nth-of-type(3) .reroll');
const a2 = await names();
a2.forEach((n, i) => (i === 2 ? assert.notEqual(n, b2[i]) : assert.equal(n, b2[i])));

await page.click('.day:nth-of-type(1) .lock');
await page.click('#regen');
assert.equal((await names())[0], a2[0], 'locked day kept on regen');

// 반찬: 기본 2가지, 묶음 2개
const sideLines = () => page.$$eval('.day .sides', (els) => els.map((e) => e.textContent));
assert.equal((await sideLines()).length, 7);
assert.ok((await sideLines()).every((t) => t.includes(' · ')), 'two sides per day by default');
assert.equal((await page.$$('#sideBox .sb')).length, 2, 'two side batches');
const bBefore = await page.$eval('#sideBox .sb:nth-of-type(2) .sn', (e) => e.textContent);
const mainsBefore = await names();
await page.click('#sideBox .sb:nth-of-type(2) button');
assert.notEqual(await page.$eval('#sideBox .sb:nth-of-type(2) .sn', (e) => e.textContent), bBefore, 'reroll batch B');
assert.deepEqual(await names(), mainsBefore, 'mains unchanged by side reroll');
await page.click('[data-tab=settings]');
await page.selectOption('#sideCount', '1');
await page.click('[data-tab=week]');
assert.ok((await sideLines()).every((t) => !t.includes(' · ')), 'one side per day after setting');
assert.deepEqual(await names(), mainsBefore, 'mains unchanged by side count change');

await page.click('[data-tab=shop]');
const sec =await page.$$eval('#shop h3', (e) => e.map((x) => x.textContent));
assert.ok(sec.some((s) => s.includes('채소')), 'shopping sections');
if (shots) await page.screenshot({ path: `${shots}/shop.png`, fullPage: true });
await page.click('#shop input[type=checkbox]');
await page.click('[data-tab=prep]');
assert.ok((await page.$$('#prep li')).length > 0, 'prep list');
if (shots) await page.screenshot({ path: `${shots}/prep.png`, fullPage: true });
await page.click('[data-tab=settings]');
if (shots) await page.screenshot({ path: `${shots}/settings.png`, fullPage: true });

// 예산
await page.click('[data-tab=week]');
assert.match(await page.$eval('#budgetBar', (e) => e.textContent), /예산 100,000원/);
await page.click('[data-tab=shop]');
const total0 = await page.$eval('#budgetBar .amt', (e) => e.textContent);
await page.click('#shopList .pe');
await page.fill('#shopList .pin', '99999');
await page.press('#shopList .pin', 'Enter');
assert.match(await page.$eval('#shopList li', (e) => e.textContent), /내 가격/);
assert.notEqual(await page.$eval('#budgetBar .amt', (e) => e.textContent), total0, 'total updates after price edit');
assert.ok(await page.$eval('#budgetBar', (e) => e.classList.contains('over')), 'over budget shown');
await page.click('[data-tab=settings]');
await page.fill('#budget', '150000');
await page.press('#budget', 'Enter');
await page.click('[data-tab=week]');
assert.match(await page.$eval('#budgetBar', (e) => e.textContent), /예산 150,000원/);

const saved = await names();
await page.reload();
assert.deepEqual(await names(), saved, 'plan persists after reload');
await page.click('[data-tab=shop]');
assert.equal(await page.$eval('#shop input[type=checkbox]', (e) => e.checked), true, 'check persists');

await page.evaluate(() => localStorage.setItem('dinnerPlanner.v1', '{broken'));
await page.reload();
assert.equal((await names()).length, 7, 'broken storage recovers');

const text = await page.$eval('#week', (e) => e.innerText);
assert.ok(!text.includes('당근'), 'no carrot in week view');
await page.setViewportSize({ width: 360, height: 800 });
assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360), 'no horizontal overflow at 360px');
assert.deepEqual(errors, [], 'no console errors');
await browser.close();
console.log('UI smoke OK');
