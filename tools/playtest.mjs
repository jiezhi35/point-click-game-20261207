// The Last Lighthouse — end-to-end playtest (Playwright + headless Chromium).
// Serves game/, plays it for real (mouse clicks and keys), checks state after
// every move, and takes the four entry screenshots. Usage:
//   node tools/playtest.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';
import { copyFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = '/home/hatch/workspace/makefun/point-click-game-20261207';
const SHOTS = join(ROOT, 'screenshots');
const BASE = 'http://localhost:8080';

const server = spawn('node', ['serve.ts', '--port', '8080'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

let failures = 0;
function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!ok) failures++;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const consoleErrors = [];
const badRequests = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(String(e)));
page.on('request', (r) => {
  const u = r.url();
  if (!u.startsWith(BASE) && !u.startsWith('data:')) badRequests.push(u);
});

const state = () => page.evaluate(() => {
  const g = window.__lighthouse.game;
  return {
    screen: g.screen, steps: g.steps, keyTaken: g.keyTaken, chestOpen: g.chestOpen,
    lensTaken: g.lensTaken, oilTaken: g.oilTaken, lampOiled: g.lampOiled, lampLit: g.lampLit,
    inventory: [...g.inventory], selected: g.selected,
    speaker: g.speaker, line: g.line,
  };
});
const clickHot = async (id) => { await page.click(`.hotspot[data-hotspot="${id}"]`, { timeout: 5000 }); };
const line = async () => (await state()).line;

// --- 1. title screen ---
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(400);
check('title screen visible', await page.isVisible('#title-screen'));
check('title names the game', (await page.innerText('#title-screen')).includes('The Last\nLighthouse'));
check('scene SVG painted', (await page.locator('#scene').innerHTML()).length > 2000);
check('8 hotspots present', (await page.locator('.hotspot').count()) === 8);
check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
check('no off-site requests on load', badRequests.length === 0, badRequests.join(' | '));

// --- 2. begin ---
await page.click('#btn-begin');
await page.waitForTimeout(200);
let s = await state();
check('begin hides title, play screen', s.screen === 'play' && (await page.isHidden('#title-screen')));
check('intro dialogue shows', s.line.includes('storm is already on the water'), s.line);
check('inventory starts empty', s.inventory.length === 0);

// --- 3. examine window + bay (dialogue, no pickup) ---
await clickHot('window');
await page.waitForTimeout(150);
check('window dialogue shows', (await line()).includes('Three ships'), await line());
await clickHot('bay');
await page.waitForTimeout(150);
check('bay dialogue shows', (await line()).includes('dark across the bay'), await line());

// --- 4. cat remembers: two pats, two different lines ---
await clickHot('cat');
await page.waitForTimeout(150);
const cat1 = await line();
check('cat first pat: Momo speaks', cat1.includes('Mrrp'), cat1);
await clickHot('cat');
await page.waitForTimeout(150);
const cat2 = await line();
check('cat second pat: different line (NPC remembers)', cat2.includes('kneads the windowsill') && cat2 !== cat1, cat2);

// --- 5. lamp before oil: dry wick ---
await clickHot('lamp');
await page.waitForTimeout(150);
check('lamp dry without oil', (await line()).includes('dry as old rope'), await line());

// --- 6. locked chest before key ---
await clickHot('chest');
await page.waitForTimeout(150);
check('chest locked without key', (await line()).includes('Locked tight'), await line());

// --- 7. take the key ---
await clickHot('key');
await page.waitForTimeout(150);
s = await state();
check('key picked up', s.keyTaken && s.inventory.includes('key'), JSON.stringify(s.inventory));
check('key dialogue shows', s.line.includes('Brass key taken'), s.line);
check('inventory shows 1 object', (await page.locator('.slot.filled').count()) === 1);

// --- 8. wrong use: key on lamp ---
await page.click('.slot.filled');
await page.waitForTimeout(100);
s = await state();
check('inventory key selects', s.selected === 'key');
await clickHot('lamp');
await page.waitForTimeout(150);
check('key on lamp refused with a reason', (await line()).includes('needs oil'), await line());
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
s = await state();
check('Escape deselects', s.selected === null);

// --- 9. unlock chest with key, take lens ---
await page.click('.slot.filled');
await page.waitForTimeout(100);
await clickHot('chest');
await page.waitForTimeout(150);
s = await state();
check('key unlocks chest', s.chestOpen && s.line.includes('the great lens'), s.line);
await clickHot('chest');
await page.waitForTimeout(150);
s = await state();
check('lens taken from chest', s.lensTaken && s.inventory.includes('lens'), JSON.stringify(s.inventory));

// --- 10. take oil, oil the lamp ---
await clickHot('oilcan');
await page.waitForTimeout(150);
s = await state();
check('oil can taken', s.oilTaken && s.inventory.includes('oil'), JSON.stringify(s.inventory));
check('inventory holds 3 objects', (await page.locator('.slot.filled').count()) === 3);
await page.keyboard.press('3');
await page.waitForTimeout(100);
s = await state();
check('keyboard 3 selects oil can', s.selected === 'oil', `selected=${s.selected}`);
await clickHot('lamp');
await page.waitForTimeout(150);
s = await state();
check('oil oils the lamp', s.lampOiled && s.line.includes('drinks the oil'), s.line);

// --- 11. light the lamp -> win ---
await clickHot('lamp');
await page.waitForTimeout(200);
s = await state();
check('lamp lights', s.lampLit && s.line.includes('flame catches'), s.line);
await page.waitForTimeout(1800);
s = await state();
check('win screen appears', s.screen === 'win' && (await page.isVisible('#win-screen')));
check('win stats show time and moves', (await page.textContent('#win-stats')).includes('seconds'));

// --- 12. restart via button, then keyboard R ---
await page.click('#btn-again');
await page.waitForTimeout(200);
s = await state();
check('play again restarts fresh', s.screen === 'play' && s.inventory.length === 0 && !s.keyTaken && s.steps === 0);
await page.keyboard.press('r');
await page.waitForTimeout(200);
s = await state();
check('keyboard R restarts', s.screen === 'play' && s.steps === 0);

// --- 13. keyboard: Tab cycles hotspots, Enter uses one ---
// (Headless Chromium does not start Tab navigation from <body>, so put focus
// on a hotspot first — exactly what a keyboard user does by tabbing in.)
await page.evaluate(() => document.querySelector('.hotspot[data-hotspot="window"]').focus());
await page.keyboard.press('Tab');
await page.waitForTimeout(150);
const focused = await page.evaluate(() => document.activeElement?.dataset?.hotspot ?? document.activeElement?.id ?? '');
check('Tab moves to the next hotspot', focused === 'cat', `focused=${focused}`);
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
s = await state();
check('Enter activates focused hotspot', s.steps === 1, `steps=${s.steps}`);

// --- 14. hint key ---
await page.keyboard.press('h');
await page.waitForTimeout(150);
check('H gives a hint about the key', (await line()).includes('brass key'), await line());

// --- 15. screenshots (deterministic shot states) ---
async function shot(query, file) {
  await page.mouse.move(10, 10); // park the mouse where nothing hovers, so shots are deterministic
  await page.goto(`${BASE}/?shot=${query}&seed=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  await page.waitForTimeout(1600); // let the win beam fade in fully
  await page.screenshot({ path: join(SHOTS, file), type: 'jpeg', quality: 82 });
  const size = statSync(join(SHOTS, file)).size;
  console.log(`SHOT  ${file}: ${size} bytes`);
  check(`${file} under 256 KiB`, size <= 262144, `${size} bytes`);
  return file;
}
await shot('start', '1-start.jpg');
await shot('play', '2-play.jpg');
await shot('puzzle', '3-puzzle.jpg');
await shot('end', '4-end.jpg');

// determinism: re-take the play shot; the two renders must be pixel-identical
// within JPEG anti-aliasing tolerance (a few pixels may differ by 1 level).
await page.mouse.move(10, 10);
await page.goto(`${BASE}/?shot=play&seed=1`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
await page.waitForTimeout(1600);
await page.screenshot({ path: '/tmp/2-play-again.jpg', type: 'jpeg', quality: 82 });
copyFileSync(join(SHOTS, '2-play.jpg'), join(ROOT, 'game', '__cmp-a.jpg'));
copyFileSync('/tmp/2-play-again.jpg', join(ROOT, 'game', '__cmp-b.jpg'));
const cmp = await page.evaluate(async () => {
  async function pixels(url) {
    const res = await fetch(url);
    const bmp = await createImageBitmap(await res.blob());
    const c = document.createElement('canvas');
    c.width = bmp.width; c.height = bmp.height;
    const x = c.getContext('2d');
    x.drawImage(bmp, 0, 0);
    return x.getImageData(0, 0, bmp.width, bmp.height).data;
  }
  const a = await pixels('/__cmp-a.jpg');
  const b = await pixels('/__cmp-b.jpg');
  let bad = 0; let maxD = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
    if (d > maxD) maxD = d;
    if (d > 2) bad++;
  }
  return { bad, maxD };
});
unlinkSync(join(ROOT, 'game', '__cmp-a.jpg'));
unlinkSync(join(ROOT, 'game', '__cmp-b.jpg'));
check('play screenshot pixel-identical within tolerance across runs', cmp.bad === 0, `bad=${cmp.bad} maxDelta=${cmp.maxD}`);

// shot state sanity
await page.goto(`${BASE}/?shot=play&seed=1`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
s = await state();
check('play shot: key+oil in inventory, chest locked', s.inventory.join(',') === 'key,oil' && !s.chestOpen, JSON.stringify(s.inventory));
check('play shot: dialogue visible', s.line.includes('Locked tight'), s.line);
await page.goto(`${BASE}/?shot=puzzle&seed=1`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
s = await state();
check('puzzle shot: lens in inventory, lamp oiled', s.inventory.includes('lens') && s.lampOiled, JSON.stringify(s));
await page.goto(`${BASE}/?shot=end&seed=1`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
s = await state();
check('end shot: win screen, lamp lit', s.screen === 'win' && s.lampLit, s.screen);

check('no console errors at end', consoleErrors.length === 0, consoleErrors.join(' | '));
check('no off-site requests at end', badRequests.length === 0, badRequests.join(' | '));

await browser.close();
server.kill();
console.log(failures === 0 ? 'ALL PLAYTEST CHECKS PASSED' : `${failures} CHECKS FAILED`);
process.exit(failures === 0 ? 0 : 1);
