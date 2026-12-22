// 조합 글의 지식 문장(지역 사실 절 제외)을 전부 모아 읽어 본다 — npx tsx scripts/x_uniq.ts
import { ALL_PAGES } from '../lib/data';
import { ray } from '../lib/compose';
const u = new Map<string, number>();
for (const p of ALL_PAGES) {
  const r = ray(p, true);
  const t = [...r.sections.filter((_, i) => i !== 1).map((x) => x.p), ...r.faq.map((f) => f.a)].join(' ');
  for (const x of t.split(/(?<=[.?!])\s+/)) u.set(x, (u.get(x) || 0) + 1);
}
console.log('서로 다른 문장', u.size);
for (const x of [...u.keys()].sort()) console.log(x);
