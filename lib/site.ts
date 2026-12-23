// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: source/FACTS.md (사업자등록 내용·현장 사진 21장, 2026-12-22). 영업 시간·가격·경력은 확인하지 않아 적지 않는다.

export const SITE_URL = process.env.SITE_URL || 'https://www.risenergy.kr'; // 대표 주소는 www (TEST-RISENERGY.md)
// 네이버에 남아 있는 예전 주소 — 글자 그대로 쓴다(끝에 / 없음, 쿼리 포함). 링크는 <a> 로만(Next Link 는 / 를 붙인다)
export const OLD = {
  guide: '/app/klass/17324',
  privacy: '/app/contract/privacy',
  find: '/app/explorer?type=klass',
  cases: '/app/board/keys?boardKey=85b4e6d3-46e8-42c7-bbb7-f779985332e6',
};
export const BRAND = '하수대장911';
export const SITE_NAME = BRAND;

export const CONTACT = {
  phone: '010-3022-0070',
  hours: '전화 문의 뒤 방문 시간 안내',
};

// 사업장 주소는 푸터·사업자 정보(소개 페이지 표·JSON-LD)에만 쓴다. 본문에 출발지로 적지 않는다. 호수·생년월일은 어디에도 없다.
export const BUSINESS = {
  name: '하수대장911',
  owner: '이혜련',
  regNo: '270-36-01801',
  type: '서비스업 · 배관청소',
  region: '경상북도',
  locality: '영주시',
  streetAddress: '대학로188번길 6',
  dong: '가흥동',
  opened: '2026-11-20',
};

// 영업 지역(키워드 엑셀의 9개 시·군, 검색수 큰 순) — 홈 title·description·메타 키워드에 쓴다
export const AREAS = ['원주', '안동', '상주', '제천', '문경', '영주', '예천', '봉화', '단양'];

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다. data/drip.json 의 launch(오픈일)가 비어 있으면 1번 묶음.
import drip from '../data/drip.json';
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  (drip.launch ? Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(kstToday) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1)) : 1);

export const UPDATED = '2026-12-23'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const absUrl = (path: string) => `${SITE_URL}${path}`;

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string) => {
  const h = sub && `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw;
  return `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h;
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만. 도메인이 정해진 뒤 받는다(지금은 비워 둠)
export const NAVER_VERIFY = '1ef7799492bbc9dcdf02d453e8284afd33edee82';
export const GOOGLE_VERIFY = 'j7BvQ5VTUVhWMyatUEHRYOZWS45XfwECG7J3AB05sJ0';
