// node tools/sim.js [seconds] [world|all] -> headless battle + runner simulation with random inputs (catches runtime errors)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = global; global.performance = { now: () => Date.now() };
global.localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; } };
global.G = { W: 760, H: 360 };
for (const f of ['data', 'assets', 'input', 'save', 'fx', 'heroes', 'enemies', 'bosses', 'battle', 'runner']) eval(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'));
FX.blip = () => {};
global.setTimeout = (fn) => 0;
const secs = +process.argv[2] || 60, which = process.argv[3] || 'all';
const worlds = which === 'all' ? Object.keys(DATA.worlds) : [which];
let errors = 0;
for (const w of worlds) {
  for (const mode of ['easy', 'hard']) {
    const P = Save.fresh(mode); P.unlocked = DATA.heroOrder.slice(); P.total = mode === 'hard' ? 355 : 50;
    const ids = DATA.heroOrder; const squad = [ids[Math.floor(Math.random() * 11)], ids[Math.floor(Math.random() * 11)], ids[Math.floor(Math.random() * 11)]];
    if (w === 'amazon') squad.splice(0, 3, 'dad', 'djbooboo', 'claude');
    try {
      Battle.start(P, w, { squad });
      let t = 0, maxE = 0;
      while (t < secs && !Battle.result) {
        Input.moveX = Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) : 0;
        for (const k of ['attack', 'jump', 'swap']) { const r = Math.random(); Input.btn[k].pressed = r < (k === 'swap' ? 0.01 : k === 'jump' ? 0.03 : 0.2); Input.btn[k].down = Input.btn[k].pressed || (k === 'attack' && r < 0.5); }
        Battle.update(1 / 60); t += 1 / 60; maxE = Math.max(maxE, Battle.enemies.length);
      }
      console.log(w.padEnd(11), mode.padEnd(5), squad.join(',').padEnd(30), 'result', String(Battle.result).padEnd(5), 't', t.toFixed(0).padStart(4), 'car', Battle.car.cond.toFixed(0).padStart(4), 'waves', Battle.waveN, 'maxE', maxE, Battle.boss ? 'boss hp ' + Math.round(Battle.boss.hp) : '');
    } catch (e) { errors++; console.log('ERROR in', w, mode, squad, e.stack); }
  }
}
// runner
try {
  const P = Save.fresh('medium'); P.unlocked = DATA.heroOrder.slice(); P.endgame.seanBeaten = P.endgame.pigeonBeaten = true;
  for (let i = 0; i < 5; i++) {
    Runner.start(P); let t = 0;
    while (!Runner.done && t < 300) { Input.swipes.length = 0; if (Math.random() < 0.05) Input.swipes.push(Math.random() < 0.5 ? -1 : 1); Runner.update(1 / 60); t += 1 / 60; }
    console.log('runner', 'got', JSON.stringify(Runner.got), 'score', Runner.score, 'result', Runner.result, 't', t.toFixed(1));
  }
} catch (e) { errors++; console.log('RUNNER ERROR', e.stack); }
console.log(errors ? errors + ' ERRORS' : 'no errors');
