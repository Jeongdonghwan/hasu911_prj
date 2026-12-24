"""페이지별 og 이미지(1200x630 JPEG) → public/og/<key>.jpg  (home, area, cases, service, qna, about, area-<시군>, area-<시군>-<읍면동>, service-<분류>, <키워드 슬러그>, qna-<슬러그>)
   python -I scripts/make_og.py           # 없는 것만 생성
   python -I scripts/make_og.py --force   # 전부 다시
배경 = 현장 사진(public/img/w*.jpg, 'top' 태그) 어둡게, 글자 = 굵은 한글 키워드.
키워드 페이지는 열린 묶음(OPEN_WAVE, 없으면 data/drip.json — 오픈일이 비어 있으면 1번 묶음) 가운데 새로 쓴 글(content/pages)이 있는 쪽만 만든다.
Q&A(content/qna)는 공개일이 지난 것만.
네이버는 og 이미지를 가운데 정사각형으로 잘라 보여 주므로 글자는 가운데 630px 안쪽에 둔다.
"""
import datetime, json, os, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'og'
W, H = 1200, 630
SAFE_L, SAFE_W = 300, 600  # 가운데 정사각형(285~915) 안쪽
BRAND, PHONE = '하수대장911', '010-3022-0070'  # lib/site.ts 와 맞출 것
NAVY, ACCENT = (15, 92, 82), (255, 90, 43)  # globals.css --navy · 강조(밝게)
# 윈도우는 맑은 고딕, 리눅스(예약 작업)는 Noto CJK — fonts-noto-cjk 패키지
_FONTS = [(r'C:\Windows\Fonts\malgunbd.ttf', r'C:\Windows\Fonts\malgun.ttf'),
          ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),
          ('/usr/share/fonts/google-noto-cjk/NotoSansCJK-Bold.ttc', '/usr/share/fonts/google-noto-cjk/NotoSansCJK-Regular.ttc')]
BOLD, REG = next((f for f in _FONTS if Path(f[0]).exists()), _FONTS[0])


def fnv(s):  # lib/data.ts hash 와 같은 FNV-1a
    h = 2166136261
    for ch in s:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h


def base(path):
    im = Image.open(path).convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im = ImageEnhance.Brightness(im.crop((l, t, l + W, t + H))).enhance(0.38)
    return Image.blend(im, Image.new('RGB', (W, H), NAVY), 0.35)


def wrap(d, text, font, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def render(bases, key, title, sub):
    im = bases[fnv(key) % len(bases)].copy()
    d = ImageDraw.Draw(im)
    size = 76
    while True:
        f = ImageFont.truetype(BOLD, size)
        lines = wrap(d, title, f, SAFE_W)
        if (len(lines) <= 3 and all(d.textlength(x, font=f) <= SAFE_W for x in lines)) or size <= 40:
            break
        size -= 4
    y = 300 - len(lines) * size * 0.62
    d.rectangle((SAFE_L, y - 34, SAFE_L + 70, y - 26), fill=ACCENT)
    for ln in lines:
        d.text((SAFE_L, y), ln, font=f, fill='white'); y += size * 1.2
    d.text((SAFE_L, y + 14), sub, font=ImageFont.truetype(REG, 28), fill=(214, 226, 236))
    d.text((SAFE_L, 540), f'{BRAND}  ·  {PHONE}', font=ImageFont.truetype(BOLD, 28), fill=ACCENT)
    im.save(OUT / f'{key}.jpg', 'JPEG', quality=72, optimize=True, progressive=True)


def blog_posts(folder='qna', key='q'):  # content/<folder>/*.md ('_' 시작 = 비공개, 공개일이 빌드일보다 미래면 제외 — lib/blog.ts 와 같은 규칙) → [(slug, title)]
    today = os.environ.get('BUILD_DATE') or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')
    out = []
    for f in sorted((ROOT / 'content' / folder).glob('[!_]*.md')):
        head = f.read_text(encoding='utf-8').split('\n---', 1)[0]  # 첫 '---' ~ 닫는 '---' 앞
        meta = dict(re.findall(r'^(\w+):\s*(.*?)\s*$', head, re.M))
        date = meta.get('date') or meta.get('publishedAt') or ''
        if meta.get('slug') and meta.get(key) and re.fullmatch(r'\d{4}-\d{2}-\d{2}', date) and date <= today:
            out.append((meta['slug'], meta[key].strip('\'"')))
    return out


def main():
    force = '--force' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    pages = json.loads((ROOT / 'data' / 'site-pages.json').read_text(encoding='utf-8'))['pages']
    places = json.loads((ROOT / 'data' / 'places.json').read_text(encoding='utf-8'))['places']
    drip = json.loads((ROOT / 'data' / 'drip.json').read_text(encoding='utf-8'))
    wave = int(os.environ.get('OPEN_WAVE') or 0)
    if not wave and drip.get('launch'):
        sys.path.insert(0, str(ROOT / 'scripts' / 'drip'))
        from drip_status import status
        today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date()
        wave = status(drip, today)[0]
    wave = max(1, wave)
    kw_open = json.loads((ROOT / 'data' / 'kw_open.json').read_text(encoding='utf-8'))   # 키워드 글은 공개일이 적힌 쪽만(2026-12-24)
    svc = {'하수구': '하수구 막힘', '싱크대': '싱크대 막힘', '변기': '변기 막힘', '고압세척': '고압세척·배관 청소', '배관': '배관 막힘·내시경', '배수구': '배수구 막힘',
           '역류': '하수구·배수구 역류', '욕실': '욕실·세면대 배수구 막힘', '악취': '하수구 냄새·악취', '트랩': '하수구 트랩', '업체': '하수구 뚫는 업체'}  # lib/svc.ts SVC 이름
    written = lambda slug: (ROOT / 'content' / 'pages' / f'{slug}.json').exists()
    SUB = '관통기 · 배관 내시경 · 고압세척'
    ab = json.loads((ROOT / 'data' / 'ab.json').read_text(encoding='utf-8'))   # A 주소(/app/klass/<번호>) — 그 번호의 묶음 대표 키워드로
    AB_W = {1: '하수구막힘·배수구막힘', 2: '싱크대막힘·변기막힘'}
    jobs = [('home', '하수구막힘·싱크대막힘·변기막힘', '원주 · 안동 · 상주 · 제천 · 문경 · 영주'),
            ('app-explorer', '동네 찾기', '시·군 9곳 · 읍·면·동별'),
            ('area', '지역별 하수구', '시·군 9곳 · 읍·면·동별'),
            ('app-board-keys', '현장 사례', SUB),
            ('app-klass-17324', '하수구막힘 원인과 배관청소', SUB),
            ('app-contract-privacy', '배관청소 비용과 작업 순서', SUB),
            ('service', '하수구·싱크대·변기 막힘 작업', SUB),
            ('about', f'{BRAND} 소개', SUB),
            ('qna', '자주 묻는 질문', '하수구 · 싱크대 · 변기 막힘')] + \
           [(f"area-{P['city']}" if P['kind'] == '시' else f"area-{P['city']}-{P['name']}", f"{P['key']} 하수구·싱크대·변기 막힘", P['admin']) for P in places.values()] + \
           [(f"app-klass-{v['no']}", f"{k} {AB_W[v['a']]}", places[k]['admin']) for k, v in {**ab['city'], **ab['dong']}.items()] + \
           [(f'app-board-keys-{f.stem}', json.loads(f.read_text(encoding='utf-8'))['title'], '현장 사례 · 증상별 작업 방법') for f in sorted((ROOT / 'content' / 'board').glob('[0-9]*.json'))] + \
           [(f'service-{k}', v, SUB) for k, v in svc.items()] + \
           [(p['slug'], p['kw'], '막힌 자리 확인 뒤 작업 · 전화 문의') for p in pages if p['slug'] in kw_open and written(p['slug'])] + \
           [(f'qna-{s}', t, '자주 묻는 질문') for s, t in blog_posts('qna', 'q')]
    jobs = [j for j in jobs if force or not (OUT / f'{j[0]}.jpg').exists()]
    bases = [base(p) for p in sorted((ROOT / 'public' / 'img').glob('w*.jpg'))] if jobs else []
    assert not jobs or bases, 'og 배경 사진(public/img/w*.jpg) 없음 — prepare_images.py 먼저'
    for i, (key, title, sub) in enumerate(jobs, 1):
        render(bases, key, title, sub)
        if i % 200 == 0:
            print(i, '/', len(jobs))
    print('생성', len(jobs))


if __name__ == '__main__':
    assert fnv('a') == 0xE40C292C  # FNV-1a 기준값
    main()
