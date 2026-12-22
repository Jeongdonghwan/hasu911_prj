import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES } from '../../lib/data';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, SITE_URL, shareMeta } from '../../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `원주·안동 하수구막힘·고압세척·배관내시경 작업 사진 | ${BRAND}`;
const DESC = `원주·안동·상주·제천·문경·영주 하수구막힘·고압세척·배관내시경·변기막힘 작업 사진 ${CASES.length}장. 문의 ${CONTACT.phone} ${BRAND}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, keywords: [BRAND, '하수구막힘', '고압세척', '배관내시경', '변기막힘', '작업 사진', '원주', '안동', '상주', '제천', '문경', '영주'].join(', '), alternates: { canonical: '/cases/' },
  ...shareMeta('cases', `${BRAND} 작업 사진`, { title: TITLE, description: DESC, url: '/cases/' }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '작업 사진', path: '/cases/' }];

// 작업 사진 목록 — 지어낸 사례 글 없음. 캡션은 사진에 보이는 것만, 촬영 지역은 적지 않는다(source/FACTS.md)
export default function Cases() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        {
          '@context': 'https://schema.org', '@type': 'ItemList',
          itemListElement: CASES.map((k, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'ImageObject', contentUrl: `${SITE_URL}/img/${k.id}.webp`, name: k.space, description: k.scene } })),
        },
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={pickPhoto('cases')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">작업 사진 {CASES.length}장</h1>
        <p className="page-lead">{BRAND}이 현장에서 찍은 사진입니다. 장비와 작업 모습을 사진에 보이는 대로만 적었습니다.</p>
      </PhotoTop>
      <div className="wrap content">
        <div className="shots" style={{ marginTop: 56 }}>
          {CASES.map((c, i) => (
            <figure key={c.id} data-reveal>
              <div className="ph"><img src={`/img/${c.id}.webp`} alt={`${BRAND} 작업 사진 - ${c.space}`} loading={i < 3 ? 'eager' : 'lazy'} width={c.w} height={c.h} /></div>
              <figcaption><b>{c.space}</b>{c.scene}</figcaption>
            </figure>
          ))}
        </div>
        <section className="sec">
          <h2 className="area-h">작업 종류</h2>
          <ul className="area-list">{SVC_ORDER.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}</Link></li>)}</ul>
        </section>
        <section className="sec">
          <h2 className="area-h">작업 문의</h2>
          <p className="prose-p">전화나 문자로 막힌 곳과 증상을 알려 주세요. 현장을 본 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </section>
      </div>
    </main>
  );
}
