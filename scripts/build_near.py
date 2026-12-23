"""가까운 읍·면·동 순서 → data/near.json  {"원주 단구동": ["원주 개운동", ...]}  (같은 시·군 안, 행정동 경계 중심점 거리순)
   python -I scripts/build_near.py [행정동 geojson]"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
GEO = sys.argv[1] if len(sys.argv) > 1 else 'C:/side_Prj/region_kw_prj/data/hjd_20261001.geojson'
places = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']

def center(g):
    pts = [p for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]) for p in poly[0]]
    return sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)

geo = {f['properties']['adm_nm']: center(f['geometry']) for f in json.load(open(GEO, encoding='utf-8'))['features']}
pos, miss = {}, []
for k, P in places.items():
    if P['kind'] != '동': continue
    # 합쳐 쓴 곳(hh.units 여러 개)은 그 행정동들의 중심 평균
    cs = [geo[f"{P['admin'].rsplit(' ', 1)[0]} {u}"] for u in (P.get('hh') or {}).get('units', [P['name']]) if f"{P['admin'].rsplit(' ', 1)[0]} {u}" in geo]
    if cs: pos[k] = (sum(c[0] for c in cs) / len(cs), sum(c[1] for c in cs) / len(cs))
    else: miss.append(k)
near = {k: sorted((o for o in pos if o != k and places[o]['city'] == places[k]['city']),
                  key=lambda o: ((pos[o][0] - pos[k][0]) * 0.8) ** 2 + (pos[o][1] - pos[k][1]) ** 2) for k in pos}
json.dump(near, open(ROOT / 'data/near.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False)
print('가까운 순서', len(near), '곳 · 좌표 없음', miss)
