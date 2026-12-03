// Renders the share images and icon PNGs into public/:  node tools/og.mjs  (dev server must be running)
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://localhost:5173/';
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const CARDS = [
  { file: 'public/og.jpg', lang: 'en', eyebrow: 'An interactive 3D model', title: 'Venus', sub: 'Jacque Fresco’s circular city, built in your browser. Fly over it, switch on its flows, walk its streets.', fine: 'Unofficial tribute · not affiliated with The Venus Project' },
  { file: 'public/og-ru.jpg', lang: 'ru', eyebrow: 'Интерактивная 3D-модель', title: 'Венера', sub: 'Круговой город Жака Фреско прямо в браузере. Облетите его, включите его потоки, пройдитесь по улицам.', fine: 'Неофициальный проект · не связан с The Venus Project' },
];
for (const c of CARDS) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await page.goto(`${base}?skip&lang=${c.lang}&hour=17.35&view=-650,0,420,2500,-64,19&q=high`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
  await page.waitForTimeout(2500);
  await page.evaluate((c) => {
    document.getElementById('ui').style.display = 'none';
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99;background:linear-gradient(90deg,rgba(6,12,22,.88) 0%,rgba(6,12,22,.62) 34%,rgba(6,12,22,0) 62%),linear-gradient(0deg,rgba(6,12,22,.55),rgba(6,12,22,0) 40%);color:#edf3f5;padding:64px 70px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end';
    d.innerHTML = `<p style="font:400 15px/1 var(--display);letter-spacing:.26em;text-transform:uppercase;color:#ffb84d;margin:0">${c.eyebrow}</p>
      <h1 style="font:${c.lang === 'ru' ? 300 : 400} 112px/1 var(--display);letter-spacing:.03em;text-transform:uppercase;margin:22px 0 22px -4px">${c.title}</h1>
      <p style="font:${c.lang === 'ru' ? 500 : 400} ${c.lang === 'ru' ? 33 : 31}px/1.25 var(--serif);max-width:15.5em;margin:0">${c.sub}</p>
      <p style="font:400 14px/1 var(--body);color:#a3b4c0;margin:30px 0 0">${c.fine}</p>`;
    document.body.append(d);
  }, c);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.screenshot({ path: c.file, type: 'jpeg', quality: 86, scale: 'css' });
  console.log('wrote', c.file);
  await page.close();
}
for (const [size, file] of [[180, 'public/apple-touch-icon.png'], [32, 'public/favicon-32.png']]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.goto(`${base}favicon.svg`);
  await page.screenshot({ path: file, omitBackground: true });
  await page.close();
  console.log('wrote', file);
}
await browser.close();
