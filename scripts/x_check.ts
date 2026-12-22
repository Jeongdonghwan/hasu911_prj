// 조합기 점검(빌드 없이) — npx tsx scripts/x_check.ts
// 5,499쪽 전부를 조합 글로 돌려 본다(새 글이 있는 쪽도 조합 글 기준 — 뼈대인 title·h1 수식어·description 은 새 글에도 그대로 쓰인다).
// h1·title·description 중복, title 40자·앞부분==키워드, description 45~80자, 조사 의심,
// 절은 한 벌이 한 문단(2~6문장, 접속어로 시작하지 않음, 같은 끝맺음 3회 미만), 질문 5개·답 2문장 이상·첫 문장 14자 이상, 키워드 h2 2개 이하, 키워드 20회 이하,
// 한 페이지 안 같은 문장 0, 다른 설비 사이트(다뚜러·배관닥터) 조합기와 같은 문장 0. 같은 문장 비율 판정은 '지역 사실'(설명·요약·지역 절) 30% 이하.
import fs from 'fs';
import { ALL_PAGES, PLACES } from '../lib/data';
import { ray } from '../lib/compose';
import { BRAND } from '../lib/site';

const nsp = (t: string) => t.replace(/\s/g, '').length;
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.length > 8);
const bad: Record<string, string[]> = {};
const add = (k: string, v: string) => { (bad[k] ||= []).push(v); };
const h1 = new Set<string>(), ti = new Set<string>(), de = new Set<string>();
const body = new Map<string, Set<string>>(), fact = new Map<string, Set<string>>();
const uniq = new Set<string>();
const plen: number[] = [], tot: number[] = [], kwc: number[] = []; let noBrand = 0, noSub = 0;
const JOSA = /(을를|를을|은는|는은|으로로|(?<![결효성사])과와|undefined|NaN|\$\{| ,|\.\.| {2})/;
for (const p of ALL_PAGES) {
  const r = ray(p, true);
  const front = `${p.kw} ${r.h1sub}`.trim();
  if (!r.h1sub) add('수식어 없음', p.kw);
  if (h1.has(front)) add('h1 중복', front); h1.add(front);
  if (ti.has(r.title)) add('title 중복', r.title); ti.add(r.title);
  if (de.has(r.description)) add('description 중복', r.description); de.add(r.description);
  if (r.title.length > 40) add('title 40자 초과', r.title);
  if (!r.title.startsWith(p.kw)) add('title 앞 != 키워드', r.title);
  if (!r.title.includes(BRAND)) noBrand++;
  if (!r.title.startsWith(front)) noSub++;
  if (r.description.length < 45 || r.description.length > 80) add('description 범위 밖', `${r.description.length} ${r.description}`);
  if (r.sections.length !== 6 || new Set(r.sections.map((x) => x.h)).size !== 6) add('절 6개 아님·소제목 중복', p.kw);
  if (r.sections.filter((x) => x.h.includes(p.kw)).length > 2) add('키워드 h2 2개 초과', p.kw);
  if (r.faq.length !== 5 || new Set(r.faq.map((f) => f.q)).size !== 5) add('FAQ 5개 아님', p.kw);
  for (const f of r.faq) {
    if (sents(f.a).length < 2) add('FAQ 답 2문장 미만', `${p.kw} | ${f.q}`);
    if (f.a.split(/(?<=[.?!])\s+/)[0].length < 14) add('FAQ 답 첫 문장이 한두 마디', `${p.kw} | ${f.a.slice(0, 20)}`);
  }
  for (const x of r.sections) {
    const ss = sents(x.p); plen.push(nsp(x.p));
    if (ss.length < 2 || ss.length > 6) add('문단 2~6문장 밖', `${ss.length}문장 ${p.kw} | ${x.h}`);
    if (/^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)/.test(ss[0] || '')) add('문단이 접속어로 시작', `${p.kw} | ${ss[0].slice(0, 30)}`);
    const ends = new Map<string, number>(); for (const t of ss) { const e = t.replace(/[.?!]$/, '').split(' ').pop()!; ends.set(e, (ends.get(e) || 0) + 1); }
    for (const [e, c] of ends) if (c >= 3) add('한 문단 같은 끝맺음 3회', `${p.kw} | ${e} | ${x.h}`);
    if (x.p.split(p.kw).length - 1 > 3) add('한 문단 키워드 3회 초과', p.kw);
  }
  const all = [r.lead, r.summary, ...r.sections.flatMap((x) => [x.h, x.p]), ...r.faq.flatMap((f) => [f.q, f.a])].join(' ');
  const k = (`${p.kw} ${p.kw} 핵심 요약 ${p.kw} 자주 묻는 질문 ${p.kw} 관련 안내 ${all}`).split(p.kw).length - 1; kwc.push(k);
  if (k > 20) add('키워드 20회 초과', `${k} ${p.kw}`);
  tot.push(nsp(all));
  const pageS = sents([r.lead, r.summary, ...r.sections.map((x) => x.p), ...r.faq.map((f) => f.a)].join(' '));
  if (new Set(pageS).size !== pageS.length) add('한 페이지 안 같은 문장', `${p.kw} | ${pageS.find((x, i) => pageS.indexOf(x) !== i)}`);
  if (JOSA.test(all + r.title + r.description)) add('조사·치환 의심', `${p.kw}: ${(all.match(new RegExp(`.{12}${JOSA.source}.{12}`)) || [''])[0]}`);
  if (/(24시|당일|야간|보증|무상|환불|0원|만원|최저|1위|경력|후기|누수|출발)/.test(all + r.description)) add('쓰지 않는 말', `${p.kw}: ${(all.match(/.{10}(24시|당일|야간|보증|무상|환불|0원|만원|최저|1위|경력|후기|누수|출발).{10}/) || [''])[0]}`);
  fact.set(p.slug, new Set(sents([r.lead, r.summary, r.sections[1].p].join(' '))));
  body.set(p.slug, new Set(pageS));
  for (const x of sents([...r.sections.filter((_, i) => i !== 1).map((x) => x.p), ...r.faq.map((f) => f.a)].join(' '))) uniq.add(x);
}
const stat = (a: number[]) => `${Math.min(...a)}~${Math.max(...a)} 평균 ${Math.round(a.reduce((x, y) => x + y, 0) / a.length)}`;
console.log(`페이지 ${ALL_PAGES.length} · 지역 ${Object.keys(PLACES).length} · 문단 ${stat(plen)} · 조합 글자 ${stat(tot)} · 키워드 ${stat(kwc)} · title 상호 뺌 ${noBrand} · 수식어 뺌 ${noSub} · 서로 다른 지식 문장 ${uniq.size}`);

// 다른 설비 사이트 조합기와 글자 그대로 같은 문장(지역 이름이 없는 지식 문장 기준)
const foreign = ['../dattureo_prj', '../wonju_prj'].flatMap((d) => ['lib/para.ts', 'lib/compose.ts', 'lib/svc.ts'].map((f) => `${d}/${f}`)).filter((f) => fs.existsSync(f));
if (foreign.length) {
  const text = foreign.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const hit = [...uniq].filter((x) => x.length >= 14 && text.includes(x));
  console.log(`다른 사이트(${foreign.length}개 파일)와 같은 문장 ${hit.length}`);
  for (const x of hit) add('다른 사이트와 같은 문장', x);
} else console.log('다른 사이트 파일 없음 — 겹침 비교 건너뜀');

for (const [k, v] of Object.entries(bad)) console.log(`미달 ${k}: ${v.length}건 — 예) ${v.slice(0, 3).join(' / ')}`);
if (!Object.keys(bad).length) console.log('미달 0');

// 같은 문장 비율: 표본 400쌍씩
const rnd = (() => { let s = 7; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; })();
function overlap(key: (p: typeof ALL_PAGES[0]) => string, label: string, M = body) {
  const g = new Map<string, typeof ALL_PAGES>();
  for (const p of ALL_PAGES) (g.get(key(p)) || g.set(key(p), []).get(key(p))!).push(p);
  const groups = [...g.values()].filter((x) => x.length > 1);
  const r: number[] = [];
  for (let i = 0; i < 400; i++) {
    const G = groups[Math.floor(rnd() * groups.length)];
    const a = G[Math.floor(rnd() * G.length)], b = G[Math.floor(rnd() * G.length)];
    if (a === b) continue;
    const A = M.get(a.slug)!, B = M.get(b.slug)!;
    r.push(Math.round(([...A].filter((x) => B.has(x)).length / Math.min(A.size, B.size)) * 100));
  }
  const avg = Math.round(r.reduce((x, y) => x + y, 0) / r.length), mx = Math.max(...r);
  console.log(`같은 문장 — ${label}: 평균 ${avg}% 최대 ${mx}%`);
  return mx;
}
overlap((p) => p.word, '같은 단어·다른 곳(참고)');
overlap((p) => p.place, '같은 곳·다른 단어(참고)');
const fx = overlap((p) => p.word, '지역 사실만 — 같은 단어·다른 곳(판정: 30% 이하)', fact);
if (fx > 30) { console.log('미달: 지역 사실 같은 문장 30% 초과'); process.exit(1); }
process.exit(Object.keys(bad).length ? 1 : 0);
