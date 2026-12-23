"""현장 사례 게시글(content/board/<번호>.json) 점검 — 형식 + 게시글끼리, 게시글 ↔ 동 글(content/ab) 겹침.
   python -I scripts/board_check.py         # 글(JSON) 기준
   python -I scripts/board_check.py out     # 빌드된 페이지 <main> 기준
형식: title 18~28자·중복 없음, desc 60~78자, 절 5개, FAQ 3개, 본문(공백 제외) 1,300자 이상.
겹침 재는 법은 dong_check.py 와 같다(8글자 조각, 짧은 쪽 기준). LIMIT(30%)를 넘는 글은 공개하지 않는다."""
import html, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))   # -I 로 돌려도 옆 파일을 읽게
import dong_check as dc
ROOT = dc.ROOT
flat = lambda d: ' '.join([d.get('h1sub', ''), d.get('title', ''), d['lead'], d.get('summary', '')] + [f"{x['h']} {x['p']}" for x in d['sections']] + [f"{q['q']} {q['a']}" for q in d['faq']])
G = lambda t: dc.grams(re.sub(r'\s', '', t))
ov = lambda a, b: len(a & b) / max(1, min(len(a), len(b)))

def built(p):
    if not p.exists(): return None
    m = re.search(r'(?is)<main\b[^>]*>(.*?)</main>', p.read_text(encoding='utf-8'))
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'(?s)<[^>]+>', ' ', re.sub(r'(?is)<(script|style|svg)\b.*?</\1>', '', m.group(1)))))

def fmt(d, titles):
    bad, t = [], d.get('title', '')
    if not 18 <= len(t) <= 28: bad.append(f'title {len(t)}자')
    if t in titles: bad.append(f'title 중복 = {titles[t]}번')
    if not 60 <= len(d.get('desc', '')) <= 78: bad.append(f"desc {len(d.get('desc', ''))}자")
    if len(d['sections']) != 5: bad.append(f"절 {len(d['sections'])}개")
    if len(d['faq']) != 3: bad.append(f"FAQ {len(d['faq'])}개")
    n = len(re.sub(r'\s', '', ' '.join([d['lead']] + [x['p'] for x in d['sections']] + [q['a'] for q in d['faq']])))
    if n < 1300: bad.append(f'본문 {n}자')
    return n, bad

def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    files = sorted((ROOT / 'content/board').glob('[0-9]*.json'), key=lambda f: int(f.stem)) if (ROOT / 'content/board').exists() else []
    posts, bad, titles = {}, [], {}
    for f in files:
        try: d = json.load(open(f, encoding='utf-8')); n, e = fmt(d, titles)
        except Exception as x: bad.append(f'{f.name}: 읽지 못함({type(x).__name__})'); continue
        titles[d['title']] = f.stem
        t = built(out / 'app/board/keys' / f.stem / 'index.html') if out else flat(d)
        if t is None: bad.append(f'{f.stem}번: 빌드된 페이지 없음'); continue
        posts[int(f.stem)] = (d, n, G(t)); bad += [f'{f.stem}번: {x}' for x in e]
    if not posts: print('글 0편' + ''.join(f'\n{x}' for x in bad)); sys.exit(1 if bad else 0)
    # 동 글 — 동·시 이름을 ○·◇ 로 바꾼 뒤(ab_check 와 같다)
    ab = json.load(open(ROOT / 'data/ab.json', encoding='utf-8'))['dong']; dongs = {}
    for f in sorted((ROOT / 'content/ab').glob('*.json')):
        key, b = f.stem.rsplit('-', 1)[0].replace('-', ' ', 1), int(f.stem[-1])
        if key not in ab: continue
        city, name = key.split(' ', 1)
        t = built(out / ('app/klass/%d' % ab[key]['no'] if ab[key]['a'] == b else f'area/{city}/{name}') / 'index.html') if out else flat(json.load(open(f, encoding='utf-8')))
        if t: dongs[f'{key} 묶음{b}'] = G(t.replace(name, '○').replace(city, '◇'))
    print(f"게시글 겹침 ({'빌드된 페이지' if out else '글'} 기준, {dc.N}글자 조각) — 한도 {dc.LIMIT:.0%}")
    print('| 번호 | 분류 | title (글자) | desc 글자 | 본문 글자 | 가장 겹치는 게시글 | 겹침 | 가장 겹치는 동 글 | 겹침 | 판정 |\n|---|---|---|---|---|---|---|---|---|---|')
    over = 0
    for no, (d, n, g) in posts.items():
        p = max(((ov(g, g2), k) for k, (_, _, g2) in posts.items() if k != no), default=(0.0, '-'))
        a = max(((ov(g, g2), k) for k, g2 in dongs.items()), default=(0.0, '-'))
        hit = max(p[0], a[0]) > dc.LIMIT; over += hit
        print(f"| {no} | {d.get('cat', '')} | {d['title']} ({len(d['title'])}) | {len(d.get('desc', ''))} | {n:,} | {p[1]} | {p[0]:.0%} | {a[1]} | {a[0]:.0%} | {'넘음 — 공개 보류' if hit else '통과'} |")
    print(f'글 {len(posts)}편 · 동 글 {len(dongs)}편과 견줌 · 한도 넘음 {over}편')
    print(f'미달 {len(bad)}' + ''.join(f'\n{x}' for x in bad))
    sys.exit(1 if bad or over else 0)

def demo():
    assert ov(G('가나다라마바사아자차카타'), G('가나다라마바사아자차XY')) > 0.5 and ov(G('전혀다른글자들이여기에있다'), G('가나다라마바사아자차카타')) == 0
    ok = {'title': '가' * 20, 'desc': '나' * 70, 'lead': '다' * 100, 'sections': [{'h': 'h', 'p': '라' * 300}] * 5, 'faq': [{'q': 'q', 'a': '마' * 10}] * 3}
    assert fmt(ok, {}) == (1630, []) and fmt({**ok, 'title': '짧다'}, {})[1] == ['title 2자'] and 'title 중복 = 1번' in fmt(ok, {'가' * 20: '1'})[1]

if __name__ == '__main__':
    demo(); main()
