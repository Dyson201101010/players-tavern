// Builds feed.xml (Traditional Chinese) and feed-en.xml (English) from news.json.
// Run automatically by .github/workflows/build-feed.yml whenever news.json changes.
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://dyson201101010.github.io/players-tavern/';
const news = JSON.parse(readFileSync('news.json', 'utf8'));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pick = (o, lang) => (o && (o[lang] || o.en || o.zh)) || '';

function feed(lang, file) {
  const zh = lang === 'zh';
  const items = [...news].sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const rows = items.map((n) => {
    const link = SITE + '#news-' + n.id;
    const pub = new Date(n.d + 'T00:00:00+08:00');
    return `    <item>
      <title>${esc(pick(n.t, lang))}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">${esc(SITE + 'news/' + n.id)}</guid>
      <pubDate>${isNaN(pub) ? new Date(0).toUTCString() : pub.toUTCString()}</pubDate>
      <description>${esc(pick(n.b, lang))}</description>
    </item>`;
  }).join('\n');
  const last = items.length ? new Date(items[0].d + 'T00:00:00+08:00') : new Date(0);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${zh ? '遊戲吧 Players’ Tavern 公告' : 'Players’ Tavern News'}</title>
    <link>${SITE}</link>
    <description>${zh ? '遊戲吧 Players’ Tavern 社群與網站的最新公告' : 'Latest announcements from the Players’ Tavern community and website'}</description>
    <language>${zh ? 'zh-TW' : 'en'}</language>
    <lastBuildDate>${(isNaN(last) ? new Date(0) : last).toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}${file}" rel="self" type="application/rss+xml"/>
${rows}
  </channel>
</rss>
`;
}

writeFileSync('feed.xml', feed('zh', 'feed.xml'));
writeFileSync('feed-en.xml', feed('en', 'feed-en.xml'));
console.log('Built feed.xml and feed-en.xml (' + news.length + ' items)');
