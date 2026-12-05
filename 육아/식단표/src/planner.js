import { FRUITS, FRUIT_QTY } from './data.js';
// 7일 저녁 식단 생성기. 재료 중복(구매 단위 최소화)과 섬유 재료 다양성을 점수로 삼는다.
export const DEFAULT_SETTINGS = { shopDay: 6, exclude: ['carrot'], bloodSugar: true, fish: true, fruit: true, sideCount: 2, budget: 100000 };
// 밑반찬 묶음: A는 장본 날 만들어 냉장(1~4일차), B는 만들어 바로 냉동 → 4일차 밤 해동(5~7일차)
export const BATCH = { A: [0, 1, 2, 3], B: [4, 5, 6] };
const DAYS = 7;
const FRESH_DAYS = 3; // 장본 날 포함 1~3일차까지는 냉장 재료 그대로 사용

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function eligibleMenus(menus, ingredients, settings) {
  const ex = new Set(settings.exclude);
  return menus.filter((m) => !m.items.some((i) => ex.has(i.id)) && (settings.fish || !m.tags.includes('fish')));
}

export function eligibleSides(sides, settings) {
  const ex = new Set(settings.exclude);
  const A = sides.filter((x) => !x.items.some((i) => ex.has(i.id)) && !(settings.bloodSugar && x.tags.includes('starch')));
  return { A, B: A.filter((x) => x.freezable) };
}

export function sideViolations(sides, sideById, settings) {
  const out = [];
  const n = settings.sideCount;
  for (const b of ['A', 'B']) {
    const xs = sides[b].map((id) => sideById[id]);
    if (xs.length !== n) out.push(`반찬 ${b} ${xs.length}가지(설정 ${n})`);
    if (!xs.some((x) => x.fiber)) out.push(`반찬 ${b}: 섬유 반찬 없음`);
    if (b === 'B' && xs.some((x) => !x.freezable)) out.push('냉동 묶음에 냉동 안 되는 반찬');
    if (settings.bloodSugar) {
      if (xs.some((x) => x.tags.includes('starch'))) out.push(`반찬 ${b}: 전분 반찬`);
      if (xs.filter((x) => x.tags.includes('sweet')).length > 1) out.push(`반찬 ${b}: 단 양념 2가지 이상`);
    }
  }
  if (sides.A.some((id) => sides.B.includes(id))) out.push('두 묶음에 같은 반찬');
  return out;
}

// locked: 고정된 날 배열(값이 있으면 고정). 관련된 날이 모두 고정이면 위반으로 보지 않는다.
export function violations(ids, byId, settings, locked = null) {
  const isLocked = (i) => !!(locked && locked[i]);
  const out = [];
  const ms = ids.map((id) => byId[id]);
  if (new Set(ids).size !== ids.length) out.push('같은 메뉴 중복');
  for (let i = 1; i < ms.length; i++)
    if (ms[i].protein === ms[i - 1].protein && !(isLocked(i) && isLocked(i - 1))) out.push(`${i}일차: 같은 주재료 연속`);
  const limit = (pred, max, label) => {
    const days = ms.map((m, i) => (pred(m) ? i : -1)).filter((i) => i >= 0);
    if (days.length > max && !days.every(isLocked)) out.push(`${label} ${days.length}회(최대 ${max})`);
  };
  const proteins = new Set(ms.map((m) => m.protein));
  for (const p of proteins) limit((m) => m.protein === p, 2, `주재료 ${p}`);
  limit((m) => m.tags.includes('duck'), 1, '훈제오리');
  limit((m) => m.items.some((i) => i.id === 'seaweed'), 2, '미역(요오드)');
  limit((m) => m.tags.includes('fish'), settings.fish ? 1 : 0, '생선');
  if (settings.bloodSugar) {
    limit((m) => m.tags.includes('starch'), 2, '전분 반찬');
    limit((m) => m.tags.includes('sweet'), 1, '단 양념');
  }
  return out;
}

function totals(plan, byId, sideById, ingredients) {
  const t = {};
  const add = (items, k) => { for (const it of items) if (!ingredients[it.id].staple) t[it.id] = (t[it.id] || 0) + it.qty * k; };
  for (const id of plan.days) add(byId[id].items, 1);
  for (const b of ['A', 'B']) for (const id of plan.sides[b]) add(sideById[id].items, BATCH[b].length);
  return t;
}

// 예상 장보기 금액(원): 사는 단위로 올림한 개수 × 단가. prices 는 사용자가 고친 단가.
export function costOf(plan, byId, sideById, ingredients, prices = {}, fruit = false) {
  const unit = (id) => prices[id] ?? ingredients[id].price ?? 0;
  let c = 0;
  for (const [id, q] of Object.entries(totals(plan, byId, sideById, ingredients)))
    if (id !== 'rice_mixed') c += Math.ceil(q / ingredients[id].unitSize - 1e-9) * unit(id);
  if (fruit) for (const f of FRUITS) c += FRUIT_QTY[f] * unit(f);
  return Math.round(c);
}

// 날마다 메인 또는 그날 먹는 반찬에 섬유 재료가 있는지
function everyDayFiber(plan, byId, sideById, ingredients) {
  return plan.days.every((id, d) => byId[id].items.some((i) => i.id !== 'rice_mixed' && ingredients[i.id].fiber)
    || plan.sides[BATCH.A.includes(d) ? 'A' : 'B'].some((x) => sideById[x].fiber));
}

export function score(plan, byId, sideById, ingredients) {
  const t = totals(plan, byId, sideById, ingredients);
  // 사야 할 '품목 수'로 중복을 평가(고기 g 수로 벌점 주지 않음) + 남는 분량 + 섬유 재료 가짓수
  let items = 0, waste = 0, fiber = 0;
  for (const [id, q] of Object.entries(t)) {
    const n = Math.ceil(q / ingredients[id].unitSize - 1e-9);
    items++;
    waste += n - q / ingredients[id].unitSize;
    if (ingredients[id].fiber && id !== 'rice_mixed') fiber++;
  }
  return -2 * items - waste + 0.5 * fiber;
}

function freezeList(days, byId, ingredients) {
  const f = [];
  days.forEach((id, day) => {
    if (day < FRESH_DAYS) return;
    for (const it of byId[id].items) if (ingredients[it.id].perishable) f.push({ day, ingredientId: it.id });
  });
  return f;
}

// 고정 안 된 자리에 메뉴를 넣되, 냉장 재료(early) 메뉴를 앞쪽 날에 우선 배치. 제약을 만족하는 배치를 찾는다.
function arrange(chosen, locked, byId, settings, rng) {
  const free = locked.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
  for (let attempt = 0; attempt < 30; attempt++) {
    const sh = [...chosen].sort(() => rng() - 0.5);
    const ordered = attempt < 20 ? [...sh.filter((m) => byId[m].early), ...sh.filter((m) => !byId[m].early)] : sh;
    const days = [...locked];
    free.forEach((pos, k) => { days[pos] = ordered[k]; });
    if (violations(days, byId, settings, locked).length === 0) return days;
  }
  return null;
}

function pickSides(pool, settings, rng, keep = {}) {
  const n = settings.sideCount;
  const take = (arr, k, not) => {
    const a = arr.filter((x) => !not.includes(x.id));
    for (let i = 0; i < Math.min(k, a.length); i++) { const j = i + Math.floor(rng() * (a.length - i)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, k).map((x) => x.id);
  };
  const A = keep.A || take(pool.A, n, keep.B || []);
  const B = keep.B || take(pool.B, n, A);
  return { A, B };
}

export function generatePlan({ menus, sides = [], ingredients, settings, rng, prices = {}, locked = null, avoid = [], keepSides = null, tries = 4000 }) {
  const byId = Object.fromEntries(menus.map((m) => [m.id, m]));
  const sideById = Object.fromEntries(sides.map((x) => [x.id, x]));
  const sidePool = eligibleSides(sides, settings);
  const lock = locked ? [...locked] : Array(DAYS).fill(null);
  const fixed = new Set(lock.filter(Boolean));
  const pool = eligibleMenus(menus, ingredients, settings).map((m) => m.id).filter((id) => !fixed.has(id) && !avoid.includes(id));
  const need = lock.filter((x) => !x).length;
  if (pool.length < need) return null;
  const found = [];
  const seen = new Set();
  for (let t = 0; t < tries; t++) {
    const a = [...pool];
    for (let i = 0; i < need; i++) { const j = i + Math.floor(rng() * (a.length - i)); [a[i], a[j]] = [a[j], a[i]]; }
    const chosen = a.slice(0, need);
    const sd = keepSides || pickSides(sidePool, settings, rng);
    const key = [...chosen].sort().join() + '|' + sd.A.join() + '|' + sd.B.join();
    if (seen.has(key)) continue;
    seen.add(key);
    if (!keepSides && sideViolations(sd, sideById, settings).length) continue;
    const days = arrange(chosen, lock, byId, settings, rng);
    if (!days) continue;
    const plan = { days, sides: sd };
    if (!everyDayFiber(plan, byId, sideById, ingredients)) continue;
    const fz = freezeList(days, byId, ingredients);
    const cost = costOf(plan, byId, sideById, ingredients, prices, settings.fruit);
    found.push({ ...plan, freeze: fz, cost, s: score(plan, byId, sideById, ingredients) - 0.3 * fz.length });
  }
  if (!found.length) return null;
  const budget = settings.budget || Infinity;
  const within = found.filter((x) => x.cost <= budget);
  let pick;
  if (within.length) {
    within.sort((x, y) => y.s - x.s);
    pick = within[Math.floor(rng() * Math.min(5, within.length))];
  } else {
    found.sort((x, y) => x.cost - y.cost); // 예산 안 조합이 없으면 가장 싼 것
    pick = found[0];
  }
  return { days: pick.days, sides: pick.sides, freeze: pick.freeze, cost: pick.cost, overBudget: pick.cost > budget };
}

export function rerollDay(plan, dayIndex, c) {
  const locked = plan.days.map((d, i) => (i === dayIndex ? null : d));
  return generatePlan({ ...c, locked, avoid: [plan.days[dayIndex]], keepSides: plan.sides, tries: 300 });
}

// 한 묶음(A 또는 B)의 반찬만 다시 고른다. 메인과 다른 묶음은 그대로.
export function rerollSides(plan, batch, c) {
  const byId = Object.fromEntries(c.menus.map((m) => [m.id, m]));
  const sideById = Object.fromEntries(c.sides.map((x) => [x.id, x]));
  const pool = eligibleSides(c.sides, c.settings);
  const other = batch === 'A' ? 'B' : 'A';
  const old = plan.sides[batch].join();
  let best = null;
  for (let t = 0; t < 400; t++) {
    const sd = pickSides(pool, c.settings, c.rng, { [other]: plan.sides[other] });
    if (sd[batch].join() === old) continue;
    const cand = { ...plan, sides: sd };
    if (sideViolations(sd, sideById, c.settings).length || !everyDayFiber(cand, byId, sideById, c.ingredients)) continue;
    const cost = costOf(cand, byId, sideById, c.ingredients, c.prices || {}, c.settings.fruit);
    const over = cost > (c.settings.budget || Infinity);
    const s = score(cand, byId, sideById, c.ingredients) + c.rng() - (over ? 1000 + cost / 1000 : 0);
    if (!best || s > best.s) best = { s, cand, cost, over };
  }
  return best ? { days: plan.days, sides: best.cand.sides, freeze: plan.freeze, cost: best.cost, overBudget: best.over } : null;
}
