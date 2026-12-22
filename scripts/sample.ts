// 표본 출력 — npx tsx scripts/sample.ts "영주 하수구막힘" ... (새 글이 있으면 새 글, 없으면 조합 글)
import { ALL_PAGES as OPEN_PAGES } from '../lib/data';
import { ray } from '../lib/compose';
for (const kw of process.argv.slice(2)) {
  const p = OPEN_PAGES.find((x) => x.kw === kw);
  if (!p) { console.log('없음', kw); continue; }
  const r = ray(p);
  console.log(`\n# ${r.title} | ${r.cat}\nH1: ${p.kw} / ${r.h1sub}\nD(${r.description.length}): ${r.description}\nL: ${r.lead}\nS: ${r.summary}\n${JSON.stringify(r.facts)}`);
  for (const x of r.sections) console.log(`## ${x.h}\n${x.p}`);
  for (const f of r.faq) console.log(`Q ${f.q}\nA ${f.a}`);
}
