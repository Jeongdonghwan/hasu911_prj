import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { AREAS, BRAND, BUSINESS, CONTACT, UPDATED, shareMeta, tel } from '../../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `원주·안동·상주·영주 하수구업체·하수구막힘 | ${BRAND} 소개`;
const DESC = `${BRAND}은 ${AREAS.join('·')} 하수구막힘·싱크대막힘·변기막힘 방문 업체입니다. 문의 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, keywords: [BRAND, '하수구업체', '하수구막힘', '싱크대막힘', '변기막힘', '고압세척', '배관청소', ...AREAS].join(', '), alternates: { canonical: '/about/' },
  ...shareMeta('about', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }];

// 근거: 사업자등록 내용·현장 사진 21장(source/FACTS.md)
export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PhotoTop photo={pickPhoto('about')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">막힌 하수구·싱크대·변기를 뚫고, 관 속을 내시경으로 확인하고, 고압세척으로 씻어 내는 방문 업체입니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap prose">
          <h2>하는 일</h2>
          <p className="prose-p">사업자등록의 종목은 배관청소입니다. 현장 사진에는 드럼형 관통기, 배관 내시경, 차량에 실은 고압세척 장비를 쓰는 모습과 변기를 들어내고 하는 작업, 맨홀과 오수받이를 열고 하는 작업이 남아 있습니다. 이 사이트의 설명은 그 범위 안에서 적었습니다.</p>
          <h2>작업 방식</h2>
          <p className="prose-p">물이 내려가는 모양을 먼저 보고, 겉에서 알기 어려우면 내시경 카메라를 넣어 관 속을 확인합니다. 가까이 걸린 것은 관통기 케이블로 풀거나 꺼냅니다. 관 벽에 기름때가 두껍게 붙었거나 건물 밖 관이 막혔으면 고압세척 호스를 넣어 씻습니다. 끝나면 물을 흘려 빠지는 속도를 봅니다.</p>
          <h2>사업자 정보와 연락처</h2>
          <table className="apt-table">
            <tbody>
              <tr><th>상호</th><td>{BUSINESS.name}</td></tr>
              <tr><th>대표</th><td>{BUSINESS.owner}</td></tr>
              <tr><th>사업자등록번호</th><td>{BUSINESS.regNo}</td></tr>
              <tr><th>업태 · 종목</th><td>{BUSINESS.type}</td></tr>
              <tr><th>사업장</th><td>{BUSINESS.region} {BUSINESS.locality} {BUSINESS.streetAddress} ({BUSINESS.dong})</td></tr>
              <tr><th>전화</th><td><a href={tel}>{CONTACT.phone}</a></td></tr>
            </tbody>
          </table>
          <p className="prose-p"><Link href="/service/" prefetch={false}>작업 종류</Link> · <Link href="/area/" prefetch={false}>방문 지역</Link> · <Link href="/cases/" prefetch={false}>작업 사진</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link></p>
          <h2>이 사이트의 정보</h2>
          <p className="prose-p">지역 페이지에 적은 세대 수는 행정안전부 주민등록 세대 현황에서, 아파트 사용승인 연도와 단지 세대 수는 K-apt 공동주택관리정보시스템 단지 기본정보에서 가져왔습니다. 금액은 막힌 자리와 필요한 작업에 따라 달라 사이트에 적지 않았습니다. 사진은 모두 업체가 현장에서 찍은 것이고, 촬영 지역은 적지 않았습니다.</p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
