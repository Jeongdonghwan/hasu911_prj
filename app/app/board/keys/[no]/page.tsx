import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { POSTS, boardPath, postPhoto } from '../../../../../lib/data';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, webPageJsonLd } from '../../../../../lib/jsonld';
import { BRAND, OLD, kwTitle, shareMeta } from '../../../../../lib/site';
import { Actions, Crumbs, IconArrow, JsonLd } from '../../../../../components/Common';

export const dynamicParams = false;
// 현장 사례 게시글 — /app/board/keys/<번호>(끝 / 없음). content/board/<번호>.json 이 있고 공개 값이 true 인 번호만. 0편이면 빌드용 자리표시(_none) — postbuild 가 지운다.
// 실제 작업 기록이 아니라 증상 설명 글이다: 날짜·지역·손님을 적지 않고, 사진은 다른 현장 사진이라고 밝힌다
export const generateStaticParams = () => (POSTS.length ? POSTS.map((p) => String(p.no)) : ['_none']).map((no) => ({ no }));
const find = (no: string) => POSTS.find((p) => String(p.no) === no);

export function generateMetadata({ params }: { params: { no: string } }): Metadata {
  const p = find(params.no);
  if (!p) return {};
  const title = kwTitle(p.title, ''), url = boardPath(p.no);   // `{제목} | 상호` 가 40자를 넘으면 상호 없이
  return { title, description: p.desc, keywords: [BRAND, p.cat, '현장 사례'].join(', '), alternates: { canonical: url },
    ...shareMeta(`app-board-keys-${p.no}`, `${p.title} - ${BRAND}`, { title, description: p.desc, url }) };
}

export default function PostPage({ params }: { params: { no: string } }) {
  const p = find(params.no);
  if (!p) notFound();
  const i = POSTS.indexOf(p), prev = POSTS[i - 1], next = POSTS[i + 1];
  const same = POSTS.filter((x) => x.cat === p.cat && x !== p);
  const url = boardPath(p.no), k = postPhoto(p);
  const crumbs = [{ name: '홈', path: '/' }, { name: '현장 사례', path: OLD.cases }, { name: p.title, path: url }];
  const rel = [...same, ...[prev, next].filter((x) => x && !same.includes(x))];
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: kwTitle(p.title, ''), description: p.desc, path: url }),
        faqJsonLd(p.faq),
        itemListJsonLd([...rel.map((x) => ({ name: x.title, path: boardPath(x.no) })), { name: '현장 사례', path: OLD.cases }]),
      ]} />
      <div className="wrap post">
        <header className="post-head">
          <Crumbs items={crumbs} />
          <p className="post-cat">{p.cat}</p>
          <h1>{p.title}</h1>
          <p className="post-lead">{p.lead}</p>
        </header>
        <figure className="post-fig">
          <img src={`/img/${k.id}.webp`} alt={`${BRAND} 작업 사진 - ${k.space}`} width={k.w} height={k.h} />
          <figcaption>{`${BRAND}이 다른 현장에서 찍은 작업 사진입니다.`}</figcaption>
        </figure>
        <article className="ray-article">
          {p.sections.map((x) => <section key={x.h}><h2>{x.h}</h2><p>{x.p}</p></section>)}
        </article>
        <section className="ray-faq" id="faq">
          <h2>{p.cat} 자주 묻는 질문</h2>
          <div className="faq">{p.faq.map((f) => <details key={f.q} open><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>
        <p className="x-updated">최종 수정 <time dateTime="0000-00-00">0000-00-00</time></p>
        <nav className="post-nav" aria-label="글 이동">
          {prev ? <a href={boardPath(prev.no)}><small>이전 글</small>{prev.title}</a> : <span />}
          <a href={OLD.cases} className="post-list">목록으로</a>
          {next ? <a href={boardPath(next.no)}><small>다음 글</small>{next.title}</a> : <span />}
        </nav>
        {same.length > 0 && <section className="ray-rel">
          <h2>{p.cat} 다른 글</h2>
          <div className="related"><div><ul>{same.map((x) => <li key={x.no}><a href={boardPath(x.no)}>{x.title}<IconArrow /></a></li>)}</ul></div></div>
        </section>}
      </div>
      <section className="closing">
        <div className="wrap">
          <h2>막힌 곳과 증상을 알려 주세요</h2>
          <p>전화로 건물 종류와 막힌 배수구를 말씀해 주시면 방문 시간을 정합니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
