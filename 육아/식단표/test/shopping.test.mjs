import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENUS, SIDES } from '../src/data.js';
import { buildShoppingList, buildPrepChecklist, dayLabel, SECTION_ORDER } from '../src/shopping.js';

const byId = Object.fromEntries(MENUS.map((m) => [m.id, m]));
const sideById = Object.fromEntries(SIDES.map((x) => [x.id, x]));
// zucchini: tofu_ssam .5 (d0) + tofu_doenjang 1 (d2) + egg_omelet .5 (d3)
const plan = {
  days: ['tofu_ssam', 'pork_jeyuk', 'tofu_doenjang', 'egg_omelet', 'chicken_perilla', 'beef_bulgogi', 'fish_pollack'],
  sides: { A: ['side_spinach', 'side_cabbage'], B: ['side_mushroom', 'side_jangjorim'] },
  freeze: [{ day: 3, ingredientId: 'spinach' }, { day: 4, ingredientId: 'chicken_thigh' }, { day: 4, ingredientId: 'chives' }, { day: 6, ingredientId: 'pollack' }, { day: 6, ingredientId: 'chives' }, { day: 5, ingredientId: 'beef_bulgogi' }],
};
const find = (list, id) => list.sections.flatMap((s) => s.items).find((i) => i.id === id);

test('quantities summed and rounded up to purchase unit', () => {
  const z = find(buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false }), 'zucchini');
  assert.equal(z.qty, 2); assert.equal(z.buyCount, 2); assert.deepEqual(z.days, [0, 2, 3]);
});
test('gram items show total grams rounded up to 100g', () => {
  const p = find(buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false }), 'pork_shoulder');
  assert.equal(p.qty, 400); assert.equal(p.buyCount, 4); assert.equal(p.amountText, '400g');
});
test('unit items amountText uses unitLabel', () => {
  const e = find(buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false }), 'egg');
  assert.equal(e.amountText, '1판(10구)');
});
test('staples only in staples, rice excluded from sections', () => {
  const l = buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false });
  assert.ok(l.staples.includes('된장')); assert.ok(l.staples.includes('잡곡'));
  assert.equal(find(l, 'doenjang'), undefined); assert.equal(find(l, 'rice_mixed'), undefined);
});
test('sections follow SECTION_ORDER; fruit only when enabled', () => {
  const off = buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false });
  const names = off.sections.map((s) => s.section);
  assert.deepEqual(names, SECTION_ORDER.filter((s) => names.includes(s)));
  assert.ok(!names.includes('과일'));
  const on = buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: true });
  assert.equal(find(on, 'kiwi').buyCount, 6);
});
test('prep checklist: freeze items first, grouped per ingredient with day labels', () => {
  const c = buildPrepChecklist(plan, byId, sideById, INGREDIENTS, 6);
  const chivesIdx = c.findIndex((x) => x.id === 'freeze:chives');
  assert.ok(chivesIdx >= 0);
  assert.match(c[chivesIdx].text, /부추.*(수|금)요일분.*(수|금)요일분/);
  const firstPrep = c.findIndex((x) => x.id.startsWith('prep:'));
  assert.ok(c.slice(0, firstPrep).every((x) => x.id.startsWith('freeze:') || x.id.startsWith('side:')));
  assert.ok(c.some((x) => x.id === 'prep:cabbage'));
});
test('dayLabel', () => {
  assert.equal(dayLabel(6, 0), '토'); assert.equal(dayLabel(6, 1), '일'); assert.equal(dayLabel(0, 6), '토');
});
test('fruit rows have no "사용" text', () => {
  assert.equal(find(buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: true }), 'kiwi').useText, '');
});

test('side ingredients = daily qty x batch days, merged with mains', () => {
  const l = buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false });
  const mu = find(l, 'mushroom_oyster'); // ssam .5 + perilla 1 + side_mushroom .25 x 3
  assert.equal(mu.qty, 2.25); assert.equal(mu.buyCount, 3); assert.deepEqual(mu.days, [0, 4, 5, 6]);
  const br = find(l, 'beef_round');
  assert.equal(br.qty, 225); assert.equal(br.amountText, '300g');
  assert.equal(find(l, 'spinach').qty, 1); // .25 x 4
});
test('prep checklist starts with side cooking: A fridge, B freeze then thaw on day 3 night', () => {
  const c = buildPrepChecklist(plan, byId, sideById, INGREDIENTS, 6);
  assert.deepEqual(c.slice(0, 4).map((x) => x.id), ['side:A:side_spinach', 'side:A:side_cabbage', 'side:B:side_mushroom', 'side:B:side_jangjorim']);
  assert.match(c[0].text, /시금치나물.*냉장/);
  assert.match(c[2].text, /느타리버섯볶음.*냉동.*화요일 밤/);
});

test('items carry unitPrice, cost, priceSrc (mine when overridden); total matches', () => {
  const l = buildShoppingList(plan, byId, sideById, INGREDIENTS, { fruit: false, prices: { zucchini: 2000 } });
  const z = find(l, 'zucchini');
  assert.equal(z.unitPrice, 2000); assert.equal(z.cost, 4000); assert.equal(z.priceSrc, 'mine');
  const c = find(l, 'cabbage');
  assert.equal(c.priceSrc, INGREDIENTS.cabbage.priceSrc); assert.equal(c.cost, c.buyCount * INGREDIENTS.cabbage.price);
  assert.equal(l.total, l.sections.flatMap((s) => s.items).reduce((a, i) => a + i.cost, 0));
});
