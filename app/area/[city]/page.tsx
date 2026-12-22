import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PLACES, CITY_ORDER, cityPages, cityPath, cityEncodedPath, dongPath, dongEncodedPath, dongsOf, pagePath, pageEncodedPath, svcEncodedPath } from '../../../lib/data';
import { SVC, SVC_ORDER } from '../../../lib/svc';
import { placeMeta } from '../../../lib/meta';
import { HubSummary, AptTable, SOURCE_NOTE } from '../../../lib/hub';
import { breadcrumbJsonLd, itemListJsonLd, webPageJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../lib/site';
import { Actions, Crumbs, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => CITY_ORDER.map((city) => ({ city }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };

export function generateMetadata({ params }: { params: { city: string } }): Metadata {
  const c = key(params.city);
  const P = PLACES[c];
  if (!P || P.kind !== '시') return {};
  const m = placeMeta(P);
  const url = cityEncodedPath(c);
  return { ...m, alternates: { canonical: url }, ...shareMeta(`area-${c}`, `${P.off} 하수구막힘 - ${BRAND}`, { title: m.title, description: m.description, url }) };
}

// 시·군 허브(§5-8) — 지역 요약 + 읍·면·동 허브 전부 + 열린 시 단위 키워드 페이지 + 분류 허브
export default function CityPage({ params }: { params: { city: string } }) {
  const c = key(params.city);
  const P = PLACES[c];
  if (!P || P.kind !== '시') notFound();
  const top = cityPages(c).filter((p) => p.unit === '시');
  const dongs = dongsOf(c);
  const url = cityEncodedPath(c);
  const crumbs = [{ name: '홈', path: '/' }, { name: c, path: url }];

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: placeMeta(P).title, description: placeMeta(P).description, path: url }),
        itemListJsonLd([
          ...top.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })),
          ...dongs.map((d) => ({ name: `${c} ${d.name} 하수구막힘`, path: dongEncodedPath(c, d.name) })),
        ]),
      ]} />
      <PhotoTop photo={pickPhoto(`area-${c}`)} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">{P.off} 하수구·싱크대·변기 막힘</h1>
        <p className="page-lead">{P.admin}의 읍·면·동 {dongs.length}곳을 방문합니다. 막힌 곳과 증상을 전화로 알려 주시면 현장을 확인한 뒤 작업합니다.</p>
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">{P.off} 세대와 건물</h2>
          <HubSummary P={P} />
          {top.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} 작업별 페이지</h2>
            <ul className="area-list">{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
          </div>}
          <div className="area-block">
            <h2 className="area-h">{P.off} 읍·면·동 {dongs.length}곳</h2>
            <ul className="hub-dongs">{dongs.map((d) => <li key={d.key}><Link href={dongPath(c, d.name)} prefetch={false}>{d.name}{d.hh && <small>{d.hh.total.toLocaleString('ko-KR')}세대</small>}</Link></li>)}</ul>
          </div>
          {P.apt && <div className="area-block">
            <h2 className="area-h">{P.off} 세대 수가 큰 아파트 단지</h2>
            <AptTable P={P} />
          </div>}
          <div className="area-block">
            <h2 className="area-h">작업 종류</h2>
            <ul className="area-list">{SVC_ORDER.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}</Link></li>)}</ul>
          </div>
          <div className="area-block">
            <h2 className="area-h">다른 시·군</h2>
            <ul className="area-list">{CITY_ORDER.filter((x) => x !== c).map((x) => <li key={x}><Link href={cityPath(x)} prefetch={false}>{PLACES[x].off}</Link></li>)}</ul>
          </div>
          <p className="x-updated">{SOURCE_NOTE} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </div>
      </section>
    </main>
  );
}
