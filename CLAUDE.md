# 하수대장911 SEO 사이트 — 이어서 작업하는 Claude에게

먼저 `SITE.md`를 읽는다. 키워드, 사실 근거, 디자인, 검수 기록, 확인 필요 항목이 거기 있다.

## 현재 상태 (2026-12-22)
- 원주·안동·상주·제천·문경·영주·예천·봉화·단양 9개 시·군의 하수구·싱크대·변기 막힘 등 키워드 5,499쪽(`keywords/키워드리스트.xlsx` 그대로, 줄이지 않음). 묶음 4개(파일 순서).
- **새로 쓴 글(`content/pages/<slug>.json`)이 있는 쪽만 열린다.** 지금은 시범 9편(시·군별 하수구막힘). 나머지 5,490쪽은 글을 쓰면 열린다(`scripts/write_brief.md`).
- 허브는 전부 열려 있다: 시·군 9, 읍·면·동 153, 분류 11.
- 전화 010-3022-0070 하나뿐. 카카오톡·블로그·이메일 없음. 버튼은 전화와 문자(`sms:`). 블로그 0편(라우트 없음).
- **도메인·서버·저장소·오픈일 미정.** `SITE_URL` 기본값은 `https://hasu911.example`, `data/drip.json` 의 launch 는 비어 있다. 172.237.20.244 서버에는 올리지 않는다.

## 지킬 것
- 대답은 한국어.
- 사실은 `source/FACTS.md`(사업자등록 내용·현장 사진 21장)와 공공데이터(K-apt, 행정안전부)만.
- 쓰지 않는 것: 24시간·야간·당일, 도착 시간, 가격·할인·%, 경력·건수, 보증·A/S, 보유 장비 대수, 후기, 누수탐지, 출발지 문장.
- 사업장 주소는 푸터·소개의 사업자 정보·JSON-LD 에만. 호수·생년월일은 어디에도 없다.
- 현장 사진에는 지역을 적지 않는다. 사례 글을 지어내지 않는다(`/cases/` 는 사진 목록).
- 형식 규칙은 스킬 `programmatic-seo`(composer-patterns §5-1~§5-8, 본문은 §5-7)·`site-launch`·`seo-meta` 그대로. 새 형식을 만들지 않는다. 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.
- 경로는 `홈 › 시·군 › 읍·면·동 › 키워드`(§5-8). 화면(`Crumbs`)과 JSON-LD 가 같은 배열을 쓴다. 한 페이지 안에 같은 문장 두 번 금지.
- 디자인은 `web-design` 스킬. 통계 띠·라벨 칩·이모지·알약 버튼·베이지 바탕·흐르는 띠 금지. 모서리 0~4px.
- 클라이언트 컴포넌트는 `components/Motion.tsx` 하나뿐이다(`scripts/slim.py` 가 이 전제로 Next 스크립트를 걷어낸다). 새로 만들지 않는다.
- 다른 업체 프로젝트와 문장·사진을 섞지 않는다.
- 푸시·배포·서버 작업·유료 API 는 사용자 승인 뒤에만.

## 명령
- 데이터: `python -I scripts/build_places.py && python -I scripts/build_pages.py` / 사진: `python -I scripts/prepare_images.py`
- 조합기 점검: `npx tsx scripts/x_check.ts` / 새 글 점검: `npx tsx scripts/x_written.ts` / 허브 title·description: `npx tsx scripts/x_meta.ts`
- 빌드: `python -I scripts/make_og.py && npx next build && python -I scripts/postbuild.py out`
- 전체 점검: `python -I ~/.claude/skills/site-launch/scripts/check_all.py C:/side_Prj/hasu911_prj` (slim 전·후 한 번씩)
- 가볍게: `python -I scripts/slim.py out` (postbuild 뒤, 푸시 전 — `scripts/deploy.sh` 에 들어 있다)
- 캡처: `python -m http.server 8911 --directory out` 를 띄우고 `python -I scripts/shots.py` → `.shots/`
