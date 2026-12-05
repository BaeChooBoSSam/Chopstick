import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENUS, FRUITS } from '../src/data.js';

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
test('every menu has >=1 non-rice fiber ingredient', () => {
  for (const m of MENUS) assert.ok(ids(m).some((i) => i !== 'rice_mixed' && INGREDIENTS[i].fiber), m.id);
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
  const n = MENUS.filter((m) => ids(m).some((i) => FAVORITES.includes(i))).length;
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
