// Bosses and special mini bosses. Each must be beaten to leave its world.
window.Bosses = (function () {
  const D = window.DATA;
  const B = () => window.Battle;
  const R = Math.random;
  const X = {};
  const PARK = () => D.bossPark || 110; // keep bosses clear of the joystick and buttons
  function approach(e, tx, dt, sp) {
    sp *= (window.Battle.walkMult || 1); const dx = tx - e.x; if (Math.abs(dx) < 2) { e.anim = 'idle'; return true; }
    e.face = dx > 0 ? 1 : -1; e.anim = 'move'; e.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); return Math.abs(tx - e.x) < 2;
  }
  function between(e, h) { const b = B(); return (h.x - e.x) * (b.car.x - h.x) > 0 && Math.abs(h.y - b.gy) < 90; }
  function heroNear(e, r) { const b = B(), h = b.hero(); return !h.ko && b.swapT <= 0 && Math.abs(h.x - e.x) < r && Math.abs(h.y - e.y) < 80 ? h : null; }

  X.spawnBoss = function (b, id) {
    const side = id === 'bosssean' || id === 'hexking' || id === 'brothersean' ? 1 : (R() < 0.5 ? -1 : 1);
    const e = b.spawnEnemy(id, side, 0);
    b.boss = e;
    FX.text(e.x < b.W / 2 ? 120 : b.W - 120, b.gy - 110, e.def.name.toUpperCase(), '#f6f'); // name label on entry (no entrance lines, per the doc)
  };
  X.drawBar = function (ctx, b) {
    const e = b.boss, W = b.W, bw = 220, x = W / 2 - bw / 2, y = G.H - 18;
    ctx.fillStyle = '#000'; ctx.fillRect(x - 2, y - 2, bw + 4, 12);
    if (e.id === 'worldeater') {
      const n = D.worldeater.chunks, left = e.st.chunks;
      for (let i = 0; i < n; i++) { ctx.fillStyle = i < left ? '#a050ff' : '#222'; ctx.fillRect(x + i * bw / n + 1, y, bw / n - 2, 8); }
    } else { ctx.fillStyle = '#c2f'; ctx.fillRect(x, y, bw * Math.max(0, e.hp / e.maxHp), 8); }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText(e.def.name.toUpperCase(), W / 2, y - 4);
  };

  // ---- Sho’nuff (Harlem): punches the car; wind-up stun punch on Bruce Leroy up close ----
  X.shogun = {
    update(e, dt) {
      const b = B(), h = b.hero();
      if (e.st.kb) { const kb = e.st.kb; kb.k += dt / 0.35; const k = Math.min(1, kb.k); kb.h.x = kb.from + (kb.to - kb.from) * (1 - (1 - k) * (1 - k)); kb.h.y = b.gy - Math.sin(k * Math.PI) * 38; if (k >= 1) { kb.h.y = b.gy; e.st.kb = null; } } // a kicked hero flies back
      if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && !e.st.cancelled) { const t = heroNear(e, e.st.kick ? 90 : 70); if (e.st.kick) { e.st.kick = false; if (Math.random() < D.quoteChance.shogunKick) b.say(e, D.quotes.shogunKick); if (t) { e.st.kb = { h: t, from: t.x, to: Math.max(20, Math.min(b.W - 20, t.x + (t.x > e.x ? 1 : -1) * D.shogunKick.dist)), k: 0 }; (e.hurtIds = e.hurtIds || {})[t.id] = true; t.stun = Math.max(t.stun, D.shogunKick.stun); void 0; if (t.weight <= 2 && !t.ko) b.ko(t, 'kicked'); FX.spark(t.x, t.y - 30, 'heavy'); b.jolt(); } else void 0; } else if (t && t.id === 'glowfist') { t.stun = 3; void 0; e.st.masterAt = b.t; b.say(e, D.quotes.shogunStunsBruce); } else if (e.st.carPunch) b.dmgCar(e.def.tier); } e.st.cancelled = false; return; }
      const near = heroNear(e, 60);
      if (near && near.id === 'glowfist' && (e.st.cd || 0) <= 0) { e.windup = 1; e.st.carPunch = false; e.st.cd = 3; e.anim = 'punch_windup'; return; }
      e.st.cd = (e.st.cd || 0) - dt; e.st.kcd = (e.st.kcd || 0) - dt;
      if (near && near.id !== 'glowfist' && e.st.kcd <= 0 && !near.d.drive) { e.windup = D.shogunKick.windup; e.st.kick = true; e.st.carPunch = false; e.st.kcd = D.shogunKick.cooldown; e.anim = 'punch_windup'; e.face = near.x >= e.x ? 1 : -1; return; } // his signature kick: sends whoever is in front of him flying back
      if (e.blocked > 0) return;
      if (approach(e, b.carEdge(e), dt, e.def.speed)) { e.at -= dt; if (e.at <= 0) { e.at = 2.2; e.windup = 0.5; e.st.carPunch = true; e.anim = 'punch_windup'; } }
    }
  };
  // ---- Brother Sean (South Jersey): stays back sending huskies; wind-up grab and slam (1 s stun) if reached ----
  X.brothersean = {
    update(e, dt) {
      const b = B();
      if (!e.st.entered) { e.st.entered = true; b.say(e, D.seanLines.entrance, 3); } // Brother Sean's entrance line
      // Air Force jet strike: every 20 s, once the hero is on his side of the car (right of it)
      e.st.air = (e.st.air == null ? D.brotherSeanAir.first : e.st.air) - dt;
      if (e.st.air <= 0 && !e.windup) {
        const h = b.hero();
        if (!h.ko && b.swapT <= 0 && h.x > b.car.x) {
          e.st.air = D.brotherSeanAir.every; e.anim = 'command'; b.say(e, D.seanLines.flyby, 3); b.enemyFlybys.push({ t: 0, dir: e.x > b.W / 2 ? -1 : 1, src: e, done: false });
          void 0; FX.blip(300, 0.4, 0.04);
        }
      }
      if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && !e.st.cancelled) { const t = heroNear(e, 55); if (t) { (e.hurtIds = e.hurtIds || {})[t.id] = true; t.stun = 1; if (e.st.checked) { e.st.checked = false; e.st.lineT = b.t; b.say(e, D.seanLines.checkReply, 3); } else if (b.t - (e.st.lineT || -99) > 4) { e.st.lineT = b.t; const L = D.seanLines.stun; b.say(e, L[Math.floor(Math.random() * L.length)], 2.6); } } else void 0; } e.st.cancelled = false; return; }
      approach(e, b.W - PARK(), dt, e.def.speed); e.face = -1;
      e.st.sp = (e.st.sp || 1.5) - dt;
      if (e.st.sp <= 0) { e.st.sp = e.def.spawnEvery; e.anim = 'command'; b.spawnEnemy('husky', 1, 0, { x: e.x - 20 }); b.say(e, D.seanLines.husky, 2); }
      if (heroNear(e, 50)) { e.windup = 0.9; e.anim = 'grab_windup'; }
    }
  };
  // ---- Giant Boss Pigeon (Jack London Square): lands on the car, fails to lift it, drops it (heavy), flaps off; folder slap ----
  // manila folder drawn over the pigeon's wing during the slap
  function drawFolder(ctx, x, y, rot, face) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot * face); ctx.scale(face, 1);
    ctx.fillStyle = '#d9b24c'; ctx.fillRect(0, -34, 30, 42); ctx.fillStyle = '#e8c870'; ctx.fillRect(0, -34, 12, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(5, -26, 20, 3); ctx.fillRect(5, -19, 20, 3); ctx.fillRect(5, -12, 20, 3);
    ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 1; ctx.strokeRect(0.5, -33.5, 29, 41);
    ctx.restore();
  }
  // the folder slap: any time a hero comes near, except while he is flying to or working on the car
  function slap(e, dt) {
    const b = B(), s = e.st;
    const hh = b.hero(), h = !hh.ko && b.swapT <= 0 && Math.abs(hh.x - e.x) < 75 && Math.abs(hh.y - e.y) < 200 ? hh : null;
    if (h && !e.windup && !s.swing && (s.slapCd || 0) <= 0) { e.windup = 1.6; e.face = h.x > e.x ? 1 : -1; s.target = h; }
    s.slapCd = (s.slapCd || 0) - dt;
    if (s.swing > 0) { // the folder swing: visible for a moment before and while the hero flies
      s.swing -= dt; e.anim = 'slap'; e.y += (b.gy - e.y) * Math.min(1, dt * 6); return true;
    }
    if (e.windup > 0) {
      e.windup -= dt; e.anim = 'slap_windup'; e.y += (b.gy - e.y) * Math.min(1, dt * 6);
      if (e.windup <= 0) {
        if (!s.cancelled) {
          s.swing = 0.45; e.anim = 'slap'; const t = (Math.abs(b.hero().x - e.x) < 95 && !b.hero().ko ? b.hero() : null) || s.target;
          if (t && Math.abs(t.x - e.x) < 130) { s.kb = { h: t, from: t.x, to: Math.max(20, Math.min(b.W - 20, t.x + (t.x > e.x ? 1 : -1) * 260)), k: 0 }; b.say(e, D.quotes.pigeonSlap, 2.6); FX.spark(t.x, t.y - 30, 'heavy'); b.jolt(); }
          s.slapCd = (e.def.slapCd || 0);
        }
        s.cancelled = false;
      }
      return true;
    }
    return false;
  }
  X.bosspigeon = {
    drawOver(ctx, e) {
      const s = e.st, f = e.face || 1, bx = e.x + f * 34, by = e.y - 62;
      if (e.windup > 0 && e.anim === 'slap_windup') { const k = 1 - e.windup / 1.6; drawFolder(ctx, bx, by - k * 10, -0.4 - k * 0.9, f); }
      else if (s.swing > 0) { const k = 1 - s.swing / 0.45; drawFolder(ctx, bx + f * k * 40, by + k * 14, -1.3 + k * 2.6, f); }
    },
    init(e) { e.noBlock = true; e.st.ph = 'edge'; e.st.t = e.def.restTime || 2; e.air = true; },
    update(e, dt) {
      const b = B(), s = e.st, top = b.gy - b.car.h;
      if (s.kb) { s.kb.k += dt / 0.35; const k = Math.min(1, s.kb.k); s.kb.h.x = s.kb.from + (s.kb.to - s.kb.from) * (1 - (1 - k) * (1 - k)); s.kb.h.y = b.gy - Math.sin(k * Math.PI) * 38; if (k >= 1) { s.kb.h.y = b.gy; s.kb = null; } }
      if (s.ph === 'edge') {
        e.y += (b.gy - e.y) * Math.min(1, dt * 3);
        const edgeX = e.x < b.car.x ? PARK() : b.W - PARK(); approach(e, edgeX, dt, e.def.speed);
        s.t -= dt;
        if (slap(e, dt)) return;
        if (s.t <= 0) { s.ph = 'fly'; }
      } else if (s.ph === 'fly') {
        e.y += ((b.gy - 150) - e.y) * Math.min(1, dt * 3);
        const there = approach(e, b.car.x, dt, e.def.speed); e.anim = 'fly';
        if (there) { s.ph = 'land'; }
      } else if (s.ph === 'land') {
        e.y += (top - e.y) * Math.min(1, dt * 4); e.anim = 'land';
        if (Math.abs(e.y - top) < 3) { s.ph = 'lift'; s.t = 2.2; e.windup = 2.2; s.cancelled = false; }
      } else if (s.ph === 'lift') {
        // trying to lift the car is his wind-up: a heavy hit cancels it (doc: heavy hits cancel any charging attack)
        if (s.cancelled) { s.cancelled = false; e.windup = 0; s.ph = 'off'; e.anim = 'flap_off'; s.dest = R() < 0.5 ? PARK() : b.W - PARK(); return; }
        s.t -= dt; e.windup = Math.max(0.01, s.t); e.anim = 'lift'; e.y = top - (s.t < 1.2 ? 10 * Math.abs(Math.sin(s.t * 10)) : 0);
        if (s.t <= 0) { e.windup = 0; b.dmgCar(e.def.tier); FX.boom(b.car.x, b.gy - 10, 40); s.ph = 'off'; e.anim = 'drop'; s.dropT = 0.5; s.dest = R() < 0.5 ? PARK() : b.W - PARK(); }
      } else if (s.ph === 'off') {
        e.y += ((b.gy - 120) - e.y) * Math.min(1, dt * 3);
        const there = approach(e, s.dest, dt, e.def.speed);
        s.dropT = (s.dropT || 0) - dt; e.anim = s.dropT > 0 ? 'drop' : 'flap_off'; // approach() would show the walk sheet
        if (!(s.dropT > 0) && slap(e, dt)) return;
        if (there) { s.ph = 'edge'; s.t = e.def.restTime || 3.5; }
      }
    }
  };
  // ---- Boss Sean (Amazon offices): no damage himself; You're fired, dark hero, waste time, replace one with three, summons ----
  function hold(e, a) { e.st.hold = 0.8; e.st.ha = a; e.anim = a; }
  X.bosssean = {
    init(e) { e.st.cd = { fired: 3, dark: 8, waste: 6, replace: 4, mini: 10, drone: 6, turn: 5 }; e.st.tick = D.bossSean.tick; e.st.heroT = 0; e.st.lastHero = null; },
    // Amazon delivery drones carry the hero to the far side of the screen
    drawOver(ctx, e) {
      const c = e.st.carry; if (!c) return;
      const h = c.h, k = c.k, drone = (x, y) => {
        if (Assets.has('fx_drone')) { Assets.draw(ctx, 'fx_drone', x, y + 34, 72, e.t, { frame: Math.floor(e.t * 14) % 4 }); return; }
        ctx.save(); ctx.translate(x, y); ctx.scale(1.8, 1.8); x = 0; y = 0;
        ctx.fillStyle = '#2a2f36'; ctx.fillRect(x - 10, y - 3, 20, 6); ctx.fillStyle = '#9ab'; ctx.fillRect(x - 16, y - 6, 12, 2); ctx.fillRect(x + 4, y - 6, 12, 2);
        ctx.fillStyle = '#c8975a'; ctx.fillRect(x - 6, y + 3, 12, 9); ctx.fillStyle = '#e6c48c'; ctx.fillRect(x - 1, y + 3, 2, 9); ctx.restore();
      };
      const hy = h.y - 64 - (k > 0 && k < 1 ? 0 : 0);
      drone(h.x - 22, hy - 6 + Math.sin(e.t * 30) * 1.5); drone(h.x + 22, hy - 6 + Math.cos(e.t * 30) * 1.5);
    },
    update(e, dt) {
      const b = B(), S = D.bossSean, st = e.st;
      // Boss Sean is uninterruptible (no stun, flee or cancel). He stays back at his spot and keeps using his abilities.
      approach(e, b.W - PARK(), dt, e.def.speed); e.face = -1;
      if (st.hold > 0) { st.hold -= dt; e.anim = st.ha; }
      for (const k in st.cd) st.cd[k] = Math.max(0, st.cd[k] - dt);
      const hero = b.hero();
      // how long the player has stayed on one hero
      if (hero.id !== st.lastHero) { st.lastHero = hero.id; st.heroT = 0; } else if (b.swapT <= 0 && !hero.ko) st.heroT += dt;

      // ---- Amazon drones: carry the hero to the far side (own timer; used whenever the hero is on his side) ----
      if (st.carry) {
        const c = st.carry; c.k += dt / S.carryTime; const k = Math.min(1, c.k);
        c.h.x = c.from + (c.to - c.from) * k; c.h.y = b.gy - Math.sin(k * Math.PI) * 70; c.h.stun = Math.max(c.h.stun, 0.25);
        if (k >= 1) { c.h.y = b.gy; st.carry = null; FX.puff(c.h.x, c.h.y - 10); }
      } else if (st.cd.drone <= 0 && hero.x > b.car.x && !hero.ko && b.swapT <= 0) {
        st.cd.drone = S.droneEvery; hold(e, 'command'); FX.blip(420, 0.3, 0.04);
        st.carry = { h: hero, from: hero.x, to: Math.max(30, b.car.x - b.car.w / 2 - 60), k: 0 };
      }

      // ---- turn Michael Scott Winslow's agents against him (own timer): the agent nearest Sean and every agent near it ----
      if (st.cd.turn <= 0) {
        const live = b.agents.filter(a => !(a.turnT > 0));
        if (live.length) {
          live.sort((p, q) => Math.abs(p.x - e.x) - Math.abs(q.x - e.x));
          const lead = live[0]; let n = 0;
          for (const a of live) if (Math.hypot(a.x - lead.x, a.y - lead.y) <= S.turnRadius) { X.spawnRogue(b, a); n++; }
          st.cd.turn = S.turnEvery; if (!st.hold) hold(e, 'command'); FX.blip(260, 0.15, 0.04);
        }
      }

      // ---- the main moves: every tick he weighs the moves that are off cooldown (plus "wait") and picks by weight ----
      st.tick -= dt;
      if (st.tick > 0 || st.hold > 0) return;
      st.tick = S.tick;
      const cand = [], add = (id, w) => { if (st.cd[id] <= 0 && w > 0) cand.push({ id, w }); };
      const reps = b.alive().filter(o => o.def.group !== 'boss' && !o.isDark && !o.weaker && typeof o.def.hp === 'number');
      const villains = b.alive().filter(o => o.def.group !== 'boss' && !o.isDark).length;
      add('dark', S.darkBase);
      add('fired', S.firedBase + S.firedGrow * Math.min(1, st.heroT / S.firedFull));
      if (!(b.car.freeze > 0)) add('waste', S.wasteBase + S.wasteGrow * (1 - Math.max(0, Math.min(100, b.car.cond)) / 100));
      if (reps.length) add('replace', S.replaceBase + S.replaceGrow * Math.min(1, reps.reduce((a, o) => a + o.weight, 0) / S.replacePowerFull));
      add('mini', S.miniBase + S.miniGrow * (1 - Math.min(1, villains / S.miniFull)));
      const total = cand.reduce((a, c) => a + c.w, 0) + S.waitWeight; let r = R() * total, pick = null;
      for (const c of cand) { r -= c.w; if (r <= 0) { pick = c.id; break; } }
      if (!pick) return;
      st.cd[pick] = S[pick + 'Every'];
      if (pick === 'fired') { FX.say(e, D.text.fired, 1.6); hold(e, 'fired'); b.startSwap(true); }
      else if (pick === 'dark') { hold(e, 'summon_dark'); X.spawnDark(b, e); }
      else if (pick === 'waste') { hold(e, 'waste_time'); b.car.freeze = S.wasteFreeze; }
      else if (pick === 'replace') {
        const o = reps[Math.floor(R() * reps.length)]; hold(e, 'replace');
        FX.puff(o.x, o.y);
        const hp = D.hpTiers[Math.max(1, o.def.hp - 1)];
        o.gone = true; b.enemies.splice(b.enemies.indexOf(o), 1);
        for (let i = 0; i < 3; i++) b.spawnEnemy(o.id, o.x < b.car.x ? -1 : 1, 0, { x: o.x + (i - 1) * 18, hp, extra: { weaker: true } });
      } else if (pick === 'mini') {
        hold(e, 'summon');
        if (b.alive().filter(o => o.def.group === 'mini').length >= S.miniMaxAlive) return;
        const ids = Object.keys(D.enemies).filter(k => D.enemies[k].group === 'mini');
        b.spawnEnemy(ids[Math.floor(R() * ids.length)], R() < 0.5 ? -1 : 1, 0);
      }
    }
  };
  // ---- dark hero: heads for the car, lands one combo (half damage), then turns and fights for you ~3 s ----
  const darkCombo = { hauler: ['light', 'light', 'light', 'medium'], ace: ['heavy'], commando: ['superlight', 'superlight', 'superlight', 'heavy'], glowfist: ['medium', 'medium', 'medium', 'medium', 'heavy'],
    chompy: ['light', 'light', 'medium'], voltrunner: ['light', 'light', 'medium'], vox: ['superlight', 'superlight', 'superlight', 'superlight', 'superlight', 'superlight', 'medium'], mike: ['light'], claude: ['medium', 'superlight', 'superlight', 'heavy'] };
  X.spawnDark = function (b, boss) {
    const pool = D.heroOrder.filter(id => id !== 'dad' && id !== 'djbooboo');
    const hid = pool[Math.floor(R() * pool.length)], hd = D.heroes[hid];
    const def = { name: 'Dark ' + hd.name, kinds: [], hpRaw: D.hpTiers[hd.weight], weight: hd.weight, group: 'spawned', beh: 'darkhero', speed: hd.speed * 0.6, w: 30, h: 64, color: '#203' };
    const side = R() < 0.5 ? -1 : 1;
    const e = { id: 'dark_' + hid, hero: hid, def, side, x: side < 0 ? -30 : b.W + 30, y: b.gy, w: 30, h: 64, hp: def.hpRaw, maxHp: def.hpRaw, weight: hd.weight, kinds: [], face: -side, t: 0, at: 0, stun: 0, flee: 0, windup: 0, dead: false, st: {}, hitFlash: 0, isDark: true, half: true };
    b.enemies.push(e); void 0;
  };
  X.darkhero = {
    update(e, dt) {
      const b = B();
      if (e.st.combo) {
        e.st.ct -= dt;
        if (e.st.ct <= 0) {
          const tier = e.st.combo.shift(); b.dmgCar(tier, { half: true }); FX.spark(b.carEdge(e), b.gy - 20, tier); e.st.ct = 0.3;
          if (!e.st.combo.length) X.turn(b, e);
        }
        return;
      }
      if (approach(e, b.carEdge(e), dt, e.def.speed)) { e.st.combo = (darkCombo[e.hero] || ['medium']).slice(); e.st.ct = 0.3; e.anim = 'attack'; }
    },
    onHit(e, tier, src) {
      const amt = D.dmg[tier] * (src.mult != null ? src.mult : (src.h ? src.h.dmgMult : 1));
      e.hp -= amt; e.hitFlash = 0.12; FX.spark(e.x, e.y - 30, tier);
      if (e.hp <= 0 && !e.dead) { void 0; X.turn(B(), e); }
      return false;
    },
    draw(ctx, e) {
      const sp = D.heroes[e.hero].sprite, hasDark = Assets.has(sp + '_dark');
      const key = hasDark ? sp + '_dark' : Assets.resolve(sp, e.st.combo ? D.heroes[e.hero].main : 'walk', D.heroes[e.hero].main).key;
      Assets.draw(ctx, key, e.x, e.y, 64, e.t, { flip: e.face < 0, color: '#203', label: 'DARK', w: 30, tint: hasDark ? null : 'rgba(30,0,50,.6)' });
      return true;
    }
  };
  // a turned AI agent is a real (weak, flying) enemy: it heads for the DeLorean and zaps it until it runs out of time, and your attacks can take it down
  X.spawnRogue = function (b, a) {
    const S = D.bossSean, dd = D.heroes.dad, i = b.agents.indexOf(a); if (i >= 0) b.agents.splice(i, 1);
    FX.puff(a.x, a.y);
    const def = { name: 'Turned Agent', kinds: ['robot'], hpRaw: S.agentHp, weight: 1, group: 'spawned', beh: 'rogueagent', speed: dd.agentSpeed || 90, w: 26, h: 32, color: '#c33' };
    const e = { id: 'rogue_agent', def, side: a.x < b.car.x ? -1 : 1, x: a.x, y: Math.min(b.gy - 24, a.y + 16), w: 26, h: 32, hp: def.hpRaw, maxHp: def.hpRaw, weight: 1, kinds: ['robot'], face: a.x < b.car.x ? 1 : -1, t: 0, at: 0, stun: 0, flee: 0, windup: 0, dead: false, deathT: 0, st: { zap: 0.4, life: S.turnTime + 6 }, hitFlash: 0, air: true, half: true };
    b.enemies.push(e); return e;
  };
  X.rogueagent = {
    update(e, dt) {
      const b = B(), d = D.heroes.dad;
      if (e.stun > 0) { e.stun -= dt; return; }
      e.st.life -= dt; e.st.zap -= dt;
      if (e.st.life <= 0) { FX.puff(e.x, e.y - 16); e.dead = true; e.deathT = 0.59; return; }
      const car = b.car, tx = e.x < car.x ? car.x - car.w / 2 : car.x + car.w / 2, ty = b.gy - 30;
      const dx = tx - e.x, dy = ty - e.y, dist = Math.hypot(dx, dy), step = Math.min(dist, e.def.speed * dt);
      e.face = dx >= 0 ? 1 : -1;
      if (dist > 0.5) { e.x += dx / dist * step; e.y += dy / dist * step; }
      if (e.st.zap <= 0 && dist < 34) { e.st.zap = d.agentEvery; FX.puff(tx, ty); FX.blip(200, 0.04); b.dmgCar('light', { half: true }); }
    },
    draw(ctx, e) {
      ctx.save(); if (e.dead) ctx.globalAlpha = Math.max(0, 1 - e.deathT / 0.6);
      if (Assets.has('agent')) Assets.draw(ctx, 'agent', e.x, e.y, 32, e.t, { flip: e.face < 0, tint: e.hitFlash > 0 ? 'rgba(255,255,255,.6)' : 'rgba(255,40,40,.55)' });
      else { ctx.fillStyle = '#c33'; ctx.fillRect(e.x - 13, e.y - 32, 26, 32); }
      ctx.restore(); return true;
    }
  };
  X.turn = function (b, e) {
    if (e.dead) return;
    e.dead = true; e.deathT = 0.59; // vanish as an enemy...
    const bs = b.boss;
    const h = b.makeHero(e.hero); // ...and fight for you like a crossfade echo, at half damage
    Object.assign(h, { x: e.x, y: b.gy, face: bs ? Math.sign(bs.x - e.x) || 1 : 1, isEcho: true, dark: true, dmgMult: 0.5, cd: 0, echoT: 3, d: {} });
    b.echoes.push(h);
  };
  // ---- Unicron: hidden arena boss; a piece (health tier 3) every 15 s; destroying one takes a tenth ----
  X.worldeater = {
    init(e) { e.hidden = true; e.st.chunks = D.worldeater.chunks; e.st.pt = 3; e.st.hz = 12; },
    update(e, dt) {
      const b = B();
      e.st.pt -= dt;
      if (e.st.pt <= 0) { e.st.pt = D.worldeater.pieceEvery; b.spawnEnemy('eaterpiece', R() < 0.5 ? -1 : 1, 0); void 0; }
      e.st.hz -= dt;
      if (e.st.hz <= 0) { // map hazard: falling gear (any hero under it blocks it)
        e.st.hz = 14 + R() * 8;
        b.addProj({ x: b.car.x + (R() - 0.5) * b.car.w, y: -10, vx: 0, vy: 160, kind: 'blast', tier: 'light', r: 8, life: 4 });
      }
    },
    draw() { return true; }
  };
  X.chunkDestroyed = function () {
    const b = B(), boss = b.boss; if (!boss || boss.id !== 'worldeater') return;
    boss.st.chunks--; void 0;
    boss.hp = boss.maxHp * boss.st.chunks / D.worldeater.chunks;
    if (boss.st.chunks <= 0) { boss.hidden = false; b.killEnemy(boss); boss.hidden = true; }
  };
  // ---- Manannan (King’s Quest): cat zap, smoke teleports toward the car, 2 s potion wind-up (3 x medium) ----
  X.wizard = {
    init(e) { e.st.ph = 'zap'; e.st.t = 2; e.st.cd = 1.5; },
    update(e, dt) {
      X.wizard.update0(e, dt);
      const b = B(), s = e.st, h = b.hero();
      // Whenever the hero is not a cat (or any animal) he keeps trying to turn them into one
      s.cd -= dt; if (s.hz > 0) { s.hz -= dt; e.anim = 'zap'; }
      if (!h.animal && !h.ko && s.cd <= 0 && !(e.windup > 0) && !e.reprog) {
        s.cd = e.def.catRate || 2.5; s.hz = 0.4; faceTo(e, h); e.anim = 'zap';
        const sx = e.x, sy = e.y - 50, dx = h.x - sx, dy = (h.y - 30) - sy, d = Math.hypot(dx, dy) || 1;
        b.addProj({ x: sx, y: sy, vx: dx / d * 200, vy: dy / d * 200, kind: 'zap', tier: 'light', r: 6, life: 3, onHero: (p, hh) => { hh.animal = 'cat'; hh.animalT = 5; FX.puff(hh.x, hh.y); void 0; } });
      }
    },
    update0(e, dt) {
      const b = B(), s = e.st, h = b.hero();
      const homeX = e.x < b.car.x ? PARK() : b.W - PARK();
      if (s.ticks > 0) { s.tt -= dt; if (s.tt <= 0) { s.ticks--; s.tt = 0.4; b.dmgCar(e.def.tier); } }
      if (s.ph === 'zap') {
        approach(e, homeX, dt, 60); s.t -= dt;
        if (s.t <= 0) {
          e.anim = 'zap'; faceTo(e, h);
          if (!h.animal) {
            const sx = e.x, sy = e.y - 50, dx = h.x - sx, dy = (h.y - 30) - sy, d = Math.hypot(dx, dy) || 1;
            b.addProj({ x: sx, y: sy, vx: dx / d * 200, vy: dy / d * 200, kind: 'zap', tier: 'light', r: 6, life: 3, onHero: (p, hh) => { hh.animal = 'cat'; hh.animalT = 5; FX.puff(hh.x, hh.y); void 0; } });
          }
          s.ph = 'tp'; s.t = 0.9;
        }
      } else if (s.ph === 'tp') {
        s.t -= dt;
        if (s.t <= 0) {
          if (h.animal && h.animal !== 'cat') { s.t = 0.8; return; } // won't teleport while you are a tiger/rabbit/mongoose
          FX.puff(e.x, e.y); const side = R() < 0.5 ? -1 : 1; e.x = b.car.x + side * (b.car.w / 2 + 70); FX.puff(e.x, e.y); faceTo(e, { x: b.car.x });
          s.ph = 'check'; s.t = 0.5; e.anim = 'smoke';
        }
      } else if (s.ph === 'check') {
        s.t -= dt; if (s.t > 0) return;
        if (between(e, h) && !h.ko) { if (h.animal === 'cat') s.ph = 'standoff'; else { s.ph = 'tp'; s.t = 0.1; s.tries = (s.tries || 0) + 1; if (s.tries > 4) { s.tries = 0; goHome(e, b); } } }
        else { e.windup = 2; s.ph = 'potion'; e.anim = 'potion_windup'; }
      } else if (s.ph === 'potion') {
        if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && !s.cancelled) { if (between(e, h) && !h.ko) void 0; else { s.ticks = 3; s.tt = 0; e.anim = 'potion'; } goHome(e, b); } return; }
        s.cancelled = false; goHome(e, b);
      } else if (s.ph === 'standoff') {
        if (h.animal !== 'cat' || !between(e, h)) goHome(e, b);
      }
    }
  };
  function faceTo(e, o) { e.face = o.x >= e.x ? 1 : -1; }
  function goHome(e, b) { FX.puff(e.x, e.y); e.x = R() < 0.5 ? PARK() : b.W - PARK(); FX.puff(e.x, e.y); e.st.ph = 'zap'; e.st.t = e.def.zapWait || 1.6; e.windup = 0; e.st.cancelled = false; }
  // ---- Skeletor (Eternia): summons his crew, 3 s long-range bolt (medium) ----
  X.hexking = {
    init(e) { e.st.sum = 1; e.st.first = true; e.st.bolt = 6; },
    update(e, dt) {
      const b = B(), s = e.st;
      approach(e, b.W - PARK(), dt, 40); e.face = -1;
      s.sum -= dt;
      if (s.sum <= 0) {
        e.anim = 'summon';
        const crew = s.first ? ['fangor'] : shuffle(['fangor', 'ogrok', 'rivet']).slice(0, 2);
        s.first = false;
        crew.forEach((id, i) => { const side = R() < 0.5 ? -1 : 1; b.spawnEnemy(id, side, i); FX.puff(side < 0 ? 20 : b.W - 20, b.gy); });
        const gap = Math.max(0, D.waves.baseGapAt0 * (1 - b.stars / D.waves.baseGapZeroAtStars));
        s.sum = gap + D.waves.perCost * 2 * crew.length + (b.mode.gapAdd || 0); // normal wave timing (doc), plus the mode's wave gap knob
      }
      if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && !s.cancelled) { e.anim = 'bolt'; b.say(e, D.quotes.skeletorHit, 2.8); b.enemyShot(e, 'blast', 'medium', { speed: 380 }); } s.cancelled = false; return; }
      s.bolt -= dt; if (s.bolt <= 0) { s.bolt = 7; e.windup = 3; e.anim = 'bolt_charge'; }
    }
  };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // ---- Miguel O’Hara (Nueva York): cages the hero in the way (5 s) then medium on car; else heavy swing; always re-cages a free Miles Morales ----
  X.overseer = {
    init(e) { e.noBlock = true; e.st.ph = 'edge'; e.st.t = 2; },
    update(e, dt) {
      const b = B(), s = e.st, h = b.hero(), d = e.def;
      if (s.ph === 'edge') {
        approach(e, e.x < b.car.x ? PARK() : b.W - PARK(), dt, d.speed * 0.5); s.t -= dt;
        if (s.t <= 0) {
          if ((h.id === 'voltrunner' && b.cage <= 0 && !h.ko) || (between(e, h) && b.cage <= 0 && !h.ko)) { s.ph = 'leap'; s.tx = h.x; e.anim = 'leap'; }
          else { s.ph = 'swing'; e.anim = 'swing'; }
        }
      } else if (s.ph === 'leap') {
        e.y = b.gy - 60 * Math.sin(Math.min(1, Math.abs(e.x - s.tx) / 200) * Math.PI);
        const landed = approach(e, s.tx, dt, d.speed * 1.4); e.anim = 'leap'; // approach() would show the walk sheet
        if (landed) {
          e.y = b.gy;
          if (Math.abs(h.x - e.x) < 40 && h.onGround && !h.ko) { b.cage = 5; void 0; if (Math.random() < D.quoteChance.miguelCage) b.say(e, D.quotes.miguelCage); }
          else void 0;
          s.ph = 'hit'; s.tier = 'medium'; // caged or not, he goes on to hit the DeLorean
        }
      } else if (s.ph === 'swing') {
        e.y = b.gy - 30;
        if (approach(e, b.carEdge(e), dt, d.speed)) { s.ph = 'hit'; s.tier = 'heavy'; }
      } else if (s.ph === 'hit') {
        if (approach(e, b.carEdge(e), dt, d.speed)) { e.y = b.gy; e.face = b.car.x >= e.x ? 1 : -1; e.anim = 'attack'; b.dmgCar(s.tier); FX.spark(b.carEdge(e), b.gy - 20, s.tier); void 0; s.ph = 'retreat'; }
      } else if (s.ph === 'retreat') {
        e.y = b.gy; if (approach(e, e.x < b.car.x ? PARK() : b.W - PARK(), dt, d.speed * 0.7)) { s.ph = 'edge'; s.t = d.restTime || 3; }
      }
    }
  };
  // ---- Yellow Devil (Robot Factory): splits into flying pieces that cross the screen (light each on the car); heavy on a piece drops them all ----
  X.splat = {
    init(e) { e.st.ph = 'idle'; e.st.t = 3; e.st.side = e.x < B().car.x ? -1 : 1; },
    update(e, dt) {
      const b = B(), s = e.st;
      const homeX = s.side < 0 ? PARK() : b.W - PARK();
      if (s.ph === 'idle') {
        e.hidden = false; approach(e, homeX, dt, 80); e.face = -s.side; s.t -= dt;
        if (s.dropT > 0) { s.dropT -= dt; e.anim = 'drop'; }
        if (s.t <= 0) { s.ph = 'split'; s.pieces = []; s.n = 0; s.st = 0; e.anim = 'split'; }
      } else if (s.ph === 'split') {
        e.hidden = s.n >= 3; s.st -= dt;
        if (s.n < 8 && s.st <= 0) {
          s.st = 0.35; s.n++;
          const heights = [20, 45, 70, 30, 90, 55, 25, 110];
          const p = { id: 'splatpiece', def: { name: 'Yellow Devil piece', beh: 'splatpiece', group: 'spawned', color: '#f80' }, parent: e, x: homeX, y: b.gy - heights[s.n - 1], w: 26, h: 26, hp: 1, maxHp: 1, weight: 4, kinds: ['robot'], face: -s.side, t: 0, at: 0, stun: 0, flee: 0, windup: 0, dead: false, st: { hitCar: false }, hitFlash: 0, air: true, noBlock: true, vx: -s.side * 230 };
          b.enemies.push(p); s.pieces.push(p);
        }
        if (s.n >= 8 && s.pieces.every(p => p.dead || p.gone)) { s.side *= -1; e.x = s.side < 0 ? PARK() : b.W - PARK(); s.ph = 'idle'; s.t = 3.5; e.hidden = false; e.anim = 'reform'; }
      }
    },
    onHit(e, tier) { if (e.hidden) return false; return true; },
    dropAll(e) {
      const b = B(), s = e.st; for (const p of (s.pieces || [])) if (!p.dead) { p.dead = true; p.deathT = 0; }
      s.n = 8; void 0;
      s.ph = 'idle'; s.t = 4; e.hidden = false; e.anim = 'drop'; s.dropT = 0.8;
    }
  };
  X.splatpiece = {
    update(p, dt) {
      const b = B();
      p.x += p.vx * dt; p.face = Math.sign(p.vx);
      if (!p.st.hitCar && Math.abs(p.x - b.car.x) < b.car.w / 2 && p.y > b.gy - b.car.h - 10) { p.st.hitCar = true; b.dmgCar('light'); }
      if (p.x < -40 || p.x > b.W + 40) { p.dead = true; p.deathT = 0.6; }
    },
    onHit(p, tier, src) {
      const b = B(), boss = p.parent;
      const amt = D.dmg[tier] * (src.mult != null ? src.mult : (src.h ? src.h.dmgMult : 1));
      boss.hp -= amt; FX.spark(p.x, p.y - 12, tier); p.hitFlash = 0.1;
      if (boss.hp <= 0) { boss.hidden = false; b.killEnemy(boss); X.splat.dropAll(boss); }
      else if (tier === 'heavy') X.splat.dropAll(boss);
      return false;
    },
    draw(ctx, p) {
      if (Assets.has(D.enemies.splat.sprite + '_piece')) Assets.draw(ctx, D.enemies.splat.sprite + '_piece', p.x, p.y, 26, p.t, { flip: p.face < 0 });
      else { ctx.fillStyle = p.hitFlash > 0 ? '#fff' : '#f80'; ctx.beginPath(); ctx.arc(p.x, p.y - 13, 13, 0, 7); ctx.fill(); }
      return true;
    }
  };
  // ---- Mordack (mini boss): wizard zap turns your three heroes into tiger/rabbit/mongoose for 5 s; forms by health ----
  const formWeight = { wizard: 2, winged: 3, cobra: 1, dragon: 4 };
  const formAtk = { winged: 'medium', cobra: 'light', dragon: 'heavy' };
  X.sorcerer = {
    init(e) { e.st.form = 'wizard'; e.st.zap = 2; e.st.returned = false; },
    update(e, dt) {
      const b = B(), s = e.st, h = b.hero();
      if (e.reprog) { Heroes.updateReprogram(b, e, dt); return; }
      if (e.hidden) { s.away -= dt; if (s.away <= 0) { e.hidden = false; e.hp = e.maxHp / 2; s.returned = true; s.form = 'wizard'; s.zap = 1; e.weight = formWeight.wizard; FX.say(e, D.text.sorcererReturn, 2.5); e.x = R() < 0.5 ? 30 : b.W - 30; } return; }
      // form: stays a wizard while you are not an animal (or a cat); else his health decides
      const pct = e.hp / e.maxHp;
      let f = (!h.animal || h.animal === 'cat') ? 'wizard' : s.returned ? 'dragon' : pct > 0.6 ? 'winged' : 'cobra';
      if (f !== s.form) { s.form = f; FX.puff(e.x, e.y); }
      e.weight = formWeight[s.form]; e.anim = s.form === 'wizard' ? 'move' : s.form;
      if (s.form === 'wizard') {
        s.zap -= dt;
        if (s.zap <= 0 && !h.animal) {
          s.zap = 4; e.anim = 'attack';
          const sx = e.x, sy = e.y - 50, dx = h.x - sx, dy = (h.y - 30) - sy, d = Math.hypot(dx, dy) || 1;
          b.addProj({ x: sx, y: sy, vx: dx / d * 210, vy: dy / d * 210, kind: 'zap', tier: 'light', r: 6, life: 3, onHero: () => {
            const forms = shuffle(['tiger', 'rabbit', 'mongoose']);
            b.squad.forEach((hh, i) => { hh.animal = forms[i]; hh.animalT = 5; }); FX.puff(h.x, h.y); void 0;
          } });
        }
        if (e.blocked > 0) return;
        approach(e, b.carEdge(e), dt, e.def.speed);
        return;
      }
      if (e.blocked > 0 && !e.windup) return;
      if (approach(e, b.carEdge(e), dt, s.form === 'dragon' ? 40 : 70)) {
        if (e.windup > 0) { e.windup -= dt; if (e.windup <= 0 && !s.cancelled) { b.dmgCar('heavy'); FX.boom(b.carEdge(e), b.gy - 20, 30); e.at = 3; } s.cancelled = false; return; }
        e.at -= dt;
        if (e.at <= 0) { if (s.form === 'dragon') { e.windup = 1.5; e.anim = 'dragon_fire'; } else { b.dmgCar(formAtk[s.form]); e.at = 2; } }
      }
    },
    onHit(e, tier, src) {
      if (e.st.returned) return true;
      const amt = D.dmg[tier] * (src.mult != null ? src.mult : (src.h ? src.h.dmgMult : 1));
      if (e.hp - amt <= e.maxHp * 0.2) { // ring of fire: vanish for 10 s
        e.hp = e.maxHp * 0.2; e.hidden = true; e.st.away = 10; e.windup = 0; if (Assets.has('fx_firering')) FX.anim(e.x, e.y + 6, 'fx_firering', 110, 0.9); else { FX.boom(e.x, e.y - 30, 34); FX.ring(e.x, e.y - 30, 50, '#f60'); } // ring of fire (a fake-out death): just the animation, no text
        return false;
      }
      return true;
    },
    draw(ctx, e) {
      const s = e.st, sp = e.def.sprite; const key = Assets.resolve(sp, s.form === 'wizard' ? 'move' : s.form, e.def.main).key;
      const sz = { wizard: 66, winged: 70, cobra: 40, dragon: 90 }[s.form];
      Assets.draw(ctx, key, e.x, e.y, sz, e.t, { flip: e.face < 0, color: { wizard: '#2a4ad0', winged: '#6a2', cobra: '#3a3', dragon: '#c22' }[s.form], label: s.form, w: sz * 0.7, tint: e.hitFlash > 0 ? 'rgba(255,255,255,.6)' : null });
      if (e.windup > 0) { ctx.fillStyle = '#ff0'; ctx.fillRect(e.x - 3, e.y - sz - 12, 6, 8); }
      ctx.fillStyle = '#000'; ctx.fillRect(e.x - 15, e.y - sz - 5, 30, 3); ctx.fillStyle = '#f44'; ctx.fillRect(e.x - 15, e.y - sz - 5, 30 * e.hp / e.maxHp, 3);
      return true;
    }
  };
  return X;
})();
