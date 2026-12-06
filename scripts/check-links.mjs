// Checks that the community links and the website itself still work.
// Run by .github/workflows/link-check.yml (daily). Exit code 1 = a required link is broken.
import { writeFileSync, appendFileSync } from 'node:fs';

const SITE = 'https://dyson201101010.github.io/players-tavern/';
const DISCORD_CODE = 'sjPxU3xxkW';
const YOUTUBE = 'https://www.youtube.com/@%E9%81%8A%E6%88%B2%E5%90%A7PlayersTavern';
const FACEBOOK = 'https://www.facebook.com/groups/26744165975223882/';

const get = (url, opt = {}) => fetch(url, {
  redirect: 'follow',
  signal: AbortSignal.timeout(20000),
  headers: { 'user-agent': 'Mozilla/5.0 (compatible; PlayersTavernLinkCheck/1.0)', 'accept-language': 'en' },
  ...opt,
});
const status = async (url) => {
  const r = await get(url);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return 'HTTP ' + r.status;
};

const checks = [
  { name: 'Discord invite', required: true, run: async () => {
      const r = await get('https://discord.com/api/v10/invites/' + DISCORD_CODE + '?with_counts=true');
      if (r.status === 404) throw new Error('Invite not found: it expired or was deleted. Create a new permanent invite and update the site (button + QR code).');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      if (j.expires_at) throw new Error('Invite will expire at ' + j.expires_at + ' (not permanent).');
      return 'OK, ' + (j.guild?.name ?? 'server') + ', about ' + j.approximate_member_count + ' members';
  } },
  { name: 'YouTube channel', required: true, run: () => status(YOUTUBE) },
  { name: 'Facebook group', required: false, run: () => status(FACEBOOK) }, // Facebook often blocks bots, so this one only warns
  { name: 'Website', required: true, run: () => status(SITE) },
  { name: 'Share image (og-image.png)', required: true, run: () => status(SITE + 'og-image.png') },
  { name: 'Sitemap', required: false, run: () => status(SITE + 'sitemap.xml') },
];

const rows = [];
let failed = 0;
for (const c of checks) {
  let ok = true, msg;
  try { msg = await c.run(); } catch (e) { ok = false; msg = String(e.message || e); }
  if (!ok && c.required) failed++;
  rows.push({ name: c.name, ok, required: c.required, msg });
  console.log((ok ? 'OK    ' : c.required ? 'FAIL  ' : 'WARN  ') + c.name + ': ' + msg);
}

const icon = (r) => (r.ok ? '✅' : r.required ? '❌' : '⚠️');
const md = ['## 🔗 連結健康檢查 / Link health check', '', '| | 項目 | 結果 |', '|---|---|---|',
  ...rows.map((r) => '| ' + icon(r) + ' | ' + r.name + ' | ' + r.msg.replace(/\|/g, '/') + ' |'), '',
  failed ? '**' + failed + ' 個必要連結失效，請盡快處理。**' : '所有必要連結正常。'].join('\n');
writeFileSync('report.md', md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
process.exit(failed ? 1 : 0);
