// Screenshots of the built site, and the share image.
//
//   npm run build && npx astro preview --port 4329 &
//   node scripts/shots.mjs [base-url] [--og]
//
// Uses the Chrome already installed on the Mac (playwright-core, no browser download).
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';

// Chrome can't capture more than 16384 device pixels in one go: a taller full-page
// shot wraps and repeats the top of the page. Tall pages are captured in strips
// and stitched on a canvas instead.
const MAX_DEVICE_PX = 16000;
const STRIP_CSS_PX = 4000;

async function fullShot(browser, page, file, dpr) {
  const { w, h } = await page.evaluate(() => ({ w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
  if (h * dpr <= MAX_DEVICE_PX) {
    await page.screenshot({ path: file, fullPage: true });
    return;
  }
  const strips = [];
  for (let y = 0; y < h; y += STRIP_CSS_PX) {
    const height = Math.min(STRIP_CSS_PX, h - y);
    const buf = await page.screenshot({ fullPage: true, clip: { x: 0, y, width: w, height } });
    strips.push(buf.toString('base64'));
  }
  const canvasPage = await browser.newPage();
  const dataUrl = await canvasPage.evaluate(async ({ strips, w, h, dpr }) => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const ctx = c.getContext('2d');
    let y = 0;
    for (const s of strips) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + s;
      await img.decode();
      ctx.drawImage(img, 0, y);
      y += img.height;
    }
    return c.toDataURL('image/png');
  }, { strips, w, h, dpr });
  await canvasPage.close();
  writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
}

const args = process.argv.slice(2);
const base = (args.find((a) => a.startsWith('http')) ?? 'http://localhost:4329').replace(/\/$/, '');
const out = '_draft-shots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });

if (args.includes('--og')) {
  // 1200x630 share image, drawn with the site's own fonts and colours.
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'light' });
  await page.goto(base + '/');
  await page.waitForTimeout(2500);
  // The share image: the line in the site's own type, and the three app icons as soft keys.
  await page.evaluate(() => {
    const keys = [...document.querySelectorAll('.key')].map((k) => `<div style="flex:1;padding:22px 20px;border-radius:26px;background:${getComputedStyle(k).getPropertyValue('--tint')}"><img src="${k.querySelector('img').src}" style="width:62px;height:62px;border-radius:23%;box-shadow:0 10px 20px -8px rgba(0,0,0,.35)"><div style="margin-top:14px;font-size:24px;font-weight:700;letter-spacing:-.02em">${k.querySelector('.k-love').textContent}</div></div>`).join('');
    document.body.className = '';
    document.body.innerHTML = `
      <div style="position:fixed;inset:0;background:#f5f5f3;color:#121212;padding:64px 76px;font-family:'Figtree Variable',sans-serif;display:flex;flex-direction:column;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:14px;font-size:26px;font-weight:750;letter-spacing:-.02em"><span style="width:24px;height:24px;border-radius:8px;background:#2340ff"></span>Jason Victor</div>
        <h1 style="margin:0;font-size:84px;line-height:.98;font-weight:750;letter-spacing:-.05em;max-width:900px">I make apps about the things I <span style="color:#2340ff">love.</span></h1>
        <div style="display:flex;gap:16px;max-width:820px">${keys}</div>
      </div>`;
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'public/og.png' });
  // Apple touch icon from the favicon.
  const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
  await icon.goto(base + '/favicon.svg');
  await icon.screenshot({ path: 'public/apple-touch-icon.png' });
  await browser.close();
  console.log('wrote public/og.png, public/apple-touch-icon.png');
  process.exit(0);
}

const pages = [
  ['home', '/'],
  ['apps', '/apps/'],
  ['lab', '/lab/'],
  ['story', '/story/'],
  ['read', '/writing/'],
  ['post', '/writing/2018/02/05/introducting-braids-jl.html'],
];

// The Lab is shot with the toys in use: the loop running and a few taps on the clock,
// and a card moved on the jello board.
async function playLab(page) {
  if (!(await page.$('.tap-pad'))) return; // the toys are switched off
  await page.evaluate(() => {
    const pad = document.querySelector('.tap-pad');
    const beat = 60000 / 92;
    const jitter = [14, -9, 4, 22, -12, 6, -3, 18, -7, 9, 2, -16];
    pad.click();
    const t0 = performance.now() + 150;
    jitter.forEach((j, k) => setTimeout(() => pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })), t0 + (k + 2) * beat + j - performance.now()));
  });
  await page.waitForTimeout((60000 / 92) * 15);
  if (await page.$('#jello-toy')) await page.click('#jello-toy .jb-card .jb-r');
  await page.waitForTimeout(300);
}

const devices = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',');

for (const [dname, dev] of Object.entries(devices)) {
  {
    const ctx = await browser.newContext({ ...dev, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const [name, path] of pages) {
      if (only && !only.includes(name)) continue;
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      // Walk down the page so lazy images load, then back to the top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');
      // Lazy images inside a sideways scroller never load until swiped to, so don't wait forever.
      await page.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))), new Promise((r) => setTimeout(r, 4000))]));
      if (name === 'lab') await playLab(page);
      // Freeze everything that moves, so every strip sees the same page.
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important} .bar-wrap{position:static!important}' });
      const file = `${out}/${name}-${dname}.png`;
      await fullShot(browser, page, file, dev.deviceScaleFactor);
      console.log(file);
    }
    await ctx.close();
  }
}
await browser.close();
