import type { Metadata } from 'next';
import Link from 'next/link';
import { PLACES, CITY_ORDER, cityPath, cityEncodedPath, dongPath, dongsOf } from '../../lib/data';
import { WORDS_ALL, hubTitle, hubDesc, kwJoin } from '../../lib/meta';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { AREAS, BRAND, UPDATED, shareMeta } from '../../lib/site';
import { Actions, Crumbs, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';
import { SOURCE_NOTE } from '../../lib/hub';

const N = Object.values(PLACES).filter((p) => p.kind === '동').length;
const TITLE = hubTitle(AREAS.slice(0, 5).join('·'), WORDS_ALL);
const DESC = hubDesc(AREAS.join('·'), WORDS_ALL, `읍·면·동 ${N}곳 방문.`);
export const metadata: Metadata = {
  title: TITLE, description: DESC, keywords: kwJoin(WORDS_ALL.slice(0, 3), AREAS), alternates: { canonical: '/area/' },
  ...shareMeta('area', `${BRAND} 방문 지역`, { title: TITLE, description: DESC, url: '/area/' }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '방문 지역', path: '/area/' }];

export default function AreaIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        itemListJsonLd(CITY_ORDER.map((c) => ({ name: `${PLACES[c].off} 하수구막힘`, path: cityEncodedPath(c) }))),
      ]} />
      <PhotoTop photo={pickPhoto('area')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">방문 지역 — 시·군 {CITY_ORDER.length}곳, 읍·면·동 {N}곳</h1>
        <p className="page-lead">강원 원주, 충북 제천·단양, 경북 안동·상주·문경·영주·예천·봉화를 방문합니다. 시·군을 고르면 읍·면·동별 세대 수와 아파트 단지 자료가 나옵니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          {CITY_ORDER.map((c) => {
            const P = PLACES[c];
            return (
              <div className="area-block" key={c}>
                <h2 className="area-h"><Link href={cityPath(c)} prefetch={false}>{c} <small>{P.admin}</small><IconArrow /></Link></h2>
                <p className="prose-p">{P.note}.{P.hh ? ` 주민등록 ${P.hh.total.toLocaleString('ko-KR')}세대.` : ''}{P.apt ? ` K-apt 아파트 단지 ${P.apt.count}곳, 사용승인 ${P.apt.oldest}~${P.apt.newest}년.` : ''}</p>
                <ul className="area-list">{dongsOf(c).map((d) => <li key={d.key}><Link href={dongPath(c, d.name)} prefetch={false}>{d.name}</Link></li>)}</ul>
              </div>
            );
          })}
          <p className="x-updated">{SOURCE_NOTE} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
