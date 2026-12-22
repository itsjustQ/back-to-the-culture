// node tools/wavecount.js world mode total squad -> counts of each enemy over 200 waves, guest share
const fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..');
global.window = global; global.performance = { now: () => Date.now() }; global.localStorage = { getItem() { return null; }, setItem() {} }; global.G = { W: 760, H: 360 };
for (const f of ['data', 'assets', 'input', 'save', 'fx', 'heroes', 'enemies', 'bosses', 'battle', 'runner']) eval(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'));
FX.blip = () => {};
const [w = 'desert', mode = 'easy', total = 0, sq = 'hauler,ace,commando'] = process.argv.slice(2);
const P = Save.fresh(mode); P.total = +total; Battle.start(P, w, { squad: sq.split(',') }); Battle.t = 60; Battle.waveN = 1;
const c = {}; const os = Battle.spawnEnemy; Battle.spawnEnemy = (id) => { c[id] = (c[id] || 0) + 1; };
for (let i = 0; i < 200; i++) Battle.spawnWave();
const tot = Object.values(c).reduce((a, b) => a + b, 0), home = Object.keys(c).filter(k => DATA.worlds[w].cast.includes(k)).reduce((a, k) => a + c[k], 0);
console.log(w, mode, 'stars', Battle.stars.toFixed(1), 'guest share', ((1 - home / tot) * 100).toFixed(0) + '%', JSON.stringify(c));
