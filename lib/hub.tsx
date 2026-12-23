// 지역 허브(시·군, 읍·면·동) 공통 — 지역 요약(공공자료) 정보 칸. 세대 수·비율·단지 수·연도는 문장으로 쓰지 않고 칸(dl)·표에만 둔다(composer-patterns §5-7 7번, 2026-12-23).
import { Place, PLACES } from './data';

const num = (n: number) => n.toLocaleString('ko-KR');
// part: 시 페이지는 A·B 가 서로 다른 칸을 보인다 — 'hh' = 주민등록 세대 칸(묶음 2 쪽), 'apt' = 아파트 단지 칸(묶음 1 쪽). 없으면 전부(동 글·번호표에 없는 시)
export type Part = 'hh' | 'apt';
export function HubSummary({ P, part }: { P: Place; part?: Part }) {
  const up = PLACES[P.parent];
  const hh: [string, string][] = [
    ['행정구역', P.admin],
    ...(P.kind === '시' ? [['구성', P.note] as [string, string]] : []),
    ...(P.hh ? [['주민등록 세대', `${num(P.hh.total)}세대`], ['1인 세대', `${P.hh.one}%`], ['3·4인 세대', `${P.hh.family}%`]] as [string, string][] : []),
  ];
  const apt: [string, string][] = [
    ['아파트 단지', P.apt ? `${num(P.apt.count)}곳 · ${num(P.apt.hh)}세대` : P.kind === '동' && up?.apt ? `${up.off} 전체 ${num(up.apt.count)}곳` : 'K-apt 등록 단지 없음'],
    ...(P.apt ? [['사용승인', `${P.apt.oldest}~${P.apt.newest}년`] as [string, string]] : []),
  ];
  const rows = part === 'hh' ? hh : part === 'apt' ? apt : [...hh, ...apt];
  return <dl className="hub-sum">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}
export function AptTable({ P }: { P: Place }) {
  if (!P.apt) return null;
  return (
    <table className="apt-table">
      <thead><tr><th>단지</th><th>사용승인</th><th>세대</th><th>최고 층</th></tr></thead>
      <tbody>{P.apt.top.map((a) => <tr key={a.name}><td>{a.name}{P.kind === '시' && a.dong ? ` (${a.dong})` : ''}</td><td>{a.year}년</td><td>{num(a.hh)}</td><td>{a.floor}층</td></tr>)}</tbody>
    </table>
  );
}
const SOURCE: Record<Part, string> = { hh: '세대 수: 행정안전부 주민등록 세대 현황(2026년 9월)', apt: '아파트: K-apt 공동주택관리정보시스템 단지 기본정보(2026년 10월)' };
export const sourceNote = (part?: Part) => (part ? SOURCE[part] : `${SOURCE.hh} · ${SOURCE.apt}`);   // 보이는 칸의 출처만
export const SOURCE_NOTE = sourceNote();
