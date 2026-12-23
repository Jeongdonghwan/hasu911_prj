import { AreaList, listMetadata } from '../../components/Area';

// /area/ — 지역별 하수구 = B(area) 글 목록. 동네 찾기와 같은 화면, 링크는 /area/<시>/·/area/<시>/<동>/ 만(TEST-RISENERGY.md 2026-12-23)
export const metadata = listMetadata('B');
export default function AreaIndex() { return <AreaList side="B" />; }
