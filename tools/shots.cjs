// Joue dans un vrai navigateur, au format téléphone, et prend des captures : node tools/shots.cjs <dossier> [premier niveau] [dernier niveau]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2] || '/tmp/shots'; fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(d); }); });
srv.listen(0, async () => {
  const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), errs = [];
  const c = await b.newContext({ viewport: { width: 393, height: 780 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url); await p.waitForTimeout(700); await p.screenshot({ path: out + '/title.png' });
  const cdp = await c.newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const swipe = async (x1, y1, x2, y2) => { await touch('touchStart', x1, y1); for (let i = 1; i <= 5; i++) await touch('touchMove', x1 + (x2 - x1) * i / 5, y1 + (y2 - y1) * i / 5); await touch('touchEnd'); };
  const st = () => p.evaluate(() => ({ screen: Plouf.debug.screen, state: Plouf.debug.sim.state, cut: Plouf.debug.sim.ropes.map(r => r.cut), on: Plouf.debug.sim.kettles.map(k => k.on) }));
  await swipe(150, 330, 245, 330); console.log('titre coupé', JSON.stringify(await st()));
  await p.waitForTimeout(2300); console.log('niveau 1', JSON.stringify(await st()));
  await swipe(150, 220, 245, 220); await p.waitForTimeout(2300); console.log('après coupe', JSON.stringify(await st())); await p.screenshot({ path: out + '/result.png' });
  await p.tap('#next'); await p.waitForTimeout(200); console.log('suivant', JSON.stringify(await st()));
  await p.tap('#menu'); await p.waitForTimeout(200); await p.screenshot({ path: out + '/levels.png' });
  await p.evaluate(() => Plouf.debug.load(5)); await p.waitForTimeout(200);
  const k = await p.evaluate(() => { const k = Plouf.debug.sim.kettles[0]; return [k.hx, k.hy]; }), s = Math.min(393 / 400, 724 / 700);
  await p.touchscreen.tap(k[0] * s, 56 + (724 - 700 * s) / 2 + k[1] * s); await p.waitForTimeout(500); console.log('bouilloire', JSON.stringify(await st()));
  // Fil gelé : un geste casse la glace, un second coupe.
  const gel = await p.evaluate(() => { const i = Plouf.worlds[3].from; Plouf.debug.load(i); const r = Plouf.debug.sim.ropes[0]; return [r.x, r.y + r.len / 2]; });
  const gx = gel[0] * s, gy = 56 + (724 - 700 * s) / 2 + gel[1] * s, ice = () => p.evaluate(() => { const r = Plouf.debug.sim.ropes[0]; return [r.frozen, r.cut]; });
  await p.waitForTimeout(200); await swipe(gx - 45, gy, gx + 45, gy); await p.waitForTimeout(200); console.log('gel 1er geste', JSON.stringify(await ice())); await p.screenshot({ path: out + '/givre.png' });
  await swipe(gx - 45, gy, gx + 45, gy); await p.waitForTimeout(100); console.log('gel 2e geste', JSON.stringify(await ice()));
  await p.waitForTimeout(400);
  const worlds = await p.evaluate(() => Plouf.worlds.length);
  for (let w = 0; w < worlds; w++) { await p.evaluate(w => Plouf.debug.load(Plouf.worlds[w].from), w); await p.tap('#menu'); await p.waitForTimeout(150); if ((await st()).screen !== 'levels') errs.push('menu ' + w); await p.screenshot({ path: `${out}/monde${w}.png` }); }
  const from = +process.argv[3] || 1, total = await p.evaluate(() => Plouf.levels.length);
  for (let i = from - 1; i < Math.min(total, +process.argv[4] || total); i++) { await p.evaluate(i => { Plouf.debug.load(i); Plouf.debug.sim.kettles.forEach((k, j) => i !== 6 && i % 2 && j === 0 && Plouf.debug.sim.toggle(0)); }, i); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/n${String(i + 1).padStart(2, '0')}.png` }); }
  await p.setViewportSize({ width: 900, height: 560 }); await p.waitForTimeout(200); await p.screenshot({ path: out + '/large.png' });
  console.log('erreurs', JSON.stringify(errs)); await b.close(); srv.close();
});
