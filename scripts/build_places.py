"""키워드 엑셀의 지역 162곳(시·군 9 + 읍·면·동 153) + 공공데이터 → data/places.json
  python -I scripts/build_places.py
출처(공공데이터만):
  행정안전부 '행정동별 세대원수별 주민등록 세대수' 2026.09.30 (data/raw/mois_households_20260930.csv) — 9개 시·군 모두 있음
  K-apt 공동주택관리정보시스템 '단지 기본정보' 2026.10.26 (data/raw/kapt_basic_20261026.xlsx) — 단지명·사용승인일·세대수·최고층수만 쓴다.
    봉화군은 등록 단지가 0곳이다(자료 없음 → 세대 자료만).
키워드의 읍·면·동은 행정동이다. 단지는 K-apt 의 읍면 또는 법정동 이름이 행정동 이름과 그대로 같은 곳에만 붙인다(배관닥터와 같은 방식).
  영주1동·휴천1동·가흥1동처럼 법정동(영주동·휴천동·가흥동)을 나눈 행정동에는 단지를 붙이지 않는다 — 어느 행정동인지 자료에 없다.
출장소(문경읍갈평출장소 등)는 세대 자료에서 따로 집계되어 있어 그 읍·면에 합친다(units 에 이름을 남긴다).
"""
import csv, json, re, sys, warnings
from collections import Counter
from pathlib import Path
import openpyxl

warnings.filterwarnings('ignore'); sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
XLSX = ROOT / 'keywords/키워드리스트.xlsx'


def num(v):
    try: return int(float(v))
    except (TypeError, ValueError): return 0


def clean(name):
    n = re.sub(r'\s+', ' ', str(name)).strip()
    n = re.sub(r'\s*입주자대표회의$', '', n)
    n = re.sub(r'\s*\([^)]*\)\s*', ' ', n).strip().replace(',', '·')
    return re.sub(r'\s*아파트$', '', n)


ws = openpyxl.load_workbook(ROOT / 'data/raw/kapt_basic_20261026.xlsx', read_only=True)['sheet1']; ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
APT = [dict(sgg=r['시군구'] or '', area=r['읍면'] or r['동리'] or '', name=clean(r['단지명']), year=num(str(r['사용승인일'] or '')[:4]), hh=num(r['세대수']),
            floor=num(r['최고층수(건축물대장상)']) or num(r['최고층수']))
       for r in (dict(zip(head, x)) for x in it) if r['단지명'] and num(str(r['사용승인일'] or '')[:4])]
MOIS = [r for r in csv.DictReader(open(ROOT / 'data/raw/mois_households_20260930.csv', encoding='cp949')) if r['읍면동명']]


def households(rows):
    if not rows: return None
    t = sum(int(r['전체세대수']) for r in rows)
    return dict(total=t, one=round(sum(int(r['1인세대']) for r in rows) * 100 / t), family=round(sum(int(r['3인세대']) + int(r['4인세대']) for r in rows) * 100 / t),
                units=[r['읍면동명'] for r in rows])


def summary(a):
    if not a: return None
    a = sorted(a, key=lambda x: -x['hh'])
    return dict(count=len(a), hh=sum(x['hh'] for x in a), oldest=min(x['year'] for x in a), newest=max(x['year'] for x in a),
                since2015=sum(x['year'] >= 2015 for x in a), before2005=sum(x['year'] < 2005 for x in a), maxFloor=max(x['floor'] for x in a),
                top=[dict(name=x['name'], year=x['year'], hh=x['hh'], floor=x['floor'], dong=x['area']) for x in a[:6]])


rows = list(openpyxl.load_workbook(XLSX, read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True))
cities, dongs = [], []
for r in rows:
    if r[2] not in cities: cities.append(r[2])
    if r[3] and (r[2], r[3]) not in dongs: dongs.append((r[2], r[3]))

places = {}
for c in cities:
    off = next(c + s for s in ('시', '군') if any(r['시군구명'] == c + s for r in MOIS))
    m = [r for r in MOIS if r['시군구명'] == off]
    sido = m[0]['시도명']
    kinds = Counter('읍' if r['읍면동명'].endswith('읍') else '면' if r['읍면동명'].endswith('면') else '동' for r in m if '출장소' not in r['읍면동명'])
    note = ' · '.join(f'{kinds[k]}개 {k}' for k in ('읍', '면', '동') if kinds[k])
    places[c] = dict(key=c, name=c, city=c, kind='시', parent='', admin=f'{sido} {off}', off=off, note=note,
                     apt=summary([a for a in APT if a['sgg'] == off]), hh=households(m))
    for cc, d in dongs:
        if cc != c: continue
        md = [r for r in m if r['읍면동명'] == d or (d[-1] in '읍면' and r['읍면동명'].startswith(d) and r['읍면동명'].endswith('출장소'))]
        assert md, (c, d)
        places[f'{c} {d}'] = dict(key=f'{c} {d}', name=d, city=c, kind='동', parent=c, admin=f'{sido} {off} {d}', off=off, note='읍·면' if d[-1] in '읍면' else '',
                                  apt=summary([a for a in APT if a['sgg'] == off and a['area'] == d]), hh=households(md))

assert len(places) == 162, len(places)
json.dump({'_source': '행정안전부 주민등록 세대 2026.09.30 · K-apt 단지 기본정보 2026.10.26', 'cityOrder': cities, 'places': places},
          open(ROOT / 'data/places.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
dong = [p for p in places.values() if p['kind'] == '동']
print(dict(Counter(p['kind'] for p in places.values())), '| 동: 세대 있음', sum(1 for p in dong if p['hh']), '· 단지 있음', sum(1 for p in dong if p['apt']))
print('단지 없는 시·군', [p['key'] for p in places.values() if p['kind'] == '시' and not p['apt']])
for c in cities: print(c, places[c]['admin'], places[c]['note'], places[c]['hh']['total'], places[c]['apt'] and places[c]['apt']['count'])
