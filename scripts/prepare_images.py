"""업체가 준 현장 사진 21장 → data/cases.json + public/img/<id>.webp (긴 변 960) + 'top' 사진은 og 배경용 jpg
   python -I scripts/prepare_images.py [원본 폴더]      # 기본 원본: ~/Downloads/새 폴더 (30) (읽기만 함)
고른 사진 목록: source/cases_src.json
  [{"n": 원본 번호(파일 이름 끝 _NN_), "crop": [왼쪽, 위, 오른쪽, 아래] (0~1, 없으면 전체), "space": "짧은 제목", "scene": "보이는 것 한 문장", "where": "장소 유형(지역명 없음)", "tags": [...]}]
잘라 낸 것(crop): 17 가게 간판·다른 차 번호판·행인, 18 다른 차·광고물, 19 가장자리 간판 글자. 근거 source/FACTS.md.
tags = 분류 키(하수구·싱크대·변기·고압세척·배관·배수구·역류·욕실) + '차량' + 'top'(페이지 상단·og 배경). 촬영 지역은 모르므로 적지 않는다.
"""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Downloads' / '새 폴더 (30)'
OUT = ROOT / 'public' / 'img'
shots = json.loads((ROOT / 'source' / 'cases_src.json').read_text(encoding='utf-8'))
files = {int(re.search(r'_(\d+)_\.jpg$', f.name).group(1)): f for f in SRC.glob('*.jpg')}

cases = []
OUT.mkdir(parents=True, exist_ok=True)
for i, s in enumerate(shots, 1):
    cid = f'w{i:03d}'
    im = ImageOps.exif_transpose(Image.open(files[s['n']])).convert('RGB')   # EXIF 회전 반영, 저장 때 EXIF(위치 정보)는 빠진다
    if s.get('crop'):
        l, t, r, b = s['crop']; im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    im.thumbnail((960, 960), Image.LANCZOS)
    for q in (72, 62, 52, 42):   # 잔무늬 많은 사진(흙·타일)만 110KB 아래로 품질을 내린다
        im.save(OUT / f'{cid}.webp', 'WEBP', quality=q, method=6)
        if (OUT / f'{cid}.webp').stat().st_size <= 110 * 1024: break
    if 'top' in s['tags']:  # og 배경용
        im.save(OUT / f'{cid}.jpg', 'JPEG', quality=78, optimize=True, progressive=True)
    cases.append(dict(id=cid, src=s['n'], where=s['where'], space=s['space'], scene=s['scene'], tags=s['tags'], w=im.width, h=im.height))
(ROOT / 'data' / 'cases.json').write_text(json.dumps({'cases': cases}, ensure_ascii=False, indent=1), encoding='utf-8')
print('사진', len(cases), '· top', sum('top' in c['tags'] for c in cases))
