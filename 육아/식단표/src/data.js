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

export const MENUS = [
  // 돼지
  m('pork_jeyuk', '제육볶음 · 양배추쌈', 'pork', 25, '양념에 20분 재운 뒤 센 불에 바싹 볶기, 양배추는 쪄서 쌈으로', 'pork_shoulder:400 cabbage:0.25 onion:1 green_onion:0.2 gochujang gochugaru garlic soy sugar', ['sweet']),
  m('pork_zucchini_stew', '돼지고기 애호박찌개 · 시금치나물', 'pork', 30, '고기를 먼저 볶다가 물 붓고 애호박·두부 넣어 끓이기', 'pork_shoulder:200 zucchini:1 onion:0.5 tofu:0.5 spinach:0.5 gochugaru garlic sesame_oil'),
  m('pork_kimchi_stew', '돼지고기 김치찌개 · 브로콜리 데침', 'pork', 30, '김치와 고기를 충분히 볶은 뒤 끓이기, 고기 속까지 익히기', 'pork_shoulder:250 kimchi tofu:0.5 onion:0.5 green_onion:0.2 broccoli:0.5'),
  m('pork_suyuk', '수육 · 양배추찜 · 부추무침', 'pork', 50, '된장 푼 물에 40분 삶아 속까지 익히기', 'pork_shoulder:500 cabbage:0.25 chives:0.5 doenjang garlic gochugaru'),
  m('pork_eggplant', '돼지고기 가지볶음 · 들깨미역국', 'pork', 30, '다짐육을 완전히 익힌 뒤 가지 넣어 볶기', 'pork_minced:200 eggplant:2 onion:0.5 seaweed:10 perilla_powder soy garlic'),
  m('pork_mapo', '마파두부 · 청경채볶음', 'pork', 25, '다짐육을 갈색 날 때까지 볶은 뒤 두부·표고 넣기', 'pork_minced:150 tofu:1 mushroom_shiitake:0.5 bok_choy:1 green_onion:0.2 doenjang gochugaru garlic'),
  m('pork_mushroom', '돼지고기 느타리 간장볶음 · 콩나물국', 'pork', 25, '고기 먼저 익히고 버섯은 마지막에 센 불로', 'pork_shoulder:300 mushroom_oyster:1 onion:0.5 bean_sprouts:0.5 soy garlic'),
  m('pork_sprout_bulgogi', '콩나물 돼지불고기 · 미역국', 'pork', 30, '콩나물 깔고 양념 고기 올려 뚜껑 덮고 익힌 뒤 볶기', 'pork_shoulder:300 bean_sprouts:1 seaweed:10 green_onion:0.2 gochujang gochugaru soy'),
  // 소
  m('beef_seaweed_soup', '소고기 미역국 · 애호박전', 'beef', 35, '고기를 참기름에 볶다가 불린 미역 넣어 끓이기, 전은 속까지 익히기', 'beef_soup:150 seaweed:15 zucchini:1 egg:2 sesame_oil soy garlic'),
  m('beef_bulgogi', '소불고기 · 팽이버섯 · 양배추샐러드', 'beef', 25, '국물 졸아들 때까지 완전히 익히기', 'beef_bulgogi:400 mushroom_enoki:1 onion:1 green_onion:0.2 cabbage:0.2 soy sugar garlic sesame_oil', ['sweet']),
  m('beef_radish_soup', '소고기 뭇국 · 시금치나물', 'beef', 35, '고기·무를 참기름에 볶다가 물 붓고 20분 끓이기', 'beef_soup:200 radish:0.3 spinach:0.5 green_onion:0.2 soy garlic sesame_oil'),
  m('beef_broccoli', '소고기 브로콜리 굴소스볶음 · 계란국', 'beef', 20, '고기 먼저 완전히 익히고 데친 브로콜리 넣기, 계란은 줄줄이 풀어 완전히 익히기', 'beef_bulgogi:300 broccoli:1 paprika:1 egg:2 onion:0.5 oyster_sauce garlic'),
  m('beef_shiitake_bowl', '소고기 표고덮밥 · 시금치된장국', 'beef', 25, '다짐육과 표고를 간장에 바싹 볶아 밥에 올리기', 'beef_minced:200 mushroom_shiitake:1 onion:0.5 spinach:0.5 doenjang soy garlic'),
  m('beef_sprout_rice', '소고기 콩나물밥 · 부추양념장', 'beef', 30, '밥 지을 때 볶은 고기·콩나물 함께 올리기', 'beef_minced:150 bean_sprouts:1 chives:0.3 soy gochugaru sesame_oil'),
  m('beef_hotpot', '소고기 버섯전골', 'beef', 30, '육수에 고기를 넣고 완전히 익을 때까지 끓이기', 'beef_bulgogi:250 mushroom_enoki:1 mushroom_shiitake:0.5 cabbage:0.2 tofu:0.5 green_onion:0.2 soy garlic'),
  // 닭
  m('chicken_braise', '닭볶음탕 · 브로콜리 데침', 'chicken', 45, '닭은 한 번 데쳐 기름 빼고, 뼈 근처까지 충분히 끓이기', 'chicken_cut:600 potato:2 onion:1 green_onion:0.3 broccoli:0.5 gochujang gochugaru soy garlic', ['starch']),
  m('chicken_galbi', '닭갈비(양배추·고구마)', 'chicken', 30, '양념한 닭과 채소를 팬에 볶아 속까지 익히기', 'chicken_thigh:400 cabbage:0.3 sweet_potato:1 onion:0.5 gochujang gochugaru soy sugar garlic', ['starch', 'sweet']),
  m('chicken_kabocha', '닭다리살 구이 · 구운 단호박 · 양배추된장국', 'chicken', 30, '껍질 쪽부터 구워 속까지 익히기(자르면 핑크빛 없어야)', 'chicken_thigh:400 kabocha:0.25 cabbage:0.2 doenjang garlic', ['starch']),
  m('chicken_jjimdak', '찜닭', 'chicken', 45, '닭이 완전히 익은 뒤 당면은 마지막 5분', 'chicken_cut:600 potato:1 glass_noodle:50 onion:1 green_onion:0.2 mushroom_shiitake:0.5 soy sugar garlic', ['starch', 'sweet']),
  m('chicken_perilla', '닭고기 버섯 들깨탕 · 부추무침', 'chicken', 35, '닭이 익은 뒤 들깨가루 풀어 한소끔 더', 'chicken_thigh:300 mushroom_oyster:1 chives:0.5 perilla_powder garlic'),
  m('chicken_curry', '닭고기 채소카레 · 브로콜리', 'chicken', 35, '닭을 먼저 볶아 익히고 채소 넣어 끓이기', 'chicken_thigh:300 potato:1 onion:1 broccoli:0.5 curry_powder', ['starch']),
  m('chicken_eggplant', '닭다리살 가지볶음 · 콩나물국', 'chicken', 25, '닭을 속까지 익힌 뒤 가지 넣어 볶기', 'chicken_thigh:300 eggplant:2 bean_sprouts:0.5 soy garlic'),
  // 훈제오리 (반드시 충분히 가열)
  m('duck_cabbage', '훈제오리 양배추볶음 · 미역국', 'duck', 20, '훈제오리는 팬에 김이 날 때까지 충분히 볶기', 'smoked_duck:0.75 cabbage:0.3 onion:0.5 chives:0.3 seaweed:10 soy', ['duck']),
  m('duck_chives', '훈제오리 부추볶음 · 팽이버섯 된장국', 'duck', 20, '훈제오리를 먼저 바싹 볶아 기름 빼고 부추는 마지막에', 'smoked_duck:0.75 chives:1 onion:0.5 mushroom_enoki:1 doenjang', ['duck']),
  m('duck_kabocha', '훈제오리 단호박구이 · 시금치나물', 'duck', 30, '오븐/에어프라이어 180℃ 15분, 오리는 뜨겁게 구워 먹기', 'smoked_duck:0.75 kabocha:0.3 spinach:0.5 sesame_oil', ['duck', 'starch']),
  // 두부
  m('tofu_braise', '두부조림 · 애호박볶음 · 미역국', 'tofu', 30, '두부를 노릇하게 부친 뒤 양념장 끼얹어 졸이기', 'tofu:1 zucchini:1 seaweed:10 green_onion:0.2 soy gochugaru garlic'),
  m('tofu_sundubu', '순두부찌개 · 브로콜리 데침', 'tofu', 25, '계란은 넣고 완전히 익을 때까지 끓이기', 'soft_tofu:1 egg:1 zucchini:0.5 onion:0.5 broccoli:0.5 gochugaru garlic'),
  m('tofu_hotpot', '두부 버섯전골', 'tofu', 30, '버섯·양배추로 육수 맛 내고 두부는 마지막에', 'tofu:1 mushroom_enoki:1 mushroom_shiitake:0.5 cabbage:0.2 green_onion:0.2 soy garlic'),
  m('tofu_lotus', '두부부침 · 양배추된장국 · 연근조림', 'tofu', 35, '연근은 식초물에 데친 뒤 간장에 졸이기', 'tofu:1 cabbage:0.25 lotus_root:1 doenjang soy sugar', ['sweet']),
  m('tofu_kimchi', '두부김치 · 콩나물국 · 시금치나물', 'tofu', 25, '김치는 충분히 볶고 두부는 데워서', 'tofu:1 kimchi bean_sprouts:0.5 spinach:0.5 sesame_oil'),
  m('tofu_ssam', '두부 강된장 · 양배추쌈', 'tofu', 30, '된장에 으깬 두부·애호박·버섯 넣어 자작하게 끓이기', 'tofu:0.5 cabbage:0.4 zucchini:0.5 mushroom_oyster:0.5 doenjang garlic'),
  // 계란 (완전히 익혀서)
  m('egg_roll_stew', '계란말이 · 애호박 된장찌개', 'egg', 30, '계란말이는 약불에서 속까지 익히기', 'egg:4 zucchini:1 tofu:0.5 onion:0.5 green_onion:0.2 mushroom_enoki:0.5 doenjang'),
  m('egg_steam', '계란찜 · 시금치된장국 · 우엉조림', 'egg', 30, '계란찜은 가운데까지 단단해질 때까지', 'egg:4 spinach:0.5 burdock:1 doenjang soy sugar', ['sweet']),
  m('egg_cabbage_bowl', '양배추 계란덮밥 · 미역국', 'egg', 20, '양배추를 볶다가 계란 넣어 완전히 익게 스크램블', 'egg:4 cabbage:0.3 onion:0.5 seaweed:10 soy'),
  m('egg_chives', '부추 계란볶음 · 느타리 된장찌개', 'egg', 25, '계란을 완전히 익힌 뒤 부추 넣고 바로 불 끄기', 'egg:4 chives:0.5 mushroom_oyster:1 zucchini:0.5 doenjang'),
  m('egg_broccoli', '브로콜리 계란볶음 · 감잣국', 'egg', 25, '계란은 완전히 익히기', 'egg:4 broccoli:1 potato:1 onion:0.5 soy', ['starch']),
  // 생선 (익힌 일반어류)
  m('fish_mackerel_radish', '고등어 무조림 · 시금치나물', 'fish', 35, '무를 먼저 익힌 뒤 고등어 넣고 속까지 졸이기', 'mackerel:1 radish:0.3 spinach:0.5 gochugaru soy garlic', ['fish']),
  m('fish_salmon', '연어 스테이크 · 브로콜리 · 구운 단호박', 'fish', 25, '연어는 가운데까지 불투명해질 때까지 완전히 익히기(날것 금지)', 'salmon:300 broccoli:0.5 kabocha:0.25', ['fish', 'starch']),
  m('fish_pollack', '동태찌개 · 부추무침', 'fish', 35, '무·두부와 함께 생선이 완전히 익도록 끓이기', 'pollack:1 radish:0.3 tofu:0.5 chives:0.3 green_onion:0.2 gochugaru garlic', ['fish']),
  m('fish_mackerel_grill', '고등어구이 · 양배추된장국', 'fish', 25, '팬에 뚜껑 덮어 속까지 익히기', 'mackerel:1 cabbage:0.2 doenjang', ['fish']),
];
