// 장보기 목록과 주말 준비 체크리스트
import { FRUITS, FRUIT_QTY } from './data.js';

export const SECTION_ORDER = ['채소', '정육', '수산', '냉장·두부·계란', '곡물·건어물', '과일'];
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

export const dayLabel = (shopDay, i) => DAY_NAMES[(shopDay + i) % 7];

const fmt = (n) => String(Math.round(n * 100) / 100);

function amountText(g, buyCount) {
  return g.unit === 'g' ? `${buyCount * g.unitSize}g` : `${buyCount}${g.unitLabel}`;
}

export function buildShoppingList(plan, byId, ingredients, { fruit }) {
  const acc = {};
  const staples = new Set();
  plan.days.forEach((mid, day) => {
    for (const it of byId[mid].items) {
      const g = ingredients[it.id];
      if (g.staple) { staples.add(g.name); continue; }
      const a = (acc[it.id] ||= { qty: 0, days: [] });
      a.qty += it.qty;
      if (!a.days.includes(day)) a.days.push(day);
    }
  });
  if (fruit) for (const f of FRUITS) acc[f] = { qty: FRUIT_QTY[f], days: [] };
  const sections = SECTION_ORDER.map((section) => ({
    section,
    items: Object.entries(acc)
      .filter(([id]) => ingredients[id].section === section)
      .map(([id, a]) => {
        const g = ingredients[id];
        const buyCount = Math.ceil(a.qty / g.unitSize - 1e-9);
        return { id, name: g.name, qty: Math.round(a.qty * 100) / 100, buyCount, unitLabel: g.unitLabel, amountText: amountText(g, buyCount), useText: g.section === '과일' ? '' : g.unit === 'g' ? `${fmt(a.qty)}g 사용` : `${fmt(a.qty)}${g.unit} 사용`, days: a.days };
      }),
  })).filter((s) => s.items.length);
  return { sections, staples: [...staples] };
}

export function buildPrepChecklist(plan, byId, ingredients, shopDay) {
  const out = [];
  const fz = {};
  for (const f of plan.freeze) (fz[f.ingredientId] ||= []).push(f.day);
  for (const [id, days] of Object.entries(fz)) {
    const g = ingredients[id];
    const labels = [...new Set(days)].sort((a, b) => a - b).map((d) => `${dayLabel(shopDay, d)}요일분`).join(' · ');
    out.push({ id: `freeze:${id}`, text: `${g.name}: ${labels} — ${g.freezeTip}` });
  }
  const used = new Set(plan.days.flatMap((mid) => byId[mid].items.map((i) => i.id)));
  for (const id of used) {
    const g = ingredients[id];
    if (g.prep && !g.staple) out.push({ id: `prep:${id}`, text: `${g.name}: ${g.prep}` });
  }
  return out;
}
