// 허브 title·description 점검 — 162 지역 허브 + 11 분류 허브: title 36~40자, description 72~80자, 서로 중복 0
import { PLACES } from '../lib/data';
import { SVC_ORDER } from '../lib/svc';
import { placeMeta, svcMeta } from '../lib/meta';
const all = [...Object.values(PLACES).map((P) => ({ k: P.key, ...placeMeta(P) })), ...SVC_ORDER.map((k) => ({ k: `분류 ${k}`, ...svcMeta(k) }))];
let bad = 0;
const t = new Set<string>(), d = new Set<string>();
for (const m of all) {
  const e = [];
  if (m.title.length < 36 || m.title.length > 40) e.push(`title ${m.title.length}`);
  if (m.description.length < 72 || m.description.length > 80) e.push(`desc ${m.description.length}`);
  if (t.has(m.title)) e.push('title 중복'); if (d.has(m.description)) e.push('desc 중복');
  t.add(m.title); d.add(m.description);
  if (e.length) { bad++; console.log(m.k, e.join(','), '|', m.title, '|', m.description); }
}
const kl = all.map((m) => m.keywords.length);
console.log(`허브 ${all.length} · 미달 ${bad} · 메타 키워드 글자 ${Math.min(...kl)}~${Math.max(...kl)}`);
for (const k of ['원주', '영주 풍기읍', '봉화 석포면', '분류 싱크대', '분류 트랩']) { const m = all.find((x) => x.k === k)!; console.log(`${k}\n  ${m.title} (${m.title.length})\n  ${m.description} (${m.description.length})\n  ${m.keywords} (${m.keywords.length})`); }
