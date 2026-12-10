// سكرين شوتس + فحص أخطاء الكونسول من متصفح حقيقي.
// الاستخدام: node tools/shots.mjs [--dark] [route ...]
import puppeteer from '/tmp/pp/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs';

const PORT = process.env.PORT || '8088';
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = '/downloads/shots';
const CHROME = '/usr/bin/google-chrome';

const args = process.argv.slice(2);
const dark = args.includes('--dark');
let routes = args.filter((a) => !a.startsWith('--'));
if (!routes.length) {
  routes = ['/', '/work', '/work/cafe-identity', '/services', '/about', '/contact',
            '/thanks', '/404', '/privacy', '/en', '/en/work', '/admin'];
}
const sizes = (process.env.SIZES ? JSON.parse(process.env.SIZES) : [[360, 'mobile'], [768, 'tablet'], [1024, 'ipad'], [1280, 'desktop']]);

fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
});

for (const route of routes) {
  for (const [width, label] of sizes) {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).slice(0, 200)));
    page.on('requestfailed', (r) => errors.push('404/fail: ' + r.url().slice(-60)));
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    if (dark) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
    try {
      await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 30000 });
      if (dark) {
        await page.evaluate(() => {
          document.documentElement.setAttribute('data-theme', 'dark');
          document.documentElement.dataset.theme = 'dark';
        });
        await new Promise((r) => setTimeout(r, 400));
      }
      // ننزل لآخر الصفحة ونطلع تاني عشان حركات الظهور تشتغل
      await page.evaluate(async () => {
        const h = document.body.scrollHeight;
        for (let y = 0; y < h; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
        window.scrollTo(0, 0);
      });
      await new Promise((r) => setTimeout(r, 900));
      const name = (route.replace(/^\//, '').replace(/\//g, '-') || 'home') + (dark ? '-dark' : '');
      const file = `${OUT}/${name}-${label}.png`;
      await page.screenshot({ path: file, fullPage: true });
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      console.log(`${route.padEnd(28)} ${label.padEnd(8)} h=${String(h).padEnd(5)} ${errors.length ? 'ERR: ' + [...new Set(errors)].slice(0, 3).join(' | ') : 'ok'}`);
    } catch (e) {
      console.log(`${route.padEnd(28)} ${label.padEnd(8)} FAILED ${String(e).slice(0, 120)}`);
    }
    await page.close();
  }
}
await browser.close();
