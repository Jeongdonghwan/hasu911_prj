import type { Metadata } from 'next';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, webPageJsonLd } from '../../../../lib/jsonld';
import { AREAS, BRAND, CONTACT, OLD, shareMeta } from '../../../../lib/site';
import { Actions, CaseImg, Crumbs, JsonLd, PhotoTop, pickPhoto } from '../../../../components/Common';

// 예전 주소 /app/klass/17324 — 글자 그대로 살린다(TEST-RISENERGY.md). 업종 공통 지식 글. 업체 사실은 source/FACTS.md(관통기·내시경·고압세척·맨홀 작업)만
const T = `하수구막힘 원인과 배관청소로 해결하는 방법 | ${BRAND}`; // 지역 이름은 시 페이지와 겹쳐 뺐다(2026-12-23 결정)
const D = `하수구막힘 원인 네 가지와 관통기·배관내시경·고압세척 배관청소 방법. 영주·제천·문경 방문. 문의 ${CONTACT.phone} ${BRAND}`;
export const metadata: Metadata = {
  title: T, description: D,
  keywords: [BRAND, '하수구막힘', '배관청소', '고압세척', '배관내시경', '하수구청소', ...AREAS.slice(0, 6)].join(', '),
  alternates: { canonical: OLD.guide },
  ...shareMeta('app-klass-17324', `하수구막힘 원인과 배관청소 - ${BRAND}`, { title: T, description: D, url: OLD.guide }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '하수구막힘 원인과 배관청소', path: OLD.guide }];

const SECTIONS = [
  { h: '하수구막힘 원인 네 가지', p: '하수구가 막히는 까닭은 크게 넷으로 나뉩니다. 첫째는 기름입니다. 설거지물에 섞여 내려간 기름은 관 안에서 식으며 벽에 달라붙고, 그 위에 음식물 찌꺼기가 얹혀 물길을 좁힙니다. 둘째는 머리카락과 비누 찌꺼기로, 욕실 바닥 배수구 아래에서 엉겨 덩어리가 됩니다. 셋째는 물에 풀리지 않는 물건입니다. 물티슈나 칫솔, 뚜껑 같은 것이 굽은 자리에 걸리면 그 뒤로 휴지가 쌓여요. 넷째는 관 자체의 문제로, 오래된 관이 내려앉거나 깨져 흙이 들어온 경우입니다.' },
  { h: '한 곳만 느린지, 여러 곳이 같이 느린지', p: '막힌 자리는 증상이 나타나는 범위로 가늠합니다. 싱크대 하나만 물이 고인다면 그 아래 배수호스나 가까운 가로 관을 먼저 봅니다. 주방과 욕실, 세탁실이 함께 느려졌다면 각 배수구의 물이 합쳐진 뒤쪽 관이 좁아진 것입니다. 세탁기를 돌릴 때 욕실 바닥으로 물이 올라오는 역류도 같은 원리예요. 단독주택은 마당 오수받이 뚜껑을 열어 보면 답이 빨리 나옵니다. 받이에 물이 차 있으면 집 밖으로 나가는 관, 비어 있으면 집 안 구간이 막힌 것입니다.' },
  { h: '배관청소는 뚫기와 씻기로 나뉜다', p: '배관청소라고 부르는 작업에는 성격이 다른 두 가지가 들어 있습니다. 뚫기는 걸린 덩어리에 구멍을 내거나 감아 꺼내 물길을 여는 일이고, 드럼에 감긴 케이블을 돌려 넣는 관통기를 씁니다. 씻기는 고압세척으로, 차량에 실은 장비의 물줄기를 호스 끝에서 쏘아 관 벽에 붙은 기름층과 찌꺼기를 벗겨 냅니다. 휴지 뭉치처럼 한 자리에 걸린 것은 뚫기로 끝나요. 기름이 관 벽 전체에 두껍게 낀 경우는 구멍만 내면 그 자리에 다시 쌓이므로 씻는 작업까지 해야 오래갑니다.' },
  { h: '배관 내시경으로 관 속을 확인하는 때', p: '겉에서 보아 막힌 자리를 짐작하기 어렵거나 같은 곳이 되풀이해 막힐 때는 배관 내시경을 넣습니다. 케이블 끝의 카메라가 비추는 관 속이 모니터에 그대로 나옵니다. 기름층이 얼마나 두꺼운지, 물건이 걸려 있는지, 관이 깨지거나 어긋났는지를 눈으로 가릴 수 있어요. 관이 망가진 경우는 청소로 풀리지 않으므로 이 확인이 작업 방법을 정하는 기준이 됩니다. 작업을 마친 다음 다시 넣어 벽이 얼마나 드러났는지 보기도 합니다.' },
  { h: '집 밖 오수받이와 맨홀에서 하는 작업', p: '실내 배수구에서 케이블이 닿지 않는 깊이는 건물 밖에서 들어갑니다. 마당의 오수받이나 도로 쪽 맨홀 뚜껑을 열고, 물이 차 있으면 펌프로 먼저 빼낸 뒤 관 입구를 찾습니다. 여기서 집 쪽으로, 또는 도로 쪽으로 호스나 케이블을 넣어 막힌 구간을 풉니다. 흙과 모래가 가라앉은 받이는 바닥에 쌓인 것부터 걷어 내야 관 입구가 보여요. 여러 집이 관 하나를 같이 쓰는 골목에서는 이웃집 배수 사정도 함께 살핍니다.' },
  { h: '약품과 철사, 직접 해 볼 때 조심할 것', p: '배수구 덮개와 트랩에 걸린 머리카락을 걷어 내는 정도는 직접 하셔도 됩니다. 뜨거운 물을 붓는 방법은 막 생긴 기름때에는 조금 듣지만 굳은 층에는 효과가 없습니다. 약품은 고인 물에 섞인 채 남으면 나중에 작업할 때 튈 수 있어서, 부었다면 방문 전에 꼭 알려 주셔야 해요. 옷걸이 철사를 깊이 넣으면 굽은 자리에서 관을 긁거나 철사가 걸려 빠지지 않는 일이 생깁니다. 물이 전혀 내려가지 않는다면 물 사용을 멈추고 그대로 두는 편이 낫습니다.' },
  { h: '문의할 때 알려 주시면 좋은 것', p: `전화로는 네 가지를 여쭙니다. 건물이 주택인지 아파트인지 상가인지, 어느 배수구에서 물이 안 빠지는지, 언제부터 그랬는지, 전에 같은 자리를 뚫은 적이 있는지입니다. 물이 고인 배수구와 싱크대 아래, 마당 뚜껑이 어떤 모습인지 말씀해 주시면 챙길 장비를 가늠하기 쉽습니다. ${BRAND}은 현장에서 막힌 자리와 방법을 확인한 다음 금액을 말씀드리고, 동의하신 뒤에 작업을 시작합니다. 방문하는 시·군과 읍·면·동은 동네 찾기에서 볼 수 있습니다.` },
];
const FAQ = [
  { q: '뚫은 지 얼마 안 됐는데 하수구가 또 막히는 이유는 무엇인가요?', a: '관 벽에 붙은 기름층이 그대로 남아 있기 때문인 경우가 많습니다. 구멍만 낸 자리는 둘레가 거칠어서 찌꺼기가 다시 걸리기 쉽습니다. 내시경으로 벽 상태를 본 뒤 고압세척으로 씻어 내면 간격이 길어집니다. 관이 내려앉아 물이 고이는 구간이 있다면 청소만으로는 되풀이됩니다.' },
  { q: '고압세척은 모든 막힘에 필요한가요?', a: '고압세척이 모든 막힘에 필요한 것은 아닙니다. 휴지나 머리카락처럼 한 자리에 걸린 것은 관통기로 풀고 물을 흘려 확인하면 끝납니다. 기름이 넓은 구간에 두껍게 끼었거나 흙과 모래가 쌓인 바깥 관에서 세척이 필요해요. 어느 쪽인지는 현장에서 관 상태를 보고 말씀드립니다.' },
  { q: '아파트 하수구가 막히면 누구에게 먼저 알려야 하나요?', a: '세대 안 배수구 한 곳만 막혔다면 세대에서 바로 문의하시면 됩니다. 위아래 세대가 함께 쓰는 세로 공용 관이 원인으로 보일 때는 관리사무소에 먼저 알리는 것이 순서입니다. 여러 세대에서 같은 때에 물이 올라온다면 공용 관 쪽일 가능성이 높습니다.' },
  { q: '배수구 냄새도 배관청소로 없어지나요?', a: '냄새의 원인이 관 속 찌꺼기라면 씻어 내는 것으로 줄어듭니다. 트랩에 고여 있어야 할 물이 말라서 올라오는 냄새는 물을 부어 채우면 멎어요. 두 경우는 대처가 달라서 어느 배수구에서 언제 냄새가 나는지부터 확인합니다.' },
];

export default function Guide() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: T, description: D, path: OLD.guide }),
        faqJsonLd(FAQ),
        itemListJsonLd([{ name: '동네 찾기', path: OLD.find }, { name: '현장 사례', path: OLD.cases }]),
      ]} />
      <PhotoTop photo={pickPhoto('guide')} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title">하수구막힘 원인과 배관청소로 해결하는 방법</h1>
        <p className="page-lead">물이 느려지는 까닭은 기름, 머리카락, 걸린 물건, 망가진 관 가운데 하나입니다. 원인에 따라 관통기로 뚫을지, 고압세척으로 씻을지, 내시경으로 먼저 볼지가 달라집니다.</p>
        <Actions />
      </PhotoTop>
      <div className="wrap ray">
        <article className="ray-article">
          {SECTIONS.map((x) => <section key={x.h} data-reveal><h2>{x.h}</h2><p>{x.p}</p></section>)}
        </article>
        <div className="shots ray-shots">
          {['w012', 'w003', 'w005'].map((id) => <figure key={id} data-reveal><div className="ph"><CaseImg id={id} /></div></figure>)}
        </div>
        <section className="ray-faq" id="faq">
          <h2>하수구막힘과 배관청소 자주 묻는 질문</h2>
          <div className="faq">{FAQ.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>
        <section className="ray-rel">
          <h2>이어서 보기</h2>
          <ul className="area-list">
            <li><a href={OLD.find}>동네 찾기 — 방문하는 시·군과 읍·면·동</a></li>
            <li><a href={OLD.privacy}>배관청소 비용이 달라지는 이유와 작업 순서</a></li>
            <li><a href={OLD.cases}>현장 사례 — 작업 사진</a></li>
          </ul>
        </section>
      </div>
      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>막힌 곳과 증상을 알려 주세요</h2>
          <p>전화로 건물 종류와 막힌 배수구를 말씀해 주시면 방문 시간을 정합니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
