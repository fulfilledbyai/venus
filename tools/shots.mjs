// Headless screenshots for visual QA:  node tools/shots.mjs name "view=0,0,0,3600,-62,24&hour=17" [name2 query2 ...]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const out = process.env.SHOT_DIR || 'shots';
mkdirSync(out, { recursive: true });
const base = process.env.BASE || 'http://localhost:5173/';
const args = process.argv.slice(2);
const W = +(process.env.W || 1600), H = +(process.env.H || 900);
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[${m.type()}]`, m.text().slice(0, 600)); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message.slice(0, 800)));
for (let i = 0; i < args.length; i += 2) {
  const name = args[i], q = args[i + 1] || '';
  await page.goto(`${base}?${q}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
  await page.waitForTimeout(+(process.env.WAIT || 1500));
  if (process.env.EVAL) await page.evaluate(process.env.EVAL);
  await page.screenshot({ path: `${out}/${name}.png` });
  const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 > 1000) res(n); else requestAnimationFrame(f); }; f(); }));
  const info = await page.evaluate(() => new Promise((res) => { const r = window.__app.gfx.renderer; r.info.autoReset = false; r.info.reset(); requestAnimationFrame(() => requestAnimationFrame(() => { const i = r.info; res({ calls: i.render.calls, tris: i.render.triangles, geo: i.memory.geometries }); r.info.autoReset = true; })); }));
  console.log(name, 'fps', fps, JSON.stringify(info));
}
await browser.close();
