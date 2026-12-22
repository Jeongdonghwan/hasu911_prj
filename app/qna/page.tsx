import type { Metadata } from 'next';
import Link from 'next/link';
import { getQnas, qnaPath, qnaEncodedPath } from '../../lib/qna';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { Actions, Crumbs, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';
import { BRAND, CONTACT, shareMeta } from '../../lib/site';

const T = `하수구막힘·싱크대막힘·변기막힘·고압세척 자주 묻는 질문 | ${BRAND}`;
const D = `원주·안동·상주·제천·문경·영주 하수구막힘·싱크대막힘·변기막힘·고압세척·배관내시경 자주 묻는 질문과 답. 문의 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: T, description: D, keywords: [BRAND, '하수구막힘', '싱크대막힘', '변기막힘', '고압세척', '배관내시경', '원주', '안동', '상주', '제천', '문경', '영주'].join(', '), alternates: { canonical: '/qna/' },
  ...shareMeta('qna', `${BRAND} 자주 묻는 질문`, { title: T, description: D, url: '/qna/' }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: '/qna/' }];

export default function QnaHub() {
  const xs = getQnas();
  const groups = SVC_ORDER.map((k) => ({ k, items: xs.filter((x) => x.service === k) })).filter((g) => g.items.length);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        itemListJsonLd(xs.length ? xs.map((x) => ({ name: x.q, path: qnaEncodedPath(x) })) : SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
        ...(xs.length ? [faqJsonLd(xs.slice(0, 10).map((x) => ({ q: x.q, a: x.answer.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') })))] : []),
      ]} />
      <PhotoTop photo={pickPhoto('qna')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">하수구·싱크대·변기 막힘 자주 묻는 질문</h1>
        <p className="page-lead">질문을 누르면 답부터 보입니다. 작업 종류별로 나눴습니다.</p>
      </PhotoTop>
      <div className="wrap content qna-groups">
        {groups.map((g) => (
          <section key={g.k} id={g.k}>
            <h2>{SVC[g.k].name}</h2>
            <ul className="qna-list">{g.items.map((x) => <li key={x.slug}><Link prefetch={false} href={qnaPath(x)}><span>{x.q}<small>{x.description}</small></span><IconArrow /></Link></li>)}</ul>
          </section>
        ))}
        <section className="sec">
          <h2 className="area-h">여기 없는 질문</h2>
          <p className="prose-p">전화나 문자로 물어보시면 됩니다.</p>
          <Actions />
        </section>
      </div>
    </main>
  );
}
