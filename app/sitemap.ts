import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED } from '../lib/site';
import { getQnas, qnaEncodedPath } from '../lib/qna';
import { SVC_ORDER } from '../lib/svc';
import { OPEN_PAGES, CITY_ORDER, cityEncodedPath, dongEncodedPath, dongsOf, pageEncodedPath } from '../lib/data';

// lastmod = 본문 개정일(lib/site.ts UPDATED) — 빌드 시각을 쓰지 않는다. Q&A 는 발행일.
const MOD = new Date(UPDATED);

// 빌드 시 out/sitemap.xml — 허브 전부 + 열린(새로 쓴 글이 있는) 키워드 페이지. scripts/postbuild.py 가 묶음별 파일로 나눈다.
export default function sitemap(): MetadataRoute.Sitemap {
  const qnas = getQnas();
  const later = (d?: string) => (d && d > UPDATED ? new Date(d) : MOD);
  const hub = (path: string, priority = 0.8) => ({ url: `${SITE_URL}${path}`, lastModified: MOD, changeFrequency: 'weekly' as const, priority });
  return [
    { url: `${SITE_URL}/`, lastModified: MOD, changeFrequency: 'weekly', priority: 1 },
    hub('/area/'), hub('/service/'), hub('/about/'), hub('/cases/'),
    ...SVC_ORDER.map((k) => hub(`/service/${encodeURIComponent(k)}/`)),
    { url: `${SITE_URL}/qna/`, lastModified: later(qnas[0]?.date), changeFrequency: 'weekly' as const, priority: 0.8 },
    ...qnas.map((x) => ({ url: `${SITE_URL}${qnaEncodedPath(x)}`, lastModified: new Date(x.date), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...CITY_ORDER.map((c) => hub(cityEncodedPath(c))),
    ...CITY_ORDER.flatMap((c) => dongsOf(c).map((d) => hub(dongEncodedPath(c, d.name), 0.6))),
    ...OPEN_PAGES.map((p) => ({ url: `${SITE_URL}${pageEncodedPath(p)}`, lastModified: MOD, changeFrequency: 'monthly' as const, priority: p.unit === '시' ? 0.8 : 0.6 })),
  ];
}
