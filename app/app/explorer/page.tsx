import { AreaList, listMetadata } from '../../../components/Area';

// 예전 주소 /app/explorer?type=klass — 동네 찾기 = A(klass) 글 목록. 시·도 › 시·군 › 읍·면·동 전부, A 글이 열린 동만 /app/klass/<번호> 로 링크(TEST-RISENERGY.md)
export const metadata = listMetadata('A');
export default function Explorer() { return <AreaList side="A" />; }
