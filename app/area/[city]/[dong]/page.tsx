import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PLACES, OPEN_CITIES, openDongs, dongOpen } from '../../../../lib/data';
import DongPage, { dongMetadata } from '../../../../components/DongPage';

export const dynamicParams = false;
// B 주소. 공개 값이 true 이고 글이 있는 동만 만든다. 0곳이면 빌드용 자리표시(_none) — postbuild 가 지운다
export const generateStaticParams = () => {
  const xs = OPEN_CITIES.flatMap((city) => openDongs(city).map((d) => ({ city, dong: d.name })));
  return xs.length ? xs : [{ city: '_none', dong: '_none' }];
};
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
const find = (params: { city: string; dong: string }) => { const P = PLACES[`${key(params.city)} ${key(params.dong)}`]; return P && dongOpen(P) ? P : undefined; };

export function generateMetadata({ params }: { params: { city: string; dong: string } }): Metadata {
  const P = find(params);
  return P ? dongMetadata(P, 'B') : {};
}
export default function Page({ params }: { params: { city: string; dong: string } }) {
  const P = find(params);
  if (!P) notFound();
  return <DongPage P={P} side="B" />;
}
