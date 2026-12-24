// Hidden debug panel: backtick key or ?debug=1. Add collectibles, jump to any world, skip to the runner.
window.Debug = (function () {
  const D = window.DATA;
  const el = () => document.getElementById('debug');
  function render() {
    const P = G.P;
    const worlds = Object.keys(D.worlds).map(id => `<option value="${id}">${id}</option>`).join('');
    el().innerHTML = `<b>DEBUG</b> scene: ${G.scene}<br>
      ${P ? `mode ${P.mode} | total ${P.total} | heroes ${P.unlocked.length}<br>` : 'no playthrough<br>'}
      <button data-a="c10">+10 carts</button><button data-a="v10">+10 VHS</button><button data-a="all">+355</button><br>
      <select id="dbgw">${worlds}</select><button data-a="go">go to world</button><br>
      <button data-a="run">skip to runner</button><button data-a="win">win round</button><button data-a="car">car 99%</button><br>
      <button data-a="kill">kill all</button><button data-a="boss">beat boss</button><button data-a="gate">endgame flags</button><br>
      <button data-a="hide">close</button>`;
  }
  function ensureP() { if (!G.P) G.P = Save.fresh('easy'); return G.P; }
  function add(c, v) {
    const P = ensureP(); P.carts += c; P.vhs += v; P.total = P.carts + P.vhs * 5;
    for (const u of D.unlocks) if (P.total >= u.at && !P.unlocked.includes(u.hero)) P.unlocked.push(u.hero);
    Save.saveCurrent(P);
  }
  function act(a) {
    const P = ensureP();
    if (a === 'c10') add(10, 0);
    if (a === 'v10') add(0, 10);
    if (a === 'all') add(355, 0);
    if (a === 'go') { P.world = document.getElementById('dbgw').value; Screens.go('squad'); }
    if (a === 'run') { Battle.active = false; Runner.start(P); Screens.go('runner'); }
    if (a === 'win' && G.scene === 'battle') { if (Battle.boss) Battle.killEnemy(Battle.boss); else Battle.win(); }
    if (a === 'car' && G.scene === 'battle') Battle.car.cond = 99;
    if (a === 'kill' && G.scene === 'battle') for (const e of Battle.enemies) if (e.def.group !== 'boss') Battle.killEnemy(e);
    if (a === 'boss' && G.scene === 'battle' && Battle.boss) { Battle.boss.hidden = false; Battle.killEnemy(Battle.boss); }
    if (a === 'gate') { P.endgame.seanBeaten = P.endgame.stadiumBeaten = P.endgame.londonBeaten = P.endgame.pigeonBeaten = true; add(0, 0); }
    if (a === 'hide') el().hidden = true;
    render();
  }
  function toggle() { const e = el(); e.hidden = !e.hidden; if (!e.hidden) render(); }
  function init() {
    window.addEventListener('keydown', ev => { if (ev.code === 'Backquote') toggle(); });
    el().addEventListener('click', ev => { const a = ev.target.getAttribute && ev.target.getAttribute('data-a'); if (a) act(a); });
    el().addEventListener('pointerdown', ev => ev.stopPropagation());
    if (/[?&]debug=1/.test(location.search)) toggle();
    setInterval(() => { if (!el().hidden && document.activeElement && document.activeElement.tagName !== 'SELECT') render(); }, 1000);
  }
  return { init, toggle };
})();
