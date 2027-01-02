// 새로 쓴 글(content/pages/*.json, composer-patterns §5-7) 점검 — npx tsx scripts/x_written.ts
// 형식: h1 수식어 중복 0·title 40자, 절 7~8개(본문 6 + 질문형 1~2), 키워드 h2 2개 이하, 문단 4~6문장·접속어 시작 금지·같은 끝맺음 3회 금지,
//       FAQ 5개·답 3문장 이상·첫 문장 14자 이상, 키워드 20회 이하, 글자 1,700자 이상(공백 제외), 한 글 안 같은 문장 0, 쓰지 않는 말 0
// 서로: 같은 문장 30% 이하, 도입 첫 문장 중복 0
import fs from 'fs';
import path from 'path';
import { getAnyPage } from '../lib/data';
import { ray } from '../lib/compose';

const dir = path.join(process.cwd(), 'content', 'pages');
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.length > 8);
const BAN = /(24시|당일|야간|주말|보증|A\/S|무상|무료|환불|0원|만원|%|최저|1위|경력|후기|누수|출발|많이 찾|문의가 많)/;
const bad: string[] = [];
const S = new Map<string, Set<string>>(), first = new Map<string, string>(), subs = new Map<string, string>(), descs = new Map<string, string>(), NW = new Set<string>();   // NW: 새 형식 글 — 같은 문장 20% 이하(스킬 §5-7 10번)
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const slug = f.replace(/\.json$/, '');
  const p = getAnyPage(slug);
  if (!p) { bad.push(`페이지 없음: ${slug}`); continue; }
  const r = ray(p);
  const kw = p.kw;
  if (!r.written) { bad.push(`${kw}: 새 글이 실리지 않음`); continue; }
  if (!r.h1sub || subs.has(r.h1sub)) bad.push(`${kw}: h1 수식어 없음·중복 '${r.h1sub}'${subs.has(r.h1sub) ? ` ↔ ${subs.get(r.h1sub)}` : ''}`); subs.set(r.h1sub, kw);
  const nw = r.fresh;   // 새 형식(2026-12-27): title = `키워드, 질문? 답` 40자 이하 · description 직접 씀(중복 금지) · 절 4~7
  if (nw) { NW.add(kw);
    if (r.title.length > 40) bad.push(`${kw}: title ${r.title.length}자 ${r.title}`);
    if (!/^[^?]{4,}\? [^?]{4,}$/.test(r.h1sub)) bad.push(`${kw}: h1sub 는 '질문? 답' 꼴 | ${r.h1sub}`);
    if (descs.has(r.description)) bad.push(`${kw}: description 중복 ↔ ${descs.get(r.description)}`); descs.set(r.description, kw);
    if (/하수대장|010-/.test(r.description)) bad.push(`${kw}: description 에 상호·전화`);
  } else if (r.title.length > 40 || !r.title.startsWith(`${kw} ${r.h1sub}`)) bad.push(`${kw}: title ${r.title.length}자 ${r.title}`);
  if (r.description.length < 45 || r.description.length > 80) bad.push(`${kw}: description ${r.description.length}자`);
  if (r.sections.length < (nw ? 4 : 7) || r.sections.length > (nw ? 7 : 8)) bad.push(`${kw}: 절 ${r.sections.length}개`);
  if (new Set(r.sections.map((x) => x.h)).size !== r.sections.length) bad.push(`${kw}: 소제목 중복`);
  if (r.sections.filter((x) => x.h.includes(kw)).length > 2) bad.push(`${kw}: 키워드 h2 2개 초과`);
  const qh = r.sections.filter((x) => x.h.endsWith('?')).length;
  if (qh < 1 || qh > (nw ? 3 : 2)) bad.push(`${kw}: 질문형 절 ${qh}개`);
  if (r.faq.length < (nw ? 3 : 5) || r.faq.length > 5 || new Set(r.faq.map((q) => q.q)).size !== r.faq.length) bad.push(`${kw}: FAQ ${r.faq.length}개`);
  for (const q of r.faq) { if (q.a.split(/(?<=[.?!])\s+/)[0].length < 14) bad.push(`${kw}: 답 첫 문장 짧음 | ${q.q}`); if (sents(q.a).length < 3) bad.push(`${kw}: 답 3문장 미만 | ${q.q}`); }
  for (const x of r.sections) {
    const ss = sents(x.p);
    if (ss.length < 4 || ss.length > 6) bad.push(`${kw}: 문단 ${ss.length}문장 | ${x.h}`);
    if (/^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)/.test(ss[0] || '')) bad.push(`${kw}: 접속어로 시작 | ${x.h}`);
    const ends = new Map<string, number>(); for (const t of ss) { const e = t.replace(/[.?!]$/, '').split(' ').pop()!; ends.set(e, (ends.get(e) || 0) + 1); }
    for (const [e, c] of ends) if (c >= 3) bad.push(`${kw}: 같은 끝맺음 3회 '${e}' | ${x.h}`);
  }
  const all = [r.lead, r.summary, ...r.sections.map((x) => x.p), ...r.faq.map((q) => q.a)].join(' ');
  const n = all.replace(/\s/g, '').length;
  if (n < (nw ? 1300 : 1700)) bad.push(`${kw}: 글자 ${n}`);
  const kwN = [r.summary, ...r.sections.flatMap((x) => [x.h, x.p]), ...r.faq.flatMap((q) => [q.q, q.a])].join(' ').split(kw).length - 1;
  if (kwN > 20) bad.push(`${kw}: 키워드 ${kwN}회`);
  const ban = (all + r.h1sub + (nw ? r.description : '') + r.sections.map((x) => x.h).join(' ') + r.faq.map((q) => q.q).join(' ')).match(new RegExp(`.{0,12}${BAN.source}.{0,12}`));
  if (ban) bad.push(`${kw}: 쓰지 않는 말 | ${ban[0]}`);
  const ps = sents(all);
  if (new Set(ps).size !== ps.length) bad.push(`${kw}: 한 글 안 같은 문장 | ${ps.find((x, i) => ps.indexOf(x) !== i)}`);
  S.set(kw, new Set(sents(all.split(kw).join('○').split(p.place).join('○'))));
  first.set(kw, sents(r.lead.split(p.place).join('○'))[0]);
  console.log(`${kw}: 글자 ${n} · 절 ${r.sections.length} · 문장 ${S.get(kw)!.size} · 키워드 ${kwN}회 · title(${r.title.length}) ${r.title}`);
}
const ks = [...S.keys()]; let mx = 0;
for (let i = 0; i < ks.length; i++) for (let k = i + 1; k < ks.length; k++) {
  const a = S.get(ks[i])!, b = S.get(ks[k])!; const same = [...a].filter((x) => b.has(x)).length / Math.min(a.size, b.size);
  mx = Math.max(mx, same);
  if (same > (NW.has(ks[i]) && NW.has(ks[k]) ? 0.2 : 0.3)) bad.push(`같은 문장 ${(same * 100).toFixed(0)}%: ${ks[i]} ↔ ${ks[k]}`);
  if (first.get(ks[i]) === first.get(ks[k])) bad.push(`도입 첫 문장 같음: ${ks[i]} ↔ ${ks[k]}`);
}
console.log(`새 글 ${ks.length}편 · 쌍 최대 같은 문장 ${(mx * 100).toFixed(0)}%`);
console.log(bad.length ? `미달 ${bad.length}\n` + bad.join('\n') : '미달 0');
// 통과한 글의 slug → data/.kw_ok.json (scripts/kw_publish.py 가 읽는다)
const failed = (kw: string) => bad.some((m) => m.startsWith(`${kw}:`) || m.includes(`: ${kw} ↔`) || m.endsWith(`↔ ${kw}`));
fs.writeFileSync(path.join(process.cwd(), 'data', '.kw_ok.json'), JSON.stringify(fs.readdirSync(dir).filter((x) => x.endsWith('.json')).map((x) => x.replace(/\.json$/, '')).filter((slug) => { const p = getAnyPage(slug); return p && S.has(p.kw) && !failed(p.kw); })));
process.exit(bad.length ? 1 : 0);
