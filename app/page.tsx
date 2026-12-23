import type { Metadata } from 'next';
import { Home } from '../components/Home';
import { BRAND, CONTACT, AREAS, shareMeta } from '../lib/site';

// 홈 title·description — seo-meta 규칙: 검색되는 말(키워드 엑셀의 월 검색수) + 영업 지역. title 36~40자, description 72~80자
const T = `원주·안동·상주·제천 하수구막힘·싱크대막힘·변기막힘 | ${BRAND}`;
const D = `${AREAS.join('·')} 하수구막힘·싱크대막힘·변기막힘·고압세척·하수구업체. 문의 ${CONTACT.phone} ${BRAND}`;
export const metadata: Metadata = {
  title: T, description: D,
  keywords: [BRAND, '하수구막힘', '싱크대막힘', '변기막힘', '고압세척', '하수구업체', ...AREAS].join(', '),
  alternates: { canonical: '/' },
  ...shareMeta('home', `${BRAND} - 하수구막힘·싱크대막힘·변기막힘`, { title: T, description: D, url: '/' }),
};
export default function Page() { return <Home title={T} description={D} />; }
