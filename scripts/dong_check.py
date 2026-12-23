"""동 페이지 글(content/dong/*.json) 형식 점검 + 동 이름을 뺀 본문이 서로 얼마나 겹치는지.
   python -I scripts/dong_check.py            # 글(JSON) 기준
   python -I scripts/dong_check.py out        # 빌드된 페이지 <main> 기준(표·링크·사진 설명까지 포함) — 공개 전 판정은 이쪽
겹침 = 두 쪽에 함께 있는 8글자 조각 수 / 짧은 쪽의 조각 수 (동 이름은 ○ 로 바꾼 뒤, 공백 제외). 같은 문장 = 글자 그대로 같은 문장의 비율.
LIMIT(30%)를 넘는 쪽은 공개하지 않는다(data/open.json 을 false 로)."""
import html, json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
LIMIT, N = 0.30, 8
NSEC, NFAQ = 7, 4   # ab_check 가 8·5 로 바꿔 쓴다(A·B 글은 질문형 절 1개·질문 5개)
KEYS = ['하수구막힘', '싱크대막힘', '변기막힘', '하수구역류', '배관청소', '욕실 배수구막힘']
BAN = re.compile(r'(24시|당일|야간|주말|보증|A/S|무상|무료|환불|0원|만원|%|최저|1위|경력|후기|누수|출발|많이 찾|문의가 많|자주 갑)')
places = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']
sents = lambda t: [x.strip() for x in re.split(r'(?<=[.?!])\s+', t) if len(x.strip()) > 8]
grams = lambda t: {t[i:i + N] for i in range(len(t) - N + 1)}

def fmt(key, d):
    P, bad = places[key], []
    name = P['name']
    if len(sents(d['lead'])) != 2: bad.append('lead 2문장 아님')
    S = d['sections']
    if len(S) != NSEC: bad.append(f'절 {len(S)}개')
    for k in KEYS:
        if sum(1 for x in S[:6] if x['h'].startswith(f'{name} {k},')) != 1: bad.append(f'소제목 없음·중복: {name} {k}, …')
    if S and not (P['city'] in S[-1]['h'] and name in S[-1]['h']): bad.append('마지막 절 h 에 시군·동 이름 없음')
    for x in S:
        n = len(sents(x['p']))
        if n < 4 or n > 6: bad.append(f"문단 {n}문장 | {x['h']}")
        if re.match(r'(그래서|그래도|그러면|반대로|다만|이때|또한)', x['p']): bad.append(f"접속어로 시작 | {x['h']}")
        ends = [s.rstrip('.?!').split(' ')[-1] for s in sents(x['p'])]
        if any(ends.count(e) >= 3 for e in ends): bad.append(f"같은 끝맺음 3회 | {x['h']}")
    if len(d['faq']) != NFAQ: bad.append(f"FAQ {len(d['faq'])}개")
    for q in d['faq']:
        a = sents(q['a'])
        if len(a) < 3 or len(a[0]) < 14: bad.append(f"답 짧음 | {q['q']}")
    body = ' '.join([d['lead']] + [x['p'] for x in S] + [q['a'] for q in d['faq']])
    full = body + ' ' + ' '.join([x['h'] for x in S] + [q['q'] for q in d['faq']])
    n = len(re.sub(r'\s', '', body))
    if n < 1800: bad.append(f'글자 {n}')
    m = BAN.search(full)
    if m: bad.append(f'쓰지 않는 말 | {full[max(0, m.start() - 10):m.end() + 10]}')
    ss = sents(body)
    if len(set(ss)) != len(ss): bad.append('한 글 안 같은 문장')
    return n, bad

def main():
    docs, bad = {}, []
    for f in sorted((ROOT / 'content/dong').glob('*.json')):
        city, name = f.stem.split('-', 1); key = f'{city} {name}'
        if key not in places: bad.append(f'{f.name}: 그런 동 없음'); continue
        d = json.load(open(f, encoding='utf-8'))
        n, b = fmt(key, d)
        bad += [f'{key}: {x}' for x in b]
        text = ' '.join([d['lead']] + [f"{x['h']} {x['p']}" for x in d['sections']] + [f"{q['q']} {q['a']}" for q in d['faq']])
        if len(sys.argv) > 1:   # 빌드된 페이지 기준
            page = Path(sys.argv[1]) / 'area' / city / name / 'index.html'
            if not page.exists(): continue
            m = re.search(r'(?is)<main\b[^>]*>(.*?)</main>', page.read_text(encoding='utf-8'))
            text = re.sub(r'\s+', ' ', html.unescape(re.sub(r'(?s)<[^>]+>', ' ', re.sub(r'(?is)<(script|style|svg)\b.*?</\1>', '', m.group(1)))))
        text = text.replace(name, '○')
        docs[key] = (n, set(sents(text)), grams(re.sub(r'\s', '', text)))
    ks = list(docs); rows = []
    for a in ks:
        best = (0.0, 0.0, '-')
        for b in ks:
            if a == b: continue
            g = len(docs[a][2] & docs[b][2]) / min(len(docs[a][2]), len(docs[b][2]))
            s = len(docs[a][1] & docs[b][1]) / min(len(docs[a][1]), len(docs[b][1]))
            if g > best[0]: best = (g, s, b)
        rows.append((a, docs[a][0], *best))
    print(f"겹침 ({'빌드된 페이지' if len(sys.argv) > 1 else '글'} 기준, 동 이름 제외, {N}글자 조각) — 한도 {LIMIT:.0%}")
    print('| 동 | 글자 | 가장 겹치는 동 | 겹침 | 같은 문장 | 판정 |\n|---|---|---|---|---|---|')
    for a, n, g, s, b in sorted(rows, key=lambda r: -r[2]):
        print(f"| {a} | {n:,} | {b} | {g:.0%} | {s:.0%} | {'공개 보류' if g > LIMIT else '통과'} |")
    over = [r[0] for r in rows if r[2] > LIMIT]
    print(f'글 {len(ks)}편 · 한도 넘음 {len(over)}편' + (f': {", ".join(over)}' if over else ''))
    print(f'미달 {len(bad)}' + ''.join(f'\n{x}' for x in bad))
    sys.exit(1 if bad or over else 0)

def demo():
    a = grams('가나다라마바사아자차카타'); b = grams('가나다라마바사아자차XY')
    assert len(a & b) / min(len(a), len(b)) > 0.5 and not (grams('전혀다른글자들이여기에있다') & a)
    assert sents('첫 문장은 이렇게 씁니다. 둘째 문장도 이렇게 씁니다.') .__len__() == 2

if __name__ == '__main__':
    demo(); main()
