// 공통 UI — 이모지 없이 선 아이콘, 둥근 버튼(반경 12px, 2026-12-23 참고 사이트 구성). 사진은 업체가 준 현장 사진(data/cases.json)만 쓴다.
import { BRAND, CONTACT, BUSINESS, UPDATED, OLD, tel } from '../lib/site';
import { CASES, Case, LIST, pub } from '../lib/data';
import { isLive } from '../lib/links';
import { SVC, SVC_ORDER } from '../lib/svc';
export const sms = tel.replace('tel:', 'sms:');

// 내부 링크 — 공개된 주소일 때만 <a>, 아니면 글자만(비공개 페이지는 404 라 링크를 걸지 않는다). 예전 주소는 / 를 붙이지 않으려고 Next Link 대신 <a>
export const L = ({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) =>
  isLive(href) ? <a href={href} className={className}>{children}</a> : <span className={className}>{children}</span>;

// 화살표가 붙는 링크 — 닫힌 주소면 화살표 없이 글자만
export const LA = ({ href, children }: { href: string; children: React.ReactNode }) => <L href={href}>{children}{isLive(href) && <IconArrow />}</L>;

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;
export const IconChat = () => <Svg d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9.6 9.6 0 0 1-3.3-.6L3 21l1.6-4.5A8 8 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.3 8.4 8.4 0 0 1 9 8.3z" />;

// 버튼은 전화와 문자(같은 번호 sms: — 손님이 자기 문자 앱에서 사진을 붙여 보낸다. 사이트가 받는 정보는 없다). 2026-12-24 사용자 지시. 문의 폼·분석 도구 없음
export const SmsBtn = ({ className = '' }: { className?: string }) => (
  <a className={`hc-call hc-sms ${className}`.trim()} href={sms}><span className="hc-ico"><IconChat /></span><span><small>문자로</small><b>사진 상담</b></span></a>
);
export const HeroCta = () => (
  <div className="hero-cta">
    <a className="hc-call" href={tel}><span className="hc-ico"><IconPhone /></span><span><small>전화 문의</small><b>{CONTACT.phone}</b></span></a>
    <SmsBtn />
  </div>
);
export const Actions = ({ children }: { children?: React.ReactNode }) => <div className="actions"><HeroCta />{children}</div>;

// 사진 alt 는 보이는 것만(촬영 지역은 모른다)
export const CaseImg = ({ id, className, lazy = true }: { id: string; className?: string; lazy?: boolean }) => {
  const k = CASES.find((x) => x.id === id);
  if (!k) return null;
  return <img src={`/img/${id}.webp`} className={className} alt={`${BRAND} 작업 사진 - ${k.space}`} width={k.w} height={k.h} loading={lazy ? 'lazy' : undefined} />;
};
export const casesByTag = (tag: string, n = 99): Case[] => CASES.filter((c) => c.tags.includes(tag)).slice(0, n);

// 페이지 최상단 사진 — 'top' 태그 사진 가운데 슬러그 해시로. 분류(tag)가 맞는 사진이 있으면 그 안에서
const FIXED: Record<string, string> = { about: 'w004', find: 'w009', cases: 'w001', service: 'w002', qna: 'w003', guide: 'w003', privacy: 'w001' };
export const pickPhoto = (seed: string, tag?: string) => {
  if (FIXED[seed]) return FIXED[seed];
  const tops = casesByTag('top');
  const fit = tag ? tops.filter((c) => c.tags.includes(tag)) : [];
  const pool = fit.length ? fit : tops;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool[h % pool.length].id;
};
export const PhotoTop = ({ photo, children, className = '' }: { photo: string; children: React.ReactNode; className?: string }) => (
  <section className={`ptop ${className}`}>
    <div className="ptop-bg"><CaseImg id={photo} lazy={false} /></div>
    <div className="wrap ptop-in">{children}</div>
  </section>
);

// 경로 — 화면과 JSON-LD(breadcrumbJsonLd)가 같은 배열을 쓴다(§5-8). 마지막 칸과 닫힌 페이지 칸은 글자만
export type Crumb = { name: string; path: string; href?: string };
export const Crumbs = ({ items }: { items: Crumb[] }) => (
  <nav className="crumbs" aria-label="경로">
    {items.map((c, i) => <span key={c.path} className="crumb">{i > 0 && <i aria-hidden="true">›</i>}{i < items.length - 1 && isLive(c.href || c.path) ? <a href={c.href || c.path}>{c.name}</a> : <b>{c.name}</b>}</span>)}
  </nav>
);

// 로고 표식: 배수구 덮개(동그라미 안 세 줄) — 받은 로고 파일이 없어 새로 그렸다. 업체 로고를 받으면 바꾼다
export const LogoMark = () => (
  <svg className="logo-img" width="40" height="40" viewBox="0 0 64 64" role="img" aria-label={`${BRAND} 로고`}>
    <rect width="64" height="64" rx="15" fill="#f05000" />
    <path d="M18 12v22a11 11 0 0 0 22 0v-3a7 7 0 0 1 7-7h7" fill="none" stroke="#fff" strokeWidth="9" />
    <path d="M12 14.5h12" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    <path d="M50 36c3 4 4.8 6.6 4.8 9a4.8 4.8 0 0 1-9.6 0c0-2.4 1.8-5 4.8-9z" fill="#fff" />
  </svg>
);

// 목록 둘(동네 찾기 = A 글, 지역별 하수구 = B 글)을 나란히 둔다 — 메인에서 두 갈래까지 누르는 횟수가 같게
const NAV = ([[OLD.find, LIST.A.name], [LIST.B.path, LIST.B.name], [OLD.guide, '막힘 원인'], [OLD.privacy, '비용·순서'], [OLD.cases, '현장 사례']] as const).filter(([h]) => isLive(h));

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <a href="/" className="logo" aria-label={`${BRAND} 홈`}>
        <LogoMark />
        <span className="logo-text"><b>{BRAND}</b><small>하수구 · 싱크대 · 변기 막힘</small></span>
      </a>
      <nav className="nav" aria-label="주 메뉴">
        {pub('/service/') && <div className="nav-dd hide-m">
          <a href="/service/">작업 종류</a>
          <div className="nav-sub">{SVC_ORDER.map((k) => <a key={k} href={`/service/${k}/`}>{SVC[k].name}</a>)}</div>
        </div>}
        {NAV.map(([h, t]) => <a key={h} href={h} className="hide-m">{t}</a>)}
        {pub('/qna/') && <a href="/qna/" className="hide-m">Q&amp;A</a>}
        <a href={tel} className="nav-call" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <nav className="wrap nav-m" aria-label="모바일 메뉴">
      {NAV.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>하수구 막힘 · 싱크대 막힘 · 변기 막힘 · 하수구 역류 · 고압세척 배관청소</p>
        <p>{NAV.map(([h, t]) => <span key={h}><a href={h}>{t}</a> · </span>)}{pub('/about/') && <><a href="/about/">소개</a> · </>}<a href="/rss.xml">RSS</a></p>
      </div>
      <ul className="foot-info">
        <li><span>상호</span>{BUSINESS.name}</li>
        <li><span>대표</span>{BUSINESS.owner} · 사업자등록번호 {BUSINESS.regNo}</li>
        <li><span>사업장</span>{BUSINESS.region} {BUSINESS.locality} {BUSINESS.streetAddress} ({BUSINESS.dong})</li>
        <li><span>전화</span><a href={tel}>{CONTACT.phone}</a></li>
        <li><span>문의</span>{CONTACT.hours}</li>
      </ul>
    </div>
    <div className="wrap foot-bottom">© {UPDATED.slice(0, 4)} {BRAND}</div>
  </footer>
);

// 하단 고정 바 — 맨 위와 같은 두 버튼
export const StickyBar = () => <div className="sticky-bar"><HeroCta /></div>;
