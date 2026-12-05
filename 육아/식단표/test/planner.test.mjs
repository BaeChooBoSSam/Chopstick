import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENUS } from '../src/data.js';
import { DEFAULT_SETTINGS, mulberry32, eligibleMenus, violations, score, generatePlan, rerollDay } from '../src/planner.js';

const byId = Object.fromEntries(MENUS.map((m) => [m.id, m]));
const ctx = (over = {}, seed = 1) => ({ menus: MENUS, ingredients: INGREDIENTS, settings: { ...DEFAULT_SETTINGS, ...over }, rng: mulberry32(seed) });
const has = (id, ing) => byId[id].items.some((i) => i.id === ing);

test('defaults', () => {
  assert.deepEqual(DEFAULT_SETTINGS, { shopDay: 6, exclude: ['carrot'], bloodSugar: true, fish: true, fruit: true });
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
  const v = violations(['pork_jeyuk', 'pork_mapo', 'duck_cabbage', 'duck_chives', 'chicken_braise', 'chicken_galbi', 'egg_broccoli'], byId, DEFAULT_SETTINGS);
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
  while (scores.length < 50) {
    const pick = [...pool].sort(() => rng() - 0.5).slice(0, 7).map((m) => m.id);
    if (violations(pick, byId, DEFAULT_SETTINGS).length === 0) scores.push(score(pick, byId, INGREDIENTS));
  }
  const avg = scores.reduce((a, b) => a + b) / scores.length;
  for (let s = 1; s <= 5; s++) assert.ok(score(generatePlan(ctx({}, s)).days, byId, INGREDIENTS) > avg);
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
