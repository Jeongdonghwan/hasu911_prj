import fs from 'fs';
import path from 'path';
// 데이터 로더 — data/site-pages.json(키워드 5,499쪽), places.json(시·군 9 + 읍·면·동 153), cases.json(현장 사진 21장). 빌드 전용.
import pagesData from '../data/site-pages.json';
import placesData from '../data/places.json';
import casesData from '../data/cases.json';
import openData from '../data/open.json';
import nearData from '../data/near.json';
import abData from '../data/ab.json';
import kwOpenData from '../data/kw_open.json';
import { OLD, OPEN_WAVE } from './site';

export interface Page {
  n: number; no: number; kw: string; slug: string; place: string; city: string; dong: string;
  word: string; service: string; unit: '시' | '동'; prio: number; vol: number | null; wave: number;
}
export interface Apt { count: number; hh: number; oldest: number; newest: number; since2015: number; before2005: number; maxFloor: number;
  top: { name: string; year: number; hh: number; floor: number; dong: string }[] }
export interface HH { total: number; one: number; family: number; units: string[] }
export interface Place { key: string; name: string; city: string; kind: '시' | '동'; parent: string; admin: string; off: string; note: string; apt: Apt | null; hh: HH | null }
export interface Case { id: string; src: number; where: string; space: string; scene: string; tags: string[]; w: number; h: number }

export const ALL_PAGES = pagesData.pages as Page[];
// 새로 쓴 글(content/pages/<slug>.json)이 있는 쪽만 연다 — 조합기 글로는 열지 않는다(composer-patterns §5-7). 묶음(wave)은 여는 순서
const hasWritten = (slug: string) => fs.existsSync(path.join(process.cwd(), 'content', 'pages', `${slug}.json`));
// 공개 여부 값(data/open.json) — 페이지마다 true/false. true 인 것만 빌드·링크·사이트맵에 들어간다(TEST-RISENERGY.md). 경로는 한글 그대로
const OPEN = openData as Record<string, boolean>;
export const pub = (p: string) => OPEN[p] === true;
// 2026-12-24 바뀜(사용자 지시 "키워드 개수만큼, 하루 100개"): 묶음(wave) 대신 공개일이 적힌 쪽(data/kw_open.json — scripts/kw_publish.py 가 하루 100개씩 적는다)만 연다
const KW_OPEN = kwOpenData as Record<string, string>;
export const kwOpenedOn = (slug: string) => KW_OPEN[slug];
export const OPEN_PAGES = pub('/kw/') ? ALL_PAGES.filter((p) => KW_OPEN[p.slug] && hasWritten(p.slug)) : [];
const openSet = new Set(OPEN_PAGES.map((p) => p.slug));
export const isOpen = (slug: string) => openSet.has(slug);

export const PLACES = placesData.places as unknown as Record<string, Place>;
export const CITY_ORDER = placesData.cityOrder as string[];
export const CITY_FULL = (city: string) => PLACES[city]?.admin || city;
export const CASES = casesData.cases as Case[];
export const dongsOf = (city: string) => Object.values(PLACES).filter((p) => p.kind === '동' && p.city === city);
// 동 페이지 — 동마다 한 페이지. 새로 쓴 글(content/dong/<시군>-<읍면동>.json)이 있고 공개 값이 true 인 곳만 연다
export interface DongDoc { h1sub?: string; summary?: string; lead: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
const dongFile = (P: Place) => path.join(process.cwd(), 'content', 'dong', `${P.city}-${P.name}.json`);
export const dongDoc = (P: Place): DongDoc | null => (fs.existsSync(dongFile(P)) ? JSON.parse(fs.readFileSync(dongFile(P), 'utf-8')) : null);
// A·B 시험(TEST-RISENERGY.md): 같은 동에 글 두 편. A=/app/klass/<번호>(끝 / 없음), B=/area/<시군>/<동>/.
// data/ab.json 의 a = A 쪽 키워드 묶음(1|2), B 는 반대 묶음. 글은 content/ab/<시군>-<동>-<묶음>.json
export type Side = 'A' | 'B';
const AB = abData as unknown as { city: Record<string, { no: number; a: number }>; dong: Record<string, { no: number; a: number }> };
export const abOf = (P: Place) => (P.kind === '동' ? AB.dong[P.key] : AB.city[P.key]);
export const bundleOf = (P: Place, side: Side) => { const x = abOf(P); return x ? (side === 'A' ? x.a : 3 - x.a) : 0; };
export const klassPath = (no: number) => `/app/klass/${no}`;
export const abDoc = (P: Place, side: Side): DongDoc | null => {
  const f = path.join(process.cwd(), 'content', 'ab', `${P.city}-${P.name}-${bundleOf(P, side)}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf-8')) : null;
};
// A 쪽 동 글이 열렸는가 — 공개 값이 true 이고 글이 있을 때
export const klassOpen = (P: Place) => !!abOf(P) && pub(klassPath(abOf(P).no)) && !!abDoc(P, 'A');
export const OPEN_KLASS = Object.keys(AB.dong).map((k) => (placesData.places as any)[k] as Place).filter(klassOpen);
export const klassPlace = (no: string) => OPEN_KLASS.find((P) => String(abOf(P).no) === no);
export const dongOpen = (P: Place) => pub(`/area/${P.city}/${P.name}/`) && pub(`/area/${P.city}/`) && (fs.existsSync(dongFile(P)) || !!abDoc(P, 'B'));
export const sideOpen = (P: Place, side: Side) => (side === 'A' ? klassOpen(P) : dongOpen(P));
export const sidePath = (P: Place, side: Side) => (side === 'A' ? klassPath(abOf(P).no) : `/area/${P.city}/${P.name}/`);
export const OPEN_CITIES = (placesData.cityOrder as string[]).filter((c) => pub(`/area/${c}/`));
// 목록과 시 페이지도 갈래마다 따로 — A: 동네 찾기 › /app/klass/<시 번호>, B: /area/ › /area/<시>/ (2026-12-23). A 시 페이지는 A 동 글이 하나라도 열린 시만
export const cityOpen = (c: string, side: Side) => (side === 'A' ? !!AB.city[c] && pub(klassPath(AB.city[c].no)) && dongsOf(c).some(klassOpen) : pub(`/area/${c}/`));
export const OPEN_KCITIES = Object.keys(AB.city).filter((c) => cityOpen(c, 'A'));
export const klassCity = (no: string) => OPEN_KCITIES.find((c) => String(AB.city[c].no) === no);
export const cityHref = (c: string, side: Side) => (side === 'A' ? (AB.city[c] ? klassPath(AB.city[c].no) : '') : `/area/${c}/`);
export const cityEnc = (c: string, side: Side) => (side === 'A' ? cityHref(c, 'A') : `/area/${encodeURIComponent(c)}/`);
export const AREA_INDEX = '/area/';
export const sideEnc = (P: Place, side: Side) => (side === 'A' ? klassPath(abOf(P).no) : `/area/${encodeURIComponent(P.city)}/${encodeURIComponent(P.name)}/`);
// 경로(빵부스러기) 앞칸 — A: 홈 › 동네 찾기 › 시(/app/klass/<시 번호>), B: 홈 › 지역별 하수구(/area/) › 시(/area/<시>/). 화면과 BreadcrumbList 가 이 배열을 같이 쓴다
export const LIST: Record<Side, { name: string; path: string }> = { A: { name: '동네 찾기', path: OLD.find }, B: { name: '지역별 하수구', path: AREA_INDEX } };
export const trail = (side: Side, c?: string): { name: string; path: string; href?: string }[] =>
  [{ name: '홈', path: '/' }, LIST[side], ...(c ? [{ name: c, path: cityEnc(c, side), href: cityHref(c, side) }] : [])];
export const openDongs = (city: string) => dongsOf(city).filter(dongOpen);
// 메인 ItemList·RSS 에 싣는 대표 동 — A·B 둘 다 열린 동을 시마다 돌아가며 n곳. 같은 동의 A 글·B 글을 같이 실어 두 갈래가 같은 수가 되게 한다
export const topDongs = (n = 10) => {
  const both = OPEN_KLASS.filter(dongOpen);
  const rank = (P: Place) => both.filter((x) => x.city === P.city).indexOf(P);
  return [...both].sort((a, b) => rank(a) - rank(b)).slice(0, n);
};
// 가까운 읍·면·동(data/near.json, 경계 중심점 거리순) 가운데 열린 곳 n개
export const nearDongs = (P: Place, n = 8, side: Side = 'B') => ((nearData as Record<string, string[]>)[P.key] || []).map((k) => PLACES[k]).filter((x) => x && sideOpen(x, side)).slice(0, n);
// 시·도 묶음(동네 찾기·사이트맵) — admin 의 첫 낱말
export const SIDO = [...new Set((placesData.cityOrder as string[]).map((c) => (placesData.places as any)[c].admin.split(' ')[0]))] as string[];
export const citiesOf = (sido: string) => (placesData.cityOrder as string[]).filter((c) => (placesData.places as any)[c].admin.startsWith(sido));

// 현장 사례 게시글 — content/board/<번호>.json 이 있고 공개 값이 true 인 번호만. 주소 /app/board/keys/<번호>(끝 / 없음). 증상 설명 글이라 날짜·지역·손님 표시가 없다
export interface Post { no: number; cat: string; title: string; desc: string; lead: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
export const boardPath = (no: number) => `/app/board/keys/${no}`;
const BOARD_DIR = path.join(process.cwd(), 'content', 'board');
export const POSTS: Post[] = (fs.existsSync(BOARD_DIR) ? fs.readdirSync(BOARD_DIR) : []).filter((f) => /^\d+\.json$/.test(f)).flatMap((f) => {
  try { const d = JSON.parse(fs.readFileSync(path.join(BOARD_DIR, f), 'utf-8')) as Post; return d.title && Array.isArray(d.sections) && Array.isArray(d.faq) ? [{ ...d, no: Number(f.slice(0, -5)) }] : []; }
  catch { return []; }   // 쓰는 중이라 깨진 파일은 건너뛴다
}).filter((p) => pub(boardPath(p.no))).sort((x, y) => x.no - y.no);

export const pagePath = (p: Page) => `/${p.slug}/`;
export const pageEncodedPath = (p: Page) => `/${encodeURIComponent(p.slug)}/`;
export const cityPath = (city: string) => `/area/${city}/`;
export const cityEncodedPath = (city: string) => `/area/${encodeURIComponent(city)}/`;
export const dongPath = (city: string, dong: string) => `/area/${city}/${dong}/`;
export const dongEncodedPath = (city: string, dong: string) => `/area/${encodeURIComponent(city)}/${encodeURIComponent(dong)}/`;
export const svcPath = (k: string) => `/service/${k}/`;
export const svcEncodedPath = (k: string) => `/service/${encodeURIComponent(k)}/`;

const bySlug = new Map(OPEN_PAGES.map((p) => [p.slug, p]));
const anySlug = new Map(ALL_PAGES.map((p) => [p.slug, p]));
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export const getPage = (slug: string): Page | undefined => bySlug.get(dec(slug));
export const getAnyPage = (slug: string): Page | undefined => anySlug.get(dec(slug)); // 점검 스크립트용(안 열린 쪽 포함)

export const cityPages = (city: string) => OPEN_PAGES.filter((p) => p.city === city);
export const placePages = (place: string) => OPEN_PAGES.filter((p) => p.place === place);

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
export const seedOf = (s: string) => hash(`hasu911::${s}`); // 사이트 고유 시드 — 다른 설비 사이트와 같은 벌을 고르지 않게
export const rotate = <T,>(arr: T[], seed: string, salt = ''): T[] => {
  if (!arr.length) return arr;
  const k = seedOf(`${seed}::${salt}`) % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
};

// 관련 페이지 — 열린 페이지만. 같은 곳 다른 단어 / 이웃(같은 시·군의 다른 읍·면·동, 시 페이지는 다른 시·군) 같은 단어 / 상위 시·군과 다른 시·군
const byPlace = new Map<string, Page[]>();
const byWord = new Map<string, Page[]>();
for (const x of OPEN_PAGES) {
  (byPlace.get(x.place) || byPlace.set(x.place, []).get(x.place)!).push(x);
  (byWord.get(x.word) || byWord.set(x.word, []).get(x.word)!).push(x);
}
export function related(p: Page) {
  const sameWord = (byWord.get(p.word) || []).filter((x) => x.slug !== p.slug);
  const samePlace = rotate((byPlace.get(p.place) || []).filter((x) => x.slug !== p.slug), p.slug, 'sp').slice(0, 6);
  const near = rotate(sameWord.filter((x) => (p.unit === '동' ? x.unit === '동' && x.city === p.city : x.unit === '시')), p.slug, 'rel').slice(0, 8);
  const wider = p.unit === '동'
    ? [...sameWord.filter((x) => x.place === p.city), ...rotate(sameWord.filter((x) => x.unit === '시' && x.city !== p.city), p.slug, 'city').slice(0, 3)]
    : rotate(sameWord.filter((x) => x.unit === '동' && x.city === p.city), p.slug, 'down').slice(0, 4);
  return { samePlace, near, wider };
}

// 사진 배정 — 분류 태그가 맞는 사진 → 나머지 (슬러그 해시로 돌린다). 사진에는 지역 정보가 없다
export function casesFor(p: Page, n = 3): Case[] {
  const fit = rotate(CASES.filter((c) => c.tags.includes(p.service)), p.slug, 'case');
  const rest = rotate(CASES.filter((c) => !c.tags.includes(p.service)), p.slug, 'case2');
  return [...fit, ...rest].slice(0, n);
}
// 게시글 대표 사진 — 분류(cat)에 태그 낱말이 들어 있는 사진 가운데 번호 해시로, 없으면 전체에서. 그 글의 현장 사진이 아니다(화면에 그렇게 적는다)
export const postPhoto = (p: Post): Case => {
  const fit = CASES.filter((c) => c.tags.some((t) => t !== 'top' && p.cat.includes(t)));
  // 같은 분류 안에서 사진이 되풀이되지 않게: 분류 안 순서대로 맞는 사진 → 나머지 사진
  const pool = [...rotate(fit, `board-${p.cat}`), ...rotate(CASES.filter((c) => !fit.includes(c)), `board-${p.cat}`)];
  return pool[POSTS.filter((x) => x.cat === p.cat).indexOf(p) % pool.length];
};
