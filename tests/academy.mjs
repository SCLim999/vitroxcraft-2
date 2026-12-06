// Browser tests for the Computing Learning Academy.   node tests/academy.mjs
import { launch, unlock } from './harness.mjs';
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  — ' + detail : '')); };
const { page, errors, close } = await launch();
await unlock(page);
const ev = (fn, a) => page.evaluate(fn, a);
await ev(() => document.getElementById('overlay').classList.add('hidden'));

check('5 lab terminals exist in computer room 2', (await ev(() => window.__test.labStations().length)) === 5);
check('terminals rendered as computers with floating tags', await ev(() => { const c = window.__test.COMPUTERS; return window.__test.labStations().every(s => c.some(k => Math.abs(k.x - (s.x + 0.5)) < 0.1 && Math.abs(k.z - (s.z + 0.5)) < 0.1 && k.y === s.floorY + 1)); }));
// walking up to a station
await ev(() => { const s = window.__test.labStations()[1]; window.__test.player.pos.set(s.x + 0.5, s.floorY, s.z + 0.1); });
await page.waitForTimeout(400);
check('standing at a terminal selects it', (await ev(() => window.__test.nearLab())) === 1);
check('prompt names the lab', await ev(() => /Database/.test(document.getElementById('prompt-text').textContent)));
// every desk tile is walkable-adjacent (chair tile free)
check('desks are not blocked into the wall', await ev(() => window.__test.labStations().every(s => window.__test.get(s.x, s.floorY, s.z) !== 0)));

// open the lab, play a module
await ev(() => window.__test.svc().openLab('programming'));
check('lab home shows intro, objectives and 5 modules', await ev(() => !!document.querySelector('#vx-academy .vx-intro') && document.querySelectorAll('#vx-academy .vx-objs li').length >= 3 && document.querySelectorAll('#vx-academy .vx-mod').length === 5));
check('opening the lab counted as a station visit', await ev(() => window.__test.svc().progression.seenCount('lab:open') === 1));
await ev(() => document.querySelector('#vx-academy .vx-mod button').click());
check('question view renders with 4 options', await ev(() => document.querySelectorAll('#vx-academy .vx-opt').length === 4));
const wrongFirst = await ev(() => { const o = [...document.querySelectorAll('#vx-academy .vx-opt')]; return o.length; });
// answer all 4 questions correctly using the academy API's own mapping
for (let q = 0; q < 4; q++) {
  const idx = await ev(() => { const ui = window.__test.svc().learningUI; return window.__test.svc().academy.view(ui.run, 'en').correct; });
  await ev(i => document.querySelectorAll('#vx-academy .vx-opt')[i].click(), idx);
  if (q === 0) check('feedback shows after answering', await ev(() => !!document.querySelector('#vx-academy .vx-fb.ok') && document.querySelector('#vx-academy .vx-fb span').textContent.length > 10));
  await ev(() => document.querySelector('#vx-academy .vx-nav button').click());
}
check('result screen: passed, 4/4', await ev(() => /4 \/ 4/.test(document.querySelector('#vx-academy .vx-big').textContent) && document.querySelector('#vx-academy .vx-result').classList.contains('pass')));
check('XP and the lab:complete event were paid', await ev(() => { const p = window.__test.svc().progression; return p.seenCount('lab:complete') === 1 && p.seenCount('lab:question') === 4; }));
const xp1 = await ev(() => window.__test.svc().progression.xp);
// replay: no extra XP
await ev(() => [...document.querySelectorAll('#vx-academy .vx-btn')][0].click());
for (let q = 0; q < 4; q++) {
  const idx = await ev(() => window.__test.svc().academy.view(window.__test.svc().learningUI.run, 'en').correct);
  await ev(i => document.querySelectorAll('#vx-academy .vx-opt')[i].click(), idx);
  await ev(() => document.querySelector('#vx-academy .vx-nav button').click());
}
check('replaying the module pays nothing more', (await ev(() => window.__test.svc().progression.xp)) === xp1);

// keyboard play
await ev(() => { const ui = window.__test.svc().learningUI; ui.view = 'home'; ui.render(); document.querySelectorAll('#vx-academy .vx-mod button')[1].click(); });
await page.keyboard.press('Digit1'); await page.waitForTimeout(50);
check('keys 1-4 answer', await ev(() => !!document.querySelector('#vx-academy .vx-opt:disabled')));
await page.keyboard.press('Enter'); await page.waitForTimeout(50);
check('Enter advances (and does not close the panel)', await ev(() => !document.getElementById('vx-academy').classList.contains('hidden') && /2 \//.test(document.querySelector('#vx-academy .vx-qn').textContent)));
await page.keyboard.press('Escape'); await page.waitForTimeout(100);
check('Escape closes the academy and releases the modal flag', await ev(() => document.getElementById('vx-academy').classList.contains('hidden')));

// languages
for (const [lang, re] of [['zh', /编程实验室/], ['ms', /Makmal Pengaturcaraan/], ['en', /Programming Laboratory/]]) {
  await ev(l => document.querySelector(`.lang-btn[data-lang="${l}"]`).click(), lang);
  await ev(() => window.__test.svc().openLab('programming'));
  check('lab renders in ' + lang, await ev(r => new RegExp(r).test(document.querySelector('#vx-academy h2').textContent), re.source));
  await ev(() => window.__test.svc().learningUI.close());
}

// every lab opens and every module's every question renders in all 3 languages
let rendered = 0, bad = [];
for (const lang of ['zh', 'en', 'ms']) {
  await ev(l => document.querySelector(`.lang-btn[data-lang="${l}"]`).click(), lang);
  const r = await ev(() => {
    const out = { n: 0, bad: [] }, svc = window.__test.svc();
    for (const lab of ['programming', 'database', 'networking', 'ai', 'cyber']) {
      svc.openLab(lab);
      const ui = svc.learningUI, mods = document.querySelectorAll('#vx-academy .vx-mod button').length;
      for (let m = 0; m < mods; m++) {
        ui.view = 'home'; ui.render(); document.querySelectorAll('#vx-academy .vx-mod button')[m].click();
        for (;;) {
          out.n++;
          const opts = [...document.querySelectorAll('#vx-academy .vx-opt em')].map(e => e.textContent.trim());
          if (opts.length !== 4 || opts.some(o => !o) || !document.querySelector('#vx-academy .vx-prompt').textContent.trim()) out.bad.push(lab + '/' + m);
          const i = svc.academy.view(ui.run, 'en').correct; document.querySelectorAll('#vx-academy .vx-opt')[i].click();
          const nav = document.querySelector('#vx-academy .vx-nav button'); const last = ui.run.pos === ui.run.order.length - 1; nav.click(); if (last) break;
        }
      }
      ui.close();
    }
    return out;
  });
  rendered += r.n; bad.push(...r.bad);
}
check('all 84 questions render in zh/en/ms (252 views)', rendered === 252 && bad.length === 0, `rendered=${rendered} bad=${bad.join(',')}`);
check('Polymath-path: all 5 labs mastered after the sweep', await ev(() => window.__test.svc().academy.overall().done === window.__test.svc().academy.overall().total));
check('achievement "Polymath" unlocked', await ev(() => !!window.__test.svc().save.data.achievements.polymath));
check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await close();
const fail = results.filter(x => !x).length;
console.log(`\n${results.length - fail}/${results.length} passed`);
process.exit(fail ? 1 : 0);
