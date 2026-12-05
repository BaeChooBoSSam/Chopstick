# 주간 저녁 식단표 생성기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 버튼 한 번으로 2인분 7일 저녁 식단 + 장보기 목록 + 주말 준비 체크리스트를 만드는 휴대폰용 단일 HTML.

**Architecture:** 로직은 ES 모듈 3개(데이터·생성기·장보기)로 나눠 Node 내장 테스트로 검증하고, 빌드 스크립트가 모듈과 UI 템플릿을 하나의 HTML로 합친다. 상태는 localStorage.

**Tech Stack:** 순수 JS(ES2022), Node 22 `node:test`, Playwright(사전 설치)로 화면 스모크 테스트. 외부 라이브러리 없음.

**Spec:** `docs/superpowers/specs/2026-12-05-weekly-dinner-planner-design.md`

## Global Constraints

- 당근은 어떤 메뉴에도 없다. 기본 제외 재료 = `["carrot"]`(설정에서 더 추가 가능).
- 훈제오리 메뉴 ≤1/주, 가열 조리(볶음·구이)만. 생선 ≤1/주, 익힌 일반어류만(고등어·연어 등). 상어·황새치·참치·날생선·동물 간·생 새싹·반숙/수란·비살균 치즈 없음.
- 같은 주 단백질 연속 금지, 주 단백질 한 종류 ≤2회/7일.
- 혈당 모드(기본 ON): `starch` 태그 메뉴 ≤2, `sweet` 태그 메뉴 ≤1, 밥은 잡곡밥 표기.
- 매 끼니 섬유 재료(`fiber: true`, 밥 제외) ≥1. 섬유 g 수치는 표시하지 않는다.
- `early` 메뉴는 1–3일차, 4–7일차에 오면 해당 `perishable` 재료를 "장본 날 냉동 → 전날 밤 냉장 해동"으로 표시.
- 시작 요일 = 설정 '장보는 날'(기본 토요일), 7일.
- 안내 문구: "일반적인 식단 원칙이며 진료 시 받은 안내가 우선합니다." / "물을 충분히 드세요. 철분제를 드시면서 변비가 심하면 진료 때 상의하세요."
- 좋아하는 재료(두부·계란·애호박·단호박·양배추·훈제오리·고기)가 메뉴의 다수에 들어간다.

## Review Focus

1. 제외 재료를 많이 추가해 조건을 만족하는 조합이 없을 때 → 멈추지 않고 "조건을 만족하는 식단을 못 찾았어요(제외 재료를 줄여 보세요)" 표시.
2. 고정한 날들끼리 이미 제약(예: 같은 단백질 연속)을 어길 때 → 고정은 존중하고 나머지만 채우며, 에러 없이 생성.
3. 같은 재료를 여러 메뉴가 쓸 때 장보기 분량이 합산되고 구매 단위로 올림되어야 함(예: 애호박 0.5+1 → 2개).
4. localStorage에 예전 형식·깨진 JSON이 있을 때 → 초기화 후 정상 동작.
5. 하루 다시 뽑기를 반복해도 이번 주 다른 메뉴와 중복되지 않음.

---

## 파일 구조 (`육아/식단표/`)

- `src/data.js` — 재료 마스터 `INGREDIENTS`, 메뉴 `MENUS`.
- `src/planner.js` — 식단 생성·요일 배치·다시 뽑기.
- `src/shopping.js` — 장보기 목록, 주말 준비 체크리스트.
- `src/app.template.html` — UI(마크업·CSS·UI 스크립트). `/*__MODULES__*/` 자리에 모듈이 들어간다.
- `build.mjs` — 모듈의 `export` 를 제거하고 템플릿에 인라인해 `주간 저녁 식단표.html` 생성.
- `test/*.test.mjs` — Node 테스트. 실행: `node --test 육아/식단표/test/`

### Task 1: 데이터

**Files:** Create `src/data.js`, `test/data.test.mjs`

**Interfaces — Produces:**
- `INGREDIENTS: Record<id, {name, unit, unitSize, unitLabel, section, perishable, fiber, staple, prep}>`
  - `section ∈ "채소"|"정육"|"수산"|"냉장·두부·계란"|"곡물·건어물"|"과일"|"양념"`; `staple: true` 는 양념류(목록의 '있는지 확인'으로).
  - 예: `tofu: {name:"두부", unit:"g", unitSize:300, unitLabel:"모", ...}`, `zucchini: {unit:"개", unitSize:1, unitLabel:"개"}`.
- `MENUS: Array<{id, name, protein, minutes, tip, items:[{id, qty}], early, tags:string[]}>`
  - `protein ∈ "pork"|"beef"|"chicken"|"duck"|"tofu"|"egg"|"fish"`, `tags ⊂ {"starch","sweet","duck","fish"}`. `qty` 단위는 해당 재료의 `unit`, 2인분.
  - 40개 내외, 각 메뉴는 주찬 + 국/반찬 조합 한 끼(예: "애호박 두부 된장찌개 · 제육볶음").
- `FRUITS: string[]` 후식 과일 재료 id(키위·사과·배).

- [ ] Step 1: 테스트 작성 — `every menu item id exists in INGREDIENTS`, `no menu contains carrot`, `no forbidden ingredient ids (liver, tuna, swordfish, shark, sprouts, raw_fish)`, `every menu has ≥1 non-rice fiber ingredient`, `duck menus are tagged duck and tip contains 볶 or 구`, `fish menus tagged fish`, `menus.length >= 38`, `qty > 0`, `ids unique`, `at least 60% of menus include one of tofu/egg/zucchini/kabocha/cabbage/smoked_duck/pork/beef/chicken`, `each protein type has ≥3 menus`.
- [ ] Step 2: `node --test` → FAIL(모듈 없음).
- [ ] Step 3: `src/data.js` 작성. `rice_mixed`(잡곡) 는 모든 메뉴에 포함, `fiber: true` 이지만 섬유 규칙 계산에서는 제외.
- [ ] Step 4: `node --test` → PASS. Step 5: 커밋.

### Task 2: 식단 생성기

**Files:** Create `src/planner.js`, `test/planner.test.mjs`

**Interfaces:**
- Consumes: `MENUS`, `INGREDIENTS`.
- Produces:
  - `DEFAULT_SETTINGS = {shopDay: 6 /*0=일..6=토*/, exclude:["carrot"], bloodSugar:true, fish:true}`
  - `mulberry32(seed:number) → () => number`
  - `eligibleMenus(menus, ingredients, settings) → Menu[]`
  - `violations(menuIds:string[], menusById, settings) → string[]` (빈 배열 = 통과; 순서 기준 7일)
  - `score(menuIds, menusById, ingredients) → number` (높을수록 좋음)
  - `generatePlan({menus, ingredients, settings, rng, locked?: (string|null)[7], tries?=4000}) → {days: string[7], freeze: {day:number, ingredientId}[]} | null`
  - `rerollDay(plan, dayIndex, ctx) → plan|null` (다른 날은 고정으로 간주)

점수: `−2 × 구매 단위 총합(staple 제외, ceil(합계/unitSize) 합) − 남는 분량 비율 합 + 0.5 × 섬유 재료 가짓수`.
생성: `tries`회 무작위 표본 → `violations` 빈 것만 → 점수 상위 5개 중 rng로 선택 → `order()` 로 `early` 메뉴를 1–3일차에 우선 배치(고정된 날은 움직이지 않음; 배치 후에도 `violations` 통과해야 하며 실패 시 원래 순서 유지) → 4–7일차 `early` 메뉴의 `perishable` 재료를 `freeze` 에 기록.

- [ ] Step 1: 테스트 — 같은 seed면 같은 결과; 20개 seed에서 결과가 `violations` 빈 배열; 7개 모두 서로 다름; 당근·제외 재료 미포함(`exclude:["tofu"]` 이면 두부 없음); `fish:false` 이면 생선 없음; `bloodSugar:true` 에서 starch ≤2 / sweet ≤1; 4–7일차 early 메뉴의 perishable 재료가 `freeze` 에 있음; 생성 결과 점수 ≥ 무작위 유효 조합 50개 평균 점수; **Review Focus 1**: 거의 모든 재료 제외 → `null`; **Review Focus 2**: 같은 단백질 메뉴를 0·1일에 locked → 에러 없이 나머지 채움(고정된 쌍의 위반은 허용); **Review Focus 5**: `rerollDay` 30회 반복 후 7개 서로 다름·다른 날 불변.
- [ ] Step 2: FAIL 확인. Step 3: 구현. Step 4: PASS. Step 5: 커밋.

### Task 3: 장보기·주말 준비

**Files:** Create `src/shopping.js`, `test/shopping.test.mjs`

**Interfaces:**
- Produces:
  - `buildShoppingList(plan, menusById, ingredients, {fruit:boolean}) → {sections: [{section, items:[{id, name, qty, buyCount, unitLabel, days:number[]}]}], staples: string[]}` — 구역 순서는 `INGREDIENTS.section` 목록 순서.
  - `buildPrepChecklist(plan, menusById, ingredients) → [{id, text}]` — 냉동 항목("○○ ○요일분 소분 냉동 → 전날 밤 냉장 해동") 먼저, 그다음 손질 메모(`prep`)가 있는 재료.
  - `dayLabel(shopDay, i) → "토"…`
- [ ] Step 1: 테스트 — **Review Focus 3**: 애호박 0.5 + 1 → `buyCount 2`, `qty 1.5`; staple 은 `staples` 로만; `days` 정확; 냉동 항목이 checklist 앞; `fruit:true` 이면 과일 구역 추가; `dayLabel(6,1)==="일"`.
- [ ] Step 2–5: FAIL → 구현 → PASS → 커밋.

### Task 4: UI·빌드

**Files:** Create `src/app.template.html`, `build.mjs`, `test/ui.smoke.mjs`; Output `주간 저녁 식단표.html`

- 기존 `육아/구매 리스트/신생아 구매 리스트.html` 의 색 변수·폰트·모바일 레이아웃을 따른다. 하단 탭 4개: 이번 주 / 장보기 / 주말 준비 / 설정.
- 이번 주: 날짜순 7카드(요일, 메뉴명, 🌾, 조리 시간, 요령, 냉동 표시), [고정] [다시] 버튼, 상단 [새 식단 짜기], 안내 문구 2줄(Global Constraints 문구 그대로).
- 장보기·주말 준비: 체크박스(상태 저장).
- 설정: 장보는 날, 제외 재료(재료 목록에서 선택, 당근 기본), 혈당 모드, 생선 포함, 후식 과일.
- 저장 키 `dinnerPlanner.v1` = `{settings, plan, locked, checks, seed}`; 파싱 실패·형식 불일치 시 초기화(**Review Focus 4**).
- 생성 실패 시 Review Focus 1 문구.
- [ ] Step 1: `ui.smoke.mjs`(Playwright, 390×844): 파일 열기 → 카드 7개; [새 식단 짜기] 후 메뉴 바뀜; [다시] 1회 후 해당 카드만 바뀜; 장보기 탭에 '정육' 등 구역; 새로고침 후 같은 식단 유지; localStorage에 `"{broken"` 넣고 새로고침 → 카드 7개; 콘솔 에러 0; 화면 텍스트에 "당근" 없음(설정 탭 제외 칩 제외).
- [ ] Step 2: FAIL. Step 3: 템플릿·`build.mjs` 구현, `node 육아/식단표/build.mjs`. Step 4: `node 육아/식단표/test/ui.smoke.mjs` PASS + 스크린샷 육안 확인. Step 5: 커밋·푸시.

### Task 5: 게시

- [ ] artifact guide 확인 후 결과 HTML을 비공개 artifact로 게시, 링크 전달.

---

## 추가 작업: 메인 + 밑반찬 (spec §8)

### Task 6: 데이터 — 메인 분리, 밑반찬 추가
**Files:** Modify `src/data.js`, `test/data.test.mjs`
- `MENUS` 는 메인 요리 한 가지씩(이름에 ' · ' 없음, 국·찌개 포함). 메뉴 단위 섬유 필수 테스트는 제거(일 단위 규칙으로 이동).
- `SIDES: Array<{id, name, items:[{id, qty}] /*1일 2인분*/, freezable:boolean, fiber:boolean(계산값), tags:string[] /*'sweet','starch'*/, tip}>`, 16종 이상, 냉동 가능 ≥7, 냉동 가능 반찬은 나물·두부·계란을 쓰지 않음.
- 테스트: `menu names have no ' · '`, `sides ≥16, freezable ≥7, fiber sides ≥6 (freezable fiber ≥3)`, `freezable sides contain no spinach/bean_sprouts/tofu/egg/chives`, `side items exist & qty>0`, `no carrot`.

### Task 7: 생성기·장보기
**Files:** Modify `src/planner.js`, `src/shopping.js`, tests
- `DEFAULT_SETTINGS.sideCount = 2`. 상수 `BATCH = { A: [0,1,2,3], B: [4,5,6] }`.
- 계획 형태: `{days: string[7], sides: {A: string[], B: string[]}, freeze}`.
- `eligibleSides(sides, settings) → {A: Side[], B: Side[]}` (제외 재료, 혈당 모드면 starch 제외; B는 freezable만).
- `sideViolations(sides, settings) → string[]`: 개수 = sideCount, A·B 서로 중복 없음, 묶음마다 섬유 반찬 ≥1, 혈당 모드면 묶음당 sweet ≤1.
- `generatePlan` 이 메인과 반찬을 함께 표본 추출하고, 점수는 메인+반찬(1일량×일수) 합산. 일 단위 섬유(메인+반찬) 확인.
- `rerollDay` 는 반찬 유지. `rerollSides(plan, batch, ctx)` 는 메인과 다른 묶음 유지.
- `buildShoppingList` 에 반찬 재료 포함(`days` 에 묶음 날짜). `buildPrepChecklist` 맨 앞에 `side:A:<id>` / `side:B:<id>` 항목: A "냉장(토–화)", B "식혀서 1회분씩 냉동 → ○요일 밤 냉장 해동".
- 테스트: sideCount 1/2 → 각 묶음 개수, B 전부 freezable, A∩B=∅, 혈당 모드 starch 반찬 없음, 매일 섬유, rerollDay 후 sides 불변, rerollSides('B') 후 A·days 불변, sideCount 2의 장보기 품목 ≥ sideCount 1(같은 메인 기준) 및 반찬 재료 분량 = 1일량×일수.

### Task 8: 화면
- 주간 카드: 메인 이름 + "반찬: …" 줄. 이번 주 탭에 반찬 상자 2개(토–화 냉장 / 수–금 냉동) 각각 [반찬 다시].
- 설정: "끼니당 반찬" 1가지/2가지 선택(바꾸면 반찬만 다시 고름).
- 저장 형식에 `sides` 없으면 설정은 살리고 식단만 새로.
- 스모크 테스트에 반찬 상자·설정 변경 시 반찬 개수 반영 추가.
