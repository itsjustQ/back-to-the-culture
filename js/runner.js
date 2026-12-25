// Time-jump runner: 3 lanes, swipe/arrows. One crash ends it; what you hit picks the next world.
window.Runner = (function () {
  const D = window.DATA;
  const R = { active: false };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const FAR = 1000;

  R.openWorlds = function (P) { // worlds whose debris may appear
    const out = [];
    for (const id in D.worlds) {
      const w = D.worlds[id];
      if (!w.debris.length) continue;
      if (w.endgame) {
        if (id === 'jersey' && P.unlocked.includes('dad')) out.push(id);
        if (id === 'stadium' && P.endgame.seanBeaten) out.push(id);
        if (id === 'london' && P.endgame.stadiumBeaten) out.push(id);
        if (id === 'jls' && P.endgame.londonBeaten) out.push(id);
        continue;
      }
      if (!w.owner || P.unlocked.includes(w.owner)) out.push(id);
    }
    return out;
  };
  R.randomWorld = function (P, boss) {
    const open = R.openWorlds(P).filter(id => !D.worlds[id].endgame);
    const c = open.filter(id => boss ? D.bossWorlds.includes(id) : !D.worlds[id].boss);
    return pick(c.length ? c : open);
  };
  R.start = function (P) {
    R.P = P; R.mode = D.modes[P.mode] || D.modes.easy;
    R.t = 0; R.speed = R.mode.runnerStart; R.dist = 0; R.score = 0;
    R.lane = 1; R.laneF = 1; R.objs = []; R.spawnT = 0.6; R.got = { cart: 0, vhs: 0 };
    R.crashed = null; R.crashT = 0; R.done = false; R.gateOpen = P.endgame.seanBeaten && P.endgame.pigeonBeaten && !P.endgame.finished;
    R.gateHit = false; R.whiteT = 0;
    R.worlds = R.openWorlds(P);
    R.debrisPool = []; for (const id in D.debris) if (R.worlds.includes(D.debris[id].world)) R.debrisPool.push(id);
    const want = new Set(['pickup_cart', 'pickup_vhs', 'parked', 'sentry', 'portal']); for (const id of R.debrisPool) want.add('debris_' + D.debris[id].world + '_' + id);
    Assets.preload(k => want.has(k)); // every obstacle is loaded before it appears, so none shows up as a plain box that turns into art
    R.active = true;
  };
  function add(type, lane, extra) {
    const o = Object.assign({ type, lane, d: FAR }, extra || {});
    if (type === 'cart' || type === 'vhs') { o.lane = Math.max(0, Math.min(2, Math.round(o.lane))); o.up = 0; } // pickups sit squarely in a lane, on the road
    R.objs.push(o);
  }
  let pairId = 0;
  function portalPair(en, ex, gap, withSentry) {
    const id = ++pairId;
    add('portal', en, { role: 'in', pair: id, exitLane: ex, gap });
    add('portal', ex, { role: 'out', pair: id, d: FAR + gap });
    if (withSentry) add('sentry', ex, { d: FAR + gap * 0.5 });
  }
  // ---------- pickups: trails with fractional lanes and heights instead of plain rows ----------
  const clampL = v => Math.max(0, Math.min(2, v));
  function trail(kind, a, b, base, n, step, opt) { // a trail of n pickups from lane a toward lane b starting `base` units out
    opt = opt || {};
    for (let i = 0; i < n; i++) {
      const k = n > 1 ? i / (n - 1) : 0;
      let lane = a + (b - a) * k, up = 0;
      if (opt.zig) lane = i % 2 ? b : a;
      if (opt.wave) lane = clampL(lane + Math.sin(k * Math.PI * 2) * opt.wave);
      if (opt.hump) up = Math.sin(k * Math.PI) * opt.hump;
      add(opt.kind || kind, clampL(lane), { d: FAR + base + i * step, up });
    }
  }
  function cartTrail(base, blocked) {
    const free = [0, 1, 2].filter(l => !(blocked || []).includes(l)), a = pick(free.length ? free : [0, 1, 2]);
    let b = pick([0, 1, 2]); const r = Math.random();
    if (r < 0.2) trail('cart', a, a, base, 5, 48, { hump: 46 });               // a hop: a lane's carts rise and fall like a jump
    else if (r < 0.4) trail('cart', a, b === a ? (a + 1) % 3 : b, base, 5, 56);  // diagonal
    else if (r < 0.6) trail('cart', a, b === a ? (a + 2) % 3 : b, base, 6, 52, { zig: true }); // zig-zag
    else if (r < 0.8) trail('cart', a, b === a ? (a + 1) % 3 : b, base, 6, 50, { hump: 34, wave: 0.35 }); // swooping arc
    else { const o = a === 2 ? -0.6 : 0.6; for (let i = 0; i < 4; i++) add('cart', clampL(a + (i % 2 ? o : 0)), { d: FAR + base + i * 34, up: 0 }); } // a little cluster
  }
  function vhsStunt(blocked) { // VHS tapes are never just sitting in a free lane
    const r = Math.random(), L = pick([0, 1, 2]);
    if (r < 0.34) { // hidden right behind an obstacle in its own lane: swerve around it and cut back in
      add(Math.random() < 0.5 ? 'parked' : 'debris', L, { id: pick(R.debrisPool), d: FAR });
      add('vhs', L, { d: FAR + 150, up: 0 });
      cartTrail(40, [L]);
    } else if (r < 0.68) { // staircase: two staggered obstacles, the tape tucked in the first one's lane
      const M = pick([0, 1, 2].filter(l => l !== L));
      add('debris', L, { id: pick(R.debrisPool), d: FAR }); add('debris', M, { id: pick(R.debrisPool), d: FAR + 130 });
      add('vhs', L, { d: FAR + 135, up: 0 });
    } else { // a bait trail of cartridges leads one way while the tape is out on the far edge, high on a hop
      const edge = pick([0, 2]), bait = edge === 0 ? 2 : 0;
      trail('cart', 1, bait, 0, 4, 50);
      add('vhs', edge, { d: FAR + 215, up: 22 });
      add('debris', 1, { id: pick(R.debrisPool), d: FAR + 215 });
    }
  }
  // a pickup never sits in front of an obstacle in its own lane (it would hide it): carts are dropped, tapes move to just behind it
  const VIEW_GAP = 150;
  function spawnRow() {
    const n0 = R.objs.length; spawnRowRaw();
    const fresh = R.objs.slice(n0), obst = fresh.filter(o => o.type !== 'cart' && o.type !== 'vhs');
    for (const p of fresh) {
      if (p.type !== 'cart' && p.type !== 'vhs') continue;
      const hid = obst.find(o => o.lane === p.lane && p.d < o.d + 30 && o.d - p.d < VIEW_GAP);
      if (!hid) continue;
      if (p.type === 'vhs') { p.d = hid.d + 110; if (obst.some(o => o !== hid && o.lane === p.lane && Math.abs(o.d - p.d) < 60)) p.dead = true; }
      else p.dead = true;
    }
    for (let i = 0; i < n0; i++) { // older pickups still out in front of a brand-new obstacle in their lane go too
      const q = R.objs[i]; if (q.type !== 'cart' && q.type !== 'vhs') continue;
      if (obst.some(o => o.lane === q.lane && q.d < o.d + 30 && o.d - q.d < VIEW_GAP)) q.dead = true;
    }
    // only one pickup per row: a tape if the row has one, otherwise one cartridge
    const mine = R.objs.slice(n0).filter(o => (o.type === 'cart' || o.type === 'vhs') && !o.dead);
    if (mine.length > 1) { const keep = mine.find(o => o.type === 'vhs') || pick(mine); for (const o of mine) if (o !== keep) o.dead = true; }
    for (let i = R.objs.length - 1; i >= 0; i--) if (R.objs[i].dead) R.objs.splice(i, 1);
  }
  function spawnRowRaw() {
    const rc = D.runner, easy = R.t < rc.easyStretch;
    const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
    if (easy) {
      if (Math.random() < rc.vhsChance) add('vhs', pick([0, 2]), { d: FAR + 120, up: 0 }); // even early on a tape is tucked off to the side
      cartTrail(0, []);
      if (R.t > 3 && Math.random() < 0.35) add('debris', lanes[1], { id: pick(R.debrisPool), d: FAR + 60 });
      return;
    }
    const r = Math.random();
    if (r < rc.setPieceChance / 2) { // the Terminator blocks the exit portal: use the entry portal to come out behind him
      const ex = pick([0, 1, 2]), en = pick([0, 1, 2].filter(l => l !== ex)), gap = rc.portalGap;
      portalPair(en, ex, gap, true);
      const other = [0, 1, 2].find(l => l !== ex && l !== en); add('debris', other, { id: pick(R.debrisPool) });
      if (Math.random() < 0.5) add('vhs', ex, { d: FAR + gap + 90, up: 0 }); // the reward for coming out behind him
    } else if (r < rc.setPieceChance / 2 + rc.portalChance) { // plain portal pair: jump to the lit exit lane
      const ex = pick([0, 1, 2]), en = pick([0, 1, 2].filter(l => l !== ex));
      portalPair(en, ex, rc.portalGap, false);
      const other = [0, 1, 2].find(l => l !== ex && l !== en); if (Math.random() < 0.5) cartTrail(0, [ex, en]); else add('debris', other, { id: pick(R.debrisPool) });
      if (Math.random() < 0.35) trail('cart', ex, ex, rc.portalGap + 40, 4, 44, { hump: 40 }); // a hop of carts waiting past the exit
    } else if (r < rc.setPieceChance) {
      add('parked', lanes[0]);
      if (Math.random() < rc.vhsChance * 3) add('vhs', lanes[0], { d: FAR + 140, up: 0 }); else cartTrail(30, [lanes[0]]);
    } else if (Math.random() < rc.vhsChance * 1.5) {
      vhsStunt();
    } else {
      const n = !R.mode.runnerOneObstacle && Math.random() < Math.min(0.6, R.t / 90) ? 2 : 1, blocked = [];
      for (let i = 0; i < n; i++) { add('debris', lanes[i], { id: pick(R.debrisPool) }); blocked.push(lanes[i]); }
      if (Math.random() < 0.8) cartTrail(25, blocked);
    }
  }
  R.update = function (dt) {
    if (!R.active) return;
    const rc = D.runner;
    if (R.crashed || R.gateHit) {
      R.crashT += dt; if (R.gateHit) R.whiteT += dt;
      if (R.crashT > (R.gateHit ? 2.2 : 1.9)) R.done = true;
      return;
    }
    R.t += dt;
    R.speed = Math.min(rc.maxSpeed, R.mode.runnerStart + rc.rampPerSec * (R.mode.runnerRamp || 1) * R.t);
    R.dist += R.speed * dt; R.score = Math.floor(R.dist * rc.scorePerUnit * (R.mode.runnerScore || 1));
    for (const s of Input.swipes) R.lane = Math.max(0, Math.min(2, R.lane + s));
    const step = dt / rc.laneSwitchTime;
    R.laneF += Math.max(-step, Math.min(step, R.lane - R.laneF));
    // gate: 5000 after both Brother Sean and the boss pigeon are beaten
    if (R.gateOpen && R.score >= rc.gate) { R.gateHit = true; R.crashT = 0; R.objs.length = 0; R.result = 'amazon'; FX.blip(1000, 0.6, 0.05); return; }
    R.spawnT -= dt;
    if (R.spawnT <= 0) {
      spawnRow();
      const k = Math.min(1, (R.speed - R.mode.runnerStart) / 700);
      R.spawnT = (rc.spawnGapStart - (rc.spawnGapStart - rc.spawnGapMin) * k) * (R.mode.runnerGap || 1) + (R.t < rc.easyStretch ? -0.2 : 0);
    }
    const myLane = Math.round(R.laneF);
    for (let i = R.objs.length - 1; i >= 0; i--) {
      const o = R.objs[i]; o.d -= R.speed * dt;
      if ((o.type === 'cart' || o.type === 'vhs') && o.d < 30 && o.d > -14 && Math.abs(o.lane - R.laneF) < 0.62 && !o.hit) { // pickups: grab them if the car is anywhere near
        o.hit = true; R.got[o.type]++; FX.blip(o.type === 'vhs' ? 1300 : 990, 0.05); R.objs.splice(i, 1); continue;
      }
      if (o.type !== 'cart' && o.type !== 'vhs' && o.d < 26 && o.d > -10 && o.lane === myLane && !o.hit) {
        o.hit = true;
        if (o.type === 'portal') {
          if (o.role === 'in') { // jump to the exit lane, skipping everything in between (the Terminator stays behind us)
            R.portalT = 0.5; FX.blip(600, 0.15); const g = o.gap;
            R.lane = R.laneF = o.exitLane;
            for (let j = R.objs.length - 1; j >= 0; j--) {
              const q = R.objs[j]; if (q === o) continue;
              if (q.pair === o.pair && q.type === 'portal') { R.objs.splice(j, 1); continue; }
              q.d -= g; if (q.d < 26) { R.objs.splice(j, 1); }
            }
            const k = R.objs.indexOf(o); if (k >= 0) R.objs.splice(k, 1);
            R.dist += g; break;
          }
          continue;
        }
        crash(o); return;
      }
      if (o.d < -60) R.objs.splice(i, 1);
    }
    if (R.portalT > 0) R.portalT -= dt;
  };
  function crash(o) {
    R.crashed = o; R.crashT = 0; R.crashDir = R.laneF < 0.99 ? -1 : R.laneF > 1.01 ? 1 : (Math.random() < 0.5 ? -1 : 1); FX.blip(70, 0.4, 0.06);
    if (o.type === 'debris') R.result = D.debris[o.id].world;
    else if (o.type === 'sentry') R.result = R.randomWorld(R.P, true);
    else R.result = R.randomWorld(R.P, false);
  }
  // ---------- drawing ----------
  function proj(d, lane) {
    const W = G.W, H = G.H, hor = 120, bottom = H - 16;
    const p = 1 / (1 + Math.max(-0.5, d) / 140);
    const y = hor + (bottom - hor) * p;
    const lw = 120;
    return { x: W / 2 + (lane - 1) * lw * p, y, s: p };
  }
  function byDist(p, q) { return q.d - p.d; }
  R.draw = function (ctx) {
    const W = G.W, H = G.H, hor = 120;
    // tunnel sky
    if (!R.sky) { R.sky = ctx.createLinearGradient(0, 0, 0, hor); R.sky.addColorStop(0, '#0a0220'); R.sky.addColorStop(1, '#3a1060'); } ctx.fillStyle = R.sky; ctx.fillRect(0, 0, W, hor);
    ctx.fillStyle = '#12051f'; ctx.fillRect(0, hor, W, H - hor);
    // speed lines
    ctx.strokeStyle = 'rgba(120,200,255,.35)'; ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, k = ((R.t * R.speed / 400) + i * 0.37) % 1; const r1 = 30 + k * 400, r2 = r1 + 30; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r1, hor + Math.sin(a) * r1 * 0.5); ctx.lineTo(W / 2 + Math.cos(a) * r2, hor + Math.sin(a) * r2 * 0.5); ctx.stroke(); }
    // road
    const a = proj(FAR, -0.5), b = proj(FAR, 2.5), c = proj(-10, 2.5), d = proj(-10, -0.5);
    ctx.fillStyle = '#1c1c2c'; ctx.beginPath(); ctx.moveTo(a.x, hor); ctx.lineTo(b.x, hor); ctx.lineTo(c.x + 200, H); ctx.lineTo(d.x - 200, H); ctx.fill();
    ctx.strokeStyle = '#3cf'; ctx.lineWidth = 2;
    for (const l of [-0.5, 0.5, 1.5, 2.5]) { const p1 = proj(FAR, l), p2 = proj(-30, l); ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); }
    ctx.fillStyle = '#3cf';
    for (let i = 0; i < 12; i++) { const dd = ((i * 90 - R.dist) % 1080 + 1080) % 1080 - 40; for (const l of [0.5, 1.5]) { const p = proj(dd, l); ctx.fillRect(p.x - 1, p.y, 2, 6 * p.s); } }
    // objects far to near
    const objs = R.objs; objs.sort(byDist);
    for (const o of objs) {
      const p = proj(o.d, o.lane), s = p.s;
      const Z = D.runner.size; let key, col, label, h = 60 * s, w;
      if (o.type === 'cart') { key = 'pickup_cart'; col = '#888'; label = 'CART'; h = Z.cart[0] * s; w = Z.cart[1] * s; }
      else if (o.type === 'vhs') { key = 'pickup_vhs'; col = '#222'; label = 'VHS'; h = Z.vhs[0] * s; w = Z.vhs[1] * s; }
      else if (o.type === 'sentry') { key = 'sentry'; col = '#bbc'; label = 'TERMINATOR'; h = Z.sentry[0] * s; w = Z.sentry[1] * s; }
      else if (o.type === 'portal') {
        key = 'portal'; col = o.role === 'out' ? '#3ff' : '#fa0'; label = o.role === 'out' ? 'EXIT' : 'PORTAL'; h = Z.portal[0] * s; w = Z.portal[1] * s;
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.globalAlpha = 0.55 + 0.35 * Math.sin(R.t * 8); ctx.beginPath(); ctx.ellipse(p.x, p.y - h * 0.5, w * 0.55, h * 0.58, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      }
      else if (o.type === 'parked') { key = 'parked'; col = '#1aa6a6'; label = 'COUPE'; h = Z.parked[0] * s; w = Z.parked[1] * s; }
      else { const dd = D.debris[o.id]; key = 'debris_' + dd.world + '_' + o.id; col = D.worlds[dd.world].ground; label = dd.name; const z = Z.debris[o.id] || [60, 64], f = Math.max(1, 56 / z[0]); h = z[0] * f * s; w = z[1] * f * s; } // small obstacles are drawn big enough that they can't be mistaken for a pickup
      let py = p.y - (o.up || 0) * s;
      if (o.type === 'cart' || o.type === 'vhs') { // soft glow and a ground shadow so the pickups are easy to spot
        const gr = h * 0.95, hc = o.type === 'vhs' ? '255,70,200' : '255,225,60';
        ctx.save(); ctx.globalAlpha = 0.28 + 0.14 * Math.sin(R.t * 7 + o.d * 0.02); const g = ctx.createRadialGradient(p.x, py - h * 0.5, 2, p.x, py - h * 0.5, gr);
        g.addColorStop(0, 'rgba(' + hc + ',.95)'); g.addColorStop(1, 'rgba(' + hc + ',0)'); ctx.fillStyle = g; ctx.fillRect(p.x - gr, py - h * 0.5 - gr, gr * 2, gr * 2);
        if (o.up) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 0.4, 4 * s, 0, 0, 7); ctx.fill(); }
        ctx.restore();
      }
      Assets.draw(ctx, key, p.x, py, h, R.t, { color: col, label: s > 0.4 ? label : '', w: w || h * 0.9 });
    }
    // the DeLorean
    const cp = proj(0, R.laneF);
    const key = R.crashed ? 'car_wrecked' : 'car_drive';
    if (R.crashed) { // the DeLorean tumbles out the side of the time stream and fades away
      const k = Math.min(1, R.crashT / 1.5), dir = R.crashDir || 1;
      ctx.save(); ctx.translate(cp.x + dir * k * k * 300, cp.y + 6 - Math.sin(k * Math.PI) * 50);
      ctx.rotate(dir * k * 7); const sc = 1 - k * 0.55; ctx.scale(sc, sc); ctx.globalAlpha = Math.max(0, 1 - k * k * 0.9);
      if (Assets.has('car_drive')) Assets.draw(ctx, k < 0.15 ? 'car_drive' : (Assets.has('car_wrecked') ? 'car_wrecked' : 'car_drive'), 0, 0, 60, R.t, {});
      ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - k)) + ')'; ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const a = i * 0.45 + R.crashT * 3, r0 = 20 + k * 120, r1 = r0 + 30 + k * 40; ctx.beginPath(); ctx.moveTo(cp.x + Math.cos(a) * r0, cp.y - 28 + Math.sin(a) * r0 * 0.6); ctx.lineTo(cp.x + Math.cos(a) * r1, cp.y - 28 + Math.sin(a) * r1 * 0.6); ctx.stroke(); }
      ctx.restore();
    } else if (Assets.has(key)) Assets.draw(ctx, key, cp.x, cp.y + 6, 60, R.t, {});
    else {
      ctx.fillStyle = R.crashed ? '#555' : '#1aa6a6'; ctx.fillRect(cp.x - 36, cp.y - 34, 72, 30);
      ctx.fillStyle = '#ccd'; ctx.fillRect(cp.x - 30, cp.y - 42, 60, 8);
      ctx.fillStyle = '#6cf'; ctx.fillRect(cp.x - 30, cp.y - 22, 14, 5); ctx.fillRect(cp.x + 16, cp.y - 22, 14, 5);
      ctx.fillStyle = '#ff8a20'; if (!R.crashed) for (let i = 0; i < 3; i++) ctx.fillRect(cp.x - 24 + i * 20, cp.y - 4, 8, 4 + Math.random() * 6);
    }
    if (R.portalT > 0) { ctx.fillStyle = 'rgba(180,0,255,' + R.portalT + ')'; ctx.fillRect(0, 0, W, H); }
    // HUD
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
    ctx.fillText('CART ' + R.got.cart + '   VHS ' + R.got.vhs + '   (+' + (R.got.cart * D.collectibleValue.cart + R.got.vhs * D.collectibleValue.vhs) + ')', 10, 18);
    const have = (R.P.total || 0) + R.got.cart * D.collectibleValue.cart + R.got.vhs * D.collectibleValue.vhs; // heroes already earned this run don't count: it counts down to the next one after
    const nx = D.unlocks.find(u => !R.P.unlocked.includes(u.hero) && u.at > have);
    if (nx) { ctx.fillStyle = '#9cf'; ctx.fillText('NEXT HERO IN: ' + (nx.at - have), 10, 34); ctx.fillStyle = '#fff'; }
    ctx.textAlign = 'right'; ctx.fillText('DIST ' + R.score + (R.gateOpen ? ' / ' + D.runner.gate : ''), W - 10, 18);
    ctx.textAlign = 'center'; ctx.fillStyle = '#aaa'; ctx.font = '9px monospace';
    if (R.t < 3) ctx.fillText('swipe or tap left/right (arrow keys) to change lanes', W / 2, 36);
    if (R.crashed) { // fade to red when the Terminator gets you, white for everything else
      const k = Math.max(0, Math.min(1, (R.crashT - 0.5) / 1.2)); ctx.fillStyle = (R.crashed.type === 'sentry' ? 'rgba(200,0,0,' : 'rgba(255,255,255,') + k + ')'; ctx.fillRect(0, 0, W, H);
    }
    if (R.gateHit) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, R.whiteT) + ')'; ctx.fillRect(0, 0, W, H); }
  };
  return R;
})();
