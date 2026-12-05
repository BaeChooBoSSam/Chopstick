import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENUS } from '../src/data.js';
import { buildShoppingList, buildPrepChecklist, dayLabel, SECTION_ORDER } from '../src/shopping.js';

const byId = Object.fromEntries(MENUS.map((m) => [m.id, m]));
// day0 tofu_ssam(zucchini .5), day1 tofu_braise(zucchini 1) ...
const plan = {
  days: ['tofu_ssam', 'pork_jeyuk', 'tofu_braise', 'egg_steam', 'chicken_perilla', 'beef_bulgogi', 'fish_pollack'],
  freeze: [{ day: 3, ingredientId: 'spinach' }, { day: 4, ingredientId: 'chicken_thigh' }, { day: 4, ingredientId: 'chives' }, { day: 6, ingredientId: 'pollack' }, { day: 6, ingredientId: 'chives' }, { day: 5, ingredientId: 'beef_bulgogi' }],
};
const find = (list, id) => list.sections.flatMap((s) => s.items).find((i) => i.id === id);

test('quantities summed and rounded up to purchase unit', () => {
  const z = find(buildShoppingList(plan, byId, INGREDIENTS, { fruit: false }), 'zucchini');
  assert.equal(z.qty, 1.5); assert.equal(z.buyCount, 2); assert.deepEqual(z.days, [0, 2]);
});
test('gram items show total grams rounded up to 100g', () => {
  const p = find(buildShoppingList(plan, byId, INGREDIENTS, { fruit: false }), 'pork_shoulder');
  assert.equal(p.qty, 400); assert.equal(p.buyCount, 4); assert.equal(p.amountText, '400g');
});
test('unit items amountText uses unitLabel', () => {
  const e = find(buildShoppingList(plan, byId, INGREDIENTS, { fruit: false }), 'egg');
  assert.equal(e.amountText, '1판(10구)');
});
test('staples only in staples, rice excluded from sections', () => {
  const l = buildShoppingList(plan, byId, INGREDIENTS, { fruit: false });
  assert.ok(l.staples.includes('된장')); assert.ok(l.staples.includes('잡곡'));
  assert.equal(find(l, 'doenjang'), undefined); assert.equal(find(l, 'rice_mixed'), undefined);
});
test('sections follow SECTION_ORDER; fruit only when enabled', () => {
  const off = buildShoppingList(plan, byId, INGREDIENTS, { fruit: false });
  const names = off.sections.map((s) => s.section);
  assert.deepEqual(names, SECTION_ORDER.filter((s) => names.includes(s)));
  assert.ok(!names.includes('과일'));
  const on = buildShoppingList(plan, byId, INGREDIENTS, { fruit: true });
  assert.equal(find(on, 'kiwi').buyCount, 6);
});
test('prep checklist: freeze items first, grouped per ingredient with day labels', () => {
  const c = buildPrepChecklist(plan, byId, INGREDIENTS, 6);
  const chivesIdx = c.findIndex((x) => x.id === 'freeze:chives');
  assert.ok(chivesIdx >= 0);
  assert.match(c[chivesIdx].text, /부추.*(수|금)요일분.*(수|금)요일분/);
  const firstPrep = c.findIndex((x) => x.id.startsWith('prep:'));
  assert.ok(c.slice(0, firstPrep).every((x) => x.id.startsWith('freeze:')));
  assert.ok(c.some((x) => x.id === 'prep:cabbage'));
});
test('dayLabel', () => {
  assert.equal(dayLabel(6, 0), '토'); assert.equal(dayLabel(6, 1), '일'); assert.equal(dayLabel(0, 6), '토');
});
test('fruit rows have no "사용" text', () => {
  assert.equal(find(buildShoppingList(plan, byId, INGREDIENTS, { fruit: true }), 'kiwi').useText, '');
});
