// out/rss.xml — 네이버 서치어드바이저 제출용. Q&A(발행 시각) + 열린 키워드 페이지(pubDate 없음, 최근 묶음부터 1,000개)
import { SITE_URL, SITE_NAME, AREAS } from '../../lib/site';
import { OPEN_PAGES, pageEncodedPath } from '../../lib/data';
import { ray } from '../../lib/compose';
import { getQnas, qnaEncodedPath } from '../../lib/qna';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const item = (title: string, link: string, desc: string, date?: string) =>
  `<item><title>${esc(title)}</title><link>${link}</link><description>${esc(desc)}</description>${date ? `<pubDate>${new Date(`${date}T09:00:00+09:00`).toUTCString()}</pubDate>` : ''}<guid isPermaLink="true">${link}</guid></item>`;

export function GET() {
  const qnas = getQnas().map((x) => item(x.title, `${SITE_URL}${qnaEncodedPath(x)}`, x.description, x.date));
  const items = [...OPEN_PAGES].sort((a, b) => b.wave - a.wave || a.no - b.no).slice(0, 1000).map((p) => {
    const r = ray(p);
    return item(r.title, `${SITE_URL}${pageEncodedPath(p)}`, r.description);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(`${AREAS.join('·')} 하수구막힘·싱크대막힘·변기막힘·고압세척 ${SITE_NAME}`)}</description><language>ko</language>
${[...qnas, ...items].join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
