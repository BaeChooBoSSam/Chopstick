// 7일 저녁 식단 생성기. 재료 중복(구매 단위 최소화)과 섬유 재료 다양성을 점수로 삼는다.
export const DEFAULT_SETTINGS = { shopDay: 6, exclude: ['carrot'], bloodSugar: true, fish: true, fruit: true };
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

function totals(ids, byId, ingredients) {
  const t = {};
  for (const id of ids) for (const it of byId[id].items) {
    if (ingredients[it.id].staple) continue;
    t[it.id] = (t[it.id] || 0) + it.qty;
  }
  return t;
}

export function score(ids, byId, ingredients) {
  const t = totals(ids, byId, ingredients);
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

export function generatePlan({ menus, ingredients, settings, rng, locked = null, avoid = [], tries = 4000 }) {
  const byId = Object.fromEntries(menus.map((m) => [m.id, m]));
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
    const key = [...chosen].sort().join();
    if (seen.has(key)) continue;
    seen.add(key);
    const days = arrange(chosen, lock, byId, settings, rng);
    if (!days) continue;
    const fz = freezeList(days, byId, ingredients);
    found.push({ days, freeze: fz, s: score(days, byId, ingredients) - 0.3 * fz.length });
  }
  if (!found.length) return null;
  found.sort((x, y) => y.s - x.s);
  const pick = found[Math.floor(rng() * Math.min(5, found.length))];
  return { days: pick.days, freeze: pick.freeze };
}

export function rerollDay(plan, dayIndex, c) {
  const locked = plan.days.map((d, i) => (i === dayIndex ? null : d));
  return generatePlan({ ...c, locked, avoid: [plan.days[dayIndex]], tries: 300 });
}
