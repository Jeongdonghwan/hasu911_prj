"""예전 주소 5개와 404·301 규칙을 실제 서버에서 확인해 표로 낸다(TEST-RISENERGY.md).
   python -I scripts/legacy_check.py [https://www.risenergy.kr]"""
import html, re, sys, urllib.error, urllib.request
sys.stdout.reconfigure(encoding='utf-8')
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://www.risenergy.kr').rstrip('/')
KEY = '85b4e6d3-46e8-42c7-bbb7-f779985332e6'
OLD = ['/', '/app/klass/17324', '/app/contract/privacy', '/app/explorer?type=klass', f'/app/board/keys?boardKey={KEY}']
# (주소, 기대 응답코드, 301 이면 기대 Location)
RULES = [('/app/explorer', 404, None), ('/app/explorer?type=board', 404, None), ('/app/explorer?type=klass&page=2', 404, None),
         ('/app/board/keys', 404, None), ('/app/board/keys?boardKey=0000', 404, None), (f'/app/board/keys?boardKey={KEY}&p=2', 404, None),
         ('/app/klass/17324?x=1', 404, None), ('/app/board/list', 404, None), ('/app/', 404, None),
         ('/app/klass/17324/', 301, f'{BASE}/app/klass/17324'), ('/app/explorer/?type=klass', 301, f'{BASE}/app/explorer?type=klass'),
         # 번호표(data/ab.json 17299~17352)·게시글(1~30)에 없는 번호 = 공개될 일이 없는 번호 → 404. (17325 는 공개 글이라 404 표본에서 뺐다, 2026-12-23)
         ('/app/klass/17353', 404, None), ('/app/board/keys/9999', 404, None), ('/app/klass/17324/index.html', 404, None),
         ('/cases/', 404, None)]

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
opener = urllib.request.build_opener(NoRedirect)

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'site-check/1.0'})
    try:
        with opener.open(req, timeout=20) as r: return r.status, r.headers, r.read().decode('utf-8', 'ignore')
    except urllib.error.HTTPError as e: return e.code, e.headers, ''

fail = 0
print('| 주소 | 상태코드 | title | canonical |\n|---|---|---|---|')
for p in OLD:
    st, _, body = get(BASE + p)
    t = re.search(r'<title>(.*?)</title>', body, re.S); c = re.search(r'<link rel="canonical" href="([^"]*)"', body)
    t, c = html.unescape(t.group(1)) if t else '', html.unescape(c.group(1)) if c else ''
    ok = st == 200 and c == BASE + p
    fail += not ok
    print(f"| {p} | {st} | {t} | {c}{'' if ok else ' ← 다름'} |")
print('\n| 주소 | 기대 | 실제 | |\n|---|---|---|---|')
for p, want, loc in RULES:
    st, h, _ = get(BASE + p)
    got = h.get('Location', '') if st in (301, 302) else ''
    ok = st == want and (loc is None or got in (loc, loc[len(BASE):]))
    fail += not ok
    print(f"| {p} | {want}{' → ' + loc[len(BASE):] if loc else ''} | {st}{' → ' + got if got else ''} | {'맞음' if ok else '틀림'} |")
# 사이트맵에 실린 번호 주소(A 글·게시글)와 /area/ 주소 — 표본 하나씩: 200 · / 붙이면(떼면) 301 · 쿼리 붙이면 404
sm = ''.join(get(f'{BASE}/{n}')[2] for n in ('sitemap.xml', 'sitemap-gangwon.xml', 'sitemap-chungbuk.xml', 'sitemap-gyeongbuk.xml'))
locs = [html.unescape(x)[len(BASE):] for x in re.findall(r'<loc>(.*?)</loc>', sm)]
print('\n| 주소 | 기대 | 실제 | |\n|---|---|---|---|')
for pat in (r'/app/klass/(?!17324$)\d+', r'/app/board/keys/\d+', r'/area/[^/]+/', r'/area/[^/]+/[^/]+/'):
    p = next((l for l in locs if re.fullmatch(pat, l)), None)
    if not p: print(f'| {pat} | 사이트맵에 있음 | 없음 | 틀림 |'); fail += 1; continue
    other = p[:-1] if p.endswith('/') else p + '/'      # 대표 주소가 아닌 꼴 → 대표 주소로 301
    for u, want, loc in ((p, 200, None), (other, 301, BASE + p)) + (() if p.endswith('/') else ((p + '?x=1', 404, None),)):
        st, h, _ = get(BASE + u)
        got = h.get('Location', '') if st in (301, 302) else ''
        ok = st == want and (loc is None or got in (loc, loc[len(BASE):]))
        fail += not ok
        print(f"| {u} | {want}{' → ' + loc[len(BASE):] if loc else ''} | {st}{' → ' + got if got else ''} | {'맞음' if ok else '틀림'} |")
print('\n| 주소 | 기대 | 실제 | |\n|---|---|---|---|')
host = BASE.split('//')[1]
for u in (f'http://{host}/', f"https://{host.replace('www.', '', 1)}/", f"http://{host.replace('www.', '', 1)}/app/klass/17324"):
    st, h, _ = get(u)
    want = BASE + '/' + u.split('/', 3)[3]
    ok = st == 301 and h.get('Location', '') == want
    fail += not ok
    print(f"| {u} | 301 → {want} | {st} → {h.get('Location', '')} | {'맞음' if ok else '틀림'} |")
print(f'\n틀림 {fail}')
sys.exit(1 if fail else 0)
