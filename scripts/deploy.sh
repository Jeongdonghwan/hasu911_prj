#!/usr/bin/env bash
# 빌드 결과(out/)만 deploy 브랜치로 올린다. 도메인·서버·저장소는 아직 미정(SITE.md) — 정해진 뒤에 쓴다.
#   bash scripts/deploy.sh <https://도메인>
# 열 묶음은 날짜로 정한다(data/drip.json 의 launch — 비어 있으면 1번 묶음). 새로 쓴 글(content/pages)이 있는 쪽만 열린다.
set -euo pipefail
URL=${1:?https://도메인}
cd "$(dirname "$0")/.."
PY=$(command -v python3 || command -v python)
$PY -I scripts/make_og.py   # og 이미지(public/og, git 제외): 없는 것만
rm -rf out
SITE_URL=$URL npx next build
rm -rf out/qna/_none  # Q&A 0편일 때 빌드용 자리표시
grep -q "$URL" out/sitemap.xml || { echo "sitemap에 도메인이 없음"; exit 1; }
$PY -I scripts/postbuild.py out   # sitemap 나누기·llms.txt
# 열린 페이지가 쓰는 og 이미지만 남긴다 (안 열린 키워드 파일명 노출·용량 방지)
$PY -I - <<'PY'
import json
from pathlib import Path
out = Path('out')
keep = {'home', 'area', 'cases', 'service', 'qna', 'about'}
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
REMOTE=$(git remote get-url origin)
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
