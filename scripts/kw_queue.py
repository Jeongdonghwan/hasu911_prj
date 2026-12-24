"""키워드 글 발행 순서 → data/kw_queue.json (slug 목록).   python -I scripts/kw_queue.py
순서: ① A·B 시험에 없는 시(상주·영주·문경·예천·봉화·단양)의 시 단위 ② 시험 시(원주·안동·제천)의 시 단위
      ③ 시험 동 50곳이 아닌 읍·면·동 ④ 시험 동 50곳(A·B 글과 같은 검색어라 맨 뒤 — TEST-RISENERGY.md)
      ⑤ 하는지 확인 안 된 작업 낱말(교체·설치·정화조)은 맨 끝.
묶음 안에서는 검색수 큰 것 먼저, 같으면 site-pages.json 순서."""
import json
P = json.load(open('data/site-pages.json', encoding='utf-8'))['pages']
ab = json.load(open('data/ab.json', encoding='utf-8'))
LAST = {'변기교체', '세면대교체', '배관교체', '싱크대배관교체', '변기설치', '정화조막힘'}
def tier(p):
    if p['word'] in LAST: return 5
    if p['unit'] == '시': return 2 if p['city'] in ab['city'] else 1
    return 4 if p['place'] in ab['dong'] else 3
q = sorted(P, key=lambda p: (tier(p), -(p['vol'] or 0), p['n']))
json.dump([p['slug'] for p in q], open('data/kw_queue.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if __name__ == '__main__':
    import collections
    assert len(q) == len(P) == len({p['slug'] for p in P})
    print(len(q), collections.Counter(tier(p) for p in q))
