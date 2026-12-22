// 본문 속 내부 링크가 지금 열린 주소인지 — 아직 안 열린 Q&A·키워드 페이지로 가는 링크는 글자만 남긴다(404 방지)
import { getQnas } from './qna';
import { OPEN_PAGES, PLACES } from './data';
import { SVC } from './svc';

let live: Set<string> | null = null;
export function isLive(href: string): boolean {
  if (!live) {
    live = new Set<string>(['/', '/qna/', '/cases/', '/area/', '/service/', '/about/']);
    for (const x of getQnas()) live.add(`/qna/${x.slug}/`);
    for (const p of OPEN_PAGES) live.add(`/${p.slug}/`);
    for (const P of Object.values(PLACES)) live.add(P.kind === '시' ? `/area/${P.key}/` : `/area/${P.city}/${P.name}/`);
    for (const k of Object.keys(SVC)) live.add(`/service/${k}/`);
  }
  let h = href.split('#')[0];
  try { h = decodeURIComponent(h); } catch {}
  if (!h.endsWith('/')) h += '/';
  return live.has(h);
}
