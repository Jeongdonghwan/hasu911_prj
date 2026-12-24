// out/rss.xml — 네이버 서치어드바이저 제출용. Q&A(발행 시각) + 열린 키워드 페이지(pubDate 없음, 최근 묶음부터 1,000개)
import { SITE_URL, SITE_NAME, AREAS } from '../../lib/site';
import { OPEN_PAGES, kwOpenedOn, POSTS, Side, boardPath, abDoc, bundleOf, sideEnc, topDongs, pageEncodedPath, pub } from '../../lib/data';
import lastmod from '../../data/lastmod.json';
import { abMeta } from '../../lib/meta';
import { ray } from '../../lib/compose';
import { getQnas, qnaEncodedPath } from '../../lib/qna';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const item = (title: string, link: string, desc: string, date?: string) =>
  `<item><title>${esc(title)}</title><link>${link}</link><description>${esc(desc)}</description>${date ? `<pubDate>${new Date(`${date}T09:00:00+09:00`).toUTCString()}</pubDate>` : ''}<guid isPermaLink="true">${link}</guid></item>`;

export function GET() {
  const qnas = (pub('/qna/') ? getQnas() : []).map((x) => item(x.title, `${SITE_URL}${qnaEncodedPath(x)}`, x.description, x.date));
  // 키워드 글은 새로 열린 날 순서로 50편까지, 맨 앞에(하루 100편씩 열린다 — scripts/kw_publish.py). pubDate = 연 날
  const items = [...OPEN_PAGES].sort((a, b) => kwOpenedOn(b.slug).localeCompare(kwOpenedOn(a.slug)) || a.no - b.no).slice(0, 50).map((p) => {
    const r = ray(p);
    return item(r.title, `${SITE_URL}${pageEncodedPath(p)}`, r.description, kwOpenedOn(p.slug));
  });
  // RSS 표준(site-launch): 최신 50편 이하 · description 은 본문 전체(scripts/rss_posts.py 가 배포 때 채운다) · pubDate.
  // 50편 = 현장 사례 게시글 30 + 동 글 A 10 · B 10(같은 동의 두 편을 번갈아 — A·B 같은 수, 메인 ItemList 와 같은 동). 나머지 주소는 사이트맵에 있다.
  // pubDate 는 본문이 마지막으로 바뀐 날(data/lastmod.json, 처음 나간 글은 그날이 발행일). 상태 파일에 아직 없는 글 = 이 빌드에서 처음 열리는 글이라 빌드하는 날(한국 날짜) — 바로 뒤 postbuild.py 가 lastmod.json 에 적는 날짜와 같다.
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const when = (link: string) => (lastmod as unknown as Record<string, string[]>)[link]?.[1] || today;
  const it = (title: string, link: string, desc: string) => item(title, link, desc, when(link));
  const dongs = topDongs(10).flatMap((d) => (['A', 'B'] as Side[]).map((side) => it(abMeta(d, bundleOf(d, side)).title, `${SITE_URL}${sideEnc(d, side)}`, abDoc(d, side)!.lead)));
  const posts = POSTS.map((p) => it(p.title, `${SITE_URL}${boardPath(p.no)}`, p.desc));   // 현장 사례 게시글
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(`${AREAS.join('·')} 하수구막힘·싱크대막힘·변기막힘·고압세척 ${SITE_NAME}`)}</description><language>ko</language>
${[...items, ...posts, ...dongs, ...qnas].slice(0, 50).join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
