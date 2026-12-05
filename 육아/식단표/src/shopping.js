// 장보기 목록과 주말 준비 체크리스트
import { FRUITS, FRUIT_QTY } from './data.js';
import { BATCH } from './planner.js';

export const SECTION_ORDER = ['채소', '정육', '수산', '냉장·두부·계란', '곡물·건어물', '과일'];
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

export const dayLabel = (shopDay, i) => DAY_NAMES[(shopDay + i) % 7];

const fmt = (n) => String(Math.round(n * 100) / 100);

function amountText(g, buyCount) {
  return g.unit === 'g' ? `${buyCount * g.unitSize}g` : `${buyCount}${g.unitLabel}`;
}

export function buildShoppingList(plan, byId, sideById, ingredients, { fruit, prices = {} }) {
  const acc = {};
  const staples = new Set();
  const add = (items, k, days) => {
    for (const it of items) {
      const g = ingredients[it.id];
      if (g.staple) { staples.add(g.name); continue; }
      const a = (acc[it.id] ||= { qty: 0, days: [] });
      a.qty += it.qty * k;
      for (const d of days) if (!a.days.includes(d)) a.days.push(d);
    }
  };
  plan.days.forEach((mid, day) => add(byId[mid].items, 1, [day]));
  for (const b of ['A', 'B']) for (const sid of plan.sides[b]) add(sideById[sid].items, BATCH[b].length, BATCH[b]);
  for (const a of Object.values(acc)) a.days.sort((x, y) => x - y);
  if (fruit) for (const f of FRUITS) acc[f] = { qty: FRUIT_QTY[f], days: [] };
  const sections = SECTION_ORDER.map((section) => ({
    section,
    items: Object.entries(acc)
      .filter(([id]) => ingredients[id].section === section)
      .map(([id, a]) => {
        const g = ingredients[id];
        const buyCount = Math.ceil(a.qty / g.unitSize - 1e-9);
        const mine = prices[id] != null;
        const unitPrice = mine ? prices[id] : g.price;
        return { unitPrice, cost: Math.round(buyCount * unitPrice), priceSrc: mine ? 'mine' : g.priceSrc, priceNote: g.priceNote, priceUnit: g.unit === 'g' ? `${g.unitSize}g` : `1${g.unitLabel}`, id, name: g.name, qty: Math.round(a.qty * 100) / 100, buyCount, unitLabel: g.unitLabel, amountText: amountText(g, buyCount), useText: g.section === '과일' ? '' : g.unit === 'g' ? `${fmt(a.qty)}g 사용` : `${fmt(a.qty)}${g.unit} 사용`, days: a.days };
      }),
  })).filter((s) => s.items.length);
  const total = sections.flatMap((s) => s.items).reduce((a, i) => a + i.cost, 0);
  return { sections, staples: [...staples], total };
}

export function buildPrepChecklist(plan, byId, sideById, ingredients, shopDay) {
  const out = [];
  const lastA = BATCH.A[BATCH.A.length - 1];
  const range = (days) => `${dayLabel(shopDay, days[0])}~${dayLabel(shopDay, days[days.length - 1])}`;
  for (const sid of plan.sides.A) out.push({ id: `side:A:${sid}`, text: `${sideById[sid].name} 만들기 → 냉장(${range(BATCH.A)}) · ${sideById[sid].tip}` });
  for (const sid of plan.sides.B) out.push({ id: `side:B:${sid}`, text: `${sideById[sid].name} 만들기 → 식혀서 1회분씩 냉동, ${dayLabel(shopDay, lastA)}요일 밤 냉장 해동(${range(BATCH.B)}) · ${sideById[sid].tip}` });
  const fz = {};
  for (const f of plan.freeze) (fz[f.ingredientId] ||= []).push(f.day);
  for (const [id, days] of Object.entries(fz)) {
    const g = ingredients[id];
    const labels = [...new Set(days)].sort((a, b) => a - b).map((d) => `${dayLabel(shopDay, d)}요일분`).join(' · ');
    out.push({ id: `freeze:${id}`, text: `${g.name}: ${labels} — ${g.freezeTip}` });
  }
  const used = new Set([...plan.days.flatMap((mid) => byId[mid].items.map((i) => i.id)),
    ...[...plan.sides.A, ...plan.sides.B].flatMap((sid) => sideById[sid].items.map((i) => i.id))]);
  for (const id of used) {
    const g = ingredients[id];
    if (g.prep && !g.staple) out.push({ id: `prep:${id}`, text: `${g.name}: ${g.prep}` });
  }
  return out;
}
