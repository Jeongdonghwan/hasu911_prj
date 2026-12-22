import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PARA } from '../../../lib/para';
import { SVC, SVC_ORDER } from '../../../lib/svc';
import { svcMeta } from '../../../lib/meta';
import { OPEN_PAGES, PLACES, CITY_ORDER, cityPath, cityEncodedPath, pagePath, pageEncodedPath } from '../../../lib/data';
import { getQnas, qnaPath } from '../../../lib/qna';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, webPageJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../lib/site';
import { Actions, CaseImg, Crumbs, IconArrow, JsonLd, PhotoTop, casesByTag, pickPhoto } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => SVC_ORDER.map((svc) => ({ svc }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
const HERE = '원주'; // 허브 질문에 넣는 지역 이름(검색수가 가장 큰 시)

export function generateMetadata({ params }: { params: { svc: string } }): Metadata {
  const k = key(params.svc);
  if (!SVC[k]) return {};
  const m = svcMeta(k);
  const url = `/service/${encodeURIComponent(k)}/`;
  return { ...m, alternates: { canonical: url }, ...shareMeta(`service-${k}`, `${SVC[k].name} - ${BRAND}`, { title: m.title, description: m.description, url }) };
}

// 분류 허브 — 분류 설명(조합기 문단) + 사진 + 질문 + 열린 키워드 페이지와 시·군 허브
export default function ServicePage({ params }: { params: { svc: string } }) {
  const k = key(params.svc); const s = SVC[k];
  if (!s) notFound();
  const pages = OPEN_PAGES.filter((p) => p.service === k);
  const top = pages.filter((p) => p.unit === '시');
  const local = pages.filter((p) => p.unit === '동').slice(0, 60);
  const para = PARA[k];
  const faq = para.qa.map((f) => ({ q: f.q(HERE), a: f.a }));
  const qnas = getQnas().filter((x) => x.service === k).slice(0, 6);
  const shots = casesByTag(k, 3);
  const url = `/service/${encodeURIComponent(k)}/`;
  const others = SVC_ORDER.filter((x) => x !== k);
  const crumbs = [{ name: '홈', path: '/' }, { name: '작업 안내', path: '/service/' }, { name: s.name, path: url }];
  const m = svcMeta(k);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: url }),
        faqJsonLd(faq),
        itemListJsonLd([...top, ...local].map((p) => ({ name: p.kw, path: pageEncodedPath(p) })).concat(CITY_ORDER.map((c) => ({ name: `${PLACES[c].off} ${s.name}`, path: cityEncodedPath(c) })))),
      ]} />
      <PhotoTop photo={pickPhoto(`svc-${k}`, k)} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">{s.name}</h1>
        <p className="page-lead">{s.one}입니다. 주로 {s.rooms}에서 생깁니다.</p>
        <Actions />
      </PhotoTop>

      <div className="wrap ray">
        <article className="ray-article">
          <section data-reveal><h2>{s.name}, 어떤 상황이고 왜 생기나</h2>{para.what.map((t) => <p key={t}>{t}</p>)}</section>
          <section data-reveal><h2>{s.name} 문의 전에 살펴볼 것</h2>{para.check.map((t) => <p key={t}>{t}</p>)}</section>
          <section data-reveal><h2>같이 살피는 곳</h2>{para.pair.map((t) => <p key={t}>{t}</p>)}</section>
        </article>

        {shots.length > 0 && <div className="shots ray-shots">
          {shots.map((c) => <figure key={c.id} data-reveal><div className="ph"><CaseImg id={c.id} /></div><figcaption><b>{c.space}</b>{c.scene}</figcaption></figure>)}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{s.name} 자주 묻는 질문</h2>
          <div className="faq">{faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>

        <section className="ray-rel">
          <h2>{s.name} 지역별 페이지</h2>
          <div className="related">
            {top.length > 0 && <div><h3>시·군</h3><ul>{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            {local.length > 0 && <div><h3>읍·면·동</h3><ul>{local.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            <div><h3>방문 지역</h3><ul>{CITY_ORDER.map((c) => <li key={c}><Link href={cityPath(c)} prefetch={false}>{PLACES[c].off}<IconArrow /></Link></li>)}</ul></div>
            <div><h3>함께 보기</h3><ul>
              {qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}
              {others.map((x) => <li key={x}><Link href={`/service/${x}/`} prefetch={false}>{SVC[x].name}<IconArrow /></Link></li>)}
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{s.short} 작업 문의</h2>
          <p>전화나 문자로 막힌 곳과 증상을 알려 주세요. 현장을 본 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
