"""두 글(content/ab/*.json)에서 12자 이상 똑같이 이어지는 구간을 긴 순서로 보여 준다(동·시 이름은 빼고).
   python -I scripts/ab_shared.py 안동-안기동-1 안동-옥동-1"""
import json, re, sys
from difflib import SequenceMatcher
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
R = Path(__file__).resolve().parent.parent / 'content/ab'
def text(stem):
    d = json.load(open(R / f'{stem}.json', encoding='utf-8'))
    city, name = stem.rsplit('-', 1)[0].split('-', 1)
    t = ' '.join([d.get('h1sub', ''), d['lead'], d.get('summary', '')] + [f"{x['h']} {x['p']}" for x in d['sections']] + [f"{q['q']} {q['a']}" for q in d['faq']])
    return re.sub(r'\s', '', t.replace(name, '○').replace(city, '◇'))
a, b = text(sys.argv[1]), text(sys.argv[2])
bl = sorted((x for x in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks() if x.size >= 12), key=lambda x: -x.size)
print(f'12자 이상 같은 구간 {len(bl)}곳, 합 {sum(x.size for x in bl)}자 / {min(len(a), len(b))}자')
for x in bl: print(x.size, a[x.a:x.a + x.size])
