// Enemy behaviors, keyed by DATA.enemies[id].beh. Attacks target the DeLorean unless stated.
window.Enemies = (function () {
  const D = window.DATA;
  const B = () => window.Battle;
  const E = {};
  function approach(e, tx, dt, sp) {
    const dx = tx - e.x; sp = (sp != null ? sp : e.def.speed) * (window.Battle.walkMult || 1);
    if (Math.abs(dx) < 2) { e.anim = 'idle'; return true; }
    e.face = dx > 0 ? 1 : -1; e.anim = 'move';
    e.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
    return Math.abs(tx - e.x) < 2;
  }
  // x to stand at, `range` px out from the car's middle, on the enemy's own side
  function standX(e, range) { const b = B(); const s = e.x < b.car.x ? -1 : 1; return b.car.x + s * Math.max(range, b.car.w / 2 + e.w / 2 - 6); }
  function faceCar(e) { e.face = B().car.x >= e.x ? 1 : -1; }
  function pre(e, dt) { // shared pre-step; return true to skip behavior
    if (e.reprog) { Heroes.updateReprogram(B(), e, dt); return true; }
    if (e.def.hops) e.hop = Math.abs(Math.sin(e.t * 6)) * 6; else e.hop = 0;
    return false;
  }
  // timed attack helper: wind-up (optional) then act. heavy hits cancel wind-ups (e.windup reset by Battle.hitEnemy)
  function attackCycle(e, dt, rate, windup, act) {
    if (e.windup > 0) {
      e.windup -= dt;
      if (e.windup <= 0) { e.windup = 0; if (!e.st.cancelled) act(); e.st.cancelled = false; e.at = rate; }
      return;
    }
    e.at -= dt;
    if (e.at <= 0) {
      e.st.cancelled = false;
      if (windup) { e.windup = windup; e.anim = 'attack'; }
      else { e.anim = 'attack'; act(); e.at = rate; }
    }
  }
  // ---- melee rusher: walk to the car and hit it ----
  E.melee = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B();
      if (e.id === 'bikethief') { if (!e.st.hopped && Math.abs(e.x - b.carEdge(e)) < 30) { e.st.hopped = true; void 0; } }
      const sp = e.id === 'bikethief' && e.st.hopped ? e.def.slowAfterHop : e.def.speed;
      if (e.blocked > 0) { e.anim = 'move'; return; }
      if (approach(e, b.carEdge(e), dt, sp)) { faceCar(e); attackCycle(e, dt, e.def.rate, 0, () => { b.dmgCar(e.def.tier, { half: e.half }); if (e.id === 'bikethief') { const L = D.seanLines, bs = b.enemies.find(o => o.id === 'brothersean' && !o.dead); if (bs && (b.t - (b.bikeLineT || -99)) > L.bikeEvery) { b.bikeLineT = b.t; b.say(e, L.bikeLine, 2.2); b.say(bs, L.bikeHit, 2.6); } } }); }
    }
  };
  // ---- tackler: runs at the car, crouches (heavy hits cancel it), then lunges into it ----
  E.tackler = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), edge = b.carEdge(e);
      if (e.st.lunge > 0) {
        e.anim = 'attack'; faceCar(e); e.st.lunge -= dt;
        e.x += Math.sign(edge - e.x) * Math.min(Math.abs(edge - e.x), 380 * dt);
        if (e.st.lunge <= 0 || Math.abs(edge - e.x) < 4) {
          e.st.lunge = 0; e.at = e.def.rate;
          if (Math.abs(edge - e.x) < 8) { b.dmgCar(e.def.tier, { half: e.half }); FX.spark(b.car.x + (e.x < b.car.x ? -1 : 1) * b.car.w / 2, b.gy - 24, 'medium'); } // only if he actually reached the DeLorean
        }
        return;
      }
      if (e.blocked > 0) { e.anim = 'move'; return; }
      if (e.windup > 0 || Math.abs(edge - e.x) < 120) {
        faceCar(e); if (e.windup <= 0) e.anim = 'idle';
        attackCycle(e, dt, e.def.rate, 0.4, () => { e.st.lunge = 0.35; });
      } else approach(e, edge, dt);
    }
  };
  // ---- spooklings: drift to the car; scared and blue while Pac-Man is mega ----
  E.ghost = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B();
      e.y = b.gy - 4 - Math.abs(Math.sin(e.t * 2 + e.x)) * 6;
      if (b.spooksScared) { const h = b.hero(); const away = e.x < h.x ? -1 : 1; e.x += away * e.def.speed * 1.2 * dt; e.face = away; e.x = Math.max(18, Math.min(b.W - 18, e.x)); return; }
      if (e.blocked > 0) return;
      if (approach(e, b.carEdge(e), dt)) attackCycle(e, dt, e.def.rate, 0, () => b.dmgCar(e.def.tier, { half: e.half }));
    }
  };
  // ---- shooter: walk to range and fire projectiles (bursts optional) ----
  E.shooter = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (e.blocked > 0) return;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e);
      if (d.burst) {
        e.st.bn = e.st.bn == null ? d.burst : e.st.bn;
        e.at -= dt;
        if (e.at <= 0) {
          if (e.st.bn > 0) { b.enemyShot(e, d.proj, d.tier); e.st.bn--; e.at = d.rate; e.anim = 'attack'; }
          else { e.st.bn = d.burst; e.at = d.burstRest; }
        }
      } else attackCycle(e, dt, d.rate, 0, () => { b.enemyShot(e, d.proj, d.tier); if (e.id === 'goo_gunner') b.say(e, D.quotes.webShot, 0.8); });
    }
  };
  // ---- Trap Jaw: shoots from behind Beast Man; heavy melee (knocks a hero out) when one gets super close ----
  E.rivet = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def, h = b.hero();
      if (!h.ko && Math.abs(h.x - e.x) < 34 && Math.abs(h.y - e.y) < 50 && b.swapT <= 0) {
        attackCycle(e, dt, 1.2, 0.3, () => { if (Math.abs(h.x - e.x) < 40) { void 0; (e.hurtIds = e.hurtIds || {})[h.id] = true; b.ko(h, 'rivet'); } });
        return;
      }
      const tank = b.enemies.find(o => o.id === 'ogrok' && !o.dead && Math.sign(o.x - b.car.x) === Math.sign(e.x - b.car.x));
      const tx = tank ? tank.x + Math.sign(e.x - b.car.x) * 50 : standX(e, d.range);
      if (!approach(e, tx, dt) && !tank) return;
      faceCar(e);
      if (Math.abs(e.x - b.car.x) < d.range + 80) attackCycle(e, dt, d.rate, 0, () => b.enemyShot(e, d.proj, d.tier));
    }
  };
  // ---- police car: rams the DeLorean (heavy) and wrecks itself; a tier 4 hero blocks it and it backs off to try again ----
  E.rammer = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      e.st.phase = e.st.phase || 'in';
      if (e.st.phase === 'in') {
        if (e.blocked > 0) { e.st.phase = 'back'; e.st.wait = 1; return; }
        if (approach(e, b.carEdge(e), dt, d.speed)) { b.dmgCar(d.tier, { half: e.half }); FX.boom(b.carEdge(e), b.gy - 15, 22); e.anim = 'wreck'; b.killEnemy(e); }
      } else {
        const back = standX(e, 260); approach(e, back, dt, d.speed * 0.6); faceCar(e);
        e.st.wait -= dt; if (e.st.wait <= 0) e.st.phase = 'in';
      }
    }
  };
  // ---- helicopter: hovers at range up high and fires bursts ----
  E.heli = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      e.y = b.gy - d.alt + Math.sin(e.t * 2) * 6;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e);
      e.st.bn = e.st.bn == null ? d.burst : e.st.bn; e.at -= dt;
      if (e.at <= 0) { if (e.st.bn > 0) { b.enemyShot(e, d.proj, d.tier); e.st.bn--; e.at = d.rate; } else { e.st.bn = d.burst; e.at = d.burstRest; } }
    }
  };
  // ---- fighter jet: fast pass that drops a bomb over the DeLorean ----
  E.bomber = {
    init(e) { e.noBlock = true; e.st.dir = e.x < B().car.x ? 1 : -1; e.st.wait = B().enemies.filter(o => o.id === e.id && !o.dead).length * 1.8; },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (e.st.wait > 0) { e.st.wait -= dt; return; }
      e.face = e.st.dir; e.x += e.st.dir * d.speed * (b.walkMult || 1) * dt; e.y = b.gy - d.alt;
      // drop early enough that the bomb lands on the car roof
      const g = d.bombGravity || 300, h = (b.gy - b.car.h) - e.y, ft = (-40 + Math.sqrt(1600 + 2 * g * h)) / g, lead = 90 * ft;
      if (!e.st.dropped && (e.st.n || 0) >= (d.dryPasses || 0) && Math.abs(e.x + e.st.dir * lead - b.car.x) < 12) { // the first pass(es) are dry: no bomb
        e.st.dropped = true; e.anim = 'bombpass';
        b.addProj({ x: e.x, y: e.y, vx: e.st.dir * 90, vy: 40, gravity: g, kind: 'bomb', tier: d.tier, src: e, half: e.half, r: 6, life: 6 });
      }
      if (e.x < -120 || e.x > b.W + 120) {
        e.st.n = (e.st.n || 0) + 1;
        if (d.passes && e.st.n >= d.passes) { e.dead = true; e.deathT = 0.6; e.gone = true; return; } // flies home
        e.st.dir *= -1; e.st.dropped = false; e.st.wait = d.passWait || 2.5;
      }
    },
    draw(ctx, e) { // incoming-jet warning at the screen edge before each pass
      const b = B();
      if (e.st.wait > 0 && e.st.wait < (e.def.warnTime || 1.5) && !e.dead && Math.floor(b.t * 6) % 2 === 0) {
        const x = e.st.dir > 0 ? 14 : b.W - 14, y = e.y - e.h / 2;
        ctx.fillStyle = '#f33'; ctx.beginPath(); ctx.moveTo(x - 9 * e.st.dir, y - 9); ctx.lineTo(x + 9 * e.st.dir, y); ctx.lineTo(x - 9 * e.st.dir, y + 9); ctx.fill();
      }
      return false;
    }
  };
  // ---- Starscream: fast strafing passes with a machine gun ----
  E.strafer = {
    init(e) { e.noBlock = true; e.st.dir = e.x < B().car.x ? 1 : -1; },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (e.st.wait > 0) { e.st.wait -= dt; return; }
      e.face = e.st.dir; e.x += e.st.dir * d.speed * (b.walkMult || 1) * dt; e.y = b.gy - d.alt;
      if (Math.abs(e.x - b.car.x) < 200 && Math.sign(b.car.x - e.x) === e.st.dir) { e.at -= dt; if (e.at <= 0) { e.at = d.rate; b.enemyShot(e, d.proj, d.tier, { speed: 380 }); } }
      if (e.x < -120 || e.x > b.W + 120) { e.st.n = (e.st.n || 0) + 1; if (d.passes && e.st.n >= d.passes) { e.dead = true; e.deathT = 0.6; e.gone = true; return; } e.st.dir *= -1; e.st.wait = d.passWait || 2; }
    }
  };
  // ---- Galaga Swooper: hover above the car, then dive (medium), then climb back ----
  E.diver = {
    init(e) { e.noBlock = true; },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def; e.st.ph = e.st.ph || 'in';
      if (e.st.ph === 'in') { e.y = b.gy - d.alt; if (approach(e, b.car.x + (e.st.off = e.st.off || (Math.random() - 0.5) * 80), dt)) { e.st.ph = 'hover'; e.st.t = 1.2; } }
      else if (e.st.ph === 'hover') { e.st.t -= dt; e.y = b.gy - d.alt + Math.sin(e.t * 8) * 3; if (e.st.t <= 0) e.st.ph = 'dive'; }
      else if (e.st.ph === 'dive') { e.y += 260 * dt; e.anim = 'dive'; if (e.y >= b.gy - b.car.h) { b.dmgCar(d.tier, { half: e.half }); e.st.ph = 'up'; } }
      else { e.y -= 160 * dt; if (e.y <= b.gy - d.alt) { e.st.ph = 'hover'; e.st.t = 2.5; } }
    }
  };
  // ---- Galaga Shooter: hover above the car and shoot down ----
  E.hovershooter = {
    init(e) { e.noBlock = true; e.st.off = (Math.random() - 0.5) * 160; },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      e.y = b.gy - d.alt + Math.sin(e.t * 3) * 5;
      if (!approach(e, b.car.x + e.st.off, dt)) return;
      attackCycle(e, dt, d.rate, 0, () => b.enemyShot(e, d.proj, d.tier, { speed: 220 }));
    }
  };
  // ---- pigeons: flap to the car and peck ----
  E.flyer = {
    init(e) { e.st.off = (Math.random() - 0.5) * 60; },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      e.y = b.gy - b.car.h - 6 - Math.abs(Math.sin(e.t * 9)) * 8 - (Math.abs(e.x - b.car.x) > 80 ? d.alt : 0);
      if (approach(e, b.car.x + e.st.off, dt)) attackCycle(e, dt, d.rate, 0, () => b.dmgCar(d.tier, { half: e.half }));
    }
  };
  // ---- Cup Robot: hovers at range, Bluetooth-connects: light + repair drag ----
  E.hacker = {
    init(e) { e.noBlock = true; },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      e.y = b.gy - d.alt + Math.sin(e.t * 3) * 4;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e);
      attackCycle(e, dt, d.rate, 0, () => { b.dmgCar(d.tier, { half: e.half, slow: true }); FX.line(e.x, e.y - e.h / 2, b.car.x, b.gy - 20, '#69f', 0.3); if (!e.st.said) { e.st.said = true; FX.say(e, D.text.cupLine, 1.5); } });
    }
  };
  // ---- Fan: blows the hero back toward the car; pinned against it = light every 0.5 s ----
  E.fan = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def, h = b.hero();
      if (e.blocked > 0) return;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e); e.anim = 'wind';
      const between = (h.x - e.x) * (b.car.x - h.x) > 0 || Math.abs(h.x - b.carEdge(e)) < 20;
      if (!h.ko && between && Math.abs(h.x - e.x) < d.range + 40 && h.y > b.gy - 80) {
        const edge = b.car.x + (e.x < b.car.x ? -1 : 1) * (b.car.w / 2 + 14);
        h.push = Math.sign(b.car.x - e.x) * d.push;
        if (Math.abs(h.x - edge) < 6 || (h.x - edge) * (e.x < b.car.x ? 1 : -1) > 0) {
          h.x = edge; e.st.pin = (e.st.pin || 0) + dt;
          if (e.st.pin >= d.pinEvery) { e.st.pin = 0; b.dmgCar(d.tier, { half: e.half }); }
        }
      }
    }
  };
  // ---- Donkey Kong: stays back and throws rolling barrels ----
  E.thrower = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e);
      attackCycle(e, dt, d.rate, 0.4, () => { e.anim = 'throw'; b.spawnEnemy(d.spawn, e.x < b.car.x ? -1 : 1, 0, { x: e.x + e.face * 30 }); });
    }
  };
  E.roller = {
    update(e, dt) {
      const b = B(), d = e.def;
      e.face = b.car.x > e.x ? 1 : -1;
      if (approach(e, b.carEdge(e), dt, d.speed)) { b.dmgCar(d.tier, { half: e.half }); FX.boom(e.x, e.y - 10, 20); b.killEnemy(e); }
    }
  };
  // ---- Rumble: walks up and, once close to the car, pounds the ground: screen shake + light damage ----
  E.quaker = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (e.blocked > 0) { e.anim = 'move'; return; }
      if (!approach(e, standX(e, d.quakeRange), dt)) return;
      faceCar(e);
      attackCycle(e, dt, d.rate, 0.5, () => { b.jolt(5); FX.ring(e.x, b.gy - 4, d.quakeRange, '#8a6'); FX.puff(e.x, b.gy - 8); FX.blip(70, 0.15); b.dmgCar(d.tier, { half: e.half }); });
    }
  };
  // ---- Soundwave: stays back and ejects cassettes; beating it stops new ones ----
  E.spawner = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e);
      attackCycle(e, dt, d.rate, 0, () => { e.anim = 'eject'; const kinds = [].concat(d.spawn); e.st.sp = ((e.st.sp || 0) + 1) % kinds.length; b.spawnEnemy(kinds[e.st.sp], e.x < b.car.x ? -1 : 1, 0, { x: e.x }); });
    }
  };
  // ---- hit and run (Red Spider-People): dart in, medium, retreat to the edge, repeat ----
  // They web-swing like Miles: a low arc from one spot to the next with a web line up to an anchor. A hero who can body-block them stops the swing; they swing back out to the edge.
  function swingTo(e, tx, dt, sp) {
    const b = B(), st = e.st;
    if (!st.sw || st.sw.tx !== tx) st.sw = { x0: e.x, tx, k: 0, T: Math.max(0.45, Math.abs(tx - e.x) / sp), ax: e.x + (tx - e.x) * 0.65 };
    const w = st.sw; w.k = Math.min(1, w.k + dt / w.T);
    const k = w.k, ease = k * k * (3 - 2 * k);
    e.x = w.x0 + (tx - w.x0) * ease; e.y = b.gy - Math.sin(k * Math.PI) * 36; e.face = tx >= w.x0 ? 1 : -1; e.anim = 'move'; e.hop = 0;
    if (k >= 1) { st.sw = null; e.y = b.gy; return true; }
    return false;
  }
  E.hitrun = {
    drawOver(ctx, e) {
      const sw = e.st.sw; if (!sw) return;
      const b = B(); ctx.save(); ctx.strokeStyle = 'rgba(245,248,255,.9)'; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(sw.ax, b.gy - 190); ctx.lineTo(e.x, e.y - e.h * 0.6); ctx.stroke(); ctx.restore();
    },
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def; e.st.ph = e.st.ph || 'in';
      const sp = d.speed * 2.2;
      if (e.st.ph === 'in') {
        if (e.blocked > 0) { e.st.sw = null; e.y = b.gy; e.st.ph = 'out'; return; } // a hero is in the way: back off to the edge
        if (swingTo(e, b.carEdge(e), dt, sp)) { b.dmgCar(d.tier, { half: e.half }); e.st.ph = 'out'; e.anim = 'attack'; }
      } else if (e.st.ph === 'out') {
        const edge = e.x < b.car.x ? 20 : b.W - 20;
        if (swingTo(e, edge, dt, sp)) { e.st.ph = 'rest'; e.st.rt = d.restTime || 0; }
      } else { e.y = b.gy; e.st.rt -= dt; e.anim = 'idle'; if (e.st.rt <= 0) e.st.ph = 'in'; }
    }
  };
  // ---- Dark Helmet: slow heavy ring-saber swing with a wind-up; locks out Michael Winslow while on screen ----
  E.swinger = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (e.blocked > 0 && !e.windup) return;
      if (approach(e, b.carEdge(e), dt)) { faceCar(e); attackCycle(e, dt, d.rate, d.windup, () => { e.anim = 'swing'; if (e.id === 'zorbo' && b.t - (e.st.sayT || -99) > D.quoteChance.darkHelmetEvery) { e.st.sayT = b.t; b.say(e, D.quotes.darkHelmetAttack, 2.8); } b.dmgCar(d.tier, { half: e.half }); FX.ring(b.carEdge(e), b.gy - 20, 30, '#ccf'); }); }
    }
  };
  // ---- pop singer: 3 s sing wind-up, then a long-range blast (medium) ----
  E.singer = {
    update(e, dt) {
      if (pre(e, dt)) return;
      const b = B(), d = e.def;
      if (!approach(e, standX(e, d.range), dt)) return;
      faceCar(e);
      const wasWind = e.windup > 0;
      attackCycle(e, dt, d.rate, d.windup, () => { e.anim = 'blast'; FX.say(e, d.line, 1.5); b.enemyShot(e, 'blast', d.tier, { speed: 260 }); });
      if (!wasWind && e.windup > 0) FX.say(e, '\u266a \u266a \u266a', d.windup);
    }
  };
  // ---- Unicron piece of Unicron: drifts toward the car; destroying one takes a tenth ----
  E.piece = {
    init(e) { e.noBlock = true; e.st.life = D.worldeater.pieceLife; e.y = B().gy - 60 - Math.random() * 80; e.air = true; },
    update(e, dt) {
      const b = B(); e.st.life -= dt;
      e.y += Math.sin(e.t * 2) * 0.4;
      if (approach(e, b.car.x, dt, e.def.speed)) { b.dmgCar(e.def.tier, {}); e.gone = true; e.dead = true; e.deathT = 0.6; e.st.missed = true; }
      else if (Math.abs(e.x - b.car.x) < b.car.w / 2 && e.y > b.gy - b.car.h - 20) { b.dmgCar(e.def.tier, {}); e.dead = true; e.deathT = 0.3; e.st.missed = true; }
      if (e.st.life <= 0) { e.dead = true; e.deathT = 0.3; e.st.missed = true; FX.puff(e.x, e.y); }
      else { e.y = Math.min(e.y, b.gy - 20); }
    },
    onDeath(e) { if (!e.st.missed && window.Bosses) Bosses.chunkDestroyed(e); }
  };
  return E;
})();
