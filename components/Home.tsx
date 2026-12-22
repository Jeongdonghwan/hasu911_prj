// 홈 — 구역 순서는 시안 B(질문·답 첫 화면 → 질문 말풍선+전화 띠 → 색 카드+네 칸 → 작업 카드 → 증상별 원인·작업 → 어두운 사진 띠 → 현장 사진 → 비용 요인·순서 → 지역 → FAQ → 마무리).
// 모양(색·글꼴·정렬·칸)은 이 사이트 것. 문장은 source/FACTS.md 의 사실(사진으로 확인된 장비·작업)과 업종 공통 지식만 — 숫자·보장·영업 시간 표현 없음.
import Link from 'next/link';
import { CASES, CITY_ORDER, OPEN_PAGES, PLACES, cityPath, dongPath, dongsOf, pagePath, pageEncodedPath, cityEncodedPath, svcEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER } from '../lib/svc';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, CONTACT, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { CaseImg, HeroCta, IconArrow, JsonLd, casesByTag } from './Common';

const num = (n: number) => n.toLocaleString('ko-KR');
const Hd = ({ t, s }: { t: React.ReactNode; s: string }) => <header className="hs-hd" data-reveal><h2>{t}</h2><p>{s}</p></header>;

const QA = [
  { q: '어디가 막혔는지 모르겠어요', a: '배관 내시경으로 관 속을 화면으로 봅니다' },
  { q: '뚫었는데 물이 여전히 느려요', a: '고압세척으로 관 벽에 붙은 것을 씻어 냅니다' },
  { q: '집 밖 관이 막힌 것 같아요', a: '맨홀과 오수받이를 열고 작업합니다' },
];
// 말풍선 — 아래 FAQ 와 다른 질문(한 페이지 안에 같은 문장을 두 번 쓰지 않는다)
const ASK = [
  { q: '전화하면 무엇부터 물어보나요?', a: '막힌 곳이 주방인지 화장실인지, 건물이 주택인지 아파트인지 상가인지, 언제부터 그랬는지를 여쭙니다.' },
  { q: '사진을 보내면 도움이 되나요?', a: '물이 고인 배수구와 싱크대 아래, 마당 오수받이 뚜껑 사진이 있으면 챙길 장비를 가늠하기 쉽습니다.' },
  { q: '오기 전에 해 둘 일이 있나요?', a: '물 사용을 멈추고 배수구 둘레의 물건을 치워 두시면 됩니다. 약품을 부었다면 꼭 알려 주세요.' },
];
const KEEP = [
  { t: '관통기', d: '케이블 끝 날로 걸린 덩어리를 부수거나 감아 냅니다' },
  { t: '배관 내시경', d: '관 속을 모니터에 띄워 막힌 자리를 봅니다' },
  { t: '고압세척', d: '차량에 실은 호스로 관 벽의 기름때를 씻습니다' },
  { t: '맨홀·오수받이', d: '건물 밖 뚜껑을 열고 바깥 관부터 살핍니다' },
];
const SYMPTOMS = [
  { tag: '싱크대', t: '싱크대 물이 차올랐다가 천천히 빠진다', why: '설거지물의 기름이 식으면서 배수호스와 그 뒤 관 안쪽에 굳어 물길이 좁아진 경우가 많습니다.', how: '하부장 안 호스를 풀어 상태를 보고, 뒤쪽 관에 낀 덩어리를 관통기로 긁어 냅니다.' },
  { tag: '변기', t: '변기 물이 올라왔다가 한참 뒤에 내려간다', why: '휴지 뭉치나 물에 풀리지 않는 물건이 변기 속 굽은 물길에 걸려 있을 때 나타납니다.', how: '풀리는 것이면 밀어 내고, 물건이면 꺼냅니다. 꺼낼 수 없으면 변기를 들어내 바닥 배수구 쪽에서 작업합니다.' },
  { tag: '욕실', t: '샤워할 때 욕실 바닥에 물이 고인다', why: '머리카락이 비누 찌꺼기와 엉겨 바닥 배수구 아래 트랩에 쌓인 것이 흔한 원인입니다.', how: '덮개와 트랩을 들어내 엉긴 것을 꺼내고, 그래도 느리면 뒤쪽 관에 케이블을 넣습니다.' },
  { tag: '역류', t: '세탁기를 돌리면 다른 배수구로 물이 올라온다', why: '여러 배수구가 합쳐지는 관의 뒤쪽이 막혀, 한꺼번에 내려간 물이 가까운 배수구로 되돌아오는 것입니다.', how: '올라온 자리가 아니라 합쳐진 뒤의 관을 찾아 뚫습니다. 건물 밖 오수받이에 물이 차 있는지도 함께 봅니다.' },
  { tag: '악취', t: '물은 잘 빠지는데 냄새가 올라온다', why: '트랩에 고여 있어야 할 물이 말랐거나, 관 벽에 붙은 찌꺼기가 썩으면서 냄새가 나는 경우입니다.', how: '냄새가 나는 배수구를 가려 트랩 상태를 보고, 관 속이 원인이면 씻어 냅니다.' },
  { tag: '고압세척', t: '뚫고 나서 얼마 뒤 같은 자리가 또 막힌다', why: '구멍만 내고 관 벽의 기름때가 남으면 그 위에 찌꺼기가 다시 붙습니다. 관이 내려앉았거나 깨진 경우도 있습니다.', how: '내시경으로 관 상태를 확인하고, 때가 두껍게 남아 있으면 고압세척으로 벽까지 씻습니다.' },
];
const COST = [
  { t: '막힌 자리', d: '세대 안 배수구인지, 건물 밖 관과 맨홀인지에 따라 작업 범위가 달라집니다.' },
  { t: '막은 것', d: '기름때·머리카락·휴지인지, 물건이나 굳은 덩어리인지에 따라 방법이 달라집니다.' },
  { t: '쓰는 장비', d: '관통기로 끝나는지, 내시경 확인이나 고압세척까지 필요한지를 봅니다.' },
  { t: '들어가는 길', d: '변기를 들어내야 하는지, 맨홀을 열어야 하는지처럼 관에 닿는 길을 따집니다.' },
];
const FLOW = [
  { t: '전화 문의', d: '막힌 곳과 증상, 건물 종류와 주소를 듣습니다.' },
  { t: '현장 확인', d: '물이 빠지는 모양과 배수구, 바깥 오수받이를 살핍니다.' },
  { t: '금액 안내 뒤 작업', d: '방법과 금액을 말씀드리고 동의하시면 시작합니다.' },
  { t: '물 흘려 확인', d: '물을 틀어 빠지는 속도를 함께 보고 정리합니다.' },
];
export const FAQ = [
  { q: '하수구가 막혔을 때 약품을 부어도 되나요?', a: '권하지 않습니다. 약품은 가벼운 기름때에는 듣지만 굳은 덩어리나 물건에는 듣지 않습니다. 고인 물에 약품이 섞여 있으면 작업할 때 튈 수 있으니 부었다면 미리 알려 주세요.' },
  { q: '뚫는 작업과 고압세척은 무엇이 다른가요?', a: '뚫는 작업은 걸린 덩어리에 구멍을 내 물길을 여는 일입니다. 고압세척은 물줄기로 관 벽에 붙은 기름과 찌꺼기를 씻어 내는 일입니다. 어느 쪽이 맞는지는 관 속 상태를 보고 정합니다.' },
  { q: '배관 내시경은 언제 쓰나요?', a: '막힌 자리를 겉에서 짐작하기 어렵거나 같은 곳이 되풀이해 막힐 때 씁니다. 카메라가 달린 케이블을 관에 넣어 모니터로 속을 봅니다. 관이 깨졌는지, 무엇이 걸렸는지를 눈으로 확인할 수 있습니다.' },
  { q: '변기는 꼭 들어내야 하나요?', a: '아닙니다. 대부분은 변기를 그대로 두고 작업합니다. 딱딱한 물건이 굽은 물길 안쪽에 끼어 꺼낼 수 없을 때만 들어냅니다.' },
  { q: '아파트도 작업하나요?', a: '네, 세대 안 배수구와 세대 배관을 작업합니다. 여러 세대가 같이 쓰는 공용 관이 원인으로 보이면 관리사무소에 먼저 알리는 것이 순서입니다.' },
  { q: '금액은 언제 알 수 있나요?', a: '현장을 확인한 뒤에 알려 드립니다. 막힌 자리와 원인, 필요한 장비에 따라 달라지기 때문입니다. 작업은 금액을 들으신 다음에 시작합니다.' },
];

export function Home() {
  const open = OPEN_PAGES.filter((p) => p.unit === '시');
  const svcLink = (k: string) => open.find((p) => p.service === k);
  const shots = casesByTag('top', 6);
  const qnas = getQnas().slice(0, 8);
  const list = [
    ...OPEN_PAGES.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })),
    ...CITY_ORDER.map((c) => ({ name: `${c} 하수구막힘`, path: cityEncodedPath(c) })),
    ...SVC_ORDER.map((k) => ({ name: SVC[k].name, path: svcEncodedPath(k) })),
  ];

  return (
    <main>
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(list)]} />

      <section className="hs-top">
        <div className="wrap hs-top-in">
          <div className="hs-tx">
            <p className="hs-say">물이 안 내려갈 때, 막힌 자리부터 찾습니다</p>
            <h1 className="hs-h1"><span>원주·안동·상주·제천 하수구막힘·싱크대막힘·변기막힘</span>{' '}<span className="hero-sub">화면으로 <em>확인하고</em> 뚫습니다</span></h1>
            <ul className="hs-qa">
              {QA.map((x, i) => <li key={x.q}><i>Q{i + 1}</i><span><small>{x.q}</small><strong>{x.a}</strong></span></li>)}
            </ul>
            <HeroCta />
          </div>
          <figure className="hs-ph">
            <CaseImg id="w004" lazy={false} />
            <figcaption>{CASES.find((c) => c.id === 'w004')?.space}</figcaption>
          </figure>
        </div>
      </section>

      <section className="hs">
        <div className="wrap">
          <Hd t="전화하기 전에 궁금한 것" s="증상을 정확히 몰라도 괜찮습니다. 보이는 대로 말씀해 주시면 됩니다." />
          <ul className="hs-ask" data-reveal>
            {ASK.map((f) => <li key={f.q}><b>{f.q}</b><span>{f.a}</span></li>)}
          </ul>
          <a className="hs-tel" href={tel} data-reveal>
            <span>막힌 곳과 증상을 듣고 방문 시간을 정합니다</span>
            <b>{CONTACT.phone}</b>
          </a>
        </div>
      </section>

      <section className="hs hs-mist">
        <div className="wrap">
          <div className="hs-card" data-reveal>
            <CaseImg id="w003" />
            <div>
              <p>관 속을 <em>화면으로</em> 보고,<br />맞는 장비를 고르고,<br />물을 흘려 다시 봅니다.</p>
              <small>{BRAND}은 관통기와 배관 내시경, 고압세척 장비를 차량에 싣고 다닙니다. 실내 배수구에서 안 풀리면 건물 밖 오수받이와 맨홀까지 이어서 살핍니다.</small>
            </div>
          </div>
          <ul className="hs-keep" data-reveal>{KEEP.map((x, i) => <li key={x.t}><i>{String(i + 1).padStart(2, '0')}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
        </div>
      </section>

      <section className="hs">
        <div className="wrap">
          <Hd t={<>{BRAND} 작업 안내</>} s="하수구·싱크대·변기 막힘부터 고압세척, 배관 내시경, 냄새와 트랩까지 증상별로 나눴습니다." />
          <ul className="hs-svc" data-reveal>
            {SVC_ORDER.map((k) => { const kp = svcLink(k); return (
              <li key={k}>
                <b>{SVC[k].name}</b>
                <span>{SVC[k].one}</span>
                <Link className="hs-l1" href={`/service/${k}/`} prefetch={false}>{SVC[k].short} 작업 보기<IconArrow /></Link>
                {kp && <Link className="hs-l2" href={pagePath(kp)} prefetch={false}>{kp.kw}<IconArrow /></Link>}
              </li>
            ); })}
          </ul>
        </div>
      </section>

      <section className="hs hs-mist">
        <div className="wrap">
          <Hd t="증상별 원인과 작업" s="같은 막힘이어도 자리와 원인에 따라 하는 일이 다릅니다." />
          <ol className="hs-sym">
            {SYMPTOMS.map((x) => (
              <li key={x.t} data-reveal>
                <h3>{x.t}</h3>
                <p><i>원인</i><span>{x.why}</span></p>
                <p><i>작업</i><span>{x.how}</span></p>
                <Link href={`/service/${x.tag}/`} prefetch={false}>{SVC[x.tag].name}<IconArrow /></Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="hs-dark">
        <div className="hs-dark-bg"><CaseImg id="w002" /></div>
        <div className="wrap" data-reveal>
          <p>실내에서 뚫어도 물이 안 빠진다면</p>
          <h2>건물 밖 <em>오수받이와 맨홀</em>까지 열어 봅니다</h2>
          <p>집 안 배수구는 마당 오수받이를 거쳐 도로 쪽 관으로 이어집니다. 바깥 관이 차 있으면 안에서 아무리 뚫어도 물이 갈 곳이 없습니다.</p>
        </div>
      </section>

      {shots.length > 0 && <section className="hs">
        <div className="wrap">
          <Hd t="작업 사진" s="현장에서 찍은 장비와 작업 모습입니다. 사진에 보이는 것만 적었습니다." />
          <ul className="hs-log">
            {shots.map((c) => <li key={c.id} data-reveal><CaseImg id={c.id} /><b>{c.space}</b><p>{c.scene}</p></li>)}
          </ul>
          <p className="hs-more"><Link href="/cases/" prefetch={false}>작업 사진 {CASES.length}장 모두 보기<IconArrow /></Link></p>
        </div>
      </section>}

      <section className="hs hs-mist" id="cost">
        <div className="wrap">
          <Hd t="비용이 달라지는 네 가지" s="금액은 현장마다 달라 숫자로 적지 않았습니다. 무엇에 따라 달라지는지와 작업 순서를 적습니다." />
          <ul className="hs-cost" data-reveal>{COST.map((x) => <li key={x.t}><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
          <ol className="hs-flow" data-reveal>{FLOW.map((x, i) => <li key={x.t}><i>{String(i + 1).padStart(2, '0')}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ol>
        </div>
      </section>

      <section className="hs" id="area">
        <div className="wrap">
          <Hd t="방문 지역" s="강원 원주, 충북 제천·단양, 경북 안동·상주·문경·영주·예천·봉화의 읍·면·동별로 나눴습니다." />
          <ul className="hs-area">
            {CITY_ORDER.map((c) => { const P = PLACES[c]; const ds = dongsOf(c); return (
              <li key={c} data-reveal>
                <h3><Link href={cityPath(c)} prefetch={false}>{P.admin}<IconArrow /></Link></h3>
                <small>{P.hh ? `주민등록 ${num(P.hh.total)}세대 · ` : ''}읍·면·동 {ds.length}곳</small>
                <p>{ds.map((d) => <Link key={d.key} href={dongPath(c, d.name)} prefetch={false}>{d.name}</Link>)}</p>
              </li>
            ); })}
          </ul>
        </div>
      </section>

      <section className="hs hs-mist" id="faq">
        <div className="wrap">
          <Hd t="자주 묻는 질문" s="하수구·싱크대·변기 막힘 문의에서 자주 나오는 질문입니다." />
          <div className="faq">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
          {(open.length > 0 || qnas.length > 0) && <div className="related" style={{ marginTop: 36 }}>
            {open.length > 0 && <div><h3>시·군별 하수구막힘</h3><ul>{open.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            {qnas.length > 0 && <div><h3>질문별 자세한 답</h3><ul>{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}<li><Link href="/qna/" prefetch={false}>질문 모두 보기<IconArrow /></Link></li></ul></div>}
          </div>}
        </div>
      </section>

      <section className="hs-end">
        <div className="wrap" data-reveal>
          <h2>막힌 곳과 증상을 알려 주세요</h2>
          <p>{BRAND} · {CONTACT.hours}</p>
          <HeroCta />
        </div>
      </section>
    </main>
  );
}
