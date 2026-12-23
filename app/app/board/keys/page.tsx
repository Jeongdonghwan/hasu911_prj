import type { Metadata } from 'next';
import { CASES, POSTS, boardPath, postPhoto } from '../../../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd, webPageJsonLd } from '../../../../lib/jsonld';
import { BRAND, CONTACT, OLD, SITE_URL, shareMeta } from '../../../../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../../../components/Common';

// 예전 주소 /app/board/keys?boardKey=… — 현장 사례 목록(사진 + 증상별 글 목록). 지어낸 사례 글 없음: 캡션은 사진에 보이는 것만, 촬영 지역은 적지 않는다(source/FACTS.md)
const T = `원주·안동 하수구막힘·고압세척·배관내시경 현장 사례 | ${BRAND}`;
const D = `원주·안동·상주·제천·문경·영주 하수구막힘·고압세척·배관내시경·변기막힘 현장 사례 사진 ${CASES.length}장. 문의 ${CONTACT.phone} ${BRAND}`;
export const metadata: Metadata = {
  title: T, description: D,
  keywords: [BRAND, '하수구막힘', '고압세척', '배관내시경', '변기막힘', '현장 사례', '원주', '안동', '상주', '제천', '문경', '영주'].join(', '),
  alternates: { canonical: OLD.cases },
  ...shareMeta('app-board-keys', `${BRAND} 현장 사례`, { title: T, description: D, url: OLD.cases }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '현장 사례', path: OLD.cases }];

// 증상별 작업 방법 — 게시글(content/board/<번호>.json, /app/board/keys/<번호>). 실제 작업 기록이 아닌 증상 설명 글이라 현장 사진과 구역을 나눈다
const CATS = [...new Set(POSTS.map((x) => x.cat))];
const first = (t: string) => t.split(/(?<=[.?!])\s+/)[0];

export default function Cases() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: T, description: D, path: OLD.cases }),
        {
          '@context': 'https://schema.org', '@type': 'ItemList',
          itemListElement: CASES.map((k, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'ImageObject', contentUrl: `${SITE_URL}/img/${k.id}.webp`, name: k.space, description: k.scene } })),
        },
        itemListJsonLd([...POSTS.map((x) => ({ name: x.title, path: boardPath(x.no) })), { name: '하수구막힘 원인과 배관청소', path: OLD.guide }, { name: '동네 찾기', path: OLD.find }]),
      ]} />
      <PhotoTop photo={pickPhoto('cases')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">하수구막힘·고압세척 현장 사례 사진 {CASES.length}장</h1>
        <p className="page-lead">{BRAND}이 현장에서 찍은 사진입니다. 장비와 작업 모습을 사진에 보이는 대로만 적었습니다.</p>
      </PhotoTop>
      <div className="wrap content">
        <div className="shots" style={{ marginTop: 56 }}>
          {CASES.map((c, i) => (
            <figure key={c.id} data-reveal>
              <div className="ph"><img src={`/img/${c.id}.webp`} alt={`${BRAND} 현장 사진 - ${c.space}`} loading={i < 3 ? 'eager' : 'lazy'} width={c.w} height={c.h} /></div>
              <figcaption><b>{c.space}</b>{c.scene}</figcaption>
            </figure>
          ))}
        </div>
        {POSTS.length > 0 && <section className="sec ex" id="posts">
          <h2 className="area-h">증상별 작업 방법 {POSTS.length}편</h2>
          <p className="prose-p">증상마다 어디가 막힌 것인지, 어떤 장비로 어떻게 작업하는지 적은 글입니다. 위의 현장 사진과는 따로 쓴 글입니다.</p>
          <nav className="ex-nav" aria-label="증상 분류">{CATS.map((c) => <a key={c} href={`#ex-${c}`}>{c} <small>{POSTS.filter((x) => x.cat === c).length}</small></a>)}</nav>
          {CATS.map((c) => (
            <div key={c} id={`ex-${c}`} className="ex-cat">
              <h3>{c}</h3>
              <div className="ex-list">{POSTS.filter((x) => x.cat === c).map((x) => { const k = postPhoto(x); return (
                <a key={x.no} className="post-row" href={boardPath(x.no)}>
                  <img src={`/img/${k.id}.webp`} alt={`${BRAND} 작업 사진 - ${k.space}`} width={k.w} height={k.h} loading="lazy" />
                  <span><b>{x.title}</b><small>{first(x.lead)}</small></span>
                </a>
              ); })}</div>
            </div>
          ))}
        </section>}
        <section className="sec">
          <h2 className="area-h">사진 속 작업이 궁금할 때</h2>
          <ul className="area-list">
            <li><a href={OLD.guide}>하수구막힘 원인과 배관청소로 해결하는 방법</a></li>
            <li><a href={OLD.find}>동네 찾기 — 방문하는 시·군과 읍·면·동</a></li>
          </ul>
        </section>
        <section className="sec">
          <h2 className="area-h">작업 문의</h2>
          <p className="prose-p">전화로 막힌 곳과 증상을 알려 주세요. 현장을 본 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </section>
      </div>
    </main>
  );
}
