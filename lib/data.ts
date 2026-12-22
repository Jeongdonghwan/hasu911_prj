import fs from 'fs';
import path from 'path';
// 데이터 로더 — data/site-pages.json(키워드 5,499쪽), places.json(시·군 9 + 읍·면·동 153), cases.json(현장 사진 21장). 빌드 전용.
import pagesData from '../data/site-pages.json';
import placesData from '../data/places.json';
import casesData from '../data/cases.json';
import { OPEN_WAVE } from './site';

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
export const OPEN_PAGES = ALL_PAGES.filter((p) => p.wave <= OPEN_WAVE && hasWritten(p.slug));
const openSet = new Set(OPEN_PAGES.map((p) => p.slug));
export const isOpen = (slug: string) => openSet.has(slug);

export const PLACES = placesData.places as unknown as Record<string, Place>;
export const CITY_ORDER = placesData.cityOrder as string[];
export const CITY_FULL = (city: string) => PLACES[city]?.admin || city;
export const CASES = casesData.cases as Case[];
// 허브는 글 유무와 상관없이 전부 연다(경로의 칸마다 허브 — §5-8): 시·군 9, 읍·면·동 153
export const dongsOf = (city: string) => Object.values(PLACES).filter((p) => p.kind === '동' && p.city === city);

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
