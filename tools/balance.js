// node tools/balance.js world mode total runs [squad,comma] -> win rate and what hurts the car, with a simple chase-and-attack bot
const fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..');
global.window = global; global.performance = { now: () => Date.now() }; global.localStorage = { getItem() { return null; }, setItem() {} }; global.G = { W: 760, H: 360 };
for (const f of ['data', 'assets', 'input', 'save', 'fx', 'heroes', 'enemies', 'bosses', 'battle', 'runner']) eval(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'));
FX.blip = () => {}; global.setTimeout = () => 0;
const [w = 'desert', mode = 'easy', total = 0, runs = 20, sq = 'hauler,ace,commando'] = process.argv.slice(2);
let wins = 0; const src = {}; let tsum = 0;
const o = Battle.dmgCar; const B_onScr = e => Battle.onScreen(e);
let CUR = null; const byId = {};
for (const M of [Enemies, Bosses]) for (const k in M) if (M[k] && M[k].update) { const u = M[k].update; M[k].update = function (e, dt) { CUR = e.id; try { return u.apply(this, arguments); } finally { CUR = null; } }; }
const oShot = Battle.enemyShot; Battle.enemyShot = function (e) { const p = oShot.apply(this, arguments); if (p) p.src = e.id; return p; };
Battle.dmgCar = function (t, op) { const s = new Error().stack.split('\n')[2].trim().replace(/^at /, '').split(' ')[0]; const k = t + '@' + s; const who = CUR || 'shot'; byId[who] = (byId[who] || 0) + 1; src[k] = (src[k] || 0) + 1; return o.call(this, t, op); };
for (let r = 0; r < +runs; r++) {
  const P = Save.fresh(mode); P.total = +total; P.unlocked = DATA.heroOrder.slice();
  Battle.start(P, w, { squad: sq.split(',') });
  let t = 0;
  while (t < 300 && !Battle.result) {
    const h = Battle.hero(), n = Battle.nearest(Battle.car.x, Battle.gy - 30, 9999, { filter: e => !e.air || e.y > Battle.gy - 120 || h.id === 'voltrunner' }) || Battle.nearest(h.x, h.y - 30, 9999);
    const bomb = Battle.projs.find(p => p.kind === 'bomb' && Math.abs(p.x + p.vx * 0.6 - Battle.car.x) < Battle.car.w / 2 + 10);
    const tx = bomb && h.id !== 'ace' ? bomb.x + bomb.vx * ((Battle.gy - 40 - bomb.y) / Math.max(60, bomb.vy)) : (n ? n.x : h.x);
    // a player blocks the wizard's potion by standing between him and the car
    const wz = Battle.alive().find(e => e.id === 'wizard' && (e.st.ph === 'potion' || e.st.ph === 'check' || e.st.ph === 'tp'));
    let gx = tx; if (wz && !bomb) gx = (wz.x + Battle.car.x) / 2;
    Input.moveX = Math.abs(gx - h.x) > (bomb || wz ? 6 : 40) ? Math.sign(gx - h.x) : 0;
    Input.btn.attack.pressed = Math.random() < 0.3; Input.btn.attack.down = true; const sq = Battle.squad, al = Battle.alive().filter(e => Battle.onScreen(e)), air = al.some(e => e.air);
    let want = sq.find(x => x.id === 'hauler') || sq.find(x => x.id !== 'ace') || sq[0];
    const ace = sq.find(x => x.id === 'ace'); if (ace && ace.cd <= 0 && (al.length >= 4 || Battle.alive().some(e => e.id === 'jet' && (B_onScr(e) || e.st.wait < 1)) || al.some(e => e.id === 'policecar'))) want = ace;
    const cm = sq.find(x => x.id === 'commando'); if (want !== ace && cm && (air || al.some(e => e.id === 'heli'))) want = cm;
    if (want.ko) want = sq.find(x => !x.ko && x.id !== 'ace') || want;
    Input.btn.swap.pressed = Battle.swapT <= 0 && (h.ko || h !== want) && !(h.id === 'ace' && h.busy > 0); const ov = Battle.boss && Battle.boss.id === 'overseer' && Battle.boss.st.ph === 'leap' && Math.abs(Battle.boss.x - Battle.boss.st.tx) < 90; // a player jumps the cage leap
    Input.btn.jump.pressed = !!(ov || (n && n.air && Math.random() < 0.05));
    Battle.update(1 / 60); t += 1 / 60;
  }
  if (Battle.result === 'win') wins++; tsum += t;
}
console.log(w, mode, 'wins', wins + '/' + runs, 'avg t', (tsum / runs).toFixed(0)); console.log(src); console.log('by attacker (melee/contact; shot = projectiles):', byId);
