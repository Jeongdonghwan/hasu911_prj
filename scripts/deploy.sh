#!/usr/bin/env bash
# 빌드 결과(out/)만 deploy 브랜치로 올린다.   bash scripts/deploy.sh [https://www.risenergy.kr]
# 열리는 페이지 = data/open.json 의 공개 값이 true 인 것(동 페이지는 content/dong 글도 있어야 한다). 나머지는 postbuild 가 out/ 에서 지운다(TEST-RISENERGY.md)
set -euo pipefail
URL=${1:-https://www.risenergy.kr}
cd "$(dirname "$0")/.."
PY=$(command -v python3 || command -v python)
$PY -I scripts/make_og.py   # og 이미지(public/og, git 제외): 없는 것만
rm -rf out
SITE_URL=$URL npx next build
grep -q "$URL" out/sitemap.xml || { echo "sitemap에 도메인이 없음"; exit 1; }
$PY -I scripts/postbuild.py out   # 비공개 지우기·링크 점검·본문 해시 lastmod·시도별 사이트맵
$PY -I scripts/dong_check.py out  # 동 이름을 뺀 본문 겹침 — 한도를 넘는 동이 있으면 멈춘다(그 동의 공개 값을 false 로)
# 열린 페이지가 쓰는 og 이미지만 남긴다 (안 열린 키워드 파일명 노출·용량 방지)
$PY -I - <<'PY'
import json
from pathlib import Path
out = Path('out')
keep = {'home'}
for f in out.rglob('index.html'):
    keep.add('-'.join(f.parent.relative_to(out).parts))
n = 0
for f in (out / 'og').glob('*.jpg'):
    if f.stem not in keep:
        f.unlink(); n += 1
print('og 정리: 지운 파일', n)
PY
$PY -I scripts/rss_posts.py out   # RSS 본문 전체(네이버 RSS 가이드)
$PY -I scripts/slim.py out        # 페이지 무게 줄이기(RSC 꼬리표·미리 받기 줄 제거) — postbuild 뒤, 푸시 전
REMOTE=${DEPLOY_REMOTE:-$(git remote get-url origin)}   # 자동 실행(깃허브 액션)에서는 토큰이 든 주소를 DEPLOY_REMOTE 로 받는다
# 바뀐 파일만 올린다 — deploy 브랜치 최신 커밋 위에 덧붙인다
GD="$PWD/.deploy.git"
rm -rf "$GD"; git --git-dir="$GD" init -q -b deploy
git --git-dir="$GD" fetch -q --depth 1 "$REMOTE" deploy 2>/dev/null && git --git-dir="$GD" reset -q --soft FETCH_HEAD || true
git --git-dir="$GD" --work-tree=out add -A
git --git-dir="$GD" --work-tree=out -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -q -m "deploy: $(date +%F)" || echo "바뀐 파일 없음"
git --git-dir="$GD" push -q "$REMOTE" deploy
rm -rf "$GD"
echo "deploy 브랜치 갱신 완료: $(find out -name '*.html' | wc -l) html"
