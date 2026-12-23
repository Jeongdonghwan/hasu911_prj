import { SITE_URL, SITE_NAME, BRAND, CONTACT, BUSINESS, AREAS, UPDATED } from './site';
import { PLACES } from './data';
import { isLive } from './links';
import { existsSync } from 'fs';
import { join } from 'path';

// ListItem 썸네일(필수 — site-launch 체크리스트) — 그 페이지 og 카드: 경로의 칸을 '-' 로 이은 이름(/area/영주/풍기읍/ → /og/area-영주-풍기읍.jpg, /<slug>/ → /og/<slug>.jpg).
// 파일이 실제로 있을 때만 붙인다(없는 이미지 주소는 넣지 않는다)
export const ogKeyOf = (encodedPath: string) => decodeURIComponent(encodedPath.split('?')[0]).split('/').filter(Boolean).join('-') || 'home';
const withOg = (li: Record<string, unknown>) => {
  if (li.image || typeof li.url !== 'string') return li;
  const key = ogKeyOf(li.url.slice(SITE_URL.length));
  return existsSync(join(process.cwd(), 'public', 'og', `${key}.jpg`)) ? { ...li, image: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg` } : li;
};

// 업체 — 사업자등록 내용(lib/site.ts). 영업 시간·가격은 확인되지 않아 넣지 않는다
export const businessJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Plumber',
  '@id': `${SITE_URL}/#business`,
  name: BRAND,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og/home.jpg`,
  telephone: CONTACT.phone,
  address: { '@type': 'PostalAddress', addressCountry: 'KR', addressRegion: BUSINESS.region, addressLocality: BUSINESS.locality, streetAddress: `${BUSINESS.streetAddress} (${BUSINESS.dong})` },
  areaServed: AREAS.map((c) => PLACES[c].off),
  knowsAbout: ['하수구막힘', '싱크대막힘', '변기막힘', '배수구막힘', '하수구역류', '고압세척', '배관 내시경', '하수구 냄새', '하수구 트랩'],
});

// 키워드 페이지·허브 — 수정일만(게시일 없음, composer-patterns §5-4). 값은 사이트맵 lastmod·화면 <time> 과 같은 UPDATED
export const webPageJsonLd = (o: { name: string; description: string; path: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: o.name,
  description: o.description,
  url: `${SITE_URL}${o.path}`,
  dateModified: UPDATED,
  inLanguage: 'ko',
  isPartOf: { '@id': `${SITE_URL}/#website` },
});

export const webSiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'ko',
  publisher: { '@id': `${SITE_URL}/#business` },
});

// 경로 — 화면의 nav.crumbs 와 같은 순서(§5-8). 첫 칸 이름은 상호
export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: i === 0 ? BRAND : it.name, ...(isLive(it.path) ? { item: `${SITE_URL}${it.path}` } : {}) })),   // 닫힌 칸은 주소 없이(화면 Crumbs 와 같다)
});

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const serviceJsonLd = (o: { name: string; type: string; description: string; path: string; area: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: o.name,
  serviceType: o.type,
  description: o.description,
  url: `${SITE_URL}${o.path}`,
  areaServed: { '@type': 'Place', name: o.area },
  provider: { '@id': `${SITE_URL}/#business` },
});

// 캐러셀 ItemList — 같은 도메인 절대 URL, path 는 인코딩된 경로. 개수는 호출하는 쪽에서(메인 30·허브 전체·상세 관련)
export const itemListJsonLd = (items: { name: string; path: string; image?: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${it.path}`, name: it.name,
    ...(it.image ? { image: `${SITE_URL}${it.image}` } : {}),
  })).map(withOg),
});
