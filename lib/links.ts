// 내부 링크가 지금 공개된 주소인지 — 공개 값(data/open.json)이 false 이거나 글이 없는 곳으로 가는 링크는 글자만 남긴다(404 방지)
import { getQnas } from './qna';
import { OPEN_PAGES, OPEN_CITIES, OPEN_KLASS, OPEN_KCITIES, POSTS, AREA_INDEX, abOf, boardPath, cityHref, klassPath, openDongs, pub } from './data';
import { SVC } from './svc';
import { OLD } from './site';

let live: Set<string> | null = null;
export function isLive(href: string): boolean {
  if (!live) {
    live = new Set<string>(['/', ...Object.values(OLD)]);
    if (pub('/about/')) live.add('/about/');
    if (pub('/qna/')) { live.add('/qna/'); for (const x of getQnas()) live.add(`/qna/${x.slug}/`); }
    if (pub('/service/')) { live.add('/service/'); for (const k of Object.keys(SVC)) live.add(`/service/${k}/`); }
    for (const p of OPEN_PAGES) live.add(`/${p.slug}/`);
    for (const P of OPEN_KLASS) live.add(klassPath(abOf(P).no));
    for (const c of OPEN_KCITIES) live.add(cityHref(c, 'A'));
    for (const p of POSTS) live.add(boardPath(p.no));
    if (pub(AREA_INDEX)) live.add(AREA_INDEX);
    for (const c of OPEN_CITIES) { live.add(`/area/${c}/`); for (const d of openDongs(c)) live.add(`/area/${c}/${d.name}/`); }
  }
  if (!href) return false;   // 빈 주소(닫힌 칸) — 아래 `${h}/` 가 '/' 가 되어 열린 것으로 잡히던 것을 막는다
  let h = href.split('#')[0];
  try { h = decodeURIComponent(h); } catch {}
  return live.has(h) || live.has(`${h}/`);
}
