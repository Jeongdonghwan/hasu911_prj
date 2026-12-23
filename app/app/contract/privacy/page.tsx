import type { Metadata } from 'next';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, webPageJsonLd } from '../../../../lib/jsonld';
import { BRAND, CONTACT, OLD, shareMeta } from '../../../../lib/site';
import { Actions, CaseImg, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../../../components/Common';

// 예전 주소 /app/contract/privacy — 글자 그대로 살린다(TEST-RISENERGY.md). 내용은 배관청소 비용이 달라지는 이유와 작업 순서.
// 금액은 업체에 확인하지 않아 한 줄도 적지 않았다 — 사용자가 금액을 주면 '비용이 달라지는 다섯 가지' 아래에 표로 넣는다.
const T = `영주·봉화 배관청소 비용이 달라지는 이유와 작업 순서 | ${BRAND}`;
const D = `배관청소·하수구막힘 비용이 달라지는 다섯 가지 이유와 문의부터 확인까지 작업 순서. 영주·봉화·예천 방문. 문의 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: T, description: D,
  keywords: [BRAND, '배관청소 비용', '하수구막힘 비용', '고압세척 비용', '배관청소', '영주', '원주', '안동'].join(', '),
  alternates: { canonical: OLD.privacy },
  ...shareMeta('app-contract-privacy', `배관청소 비용과 작업 순서 - ${BRAND}`, { title: T, description: D, url: OLD.privacy }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '배관청소 비용과 작업 순서', path: OLD.privacy }];

const WHY = [
  { h: '배관청소 비용이 현장마다 다른 까닭', p: '배관청소 비용은 같은 싱크대 막힘이라도 집마다 다르게 나옵니다. 눈에 보이는 증상은 같아도 관 속 사정이 다르기 때문입니다. 한 집은 배수호스 바로 뒤에 기름 덩어리가 걸려 있고, 다른 집은 벽 속 가로 관 몇 미터가 통째로 좁아져 있어요. 앞의 경우는 케이블을 짧게 넣는 일로 끝나고, 뒤의 경우는 긴 구간을 씻어야 합니다. 그래서 전화로는 금액을 잘라 말하지 않고, 현장에서 막힌 자리를 확인한 다음에 말씀드립니다.' },
  { h: '첫째, 막힌 자리가 어디인가', p: '세대 안 배수구 가까이에서 막혔는지, 건물 밖으로 나가는 관에서 막혔는지에 따라 작업 크기가 달라집니다. 실내 한 곳은 그 배수구로 장비를 넣어 풀 수 있습니다. 건물 밖 관은 오수받이나 맨홀 뚜껑을 열고, 고인 물이 있으면 펌프로 빼낸 뒤에야 관 입구가 보여요. 막힌 곳이 깊을수록 케이블과 호스가 지나가야 할 길이도 늘어납니다.' },
  { h: '둘째, 무엇이 막았는가', p: '휴지나 머리카락처럼 부서지고 감기는 것은 관통기로 비교적 쉽게 풀립니다. 오래 굳은 기름층이나 시멘트 찌꺼기, 관 속에 걸린 딱딱한 물건은 사정이 달라요. 굳은 층은 벽까지 씻어 내야 하고, 물건은 밀어 넣지 않고 꺼내야 뒤탈이 없습니다. 흙이 계속 들어오는 관이라면 청소가 아니라 관을 손보는 일이 됩니다.' },
  { h: '셋째, 어떤 장비까지 쓰는가', p: '관통기만으로 끝나는 작업과 고압세척까지 가는 작업은 드는 품이 다릅니다. 세척은 차량에 실은 장비를 돌리고 호스를 건물 안이나 맨홀까지 끌어와야 합니다. 막힌 자리를 짐작하기 어려울 때는 배관 내시경으로 관 속을 먼저 보는데, 이 확인이 들어가느냐도 금액에 반영돼요. 어떤 장비가 왜 필요한지는 작업 전에 말씀드립니다.' },
  { h: '넷째, 관에 닿는 길', p: '장비를 넣을 입구가 바로 열려 있는지도 따집니다. 변기 속 굽은 물길에 물건이 끼어 꺼낼 수 없으면 변기를 들어내고 바닥 배수구 쪽에서 작업합니다. 싱크대 하부장 안이 좁거나 배수구 덮개가 고정돼 있으면 그것을 푸는 일이 먼저예요. 바깥 관은 뚜껑이 흙이나 포장에 덮여 있지 않은지에 따라 준비가 달라집니다.' },
  { h: '다섯째, 건물과 구간의 길이', p: '단독주택은 집 안에서 마당 오수받이까지, 다시 도로 쪽 관까지 구간이 나뉩니다. 상가 주방은 기름 양이 많아 바닥 트렌치와 거름통부터 비워야 뒤쪽 관을 볼 수 있습니다. 아파트 세대는 세대 안 가로 관까지가 세대의 몫이고, 위아래가 함께 쓰는 세로 관은 관리사무소와 먼저 이야기할 부분이에요. 씻어야 할 구간이 길어질수록 작업도 커집니다.' },
];
const FLOW = [
  { t: '전화 문의', d: '건물 종류와 층, 물이 안 빠지는 배수구, 언제부터 그랬는지를 여쭙니다. 약품을 부었는지도 이때 알려 주세요.' },
  { t: '방문해서 확인', d: '물을 흘려 빠지는 모양을 보고 배수구와 트랩, 바깥 오수받이를 차례로 살핍니다. 필요하면 내시경을 넣습니다.' },
  { t: '방법과 금액 안내', d: '막힌 자리와 원인, 쓸 장비를 설명하고 금액을 말씀드립니다. 듣고 나서 맡기지 않으셔도 됩니다.' },
  { t: '작업', d: '동의하신 범위 안에서 뚫거나 씻습니다. 하다가 범위가 달라질 사정이 보이면 멈추고 먼저 말씀드립니다.' },
  { t: '물 흘려 확인', d: '물을 넉넉히 틀어 빠지는 속도를 함께 봅니다. 주변을 정리하고 마칩니다.' },
];
const FAQ = [
  { q: '전화로 대략의 금액이라도 알 수 있나요?', a: '전화만으로는 금액을 정해 말씀드리지 않습니다. 같은 증상이어도 막힌 자리와 원인에 따라 작업이 크게 달라지기 때문입니다. 증상을 자세히 알려 주시면 어떤 작업이 될 가능성이 높은지는 설명해 드려요. 금액은 현장을 본 뒤 작업 전에 말씀드립니다.' },
  { q: '확인만 하고 작업을 맡기지 않아도 되나요?', a: '금액을 들으신 뒤 맡길지 말지는 손님이 정하십니다. 설명을 듣고 생각할 시간이 필요하면 그렇게 말씀해 주세요. 작업은 동의하신 다음에만 시작합니다.' },
  { q: '작업하다가 금액이 달라질 수도 있나요?', a: '처음 본 것과 다른 사정이 관 속에서 드러나면 달라질 수 있습니다. 예를 들어 덩어리 하나인 줄 알았는데 뒤쪽 관 전체가 좁아져 있는 경우입니다. 그럴 때는 작업을 멈추고 무엇이 달라졌는지 먼저 설명드려요. 동의 없이 범위를 넓히지 않습니다.' },
  { q: '뚫는 작업과 고압세척 가운데 무엇을 해야 하는지 어떻게 정하나요?', a: '관 속 상태를 보고 정합니다. 한 자리에 걸린 덩어리는 뚫는 것으로 충분하고, 벽에 층이 두껍게 낀 관은 씻어야 다시 막히는 간격이 길어져요. 겉으로 가리기 어려우면 내시경으로 확인한 뒤 말씀드립니다.' },
];

export default function Cost() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: T, description: D, path: OLD.privacy }),
        faqJsonLd(FAQ),
        itemListJsonLd([{ name: '하수구막힘 원인과 배관청소', path: OLD.guide }, { name: '동네 찾기', path: OLD.find }, { name: '현장 사례', path: OLD.cases }]),
      ]} />
      <PhotoTop photo={pickPhoto('privacy')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">배관청소 비용이 달라지는 이유와 작업 순서</h1>
        <p className="page-lead">배관청소와 하수구막힘 작업의 금액은 막힌 자리, 막은 것, 쓰는 장비, 관에 닿는 길, 구간의 길이에 따라 달라집니다. {BRAND}은 현장을 확인한 뒤 작업 전에 금액을 말씀드립니다.</p>
        <Actions />
      </PhotoTop>
      <div className="wrap ray">
        <article className="ray-article">
          {WHY.map((x) => <section key={x.h} data-reveal><h2>{x.h}</h2><p>{x.p}</p></section>)}
          <section data-reveal>
            <h2>배관청소 작업 순서</h2>
            {FLOW.map((x, i) => <p key={x.t}><b>{i + 1}. {x.t}</b> — {x.d}</p>)}
          </section>
        </article>
        <div className="shots ray-shots">
          {['w001', 'w002', 'w008'].map((id) => <figure key={id} data-reveal><div className="ph"><CaseImg id={id} /></div></figure>)}
        </div>
        <section className="ray-faq" id="faq">
          <h2>배관청소 비용 자주 묻는 질문</h2>
          <div className="faq">{FAQ.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>
        <section className="ray-rel">
          <h2>이어서 보기</h2>
          <ul className="area-list">
            <li><a href={OLD.guide}>하수구막힘 원인과 배관청소로 해결하는 방법</a></li>
            <li><a href={OLD.find}>동네 찾기 — 방문하는 시·군과 읍·면·동</a></li>
            <li><a href={OLD.cases}>현장 사례 — 작업 사진</a></li>
          </ul>
        </section>
      </div>
      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>증상을 알려 주시면 방문 시간을 정합니다</h2>
          <p>금액은 현장에서 막힌 자리와 방법을 확인한 다음 작업 전에 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
