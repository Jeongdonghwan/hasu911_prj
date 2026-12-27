// 본문 조합기 — 키워드 페이지 하나의 뼈대(title·h1 수식어·description·정보 칸)와, 새 글이 아직 없는 쪽의 보조 글을 만든다 (composer-patterns §5-1~§5-7).
//   분류 줄 → h1(키워드+수식어) → 설명 한 문단 → "{키워드} 핵심 요약"(결론 + 정보 칸 4) → 번호 절 6개(새 글은 7~8개) → "{키워드} 자주 묻는 질문"(5개) → 관련 링크
// §5-7: 본문은 쪽마다 새로 쓴 content/pages/<slug>.json 을 싣는다. 사이트에는 새 글이 있는 쪽만 열린다(lib/data.ts) — 아래 조합 글은 점검·초안용 보조 글이다.
// 조합 글 규칙(§5-6): 지역 이름은 설명·핵심 요약·지역 사실 절·질문에만. 문단은 한 벌을 통째로 싣는다. 글자 수·키워드 횟수를 맞추는 문장 없음.
// 사실: 업체는 source/FACTS.md, 지역은 data/places.json(행정안전부 세대·K-apt). 가격·비율·시간·보장·영업 시간·출발지는 쓰지 않는다.
// n = 지역 표기('영주', '영주 풍기읍' — 키워드 앞부분 그대로), w = 페이지 단어('하수구막힘').
import fs from 'fs';
import path from 'path';
import { Page, Place, PLACES, ALL_PAGES, seedOf, rotate } from './data';
import { BRAND, CONTACT, kwTitle } from './site';
import { SVC, WORD_LINE, intentOf, kindOf, Intent, Kind } from './svc';
import { j } from './ko';
import { PARA, WORD_IDX } from './para';

export { SVC, SVC_ORDER } from './svc';

const pick = <T,>(arr: T[], seed: string, salt: string): T => arr[seedOf(`${seed}::${salt}`) % arr.length];
const shuffle = <T,>(arr: T[], s: string, salt: string) => arr.map((x, i) => [seedOf(`${s}::${salt}::${i}`), x] as [number, T]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const num = (n: number) => n.toLocaleString('ko-KR');
// 지역 사실 문장은 적은 순서대로 이어진 k 문장(시작 자리만 해시로)
const win = (pool: string[], s: string, salt: string, k: number) => { if (pool.length <= k) return pool; const i = seedOf(`${s}::${salt}`) % (pool.length - k + 1); return pool.slice(i, i + k); };

// ---- 지역 사실 문장 (행정안전부 세대·K-apt) — 첫 문장에 지역 이름, 이어지는 문장은 그 숫자에서 나온 확인 사항 ----
export function placeLines(P: Place, kind: Kind): string[] {
  const n = P.key;
  const out: string[] = [];
  const a = P.apt, h = P.hh;
  const up = PLACES[P.parent];
  const clog = kind === '막힘' || kind === '세척' || kind === '냄새';
  if (h) {
    out.push(`${n}의 주민등록 세대는 ${num(h.total)}세대입니다(2026년 9월 행정안전부 자료).`);
    out.push(h.one >= 50 ? `그 가운데 1인 세대가 ${h.one}%로 절반을 넘어, 혼자 지내는 집과 여러 세대가 관 하나를 같이 쓰는 건물을 함께 염두에 둡니다.`
      : `1인 세대는 ${h.one}%, 3·4인 세대는 ${h.family}%여서 집마다 물을 쓰는 양과 배수구에 쌓이는 것이 다릅니다.`);
    if (h.units.length > 1 && P.kind === '동') out.push(`세대 자료에서는 ${h.units.join('·')}로 나뉘어 집계되므로 문의 때 마을 이름까지 알려 주시면 됩니다.`);
  }
  if (P.kind === '시') out.push(`행정구역은 ${P.note.replace(/ · /g, ', ')}으로 이루어져 있어, ${P.note.includes('동') ? '읍·면의 주택과 동 지역의 공동주택은 배관이 놓인 모양부터 다르게 봅니다' : '읍내의 공동주택과 면 지역 주택은 배관이 놓인 모양부터 다르게 봅니다'}.`);
  if (a) {
    out.push(`K-apt에 등록된 ${P.kind === '시' ? P.name : `법정 ${P.name}`} 아파트 단지는 ${num(a.count)}곳, ${num(a.hh)}세대입니다.`);
    if (a.before2005 > 0) out.push(clog ? `이 가운데 ${num(a.before2005)}곳은 2005년 이전에 사용승인을 받아, 관 벽에 쌓인 것이 많을 수 있으니 내시경으로 속부터 살핍니다.`
      : `이 가운데 ${num(a.before2005)}곳은 2005년 이전에 사용승인을 받아, 처음 달린 부속이 그대로인지 사진으로 먼저 봅니다.`);
    if (a.since2015 > 0) out.push(clog ? `2015년 이후 단지도 ${num(a.since2015)}곳 있는데, 새 건물은 공사 때 흘러든 모르타르 조각이 걸려 있는 일부터 의심합니다.`
      : `2015년 이후 단지도 ${num(a.since2015)}곳 있는데, 새 건물은 달려 있는 제품의 규격을 확인하는 것이 먼저입니다.`);
    if (a.top.length >= 2) out.push(`세대 수가 큰 단지로는 ${j(`${a.top[0].name}(${a.top[0].year}년)`, '과')} ${a.top[1].name}(${a.top[1].year}년)이 있습니다.`);
    else out.push(`등록된 단지는 ${a.top[0].name}(${a.top[0].year}년) 한 곳입니다.`);
    if (a.maxFloor >= 15) out.push(`최고 ${a.maxFloor}층 건물이 있는 만큼, 공동주택 문의는 층과 호수를 알려 주셔야 세로 공용 관과의 관계를 가늠할 수 있습니다.`);
  }
  if (P.note === '읍·면') out.push(clog ? `${j(P.name, '은')} ${up.off}의 읍·면 지역이어서, 마당에 오수받이가 있는 주택이라면 뚜껑 자리를 함께 알려 주세요.`
    : `${j(P.name, '은')} ${up.off}의 읍·면 지역이어서, 주택이라면 물을 잠그는 밸브가 어디 있는지 함께 알려 주세요.`);
  if (P.kind === '동' && P.note !== '읍·면') out.push(`${j(P.name, '은')} ${up.off}의 동 지역으로, 아파트인지 주택·상가인지에 따라 살필 관이 달라 건물 종류를 먼저 여쭙니다.`);
  if (P.kind === '동' && up.hh) out.push(`${up.off} 전체로는 ${num(up.hh.total)}세대가 주민등록되어 있습니다.`);
  if (P.kind === '동' && !a && up.apt) out.push(`${up.off}에는 K-apt 기준 아파트 단지 ${num(up.apt.count)}곳이 있고 사용승인 연도는 ${up.apt.oldest}년부터 ${up.apt.newest}년까지 걸쳐 있습니다.`);
  return out;
}

// ---- 작업 순서 문단 — 단어 성격에 따라, 한 벌이 한 문단 ----
const PROC: Record<Kind, string[]> = {
  막힘: [
    '작업은 전화로 증상을 듣는 데서 시작합니다. 도착하면 물을 조금 흘려 빠지는 정도를 보고, 막힌 자리가 가까운지 먼 곳인지 가늠합니다. 가까운 막힘은 관통기 케이블을 넣어 걸린 것을 부수거나 감아 냅니다. 자리를 알기 어려우면 배관 내시경으로 관 속을 본 뒤 방법을 고르고, 끝나면 물을 넉넉히 흘려 다시 확인합니다.',
    '장비는 걸린 것이 무엇이냐에 따라 달라집니다. 휴지와 찌꺼기처럼 부서지는 것은 케이블 끝의 날로 풀고, 물건처럼 부서지지 않는 것은 걸어서 당겨 냅니다. 관 벽에 붙은 층이 두꺼우면 길을 낸 다음 고압세척으로 씻습니다. 집 안에서 닿지 않는 깊이는 건물 밖 오수받이나 맨홀을 열고 그쪽에서 작업합니다.',
  ],
  세척: [
    '세척 작업은 관이 지나는 길을 파악하는 일부터 합니다. 맨홀과 오수받이, 실내 배수구의 자리를 보고 호스를 어디로 넣을지 정합니다. 필요하면 내시경을 먼저 넣어 쌓인 곳과 양을 확인합니다. 세척이 끝나면 물을 흘려 보고, 받이 바닥에 모인 찌꺼기를 걷어 낸 뒤 마무리합니다.',
    '세척 장비는 차량 짐칸에 실려 있고, 릴에 감긴 호스를 풀어 관까지 끌고 갑니다. 노즐이 관 속으로 들어가면서 벽을 훑고, 떨어진 것은 물과 함께 아래쪽으로 내려갑니다. 한 번 지나간 구간은 호스를 당겨 나오면서 다시 씻습니다. 작업 전과 뒤의 관 상태는 그 자리에서 말씀드립니다.',
  ],
  설치: [
    '교체나 설치는 지금 달린 것의 사진을 받아 보는 데서 시작합니다. 현장에서는 물을 잠그고 기존 부속을 떼어 낸 뒤 드러난 관 입구와 이음 자리를 살핍니다. 새 부속은 규격이 맞는지 대 보고 고정합니다. 마지막에는 물을 틀어 이음마다 새는 곳이 없는지, 물이 제대로 빠지는지 봅니다.',
    '부속은 기존 것과 같은 규격으로 맞추는 것이 기본입니다. 직접 사 두신 제품이 있으면 현장에서 맞는지 확인한 뒤 답니다. 떼어 낸 자리에 찌꺼기가 끼었거나 관이 상한 곳이 보이면 먼저 손보고 진행합니다. 작업을 마치면 물을 여러 번 내려 보고 둘레가 젖지 않는지 살핍니다.',
  ],
  냄새: [
    '냄새 작업은 출처를 가리는 일이 절반입니다. 냄새가 센 방의 배수구 덮개를 열어 트랩이 있는지, 물이 고여 있는지부터 봅니다. 호스가 관에 꽂힌 틈과 변기 바닥 둘레처럼 공기가 샐 만한 자리도 차례로 확인합니다. 관 속 찌꺼기가 원인이면 걷어 내거나 씻어 내고, 물막이가 없는 배수구에는 맞는 부속을 답니다.',
    '출처가 한 곳이 아닌 집도 많아 배수구를 하나씩 따로 확인합니다. 한 곳을 막은 뒤 냄새가 줄어드는지 보고 다음 자리로 넘어갑니다. 관 속에 썩는 것이 쌓여 있으면 내시경으로 양을 보고 치우는 방법을 정합니다. 작업 뒤에는 며칠 동안 냄새가 다시 나는지 지켜봐 주시도록 말씀드립니다.',
  ],
};

// 교체·설치 단어(변기교체·세면대교체·싱크대배관교체·배관교체 등)는 분류의 막힘 문단 대신 이 문단을 싣는다
const INSTALL = {
  subs: ['바꾸기 전에 확인할 치수와 배관', '떼어 내고 새로 다는 순서', '달고 나서 새는 곳 확인하기', '기존 부속 사진부터 보는 까닭'],
  check: [
    '교체나 설치를 문의하실 때는 지금 달린 제품을 여러 방향에서 찍은 사진이 가장 도움이 됩니다. 제품 전체 모습, 벽이나 바닥에 고정된 자리, 급수 밸브와 배수관이 이어진 부분을 담아 주세요. 새 제품을 이미 사 두셨다면 상자에 적힌 규격도 알려 주시면 맞는지 미리 볼 수 있습니다. 물이 새던 자리가 있었다면 어디가 젖었는지도 함께 말씀해 주세요.',
    '바꾸기로 한 날에는 작업 자리 둘레를 비워 두시면 좋습니다. 급수 밸브가 어디 있는지, 잘 잠기는지 미리 돌려 보세요. 오래된 밸브는 잠기지 않거나 손잡이가 헛도는 일이 있어 미리 알면 대비할 수 있습니다. 공동주택은 물을 잠가야 하는 작업이 있을 수 있어 관리사무소에 물어 둡니다.',
  ],
  pair: [
    '기존 제품을 떼어 낸 자리에서는 드러난 배수관 입구를 같이 살핍니다. 입구 둘레에 찌꺼기가 끼었거나 관이 깨진 곳이 보이면 새 제품을 달기 전에 손봅니다. 급수 호스와 밸브처럼 함께 닳는 부속은 이때 바꾸는 편이 뒤탈이 적습니다.',
    '새 제품을 단 뒤에는 물을 틀어 이음마다 마른 휴지를 대 봅니다. 바로 새지 않더라도 조금씩 맺히는 물이 나중에 바닥과 장을 상하게 합니다. 배수가 시원한지도 물을 넉넉히 내려 확인합니다.',
  ],
};

// ---- 여섯째 절: 단어 의도별 문단 — 한 벌이 한 문단. 지역 이름·키워드를 넣지 않는다(키워드는 h2 에 있다) ----
const INTENT_H: Record<Intent, string[]> = {
  pick: ['맡기기 전에 물어볼 것', '방문 작업이 진행되는 순서', '전화로 알려 주실 것'],
  work: ['작업하는 날의 순서', '작업 뒤에 살펴보는 곳', '마무리 때 보는 것'],
  base: [`${j(BRAND, '이')} 작업하는 방식`, '확인하고 나서 손대는 순서', '끝난 뒤에 보는 것'],
};
const INTENT_P: Record<Intent, string[]> = {
  pick: [
    `맡길 곳을 정할 때는 세 가지를 물어보시면 됩니다. 막힌 자리를 무엇으로 확인하는지, 어떤 장비를 가지고 오는지, 끝난 뒤 물을 흘려 보는지입니다. ${j(BRAND, '은')} 관통기와 배관 내시경, 고압세척 장비를 차량에 싣고 다닙니다. 내시경을 쓴 현장에서는 화면에 보인 관 상태를 그 자리에서 설명드립니다.`,
    '전화했을 때 증상을 자세히 되묻는 곳인지 들어 보세요. 느린 배수구가 몇 군데인지, 언제부터인지, 약품을 썼는지를 묻는다면 원인을 가려 작업하겠다는 뜻입니다. 금액은 현장을 본 뒤에 정해지는 것이 정상이며, 무엇에 따라 달라지는지 미리 설명해 주는지가 기준이 됩니다.',
  ],
  work: [
    '작업하는 날에는 장비를 넣기 전에 물이 빠지는 정도와 배수구 속 모양을 먼저 봅니다. 막힌 자리가 뚜렷하면 바로 작업하고, 가늠이 안 되면 내시경을 넣습니다. 끝난 뒤에는 물을 넉넉히 흘려 수위가 오르지 않는지 지켜봅니다. 관이 처졌거나 상해서 다시 생길 수 있는 문제는 본 그대로 말씀드립니다.',
    '마무리 단계에서는 손댄 배수구뿐 아니라 이어진 다른 배수구에도 물을 틀어 봅니다. 풀어 둔 덮개와 부속은 빠진 것 없이 제자리에 끼웁니다. 작업하며 나온 찌꺼기는 모아서 치우고, 무엇이 걸려 있었는지 보여 드립니다.',
  ],
  base: [
    `${j(BRAND, '은')} 막힌 자리와 원인을 확인한 다음에 방법을 고릅니다. 걸린 덩어리는 관통기로, 보이지 않는 자리는 배관 내시경으로, 벽에 붙은 층은 고압세척으로 다룹니다. 금액은 작업 범위가 정해진 뒤에 말씀드립니다. 관 구조 때문에 다시 막힐 수 있는 곳은 숨기지 않고 알려 드립니다.`,
    '현장에는 필요한 장비를 한 차량에 싣고 갑니다. 문의 때 증상을 자세히 들어 두면 맞는 굵기의 케이블과 노즐을 미리 챙길 수 있습니다. 작업을 마친 뒤에는 물을 흘려 확인하고, 살펴본 관 상태를 설명드립니다.',
  ],
};

// ---- 공통 질문 — 답에는 지역 이름을 넣지 않는다. tag 가 있으면 그 주제에 맞는 페이지 사실 한 문장이 붙는다 ----
type Tag = 'visit' | 'build';
const COMMON_FAQ: { q: (n: string, w: string) => string; a: string; tag?: Tag }[] = [
  { q: (n, w) => `${n} ${w} 문의는 어디로 하면 되나요?`, a: `문의는 전화 ${CONTACT.phone} 한 곳으로 받습니다. 어느 배수구가 어떤 상태인지 알려 주시면 방문 시간을 통화로 정합니다. 사진은 통화한 번호로 문자를 보내 주시면 됩니다.`, tag: 'visit' },
  { q: (n, w) => `${n} ${w} 금액은 어떻게 정해지나요?`, a: '금액은 현장에서 막힌 자리와 필요한 작업을 본 다음 말씀드립니다. 막힌 깊이와 걸린 것, 필요한 장비에 따라 작업이 달라져 사이트에는 금액을 적지 않았습니다. 통화에서는 어떤 작업이 필요할지부터 말씀드립니다.' },
  { q: (n, w) => `${w} 작업에는 어떤 장비를 쓰나요?`, a: '장비는 관통기와 배관 내시경, 고압세척 장비 가운데 현장에 맞는 것을 씁니다. 걸린 덩어리는 관통기 케이블로 풀고, 자리를 알기 어려우면 내시경으로 봅니다. 벽에 붙은 것이 많을 때 고압세척을 더합니다.' },
  { q: (n, w) => `${n} 아파트와 주택은 ${w} 작업이 다른가요?`, a: '아파트와 주택은 살피는 관이 다릅니다. 아파트는 세대 안 관과 세로 공용 관을 구분해야 하고, 주택은 마당의 오수받이와 바깥 관까지 봅니다. 건물 종류를 알려 주시면 그에 맞춰 준비합니다.', tag: 'build' },
  { q: (n, w) => `${w} 문의할 때 사진을 보내도 되나요?`, a: '사진을 보내 주시면 준비가 정확해집니다. 배수구 덮개를 연 모습이나 물이 고인 모습을 통화한 번호로 문자로 보내 주세요. 상황을 먼저 보고 맞는 장비를 챙깁니다.' },
  { q: (n, w) => `${n} 상가와 식당도 ${w} 문의를 받나요?`, a: '식당 주방과 상가 화장실도 방문해 작업합니다. 기름을 많이 쓰는 주방은 바닥 배수로에서 건물 밖 관까지 이어서 봐야 하는 일이 많습니다. 손님이 없는 시간대를 알려 주시면 그에 맞춰 방문 시간을 정합니다.', tag: 'visit' },
  { q: (n, w) => `${w} 작업이 끝나면 무엇을 확인하나요?`, a: '작업이 끝나면 물을 넉넉히 흘려 빠지는 속도를 확인합니다. 손댄 곳과 이어진 다른 배수구에서도 물이 올라오지 않는지 함께 봅니다. 살펴본 관 상태는 그 자리에서 설명드립니다.' },
];
// 답에 붙이는 페이지 사실 — 방문·문의 이야기에는 읍면·단지, 배관 상태 이야기에는 사용승인 연도. 주제가 맞는 답에만, 한 페이지에 주제당 한 번
const pageFact = (tag: Tag, P: Place, n: string): string => tag === 'visit'
  ? (P.note === '읍·면' ? `${n} 주택이라면 번지나 도로명과 함께 마당 오수받이 자리를 말씀해 주시면 준비가 빨라집니다.`
    : P.apt ? `${n}에는 K-apt 기준 아파트 단지가 ${num(P.apt.count)}곳 있으니 단지 이름과 동·호수를 말씀해 주시면 준비가 빨라집니다.`
    : `${n} 방문 시간은 주소와 건물 종류를 들은 뒤 통화로 정합니다.`)
  : (P.apt && P.apt.oldest !== P.apt.newest ? `${n} 단지의 사용승인 연도는 ${P.apt.oldest}년부터 ${P.apt.newest}년까지 걸쳐 있어, 건물을 지은 때를 알려 주시면 관을 쓴 기간을 감안합니다.`
    : `${n} 건물을 지은 때를 알려 주시면 관 상태를 짐작하는 데 도움이 됩니다.`);

export interface Written { h1sub: string; desc?: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
export const writtenPath = (slug: string) => path.join(process.cwd(), 'content', 'pages', `${slug}.json`);

// composeOnly = true 면 새 글이 있어도 조합 글을 돌려준다(scripts/x_check.ts 가 5,499쪽 조합 글을 점검할 때)
export function ray(p: Page, composeOnly = false) {
  const P = PLACES[p.place];
  const svc = SVC[p.service];
  const s = p.slug;
  const n = P.key;
  const w = p.word;
  const g = intentOf(w);
  const kind = kindOf(w, p.service);
  const swap = kind === '설치' && svc.kind !== '설치';   // 막힘 분류 안의 교체·설치 단어
  const pl = placeLines(P, kind);
  // h1 수식어(조합 글용) — 분류·의도 문구 가운데 해시로. '키워드 수식어' 40자 안에서
  const subs = swap ? INSTALL.subs : g === 'pick' ? SVC['업체'].subs : svc.subs;
  const fits = subs.filter((x) => p.kw.length + 1 + x.length <= 40);
  const h1sub = fits.length ? pick(fits, s, 'h1sub') : '';
  const title = kwTitle(p.kw, h1sub);

  const lead = `${WORD_LINE[w](n)} ${pick([
    `${j(BRAND, '은')} 관통기와 배관 내시경, 고압세척 장비를 차량에 싣고 ${n} 현장에서 확인부터 마무리까지 합니다.`,
    `${n} 문의는 전화로 받고, 증상을 들은 뒤 현장에 맞는 장비를 챙겨 방문합니다.`,
    `${j(BRAND, '은')} ${n} 현장의 막힌 자리를 확인한 다음 방법을 고르고, 끝나면 물을 흘려 다시 봅니다.`], s, 'lead')}`;

  const summary = [
    g === 'pick' ? `${j(p.kw, '을')} 찾을 때는 막힌 자리를 무엇으로 확인하는지, 어떤 장비를 쓰는지, 끝난 뒤 물을 흘려 보는지를 물어보면 됩니다.`
      : `${p.kw} 문의에서 다루는 일은 ${svc.one}입니다.`,
    P.hh ? `${n}에는 ${num(P.hh.total)}세대가 주민등록되어 있고, 건물 종류에 따라 살필 관이 달라 주소를 먼저 여쭙니다.` : `${n} 문의는 건물 종류와 주소를 먼저 여쭙니다.`,
    pick([`${j(BRAND, '은')} 전화로 증상을 듣고 ${n} 현장을 방문해 확인한 뒤 작업합니다.`,
      `문의는 전화 한 곳으로 받으며, ${n} 현장을 본 다음 작업 방법과 금액을 안내합니다.`], s, 'sum'),
  ].join(' ');

  const facts: [string, string][] = [
    ['작업', svc.one],
    ['지역', P.admin],
    P.hh ? ['세대', `주민등록 ${num(P.hh.total)}세대 (행정안전부 2026.09)`] : ['구분', P.note || '동 지역'],
    ['문의', `전화 ${CONTACT.phone} → 증상 확인 → 방문 작업`],
  ];

  const para = PARA[p.service];
  const what = w in WORD_IDX ? para.what[WORD_IDX[w]] : pick(para.what.slice(0, 2), s, 'p1');
  const S = [
    { sub: pick(['증상과 원인', '어떤 상황이고 왜 생기나', '무슨 문제인가'], s, 's1'), p: what },
    { sub: pick(['세대와 건물 사정', '이 지역에서 먼저 여쭙는 것', '지역 자료로 본 확인 사항'], s, 's2'), p: [pl[0], ...win(pl.slice(1), s, 's2', 2 + (seedOf(`${s}::k`) % 2))].join(' ') },
    { sub: pick(['문의 전에 살펴볼 것', '전화하기 전에 볼 곳', '직접 해 볼 때 조심할 것'], s, 's3'), p: pick(swap ? INSTALL.check : para.check, s, 'p3') },
    { sub: pick(['확인부터 마무리까지', '현장에서 하는 일', '장비를 고르는 기준'], s, 's4'), p: pick(PROC[kind], s, 'p4') },
    { sub: pick(['같이 살피는 곳', '이어진 관과 다른 배수구', '함께 보면 좋은 자리'], s, 's5'), p: pick(swap ? INSTALL.pair : para.pair, s, 'p5') },
    { sub: pick(INTENT_H[g], s, 's6'), p: pick(INTENT_P[g], s, 'p6') },
  ];
  const KW_AT = new Set([0, 5]); // 절 6개 중 2개 h2 에만 키워드 전체
  const sections = S.map((x, i) => ({ h: KW_AT.has(i) ? `${p.kw}${i % 2 ? ' — ' : ': '}${x.sub}` : x.sub, p: x.p }));

  // 질문 5개: 분류 질문 3 + 공통 질문 2. 답 뒤에 주제가 맞는 페이지 사실을 붙인다(주제당 한 번)
  const seen = new Set<Tag>();
  const withFact = (a: string, tag?: Tag) => { if (!tag || seen.has(tag)) return a; seen.add(tag); return `${a} ${pageFact(tag, P, n)}`; };
  const sf = shuffle(para.qa, s, 'fq').slice(0, 3).map((f) => ({ q: f.q(n), a: withFact(f.a, f.tag) }));
  const cf = shuffle(COMMON_FAQ.filter((f, i) => !(p.service === '업체' && i === 2)), s, 'cq').slice(0, 2).map((f) => ({ q: f.q(n, w), a: withFact(f.a, f.tag) }));
  const faq = [...sf, ...cf];

  const base = { title, cat: `${p.city}${p.dong ? ` · ${p.dong}` : ''} · ${svc.name}`, h1sub, lead, summary, facts, sections, faq, svc, description: desc80(p, P), written: false, fresh: false };
  // §5-7: 쪽마다 새로 쓴 글이 있으면 조합 글 대신 싣는다. 형식(title·description·정보 칸)은 그대로
  const wf = writtenPath(p.slug);
  if (composeOnly || !fs.existsSync(wf)) return base;
  const wr = JSON.parse(fs.readFileSync(wf, 'utf8')) as Written;
  // 새 형식(2026-12-27 사용자 결정): 글에 desc 가 있으면 title = `키워드, 질문? 답`(h1sub 가 `질문? 답`), description = 그 글이 직접 쓴 desc
  if (wr.desc) return { ...base, ...wr, title: `${p.kw}, ${wr.h1sub}`, description: wr.desc, written: true, fresh: true };
  return { ...base, ...wr, title: kwTitle(p.kw, wr.h1sub), written: true, fresh: false };
}

// description 45~80자(§5-3): 키워드 → 같은 곳의 관련 단어 1~2개(같은 분류, 키워드 목록에 있는 것) → 페이지 사실 하나 → 문의 전화.
const byPlace = new Map<string, Page[]>();
for (const x of ALL_PAGES) (byPlace.get(x.place) || byPlace.set(x.place, []).get(x.place)!).push(x);
function desc80(p: Page, P: Place): string {
  const rels: string[] = [];
  for (const x of rotate((byPlace.get(p.place) || []).filter((y) => y.service === p.service && y.slug !== p.slug && !/교체|변기설치|정화조/.test(y.word)), p.slug, 'desc')) {   // 하는지 확인 안 된 작업 낱말은 다른 쪽의 설명에 넣지 않는다
    if ([p.word, ...rels].some((y) => y.includes(x.word) || x.word.includes(y))) continue;
    rels.push(x.word);
  }
  const fact = P.hh ? `${P.admin.split(' ').pop()} ${num(P.hh.total)}세대 지역 방문.` : '';
  const tail = `문의 ${CONTACT.phone}`;
  for (let k = Math.min(2, rels.length); k >= 0; k--) {
    const head = k ? `${p.kw} — ${rels.slice(0, k).join('·')}도 함께 확인.` : `${p.kw} — 막힌 자리 확인 뒤 작업.`;
    for (const f of [fact, '']) { const d = `${head} ${f} ${tail}`.replace(/ {2,}/g, ' '); if (d.length <= 80 && d.length >= 45) return d; }
  }
  return `${p.kw} — 막힌 자리 확인 뒤 작업. ${tail}`;
}
