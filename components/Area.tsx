import type { Metadata } from 'next';
import { PLACES, SIDO, LIST, OPEN_CITIES, OPEN_KCITIES, Place, Side, abDoc, abOf, bundleOf, citiesOf, cityEnc, cityHref, cityOpen, dongsOf, sideEnc, sideOpen, sidePath, trail } from '../lib/data';
import { BUNDLE, cityMeta, listMeta } from '../lib/meta';
import { HubSummary, AptTable, Part, sourceNote } from '../lib/hub';
import { breadcrumbJsonLd, itemListJsonLd, webPageJsonLd } from '../lib/jsonld';
import { AREAS, BRAND, OLD, shareMeta } from '../lib/site';
import { Actions, Crumbs, JsonLd, L, LA, PhotoTop, pickPhoto } from './Common';
import { KINDS } from './DongPage';

// 목록과 시 페이지 — A(동네 찾기 › /app/klass/<시 번호>)와 B(/area/ › /area/<시>/)가 같은 화면을 쓰고, 링크는 자기 갈래로만 건다(TEST-RISENERGY.md 2026-12-23).
// 읍·면·동은 전부 적고, 그 갈래의 글이 열린 동만 링크(나머지는 글자만).
const wordsOf = (P: Place, side: Side) => (abOf(P) && (P.kind === '시' || abDoc(P, side)) ? BUNDLE[bundleOf(P, side)] : null);
const two = (ws: string[] | null) => (ws ? ws.slice(0, 2).join('·') : '');
const DongList = ({ c, side }: { c: string; side: Side }) => (
  <ul className="hub-dongs">{dongsOf(c).map((d) => {
    const on = sideOpen(d, side), w = on ? two(wordsOf(d, side)) : '';
    return <li key={d.key}><L href={on ? sidePath(d, side) : ''}>{d.name}{w ? <>{' '}<small>{w}</small></> : d.hh && <>{' '}<small>{d.hh.total.toLocaleString('ko-KR')}세대</small></>}</L></li>;
  })}</ul>
);
const openOf = (c: string, side: Side) => dongsOf(c).filter((d) => sideOpen(d, side));
const dongItems = (c: string, side: Side) => openOf(c, side).map((d) => ({ name: `${c} ${d.name} ${(wordsOf(d, side) || ['하수구막힘'])[0]}`, path: sideEnc(d, side) }));

// ── 목록: /app/explorer?type=klass (A) · /area/ (B)
const H1: Record<Side, string> = { A: '동네 찾기 — 하수구업체·하수구뚫는곳·배관청소 지역', B: '지역별 하수구 — 싱크대막힘·변기막힘·하수구악취 지역' };
const LEAD: Record<Side, string> = {
  A: '시·군마다 읍·면·동을 모두 적었고, 글이 있는 동은 이름 아래에 다루는 증상을 붙였습니다.',
  B: '읍·면·동 이름을 누르면 그 동의 막힘·악취 글로 이어집니다. 글이 아직 없는 동은 이름만 적었습니다.',
};
export function listMetadata(side: Side): Metadata {
  const m = listMeta(side), url = LIST[side].path;
  return { ...m, alternates: { canonical: url }, ...shareMeta(side === 'A' ? 'app-explorer' : 'area', `${BRAND} ${LIST[side].name}`, { title: m.title, description: m.description, url }) };
}
export function AreaList({ side }: { side: Side }) {
  const m = listMeta(side), crumbs = trail(side);
  const cities = AREAS.length;
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: LIST[side].path }),
        itemListJsonLd([
          ...(side === 'A' ? OPEN_KCITIES : OPEN_CITIES).flatMap((c) => [{ name: `${PLACES[c].off} ${(wordsOf(PLACES[c], side) || ['하수구막힘'])[0]}`, path: cityEnc(c, side) }, ...dongItems(c, side)]),
          { name: '하수구막힘 원인과 배관청소', path: OLD.guide }, { name: '현장 사례', path: OLD.cases },
        ]),
      ]} />
      <PhotoTop photo={pickPhoto(side === 'A' ? 'find' : 'area-list')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">{H1[side]}</h1>
        <p className="page-lead">{`${BRAND}이 방문하는 곳은 강원·충북·경북의 시·군 ${cities}곳입니다. ${LEAD[side]}`}</p>
        <Actions />
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          {SIDO.map((sido) => (
            <div key={sido} className="area-block">
              <h2 className="area-h">{sido}</h2>
              {citiesOf(sido).map((c) => { const P = PLACES[c], w = cityOpen(c, side) ? two(wordsOf(P, side)) : ''; return (
                <div key={c} className="area-city">
                  <h3><LA href={cityOpen(c, side) ? cityHref(c, side) : ''}>{P.off}{w && ` ${w}`}</LA> <small>읍·면·동 {dongsOf(c).length}곳</small></h3>
                  <DongList c={c} side={side} />
                </div>
              ); })}
            </div>
          ))}
          <div className="area-block">
            <h2 className="area-h">함께 보기</h2>
            <ul className="area-list">
              <li><a href={OLD.guide}>하수구막힘 원인과 배관청소로 해결하는 방법</a></li>
              <li><a href={OLD.cases}>현장 사례 — 작업 사진</a></li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

// ── 시 페이지: /app/klass/<시 번호> (A) · /area/<시>/ (B). 지역 요약 + 읍·면·동 목록 + 같은 갈래의 다른 시·군
const CITY_LEAD: Record<number, string> = {
  0: '막힌 곳과 증상을 전화로 알려 주시면 현장을 확인한 뒤 작업합니다.',
  1: '하수구나 배수구가 막히거나 물이 거꾸로 올라올 때 관통기와 배관 내시경, 고압세척 장비로 작업합니다.',
  2: '싱크대·변기·욕실 바닥이 막히거나 배수구에서 냄새가 올라올 때 막힌 기구 아래부터 확인합니다.',
};
const cityView = (P: Place, side: Side) => {
  const bundle = abOf(P) ? bundleOf(P, side) : 0;
  return { bundle, m: cityMeta(P, bundle), url: cityEnc(P.key, side), words: bundle ? BUNDLE[bundle] : ['하수구막힘', '싱크대막힘', '변기막힘'] };
};
export function cityMetadata(P: Place, side: Side): Metadata {
  const { m, url, words } = cityView(P, side);
  return { ...m, alternates: { canonical: url }, ...shareMeta(side === 'A' ? `app-klass-${abOf(P).no}` : `area-${P.key}`, `${P.off} ${words[0]} - ${BRAND}`, { title: m.title, description: m.description, url }) };
}
export function CityHub({ P, side }: { P: Place; side: Side }) {
  const { bundle, m, url, words } = cityView(P, side);
  const c = P.key, n = dongsOf(c).length;
  const crumbs = [...trail(side), { name: c, path: url }];
  const others = (side === 'A' ? OPEN_KCITIES : OPEN_CITIES).filter((x) => x !== c);
  // 같은 시의 A·B 가 같은 칸을 되풀이하지 않게 — 묶음 1 쪽은 아파트 단지 칸·표, 묶음 2 쪽은 주민등록 세대 칸(TEST-RISENERGY.md "아파트 단지 표는 묶음 1 쪽에만")
  const part: Part | undefined = bundle === 1 ? 'apt' : bundle === 2 ? 'hh' : undefined;
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: url }),
        itemListJsonLd([...dongItems(c, side), { name: '하수구막힘 원인과 배관청소', path: OLD.guide }, { name: '현장 사례', path: OLD.cases }]),
      ]} />
      <PhotoTop photo={pickPhoto(side === 'A' ? `klass-${c}` : `area-${c}`)} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">{m.title.replace(` | ${BRAND}`, '')}</h1>
        <p className="page-lead">{`${P.admin}의 읍·면·동 ${n}곳을 방문합니다. ${bundle ? `${P.off}에서 ` : ''}${CITY_LEAD[bundle]}`}</p>{/* 시 이름을 넣어 같은 묶음의 다른 시 페이지와 같은 문장이 되지 않게 */}
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">{P.off} {part === 'apt' ? '아파트 단지' : part === 'hh' ? '주민등록 세대' : '세대와 건물'}</h2>
          <HubSummary P={P} part={part} />
          {part === 'apt' && <AptTable P={P} />}
          <div className="area-block">
            <h2 className="area-h">{P.off} {words[0]} 읍·면·동 {n}곳</h2>
            <DongList c={c} side={side} />
          </div>
          {bundle > 0 && <div className="area-block" data-common="">{/* 같은 묶음 쪽마다 똑같이 실리는 표 — 동 글과 같은 표시(겹침을 잴 때 뺀다) */}
            <h2 className="area-h">{P.off} {words[0]} 작업 비교</h2>
            <table className="apt-table"><thead><tr><th>작업</th><th>이럴 때</th><th>쓰는 장비</th></tr></thead>
              <tbody>{KINDS[bundle].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
          </div>}
          {P.apt && !bundle && <div className="area-block">
            <h2 className="area-h">{P.off} 세대 수가 큰 아파트 단지</h2>
            <AptTable P={P} />
          </div>}
          <div className="area-block">
            <h2 className="area-h">증상 안내와 현장 사례</h2>
            <ul className="area-list">
              <li><a href={OLD.guide}>하수구막힘 원인과 배관청소로 해결하는 방법</a></li>
              <li><a href={OLD.cases}>현장 사례 — 작업 사진</a></li>
              <li><L href={LIST[side].path}>{LIST[side].name} — 다른 시·군</L></li>
              {others.map((x) => <li key={x}><a href={cityHref(x, side)}>{PLACES[x].off}</a></li>)}
            </ul>
          </div>
          <p className="x-updated">{sourceNote(part)}</p>
        </div>
      </section>
    </main>
  );
}
