import type { Metadata } from 'next';
import { PLACES, CASES, LIST, Place, Side, rotate, abDoc, abOf, bundleOf, cityEnc, cityHref, cityOpen, dongDoc, nearDongs, sideEnc as encPath, sideOpen, sidePath, trail } from '../lib/data';
import { BUNDLE, abMeta, placeMeta } from '../lib/meta';
import { HubSummary, AptTable, SOURCE_NOTE } from '../lib/hub';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../lib/jsonld';
import { BRAND, CONTACT, OLD, shareMeta } from '../lib/site';
import { Actions, Crumbs, IconArrow, JsonLd, LA, PhotoTop, pickPhoto } from './Common';

// 동 글 한 편 — A(/app/klass/<번호>)와 B(/area/<시군>/<동>/)가 같은 화면을 쓰고, 키워드 묶음·글·사진만 다르다(TEST-RISENERGY.md).
// A·B 글(content/ab)이 아직 없는 동의 B 는 예전 한 편짜리 글(content/dong)로 나온다.
// 사진: 묶음마다 다른 사진을 쓴다. 그 동에서 찍은 사진이 아니므로 동 이름을 붙이지 않는다.
const PHOTOS: Record<number, string[]> = {
  1: ['w002', 'w005', 'w009', 'w015', 'w016', 'w001', 'w010', 'w011', 'w003', 'w004', 'w018', 'w021'],
  2: ['w007', 'w012', 'w006', 'w013', 'w017', 'w008', 'w014', 'w020', 'w019'],
};
// 작업 비교표(composer-patterns §5-5) — 묶음마다 한 벌. 금액·시간은 넣지 않는다(확인된 값 없음)
export const KINDS: Record<number, string[][]> = {
  1: [['관통기로 뚫기', '한 자리에 덩어리가 걸려 물이 안 내려갈 때', '관통기'],
    ['배관 내시경 확인', '막힌 자리나 까닭이 분명하지 않을 때, 뚫은 뒤 확인할 때', '내시경 카메라와 모니터'],
    ['고압세척', '관 벽에 찌꺼기가 길게 붙어 뚫어도 다시 막힐 때', '차량에 실은 고압세척 장비'],
    ['맨홀·오수받이 작업', '집 안에서 닿지 않는 깊이이거나 여러 곳이 같이 느릴 때', '관통기, 고압세척 호스']],
  2: [['싱크대 뚫기', '호스나 그 뒤쪽 관에 기름이 굳어 물이 차오를 때', '관통기'],
    ['변기 뚫기', '굽은 물길에 걸렸을 때. 단단한 물건이면 변기를 들어낸다', '관통기'],
    ['욕실 바닥·세면대 뚫기', '머리카락과 비누 찌꺼기가 엉겨 물이 고일 때', '관통기'],
    ['악취 원인 찾기', '물을 부어도 냄새가 남을 때 배수구를 하나씩 막아 본다', '배관 내시경'],
    ['트랩 설치', '냄새 막는 부속이 없거나 삭았을 때', '배수구 크기에 맞는 트랩']],
};
const GEAR: Record<number, string> = { 1: '관통기 · 배관 내시경 · 고압세척 장비', 2: '관통기 · 배관 내시경 · 배수구 트랩' };

function view(P: Place, side: Side) {
  const ab = abDoc(P, side);
  const bundle = ab ? bundleOf(P, side) : 0;
  const m = bundle ? abMeta(P, bundle) : placeMeta(P);
  const words = bundle ? BUNDLE[bundle] : ['하수구막힘', '싱크대막힘', '변기막힘'];
  return { doc: (ab || dongDoc(P))!, bundle, m, words, url: encPath(P, side) };
}

export function dongMetadata(P: Place, side: Side): Metadata {
  const { m, words, url } = view(P, side);
  const key = side === 'A' ? `app-klass-${abOf(P).no}` : `area-${P.city}-${P.name}`;
  return { ...m, alternates: { canonical: url }, ...shareMeta(key, `${P.city} ${P.name} ${words[0]} - ${BRAND}`, { title: m.title, description: m.description, url }) };
}

export default function DongPage({ P, side }: { P: Place; side: Side }) {
  const { doc, bundle, m, words, url } = view(P, side);
  const c = P.city, up = PLACES[c];
  const kw = `${c} ${P.name}`;
  const near = nearDongs(P, 8, side);
  const pool = bundle ? rotate(CASES.filter((k) => PHOTOS[bundle].includes(k.id)), P.key, 'dong') : rotate(CASES, P.key, 'dong');
  const top = bundle ? pool[0].id : pickPhoto(`area-${P.key}`);
  const shots = bundle ? pool.slice(1, 4) : pool.slice(0, 3);
  const other: Side = side === 'A' ? 'B' : 'A';
  const pair = bundle && sideOpen(P, other) ? { href: sidePath(P, other), words: BUNDLE[3 - bundle] } : null;
  const crumbs = [...trail(side, c), { name: P.name, path: url }];   // 자기 갈래의 목록·시 페이지만 거친다

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: url }),
        serviceJsonLd({ name: `${kw} ${words[0]}`, type: words.slice(0, 3).join('·'), description: m.description, path: url, area: P.admin }),
        faqJsonLd(doc.faq),
        itemListJsonLd([
          ...near.map((d) => ({ name: `${c} ${d.name} ${words[0]}`, path: encPath(d, side) })),
          ...(cityOpen(c, side) ? [{ name: `${up.off} ${words[0]}`, path: cityEnc(c, side) }] : []),
          LIST[side],
          { name: '하수구막힘 원인과 배관청소', path: OLD.guide },
          { name: '현장 사례', path: OLD.cases },
        ]),
      ]} />
      <PhotoTop photo={top} className="page-hero">
        <Crumbs items={crumbs} />
        <h1 className="page-title"><span>{m.title.replace(` | ${BRAND}`, '')}</span>{doc.h1sub && <>{' '}<span className="hero-sub">{doc.h1sub}</span></>}</h1>
        <p className="page-lead">{doc.lead}</p>
        <Actions />
      </PhotoTop>

      {doc.summary && <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{kw} {words[0]} 핵심 요약</h2>
          <p>{doc.summary}</p>
          <dl>{[['하는 작업', words.join(' · ')], ['쓰는 장비', GEAR[bundle]], ['지역', P.admin], ['문의', `전화 ${CONTACT.phone}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>}

      <div className="wrap ray">
        <article className="ray-article">
          {doc.sections.map((x) => <section key={x.h} data-reveal><h2>{x.h}</h2><p>{x.p}</p></section>)}
          {pair && <p className="ray-pair">함께 보기 <a href={pair.href}>{kw} {pair.words.slice(0, 3).join('·')}</a></p>}
        </article>

        {bundle > 0 && <section className="ray-faq" data-common="">
          <h2>{words[0]} 작업 비교</h2>
          <table className="apt-table"><thead><tr><th>작업</th><th>이럴 때</th><th>쓰는 장비</th></tr></thead>
            <tbody>{KINDS[bundle].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
        </section>}

        {bundle !== 2 && <section className="ray-faq">
          <h2>{P.name} 세대와 건물</h2>
          <HubSummary P={P} />
          {P.apt && <AptTable P={P} />}
          <p className="x-updated" data-common="">{SOURCE_NOTE}</p>
        </section>}

        <div className="shots ray-shots">
          {shots.map((k) => (
            <figure key={k.id} data-reveal>
              <div className="ph"><img src={`/img/${k.id}.webp`} alt={`${BRAND} 작업 사진 - ${k.space}`} loading="lazy" width={k.w} height={k.h} /></div>
              <figcaption><b>{k.space}</b>{bundle ? null : k.scene}</figcaption>
            </figure>
          ))}
        </div>
        {bundle > 0 && <p className="x-updated" data-common="">{`${BRAND}이 다른 현장에서 찍은 작업 사진입니다.`}</p>}
        <p className="x-updated">최종 수정 <time dateTime="0000-00-00">0000-00-00</time></p>

        <section className="ray-faq" id="faq">
          <h2>{kw} {words[0]} 자주 묻는 질문</h2>
          <div className="faq">{doc.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>

        <section className="ray-rel">
          <h2>{P.name}에서 이어서 보기</h2>
          <div className="related">
            {near.length > 0 && <div><h3>{P.name}에서 가까운 읍·면·동</h3><ul>{near.map((d) => <li key={d.key}><a href={sidePath(d, side)}>{c} {d.name}<IconArrow /></a></li>)}</ul></div>}
            <div data-common=""><h3>증상 안내</h3><ul>
              <li><a href={OLD.guide}>하수구막힘 원인과 배관청소<IconArrow /></a></li>
              <li><a href={OLD.privacy}>배관청소 비용과 작업 순서<IconArrow /></a></li>
            </ul></div>
            <div data-common=""><h3>현장 사례와 지역</h3><ul>
              <li><a href={OLD.cases}>현장 사례 사진<IconArrow /></a></li>
              <li><LA href={cityHref(c, side)}>{up.off} 읍·면·동</LA></li>
              <li><LA href={LIST[side].path}>{LIST[side].name}</LA></li>
            </ul></div>
          </div>
        </section>
      </div>

      <section className="closing" data-common="">
        <div className="wrap" data-reveal>
          <h2>{P.name} 작업 문의</h2>
          <p>전화로 막힌 곳과 증상을 알려 주세요. 현장을 본 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
