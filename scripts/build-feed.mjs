// Builds, from news.json:
//   - feed.xml (Traditional Chinese) and feed-en.xml (English)
//   - the announcement list that is pre-rendered inside index.html (so search engines and
//     slow connections see the current announcements without waiting for JavaScript)
//   - the announcements structured data (JSON-LD) in index.html
//   - sitemap.xml (<lastmod>)
// Run automatically by .github/workflows/build-feed.yml whenever news.json changes.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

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

// ---------- pre-rendered announcements (Traditional Chinese, same markup as assets/app.js) ----------
const LIMIT = 5; // keep in sync with NLIM in assets/app.js
const sorted = [...news]
  .map((n, i) => ({ ...n, id: String(n.id || n.d + '-' + i).replace(/[^\w-]/g, '') }))
  .sort((a, b) => String(b.d).localeCompare(String(a.d)));
const COPY = '複製此章節的連結';
const newsHtml = sorted.slice(0, LIMIT).map((n, i) =>
  `<div class="dwrap reveal" data-d="${i * 90}"><details id="news-${n.id}"><summary aria-expanded="false"><span class="dt">${esc(n.d)}</span><span class="tt">${n.new ? '<em class="nb">最新</em>' : ''}${esc(pick(n.t, 'zh'))}</span></summary><div><p style="margin:0">${esc(pick(n.b, 'zh')).replace(/\n/g, '<br>')}</p></div></details><button class="cp" data-link="news-${n.id}" aria-label="${COPY}" title="${COPY}">🔗</button></div>`
).join('');

const ld = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: '遊戲吧 Players’ Tavern 公告',
  itemListElement: sorted.slice(0, 10).map((n, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Article',
      headline: pick(n.t, 'zh'),
      datePublished: n.d,
      url: SITE + '#news-' + n.id,
      inLanguage: 'zh-Hant',
      author: { '@type': 'Organization', name: '遊戲吧 Players’ Tavern' },
    },
  })),
};

if (existsSync('index.html')) {
  let html = readFileSync('index.html', 'utf8');
  const a = '<!--news:start-->', b = '<!--news:end-->';
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < i) {
    console.warn('index.html: <!--news:start--> / <!--news:end--> markers not found, skipped pre-rendering');
  } else {
    html = html.slice(0, i + a.length) + newsHtml + html.slice(j);
    html = html.replace(/(<script type="application\/ld\+json" id="ld-news">)[\s\S]*?(<\/script>)/, (_, o, c) => o + JSON.stringify(ld).replace(/</g, '\\u003c') + c);
    writeFileSync('index.html', html);
    console.log('Pre-rendered ' + Math.min(LIMIT, sorted.length) + ' announcements into index.html');
  }
}

// ---------- sitemap ----------
const lastmod = sorted.length ? String(sorted[0].d).slice(0, 10) : new Date().toISOString().slice(0, 10);
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${SITE}og-image.png</image:loc></image:image>
  </url>
</urlset>
`);
console.log('Updated sitemap.xml (lastmod ' + lastmod + ')');
