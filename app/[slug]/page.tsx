import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OPEN_PAGES, PLACES, getPage, pagePath, pageEncodedPath, cityPath, cityEncodedPath, dongPath, dongEncodedPath, related, casesFor } from '../../lib/data';
import { ray } from '../../lib/compose';
import { kwJoin, wordsOfSvc } from '../../lib/meta';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../lib/site';
import { Actions, Crumbs, Crumb, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

export const dynamicParams = false;

// 새로 쓴 글(content/pages)이 있고 묶음이 열린 페이지만 생성
export function generateStaticParams() {
  return OPEN_PAGES.length ? OPEN_PAGES.map((p) => ({ slug: p.slug })) : [{ slug: '_none' }]; // 0쪽이면 빌드용 자리표시 — postbuild 가 지운다
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPage(params.slug);
  if (!p) return {};
  const r = ray(p);
  const url = pageEncodedPath(p);
  return {
    title: r.title,
    description: r.description,
    keywords: kwJoin([p.kw, r.svc.name, ...wordsOfSvc(p.service).filter((w) => !/교체|변기설치|정화조/.test(w)).slice(0, 7)], [p.city, ...(p.dong ? [p.dong] : []), PLACES[p.city].admin.split(' ')[0]]),
    alternates: { canonical: url },
    ...shareMeta(p.slug, `${p.kw} - ${BRAND}`, { title: r.title, description: r.description, url }),
  };
}

// 레이 구조(composer-patterns §5-4): 분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 → 번호 절(한 문단) → 사진 → FAQ → 관련 링크 → 최종 수정
// 경로(§5-8): 홈 › 시·군 › 읍·면·동 › 키워드 (시 단위는 홈 › 시·군 › 키워드) — 화면과 JSON-LD 가 같은 배열
export default function KeywordPage({ params }: { params: { slug: string } }) {
  const p = getPage(params.slug);
  if (!p) notFound();
  const r = ray(p);
  const P = PLACES[p.place];
  const rel = related(p);
  const path = pageEncodedPath(p);
  const shots = casesFor(p, 3);
  const crumbs: Crumb[] = [
    { name: '홈', path: '/' },
    { name: p.city, path: cityEncodedPath(p.city), href: cityPath(p.city) },
    ...(p.dong ? [{ name: p.dong, path: dongEncodedPath(p.city, p.dong), href: dongPath(p.city, p.dong) }] : []),
    { name: p.kw, path },
  ];
  const groups = [
    { h: `${P.name} 다른 작업`, items: rel.samePlace.slice(0, 5) },
    { h: p.unit === '동' ? `${p.city} 다른 읍·면·동` : '다른 시·군', items: rel.near.slice(0, 8) },
    { h: p.unit === '동' ? '시·군 단위로 보기' : `${p.city} 읍·면·동`, items: rel.wider.slice(0, 4) },
  ].filter((g) => g.items.length);
  const relList = [
    ...groups.flatMap((g) => g.items).map((x) => ({ name: x.kw, path: pageEncodedPath(x) })),
    { name: `${p.city} 하수구·싱크대·변기 막힘`, path: cityEncodedPath(p.city) },
    { name: r.svc.name, path: `/service/${encodeURIComponent(p.service)}/` },
  ];

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          webPageJsonLd({ name: r.title, description: r.description, path }),
          serviceJsonLd({ name: p.kw, type: r.svc.name, description: r.description, path, area: P.admin }),
          faqJsonLd(r.faq),
          itemListJsonLd(relList),
        ]}
      />

      <PhotoTop photo={pickPhoto(p.slug, p.service)} className="hero">
        <div className="hero-text">
          <Crumbs items={crumbs} />
          <p className="hero-cat">{r.cat}</p>
          <h1 className="ray-h1"><span>{p.kw}</span>{r.h1sub && <>{' '}<span className="hero-sub">{r.h1sub}</span></>}</h1>
          <p className="hero-lead">{r.lead}</p>
          <Actions />
        </div>
      </PhotoTop>

      <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{p.kw} 핵심 요약</h2>
          <p>{r.summary}</p>
          <dl>{r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>

      <div className="wrap ray">
        <article className="ray-article">
          {r.sections.map((x) => (
            <section key={x.h} data-reveal>
              <h2>{x.h}</h2>
              <p>{x.p}</p>
            </section>
          ))}
        </article>

        {shots.length > 0 && <div className="shots ray-shots">
          {shots.map((k) => (
            <figure key={k.id} data-reveal>
              <div className="ph"><img src={`/img/${k.id}.webp`} alt={`${BRAND} 작업 사진 - ${k.space}`} loading="lazy" width={k.w} height={k.h} /></div>
              <figcaption><b>{k.space}</b>{k.scene}</figcaption>
            </figure>
          ))}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{p.kw} 자주 묻는 질문</h2>
          <div className="faq">
            {r.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
        </section>

        <section className="ray-rel">
          <h2>{p.kw} 관련 페이지</h2>
          <div className="related">
            {groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul>{g.items.map((x) => <li key={x.slug}><Link href={pagePath(x)} prefetch={false}>{x.kw}<IconArrow /></Link></li>)}</ul></div>)}
            <div><h3>함께 보기</h3><ul>
              {p.dong && <li><Link href={dongPath(p.city, p.dong)} prefetch={false}>{p.city} {p.dong}<IconArrow /></Link></li>}
              <li><Link href={cityPath(p.city)} prefetch={false}>{PLACES[p.city].off} 읍·면·동<IconArrow /></Link></li>
              <li><Link href={`/service/${p.service}/`} prefetch={false}>{r.svc.name}<IconArrow /></Link></li>
              <li><Link href="/qna/" prefetch={false}>자주 묻는 질문<IconArrow /></Link></li>
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{P.name} 작업 문의</h2>
          <p>전화나 문자로 막힌 곳과 증상을 알려 주세요. 현장을 본 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
