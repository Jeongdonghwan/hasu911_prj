// 지역 허브(시·군, 읍·면·동) 공통 — 지역 요약(공공자료) + 링크. 문장은 조합기의 지역 사실 문장(placeLines)을 그대로 쓴다.
import { Place, PLACES } from './data';
import { placeLines } from './compose';

const num = (n: number) => n.toLocaleString('ko-KR');
export function HubSummary({ P }: { P: Place }) {
  const ls = placeLines(P, '막힘');
  const half = Math.ceil(ls.length / 2);
  const up = PLACES[P.parent];
  const rows: [string, string][] = [
    ['행정구역', P.admin],
    ...(P.kind === '시' ? [['구성', P.note] as [string, string]] : []),
    ...(P.hh ? [['주민등록 세대', `${num(P.hh.total)}세대`], ['1인 세대', `${P.hh.one}%`], ['3·4인 세대', `${P.hh.family}%`]] as [string, string][] : []),
    ['아파트 단지', P.apt ? `${num(P.apt.count)}곳 · ${num(P.apt.hh)}세대` : P.kind === '동' && up?.apt ? `${up.off} 전체 ${num(up.apt.count)}곳` : 'K-apt 등록 단지 없음'],
    ...(P.apt ? [['사용승인', `${P.apt.oldest}~${P.apt.newest}년`] as [string, string]] : []),
  ];
  return (
    <div className="hub-sum">
      <div><p>{ls.slice(0, half).join(' ')}</p>{ls.length > half && <p>{ls.slice(half).join(' ')}</p>}</div>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div>
  );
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
export const SOURCE_NOTE = '세대 수: 행정안전부 주민등록 세대 현황(2026년 9월) · 아파트: K-apt 공동주택관리정보시스템 단지 기본정보(2026년 10월)';
