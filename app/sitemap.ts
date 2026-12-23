import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED, OLD } from '../lib/site';
import { getQnas, qnaEncodedPath } from '../lib/qna';
import { SVC_ORDER } from '../lib/svc';
import { OPEN_KLASS, OPEN_KCITIES, POSTS, AREA_INDEX, abOf, boardPath, cityHref, klassPath, OPEN_PAGES, OPEN_CITIES, cityEncodedPath, dongEncodedPath, openDongs, pageEncodedPath, pub } from '../lib/data';

// 공개 값(data/open.json)이 true 인 페이지만. 여기 없는 페이지는 scripts/postbuild.py 가 out/ 에서 지운다(비공개 = 404).
// lastmod 는 자리표시 — postbuild 가 본문이 실제로 바뀐 날(data/lastmod.json)로 바꾸고 시·도별 파일로 나눈다
const MOD = new Date(UPDATED);
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string) => ({ url: `${SITE_URL}${path}`, lastModified: MOD });
  return [
    u('/'), u(OLD.guide), u(OLD.privacy), u(OLD.find), u(OLD.cases),
    ...(pub('/about/') ? [u('/about/')] : []),
    ...(pub('/service/') ? [u('/service/'), ...SVC_ORDER.map((k) => u(`/service/${encodeURIComponent(k)}/`))] : []),
    ...(pub('/qna/') ? [u('/qna/'), ...getQnas().map((x) => u(qnaEncodedPath(x)))] : []),
    ...(pub(AREA_INDEX) ? [u(AREA_INDEX)] : []),
    ...POSTS.map((p) => u(boardPath(p.no))),
    ...OPEN_CITIES.flatMap((c) => [u(cityEncodedPath(c)), ...openDongs(c).map((d) => u(dongEncodedPath(c, d.name)))]),
    ...OPEN_KCITIES.map((c) => u(cityHref(c, 'A'))),
    ...OPEN_KLASS.map((P) => u(klassPath(abOf(P).no))),
    ...OPEN_PAGES.map((p) => u(pageEncodedPath(p))),
  ];
}
