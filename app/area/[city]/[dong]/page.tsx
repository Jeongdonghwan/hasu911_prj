import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PLACES, CITY_ORDER, seedOf, placePages, cityPages, cityPath, cityEncodedPath, dongPath, dongEncodedPath, dongsOf, pagePath, pageEncodedPath, svcEncodedPath } from '../../../../lib/data';
import { SVC, SVC_ORDER } from '../../../../lib/svc';
import { placeMeta } from '../../../../lib/meta';
import { HubSummary, AptTable, SOURCE_NOTE } from '../../../../lib/hub';
import { breadcrumbJsonLd, itemListJsonLd, webPageJsonLd } from '../../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => CITY_ORDER.flatMap((city) => dongsOf(city).map((d) => ({ city, dong: d.name })));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
const find = (params: { city: string; dong: string }) => PLACES[`${key(params.city)} ${key(params.dong)}`];

export function generateMetadata({ params }: { params: { city: string; dong: string } }): Metadata {
  const P = find(params);
  if (!P) return {};
  const m = placeMeta(P);
  const url = dongEncodedPath(P.city, P.name);
  return { ...m, alternates: { canonical: url }, ...shareMeta(`area-${P.city}-${P.name}`, `${P.city} ${P.name} 하수구막힘 - ${BRAND}`, { title: m.title, description: m.description, url }) };
}

// 읍·면·동 허브(§5-8) — 지역 요약 + 그 동의 열린 키워드 페이지 + 시·군의 열린 페이지 + 이웃 읍·면·동 + 분류 허브
export default function DongPage({ params }: { params: { city: string; dong: string } }) {
  const P = find(params);
  if (!P) notFound();
  const c = P.city, up = PLACES[c];
  const mine = placePages(P.key);
  const top = cityPages(c).filter((p) => p.unit === '시');
  const sibs = dongsOf(c).filter((d) => d.key !== P.key);
  const url = dongEncodedPath(c, P.name);
  const crumbs = [{ name: '홈', path: '/' }, { name: c, path: cityEncodedPath(c), href: cityPath(c) }, { name: P.name, path: url }];
  const m = placeMeta(P);
  // 첫 문장이 153곳에서 같은 꼴이 되지 않게 지역 구분(읍·면 / 동)과 해시로 나눈다
  const rural = P.note === '읍·면';
  const lead = [
    rural ? `${P.admin}의 주택과 상가를 방문합니다. 마당 오수받이 뚜껑이 어디 있는지 함께 알려 주시면 준비가 빠릅니다.` : `${P.admin}의 아파트와 주택, 상가를 방문합니다. 공동주택은 동과 층을 함께 알려 주세요.`,
    `${c} ${P.name}에서 하수구·싱크대·변기가 막혔을 때 전화로 증상을 알려 주시면 현장을 확인한 뒤 작업합니다.`,
    rural ? `${up.off} ${P.name} 문의는 마을 이름과 건물 종류부터 여쭙니다. 막힌 배수구가 어디인지도 말씀해 주세요.` : `${up.off} ${P.name} 문의는 건물 종류와 층부터 여쭙니다. 막힌 배수구가 어디인지도 말씀해 주세요.`,
    `막힌 곳이 주방인지 욕실인지, 건물이 주택인지 아파트인지 알려 주시면 ${c} ${P.name} 현장에 맞는 장비를 챙겨 방문합니다.`,
  ][seedOf(P.key) % 4];

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: url }),
        itemListJsonLd([
          ...mine.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })),
          ...top.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })),
          { name: `${up.off} 하수구·싱크대·변기 막힘`, path: cityEncodedPath(c) },
          ...SVC_ORDER.map((k) => ({ name: SVC[k].name, path: svcEncodedPath(k) })),
        ]),
      ]} />
      <PhotoTop photo={pickPhoto(`area-${P.key}`)} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">{c} {P.name} 하수구·싱크대·변기 막힘</h1>
        <p className="page-lead">{lead}</p>
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">{P.name} 세대와 건물</h2>
          <HubSummary P={P} />
          {mine.length > 0 && <div className="area-block">
            <h2 className="area-h">{P.name} 작업별 페이지</h2>
            <ul className="area-list">{mine.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
          </div>}
          {P.apt && <div className="area-block">
            <h2 className="area-h">{P.name} 아파트 단지</h2>
            <AptTable P={P} />
          </div>}
          <div className="area-block">
            <h2 className="area-h">{up.off} 전체</h2>
            <ul className="area-list">
              <li><Link href={cityPath(c)} prefetch={false}>{up.off} 읍·면·동 모두 보기</Link></li>
              {top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}
            </ul>
          </div>
          <div className="area-block">
            <h2 className="area-h">작업 종류</h2>
            <ul className="area-list">{SVC_ORDER.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}</Link></li>)}</ul>
          </div>
          <div className="area-block">
            <h2 className="area-h">{up.off}의 다른 읍·면·동</h2>
            <ul className="area-list">{sibs.map((d) => <li key={d.key}><Link href={dongPath(c, d.name)} prefetch={false}>{d.name}</Link></li>)}</ul>
          </div>
          <p className="x-updated">{SOURCE_NOTE} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </div>
      </section>
    </main>
  );
}
