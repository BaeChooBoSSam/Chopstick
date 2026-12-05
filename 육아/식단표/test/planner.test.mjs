import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENUS, SIDES } from '../src/data.js';
import { DEFAULT_SETTINGS, BATCH, costOf, mulberry32, eligibleMenus, violations, sideViolations, score, generatePlan, rerollDay, rerollSides } from '../src/planner.js';

const byId = Object.fromEntries(MENUS.map((m) => [m.id, m]));
const sideById = Object.fromEntries(SIDES.map((x) => [x.id, x]));
const ctx = (over = {}, seed = 1) => ({ menus: MENUS, sides: SIDES, ingredients: INGREDIENTS, settings: { ...DEFAULT_SETTINGS, ...over }, rng: mulberry32(seed) });
const has = (id, ing) => byId[id].items.some((i) => i.id === ing);

test('defaults', () => {
  assert.deepEqual(DEFAULT_SETTINGS, { shopDay: 6, exclude: ['carrot'], bloodSugar: true, fish: true, fruit: true, sideCount: 2, budget: 100000 });
  assert.deepEqual(BATCH, { A: [0, 1, 2, 3], B: [4, 5, 6] });
});
test('same seed gives same plan', () => {
  assert.deepEqual(generatePlan(ctx({}, 7)), generatePlan(ctx({}, 7)));
});
test('20 seeds: valid, 7 distinct menus', () => {
  for (let s = 1; s <= 20; s++) {
    const p = generatePlan(ctx({}, s));
    assert.equal(p.days.length, 7);
    assert.equal(new Set(p.days).size, 7);
    assert.deepEqual(violations(p.days, byId, DEFAULT_SETTINGS), [], `seed ${s}`);
  }
});
test('violations catches consecutive protein, duck>1, starch>2', () => {
  const v = violations(['pork_jeyuk', 'pork_mapo', 'duck_cabbage', 'duck_chives', 'chicken_braise', 'chicken_galbi', 'fish_salmon'], byId, DEFAULT_SETTINGS);
  assert.ok(v.some((x) => x.includes('연속')));
  assert.ok(v.some((x) => x.includes('훈제오리')));
  assert.ok(v.some((x) => x.includes('전분')));
});
test('exclude tofu → no tofu anywhere', () => {
  for (let s = 1; s <= 5; s++) {
    const p = generatePlan(ctx({ exclude: ['carrot', 'tofu'] }, s));
    assert.ok(p.days.every((d) => !has(d, 'tofu')));
  }
});
test('fish:false → no fish menus', () => {
  for (let s = 1; s <= 5; s++) assert.ok(generatePlan(ctx({ fish: false }, s)).days.every((d) => !byId[d].tags.includes('fish')));
});
test('bloodSugar: starch<=2, sweet<=1', () => {
  for (let s = 1; s <= 10; s++) {
    const d = generatePlan(ctx({}, s)).days.map((x) => byId[x]);
    assert.ok(d.filter((m) => m.tags.includes('starch')).length <= 2);
    assert.ok(d.filter((m) => m.tags.includes('sweet')).length <= 1);
  }
});
test('perishables of early menus on day>=3 are in freeze; none before', () => {
  for (let s = 1; s <= 10; s++) {
    const p = generatePlan(ctx({}, s));
    p.days.forEach((id, day) => {
      for (const it of byId[id].items) if (INGREDIENTS[it.id].perishable) {
        const f = p.freeze.some((z) => z.day === day && z.ingredientId === it.id);
        assert.equal(f, day >= 3, `${id} day ${day}`);
      }
    });
  }
});
test('generated score beats average of random valid plans', () => {
  const rng = mulberry32(99); const pool = eligibleMenus(MENUS, INGREDIENTS, DEFAULT_SETTINGS);
  const scores = [];
  const ref = generatePlan(ctx({}, 1)).sides;
  while (scores.length < 50) {
    const pick = [...pool].sort(() => rng() - 0.5).slice(0, 7).map((m) => m.id);
    if (violations(pick, byId, DEFAULT_SETTINGS).length === 0) scores.push(score({ days: pick, sides: ref }, byId, sideById, INGREDIENTS));
  }
  const avg = scores.reduce((a, b) => a + b) / scores.length;
  for (let s = 1; s <= 5; s++) assert.ok(score(generatePlan(ctx({}, s)), byId, sideById, INGREDIENTS) > avg);
});
test('impossible settings → null', () => {
  const all = Object.keys(INGREDIENTS).filter((k) => !INGREDIENTS[k].staple);
  assert.equal(generatePlan(ctx({ exclude: all })), null);
});
test('locked conflicting days are kept, rest filled', () => {
  const locked = ['pork_jeyuk', 'pork_mapo', null, null, null, null, null];
  const p = generatePlan({ ...ctx({}, 3), locked });
  assert.equal(p.days[0], 'pork_jeyuk'); assert.equal(p.days[1], 'pork_mapo');
  assert.equal(new Set(p.days).size, 7);
  assert.ok(p.days.slice(2).every((d) => byId[d].protein !== 'pork'));
});
test('rerollDay 30 times keeps other days and stays distinct', () => {
  const c = ctx({}, 5); let p = generatePlan(c); const orig = [...p.days];
  for (let k = 0; k < 30; k++) {
    const prev = p.days[4];
    p = rerollDay(p, 4, c);
    assert.notEqual(p.days[4], prev);
    assert.equal(new Set(p.days).size, 7);
    p.days.forEach((d, i) => { if (i !== 4) assert.equal(d, orig[i]); });
  }
});
test('meat (pork/beef/chicken/duck) is not penalized: avg >= 3 meat days over 20 seeds', () => {
  let n = 0;
  for (let s = 1; s <= 20; s++) n += generatePlan(ctx({}, s)).days.filter((d) => ['pork', 'beef', 'chicken', 'duck'].includes(byId[d].protein)).length;
  assert.ok(n / 20 >= 3, `avg ${n / 20}`);
});
test('seaweed (미역) menus <= 2 per week', () => {
  for (let s = 1; s <= 20; s++) assert.ok(generatePlan(ctx({}, s)).days.filter((d) => has(d, 'seaweed')).length <= 2, `seed ${s}`);
});

const sideOf = (p, day) => (BATCH.A.includes(day) ? p.sides.A : p.sides.B);
test('sideCount 1 and 2 give that many sides per batch; B all freezable; A and B disjoint', () => {
  for (const n of [1, 2]) for (let s = 1; s <= 10; s++) {
    const p = generatePlan(ctx({ sideCount: n }, s));
    assert.equal(p.sides.A.length, n); assert.equal(p.sides.B.length, n);
    assert.ok(p.sides.B.every((id) => sideById[id].freezable));
    assert.ok(p.sides.A.every((id) => !p.sides.B.includes(id)));
    assert.deepEqual(sideViolations(p.sides, sideById, { ...DEFAULT_SETTINGS, sideCount: n }), []);
  }
});
test('bloodSugar: no starch sides, <=1 sweet side per batch', () => {
  for (let s = 1; s <= 10; s++) {
    const p = generatePlan(ctx({}, s));
    for (const b of ['A', 'B']) {
      assert.ok(p.sides[b].every((id) => !sideById[id].tags.includes('starch')));
      assert.ok(p.sides[b].filter((id) => sideById[id].tags.includes('sweet')).length <= 1);
    }
  }
});
test('every day has a fiber ingredient (main or its sides)', () => {
  for (const n of [1, 2]) for (let s = 1; s <= 10; s++) {
    const p = generatePlan(ctx({ sideCount: n }, s));
    p.days.forEach((id, d) => {
      const f = byId[id].items.some((i) => i.id !== 'rice_mixed' && INGREDIENTS[i.id].fiber) || sideOf(p, d).some((x) => sideById[x].fiber);
      assert.ok(f, `seed ${s} day ${d}`);
    });
  }
});
test('excluded ingredient never appears in sides', () => {
  for (let s = 1; s <= 5; s++) {
    const p = generatePlan(ctx({ exclude: ['carrot', 'burdock', 'mushroom_oyster'] }, s));
    for (const id of [...p.sides.A, ...p.sides.B]) assert.ok(!sideById[id].items.some((i) => ['burdock', 'mushroom_oyster'].includes(i.id)));
  }
});
test('rerollDay keeps sides; rerollSides B keeps days and A', () => {
  const c = ctx({}, 8); const p = generatePlan(c);
  assert.deepEqual(rerollDay(p, 2, c).sides, p.sides);
  const q = rerollSides(p, 'B', c);
  assert.deepEqual(q.days, p.days); assert.deepEqual(q.sides.A, p.sides.A); assert.notDeepEqual(q.sides.B, p.sides.B);
  assert.deepEqual(q.freeze, p.freeze);
});

test('costOf sums ceil(qty/unitSize) x price, plus fruit when enabled; overrides win', () => {
  const p = { days: ['pork_jeyuk', 'pork_jeyuk', 'pork_jeyuk', 'pork_jeyuk', 'pork_jeyuk', 'pork_jeyuk', 'pork_jeyuk'], sides: { A: [], B: [] } };
  const base = costOf(p, byId, sideById, INGREDIENTS, {}, false);
  // pork 400g x7 = 2800g -> 28 x price(100g)
  const withPork = costOf(p, byId, sideById, INGREDIENTS, { pork_shoulder: INGREDIENTS.pork_shoulder.price + 100 }, false);
  assert.equal(withPork - base, 28 * 100);
  const fruit = costOf(p, byId, sideById, INGREDIENTS, {}, true) - base;
  assert.equal(fruit, 6 * INGREDIENTS.kiwi.price + 3 * INGREDIENTS.apple.price + 1 * INGREDIENTS.pear.price);
});
test('plans stay within 100,000 budget and report cost', () => {
  for (let s = 1; s <= 10; s++) {
    const p = generatePlan(ctx({}, s));
    assert.equal(p.cost, costOf(p, byId, sideById, INGREDIENTS, {}, true));
    assert.ok(p.cost <= 100000, `seed ${s} cost ${p.cost}`);
    assert.equal(p.overBudget, false);
  }
});
test('impossible budget still returns the cheapest-ish plan flagged overBudget', () => {
  const free = generatePlan(ctx({ budget: 10000000 }, 4));
  const tight = generatePlan(ctx({ budget: 10000 }, 4));
  assert.equal(tight.overBudget, true);
  assert.ok(tight.cost < free.cost, `${tight.cost} < ${free.cost}`);
});
test('user prices change the plan cost', () => {
  const c = { ...ctx({}, 2), prices: Object.fromEntries(Object.keys(INGREDIENTS).map((k) => [k, 1])) };
  const p = generatePlan(c);
  assert.ok(p.cost < 1000);
});
