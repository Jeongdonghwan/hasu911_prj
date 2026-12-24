# 하수대장911 SEO 사이트 — 이어서 작업하는 Claude에게

먼저 `SITE.md`를 읽는다. 키워드, 사실 근거, 디자인, 검수 기록, 확인 필요 항목이 거기 있다.

**먼저 `TEST-RISENERGY.md` 를 읽는다 — 이 사이트는 만료 도메인(www.risenergy.kr) 시험이고, 그 문서의 예외 규칙이 스킬 형식 규칙보다 먼저다.**

## 현재 상태 (2026-12-23)
- 도메인 www.risenergy.kr. 예전 주소 5개(`/`, `/app/klass/17324`, `/app/contract/privacy`, `/app/explorer?type=klass`, `/app/board/keys?boardKey=…`)를 글자 그대로 살렸다.
- 구조(2026-12-23 바뀜): 같은 동에 글 두 편. A = 메인 → 동네 찾기(`/app/explorer?type=klass`) → `/app/klass/<시 번호>` → `/app/klass/<번호>`, B = 메인 → 지역별 하수구(`/area/`) → `/area/<시군>/` → `/area/<시군>/<읍면동>/`. 키워드는 소제목. 본문은 `content/ab/<시군>-<동>-<묶음>.json`(`scripts/write_ab.md`), 현장 사례 게시글은 `content/board/<번호>.json` → `/app/board/keys/<번호>`. (`content/dong/*.json` 은 예전 한 편짜리 글.)
- 공개 여부는 `data/open.json`(페이지마다 true/false). true + 글이 있는 것만 열린다. 2026-12-23 바뀜: **지금은 로컬 점검용으로 동 글 100편·게시글 30편·시 페이지·목록이 전부 켜져 있다(빌드 142쪽). 배포 전에는 묶음 1만 켜서 다시 빌드한다** — 순서는 TEST-RISENERGY.md "배포 전에 할 일".
- 키워드 5,499개(`data/site-pages.json`)와 `/[slug]/`·`/service/`·`/qna/`·`/about/` 코드는 남아 있지만 공개 값이 false 라 빌드 결과에서 지워진다.
- 전화 010-3022-0070 하나뿐. 버튼은 전화와 문자 사진 상담(같은 번호 `sms:`, 2026-12-24 사용자 지시). 문의 폼·분석 도구는 넣지 않는다(TEST-RISENERGY.md).
- 서버·저장소·오픈일 미정. 172.237.20.244 서버에는 올리지 않는다. nginx 설정 `deploy/nginx-risenergy.conf` 는 돌려 보지 못했다 — 올린 뒤 파일 맨 위의 curl 예와 `legacy_check.py` 로 확인한다.
- 교차 점검 지적과 처리 결과: `CROSS-CHECK.md`.

## 지킬 것
- 대답은 한국어.
- 사실은 `source/FACTS.md`(사업자등록 내용·현장 사진 21장)와 공공데이터(K-apt, 행정안전부)만.
- 쓰지 않는 것: 24시간·야간·당일, 도착 시간, 가격·할인·%, 경력·건수, 보증·A/S, 보유 장비 대수, 후기, 누수탐지, 출발지 문장.
- 사업장 주소는 푸터·소개의 사업자 정보·JSON-LD 에만. 호수·생년월일은 어디에도 없다.
- 현장 사진에는 지역을 적지 않는다. 사례 글을 지어내지 않는다(현장 사례 페이지는 사진 목록 + 증상 설명 게시글 — 실제 작업 기록이 아니다).
- 세대 수·비율·단지 수·연도는 문장으로 쓰지 않고 정보 칸(dl)·표에만 둔다(§5-7 7번). 닫힌 주소로 가는 칸은 링크 없이 글자만(`components/Common.tsx` 의 `L`·`LA`, 빌드 뒤 `href=""` 0개).
- 형식 규칙은 스킬 `programmatic-seo`(composer-patterns §5-1~§5-8, 본문은 §5-7)·`site-launch`·`seo-meta` 그대로. 새 형식을 만들지 않는다. 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.
- 경로는 A 글 `홈 › 동네 찾기 › 시·군 › 읍·면·동`, B 글 `홈 › 지역별 하수구 › 시·군 › 읍·면·동`(TEST-RISENERGY.md). 화면(`Crumbs`)과 JSON-LD 가 같은 배열을 쓴다. 한 페이지 안에 같은 문장 두 번 금지.
- 디자인은 `web-design` 스킬. 통계 띠·라벨 칩·이모지·알약 버튼·베이지 바탕·흐르는 띠 금지. 모서리 0~4px.
- 클라이언트 컴포넌트는 `components/Motion.tsx` 하나뿐이다(`scripts/slim.py` 가 이 전제로 Next 스크립트를 걷어낸다). 새로 만들지 않는다.
- 다른 업체 프로젝트와 문장·사진을 섞지 않는다.
- 푸시·배포·서버 작업·유료 API 는 사용자 승인 뒤에만.

## 명령
- 데이터: `python -I scripts/build_places.py && python -I scripts/build_pages.py` / 사진: `python -I scripts/prepare_images.py`
- 조합기 점검: `npx tsx scripts/x_check.ts` / 새 글 점검: `npx tsx scripts/x_written.ts` / 허브 title·description: `npx tsx scripts/x_meta.ts`
- 빌드: `python -I scripts/make_og.py && npx next build && python -I scripts/postbuild.py out && python -I scripts/ab_check.py out && python -I scripts/board_check.py out` (2026-12-23 바뀜 — 동 글 점검은 `ab_check.py`, 게시글은 `board_check.py`. `dong_check.py` 는 예전 한 편짜리 글용이고 그 함수를 두 점검이 같이 쓴다)
- 공개 묶음 켜기: `python -I scripts/open_batch.py N` / RSS 본문 채우기(배포 때 `deploy.sh` 가 돌린다): `python -I scripts/rss_posts.py out`
- 예전 주소 확인(서버에 올린 뒤): `python -I scripts/legacy_check.py`
- 전체 점검: `python -I ~/.claude/skills/site-launch/scripts/check_all.py C:/side_Prj/hasu911_prj` (slim 전·후 한 번씩)
- 가볍게: `python -I scripts/slim.py out` (postbuild 뒤, 푸시 전 — `scripts/deploy.sh` 에 들어 있다)
- 캡처: `python -m http.server 8911 --directory out` 를 띄우고 `python -I scripts/shots.py` → `.shots/`
