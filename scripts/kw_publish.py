"""하루치 키워드 글 열기 — data/kw_queue.json 순서로, 글(content/pages)이 있고 점검(x_written.ts)을 통과한 것만 N개에 오늘 날짜를 적는다(data/kw_open.json).
   python -I scripts/kw_publish.py [N=100] [--date YYYY-MM-DD] [--dry]
같은 날 두 번 돌려도 그날 N개를 넘기지 않는다. 재고가 모자라면 있는 만큼만 연다. 처음 여는 날 data/open.json 의 /kw/ 를 true 로 바꾼다."""
import json, subprocess, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

def pick(queue, opened, ok, today, n):
    left = n - sum(1 for d in opened.values() if d == today)
    return [s for s in queue if s not in opened and s in ok][:max(0, left)]

if __name__ == '__main__':
    assert pick(['a', 'b', 'c', 'd'], {'a': '2026-01-01'}, {'b', 'd'}, '2026-01-02', 5) == ['b', 'd']
    assert pick(['a', 'b', 'c'], {'a': '2026-01-02'}, {'b', 'c'}, '2026-01-02', 2) == ['b']   # 같은 날 다시 돌려도 N개까지만
    args = [a for a in sys.argv[1:] if not a.startswith('--') and a[:2] != '20']
    n = int(args[0]) if args else 100
    today = sys.argv[sys.argv.index('--date') + 1] if '--date' in sys.argv else (datetime.now(timezone.utc) + timedelta(hours=9)).strftime('%Y-%m-%d')
    subprocess.run('npx tsx scripts/x_written.ts', shell=True, cwd=ROOT, capture_output=True)   # 미달이 있으면 종료코드 1 — 통과 목록은 파일로 받는다
    ok = set(json.load(open(ROOT / 'data/.kw_ok.json', encoding='utf-8')))
    queue = json.load(open(ROOT / 'data/kw_queue.json', encoding='utf-8'))
    f = ROOT / 'data/kw_open.json'; opened = json.load(open(f, encoding='utf-8'))
    new = pick(queue, opened, ok, today, n)
    if '--dry' not in sys.argv and new:
        opened.update({s: today for s in new})
        json.dump(opened, open(f, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
        o = ROOT / 'data/open.json'; O = json.load(open(o, encoding='utf-8'))
        if O.get('/kw/') is not True:
            O['/kw/'] = True; json.dump(O, open(o, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    print(f'{today} 새로 연 글 {len(new)} · 통과한 재고(안 연 것) {len(ok - set(opened) - set(new))} · 쓴 글 {len(list((ROOT / "content/pages").glob("*.json")))}')
