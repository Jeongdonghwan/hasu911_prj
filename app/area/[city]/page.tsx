import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PLACES, OPEN_CITIES } from '../../../lib/data';
import { CityHub, cityMetadata } from '../../../components/Area';

export const dynamicParams = false;
// B 시 페이지. 공개 값이 true 인 시·군만 만든다(data/open.json). 0곳이면 빌드용 자리표시(_none) — postbuild 가 지운다
export const generateStaticParams = () => (OPEN_CITIES.length ? OPEN_CITIES : ['_none']).map((city) => ({ city }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
const find = (v: string) => { const c = key(v); return OPEN_CITIES.includes(c) ? PLACES[c] : undefined; };

export function generateMetadata({ params }: { params: { city: string } }): Metadata {
  const P = find(params.city);
  return P ? cityMetadata(P, 'B') : {};
}
export default function CityPage({ params }: { params: { city: string } }) {
  const P = find(params.city);
  if (!P) notFound();
  return <CityHub P={P} side="B" />;
}
