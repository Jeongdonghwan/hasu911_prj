"""keywords/키워드리스트.xlsx 첫 시트 전부(5,499행, 위에서부터) → data/site-pages.json
  python -I scripts/build_places.py   # 먼저
  python -I scripts/build_pages.py
열: No, 키워드, 시군, 읍면동, 단위, 단어, 분류, 우선순위, 네이버 월 검색수(시군만 조회 — 숫자가 아니면 '< 10' 등, vol 은 None).
엑셀 순서 = 우선순위 순서라 그대로 쓴다. 쪽 수를 줄이지 않는다.
오픈 묶음(wave): 파일 순서대로 4등분(25→50→75→100%, post-launch 규칙). 실제로 열리는 쪽은 그 묶음 안에서 새 글(content/pages)이 있는 쪽뿐이다(lib/data.ts).
슬러그 = 키워드의 빈칸을 '-' 로.
"""
import json, sys
from collections import Counter
from pathlib import Path
from openpyxl import load_workbook

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
places = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']
rows = list(load_workbook(ROOT / 'keywords/키워드리스트.xlsx', read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True))
N = len(rows)

pages, seen = [], set()
for i, (no, kw, city, dong, unit, word, cat, prio, vol) in enumerate(rows, 1):
    place = f'{city} {dong}' if dong else city
    slug = kw.replace(' ', '-')
    assert slug not in seen and place in places and kw == f'{place} {word}', (kw, slug)
    seen.add(slug)
    pages.append(dict(n=i, no=no, kw=kw, slug=slug, place=place, city=city, dong=dong or '', word=word, service=cat, unit='동' if dong else '시',
                      prio=prio, vol=vol if isinstance(vol, int) else None, wave=(i - 1) * 4 // N + 1))
json.dump({'pages': pages}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('페이지', len(pages), '묶음', dict(Counter(p['wave'] for p in pages)), '단위', dict(Counter(p['unit'] for p in pages)))
print('분류', dict(Counter(p['service'] for p in pages)), '| 단어', len({p['word'] for p in pages}), '| 시·군', len({p['city'] for p in pages}))
print('가장 긴 키워드', max(pages, key=lambda p: len(p['kw']))['kw'])
