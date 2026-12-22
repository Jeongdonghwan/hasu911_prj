import type { Metadata } from 'next';
import Link from 'next/link';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { WORDS_ALL, hubTitle, hubDesc, kwJoin } from '../../lib/meta';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { AREAS, BRAND, shareMeta } from '../../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = hubTitle(AREAS.slice(0, 2).join('·'), WORDS_ALL);
const DESC = hubDesc(AREAS.slice(0, 5).join('·'), WORDS_ALL);
export const metadata: Metadata = {
  title: TITLE, description: DESC, keywords: kwJoin(WORDS_ALL.slice(0, 8), AREAS.slice(0, 5)), alternates: { canonical: '/service/' },
  ...shareMeta('service', `${BRAND} 작업 종류`, { title: TITLE, description: DESC, url: '/service/' }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '작업 안내', path: '/service/' }];

export default function ServiceIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={pickPhoto('service')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">하수구·싱크대·변기 막힘과 고압세척 작업</h1>
        <p className="page-lead">증상과 자리에 따라 작업을 나눴습니다. 종류마다 왜 생기는지, 전화하기 전에 무엇을 보면 되는지 적었습니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">작업 종류 {SVC_ORDER.length}가지</h2>
          <ol className="plist">
            {SVC_ORDER.map((k) => (
              <li key={k}><Link href={`/service/${k}/`} prefetch={false}><b>{SVC[k].name}</b><span>{SVC[k].one}</span><em>{SVC[k].rooms}</em></Link></li>
            ))}
          </ol>
          <Actions />
        </div>
      </section>
    </main>
  );
}
