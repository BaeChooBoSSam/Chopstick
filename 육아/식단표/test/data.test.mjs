import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENUS, FRUITS, SIDES } from '../src/data.js';

const FORBIDDEN = ['carrot', 'liver', 'tuna', 'swordfish', 'shark', 'sprouts', 'raw_fish'];
const FAVORITES = ['tofu', 'egg', 'zucchini', 'kabocha', 'cabbage', 'smoked_duck', 'pork', 'beef', 'chicken'];
const ids = (m) => m.items.map((i) => i.id);

test('menus.length >= 38 and ids unique', () => {
  assert.ok(MENUS.length >= 38, `only ${MENUS.length}`);
  assert.equal(new Set(MENUS.map((m) => m.id)).size, MENUS.length);
});
test('every menu item id exists in INGREDIENTS with qty > 0', () => {
  for (const m of MENUS) for (const it of m.items) {
    assert.ok(INGREDIENTS[it.id], `${m.id}: unknown ${it.id}`);
    assert.ok(it.qty > 0, `${m.id}: ${it.id} qty`);
  }
});
test('no forbidden ingredient ids and no carrot in names', () => {
  for (const f of FORBIDDEN) assert.equal(INGREDIENTS[f], undefined, f);
  for (const m of MENUS) {
    for (const f of FORBIDDEN) assert.ok(!ids(m).includes(f), `${m.id} has ${f}`);
    assert.ok(!/당근/.test(m.name + m.tip), m.id);
  }
});
test('menus are single main dishes (no " · " in name)', () => {
  for (const m of MENUS) assert.ok(!m.name.includes(' · '), m.name);
});
test('sides: >=16, freezable >=7, fiber >=6, freezable fiber >=3, unique ids', () => {
  assert.ok(SIDES.length >= 16);
  assert.equal(new Set(SIDES.map((x) => x.id)).size, SIDES.length);
  assert.ok(SIDES.filter((x) => x.freezable).length >= 7);
  assert.ok(SIDES.filter((x) => x.fiber).length >= 6);
  assert.ok(SIDES.filter((x) => x.freezable && x.fiber).length >= 3);
});
test('side.fiber matches its ingredients', () => {
  for (const x of SIDES) assert.equal(x.fiber, ids(x).some((i) => INGREDIENTS[i].fiber), x.id);
});
test('freezable sides use no greens/tofu/egg/sprouts', () => {
  for (const x of SIDES.filter((y) => y.freezable))
    for (const bad of ['spinach', 'bean_sprouts', 'tofu', 'egg', 'chives', 'bok_choy']) assert.ok(!ids(x).includes(bad), `${x.id} ${bad}`);
});
test('side items exist, qty>0, no carrot, tags valid', () => {
  for (const x of SIDES) {
    assert.ok(x.name && x.tip, x.id);
    assert.ok(!/당근/.test(x.name + x.tip));
    for (const it of x.items) { assert.ok(INGREDIENTS[it.id], `${x.id} ${it.id}`); assert.ok(it.qty > 0); assert.notEqual(it.id, 'carrot'); }
    for (const t of x.tags) assert.ok(['sweet', 'starch'].includes(t), x.id);
  }
});
test('every menu includes mixed-grain rice', () => {
  for (const m of MENUS) assert.ok(ids(m).includes('rice_mixed'), m.id);
});
test('duck menus tagged duck, heated (볶/구)', () => {
  for (const m of MENUS) if (ids(m).includes('smoked_duck')) {
    assert.ok(m.tags.includes('duck'), m.id);
    assert.ok(/볶|구/.test(m.tip), m.id);
  }
});
test('fish menus tagged fish and protein fish', () => {
  for (const m of MENUS) {
    const hasFish = ids(m).some((i) => INGREDIENTS[i].section === '수산' && !INGREDIENTS[i].fiber);
    assert.equal(hasFish, m.tags.includes('fish'), m.id);
    if (m.tags.includes('fish')) assert.equal(m.protein, 'fish');
  }
});
test('>=60% of menus include a favorite', () => {
  const n = MENUS.filter((m) => ['pork', 'beef', 'chicken', 'duck'].includes(m.protein) || ids(m).some((i) => FAVORITES.includes(i))).length;
  assert.ok(n / MENUS.length >= 0.6);
});
test('each protein type has >=3 menus', () => {
  for (const p of ['pork', 'beef', 'chicken', 'duck', 'tofu', 'egg', 'fish'])
    assert.ok(MENUS.filter((m) => m.protein === p).length >= 3, p);
});
test('ingredient fields valid', () => {
  const sections = ['채소', '정육', '수산', '냉장·두부·계란', '곡물·건어물', '과일', '양념'];
  for (const [id, g] of Object.entries(INGREDIENTS)) {
    assert.ok(sections.includes(g.section), id);
    assert.ok(g.unitSize > 0 && g.name && (g.staple || g.unitLabel), id);
  }
  for (const f of FRUITS) assert.equal(INGREDIENTS[f].section, '과일');
});
test('every buyable ingredient has a price, source and note', () => {
  for (const [id, g] of Object.entries(INGREDIENTS)) {
    if (g.staple) continue;
    assert.ok(Number.isFinite(g.price) && g.price > 0, `${id} price`);
    assert.ok(['kamis', 'est'].includes(g.priceSrc), `${id} src`);
    assert.ok(typeof g.priceNote === 'string' && g.priceNote.length > 0, `${id} note`);
  }
});
