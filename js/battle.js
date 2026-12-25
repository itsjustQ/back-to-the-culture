// The brawl: DeLorean in the middle, squad of three, waves from the sides.
window.Battle = (function () {
  const D = window.DATA;
  const B = { active: false };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  B.rnd = rnd; B.pick = pick;

  // ---------------- setup ----------------
  B.start = function (P, worldId, opts) {
    opts = opts || {};
    const W = G.W, gy = D.physics.groundY;
    B.P = P; B.world = worldId; B.wd = D.worlds[worldId];
    B.mode = D.modes[P.mode] || D.modes.easy;
    B.W = W; B.gy = gy; B.t = 0; B.titleBanner = null; B.titleBanner2 = null; B.result = null; B.endT = 0; B.paused = false;
    B.car = { x: W / 2, w: D.car.width, h: D.car.height, cond: D.car.start, slows: [], freeze: 0, flash: 0, dmgFlash: 0 };
    B.enemies = []; B.gunners = []; B.projs = []; B.agents = []; B.echoes = []; B.cage = 0; B.bossDefs = []; B.enemyFlybys = [];
    B.shake = 0; B.hitStop = 0; B.carNums = [];
    B.platforms = []; B.carTop = { x1: 0, x2: 0, y: 0 }; B.bgGrad = null; B.bgFloor = null;
    for (const p of (B.wd.platforms || [])) B.platforms.push({ x1: p[0] * W, x2: (p[0] + p[2]) * W, y: p[1] });
    B.squadIds = (opts.squad || P.squad).slice(0, 3);
    B.squad = B.squadIds.map(id => B.makeHero(id));
    B.ai = 0; B.swapT = 0; B.spooksScared = 0;
    const h = B.squad[0]; h.x = B.car.x - 90; h.y = gy; h.fieldTime = 0;
    // difficulty
    const m = B.mode, f = Math.min(1, P.total / D.meterFullAt);
    B.trueMeter = m.stars[0] + (m.stars[1] - m.stars[0]) * f;
    B.stars = Math.max(0, B.trueMeter + rnd(-D.nudge, D.nudge));
    B.label = B.stars + (B.wd.labelAdj || 0) + (B.wd.boss ? 0.5 : 0);
    B.buildPool();
    B.waveT = B.mode.firstWave != null ? B.mode.firstWave : 8; B.walkMult = B.mode.walkMult || 1; B.waveN = 0;
    B.bossWorld = !!B.wd.boss; B.boss = null; B.bossDown = false;
    if (B.bossWorld) { const bd = D.waves.bossDelay; B.bossSpawnT = typeof bd === 'object' ? bd[P.mode] : bd; }
    FX.clear(); B.active = true;
  };
  B.makeHero = function (id) {
    const def = D.heroes[id];
    return { id, def, x: 0, y: D.physics.groundY, vy: 0, vx: 0, face: 1, onGround: true, w: 28, h: 64, ko: false, koWhy: '', bullets: 0,
      stun: 0, pin: 0, animal: null, animalT: 0, combo: 0, comboT: 9, busy: 0, cd: 0, t: 0, anim: 'idle', animT: 0, fieldTime: 0,
      dmgMult: 1, d: {}, isEcho: false, guardian: B.world === 'amazon' && id === 'dad' };
  };
  B.hero = function () { return B.squad[B.ai]; };
  B.heroWeight = function (h) {
    if (h.animal) return D.animals[h.animal].weight;
    if (h.id === 'chompy' && h.d.powered) return D.heroes.chompy.poweredWeight;
    return h.def.weight;
  };
  // ---------------- enemy pool + waves ----------------
  B.buildPool = function () {
    const wd = B.wd, groups = ['swarm', 'squad', 'elite', 'mini'];
    const home = {}, guest = {};
    for (const g of groups) { home[g] = []; guest[g] = []; }
    if (wd.anyEnemy) { // every enemy from the worlds the player has open (no bosses or spawned minions; mini bosses included), all equally likely
      const open = window.Runner.openWorlds(B.P); B.anyPool = [];
      for (const id in D.enemies) { const e = D.enemies[id]; if (!['swarm', 'squad', 'elite', 'mini'].includes(e.group) || !open.includes(e.home) || e.home === B.world) continue; home[e.group].push(id); B.anyPool.push(id); }
      B.pool = { home, guest }; return;
    }
    for (const id in D.enemies) {
      const e = D.enemies[id];
      if (!home[e.group]) continue;
      if (wd.cast.includes(id)) { home[e.group].push(id); continue; }
      if (wd.closed) continue;
      const follower = e.follows && B.squadIds.includes(e.follows);
      const typeGuest = (e.guest || []).includes(wd.type) && !(D.worlds[e.home] && D.worlds[e.home].closed);
      if (follower || typeGuest) guest[e.group].push(id);
    }
    B.pool = { home, guest };
  };
  function rollGroup() {
    const odds = D.waves.odds, P = B.pool; let tot = 0; const c = [];
    const ramp = Math.min(1, B.t / (D.waves.bigRampTime || 1));
    const w = {}; for (const g in odds) w[g] = B.wd.anyEnemy ? 0.25 : (g === 'elite' || g === 'mini') ? odds[g] * ramp : odds[g]; // final stage: flat 25% per group, no ramp
    if (B.waveN === 0) for (const g in w) if (!D.waves.firstWaveGroups.includes(g)) w[g] = 0;
    if (B.bossWorld) w.mini = 0; // no mini bosses on a boss level
    // groups the world's own cast has roll at full odds; groups only guests could fill roll at waves.guestGroupWeight of their odds
    const hasHome = Object.keys(w).some(g => P.home[g].length);
    for (const g in w) {
      if (!(w[g] > 0)) continue;
      const ww = P.home[g].length ? w[g] : P.guest[g].length ? w[g] * (hasHome ? D.waves.guestGroupWeight : 1) : 0;
      if (ww > 0) { c.push(g); w[g] = ww; tot += ww; }
    }
    if (!c.length) return null;
    let r = Math.random() * tot;
    for (const g of c) { r -= w[g]; if (r <= 0) return g; }
    return c[c.length - 1];
  }
  function pickFrom(g) {
    const P = B.pool, hm = P.home[g], gs = P.guest[g];
    if (gs.length && (!hm.length || Math.random() < D.waves.guestChance)) return pick(gs);
    return hm.length ? pick(hm) : null;
  }
  // enemies.<id>.maxAlive (a number or per-mode object): no more of that enemy on the field at once
  B.underCap = function (id) {
    let mx = D.enemies[id].maxAlive; if (mx && typeof mx === 'object') mx = mx[B.P.mode];
    if (!mx) return true;
    let n = 0; for (const o of B.enemies) if (o.id === id && !o.dead) n++;
    return n < mx;
  };
  B.spawnWave = function () {
    const halves = B.wd.summoner ? 1 : 2, wv = D.waves, s = B.stars;
    const hs = [];
    for (let i = 0; i < halves; i++) { const g = rollGroup(); if (g) hs.push({ g, size: (wv.halfBase[g] + wv.halfGrowth[g] * s) * (g === 'mini' ? 1 : (B.mode.sizeMult || 1) * ((B.mode.worldSize && B.mode.worldSize[B.world]) || 1)) }); }
    // mini boss halves are summed then rounded down
    let miniSum = 0; for (const h of hs) if (h.g === 'mini') miniSum += h.size;
    let miniDone = false;
    const side = Math.random() < 0.5 ? -1 : 1, list = [];
    for (const h of hs) {
      let n;
      if (h.g === 'mini') { if (miniDone) continue; n = Math.floor(miniSum); miniDone = true; }
      else n = Math.round(h.size);
      let fam = null, famIdx = 0, halfId = null; // final stage: each half is ONE kind of enemy
      for (let i = 0; i < n; i++) {
        let id;
        if (fam) { id = fam[famIdx++ % fam.length]; }
        else {
          id = B.wd.anyEnemy ? (halfId || (halfId = pickFrom(h.g))) : pickFrom(h.g); if (!id) break;
          const famName = D.enemies[id].family;
          if (famName && h.g === 'squad') { /* families (the four ghosts) always come as a mixed group */ fam = Object.keys(D.enemies).filter(k => D.enemies[k].family === famName && (!B.wd.anyEnemy || B.pool.home.squad.includes(k))); famIdx = fam.indexOf(id) + 1; }
        }
        list.push(id);
      }
    }
    let cost = 0, i = 0;
    for (const id of list) {
      if (B.enemies.length >= wv.maxOnField) break;
      if (!B.underCap(id)) continue;
      cost += wv.cost[D.enemies[id].group] || 0;
      B.spawnEnemy(id, side, i++);
    }
    if (B.wd.summoner) cost *= 2;
    const gap = Math.max(0, wv.baseGapAt0 * (1 - s / wv.baseGapZeroAtStars));
    B.waveT = gap + wv.perCost * cost + (B.mode.gapAdd || 0) + (B.wd.gapAdd || 0) + (list.length ? 0 : 3);
    B.waveN++;
  };
  // ---------------- enemies ----------------
  // per-mode copy of an enemy's numbers: the waits between attacks stretch by modes.<mode>.pace (Easy slower, Hard quicker)
  const PACE_KEYS = ['rate', 'burstRest', 'every', 'spawnEvery', 'passWait', 'restTime', 'zapWait'];
  function modeDef(id) {
    const base = D.enemies[id]; if (!base) return null;
    const pace = (base.group === 'boss' && B.mode.bossPace) || B.mode.pace || 1; if (pace === 1) return base;
    B.defCache = B.defCache || {};
    const key = B.P.mode + ':' + id;
    if (!B.defCache[key]) { const d = Object.assign({}, base); for (const k of PACE_KEYS) if (typeof d[k] === 'number') d[k] *= pace; B.defCache[key] = d; }
    return B.defCache[key];
  }
  B.spawnEnemy = function (id, side, idx, opts) {
    const def = modeDef(id); if (!def) return null;
    opts = opts || {};
    const hp = (def.hpByMode && def.hpByMode[B.P.mode]) || def.hpRaw || (typeof def.hp === 'number' ? D.hpTiers[def.hp] : 18);
    const e = { id, def, side, x: opts.x != null ? opts.x : (side < 0 ? -30 - (idx || 0) * 30 : B.W + 30 + (idx || 0) * 30),
      y: B.gy - (def.alt || 0), w: def.w || 34, h: def.h || 60, hp, maxHp: hp, weight: def.weight, kinds: def.kinds || [],
      face: side < 0 ? 1 : -1, t: 0, at: rnd(0, 0.5), stun: 0, flee: 0, windup: 0, dead: false, deathT: 0, st: {}, hitFlash: 0, air: !!def.alt };
    if (opts.hp) { e.hp = e.maxHp = opts.hp; }
    Object.assign(e, opts.extra || {});
    const eq = { dale: ['dwightEntry', 'dwightEntry'], leaper: ['spiderEntry', 'spiderEntry'], skyshriek: ['starscreamEntry', 'starscreamEntry'], tyrant: ['megatronEntry'], shogun: ['shogunEntry'] }[id];
    if (eq && (eq[1] == null || Math.random() < D.quoteChance[eq[1]])) e.entryLine = D.quotes[eq[0]];
    if (id === 'shogun') { e.st.goons = 1.4; if (!opts.noGoons) for (let g = 0; g < D.shogunGoons; g++) B.spawnEnemy('kane_fighter', g % 2 ? 1 : -1, Math.floor(g / 2), { noGoons: true }); }
    B.enemies.push(e);
    const beh = Enemies[def.beh] || Bosses[def.beh];
    if (beh && beh.init) beh.init(e);
    return e;
  };
  B.alive = function () { return B.enemies.filter(e => !e.dead && !e.hidden); };
  B.onScreen = function (e) { return e.x > -10 && e.x < B.W + 10; };
  B.carEdge = function (e) { return B.car.x + (e.x < B.car.x ? -1 : 1) * (B.car.w / 2 + e.w / 2 - 6); };
  // damage an enemy. src: {h (hero obj), good:[kinds], mult, kill, swat, noBonus}
  B.hitEnemy = function (e, tier, src) {
    if (!e || e.dead || e.hidden || e.invuln) return 0;
    src = src || {};
    const h = src.h;
    if (h && e.def.immuneTo && e.def.immuneTo.includes(h.id)) { void 0; return 0; }
    if (h && h.id === 'glowfist' && !h.isEcho && e.id === 'shogun' && e.st.masterAt != null && B.t - e.st.masterAt < 6) { e.st.masterAt = null; B.say(h, D.quotes.brucePerMaster, 1.6); }
    let ti = D.tierOrder.indexOf(tier), bonus = false;
    if (!src.noBonus && src.good && src.good.some(k => e.kinds.includes(k)) && ti < 3) { ti++; bonus = true; }
    const t2 = D.tierOrder[ti];
    if (Bosses[e.def.beh] && Bosses[e.def.beh].onHit && Bosses[e.def.beh].onHit(e, t2, src) === false) return 0;
    e.lastTier = t2;
    let amt = src.kill ? e.hp : D.dmg[t2] * (src.mult != null ? src.mult : (h ? h.dmgMult : 1));
    if (e.def.uninterruptible) { /* never cancelled */ } else
    if (t2 === 'heavy' && (src.mult == null || src.mult >= 1) && e.windup > 0) { e.windup = 0; e.st.cancelled = true; void 0; }
    if (!e.def.uninterruptible)
    if (t2 === 'heavy' && e.windup > 0) { e.windup = 0; e.st.cancelled = true; }
    if (t2 === 'heavy' && !(src.h && src.h.isEcho)) B.jolt();
    e.hp -= amt; e.hitFlash = 0.12;
    const kb = D.knockback[t2];
    if (kb && e.hp > 0 && !e.def.uninterruptible && e.def.group !== 'boss' && !e.air) {
      const from = h ? h.x : B.car.x, dir = Math.sign(e.x - from) || -Math.sign(B.car.x - e.x) || 1;
      e.kbV = dir * kb * 8; e.windup = e.windup > 0 && t2 === 'heavy' ? 0 : e.windup;
    }
    FX.spark(e.x + rnd(-6, 6), e.y - e.h / 2 + rnd(-8, 8), t2, bonus);
    if (h && e.hp > 0 && e.def.group === 'boss' && !e.air && !e.jmp && !D.bossEvade.skip.includes(e.def.beh)) { // bosses don't just stand there for a whole combo
      const be = D.bossEvade;
      e.st.cmb = (B.t - (e.st.cmbT || -9) <= be.window ? (e.st.cmb || 0) : 0) + 1; e.st.cmbT = B.t;
      if (e.st.cmb >= be.hits && (e.st.evadeCd || 0) <= B.t) {
        e.st.cmb = 0; e.st.evadeCd = B.t + be.cooldown;
        const away = Math.sign(e.x - h.x) || (e.x < B.car.x ? -1 : 1); let x1 = e.x + away * be.dist;
        if (Math.sign(B.car.x - e.x) === Math.sign(x1 - e.x)) { const lim = B.carEdge(e); x1 = e.x < B.car.x ? Math.min(x1, lim) : Math.max(x1, lim); }
        x1 = Math.max(30, Math.min(B.W - 30, x1));
        if (Math.abs(x1 - e.x) > 40) { e.jmp = { x0: e.x, x1, k: 0 }; e.face = -away; e.windup = 0; e.st.cancelled = true; }
      }
    }
    if (e.hp <= 0) B.killEnemy(e, src);
    return amt;
  };
  B.killEnemy = function (e, src) {
    if (e.dead) return;
    e.dead = true; e.deathT = 0; e.hp = 0; e.windup = 0;
    const beh = Enemies[e.def.beh] || Bosses[e.def.beh];
    if (beh && beh.onDeath) beh.onDeath(e, src || {});
    if (e.id === 'leaper' && src && src.h && src.h.id === 'voltrunner' && !src.h.isEcho) B.say(src.h, D.quotes.milesBeatsSpider);
    if (src && src.h && src.h.id === 'dad' && (e.id === 'linebacker' || e.id === 'quarterback')) B.say(src.h, D.quotes.dadBeatsFootball);
    const kh = src && src.h && !src.h.isEcho ? src.h : null;
    if (kh && kh.id === 'hauler' && e.def.traps) B.say(kh, D.quotes.optimusFree, 2.6);
    if (kh && kh.id === 'commando' && e.hurtIds && e.hurtIds.commando) B.say(kh, D.quotes.ramboRevenge, 2.4);
    if (kh && kh.id === 'chompy' && kh.d.powered && e.lastTier === 'heavy') B.say(kh, D.quotes.wakaWaka, 1.4);
    if (e.id === 'heli') { (B.gunners = B.gunners || []).push({ x: e.x + (e.face || 1) * 8, y: e.y - 40, vx: (e.face || 1) * 30 + rnd(-20, 20), vy: -90, t: 0, face: e.face || 1, land: 0 }); }
    FX.blip(180, 0.08);
  };
  // ---------------- car ----------------
  B.dmgCar = function (tier, opts) {
    if (B.result) return;
    opts = opts || {};
    let amt = (typeof tier === 'number' ? tier : D.dmg[tier]) * B.mode.carMult * (opts.half ? 0.5 : 1);
    B.car.cond -= amt; B.car.dmgFlash = 0.15;
    B.carNums.push({ x: B.car.x + rnd(-30, 30), y: B.gy - B.car.h - 6, s: '-' + (Math.round(amt * 10) / 10) + '%', t: 0 });
    if (B.carNums.length > 8) B.carNums.shift();
    if (tier === 'heavy') B.jolt(6);
    if (opts.slow) B.addSlow();
    if (B.car.cond <= 0) { B.car.cond = 0; B.lose(); }
  };
  B.addSlow = function () {
    const c = B.car; c.slows.push(D.car.slowDuration);
    if (c.slows.length > D.car.slowMaxStacks) c.slows.sort((a, b) => b - a).length = D.car.slowMaxStacks;
  };
  // juice: screen shake and a short hit-stop on heavy hits (D.juice)
  // a character says a special line (speech bubble above them)
  B.say = function (o, line, life) { FX.say(o, line, life || 2.4); };
  B.jolt = function (amp) { B.shake = Math.max(B.shake, amp || D.juice.shake); B.hitStop = Math.max(B.hitStop, D.juice.hitStop); };
  B.lose = function () { if (B.result) return; B.result = 'lose'; B.endT = 0; FX.boom(B.car.x, B.gy - 20, 70); FX.blip(80, 0.5, 0.06); };
  B.win = function () { if (B.result) return; B.result = 'win'; B.endT = 0; FX.blip(880, 0.2); };
  // ---------------- heroes ----------------
  B.ko = function (h, why) {
    if (h.ko || h.isEcho) return;
    h.ko = true; h.koWhy = why || 'KO'; h.busy = 0; h.d.hover = false;
    void 0;
    FX.blip(120, 0.15);
  };
  B.canAct = function (h) { return !h.ko && h.stun <= 0 && !(h.id === 'vox' && B.voxLocked) && !(h.id === 'djbooboo' && B.djLocked()); };
  B.djLocked = function () { const c = B.car.cond, d = D.heroes.djbooboo; return c >= d.lockLow && c <= d.lockHigh; };
  B.heroBox = function (h) { const gk = h.d.gGrow > 0 ? D.guardian.growSize : 1, w = h.id === 'chompy' && h.d.powered ? 46 : (h.animal ? D.animals[h.animal].w : h.w * gk), hh = h.id === 'chompy' && h.d.powered ? 96 : (h.animal ? D.animals[h.animal].h : h.h * gk); return { x1: h.x - w / 2, x2: h.x + w / 2, y1: h.y - hh, y2: h.y }; };
  B.startSwap = function (forced) {
    if (B.swapT > 0) return;
    const h = B.hero();
    if (h.id === 'djbooboo' && !B.djLocked() && !h.ko) Heroes.djbooboo.shout(B, h, true);
    h.anim = 'swapout'; h.animT = 0;
    B.swapT = D.swapOut; B.swapForced = !!forced;
    FX.blip(520, 0.05);
  };
  function finishSwap() {
    const out = B.hero();
    const next = (B.ai + 1) % B.squad.length;
    const h = B.squad[next];
    h.x = out.x; h.y = out.y; h.vy = out.vy; h.onGround = out.onGround; h.face = out.face;
    h.ko = false; h.bullets = 0; h.fieldTime = 0; h.busy = 0; h.combo = 0; h.comboT = 9; h.pin = 0; h.stun = 0; h.anim = 'recover'; h.animT = 0; h.d.hover = false;
    if (out.id === 'chompy') Heroes.chompy.shrink(B, out);
    if (Heroes[out.id].onSwapOut) Heroes[out.id].onSwapOut(B, out);
    B.ai = next;
    if (Heroes[h.id].onSwapIn) Heroes[h.id].onSwapIn(B, h);
    // DJ Boo Boo crossfade: the hero you left keeps fighting 3 s at half damage, cooldowns reset
    if (h.id === 'djbooboo' && !B.djLocked() && !out.ko && out.id !== 'djbooboo') {
      const e = B.makeHero(out.id); Object.assign(e, { x: out.x, y: out.y, face: out.face, onGround: out.onGround, isEcho: true, dmgMult: 0.5, cd: 0, echoT: D.heroes.djbooboo.crossfade, d: {} });
      B.echoes.push(e);
    }
  }
  function updateHeroPhysics(h, dt, mx, jumpPressed) {
    const def = h.def;
    let sp = def.speed * (h.animal ? 0.9 : 1);
    const blocked = h.ko || h.stun > 0 || h.pin > 0 || B.cage > 0 || (h.id === 'vox' && B.voxLocked) || (h.id === 'djbooboo' && B.djLocked()) || h.d.locked;
    if (blocked) mx = 0;
    if (h.busy > 0 && h.d.lockMove) mx = 0; else if (h.busy > 0) mx *= 0.4;
    if (h.d.drive) mx = 0;
    h.vx = mx * sp + (h.push || 0); h.push = 0;
    if (mx) h.face = mx > 0 ? 1 : -1;
    if (jumpPressed && h.onGround && !blocked) { h.vy = -Math.sqrt(2 * D.physics.gravity * def.jump); h.onGround = false; }
    const prevY = h.y;
    h.x = Math.max(12, Math.min(B.W - 12, h.x + h.vx * dt));
    if (!h.d.hover) { h.vy += D.physics.gravity * dt; h.y += h.vy * dt; }
    h.onGround = false;
    if (h.y >= B.gy) { h.y = B.gy; h.vy = 0; h.onGround = true; }
    else if (h.vy >= 0) {
      const ct = B.carTop; ct.x1 = B.car.x - B.car.w / 2 + 6; ct.x2 = B.car.x + B.car.w / 2 - 6; ct.y = B.gy - B.car.h;
      for (let i = 0; i <= B.platforms.length; i++) { const p = i < B.platforms.length ? B.platforms[i] : ct; if (h.x > p.x1 && h.x < p.x2 && prevY <= p.y + 1 && h.y >= p.y) { h.y = p.y; h.vy = 0; h.onGround = true; break; } }
    }
  }
  // ---------------- update ----------------
  B.update = function (dt) {
    if (!B.active) return;
    B.shake = Math.max(0, B.shake - dt * 30);
    for (let i = B.carNums.length - 1; i >= 0; i--) { B.carNums[i].t += dt; if (B.carNums[i].t > 0.9) B.carNums.splice(i, 1); }
    if (B.hitStop > 0) { B.hitStop -= dt; return; }
    B.t += dt;
    FX.update(dt);
    if (B.result) { B.endT += dt; updateEnemies(dt * 0.3); return; }
    const c = B.car;
    // car repair
    for (let i = c.slows.length - 1; i >= 0; i--) { c.slows[i] -= dt; if (c.slows[i] <= 0) c.slows.splice(i, 1); }
    if (c.freeze > 0) c.freeze -= dt;
    else c.cond = Math.min(D.car.max, c.cond + D.car.repairPerSec * (B.wd.repairMult || 1) * (1 - D.car.slowPerStack * c.slows.length) * dt);
    c.dmgFlash = Math.max(0, c.dmgFlash - dt);
    if (c.cond >= D.car.max && !B.bossWorld) { B.win(); return; }
    // boss spawn
    if (B.bossWorld && B.bossSpawnT != null) { B.bossSpawnT -= dt; if (B.bossSpawnT <= 0) { B.bossSpawnT = null; Bosses.spawnBoss(B, B.wd.boss); } }
    // waves
    B.waveT -= dt;
    if (B.waveT <= 0) B.spawnWave();
    // lockouts
    B.voxLocked = B.enemies.some(e => !e.dead && e.def.locksOut === 'vox' && B.onScreen(e));
    B.cage = Math.max(0, B.cage - dt);
    // squad timers
    for (const h of B.squad) { h.cd = Math.max(0, h.cd - dt); if (h.animal) { h.animalT -= dt; if (h.animalT <= 0) { h.animal = null; FX.puff(h.x, h.y); } } }
    const h = B.hero();
    h.t += dt; h.animT += dt;
    h.stun = Math.max(0, h.stun - dt); h.pin = Math.max(0, h.pin - dt);
    h.busy = Math.max(0, h.busy - dt); if (h.busy <= 0) h.comboT += dt;
    if (h.comboT > D.comboWindow && h.busy <= 0) h.combo = 0;
    // swapping
    let mx = Input.moveX, jp = Input.btn.jump.pressed, ap = Input.btn.attack.pressed, ah = Input.btn.attack.down;
    if (B.swapT > 0) {
      B.swapT -= dt; mx = 0; jp = ap = ah = false;
      if (B.swapT <= 0) { B.swapT = 0; finishSwap(); }
    } else if (Input.btn.swap.pressed) { B.startSwap(); }
    const hh = B.hero();
    if (B.swapT <= 0) {
      hh.fieldTime += dt;
      // Claude glitch: after 15 s on the field he acts randomly
      if (hh.id === 'claude' && hh.fieldTime > D.heroes.claude.glitchAfter) {
        if (!hh.d.gT || hh.d.gT <= 0) { hh.d.gT = rnd(0.4, 1); hh.d.gMx = pick([-1, 0, 1]); hh.d.gA = Math.random() < 0.5; hh.d.gSay = (hh.d.gSay || 0) - 1; if (B.t - (hh.d.gSayAt || -99) > D.quoteChance.claudeEvery && Math.random() < D.quoteChance.claudeGlitch) { hh.d.gSayAt = B.t; B.say(hh, pick(D.quotes.claudeGlitch), 2.4); } }
        hh.d.gT -= dt; mx = hh.d.gMx; ap = hh.d.gA && Math.random() < 0.1; ah = false;
      }
    }
    updateHeroPhysics(hh, dt, mx, jp);
    // anim choice
    if (B.swapT <= 0 && hh.busy <= 0 && !(hh.anim === 'recover' && hh.animT < 0.3)) {
      const na = hh.ko ? 'ko' : !hh.onGround ? (hh.vy < 0 ? 'jump_up' : 'jump_down') : Math.abs(hh.vx) > 5 ? 'walk' : 'idle';
      if (na !== hh.anim) { hh.anim = na; hh.animT = 0; }
    }
    const H = Heroes[hh.id];
    const caged = B.cage > 0, bodyFree = ['ace', 'mike', 'djbooboo'].includes(hh.id);
    if (B.swapT <= 0 && B.canAct(hh) && (!caged || bodyFree)) {
      if (hh.animal) Heroes.animalAttack(B, hh, ap);
      else {
        if (ap) hh.buffer = 0.25;
        if (hh.buffer > 0 && hh.busy <= 0) { hh.buffer = 0; H.attack(B, hh); }
        if (ah && H.hold) H.hold(B, hh, dt);
      }
    }
    if (hh.buffer > 0) hh.buffer -= dt;
    if (H.update) H.update(B, hh, dt, true);
    // ace cooldowns keep ticking for everyone (done above); passive updates for benched heroes
    for (const o of B.squad) if (o !== hh && Heroes[o.id].bench) Heroes[o.id].bench(B, o, dt);
    // echoes (crossfade / turned dark heroes)
    for (let i = B.echoes.length - 1; i >= 0; i--) {
      const e = B.echoes[i]; e.echoT -= dt; e.t += dt; e.animT += dt; e.busy = Math.max(0, e.busy - dt); if (e.busy <= 0) e.comboT += dt;
      if (e.comboT > D.comboWindow && e.busy <= 0) e.combo = 0;
      const EH = Heroes[e.id];
      if (e.busy <= 0 && !(e.id === 'ace' && e.cd > 0)) EH.attack(B, e);
      if (EH.hold) EH.hold(B, e, dt);
      e.cd = Math.max(0, e.cd - dt);
      if (EH.update) EH.update(B, e, dt, false);
      if (!e.d.drive) { e.vy += D.physics.gravity * dt; e.y = Math.min(B.gy, e.y + e.vy * dt); if (e.y >= B.gy) e.vy = 0; }
      if (e.echoT <= 0) { B.echoes.splice(i, 1); FX.puff(e.x, e.y); }
    }
    // agents
    Heroes.updateAgents(B, dt);
    updateEnemies(dt);
    for (let i = (B.gunners || []).length - 1; i >= 0; i--) { const g = B.gunners[i]; g.t += dt; if (g.land > 0) { g.land += dt; if (g.land > 0.8) B.gunners.splice(i, 1); continue; } g.vy += 520 * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.y >= B.gy) { g.y = B.gy; g.land = 0.001; FX.blip(120, 0.06); } }
    updateProjs(dt);
    if (B.boss && B.boss.dead && !B.bossDown) { B.bossDown = true; B.bossDownT = 0; }
    if (B.bossDown) { B.bossDownT += dt; if (B.bossDownT > 0.9) B.win(); }
  };
  function updateEnemies(dt) {
    const hh = B.hero();
    B.spooksScared = B.squad.some(h => h.id === 'chompy' && h.d.powered) && B.hero().id === 'chompy';
    for (let i = B.enemies.length - 1; i >= 0; i--) {
      const e = B.enemies[i];
      e.t += dt; e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.entryLine && !e.dead && B.onScreen(e)) { B.say(e, e.entryLine, 2.2); e.entryLine = null; if (e.st.goons) e.st.goonsOn = true; }
      if (e.st.goonsOn && !e.dead) { e.st.goons -= dt; if (e.st.goons <= 0) { e.st.goonsOn = false; e.st.goons = 0; const gg = B.enemies.filter(o => o.id === 'kane_fighter' && !o.dead && B.onScreen(o)); if (gg.length) gg.slice(0, D.shogunGoons).forEach(o => B.say(o, D.quotes.shogunGoons, 1.6)); else B.say({ x: e.x + (e.x < B.W / 2 ? 70 : -70), y: e.y, h: e.h }, D.quotes.shogunGoons, 1.6); } }
      if (e.dead) { e.deathT += dt; if (e.air) e.y = Math.min(B.gy, e.y + 160 * dt); if (e.deathT > 0.6) { e.gone = true; B.enemies.splice(i, 1); } continue; }
      if (e.hidden) { const bh = Bosses[e.def.beh]; if (bh && bh.update) bh.update(e, dt); continue; }
      if (e.stun > 0) { e.stun -= dt; continue; }
      if (e.flee > 0) { // swatted: run away, come back after
        e.flee -= dt; const away = e.x < B.car.x ? -1 : 1; e.face = away; e.x += away * Math.max(60, (e.def.speed || 60)) * dt; e.windup = 0; continue;
      }
      if (e.jmp) { // a boss that just ate a full combo hops away from the hero before resuming
        const j = e.jmp; j.k = Math.min(1, j.k + dt / D.bossEvade.time);
        e.x = j.x0 + (j.x1 - j.x0) * j.k; e.y = B.gy - Math.sin(j.k * Math.PI) * D.bossEvade.height; e.anim = 'move'; e.windup = 0;
        if (j.k >= 1) { e.y = B.gy; e.jmp = null; }
        continue;
      }
      const beh = Enemies[e.def.beh] || Bosses[e.def.beh];
      if (beh && beh.update) beh.update(e, dt);
      if (e.kbV) { // knocked back by a medium or heavy strike
        let nx = e.x + e.kbV * dt;
        if (Math.sign(B.car.x - e.x) === Math.sign(nx - e.x)) { const lim = B.carEdge(e); nx = e.x < B.car.x ? Math.min(nx, lim) : Math.max(nx, lim); }
        e.x = Math.max(6, Math.min(B.W - 6, nx)); e.kbV *= Math.exp(-8 * dt); if (Math.abs(e.kbV) < 8) e.kbV = 0;
      }
    }
    // body blocking by the active hero. Heavier hero: the enemy is held back. Equal weight: neither moves the other, both just stop.
    // Lighter hero: the enemy shoves the hero back toward the DeLorean.
    if (!hh.ko && B.swapT <= 0 && !(hh.d.drive && hh.d.drive.phase > 0)) { // (Optimus mid-drive plows through instead)
      const w = B.heroWeight(hh), bx = B.heroBox(hh);
      for (const e of B.enemies) {
        if (e.dead || e.hidden || e.noBlock) continue;
        if (e.y - e.h > bx.y2 || e.y < bx.y1 + 8) continue; // vertical overlap
        const half = (bx.x2 - bx.x1) / 2 + e.w / 2 - 4;
        const dx = e.x - hh.x;
        const towardCar = Math.sign(B.car.x - e.x);
        if (Math.abs(dx) < half && Math.sign(-dx) === towardCar && Math.abs(e.x - B.car.x) > Math.abs(hh.x - B.car.x) - 2) {
          if (e.weight > w || (e.st && e.st.lunge > 0)) { // too heavy to stop (or mid-tackle: shoves every hero): the hero gets pushed back
            const nx = e.x + towardCar * half;
            hh.x = Math.max(12, Math.min(B.W - 12, nx));
            if (Math.abs(hh.x - e.x) < half - 0.5) e.x = hh.x - towardCar * half; // pinned against the edge: the enemy stops instead
            e.blocked = 0.1; continue;
          }
          if (e.weight === w && e.px != null && hh.px != null && B.t - hh.pxT < 0.2) { // same weight: undo whoever walked into the other
            const eMoved = Math.abs(e.x - e.px) > 0.01, hMoved = Math.abs(hh.x - hh.px) > 0.01;
            if (eMoved) e.x = e.px;
            if (hMoved && Math.abs(e.x - hh.x) < half) hh.x = hh.px;
            if (Math.abs(e.x - hh.x) < half) e.x = hh.x - towardCar * half;
            e.blocked = 0.1;
            if (e.def.beh === 'roller') { B.killEnemy(e); void 0; }
            continue;
          }
          e.x = hh.x - towardCar * half; e.blocked = 0.1;
          if (e.def.beh === 'roller') { B.killEnemy(e); void 0; }
        }
      }
    }
    for (const e of B.enemies) e.px = e.x;
    hh.px = hh.x; hh.pxT = B.t;
    for (const e of B.enemies) if (e.blocked > 0) e.blocked -= dt;
  }
  // ---------------- projectiles ----------------
  // p: {x,y,vx,vy,kind,tier,friendly,src,life,r,onHit, slow, gravity, targetHero}
  B.addProj = function (p) { p.t = 0; p.life = p.life || 4; p.r = p.r || 4; B.projs.push(p); return p; };
  B.enemyShot = function (e, kind, tier, opts) {
    opts = opts || {};
    const tx = B.car.x + (e.x < B.car.x ? -B.car.w / 3 : B.car.w / 3), ty = B.gy - B.car.h / 2;
    const sx = e.x + e.face * e.w / 2, sy = e.y - e.h * 0.6;
    const sp = opts.speed || (kind === 'bullet' ? 300 : kind === 'cannon' ? 220 : 200);
    const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1;
    return B.addProj({ x: sx, y: sy, vx: dx / d * sp, vy: dy / d * sp, kind, tier, src: e, half: !!e.half, r: kind === 'cannon' || kind === 'bubble' ? 7 : kind === 'football' ? 6 : 4, life: 5, slow: kind === 'goo' || kind === 'hotfix' });
  };
  function updateProjs(dt) {
    const hh = B.hero(), hb = B.heroBox(hh), c = B.car;
    for (let i = B.projs.length - 1; i >= 0; i--) {
      const p = B.projs[i]; p.t += dt;
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      let dead = p.t > p.life || p.x < -60 || p.x > B.W + 60 || p.y > B.gy + 4;
      if (p.friendly) {
        if (p.update) p.update(p, dt);
        for (const e of B.enemies) {
          if (dead) break;
          if (e.dead || e.hidden || (p.hitSet && p.hitSet.has(e))) continue;
          if (p.x > e.x - e.w / 2 - p.r && p.x < e.x + e.w / 2 + p.r && p.y > e.y - e.h - p.r && p.y < e.y + p.r) {
            if (p.onHit) p.onHit(p, e); else B.hitEnemy(e, p.tier, p.srcInfo);
            if (p.pierce) { p.hitSet = p.hitSet || new Set(); p.hitSet.add(e); } else dead = true;
          }
        }
        if (p.y > B.gy && p.onGround) { p.onGround(p); dead = true; }
      } else {
        // hits the active hero standing in the way?
        if (!hh.ko && B.swapT <= 0 && p.x > hb.x1 - p.r && p.x < hb.x2 + p.r && p.y > hb.y1 - p.r && p.y < hb.y2 + p.r) {
          heroTakesProj(hh, p); dead = true;
        } else if (p.kind !== 'zap' && p.x > c.x - c.w / 2 && p.x < c.x + c.w / 2 && p.y > B.gy - c.h - 4) {
          if (p.kind === 'bomb') FX.boom(p.x, B.gy - 10, 34);
          else if (p.kind === 'cannon' || p.kind === 'bubble') FX.boom(p.x, p.y, 18);
          B.dmgCar(p.tier, { half: p.half, slow: p.slow });
          if (p.onCar) p.onCar(p);
          dead = true;
        } else if (p.y >= B.gy && p.kind === 'bomb') { FX.boom(p.x, B.gy - 8, 26); dead = true; }
      }
      if (dead) B.projs.splice(i, 1);
    }
  }
  function heroTakesProj(h, p) {
    const w = B.heroWeight(h);
    const k = p.kind;
    if (p.src && !((h.def.catchesBullets || h.guardian) && !h.animal)) (p.src.hurtIds = p.src.hurtIds || {})[h.id] = true;
    if (k === 'bullet' || k === 'football') { // footballs count as bullets
      if ((h.def.catchesBullets || h.guardian) && !h.animal) { void 0; h.anim = 'catch'; h.animT = 0; return; }
      if (w >= 4) { FX.spark(p.x, p.y, 'superlight'); return; }
      h.bullets++;
      const need = w <= 2 ? D.knockout.bulletsTier2 : D.knockout.bulletsTier3;
      FX.spark(p.x, p.y, 'light');
      if (h.bullets >= need) B.ko(h, 'shot');
    } else if (k === 'cannon' || k === 'bomb' || k === 'bubble') {
      if (((h.id === 'chompy' && h.d.powered) || h.d.gGrow > 0) && k !== 'bubble') { FX.ring(p.x, p.y, 18, '#ff0'); FX.blip(260, 0.12); return; } /* powered Pac-Man swallows cannonballs and bombs */
      FX.boom(p.x, p.y, 20); B.ko(h, k);
    } else if (k === 'goo') {
      h.pin = 3; h.pinT = 0; void 0;
    } else if (k === 'zap') { // Wizard's cat zap
      if (p.onHero) p.onHero(p, h);
    } else { FX.spark(p.x, p.y, 'light'); } // blasts, hotfix, bolts are simply blocked
  }
  // ---------------- queries ----------------
  B.nearest = function (x, y, range, opts) {
    opts = opts || {}; let best = null, bd = 1e9;
    for (const e of B.enemies) {
      if (e.dead || e.hidden || !B.onScreen(e)) continue;
      if (opts.face && Math.sign(e.x - x) !== opts.face && Math.abs(e.x - x) > 10) continue;
      if (opts.ground && e.air && e.y < B.gy - 120) continue;
      if (opts.filter && !opts.filter(e)) continue;
      const d = Math.hypot(e.x - x, (e.y - e.h / 2) - y);
      if (d < range && d < bd) { bd = d; best = e; }
    }
    return best;
  };
  B.inRange = function (x, y, range, opts) {
    opts = opts || {};
    return B.enemies.filter(e => !e.dead && !e.hidden && B.onScreen(e) && (!opts.face || Math.sign(e.x - x) === opts.face || Math.abs(e.x - x) < 12)
      && Math.abs(e.x - x) < range + e.w / 2 && (opts.dy == null || Math.abs((e.y - e.h / 2) - y) < opts.dy + e.h / 2));
  };
  // ---------------- drawing ----------------
  B.draw = function (ctx) {
    const W = B.W, gy = B.gy, wd = B.wd;
    ctx.save();
    if (B.shake > 0.3) ctx.translate(Math.round((Math.random() - 0.5) * B.shake * 2), Math.round((Math.random() - 0.5) * B.shake * 2));
    // background
    if (!drawBg(ctx)) {
      if (!B.bgGrad) { B.bgGrad = ctx.createLinearGradient(0, 0, 0, gy); B.bgGrad.addColorStop(0, wd.sky); B.bgGrad.addColorStop(1, '#000'); }
      ctx.fillStyle = B.bgGrad; ctx.fillRect(0, 0, W, gy);
      ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.font = 'bold 28px monospace'; ctx.textAlign = 'center'; ctx.fillText(wd.name.toUpperCase(), W / 2, 120);
      if (wd.type === 'arcade' || B.world === 'starfield') { ctx.fillStyle = '#fff'; for (let i = 0; i < 50; i++) ctx.fillRect((i * 97 + Math.floor(B.t * (i % 3 + 1) * 8)) % W, (i * 53) % gy, 1, 1); }
      ctx.fillStyle = wd.ground; ctx.fillRect(0, gy, W, G.H - gy);
    }
    // platforms
    ctx.fillStyle = '#8a6a4a';
    // worlds.<id>.platformAlpha: draw the jumpable bars faint when the background already paints its own (only with that background delivered)
    ctx.save(); if (wd.platformAlpha != null && Assets.has('bg_' + B.world)) ctx.globalAlpha = wd.platformAlpha;
    for (const p of B.platforms) { ctx.fillStyle = wd.type === 'arcade' ? '#d03060' : '#667'; ctx.fillRect(p.x1, p.y, p.x2 - p.x1, 6); }
    ctx.restore();
    drawCar(ctx);
    if (Bosses.drawBack) Bosses.drawBack(ctx);
    // enemies
    for (const e of B.enemies) drawEnemy(ctx, e);
    for (const g of (B.gunners || [])) { const lt = g.land > 0; ctx.save(); if (lt) ctx.globalAlpha = Math.max(0, 1 - g.land / 0.8); Assets.draw(ctx, 'enemy_heli_pilot_fall', g.x, g.y, 64, g.t, { flip: g.face < 0, fps: 10, frame: lt ? 3 : null }); ctx.restore(); }
    // agents
    Heroes.drawAgents(ctx, B);
    // echoes
    for (const e of B.echoes) drawHero(ctx, e, 0.45);
    // hero
    if (B.swapT <= 0 || B.swapT > 0) drawHero(ctx, B.hero(), 1);
    // projectiles
    for (const p of B.projs) drawProj(ctx, p);
    if (Heroes.drawOverlay) Heroes.drawOverlay(ctx, B);
    FX.draw(ctx);
    drawCarNums(ctx);
    FX.drawBubbles(ctx, W);
    ctx.restore();
    drawHUD(ctx);
    for (const bn of [B.titleBanner, B.titleBanner2]) if (bn && B.t < bn.until && B.t >= bn.until - bn.dur) { // place-and-year title that pops up at the bottom as the round starts
      const k = bn.until - B.t, a = Math.min(1, (bn.dur - k) * 4, k), pop = Math.min(1, (bn.dur - k) * 5), parts = bn.text.split(', '), year = parts.pop();
      const nm = parts.join(', ').toUpperCase(), oy = (1 - pop) * 30;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, G.H - 62 + oy, W, 40);
      ctx.font = 'bold 20px monospace'; const w1 = ctx.measureText(nm).width; ctx.font = 'bold 16px monospace'; const w2 = ctx.measureText(year).width, x0 = W / 2 - (w1 + 18 + w2) / 2;
      ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = 'bold 20px monospace'; ctx.fillText(nm, x0, G.H - 36 + oy);
      ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 16px monospace'; ctx.fillText(year, x0 + w1 + 18, G.H - 36 + oy); ctx.restore();
    }
    if (B.t < 2.5 && !B.result) { ctx.save(); ctx.globalAlpha = Math.min(1, 2.5 - B.t); ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center'; ctx.fillText(B.bossWorld ? 'BEAT THE BOSS TO LEAVE' : 'PROTECT THE DELOREAN', W / 2, 120); ctx.restore(); }
    if (B.bossDown && !B.result) { ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center'; ctx.fillText('BOSS DEFEATED!', W / 2, 120); }
    if (B.result === 'lose') { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.6, B.endT * 0.4) + ')'; ctx.fillRect(0, 0, W, G.H); }
    if (B.result === 'win') { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, B.endT * 0.6) + ')'; ctx.fillRect(0, 0, W, G.H); }
  };
  // background: either bg_<world> (one image) or bg_<world>_far/_mid/_near layers with parallax on the hero's position
  function drawBg(ctx) {
    const base = 'bg_' + B.world, h = B.hero(), off = h ? (h.x - B.W / 2) / B.W : 0;
    const fl = B.bgFloor || (B.bgFloor = [B.wd.bgFloor || D.physics.bgFloor, B.gy]); // background's floor row lines up with the ground
    const far = Assets.has(base + '_far'), mid = Assets.has(base + '_mid'), near = Assets.has(base + '_near');
    if (far || mid || near) {
      if (far) Assets.drawFull(ctx, base + '_far', B.W, G.H, null, -off * 8, 0.03, null, fl);
      else if (!Assets.drawFull(ctx, base, B.W, G.H, null, 0, 0, null, fl)) { ctx.fillStyle = B.wd.sky; ctx.fillRect(0, 0, B.W, G.H); }
      if (mid) Assets.drawFull(ctx, base + '_mid', B.W, G.H, null, -off * 20, 0.07, null, fl);
      if (near) Assets.drawFull(ctx, base + '_near', B.W, G.H, null, -off * 36, 0.12, null, fl);
      return true;
    }
    return Assets.drawFull(ctx, base, B.W, G.H, null, 0, 0, null, fl);
  }
  function drawCar(ctx) {
    const c = B.car, gy = B.gy;
    const key = B.result === 'lose' ? 'car_explode' : c.cond >= 100 || B.result === 'win' ? 'car_repaired' : c.cond < 25 ? 'car_heavy' : c.cond < 60 ? 'car_damaged' : 'car_intact';
    if (B.result === 'win') { // flame trail
      ctx.fillStyle = '#ff8a20'; for (let i = 0; i < 6; i++) ctx.fillRect(c.x - c.w / 2 - 20 - i * 18 - B.endT * 200, gy - 8 - (i % 2) * 4, 16, 6);
    }
    if (Assets.has(key)) Assets.draw(ctx, key, c.x, gy, c.h * 1.5, B.t, { tint: c.dmgFlash > 0 ? 'rgba(255,255,255,.7)' : null });
    else {
      ctx.fillStyle = c.dmgFlash > 0 ? '#fff' : '#1aa6a6';
      ctx.beginPath(); ctx.moveTo(c.x - c.w / 2, gy - 8); ctx.lineTo(c.x - c.w / 2 + 6, gy - c.h * 0.55); ctx.lineTo(c.x - 8, gy - c.h); ctx.lineTo(c.x + c.w / 2 - 20, gy - c.h); ctx.lineTo(c.x + c.w / 2, gy - c.h * 0.5); ctx.lineTo(c.x + c.w / 2, gy - 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ccd'; ctx.fillRect(c.x - 6, gy - c.h - 4, 30, 4);
      ctx.fillStyle = (Math.floor(B.t * 4) % 2 && c.cond < 30) ? '#f33' : '#6cf'; ctx.fillRect(c.x - c.w / 2 + 10, gy - c.h * 0.45, 26, 5); ctx.fillRect(c.x + 12, gy - c.h * 0.45, 26, 5);
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(c.x - c.w / 3, gy - 6, 9, 0, 7); ctx.arc(c.x + c.w / 3, gy - 6, 9, 0, 7); ctx.fill();
      if (c.cond < 40) { ctx.fillStyle = 'rgba(80,80,80,.6)'; for (let i = 0; i < 3; i++) { const k = (B.t * 0.7 + i / 3) % 1; ctx.beginPath(); ctx.arc(c.x + 20 + k * 10, gy - c.h - k * 40, 4 + k * 8, 0, 7); ctx.fill(); } }
    }
  }
  // car damage numbers: fx_digits sheet when delivered (glyphs 0-9 - % .), text otherwise
  const GLYPH = '0123456789-%.';
  function drawCarNums(ctx) {
    const art = Assets.has('fx_digits');
    for (const n of B.carNums) {
      const k = n.t / 0.9, y = n.y - k * 18;
      ctx.save(); ctx.globalAlpha = 1 - k;
      if (art) { let x = n.x - n.s.length * 4.5; for (const ch of n.s) { const f = GLYPH.indexOf(ch); if (f >= 0) Assets.draw(ctx, 'fx_digits', x + 4, y, 12, 0, { frame: f }); x += 9; } }
      else { ctx.fillStyle = '#f44'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(n.s, n.x, y); ctx.fillText(n.s, n.x, y); }
      ctx.restore();
    }
  }
  const tierCol = { superlight: '#fff', light: '#ffe060', medium: '#ff9a30', heavy: '#ff3030' };
  function drawEnemy(ctx, e) {
    const beh = Enemies[e.def.beh] || Bosses[e.def.beh];
    if (e.hidden) return;
    if (beh && beh.draw && beh.draw(ctx, e) === true) return;
    const isBoss = e.def.group === 'boss';
    let anim = e.dead ? 'defeated' : e.hitFlash > 0 ? 'hurt' : e.anim || 'move';
    if (!isBoss && anim === 'idle') anim = 'move';
    const spr = e.def.sprite || 'enemy_' + e.id;
    // spawn-in from the screen edge (design doc: every enemy needs an arrival; bosses an intro pose)
    if (!e.dead && e.hitFlash <= 0 && e.t < D.entrance.intro) {
      if (Assets.has(spr + '_intro')) anim = 'intro';
      else if (e.t < D.entrance.arrive && Assets.has(spr + '_arrive')) anim = 'arrive';
    }
    const res = Assets.resolve(spr, anim, e.def.main);
    let key = res.key;
    let col = e.def.color, label = e.def.name;
    if (e.def.family === 'spook' && B.spooksScared) { col = '#2233aa'; key = D.enemies.spook_red.sprite + '_blue'; }
    ctx.save();
    if (e.dead) ctx.globalAlpha = Math.max(0, 1 - e.deathT / 0.6);
    // drawH: on-screen sprite height when it differs from the hitbox height (bosses' 128 px sheets)
    const dh = Assets.has(key) && e.def.drawH ? e.def.drawH : e.h;
    Assets.draw(ctx, key, e.x, e.y, dh, e.t, { flip: e.face < 0, color: col, label, w: e.w, rot: res.fx === 'ko' ? (e.face < 0 ? 1 : -1) * Math.min(1.5, e.deathT * 4) : 0, tint: e.hitFlash > 0 ? 'rgba(255,255,255,.6)' : e.stun > 0 ? 'rgba(120,120,255,.35)' : null });
    ctx.restore();
    if (beh && beh.drawOver && !e.dead) beh.drawOver(ctx, e);
    if (e.windup > 0) { ctx.fillStyle = Math.floor(B.t * 10) % 2 ? '#ff0' : '#f00'; ctx.fillRect(e.x - 3, e.y - dh - 14, 6, 8); }
    if (e.stun > 0) { ctx.fillStyle = '#ff0'; ctx.font = '9px monospace'; ctx.textAlign = 'center'; ctx.fillText('* *', e.x, e.y - e.h - 4); }
    if (!e.dead && e.hp < e.maxHp && !isBoss) {
      ctx.fillStyle = '#000'; ctx.fillRect(e.x - 12, e.y - e.h - 5, 24, 3);
      ctx.fillStyle = '#f44'; ctx.fillRect(e.x - 12, e.y - e.h - 5, 24 * Math.max(0, e.hp / e.maxHp), 3);
    }
  }
  const pacCache = {};
  function pacPix(m) { // low-res pixel-art Pac-Man (48x48 grid, hard pixel edges), cached per mouth step
    const k = Math.round(m * 10); if (pacCache[k]) return pacCache[k];
    const N = 48, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d'), img = x.createImageData(N, N), R = 22, ang = k / 10;
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      const dx = px + 0.5 - N / 2, dy = py + 0.5 - N / 2;
      if (dx * dx + dy * dy > R * R) continue;
      if (dx > 0 && Math.abs(Math.atan2(dy, dx)) < ang) continue; // mouth wedge
      const o = (py * N + px) * 4, edge = dx * dx + dy * dy > (R - 1.6) * (R - 1.6);
      img.data[o] = edge ? 230 : 255; img.data[o + 1] = edge ? 170 : 216; img.data[o + 2] = 0; img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); return (pacCache[k] = c);
  }
  // powered-up Pac-Man: just the classic plain yellow chomper (no eyes, limbs or face), then he returns to normal
  function plainPac(ctx, h, alpha) {
    h.d.powerAge = (h.d.powerAge == null ? 0 : h.d.powerAge) + 1 / 60;
    const k = Math.min(1, h.d.powerAge / 0.3), D2 = 80 * (0.5 + 0.5 * k), cx = h.x, cy = h.y - D2 / 2 - 6 * k;
    const active = h.busy > 0 || Math.abs(h.vx) > 5;
    const m = active ? 0.06 + 0.5 * Math.abs(Math.sin(B.t * 13)) : 0.32;
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.imageSmoothingEnabled = false;
    ctx.translate(cx, cy); if (h.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(pacPix(m), -D2 / 2, -D2 / 2, D2, D2);
    ctx.restore();
  }
  function drawHero(ctx, h, alpha) {
    const giant = h.id === 'chompy' && h.d.powered;
    let size = giant ? 100 : h.animal ? D.animals[h.animal].size : 64;
    if (h.d.gGrow > 0) size *= D.guardian.growSize;
    if (h.guardian && !h.ko && !h.isEcho && Assets.has('fx_guardian_glow')) Assets.draw(ctx, 'fx_guardian_glow', h.x, h.y, size, B.t, { fps: 8, alpha: 0.95 });
    else if (h.guardian && !h.ko && !h.isEcho) { const ar = 40 * (h.d.gGrow > 0 ? D.guardian.growSize : 1); ctx.save(); ctx.globalAlpha = 0.28 + 0.1 * Math.sin(B.t * 6); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(h.x, h.y - size * 0.5, ar * 0.7, ar, 0, 0, 7); ctx.fill(); ctx.globalAlpha *= 0.6; ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    if (h.id === 'hauler' && (h.anim === 'truck' || h.anim === 'spin')) size = 150; // truck mode is a real truck: bigger than the DeLorean
    let key, anim = h.anim, fx = null;
    if (h.animal) {
      const ap = 'animal_' + h.animal + '_', moving = Math.abs(h.vx) > 5 ? 'walk' : 'idle';
      const want = h.ko ? 'ko' : h.busy > 0 ? 'attack' : moving; // ko = knocked out by a wrong-form match
      key = Assets.has(ap + want) ? ap + want : ap + moving;
    }
    else {
      const sp = h.def.sprite, got = a => Assets.has(sp + '_' + a);
      if (giant) anim = /^(giant_|grow$)/.test(anim) ? anim : 'giant_' + (anim === 'walk' ? 'walk' : h.busy > 0 ? 'hit' : 'idle');
      else if (anim === 'walk' && h.def.walkAnim && got(h.def.walkAnim)) anim = h.def.walkAnim; // Claude rolls around
      const glitching = h.id === 'claude' && h.fieldTime > D.heroes.claude.glitchAfter && !h.isEcho;
      if (glitching && (anim === 'idle' || anim === 'walk' || anim === h.def.walkAnim) && got('glitch')) anim = 'glitch';
      if (h.id === 'djbooboo' && anim === 'swapout' && got('crossfade')) anim = 'crossfade';
      if (h.stun > 0 && got('stun')) anim = 'stun';
      if (B.cage > 0 && !h.isEcho && !['ace', 'mike', 'djbooboo'].includes(h.id) && got('caged')) anim = 'caged';
      if (h.id === 'djbooboo' && B.djLocked() && !h.isEcho) anim = 'flash';
      if (h.id === 'vox' && B.voxLocked && !h.isEcho) anim = 'locked';
      if (h.id === 'ace' && h.cd <= 0 && anim === 'idle' && Assets.has(h.def.sprite + '_ready')) anim = 'ready';
      if (h.ko && anim !== 'mauled') anim = 'ko';
      if (h.dark && Assets.has(h.def.sprite + '_dark')) key = h.def.sprite + '_dark';
      else { const res = Assets.resolve(h.def.sprite, anim, h.def.main); key = res.key; fx = res.fx; }
    }
    let tint = null;
    if (h.pin > 0) tint = 'rgba(235,240,255,.3)';
    if (h.isEcho && !h.dark) tint = 'rgba(160,200,255,.35)';
    if (h.dark) tint = 'rgba(20,0,40,.6)';
    if (h.id === 'claude' && h.fieldTime > D.heroes.claude.glitchAfter && !h.isEcho && !/glitch$/.test(key || '')) tint = 'rgba(255,0,0,.45)';
    if (h.id === 'djbooboo' && B.djLocked() && !h.isEcho) tint = 'rgba(255,0,0,.5)';
    if (h.ko) tint = 'rgba(0,0,0,.45)';
    const swapping = !h.isEcho && B.swapT > 0;
    if (giant && !h.ko && anim !== 'shrink') { plainPac(ctx, h, swapping ? 0.4 + 0.6 * (B.swapT / D.swapOut) : alpha); }
    else Assets.draw(ctx, key, h.x, h.y, size, h.animT, { flip: h.face < 0, color: h.def.color, label: h.animal ? h.animal : (h.def.short || (h.def.short = h.def.name.split(' ').pop())), rot: fx === 'ko' ? (h.face < 0 ? 1.4 : -1.4) : 0, w: giant ? 70 : h.animal ? D.animals[h.animal].w : 30, alpha: fx === 'flash' && Math.floor(B.t * 16) % 2 ? 0.35 : swapping ? 0.4 + 0.6 * (B.swapT / D.swapOut) : alpha, tint });
    if (h.pin > 0) { // wrapped in web: strands close in over the body, then it holds and shakes
      h.pinT = (h.pinT || 0) + 1 / 60; const f = Math.min(3, Math.floor(h.pinT / 0.08));
      const wob = f === 3 ? Math.sin(B.t * 40) * 1.2 : 0, bob = size * 0.55;
      ctx.save(); ctx.globalAlpha = 0.5;
      Assets.draw(ctx, 'fx_goo_pin', h.x + wob, h.y + 4, size * 1.1, 0, { frame: f });
      if (f === 3) { ctx.strokeStyle = 'rgba(245,248,255,.85)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(h.x + i * 7 + wob, h.y - size * 0.9); ctx.lineTo(h.x + i * 11, h.y - 1); } ctx.moveTo(h.x - size * 0.4, h.y - bob * 0.7); ctx.lineTo(h.x + size * 0.4, h.y - bob * 0.7); ctx.moveTo(h.x - size * 0.4, h.y - bob * 1.2); ctx.lineTo(h.x + size * 0.4, h.y - bob * 1.2); ctx.stroke(); }
      ctx.restore();
    }
    if (h.isEcho) return;
    ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    if (h.ko) { ctx.fillStyle = '#f55'; ctx.fillText('KO - SWAP', h.x, h.y - size - 6); }
    else if (h.stun > 0) { ctx.fillStyle = '#ff0'; ctx.fillText('stunned', h.x, h.y - size - 6); }
    else if (h.pin > 0) { ctx.fillStyle = '#dfe8ff'; ctx.fillText('webbed', h.x, h.y - size - 6); }
    if (B.cage > 0) { ctx.strokeStyle = '#f33'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(h.x + i * 8, h.y - size - 4); ctx.lineTo(h.x + i * 8, h.y); ctx.stroke(); } ctx.strokeRect(h.x - 18, h.y - size - 4, 36, size + 4); }
    if (h.id === 'djbooboo' && B.djLocked()) { FX.bubble(ctx, h.x, h.y - size - 14, D.text.flash, B.W); }
    if (h.id === 'vox' && B.voxLocked) { ctx.fillStyle = '#f9f'; ctx.fillText('LOCKED (Dark Helmet)', h.x, h.y - size - 16); }
  }
  function drawProj(ctx, p) {
    if (p.kind === 'bomb') { // shadow where it will land, so it can be dodged or blocked
      const dy = B.gy - p.y, g = p.gravity || 300, tl = (-p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * dy))) / g, lx = p.x + p.vx * tl;
      const k = Math.max(0.2, 1 - dy / 220);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.25 + 0.35 * k) + ')'; ctx.beginPath(); ctx.ellipse(lx, B.gy - 2, 6 + 12 * k, 3 + 2 * k, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,40,40,.8)'; ctx.lineWidth = 1; ctx.stroke();
    }
    if (p.draw) return p.draw(ctx, p);
    const key = 'fx_' + p.kind;
    // shots point the way they travel (aimed up or down tilts them)
    const rot = !['bullet', 'arrow', 'blaster', 'bolt', 'hotfix', 'blast', 'zap', 'football'].includes(p.kind) ? 0 : p.vx < 0 ? -Math.atan2(p.vy, -p.vx) : Math.atan2(p.vy, p.vx);
    if (Assets.has(key)) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rot || 0); Assets.draw(ctx, key, 0, p.r * 2, p.r * 4, p.t, { flip: p.vx < 0 }); ctx.restore(); return; }
    const col = { bullet: '#ff0', cannon: '#c6f', bomb: '#333', goo: '#8f4', bubble: '#9ef', blast: '#f6c', hotfix: '#4cf', bolt: '#6f6', zap: '#f0f', blaster: '#6cf', arrow: '#fa0', potion: '#a3f', football: '#8a4a1a' }[p.kind] || '#fff';
    ctx.fillStyle = col;
    if (p.kind === 'blaster' || p.kind === 'arrow') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx) || 0); ctx.fillRect(-6, -1, 12, 3); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  }
  function drawHUD(ctx) {
    const W = B.W, c = B.car;
    // condition bar
    const bw = 170, bx = W / 2 - bw / 2, by = 8;
    ctx.fillStyle = '#000'; ctx.fillRect(bx - 2, by - 2, bw + 4, 14);
    B.barFrame = Assets.has('ui_bar_frame');
    const col = c.cond > 60 ? '#3c3' : c.cond > 30 ? '#fc3' : '#f33';
    ctx.fillStyle = col; ctx.fillRect(bx, by, bw * c.cond / 100, 10);
    if (c.freeze > 0) { ctx.fillStyle = 'rgba(120,180,255,.6)'; ctx.fillRect(bx, by, bw, 10); }
    // DJ lockout band 51-80
    if (B.squadIds.includes('djbooboo')) { ctx.fillStyle = 'rgba(255,0,0,.25)'; ctx.fillRect(bx + bw * 0.51, by, bw * 0.29, 10); }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    if (B.barFrame) Assets.draw(ctx, 'ui_bar_frame', W / 2, by + 13, 18, 0, { });
    ctx.fillText('DELOREAN ' + Math.floor(c.cond) + '%', W / 2, by + 8);
    if (c.slows.length) { ctx.fillStyle = '#8f8'; ctx.textAlign = 'left'; ctx.fillText('DRAG', bx + bw + 6, by + 8); }
    if (c.freeze > 0) { ctx.fillStyle = '#9cf'; ctx.textAlign = 'right'; ctx.fillText('FROZEN', bx - 6, by + 8); }
    // stars label
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 9px monospace';
    ctx.fillText('\u2605 ' + (Math.round(B.label * 2) / 2).toFixed(1), 6, 12);
    // squad portraits
    for (let i = 0; i < B.squad.length; i++) {
      const h = B.squad[i], x = 6 + i * 38, y = 30;
      ctx.fillStyle = i === B.ai ? '#ffd23f' : '#333'; ctx.fillRect(x - 1, y - 1, 34, 34);
      if (!Assets.drawFull) {}
      if (h.animal && Assets.has('animal_' + h.animal + '_idle')) { // transformed: the animal's face replaces the hero's
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, 32, 32); ctx.clip(); ctx.fillStyle = '#556'; ctx.fillRect(x, y, 32, 32);
        const asz = h.animal === 'tiger' ? 60 : 46; Assets.draw(ctx, 'animal_' + h.animal + '_idle', x + 16, y + 34, asz, 0, {}); ctx.restore();
      } else if (Assets.has(h.def.sprite + '_portrait')) Assets.draw(ctx, h.def.sprite + '_portrait', x + 16, y + 32, 32, 0, {});
      else { ctx.fillStyle = h.def.color; ctx.fillRect(x, y, 32, 32); ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText(h.def.name.split(' ').pop().slice(0, 6), x + 16, y + 19); }
      const cdMax = h.def.cooldown || 0;
      if (h.cd > 0 && cdMax) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y, 32, 32 * h.cd / cdMax); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(h.cd), x + 16, y + 28); }
      if (h.ko) { ctx.fillStyle = 'rgba(255,0,0,.5)'; ctx.fillRect(x, y, 32, 32); }
    }
    // boss bar
    if (B.boss && !B.boss.gone) Bosses.drawBar(ctx, B);
    // controls
    const L = Input.layout();
    ctx.save(); ctx.globalAlpha = 0.5;
    for (const k in L) {
      const b = L[k], down = Input.btn[k].down;
      if (Assets.has('ui_btn_' + k)) Assets.draw(ctx, 'ui_btn_' + k, b.x, b.y + b.r, b.r * 2, 0, { alpha: down ? 1 : 0.8 });
      else {
        ctx.fillStyle = down ? '#fff' : k === 'attack' ? '#c33' : k === 'jump' ? '#36c' : '#3a3';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        ctx.fillStyle = '#000'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(b.label, b.x, b.y + 4);
      }
    }
    const jx = Input.joy ? Input.joy.bx : 80, jy = Input.joy ? Input.joy.by : G.H - 70;
    const jdx = Input.joy ? Math.max(-40, Math.min(40, Input.joy.x - Input.joy.bx)) : 0, jdy = Input.joy ? Math.max(-40, Math.min(40, Input.joy.y - Input.joy.by)) : 0;
    if (Assets.has('ui_joystick_base')) {
      ctx.globalAlpha = Input.joy ? 0.7 : 0.35;
      Assets.draw(ctx, 'ui_joystick_base', jx, jy + 42, 84, 0, {});
      if (Assets.has('ui_joystick_knob')) Assets.draw(ctx, 'ui_joystick_knob', jx + jdx, jy + jdy + 20, 40, 0, {});
    } else if (Input.joy) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(jx, jy, 40, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.fillStyle = '#aaa'; ctx.beginPath(); ctx.arc(jx + jdx, jy + jdy, 18, 0, 7); ctx.fill();
    } else { ctx.globalAlpha = 0.25; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(80, G.H - 70, 40, 0, 7); ctx.stroke(); }
    ctx.restore();
    // pause button
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(W - 30, 4, 26, 18); ctx.fillStyle = '#fff'; ctx.fillRect(W - 22, 8, 3, 10); ctx.fillRect(W - 15, 8, 3, 10);
  }
  return B;
})();
