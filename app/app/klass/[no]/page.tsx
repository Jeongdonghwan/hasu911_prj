import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PLACES, OPEN_KLASS, OPEN_KCITIES, abOf, klassCity, klassPlace } from '../../../../lib/data';
import DongPage, { dongMetadata } from '../../../../components/DongPage';
import { CityHub, cityMetadata } from '../../../../components/Area';

export const dynamicParams = false;
// A 주소 — /app/klass/<번호>. 번호는 data/ab.json 에서 정한 것만: 동 글(공개 값 true + 글 있음)과 시 페이지(17350~, A 동 글이 하나라도 열린 시). 나머지 번호는 404.
// 17324(예전 글)는 옆 폴더의 고정 페이지가 맡는다. 0곳이면 빌드용 자리표시(_none) — postbuild 가 지운다
const NOS = [...OPEN_KLASS, ...OPEN_KCITIES.map((c) => PLACES[c])].map((P) => String(abOf(P).no));
export const generateStaticParams = () => (NOS.length ? NOS : ['_none']).map((no) => ({ no }));
const cityOf = (no: string) => { const c = klassCity(no); return c ? PLACES[c] : undefined; };

export function generateMetadata({ params }: { params: { no: string } }): Metadata {
  const P = klassPlace(params.no), C = cityOf(params.no);
  return P ? dongMetadata(P, 'A') : C ? cityMetadata(C, 'A') : {};
}
export default function Page({ params }: { params: { no: string } }) {
  const P = klassPlace(params.no), C = cityOf(params.no);
  if (C) return <CityHub P={C} side="A" />;
  if (!P) notFound();
  return <DongPage P={P} side="A" />;
}
