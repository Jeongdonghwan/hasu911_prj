// 허브·목록 페이지의 title·description — seo-meta 규칙: `지역들 검색어들 | 상호` title 36~40자, description 72~80자.
// 검색어는 키워드 엑셀에 있는 단어만(월 검색수 큰 순), 지역은 그 허브의 지역. 꾸밈말("안내·정리·가이드")은 넣지 않는다.
import { ALL_PAGES, PLACES, Place } from './data';
import { AREAS, BRAND, CONTACT } from './site';

const rank = (ps: typeof ALL_PAGES) => {
  const m = new Map<string, number>();
  for (const p of ps) m.set(p.word, (m.get(p.word) || 0) + (p.vol || 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
};
// 포함 관계인 단어(하수구막힘 ⊂ 싱크대하수구막힘)는 한쪽만
const distinct = (ws: string[]) => ws.reduce<string[]>((o, w) => (o.some((x) => x.includes(w) || w.includes(x)) ? o : [...o, w]), []);
export const WORDS_ALL = distinct(rank(ALL_PAGES));
export const wordsOfPlace = (key: string) => distinct([...rank(ALL_PAGES.filter((p) => p.place === key)), ...WORDS_ALL]);
export const wordsOfSvc = (k: string) => distinct([...rank(ALL_PAGES.filter((p) => p.service === k)), ...WORDS_ALL]);

// 앞에서부터 들어가는 단어를 넣되(hi 이하), lo 에 못 미치면 남은 단어 가운데 맞는 것을 더 넣는다
function fill(head: string, words: string[], tail: string, lo: number, hi: number, min: number): string {
  let best = '';
  for (let skip = 0; skip < 6; skip++) {
    const ws: string[] = [];
    const len = () => `${head} ${ws.join('·')}${tail}`.length;
    words.forEach((w, i) => { if (i >= min && i < min + skip) return; ws.push(w); if (len() > hi) ws.pop(); });
    const s = `${head} ${ws.join('·')}${tail}`;
    if (ws.length >= min && s.length > best.length) best = s;
    if (best.length >= lo) break;
  }
  return best;
}
export const hubTitle = (regions: string, words: string[]) => fill(regions, words, ` | ${BRAND}`, 36, 40, 2);
export const hubDesc = (regions: string, words: string[], fact = '') => {
  const tail = `. ${fact ? `${fact} ` : ''}문의 ${CONTACT.phone} ${BRAND}`;
  const a = fill(regions, words, tail, 72, 80, 3);
  return a.length >= 72 || !fact ? a : fill(regions, words, `. 문의 ${CONTACT.phone} ${BRAND}`, 72, 80, 3);
};
// 메타 키워드: 상호 맨 앞, 쉼표+띄어쓰기, 전체 76자 이하(site-launch 체크리스트) — 넘치면 검색어를 뒤에서부터 뺀다
export const kwJoin = (words: string[], regions: string[]) => { const w = [...words]; let s = ''; do { s = [BRAND, ...w, ...regions].join(', '); w.pop(); } while (s.length > 76 && w.length); return s; };
const num = (n: number) => n.toLocaleString('ko-KR');
// 시·군·동 페이지는 동 페이지 소제목(h2)과 같은 검색어를 쓴다(TEST-RISENERGY.md — 동마다 한 페이지)
const DONG_WORDS = ['하수구막힘', '싱크대막힘', '변기막힘', '배관청소', '하수구역류'];
export const placeMeta = (P: Place) => {
  const ws = DONG_WORDS;
  const region = P.kind === '시' ? P.off : `${P.city} ${P.name}`;
  return { title: hubTitle(region, ws), description: hubDesc(P.kind === '시' ? P.admin : `${PLACES[P.city].off} ${P.name}`, ws, P.hh ? `주민등록 ${num(P.hh.total)}세대 지역 방문.` : ''),
    keywords: kwJoin(ws.slice(0, 9), [P.city, ...(P.kind === '동' ? [P.name] : []), P.admin.split(' ')[0]]) };
};
export const svcMeta = (k: string) => {
  const ws = wordsOfSvc(k);
  return { title: hubTitle(AREAS.slice(0, 3).join('·'), ws), description: hubDesc(AREAS.slice(0, 6).join('·'), ws), keywords: kwJoin(ws.slice(0, 6), AREAS.slice(0, 7)) };
};

// A·B 시험 동 글 — title 에는 그 묶음의 대표 키워드 3개, 시 이름을 꼭 넣는다(원주 중앙동·제천 중앙동처럼 같은 이름의 동이 있다)
export const BUNDLE: Record<number, string[]> = {
  1: ['하수구막힘', '배수구막힘', '고압세척', '하수구역류', '세탁실역류'],
  2: ['싱크대막힘', '변기막힘', '하수구악취', '욕실바닥막힘', '트랩설치'],
};
export const abMeta = (P: Place, bundle: number) => {
  const ws = BUNDLE[bundle];
  return { title: `${P.city} ${P.name} ${ws.slice(0, 3).join('·')} | ${BRAND}`,
    description: hubDesc(`${PLACES[P.city].off} ${P.name}`, ws, bundle === 1 ? '내시경으로 막힌 곳을 보고 뚫습니다.' : '막힌 기구 아래부터 확인해 뚫습니다.'),
    keywords: kwJoin(ws, [P.city, P.name, P.admin.split(' ')[0]]) };
};
// 시 페이지 — A(/app/klass/<시 번호>)와 B(/area/<시>/)가 서로 다른 묶음의 대표 키워드를 쓴다. 번호표에 없는 시(B 만 있음)는 placeMeta
export const cityMeta = (P: Place, bundle: number) => {
  if (!bundle) return placeMeta(P);
  const ws = BUNDLE[bundle];
  return { title: hubTitle(P.off, ws), description: hubDesc(P.admin, ws, P.hh ? `주민등록 ${num(P.hh.total)}세대 지역 방문.` : ''), keywords: kwJoin(ws, [P.city, P.admin.split(' ')[0]]) };
};
// 목록 — 동네 찾기(A, 예전 주소)는 묶음 1 쪽 검색어, 지역별 하수구(B, /area/)는 묶음 2 쪽 검색어
const R4 = '원주·안동·제천·상주', R5 = `${R4}·영주`;
export const listMeta = (side: 'A' | 'B') => (side === 'A'
  ? { title: `${R4} 하수구업체·하수구뚫는곳·배관청소 | ${BRAND}`, description: `${R5} 하수구업체·하수구뚫는곳·배관청소·고압세척. 읍·면·동별로 찾기. 문의 ${CONTACT.phone} ${BRAND}`,
    keywords: kwJoin(['하수구업체', '하수구뚫는곳', '배관청소', '고압세척'], AREAS) }
  : { title: hubTitle(R4, BUNDLE[2]), description: hubDesc(`${R5}·문경`, BUNDLE[2]), keywords: kwJoin(BUNDLE[2], AREAS) });
