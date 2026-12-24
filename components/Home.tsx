// 홈 — 구성은 사용자가 지정한 참고 사이트(배관닥터 draindoctor.co.kr), 바탕은 흰색·옅은 회색, 포인트는 숯색·주황(2026-12-23, SITE.md 6절). 글·사진은 이 업체 것.
// 구역: 첫 화면(글 + 사진 겹침) → 지역 띠 → 소개(글·카드 3줄 + 사진) → 증상 카드 → 작업 타일 → 건물 밖 관(사진 + 장비 4칸) → 비용 카드 → 전화 전 질문 3칸 → 전화 띠 → 현장 사진 → 방문 지역 → FAQ → 마무리.
// 모양(색·글꼴·정렬·칸)은 이 사이트 것. 문장은 source/FACTS.md 의 사실(사진으로 확인된 장비·작업)과 업종 공통 지식만 — 숫자·보장·영업 시간 표현 없음.
import Link from 'next/link';
import { CASES, CITY_ORDER, LIST, OPEN_CITIES, OPEN_KCITIES, OPEN_PAGES, PLACES, Place, Side, abOf, bundleOf, cityEnc, sideEnc, topDongs, pagePath, pageEncodedPath, svcEncodedPath, pub } from '../lib/data';
import { BUNDLE } from '../lib/meta';
import { SVC, SVC_ORDER } from '../lib/svc';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, CONTACT, OLD, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd, webPageJsonLd } from '../lib/jsonld';
import { isLive } from '../lib/links';
import { SmsBtn, CaseImg, IconArrow, IconPhone, JsonLd, LogoMark, casesByTag } from './Common';

const num = (n: number) => n.toLocaleString('ko-KR');

const QA = [
  { q: '어디가 막혔는지 모르겠어요', a: '배관 내시경으로 관 속을 화면으로 봅니다' },
  { q: '뚫었는데 물이 여전히 느려요', a: '고압세척으로 관 벽에 붙은 것을 씻어 냅니다' },
  { q: '집 밖 관이 막힌 것 같아요', a: '맨홀과 오수받이를 열고 작업합니다' },
];
// 말풍선 — 아래 FAQ 와 다른 질문(한 페이지 안에 같은 문장을 두 번 쓰지 않는다)
const ASK = [
  { q: '전화하면 무엇부터 물어보나요?', a: '막힌 곳이 주방인지 화장실인지, 건물이 주택인지 아파트인지 상가인지, 언제부터 그랬는지를 여쭙니다.' },
  { q: '어떻게 설명해야 할지 모르겠어요', a: '물이 고인 곳이 어디인지, 다른 배수구는 괜찮은지, 마당에 오수받이 뚜껑이 있는지만 말씀해 주셔도 챙길 장비를 가늠할 수 있습니다.' },
  { q: '오기 전에 해 둘 일이 있나요?', a: '물 사용을 멈추고 배수구 둘레의 물건을 치워 두시면 됩니다. 약품을 부었다면 꼭 알려 주세요.' },
];
const KEEP = [
  { t: '관통기', d: '케이블 끝 날로 걸린 덩어리를 부수거나 감아 냅니다' },
  { t: '배관 내시경', d: '관 속을 모니터에 띄워 막힌 자리를 봅니다' },
  { t: '고압세척', d: '차량에 실은 호스로 관 벽의 기름때를 씻습니다' },
  { t: '맨홀·오수받이', d: '건물 밖 뚜껑을 열고 바깥 관부터 살핍니다' },
];
// 증상 카드 — 사진(ph)은 그 증상의 작업이 찍힌 것만(data/cases.json 태그·설명). 냄새 카드는 관 벽에 때가 낀 맨홀 안 배관 사진(w009). s = 원인·작업을 한두 줄로 줄인 것
const SYMPTOMS = [
  { tag: '싱크대', ph: 'w012', t: '싱크대 물이 차올랐다가 천천히 빠진다', s: '설거지물의 기름이 배수호스와 그 뒤 관 안쪽에 굳은 경우가 많습니다. 호스를 풀어 보고 뒤쪽 관에 낀 덩어리를 관통기로 긁어 냅니다.' },
  { tag: '변기', ph: 'w007', t: '변기 물이 올라왔다가 한참 뒤에 내려간다', s: '휴지 뭉치나 물건이 굽은 물길에 걸린 것입니다. 밀어 내거나 꺼내고, 꺼낼 수 없으면 변기를 들어내 바닥 배수구 쪽에서 작업합니다.' },
  { tag: '욕실', ph: 'w006', t: '샤워할 때 욕실 바닥에 물이 고인다', s: '머리카락이 비누 찌꺼기와 엉겨 트랩에 쌓인 것이 흔합니다. 엉긴 것을 꺼내고, 그래도 느리면 뒤쪽 관에 케이블을 넣습니다.' },
  { tag: '역류', ph: 'w002', t: '세탁기를 돌리면 다른 배수구로 물이 올라온다', s: '여러 배수구가 합쳐지는 관의 뒤쪽이 막힌 것입니다. 합쳐진 뒤의 관을 찾아 뚫고, 건물 밖 오수받이에 물이 차 있는지도 봅니다.' },
  { tag: '고압세척', ph: 'w010', t: '뚫고 나서 얼마 뒤 같은 자리가 또 막힌다', s: '구멍만 내고 관 벽의 기름때가 남으면 그 위에 찌꺼기가 다시 붙습니다. 내시경으로 확인하고 고압세척으로 벽까지 씻습니다.' },
  { tag: '악취', ph: 'w009', t: '물은 잘 빠지는데 냄새가 올라온다', s: '트랩에 고여 있어야 할 물이 말랐거나 관 벽 찌꺼기가 썩는 경우입니다. 트랩 상태를 보고, 관 속이 원인이면 씻어 냅니다.' },
];
// 메인에서 자리가 정해진 사진(첫 화면·소개·증상·건물 밖 관·전화 전 질문) — 작업 타일·현장 사례는 이 밖에서 고른다(메인 안에서 같은 사진을 두 번 쓰지 않는다)
const FIXED_PH = ['w003', 'w008', 'w015', 'w001', ...SYMPTOMS.map((x) => x.ph)];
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
  { q: '변기는 꼭 들어내야 하나요?', a: '아닙니다. 먼저 변기를 그대로 둔 채 작업해 봅니다. 딱딱한 물건이 굽은 물길 안쪽에 끼어 꺼낼 수 없을 때만 들어냅니다.' },
  { q: '아파트도 작업하나요?', a: '네, 세대 안 배수구와 세대 배관을 작업합니다. 여러 세대가 같이 쓰는 공용 관이 원인으로 보이면 관리사무소에 먼저 알리는 것이 순서입니다.' },
  { q: '금액은 언제 알 수 있나요?', a: '현장을 확인한 뒤에 알려 드립니다. 막힌 자리와 원인, 필요한 장비에 따라 달라지기 때문입니다. 작업은 금액을 들으신 다음에 시작합니다.' },
];

export function Home({ title, description }: { title: string; description: string }) {
  const open = OPEN_PAGES.filter((p) => p.unit === '시');
  const svcLink = (k: string) => open.find((p) => p.service === k);
  const qnas = pub('/qna/') ? getQnas().slice(0, 8) : [];
  const svcOn = pub('/service/');
  // 메인 ItemList = 대표 페이지 30개(site-launch): 목록 2 · 예전 주소 글 2 · 시 A 3 · 시 B 3 · 동 글 A 10 · B 10 — A·B 같은 수, 열린 것만
  const w1 = (P: Place, side: Side) => (abOf(P) ? BUNDLE[bundleOf(P, side)][0] : '하수구막힘');
  const list = [
    ...OPEN_PAGES.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })),
    LIST.A, ...(isLive(LIST.B.path) ? [LIST.B] : []), { name: '하수구막힘 원인과 배관청소', path: OLD.guide }, { name: '현장 사례', path: OLD.cases },
    ...OPEN_KCITIES.map((c) => ({ name: `${PLACES[c].off} ${w1(PLACES[c], 'A')}`, path: cityEnc(c, 'A') })),
    ...OPEN_CITIES.map((c) => ({ name: `${PLACES[c].off} ${w1(PLACES[c], 'B')}`, path: cityEnc(c, 'B') })),
    ...topDongs(10).flatMap((P) => (['A', 'B'] as Side[]).map((side) => ({ name: `${P.city} ${P.name} ${w1(P, side)}`, path: sideEnc(P, side) }))),
    ...(svcOn ? SVC_ORDER.map((k) => ({ name: SVC[k].name, path: svcEncodedPath(k) })) : []),
  ];

  // 작업 카드 사진 — 그 분류 태그가 붙은 사진 가운데 아직 안 쓴 것(같은 사진을 두 카드에 쓰지 않는다). 맞는 사진이 없으면 사진 없이
  const used = new Set<string>(FIXED_PH);
  const TILE: Record<string, string | undefined> = {};
  for (const k of SVC_ORDER) { const c = casesByTag(k).find((x) => !used.has(x.id)); if (c) { used.add(c.id); TILE[k] = c.id; } }
  const tile = (k: string) => TILE[k];
  // 현장 사례: 남은 사진을 3장 단위로(줄 끝이 비지 않게) — 사진은 모두 21장
  const rest = [...casesByTag('top'), ...CASES].filter((c, i, a) => !used.has(c.id) && a.indexOf(c) === i).slice(0, 6);
  const shots = rest.slice(0, rest.length - (rest.length % 3));
  const tileLi = (k: string) => { const kp = svcLink(k); return (
    <li key={k}>
      {tile(k) && <CaseImg id={tile(k)!} />}
      <div className="tl-a">
        <b>{SVC[k].name}</b>
        <span>{SVC[k].one}</span>
        {svcOn && <Link className="tl-kw" href={`/service/${k}/`} prefetch={false}>작업 안내 보기</Link>}
        {kp && <Link className="tl-kw" href={pagePath(kp)} prefetch={false}>{kp.kw}</Link>}
      </div>
    </li>
  ); };
  // 구역 머리(가운데 정렬): 번호는 CSS counter, 큰 제목(강조 낱말만 주황), 아래 한 줄
  const Hd2 = ({ s, t, left }: { s?: string; t: React.ReactNode; left?: boolean }) => <header className={left ? 'hd hd-left' : 'hd'} data-reveal><h2>{t}</h2>{s && <p className="hd-sub">{s}</p>}</header>;

  return (
    <main className="wb">
      <JsonLd data={[webPageJsonLd({ name: title, description, path: '/' }), faqJsonLd(FAQ), itemListJsonLd(list)]} />

      <section className="hx">
        <div className="wrap hx-grid">
          <div className="hx-tx">
            <h1 className="hx-h"><span><span className="nb">원주·안동·상주·제천</span> <span className="nb">하수구막힘·싱크대막힘·변기막힘</span></span>{' '}<span className="hero-sub">어디가 막혔는지 몰라도<br /><em>화면으로 찾아</em> 뚫습니다</span></h1>
            <p className="hx-lead">전화로 증상만 알려 주세요. 배관 내시경으로 막힌 자리를 확인하고, 금액은 작업 전에 말씀드립니다.</p>
            <p className="hx-btns">
              <a className="hc-call hx-call" href={tel}><span className="hc-ico"><IconPhone /></span><span><small>전화 문의</small><b>{CONTACT.phone}</b></span></a>
              <SmsBtn />
            </p>
          </div>
          <figure className="hx-vis">
            <img src="/brand/hero.webp" srcSet="/brand/hero-640.webp 640w, /brand/hero.webp 1254w" sizes="(max-width: 900px) 100vw, 560px" width={1254} height={1254} alt="하수대장911 홍보용 이미지 — 작업복을 입은 기사와 배관 내시경 장비, 업체 차량" />
            <span className="hx-in"><CaseImg id="w003" lazy={false} /></span>
            <figcaption>홍보용으로 만든 이미지입니다</figcaption>
          </figure>
        </div>
      </section>
      <section className="sx sx-pale">
        <div className="wrap ev">
          <div data-reveal>
            <b className="chip">{BRAND}</b>
            <p className="ev-h">관 속을 화면으로 보고,<br />맞는 장비를 고르고,<br />물을 흘려 다시 봅니다.</p>
            <small className="ev-lead">관통기와 배관 내시경, 고압세척 장비를 차량에 싣고 다닙니다. 실내 배수구에서 안 풀리면 건물 밖 오수받이와 맨홀까지 이어서 살핍니다.</small>
            <ul className="ev-list">
              {QA.map((x, i) => <li key={x.q}><i>Q{i + 1}</i><span><small>“{x.q}”</small><strong>{x.a}</strong></span></li>)}
            </ul>
          </div>
          <figure className="ev-ph" data-reveal><CaseImg id="w008" /></figure>
        </div>
      </section>

      <section className="sx">
        <div className="wrap">
          <Hd2 s="증상마다 원인이 다릅니다" t={<>이런 증상이라면 <em>이렇게 작업</em>합니다</>} />
          <ol className="sc">
            {SYMPTOMS.map((x) => (
              <li key={x.t} data-reveal>
                {x.ph && <CaseImg id={x.ph} />}
                <h3>{x.t}</h3>
                <p>{x.s}</p>
                {svcOn && <Link href={`/service/${x.tag}/`} prefetch={false}>{SVC[x.tag].name}<IconArrow /></Link>}
              </li>
            ))}
          </ol>
          <p className="ctr"><a className="bt bt-ghost" href={OLD.guide}><span>하수구막힘 원인과 배관청소로 해결하는 방법</span><IconArrow /></a></p>
        </div>
      </section>

      <section className="sx sx-pale">
        <div className="wrap">
          <Hd2 s="하수구·싱크대·변기 막힘부터 고압세척, 배관 내시경까지" t={<>{BRAND} <em>작업 안내</em></>} />
          <div className="tl-box" data-reveal>
            <ul className="tl">{SVC_ORDER.filter((k) => tile(k)).map(tileLi)}</ul>
            <ul className="tl tl-x">{SVC_ORDER.filter((k) => !tile(k)).map(tileLi)}</ul>
          </div>
        </div>
      </section>

      <section className="sx">
        <div className="wrap">
          <header className="hd" data-reveal>
            <p className="hd-lab">실내에서 뚫어도 물이 안 빠진다면</p>
            <h2>건물 밖 <em>오수받이와 맨홀</em>까지 열어 봅니다</h2>
            <p className="hd-sub">집 안 배수구는 마당 오수받이를 거쳐 도로 쪽 관으로 이어집니다. 바깥 관이 차 있으면 안에서 아무리 뚫어도 물이 갈 곳이 없습니다.</p>
          </header>
          <div className="wy-grid" data-reveal>
            <CaseImg id="w015" />
            <ul className="wy">{KEEP.map((x, i) => <li key={x.t}><i>{i + 1}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
          </div>
          <p className="ctr"><a className="bt bt-fill" href={tel}><IconPhone /><span>전화 문의</span></a></p>
        </div>
      </section>

      <section className="sx sx-pale" id="cost">
        <div className="wrap">
          <Hd2 s="금액은 현장마다 달라 숫자를 적지 않았습니다" t={<>비용은 <em>네 가지</em>로 달라집니다</>} />
          <div className="ct" data-reveal>
            <ul className="ct-f">{COST.map((x, i) => <li key={x.t}><i>{i + 1}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ul>
            <ol className="ct-s">{FLOW.map((x, i) => <li key={x.t}><i>{String(i + 1).padStart(2, '0')}</i><b>{x.t}</b><span>{x.d}</span></li>)}</ol>
          </div>
          <p className="ctr"><a className="bt bt-ghost" href={OLD.privacy}><span>배관청소 비용이 달라지는 이유와 작업 순서</span><IconArrow /></a></p>
        </div>
      </section>

      <section className="sx">
        <div className="wrap ask">
          <div data-reveal>
            <Hd2 left s="증상을 정확히 몰라도 괜찮습니다" t={<>전화하기 전에 <em>궁금한 것</em></>} />
            <CaseImg id="w001" />
          </div>
          <ul className="st" data-reveal>{ASK.map((f) => <li key={f.q}><b>{f.q}</b><span>{f.a}</span></li>)}</ul>
        </div>
      </section>
      <a className="wb-tel" href={tel}>
        <span className="wrap wb-tel-in">
          <span>막힌 곳과 증상을 듣고 방문 시간을 정합니다</span>
          <b>전화 주세요 <em>{CONTACT.phone}</em></b>
        </span>
      </a>

      {shots.length > 0 && <section className="sx sx-pale">
        <div className="wrap">
          <Hd2 s="현장에서 찍은 장비와 작업 모습" t={<>{BRAND} <em>현장 사례</em></>} />
          <ul className="rc">
            {shots.map((c) => <li key={c.id} data-reveal><CaseImg id={c.id} /><div><b>{c.space}</b><p>{c.scene}</p><small>{c.tags.find((x) => x !== 'top')}</small></div></li>)}
          </ul>
          <p className="ctr"><a className="bt bt-ghost" href={OLD.cases}><span>현장 사례 사진 {CASES.length}장 전체 보기</span><IconArrow /></a></p>
        </div>
      </section>}

      <section className="sx" id="area">
        <div className="wrap ar">
          <div>
            <Hd2 left s="강원 원주 · 충북 제천·단양 · 경북 안동·상주·문경·영주·예천·봉화" t={<><em>방문</em> 지역</>} />
            <p className="ar-btns"><a className="bt bt-ghost" href={OLD.find}><span>동네 찾기에서 시·군별로 보기</span><IconArrow /></a>{isLive(LIST.B.path) && <a className="bt bt-ghost" href={LIST.B.path}><span>지역별 하수구에서 읍·면·동별로 보기</span><IconArrow /></a>}</p>
          </div>
          {/* 시 이름은 글자만 — A·B 시 페이지 어느 쪽으로도 바로 가지 않고 두 목록으로만 간다(메인 → 목록 → 글 = A·B 모두 2번) */}
          <p className="ar-chips" data-reveal>{CITY_ORDER.map((c) => <span key={c}>{PLACES[c].off}</span>)}</p>
        </div>
      </section>

      <section className="sx sx-pale" id="faq">
        <div className="wrap">
          <Hd2 s="하수구·싱크대·변기 막힘 문의에서 나오는 질문" t={<><em>자주 묻는</em> 질문</>} />
          <div className="faq faq-rd">
            {FAQ.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
          {qnas.length > 0 && <div className="acc acc-rd" data-reveal>
            <details>
              <summary><b>질문별 자세한 답</b><small>Q&amp;A</small><i /></summary>
              <p className="alinks">{qnas.map((x) => <Link key={x.slug} href={qnaPath(x)} prefetch={false}>{x.q}</Link>)}</p>
            </details>
          </div>}
        </div>
      </section>

      <section className="closing wb-end">
        <div className="wrap" data-reveal>
          <LogoMark />
          <h2>막힌 곳과 증상을 알려 주세요</h2>
          <p>{BRAND} · {CONTACT.hours}</p>
          <p className="ctr"><a className="bt bt-fill bt-big" href={tel}><IconPhone /><span>{CONTACT.phone}</span></a></p>
        </div>
      </section>
    </main>
  );
}
