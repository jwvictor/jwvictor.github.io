// Pre-launch checks against a running build (npx astro preview).
//   node scripts/launch-check.mjs [base-url]
// 1. every internal link and asset resolves (crawl from /)
// 2. every URL the old Jekyll site served still resolves
// 3. no third-party requests, on any page, on a phone
// 4. page weight on a phone (bytes over the wire, fresh cache, after scrolling)
// 5. title, description, canonical and share image on every page
// 6. accessibility: axe-core (WCAG 2 A/AA incl. contrast, alt text, names),
//    a visible focus ring, and reduced motion honoured
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const B = (process.argv[2] ?? 'http://localhost:4329').replace(/\/$/, '');
const origin = new URL(B).origin;
const out = [];
const log = (...a) => { const s = a.join(' '); out.push(s); console.log(s); };
let fails = 0;
const fail = (s) => { fails++; log('  FAIL', s); };

// ---------- 1. crawl ----------
log('\n## 1. Internal links and assets');
const seen = new Map(), todo = ['/'], pages = [];
while (todo.length) {
  const u = todo.shift(); if (seen.has(u)) continue;
  const r = await fetch(B + u, { redirect: 'manual' });
  seen.set(u, r.status);
  const ct = r.headers.get('content-type') || '';
  if (!ct.includes('html') || r.status !== 200) continue;
  if (!u.startsWith('/lab/night-read/fonts') ) pages.push(u);
  // Links in markup only: script bodies build URLs at run time (checked separately below).
  const h = (await r.text()).replace(/<script[\s\S]*?<\/script>/gi, '');
  for (const m of h.matchAll(/(?:href|src|poster)="([^"#]+)"|url\(([^)]+)\)|content="\d+;\s*url=([^"]+)"/gi)) {
    let l = (m[1] || m[2] || m[3]).replace(/['"]/g, '');
    if (/^(mailto|tel|data|javascript):/i.test(l)) continue;
    let url; try { url = new URL(l, B + u); } catch { continue; }
    if (url.origin !== origin) continue;
    const p = url.pathname;
    if (!seen.has(p) && !todo.includes(p)) todo.push(p);
  }
  // CSS files: follow their url(...) too
}
for (const [u] of seen) if (/\.css$/.test(u)) {
  const css = await (await fetch(B + u)).text();
  for (const m of css.matchAll(/url\(([^)]+)\)/g)) {
    const raw = m[1].replace(/['"]/g, '');
    if (/^data:/i.test(raw)) continue;
    const url = new URL(raw, B + u);
    if (url.origin !== origin || seen.has(url.pathname)) continue;
    seen.set(url.pathname, (await fetch(B + url.pathname, { method: 'HEAD' })).status);
  }
}
const bad = [...seen].filter(([, s]) => s >= 400);
log(`  ${seen.size} URLs reached from /, ${pages.length} of them pages; ${bad.length} broken`);
bad.forEach(([u, s]) => fail(`${s} ${u}`));
// The hosted lab pages fetch their case files from script; check those too.
const cases = JSON.parse(await (await fetch(B + '/lab/night-read/cases/cases.json')).text());
const sheets = cases.flatMap((c) => [...Array(c.sheets.length).keys()].map((k) => `/lab/night-read/cases/case${c.id}_${k}.webp`));
let sheetBad = 0; for (const s of sheets) if ((await fetch(B + s, { method: 'HEAD' })).status !== 200) { sheetBad++; fail('404 ' + s); }
log(`  Night Read case sheets fetched by script: ${sheets.length} checked, ${sheetBad} missing`);

// ---------- 2. old URLs ----------
log('\n## 2. Old live-site URLs');
const OLD = ['/', '/about/', '/projects.html', '/writing/', '/feed.xml', '/assets/myface.png',
  '/writing/2018/01/29/deep-everything-1.html', '/writing/2018/02/05/introducting-braids-jl.html',
  '/writing/2022/06/29/why-i-wrote-cubby.html', '/writing/2023/07/21/javascript-futures-and-monads.html',
  '/writing/2023/07/22/the-big-dog-always-falls-behind.html', '/writing/2023/07/25/storing-ssh-keys-with-cubby.html',
  '/writing/2023/07/29/note-taking-neovim-cubby.html'];
for (const u of OLD) {
  const r = await fetch(B + u);
  const h = r.headers.get('content-type')?.includes('html') ? await r.text() : '';
  const to = h.match(/http-equiv="refresh" content="\d+;\s*url=([^"]+)"/)?.[1];
  log(`  ${r.status} ${u}${to ? ' → ' + to : ''}`);
  if (r.status !== 200) fail(`${u} returned ${r.status}`);
}
for (const u of ['/log/', '/read/']) {
  const r = await fetch(B + u);
  log(`  ${r.status} ${u} (should not exist)`);
  if (r.status !== 404) fail(`${u} returned ${r.status}, expected 404`);
}

// ---------- 3–6 in a browser ----------
const browser = await chromium.launch({ channel: 'chrome' });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const third = new Set(), weights = [], meta = [], a11y = [];
for (const u of pages) {
  const ctx = await browser.newContext(phone);
  const page = await ctx.newPage();
  let bytes = 0;
  page.on('request', (r) => { const h = new URL(r.url()); if (h.protocol.startsWith('http') && h.origin !== origin) third.add(`${h.host} (from ${u})`); });
  page.on('response', async (r) => { try { const b = await r.body(); bytes += b.length; } catch {} });
  await page.goto(B + u, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } });
  await page.waitForLoadState('networkidle');
  weights.push([u, bytes]);
  meta.push([u, await page.evaluate(() => ({
    title: document.title,
    desc: document.querySelector('meta[name=description]')?.content ?? '',
    canonical: document.querySelector('link[rel=canonical]')?.href ?? '',
    ogImage: document.querySelector('meta[property="og:image"]')?.content ?? '',
    ogTitle: document.querySelector('meta[property="og:title"]')?.content ?? '',
    card: document.querySelector('meta[name="twitter:card"]')?.content ?? '',
    lang: document.documentElement.lang,
  }))]);
  {
    await page.addScriptTag({ content: axe });
    const res = await page.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, where: v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ') })));
    a11y.push([u, res]);
  }
  await ctx.close();
}

log('\n## 3. Third-party requests (every page, phone)');
if (third.size) [...third].forEach((t) => fail(t)); else log('  none');

log('\n## 4. Page weight on a phone (fresh cache, whole page scrolled)');
for (const [u, b] of weights) log(`  ${(b / 1024).toFixed(0).padStart(6)} KB  ${u}`);

log('\n## 5. Titles and share tags');
for (const [u, m] of meta) {
  const isLab = u.startsWith('/lab/night-read/') || u.startsWith('/lab/bracket-desk/');
  const miss = ['title', 'desc', 'canonical', 'ogImage', 'ogTitle', 'card'].filter((k) => !m[k]);
  log(`  ${u}  “${m.title}”${miss.length ? '  missing: ' + miss.join(', ') : ''}${isLab ? '  (hosted copy of the experience)' : ''}`);
  if (miss.length) fail(`${u} missing ${miss.join(', ')}`);
  if (m.ogImage && (await fetch(m.ogImage.replace(/^https?:\/\/[^/]+/, B))).status !== 200) fail(`${u} share image does not resolve: ${m.ogImage}`);
}

log('\n## 6. Accessibility');
for (const [u, v] of a11y) {
  const hosted = u.startsWith('/lab/night-read/') || u.startsWith('/lab/bracket-desk/') ? ' (hosted copy, its own design)' : '';
  if (!v.length) { log(`  ${u}${hosted}: no axe violations`); continue; }
  for (const x of v) log(`  ${u}${hosted}: [${x.impact}] ${x.id} ×${x.n}: ${x.help} (${x.where})`);
}
// Focus ring: tab to the first few controls on home and check an outline shows.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'networkidle' });
  const rings = [];
  for (let k = 0; k < 6; k++) {
    await page.keyboard.press('Tab');
    rings.push(await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return `${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).split(' ')[0] : ''}: ${s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? 'outline ' + s.outlineWidth + ' ' + s.outlineColor : 'NO OUTLINE'}`; }));
  }
  log('  Focus ring, first six Tab stops on home: ' + rings.join('; '));
  if (rings.some((r) => r.includes('NO OUTLINE'))) fail('a Tab stop shows no focus ring');
  await ctx.close();
}
// Reduced motion: load-in animations off, Lab loops paused.
{
  const ctx = await browser.newContext({ ...phone, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'networkidle' });
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector('.rise')).animationName);
  await page.goto(B + '/lab/', { waitUntil: 'networkidle' }); await page.waitForTimeout(800);
  const vids = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => v.paused));
  log(`  Reduced motion: home load-in animation = ${anim}; Lab loops paused = ${vids.join(', ')}`);
  if (anim !== 'none' || vids.some((p) => !p)) fail('motion not reduced');
  await ctx.close();
}
await browser.close();
log(`\n${fails ? fails + ' FAIL(s)' : 'All hard checks passed'}`);
