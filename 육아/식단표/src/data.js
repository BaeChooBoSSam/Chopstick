// 재료 마스터와 메뉴 데이터 (2인분 기준). 당근은 의도적으로 없음.
// perishable: 냉장 1~3일 안에 쓰거나 냉동해야 하는 재료 (USDA FoodKeeper: 다짐육·닭 1-2일, 생선 1-2일, 생 돼지·소 덩어리 3-5일 → 보수적으로 모두 포함)
// fiber: 식이섬유가 비교적 많은 재료(그램 수치는 표시하지 않음)
const MEAT_FREEZE = '1회분씩 소분해 냉동 → 먹기 전날 밤 냉장실에서 해동';
const g = (name, section, unit, unitSize, unitLabel, opt = {}) => ({
  name, section, unit, unitSize, unitLabel,
  perishable: false, fiber: false, staple: false, prep: '', freezeTip: MEAT_FREEZE, ...opt,
});
const staple = (name) => g(name, '양념', '', 1, '', { staple: true });

export const INGREDIENTS = {
  // 채소
  zucchini: g('애호박', '채소', '개', 1, '개'),
  kabocha: g('단호박', '채소', '개', 1, '개', { fiber: true, prep: '전자레인지 2~3분 돌린 뒤 썰어 소분 냉장' }),
  cabbage: g('양배추', '채소', '통', 1, '통', { fiber: true, prep: '겉잎 떼고 ¼씩 잘라 랩으로 싸서 냉장' }),
  onion: g('양파', '채소', '개', 1, '개'),
  green_onion: g('대파', '채소', '단', 1, '단', { prep: '썰어서 통에 담아 냉동(바로 꺼내 쓰기)' }),
  potato: g('감자', '채소', '개', 1, '개'),
  sweet_potato: g('고구마', '채소', '개', 1, '개', { fiber: true }),
  broccoli: g('브로콜리', '채소', '송이', 1, '송이', { fiber: true, prep: '송이 나눠 30초 데쳐 냉장(3~4일 안에)' }),
  spinach: g('시금치', '채소', '단', 1, '단', { fiber: true, perishable: true, prep: '다듬어 씻어 키친타월에 싸 냉장', freezeTip: '데쳐서 물기 짜 1회분씩 냉동' }),
  chives: g('부추', '채소', '단', 1, '단', { fiber: true, perishable: true, freezeTip: '4cm로 썰어 냉동(볶음·찌개용)' }),
  bean_sprouts: g('콩나물', '채소', '봉', 1, '봉(300g)', { perishable: true, freezeTip: '데쳐서 냉동(식감이 조금 무를 수 있어요)' }),
  bok_choy: g('청경채', '채소', '봉', 1, '봉', { perishable: true, freezeTip: '데쳐서 냉동' }),
  eggplant: g('가지', '채소', '개', 1, '개', { fiber: true }),
  paprika: g('파프리카', '채소', '개', 1, '개'),
  radish: g('무', '채소', '개', 1, '개', { prep: '필요한 만큼 잘라 랩으로 싸서 냉장' }),
  burdock: g('우엉(채썬 것)', '채소', '팩', 1, '팩', { fiber: true }),
  lotus_root: g('연근(슬라이스)', '채소', '팩', 1, '팩', { fiber: true }),
  mushroom_enoki: g('팽이버섯', '채소', '봉', 1, '봉', { fiber: true }),
  mushroom_oyster: g('느타리버섯', '채소', '팩', 1, '팩', { fiber: true, prep: '밑동 떼고 찢어 냉장' }),
  mushroom_shiitake: g('표고버섯', '채소', '팩', 1, '팩', { fiber: true }),
  // 정육
  pork_shoulder: g('돼지 앞다리살', '정육', 'g', 100, 'g', { perishable: true }),
  pork_minced: g('돼지 다짐육', '정육', 'g', 100, 'g', { perishable: true }),
  beef_bulgogi: g('소고기 불고기용', '정육', 'g', 100, 'g', { perishable: true }),
  beef_soup: g('소고기 국거리', '정육', 'g', 100, 'g', { perishable: true }),
  beef_minced: g('소고기 다짐육', '정육', 'g', 100, 'g', { perishable: true }),
  chicken_thigh: g('닭다리살(정육)', '정육', 'g', 100, 'g', { perishable: true }),
  chicken_cut: g('닭 볶음탕용', '정육', 'g', 100, 'g', { perishable: true }),
  smoked_duck: g('훈제오리', '정육', '팩', 1, '팩(약 400g)'),
  // 수산 (수은 걱정 적은 일반어류만)
  mackerel: g('고등어(손질)', '수산', '마리', 1, '마리', { perishable: true }),
  salmon: g('연어(구이용 필렛)', '수산', 'g', 100, 'g', { perishable: true }),
  pollack: g('동태(손질)', '수산', '팩', 1, '팩', { perishable: true }),
  // 냉장·두부·계란
  tofu: g('두부', '냉장·두부·계란', '모', 1, '모'),
  soft_tofu: g('순두부', '냉장·두부·계란', '봉', 1, '봉'),
  egg: g('계란', '냉장·두부·계란', '개', 10, '판(10구)'),
  // 곡물·건어물
  rice_mixed: g('잡곡', '곡물·건어물', 'g', 1, 'g', { staple: true, fiber: true }),
  seaweed: g('건미역', '곡물·건어물', 'g', 50, '봉(50g)', { fiber: true }),
  glass_noodle: g('당면', '곡물·건어물', 'g', 300, '봉'),
  black_beans: g('검은콩(서리태)', '곡물·건어물', 'g', 300, 'g', { fiber: true, prep: '콩자반용은 전날 밤 물에 불리기' }),
  anchovy: g('잔멸치', '곡물·건어물', 'g', 200, 'g'),
  seaweed_stem: g('염장 미역줄기', '수산', 'g', 250, 'g', { fiber: true, prep: '물에 30분 담가 짠기 빼기' }),
  beef_round: g('소고기 홍두깨살(장조림용)', '정육', 'g', 100, 'g', { perishable: true }),
  // 과일 (후식, 선택)
  kiwi: g('키위', '과일', '개', 1, '개', { fiber: true }),
  apple: g('사과', '과일', '개', 1, '개', { fiber: true }),
  pear: g('배', '과일', '개', 1, '개', { fiber: true }),
  // 양념 (있는지 확인)
  soy: staple('간장'), doenjang: staple('된장'), gochujang: staple('고추장'), gochugaru: staple('고춧가루'),
  garlic: staple('다진마늘'), sesame_oil: staple('참기름'), perilla_powder: staple('들깨가루'),
  oyster_sauce: staple('굴소스'), curry_powder: staple('카레가루'), kimchi: staple('배추김치'),
  cooking_oil: staple('식용유'), sugar: staple('설탕·올리고당'),
};

// 가격: 사는 단위(unitSize) 1개당 원. kamis = KAMIS 월별 소매가격(공공데이터포털, 2026년 12월 평균, 상품 등급) 환산,
// est = 공공 자료를 찾지 못해 넣은 추정값(장 본 뒤 실제 가격으로 고쳐 쓰세요).
const K = 'KAMIS 2026년 12월 평균';
const PRICES = {
  zucchini: [1648, 'kamis', `${K} 1개`],
  cabbage: [3746, 'kamis', `${K} 1포기`],
  onion: [450, 'kamis', `${K} 1kg 2,055원을 1개≈220g으로 환산`],
  green_onion: [3561, 'kamis', `${K} 1kg, 1단≈1kg으로 봄`],
  potato: [600, 'kamis', `${K} 100g 398원을 1개≈150g으로 환산`],
  sweet_potato: [950, 'kamis', `${K} 1kg 4,729원을 1개≈200g으로 환산`],
  broccoli: [2801, 'kamis', `${K} 1개`],
  spinach: [2856, 'kamis', `${K} 100g 952원, 1단≈300g으로 봄`],
  bean_sprouts: [2525, 'kamis', `${K} 국산콩 콩나물 340g 1봉`],
  paprika: [1719, 'kamis', `${K} 200g(≈1개)`],
  radish: [2356, 'kamis', `${K} 1개`],
  mushroom_enoki: [533, 'kamis', `${K} 150g 1봉`],
  mushroom_oyster: [1812, 'kamis', `${K} 100g 906원, 1팩≈200g으로 봄`],
  tofu: [2606, 'kamis', `${K} 국산콩 300g×2 5,211원의 절반`],
  mackerel: [4478, 'kamis', `${K} 국산 신선냉장 大 1마리`],
  pollack: [4018, 'kamis', `${K} 냉동 명태 大 1마리`],
  seaweed: [1523, 'kamis', `${K} 마른미역 100g 3,045원의 절반(50g)`],
  anchovy: [6168, 'kamis', `${K} 세멸 100g 3,084원 × 2`],
  black_beans: [3013, 'est', `검은콩 자료 없음 — ${K} 흰콩 500g 5,022원을 300g으로 환산`],
  kiwi: [1032, 'kamis', `${K} 뉴질랜드 그린 10개 10,318원`],
  apple: [2759, 'kamis', `${K} 후지 10개 27,594원`],
  pear: [2820, 'kamis', `${K} 신고 10개 28,197원`],
  egg: [2471, 'kamis', 'KAMIS 특란 30구 7,412원(2026년 6월 보도)을 10구로 환산'],
  kabocha: [3500, 'est', '추정 1개'],
  chives: [2500, 'est', '추정 1단'],
  bok_choy: [1800, 'est', '추정 1봉'],
  eggplant: [1000, 'est', '추정 1개'],
  burdock: [2500, 'est', '추정 채썬 우엉 1팩'],
  lotus_root: [3000, 'est', '추정 슬라이스 연근 1팩'],
  mushroom_shiitake: [3500, 'est', '추정 1팩'],
  soft_tofu: [1500, 'est', '추정 1봉'],
  glass_noodle: [2500, 'est', '추정 300g 1봉'],
  seaweed_stem: [2500, 'est', '추정 250g'],
  pork_shoulder: [1500, 'est', '추정 100g(국산 앞다리)'],
  pork_minced: [1400, 'est', '추정 100g'],
  beef_bulgogi: [3000, 'est', '추정 100g(수입 불고기용)'],
  beef_soup: [3000, 'est', '추정 100g(수입 국거리)'],
  beef_minced: [2800, 'est', '추정 100g'],
  beef_round: [3000, 'est', '추정 100g(수입 홍두깨)'],
  chicken_thigh: [1300, 'est', '추정 100g(닭다리 정육)'],
  chicken_cut: [1000, 'est', '추정 100g(볶음탕용)'],
  smoked_duck: [10000, 'est', '추정 1팩(약 400g)'],
  salmon: [4000, 'est', '추정 100g(구이용 필렛)'],
};
for (const [id, [price, priceSrc, priceNote]] of Object.entries(PRICES)) Object.assign(INGREDIENTS[id], { price, priceSrc, priceNote });

export const FRUITS = ['kiwi', 'apple', 'pear'];
export const FRUIT_QTY = { kiwi: 6, apple: 3, pear: 1 };

const parse = (s) => s.trim().split(/\s+/).map((t) => {
  const [id, q] = t.split(':');
  return { id, qty: Number(q ?? 1) };
});
const m = (id, name, protein, minutes, tip, items, tags = []) => {
  const list = parse('rice_mixed:160 ' + items);
  const early = list.some((it) => INGREDIENTS[it.id]?.perishable);
  return { id, name, protein, minutes, tip, items: list, early, tags };
};

// 메인 요리: 퇴근 후 하나만 만드는 요리(국·찌개 포함). 2인분.
export const MENUS = [
  // 돼지
  m('pork_jeyuk', '제육볶음과 양배추쌈', 'pork', 25, '양념에 20분 재운 뒤 센 불에 바싹 볶기, 양배추는 쪄서 쌈으로', 'pork_shoulder:400 cabbage:0.25 onion:1 green_onion:0.2 gochujang gochugaru garlic soy sugar', ['sweet']),
  m('pork_zucchini_stew', '돼지고기 애호박찌개', 'pork', 30, '고기를 먼저 볶다가 물 붓고 애호박·두부 넣어 끓이기', 'pork_shoulder:200 zucchini:1 onion:0.5 tofu:0.5 gochugaru garlic'),
  m('pork_kimchi_stew', '돼지고기 김치찌개', 'pork', 30, '김치와 고기를 충분히 볶은 뒤 끓이기, 고기 속까지 익히기', 'pork_shoulder:250 kimchi tofu:0.5 onion:0.5 green_onion:0.2'),
  m('pork_suyuk', '수육과 양배추찜', 'pork', 50, '된장 푼 물에 40분 삶아 속까지 익히기, 양배추는 마지막 10분 같이 찌기', 'pork_shoulder:500 cabbage:0.25 doenjang garlic'),
  m('pork_eggplant', '돼지고기 가지볶음', 'pork', 25, '다짐육을 완전히 익힌 뒤 가지 넣어 볶기', 'pork_minced:200 eggplant:2 onion:0.5 soy garlic'),
  m('pork_mapo', '마파두부', 'pork', 25, '다짐육을 갈색 날 때까지 볶은 뒤 두부·표고 넣기', 'pork_minced:150 tofu:1 mushroom_shiitake:0.5 green_onion:0.2 doenjang gochugaru garlic'),
  m('pork_mushroom', '돼지고기 느타리 간장볶음', 'pork', 25, '고기 먼저 익히고 버섯은 마지막에 센 불로', 'pork_shoulder:300 mushroom_oyster:1 onion:0.5 soy garlic'),
  m('pork_sprout_bulgogi', '콩나물 돼지불고기', 'pork', 30, '콩나물 깔고 양념 고기 올려 뚜껑 덮고 익힌 뒤 볶기', 'pork_shoulder:300 bean_sprouts:1 green_onion:0.2 gochujang gochugaru soy'),
  // 소
  m('beef_seaweed_soup', '소고기 미역국', 'beef', 35, '고기를 참기름에 볶다가 불린 미역 넣어 20분 끓이기', 'beef_soup:150 seaweed:15 sesame_oil soy garlic'),
  m('beef_bulgogi', '소불고기', 'beef', 25, '국물 졸아들 때까지 완전히 익히기', 'beef_bulgogi:400 mushroom_enoki:1 onion:1 green_onion:0.2 soy sugar garlic sesame_oil', ['sweet']),
  m('beef_radish_soup', '소고기 뭇국', 'beef', 35, '고기·무를 참기름에 볶다가 물 붓고 20분 끓이기', 'beef_soup:200 radish:0.3 green_onion:0.2 soy garlic sesame_oil'),
  m('beef_broccoli', '소고기 브로콜리 굴소스볶음', 'beef', 20, '고기 먼저 완전히 익히고 데친 브로콜리 넣기', 'beef_bulgogi:300 broccoli:1 paprika:1 onion:0.5 oyster_sauce garlic'),
  m('beef_shiitake_bowl', '소고기 표고덮밥', 'beef', 25, '다짐육과 표고를 간장에 바싹 볶아 밥에 올리기', 'beef_minced:200 mushroom_shiitake:1 onion:0.5 soy garlic'),
  m('beef_sprout_rice', '소고기 콩나물밥', 'beef', 30, '밥 지을 때 볶은 고기·콩나물 올리고 부추양념장 곁들이기', 'beef_minced:150 bean_sprouts:1 chives:0.3 soy gochugaru sesame_oil'),
  m('beef_hotpot', '소고기 버섯전골', 'beef', 30, '육수에 고기를 넣고 완전히 익을 때까지 끓이기', 'beef_bulgogi:250 mushroom_enoki:1 mushroom_shiitake:0.5 cabbage:0.2 tofu:0.5 green_onion:0.2 soy garlic'),
  // 닭
  m('chicken_braise', '닭볶음탕', 'chicken', 45, '닭은 한 번 데쳐 기름 빼고, 뼈 근처까지 충분히 끓이기', 'chicken_cut:600 potato:2 onion:1 green_onion:0.3 gochujang gochugaru soy garlic', ['starch']),
  m('chicken_galbi', '닭갈비', 'chicken', 30, '양념한 닭과 양배추·고구마를 팬에 볶아 속까지 익히기', 'chicken_thigh:400 cabbage:0.3 sweet_potato:1 onion:0.5 gochujang gochugaru soy sugar garlic', ['starch', 'sweet']),
  m('chicken_kabocha', '닭다리살 구이와 구운 단호박', 'chicken', 30, '껍질 쪽부터 구워 속까지 익히기(자르면 핑크빛 없어야)', 'chicken_thigh:400 kabocha:0.25 garlic', ['starch']),
  m('chicken_jjimdak', '찜닭', 'chicken', 45, '닭이 완전히 익은 뒤 당면은 마지막 5분', 'chicken_cut:600 potato:1 glass_noodle:50 onion:1 green_onion:0.2 mushroom_shiitake:0.5 soy sugar garlic', ['starch', 'sweet']),
  m('chicken_perilla', '닭고기 버섯 들깨탕', 'chicken', 35, '닭이 익은 뒤 들깨가루 풀어 한소끔 더', 'chicken_thigh:300 mushroom_oyster:1 chives:0.3 perilla_powder garlic'),
  m('chicken_curry', '닭고기 채소카레', 'chicken', 35, '닭을 먼저 볶아 익히고 채소 넣어 끓이기', 'chicken_thigh:300 potato:1 onion:1 broccoli:0.5 curry_powder', ['starch']),
  m('chicken_eggplant', '닭다리살 가지볶음', 'chicken', 25, '닭을 속까지 익힌 뒤 가지 넣어 볶기', 'chicken_thigh:300 eggplant:2 onion:0.5 soy garlic'),
  // 훈제오리 (반드시 충분히 가열)
  m('duck_cabbage', '훈제오리 양배추볶음', 'duck', 20, '훈제오리는 팬에 김이 날 때까지 충분히 볶기', 'smoked_duck:0.75 cabbage:0.3 onion:0.5 soy', ['duck']),
  m('duck_chives', '훈제오리 부추볶음', 'duck', 20, '훈제오리를 먼저 바싹 볶아 기름 빼고 부추는 마지막에', 'smoked_duck:0.75 chives:1 onion:0.5', ['duck']),
  m('duck_kabocha', '훈제오리 단호박구이', 'duck', 30, '오븐/에어프라이어 180℃ 15분, 오리는 뜨겁게 구워 먹기', 'smoked_duck:0.75 kabocha:0.3', ['duck', 'starch']),
  // 두부
  m('tofu_sundubu', '순두부찌개', 'tofu', 25, '계란은 넣고 완전히 익을 때까지 끓이기', 'soft_tofu:1 egg:1 zucchini:0.5 onion:0.5 gochugaru garlic'),
  m('tofu_hotpot', '두부 버섯전골', 'tofu', 30, '버섯·양배추로 육수 맛 내고 두부는 마지막에', 'tofu:1 mushroom_enoki:1 mushroom_shiitake:0.5 cabbage:0.2 green_onion:0.2 soy garlic'),
  m('tofu_doenjang', '두부 애호박 된장찌개', 'tofu', 25, '된장 풀고 애호박·두부·팽이 넣어 끓이기', 'tofu:1 zucchini:1 onion:0.5 mushroom_enoki:0.5 green_onion:0.2 doenjang'),
  m('tofu_kimchi', '두부김치', 'tofu', 20, '김치는 충분히 볶고 두부는 데워서', 'tofu:1 kimchi onion:0.5 sesame_oil'),
  m('tofu_ssam', '두부 강된장과 양배추쌈', 'tofu', 30, '된장에 으깬 두부·애호박·버섯 넣어 자작하게 끓이기', 'tofu:0.5 cabbage:0.4 zucchini:0.5 mushroom_oyster:0.5 doenjang garlic'),
  // 계란 (완전히 익혀서)
  m('egg_cabbage_bowl', '양배추 계란덮밥', 'egg', 20, '양배추를 볶다가 계란 넣어 완전히 익게 스크램블', 'egg:4 cabbage:0.3 onion:0.5 soy'),
  m('egg_chives', '부추 계란볶음', 'egg', 15, '계란을 완전히 익힌 뒤 부추 넣고 바로 불 끄기', 'egg:4 chives:0.5 onion:0.5'),
  m('egg_broccoli', '브로콜리 계란볶음', 'egg', 20, '계란은 완전히 익히기', 'egg:4 broccoli:1 onion:0.5 soy'),
  m('egg_omelet', '채소 오믈렛(완숙)', 'egg', 20, '뚜껑 덮어 약불로 속까지 익히기', 'egg:4 zucchini:0.5 paprika:0.5 onion:0.5'),
  // 생선 (익힌 일반어류)
  m('fish_mackerel_radish', '고등어 무조림', 'fish', 35, '무를 먼저 익힌 뒤 고등어 넣고 속까지 졸이기', 'mackerel:1 radish:0.3 gochugaru soy garlic', ['fish']),
  m('fish_salmon', '연어 스테이크와 구운 단호박', 'fish', 25, '연어는 가운데까지 불투명해질 때까지 완전히 익히기(날것 금지)', 'salmon:300 broccoli:0.5 kabocha:0.25', ['fish', 'starch']),
  m('fish_pollack', '동태찌개', 'fish', 35, '무·두부와 함께 생선이 완전히 익도록 끓이기', 'pollack:1 radish:0.3 tofu:0.5 green_onion:0.2 gochugaru garlic', ['fish']),
  m('fish_mackerel_grill', '고등어구이', 'fish', 20, '팬에 뚜껑 덮어 속까지 익히기', 'mackerel:1', ['fish']),
];

// 밑반찬: 주말에 만들어 두는 반찬. items 는 '하루 2인분' 양. freezable: 만들어 냉동했다가 해동해 먹어도 괜찮은 것(조림·볶음류).
const sd = (id, name, freezable, tip, items, tags = []) => {
  const list = parse(items);
  return { id, name, freezable, tip, items: list, fiber: list.some((it) => INGREDIENTS[it.id].fiber), tags };
};
export const SIDES = [
  // 냉장 전용 (토~화)
  sd('side_spinach', '시금치나물', false, '30초 데쳐 찬물에 헹군 뒤 물기 꼭 짜서 무치기', 'spinach:0.25 sesame_oil garlic'),
  sd('side_sprouts', '콩나물무침', false, '뚜껑 덮고 5분 삶아 완전히 익힌 뒤 무치기', 'bean_sprouts:0.25 sesame_oil gochugaru'),
  sd('side_broccoli', '브로콜리 참깨무침', false, '1분 데쳐 물기 빼고 참기름·소금에 무치기', 'broccoli:0.25 sesame_oil'),
  sd('side_zucchini', '애호박볶음', false, '반달썰기해 새우젓 없이 소금으로 간해 볶기', 'zucchini:0.5 garlic cooking_oil'),
  sd('side_eggplant', '가지나물', false, '쪄서 찢은 뒤 간장·마늘에 무치기', 'eggplant:1 soy garlic sesame_oil'),
  sd('side_tofu', '두부조림', false, '노릇하게 부친 뒤 간장 양념에 졸이기', 'tofu:0.25 soy gochugaru'),
  sd('side_eggroll', '계란말이(완숙)', false, '약불에서 속까지 익히기', 'egg:2 green_onion:0.05'),
  sd('side_radish', '무생채', false, '채 썰어 고춧가루·식초에 무치기', 'radish:0.1 gochugaru'),
  sd('side_cabbage', '양배추 들깨볶음', false, '양배추를 볶다가 들깨가루 넣기', 'cabbage:0.1 perilla_powder'),
  sd('side_seaweed_stem', '미역줄기볶음', false, '짠기를 빼고 마늘과 볶기', 'seaweed_stem:50 garlic cooking_oil'),
  sd('side_potato', '감자조림', false, '감자를 간장 양념에 졸이기(냉동하면 식감이 나빠져요)', 'potato:0.5 soy sugar', ['starch', 'sweet']),
  // 냉동 가능 (수~금)
  sd('side_burdock', '우엉조림', true, '간장·올리고당에 국물 없이 졸이기', 'burdock:0.25 soy sugar', ['sweet']),
  sd('side_lotus', '연근조림', true, '식초물에 데친 뒤 간장에 졸이기', 'lotus_root:0.25 soy sugar', ['sweet']),
  sd('side_jangjorim', '소고기 장조림', true, '고기를 완전히 삶아 간장에 졸이고 결대로 찢기', 'beef_round:75 soy garlic'),
  sd('side_mushroom', '느타리버섯볶음', true, '센 불에 물기 없이 볶기', 'mushroom_oyster:0.25 onion:0.1 garlic'),
  sd('side_beans', '콩자반', true, '불린 콩을 삶은 뒤 간장·올리고당에 졸이기', 'black_beans:30 soy sugar', ['sweet']),
  sd('side_anchovy', '멸치볶음', true, '마른 팬에 볶아 비린내 날린 뒤 양념', 'anchovy:15 soy sugar', ['sweet']),
  sd('side_kabocha', '단호박조림', true, '한입 크기로 썰어 간장에 졸이기', 'kabocha:0.15 soy sugar', ['starch', 'sweet']),
];
