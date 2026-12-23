"""공개 묶음 켜기 — data/batches.json 의 1~N 묶음 동(A·B 두 주소)과 그 시 페이지(A = /app/klass/<시 번호>, B = /area/<시>/)·B 목록(/area/)을 data/open.json 에서 true 로.
   python -I scripts/open_batch.py 1     # 오픈일
   python -I scripts/open_batch.py 4     # 전부(로컬에서 100편을 한꺼번에 볼 때도 이것)
끄는 일은 하지 않는다(이미 연 주소는 그대로 둔다)."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
n = int(sys.argv[1])
AB = json.load(open(ROOT / 'data/ab.json', encoding='utf-8')); ab = AB['dong']
bt = json.load(open(ROOT / 'data/batches.json', encoding='utf-8'))['batch']
op = json.load(open(ROOT / 'data/open.json', encoding='utf-8'))
keys = [k for b in range(1, n + 1) for k in bt[str(b)]]
for k in keys:
    city, name = k.split(' ', 1)
    op['/area/'] = op[f'/area/{city}/'] = op[f'/area/{city}/{name}/'] = op[f"/app/klass/{ab[k]['no']}"] = True
    if city in AB['city']: op[f"/app/klass/{AB['city'][city]['no']}"] = True   # A 시 페이지(17350~)도 같이
json.dump(op, open(ROOT / 'data/open.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(f'{n}묶음까지 동 {len(keys)}곳(글 {len(keys) * 2}편) 공개 값 켬')
