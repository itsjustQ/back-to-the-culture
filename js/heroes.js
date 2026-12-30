// Hero attacks, combos and passives. Numbers come from DATA.heroes.
window.Heroes = (function () {
  const D = window.DATA;
  const H = {};
  const R = Math.random;
  function setAnim(h, a, busy) { h.anim = a; h.animT = 0; if (busy != null) h.busy = busy; }
  function step(h) { const s = h.combo; h.combo++; h.comboT = 0; return s; }
  function autoFace(B, h, range) {
    const n = B.nearest(h.x, h.y - 30, range || 160, { ground: false });
    if (n) h.face = n.x >= h.x ? 1 : -1;
    return n;
  }
  function melee(B, h, tier, range, src) {
    const list = B.inRange(h.x, h.y - 30, range, { face: h.face, dy: 50 });
    for (const e of list) B.hitEnemy(e, tier, Object.assign({ h }, src || {}));
    return list.length;
  }
  function shot(B, h, tier, range, opts) {
    opts = opts || {};
    const sx = h.x + h.face * 16, sy = h.y - 36;
    let vx = h.face * (opts.speed || 520), vy = 0;
    const tgt = opts.aim ? B.nearest(sx, sy, range, { face: h.face }) : null;
    if (tgt) { const dx = tgt.x - sx, dy = (tgt.y - tgt.h / 2) - sy, d = Math.hypot(dx, dy) || 1; vx = dx / d * (opts.speed || 520); vy = dy / d * (opts.speed || 520); }
    return B.addProj({ x: sx, y: sy, vx, vy, friendly: true, kind: opts.kind || 'blaster', tier, srcInfo: Object.assign({ h }, opts.src || {}), life: range / (opts.speed || 520), r: opts.r || 4, onHit: opts.onHit, pierce: opts.pierce });
  }
  H.melee = melee; H.shot = shot;

  // ---- Optimus Prime: 3 blaster shots (light) then truck spin-out (medium) on everything in range, then back to start ----
  // Optimus's drive shoves every enemy ahead of the truck along with it, whatever its weight (bosses and fliers excepted)
  function plow(B, h, dir) {
    for (const e of B.enemies) {
      if (e.dead || e.hidden || e.air || e.def.group === 'boss') continue;
      if (e.y - e.h > h.y || e.y < h.y - 70) continue;
      const gap = e.w / 2 + 30, rel = (e.x - h.x) * dir;
      if (rel < -8 || rel > gap) continue;
      let nx = h.x + dir * gap;
      if (Math.sign(B.car.x - e.x) === Math.sign(nx - e.x)) { const lim = B.carEdge(e); nx = e.x < B.car.x ? Math.min(nx, lim) : Math.max(nx, lim); }
      e.x = Math.max(6, Math.min(B.W - 6, nx)); e.kbV = 0; e.blocked = 0.1;
    }
  }
  H.hauler = {
    attack(B, h) {
      const d = h.def;
      autoFace(B, h, d.shotRange);
      const s = step(h);
      if (s < 3) { setAnim(h, 'shot' + (s + 1), d.stepTime); shot(B, h, d.shotTier, d.shotRange, { aim: true }); FX.blip(700, 0.03); }
      else {
        h.combo = 0; setAnim(h, 'transform', 9);
        h.d.drive = { x0: h.x, phase: 0, dist: 0, hit: new Set(), dir: h.face };
      }
    },
    update(B, h, dt) {
      const dr = h.d.drive; if (!dr) return;
      const sp = 460, d = h.def;
      h.busy = 9;
      if (dr.phase === 0) { // transform
        if (h.animT > 0.15) { dr.phase = 1; setAnim(h, 'spin', 9); }
      } else if (dr.phase === 1) {
        h.x = Math.max(10, Math.min(B.W - 10, h.x + dr.dir * sp * dt)); dr.dist += sp * dt;
        plow(B, h, dr.dir);
        for (const e of B.inRange(h.x, h.y - 20, 34, { dy: 50 })) if (!dr.hit.has(e)) {
          dr.hit.add(e); B.hitEnemy(e, d.spinTier, { h });
          if (e.def.stunnable && !h.isEcho) { e.stun = D.stunTyrant; e.windup = 0; }
        }
        if (dr.dist >= d.spinRange || h.x <= 10 || h.x >= B.W - 10) { dr.phase = 2; h.anim = 'truck'; h.animT = 0; h.face = -dr.dir; }
      } else if (dr.phase === 2) {
        const dir = Math.sign(dr.x0 - h.x);
        h.x += dir * sp * dt; plow(B, h, dir);
        if (dir === 0 || Math.sign(dr.x0 - h.x) !== dir) { h.x = dr.x0; dr.phase = 3; setAnim(h, 'transform_back'); }
      } else if (h.animT > 0.15) { h.d.drive = null; h.busy = 0; h.comboT = 0; }
    },
    onSwapOut(B, h) { if (h.d.drive) { h.d.drive = null; h.busy = 0; } }
  };

  // ---- Ace: flyby only, heavy 32 to everything on screen, 20 s cooldown that ticks while benched ----
  H.ace = {
    onSwapIn(B, h) { if (h.cd <= 0 && !h.isEcho) B.say(h, D.quotes.aceReady, 2); },
    attack(B, h) {
      if (h.cd > 0) { if (!h.isEcho) FX.text(h.x, h.y - 70, Math.ceil(h.cd) + 's', '#aaa'); return; }
      h.cd = h.def.cooldown; setAnim(h, 'callin', 0.5);
      B.flybys = B.flybys || [];
      B.flybys.push({ t: 0, dir: h.face, mult: h.dmgMult, h, done: false });
      FX.blip(300, 0.4, 0.04);
    }
  };
  H.updateFlybys = function (B, dt) {
    const A = D.brotherSeanAir;
    for (let i = (B.enemyFlybys || []).length - 1; i >= 0; i--) { // Brother Sean's jet: medium on the DeLorean, shoves the active hero half a screen away
      const f = B.enemyFlybys[i]; f.t += dt;
      if (!f.done && f.t > 0.55) {
        f.done = true; B.dmgCar(A.tier); FX.boom(B.car.x, B.gy - 30, 40); B.jolt();
        const h = B.hero();
        if (h && !h.ko) { f.push = { h, from: h.x, to: Math.max(20, Math.min(B.W - 20, h.x + f.dir * A.pushScreens * B.W)), k: 0 }; h.stun = Math.max(h.stun, A.stun); void 0; if (f.src) (f.src.hurtIds = f.src.hurtIds || {})[h.id] = true; }
      }
      if (f.push) { const p = f.push; p.k += dt / A.pushTime; const k = Math.min(1, p.k); p.h.x = p.from + (p.to - p.from) * (1 - (1 - k) * (1 - k)); p.h.y = B.gy - Math.sin(k * Math.PI) * 38; if (k >= 1) { p.h.y = B.gy; f.push = null; } }
      if (f.t > 1.2 && !f.push) B.enemyFlybys.splice(i, 1);
    }
    if (!B.flybys) return;
    for (let i = B.flybys.length - 1; i >= 0; i--) {
      const f = B.flybys[i]; f.t += dt;
      if (!f.done && f.t > 0.55) {
        f.done = true;
        let n = 0;
        for (const e of B.enemies) if (!e.dead && !e.hidden && B.onScreen(e)) { B.hitEnemy(e, D.heroes.ace.flybyTier, { h: f.h, mult: f.mult }); n++; }
        if (n && !f.h.isEcho && !B.enemies.some(e => !e.dead && !e.hidden && B.onScreen(e))) B.say(f.h, D.quotes.aceCleared, 2.4);
      }
      if (f.t > 1.2) B.flybys.splice(i, 1);
    }
  };

  // ---- Rambo: machine gun stream (superlight, single target); explosive arrow after sustained fire; kills helicopters that get close ----
  H.commando = {
    attack(B, h) { this.fire(B, h); },
    hold(B, h, dt) { if (h.busy <= 0) this.fire(B, h); },
    fire(B, h) {
      const d = h.def;
      autoFace(B, h, d.arrowRange);
      h.d.shots = (h.d.shots || 0) + 1;
      if (h.d.shots > d.arrowAfter) {
        h.d.shots = 0; setAnim(h, 'bow', 0.6);
        shot(B, h, d.arrowTier, d.arrowRange, { aim: true, kind: 'arrow', speed: 600, r: 5, onHit: (p, e) => {
          B.hitEnemy(e, d.arrowTier, { h });
          FX.boom(p.x, p.y, d.arrowBlast);
          for (const o of B.inRange(p.x, p.y, d.arrowBlast, { dy: d.arrowBlast })) if (o !== e) B.hitEnemy(o, d.arrowTier, { h });
        } });
        FX.blip(200, 0.1);
      } else {
        setAnim(h, 'gun', 1 / d.fireRate); h.busy = 1 / d.fireRate;
        shot(B, h, d.bulletTier, d.range, { aim: true, kind: 'bullet', speed: 700, r: 3 });
        if (h.d.shots % 2) FX.blip(900, 0.02, 0.015);
      }
    },
    update(B, h, dt, active) {
      if (!active || h.ko) return;
      for (const e of B.enemies) if (!e.dead && e.id === 'heli' && Math.abs(e.x - h.x) < h.def.heliKillRange && B.onScreen(e)) {
        setAnim(h, 'helikill', 0.3); B.hitEnemy(e, 'heavy', { h, kill: true }); B.say(h, D.quotes.ramboHeliDown);
      }
    }
  };

  // ---- Bruce Leroy: 4 medium hits then a heavy glowing kick; catches bullets ----
  H.glowfist = {
    attack(B, h) {
      const d = h.def; autoFace(B, h, 120);
      const s = step(h);
      if (s < 4) { setAnim(h, 'hit' + (s + 1), d.stepTime); h.x += h.face * 6; melee(B, h, d.hitTier, d.range); }
      else { h.combo = 0; setAnim(h, 'kick', d.kickTime || 0.55); h.x += h.face * 10; melee(B, h, d.kickTier, d.range + 10); FX.ring(h.x + h.face * 20, h.y - 30, 26, '#ffd23f'); }
      FX.spark(h.x + h.face * 22, h.y - 34, 'superlight');
    },
    update(B, h) { h.d.glow = true; }
  };

  // ---- Pac-Man: light, light, wind-up medium -> power pellet: weight 4, 3 medium + 1 heavy (good vs monsters) ----
  H.chompy = {
    attack(B, h) {
      const d = h.def; autoFace(B, h, 120);
      if (h.d.powered) {
        const left = h.d.powered;
        const tier = left > 1 ? 'medium' : 'heavy';
        setAnim(h, left > 1 ? 'giant_hit' : 'giant_heavy', 0.3);
        for (const e of B.inRange(h.x, h.y - 40, d.poweredRange, { face: h.face, dy: 70 })) {
          if (e.def.family === 'spook') { B.hitEnemy(e, 'heavy', { h, kill: true }); FX.text(e.x, e.y - 30, '200', '#3ff'); }
          else B.hitEnemy(e, tier, { h, good: d.goodPowered });
        }
        h.d.powered--; h.d.powerT = 8;
        if (h.d.powered <= 0) this.shrink(B, h);
        return;
      }
      const s = step(h);
      if (s < 2) { setAnim(h, 'hit' + (s + 1), d.stepTime); melee(B, h, 'light', d.range); }
      else {
        h.combo = 0; setAnim(h, 'windup', d.windup + 0.15);
        h.d.pending = d.windup;
      }
    },
    update(B, h, dt) {
      if (h.d.pending > 0) {
        h.d.pending -= dt;
        if (h.d.pending <= 0) {
          melee(B, h, 'medium', h.def.range + 6);
          h.d.powered = 4; h.d.powerT = 8; setAnim(h, 'grow', 0.3); FX.blip(330, 0.2);
        }
      }
      if (!h.d.powered) h.d.powerAge = 0;
      if (h.d.powered) { h.d.powerT -= dt; if (h.d.powerT <= 0) this.shrink(B, h); }
      // spooklings touching Pac-Man
      if (h.isEcho || h.ko) return;
      const bx = B.heroBox(h);
      for (const e of B.enemies) {
        if (e.dead || e.def.family !== 'spook') continue;
        if (e.x + e.w / 2 > bx.x1 && e.x - e.w / 2 < bx.x2 && e.y > bx.y1 && e.y - e.h < bx.y2) {
          if (h.d.powered) { B.hitEnemy(e, 'heavy', { h, kill: true }); }
          else { B.ko(h, 'spook'); setAnim(h, 'death'); break; }
        }
      }
    },
    shrink(B, h) { if (h.d.powered) { h.d.powered = 0; setAnim(h, 'shrink', 0.2); } h.d.pending = 0; }
  };

  // ---- Miles Morales: ground light, light, medium; air combo: zip (medium), 3 light, shoulder tap (heavy) ----
  H.voltrunner = {
    attack(B, h) {
      const d = h.def;
      if (!h.onGround || h.d.air) {
        if (!h.d.air) {
          const tgt = B.nearest(h.x, h.y - 30, d.zipRange);
          if (!tgt) { setAnim(h, 'air_punch', d.stepTime); melee(B, h, 'light', d.range); return; }
          h.d.air = { tgt, n: 0, t: 0 }; h.d.hover = true; h.vy = 0;
          FX.line(h.x, h.y - 36, tgt.x, tgt.y - tgt.h / 2, '#14c8c8', 0.2);
          h.x = tgt.x - (tgt.x > h.x ? 1 : -1) * (tgt.w / 2 + 10); h.y = Math.min(B.gy, tgt.y - tgt.h / 2 + 32);
          h.face = tgt.x >= h.x ? 1 : -1;
          setAnim(h, 'zip', d.zipTime || 0.3); B.hitEnemy(tgt, 'medium', { h });
          return;
        }
        const a = h.d.air; a.n++; a.t = 0;
        const t = a.tgt && !a.tgt.dead ? a.tgt : B.nearest(h.x, h.y - 30, 90);
        if (a.n <= 3) { setAnim(h, 'air_punch', d.stepTime); if (t) B.hitEnemy(t, 'light', { h }); }
        else {
          // slow shoulder tap: he charges for a beat, then the electricity arcs through everyone in the group in front of him
          setAnim(h, 'tap', d.tapTime || 0.9); h.busy = d.tapTime || 0.9; a.t = 0; B.say(h, 'Hey', 1.0); h.d.tapQ = { t: d.tapCharge || 0.55, tgt: t, spark: 0 }; // 'Hey' in a speech bubble
        }
        return;
      }
      autoFace(B, h, 120);
      if (h.combo === 0) { /* the ground combo opens by yanking the closest enemy in */
        const pt = B.nearest(h.x, h.y - 30, d.pullRange || 260, { filter: e => !e.air && e.def.group !== 'boss' && !e.def.uninterruptible && Math.abs(e.x - h.x) > d.range + 14 });
        if (pt) { h.face = pt.x >= h.x ? 1 : -1; h.d.pullQ = { e: pt, t: 0 }; setAnim(h, 'zip', 0.3); h.comboT = 0; FX.line(h.x, h.y - 36, pt.x, pt.y - pt.h / 2, '#14c8c8', 0.25); return; }
      }
      const s = step(h) % 3; if (s === 2) h.combo = 0;
      setAnim(h, ['punch1', 'punch2', 'kick'][s], d.stepTime);
      melee(B, h, s === 2 ? 'medium' : 'light', d.range);
    },
    update(B, h, dt) {
      const a = h.d.air, q = h.d.tapQ, pq = h.d.pullQ;
      if (pq) {
        pq.t += dt; const e = pq.e;
        if (!e || e.dead || pq.t > 0.5 || h.ko) h.d.pullQ = null;
        else {
          const tx = h.x + h.face * (e.w / 2 + 30), dx = tx - e.x;
          if (Math.abs(dx) < 6) h.d.pullQ = null;
          else { let nx = e.x + Math.sign(dx) * Math.min(Math.abs(dx), 900 * dt); if (Math.sign(B.car.x - e.x) === Math.sign(nx - e.x)) { const lim = B.carEdge(e); nx = e.x < B.car.x ? Math.min(nx, lim) : Math.max(nx, lim); } e.x = nx; e.kbV = 0; e.blocked = 0.1; }
        }
      }
      if (q) {
        a && (a.t = 0); h.vy = 0; q.t -= dt; q.spark -= dt;
        const hx = h.x + h.face * 26, hy = h.y - 34;
        if (q.spark <= 0) { q.spark = 0.08; FX.spark(hx, hy, 'light'); FX.line(hx, hy, hx + h.face * (6 + Math.random() * 12), hy + (Math.random() - 0.5) * 18, '#8ff', 0.1); }
        if (q.t <= 0 || h.ko) {
          h.d.tapQ = null;
          if (!h.ko) {
            const f = h.face, R = h.def.tapRange || 220, group = B.enemies.filter(e => !e.dead && !e.hidden && (e.x - h.x) * f > -e.w && Math.abs(e.x - h.x) <= R).sort((p, r) => Math.abs(p.x - h.x) - Math.abs(r.x - h.x));
            let px = hx, py = hy;
            for (const e of group) {
              const ex = e.x, ey = e.y - e.h / 2, n = 5;
              let lx = px, ly = py; // jagged lightning from the last link to this enemy
              for (let i = 1; i <= n; i++) { const k = i / n, nx = px + (ex - px) * k, ny = py + (ey - py) * k + (i < n ? (Math.random() - 0.5) * 26 : 0); FX.line(lx, ly, nx, ny, i % 2 ? '#8ff' : '#fff', 0.35); lx = nx; ly = ny; }
              FX.ring(ex, ey, 26, '#14c8c8'); B.hitEnemy(e, e === group[0] ? 'heavy' : 'medium', { h });
              px = ex; py = ey;
            }
            FX.blip(300, 0.2);
          }
          h.d.air = null; h.d.hover = false;
        }
        return;
      }
      if (a) { a.t += dt; h.vy = 0; if (a.t > 1.2 || h.ko) { h.d.air = null; h.d.hover = false; } }
    },
    onSwapOut(B, h) { h.d.air = null; h.d.hover = false; h.d.tapQ = null; h.d.pullQ = null; }
  };

  function voxBlast(B, h, d, mult) { // the KA-BOOM cone (also borrowed by the Guardian)
        const f = h.face, R = d.blastRange, cx = h.x + f * 14, cy = h.y - 36, k = 0.6;
        for (const e of B.enemies) {
          if (e.dead || e.hidden) continue;
          const dx = (e.x - cx) * f; if (dx < -e.w / 2 || dx > R) continue;
          if (Math.abs((e.y - e.h / 2) - cy) <= 26 + Math.max(0, dx) * k + e.h / 2) B.hitEnemy(e, 'medium', Object.assign({ h }, mult != null ? { mult } : {}));
        }
        B.addProj({ x: cx, y: cy, vx: 0, vy: 0, friendly: true, kind: 'cone', life: 0.45, r: 0, pierce: true, onHit() {}, draw(ctx, p) {
          const a = Math.min(1, p.t / 0.12), fade = Math.max(0, 1 - p.t / 0.45); ctx.save(); ctx.translate(cx, cy); ctx.scale(f, 1);
          ctx.globalAlpha = 0.55 * fade; ctx.fillStyle = '#fd6'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * a, -(26 + R * a * k)); ctx.lineTo(R * a, 26 + R * a * k); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.8 * fade; ctx.strokeStyle = '#f84'; ctx.lineWidth = 3; ctx.stroke();
          ctx.globalAlpha = fade; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#300'; ctx.strokeText('KA-BOOM!', R * 0.55, -6); ctx.fillStyle = '#ff4'; ctx.fillText('KA-BOOM!', R * 0.55, -6); ctx.restore(); } });
        FX.blip(120, 0.25);
  }
  // ---- Michael Winslow: Rambo with sound effects. Six piercing sound-effect "bullets" (superlight, they pass through everything), then a wide cone "KA-BOOM!" (medium) ----
  H.vox = {
    // every press of the attack button fires ONE sound (like Rambo's gun); the 7th press is the KA-BOOM cone
    attack(B, h) { this.fire(B, h); },
    hold(B, h, dt) { if (h.busy <= 0) this.fire(B, h); },
    fire(B, h) {
      const d = h.def; autoFace(B, h, d.blastRange);
      h.d.vn = h.d.vn || 0; h.d.vIdle = 0;
      if (h.d.vn < 6) {
        const word = D.text.voxSounds[h.d.vn % D.text.voxSounds.length];
        setAnim(h, 'burst', d.burstTime); h.busy = d.burstTime; h.d.vn++;
        const sy = h.y - 38, sx = h.x + h.face * 18, spread = (Math.random() - 0.5) * 70;
        B.addProj({ x: sx, y: sy, vx: h.face * 560, vy: spread, friendly: true, kind: 'sound', tier: 'superlight', srcInfo: { h }, life: d.range / 560, r: 9, pierce: true, word,
          draw(ctx, p) { ctx.save(); ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#102'; ctx.strokeText(p.word, p.x, p.y); ctx.fillStyle = '#fe4'; ctx.fillText(p.word, p.x, p.y); ctx.restore(); } });
        FX.blip(900 + h.d.vn * 110, 0.03, 0.02);
      } else {
        h.d.vn = 0; setAnim(h, 'blast', d.blastTime); h.busy = d.blastTime;
        voxBlast(B, h, d, null);
      }
    },
    update(B, h, dt) { if (h.d.vn) { h.d.vIdle = (h.d.vIdle || 0) + dt; if (h.d.vIdle > 2.5) h.d.vn = 0; } },
    onSwapOut(B, h) { h.d.vn = 0; h.d.lockMove = false; }
  };

  // ---- Michael Scott: heartbeat ticks (faster when close) on every enemy; joke (light) on humans, 5 s cooldown ----
  H.mike = {
    attack(B, h) {
      if (h.cd > 0) return;
      h.cd = h.def.cooldown; setAnim(h, 'joke', 0.5);
      FX.say(h, B.pick(h.def.jokes), 1.8);
      for (const e of B.inRange(h.x, h.y - 30, h.def.jokeRange, { dy: 200 })) if (e.kinds.includes('human')) B.hitEnemy(e, h.def.jokeTier, { h });
      FX.ring(h.x, h.y - 40, h.def.jokeRange, '#ff0');
    },
    update(B, h, dt, active) {
      if (h.ko) return;
      const d = h.def;
      for (const e of B.enemies) {
        if (e.dead || e.hidden || !B.onScreen(e)) continue;
        e.st.beat = (e.st.beat || 0) + dt;
        const dist = Math.abs(e.x - h.x);
        const iv = dist <= d.beatArm ? d.beatEvery.arm : dist <= G.W / 2 ? d.beatEvery.half : d.beatEvery.screen;
        if (e.st.beat >= iv) { e.st.beat = 0; B.hitEnemy(e, d.beatTier, { h }); }
      }
    }
  };

  // ---- DJ Boo Boo: shout-outs (light to everything, good vs humans), rare banner heavy + one survivor retreats ----
  H.djbooboo = {
    attack(B, h) { if (h.cd > 0) return; this.shout(B, h, false); },
    shout(B, h, free) {
      const d = h.def;
      if (!free) h.cd = d.cooldown;
      setAnim(h, 'shout', 0.5);
      if (R() < d.bannerChance) {
        B.banner = { t: 0 };
        for (const e of B.enemies) if (!e.dead && !e.hidden && B.onScreen(e)) B.hitEnemy(e, 'heavy', { h, noBonus: true });
        const surv = B.alive().filter(e => e.def.group !== 'boss');
        if (surv.length) { const s = B.pick(surv); s.flee = 4; void 0; }
      } else {
        FX.say(h, B.pick(d.shouts), 1.6);
        for (const e of B.enemies) if (!e.dead && !e.hidden && B.onScreen(e)) B.hitEnemy(e, d.shoutTier, { h, good: d.good });
      }
      FX.ring(h.x, h.y - 40, 300, '#36f'); FX.blip(500, 0.1);
    }
  };

  // ---- Michael Scott Winslow (Dad): alternate folder swat (light, good vs animals, 3 s flee) and AI agents ----
  H.dad = {
    attack(B, h) {
      const d = h.def;
      h.d.step = ((h.d.step == null ? -1 : h.d.step) + 1) % 3; // folder slap -> shoulder check -> agent summon
      if (h.d.step === 1 && h.d.gOpt) { // Optimus's power: this shoulder check plows everything back, then he returns
        h.d.gOpt = false; autoFace(B, h, 200); setAnim(h, 'shoulder', 9); h.busy = 9; h.d.gdrive = { x0: h.x, dir: h.face, dist: 0, back: false }; FX.blip(200, 0.1); return;
      }
      if (h.d.step === 1) {
        autoFace(B, h, 120);
        setAnim(h, 'shoulder', d.shoulderTime || 0.45);
        h.x = Math.max(20, Math.min(B.W - 20, h.x + h.face * (d.shoulderLunge || 0)));
        const t = B.enemies.find(e => e.id === 'brothersean' && !e.dead && !e.hidden && B.onScreen(e) && Math.sign(e.x - h.x) === h.face && Math.abs(e.x - (h.x + h.face * 20)) < d.shoulderRange && Math.abs(e.y - h.y) < 150) /* Sean counts at any height, as long as he is level enough with the hero */ || B.nearest(h.x + h.face * 20, h.y - 30, d.shoulderRange, { face: h.face }); /* Brother Sean is checked first when he is in reach, so a closer husky cannot take the hit */
        if (t) { B.hitEnemy(t, d.shoulderTier, { h, good: d.shoulderGood }); void 0; FX.spark(t.x, t.y - t.h / 2, 'medium');  if (t.id === 'brothersean') { B.say(h, D.seanLines.checkHero, 3); t.st.checked = true; } }
        FX.blip(200, 0.06);
      } else if (h.d.step === 0) {
        autoFace(B, h, 120);
        setAnim(h, 'swat', d.swatTime || 0.45); h.d.swatFx = 0.3;
        const t = B.nearest(h.x + h.face * 20, h.y - 30, d.swatRange, { face: h.face });
        if (t) {
          B.hitEnemy(t, d.swatTier, { h, good: d.swatGood });
          if (!t.dead && t.def.group !== 'boss') { t.flee = D.staggerTime; t.windup = 0; void 0; }
        }
        FX.blip(260, 0.05);
        if (h.guardian && !h.isEcho) { h.d.swatN = (h.d.swatN || 0) + 1; if (h.d.swatN % D.guardian.everyNth === 0 && R() < D.guardian.chance) this.lottery(B, h); } /* every other folder swing is a lottery ticket */
      } else {
        setAnim(h, 'summon', d.summonTime || 0.45);
        const mine = B.agents.filter(a => a.owner === h.id);
        if (mine.length >= d.maxAgents) { void 0; return; }
        B.agents.push({ owner: h.id, x: h.x, y: h.y - 70 - R() * 30, t: 0, life: d.agentLife, zap: 0.4, mult: h.dmgMult, h });
        FX.puff(h.x, h.y - 60);
      }
    },
    onSwapOut(B, h) { h.d.gdrive = null; h.busy = 0; },
    // Guardian of the Multiverse (Amazon fight): a random hero's power per ticket
    lottery(B, h) {
      const G = D.guardian, pick = B.pick(['hauler', 'ace', 'commando', 'chompy', 'voltrunner', 'vox', 'mike']);
      FX.ring(h.x, h.y - 40, 60, D.heroes[pick].color); FX.blip(700, 0.15, 0.03);
      if (pick === 'hauler') h.d.gOpt = true;
      else if (pick === 'ace') { B.flybys = B.flybys || []; B.flybys.push({ t: 0, dir: h.face, mult: h.dmgMult * 0.5, h, done: false }); FX.blip(300, 0.4, 0.04); }
      else if (pick === 'commando') { for (const e of B.enemies) if (!e.dead && !e.hidden && e.air && e.def.group !== 'boss' && B.onScreen(e)) B.hitEnemy(e, 'heavy', { h, kill: true }); }
      else if (pick === 'chompy') { h.d.gGrow = G.growTime; h.dmgMult = G.growDmg; }
      else if (pick === 'voltrunner') {
        const f = h.face, group = B.enemies.filter(e => !e.dead && !e.hidden && (e.x - h.x) * f > -e.w && Math.abs(e.x - h.x) <= D.heroes.voltrunner.tapRange).sort((p, r) => Math.abs(p.x - h.x) - Math.abs(r.x - h.x));
        let px = h.x + f * 26, py = h.y - 34;
        for (const e of group) {
          const ex = e.x, ey = e.y - e.h / 2, n = 5; let lx = px, ly = py;
          for (let i = 1; i <= n; i++) { const k = i / n, nx = px + (ex - px) * k, ny = py + (ey - py) * k + (i < n ? (Math.random() - 0.5) * 26 : 0); FX.line(lx, ly, nx, ny, i % 2 ? '#8ff' : '#fff', 0.35); lx = nx; ly = ny; }
          FX.ring(ex, ey, 26, '#14c8c8'); B.hitEnemy(e, e === group[0] ? 'heavy' : 'medium', { h, mult: 0.5 * h.dmgMult }); px = ex; py = ey;
        }
        FX.blip(300, 0.2);
      }
      else if (pick === 'vox') { autoFace(B, h, 300); voxBlast(B, h, D.heroes.vox, 0.5 * h.dmgMult); }
      else if (pick === 'mike') { h.d.gStress = G.stressTime; h.d.gStressT = 0; }
    },
    update(B, h, dt) {
      if (h.d.swatFx > 0) h.d.swatFx -= dt;
      if (h.guardian && !h.isEcho) {
        const G = D.guardian; if (h.ko) h.d.gdrive = null;
        h.d.glow = true;
        if (h.d.gGrow > 0) { h.d.gGrow -= dt; if (h.d.gGrow <= 0) { h.d.gGrow = 0; h.dmgMult = 1; } }
        if (h.d.gStress > 0) { h.d.gStress -= dt; h.d.gStressT += dt; if (h.d.gStressT >= G.stressEvery) { h.d.gStressT = 0; for (const e of B.enemies) if (!e.dead && !e.hidden && B.onScreen(e)) B.hitEnemy(e, 'superlight', { h }); } }
        const dr = h.d.gdrive;
        if (dr) {
          h.busy = 9;
          if (!dr.back) { const st = 460 * dt; h.x = Math.max(10, Math.min(B.W - 10, h.x + dr.dir * st)); dr.dist += st; plow(B, h, dr.dir); if (dr.dist >= G.optimusDist || h.x <= 10 || h.x >= B.W - 10) dr.back = true; }
          else { const dir = Math.sign(dr.x0 - h.x); h.x += dir * 460 * dt; if (dir === 0 || Math.sign(dr.x0 - h.x) !== dir) { h.x = dr.x0; h.d.gdrive = null; h.busy = 0; } }
        }
      }
      if (h.isEcho || h.ko) return;
      const bx = B.heroBox(h);
      for (const e of B.enemies) if (!e.dead && e.def.mauls === 'dad' && e.x + e.w / 2 > bx.x1 && e.x - e.w / 2 < bx.x2 && e.y > bx.y1) { B.ko(h, 'husky'); setAnim(h, 'mauled'); break; }
    }
  };
  H.updateAgents = function (B, dt) {
    H.updateFlybys(B, dt);
    const d = D.heroes.dad;
    for (let i = B.agents.length - 1; i >= 0; i--) {
      const a = B.agents[i]; a.t += dt; a.zap -= dt;
      if (a.turnT > 0) { // turned by Boss Sean: goes straight for the DeLorean for a few seconds
        a.turnT -= dt;
        const hero = B.hero(), car = B.car, ht = false;
        const tx = ht ? hero.x : (a.x < car.x ? car.x - car.w / 2 : car.x + car.w / 2), ty = ht ? hero.y - 40 : B.gy - car.h / 2;
        const dx = tx - a.x, dy = ty - a.y, dist = Math.hypot(dx, dy), step = Math.min(dist, (d.agentSpeed || 90) * dt);
        if (dist > 0.5) { a.x += dx / dist * step; a.y += dy / dist * step; }
        if (a.zap <= 0 && dist < 34) {
          a.zap = d.agentEvery; FX.puff(tx, ty); FX.blip(200, 0.04);
          if (ht) hero.stun = Math.max(hero.stun, 0.5); else B.dmgCar('light', { half: true });
        }
        if (a.t >= a.life + 6) { B.agents.splice(i, 1); FX.puff(a.x, a.y + 20); }
        continue;
      }
      const tgt = B.nearest(a.x, a.y, 9999);
      // agents float (up, down or sideways) right up to their target and hit it in melee
      if (tgt) {
        const tx = tgt.x - Math.sign(tgt.x - a.x || 1) * Math.min(24, tgt.w / 2 + 8), ty = tgt.y - tgt.h / 2 - 16; // hover beside the target's upper body
        const dx = tx - a.x, dy = ty - a.y, dist = Math.hypot(dx, dy), step = Math.min(dist, (d.agentSpeed || 90) * dt);
        if (dist > 0.5) { a.x += dx / dist * step; a.y += dy / dist * step; }
        const reach = Math.hypot(tgt.x - a.x, (tgt.y - tgt.h / 2) - a.y) <= (d.agentReach || 40) + tgt.w / 2;
        if (a.zap <= 0 && reach) {
          a.zap = d.agentEvery;
          FX.puff(tgt.x, tgt.y - tgt.h / 2); FX.blip(300, 0.04);
          B.hitEnemy(tgt, tgt.kinds.includes('robot') ? d.agentRobotTier : d.agentTier, { h: a.h, mult: a.mult, noBonus: true });
        }
      }
      if (a.t >= a.life) { B.agents.splice(i, 1); FX.puff(a.x, a.y + 20); }
    }
  };
  H.drawAgents = function (ctx, B) {
    // (Dad's folder swat is drawn by his own swat sprite; nothing extra is drawn here)
    for (const a of B.agents) {
      if (Assets.has('agent')) Assets.draw(ctx, 'agent', a.x, a.y + 16, 32, a.t, { tint: a.turnT > 0 ? 'rgba(255,40,40,.55)' : null });
      else { ctx.fillStyle = '#6ff'; ctx.beginPath(); ctx.arc(a.x, a.y, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#033'; ctx.fillRect(a.x - 3, a.y - 2, 2, 2); ctx.fillRect(a.x + 1, a.y - 2, 2, 2); }
    }
    if (B.flybys) for (const f of B.flybys) {
      const k = f.t / 1.2, x = f.dir > 0 ? -80 + k * (B.W + 160) : B.W + 80 - k * (B.W + 160);
      if (Assets.has('fx_flyby_jet')) Assets.draw(ctx, 'fx_flyby_jet', x, 90, 40, f.t, { flip: f.dir < 0 });
      else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + f.dir * 30, 70); ctx.lineTo(x - f.dir * 30, 60); ctx.lineTo(x - f.dir * 30, 80); ctx.fill(); ctx.fillStyle = '#f80'; ctx.fillRect(x - f.dir * 40 - 6, 68, 12, 4); }
      if (f.t > 0.5 && f.t < 0.7) { ctx.fillStyle = 'rgba(255,255,255,' + (0.7 - (f.t - 0.5) * 3) + ')'; ctx.fillRect(0, 0, B.W, G.H); }
    }
    if (B.enemyFlybys) for (const f of B.enemyFlybys) { // Brother Sean's Air Force jet
      const k = Math.min(1, f.t / 1.2), x = f.dir > 0 ? -80 + k * (B.W + 160) : B.W + 80 - k * (B.W + 160);
      if (Assets.has('fx_flyby_jet')) Assets.draw(ctx, 'fx_flyby_jet', x, 90, 40, f.t, { flip: f.dir < 0 });
      else { ctx.fillStyle = '#ccd'; ctx.beginPath(); ctx.moveTo(x + f.dir * 30, 70); ctx.lineTo(x - f.dir * 30, 60); ctx.lineTo(x - f.dir * 30, 80); ctx.fill(); }
    }
    if (B.banner) {
      B.banner.t += 1 / 60;
      const t = B.banner.t; const x = B.W - t * 160;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 60, B.W, 20); ctx.fillStyle = '#ff3'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
      ctx.fillText(D.text.banner[0] + (t > 1.2 ? '      ' + D.text.banner[1] : ''), Math.max(20, x), 74);
      if (t > 4) B.banner = null;
    }
  };

  // ---- Claude: tendril grab+pull (20% reprogram robots), medium, 2 superlight, wind-up pull, heavy area slam; good vs robots ----
  H.claude = {
    attack(B, h) {
      const d = h.def; const s = step(h);
      if (s === 0) {
        const t = B.nearest(h.x, h.y - 30, d.grabRange);
        setAnim(h, 'grab', d.grabTime || 0.45);
        if (!t) { h.combo = 0; return; }
        h.face = t.x >= h.x ? 1 : -1;
        FX.line(h.x, h.y - 30, t.x, t.y - t.h / 2, '#e07a3a', 0.25);
        if (t.def.group !== 'boss' && t.weight <= 3) t.x = h.x + h.face * (20 + t.w / 2);
        h.d.grabbed = t;
        if (t.kinds.includes('robot') && t.def.group !== 'boss' && R() < d.reprogramChance && !h.isEcho) {
          h.combo = 0; this.reprogram(B, t); return;
        }
        // the medium hit on the grabbed enemy
        B.hitEnemy(t, 'medium', { h, good: d.good });
      } else if (s === 1 || s === 2) {
        setAnim(h, 'jab', d.jabTime || 0.34);
        const t = h.d.grabbed && !h.d.grabbed.dead ? h.d.grabbed : B.nearest(h.x, h.y - 30, d.range);
        if (t) B.hitEnemy(t, 'superlight', { h, good: d.good });
      } else {
        h.combo = 0; setAnim(h, 'windup', d.windup + 0.3); h.d.slamT = d.windup;
        for (const e of B.inRange(h.x, h.y - 30, d.pullRange, { dy: 80 })) if (e.def.group !== 'boss' && e.weight <= 3) e.x += Math.sign(h.x - e.x) * Math.min(Math.abs(h.x - e.x) - 20, 60);
      }
    },
    reprogram(B, t) {
      void 0;
      t.reprog = { shots: 3, t: 0.2 }; t.noBlock = true; t.invuln = true;
    },
    update(B, h, dt) {
      if (h.d.slamT > 0) {
        h.d.slamT -= dt;
        if (h.d.slamT <= 0) { setAnim(h, 'slam', h.def.slamTime || 0.45); for (const e of B.inRange(h.x, h.y - 30, h.def.slamRange, { dy: 80 })) B.hitEnemy(e, 'heavy', { h }); FX.ring(h.x, h.y - 10, h.def.slamRange, '#e07a3a'); FX.blip(90, 0.2); }
      }
    },
    onSwapOut(B, h) { h.d.slamT = 0; }
  };
  // reprogrammed robots fire 3 shots at their old allies, then break apart (called from Enemies update)
  H.updateReprogram = function (B, e, dt) {
    const r = e.reprog; r.t -= dt;
    if (r.t <= 0) {
      r.t = 0.35;
      if (r.shots-- > 0) {
        const tgt = B.nearest(e.x, e.y - e.h / 2, 9999, { filter: o => o !== e && !o.reprog });
        if (tgt) { FX.line(e.x, e.y - e.h / 2, tgt.x, tgt.y - tgt.h / 2, '#e07a3a', 0.2); B.hitEnemy(tgt, e.def.tier || 'light', { mult: 1 }); }
      } else { e.invuln = false; B.killEnemy(e); FX.boom(e.x, e.y - e.h / 2, 20); }
    }
  };

  // ---- animal forms (Wizard cat zap, Mordack tiger/rabbit/mongoose) ----
  H.animalAttack = function (B, h, pressed) {
    if (!pressed || h.busy > 0) return;
    const a = D.animals[h.animal];
    if (!a.canAttack && a.canAttack !== undefined) return;
    if (!a.tier) return;
    h.busy = 0.45;
    const list = B.inRange(h.x, h.y - 20, 50, { face: h.face, dy: 50 });
    for (const e of list) {
      if (e.id === 'sorcerer' && e.st.form && e.st.form !== 'wizard') {
        if (a.beats === e.st.form) { const ti = D.tierOrder.indexOf(a.tier) + 1; B.hitEnemy(e, D.tierOrder[Math.min(3, ti)], { h, noBonus: true }); }
        else { B.ko(h, 'wrong form'); return; }
      } else B.hitEnemy(e, a.tier, { h, good: ['animal'] }); // animal forms hit animals a tier harder
    }
  };
  // every non-hero is listed for drawing overlays in battle (none now)
  for (const id of D.heroOrder) if (!H[id]) H[id] = { attack() {} };
  return H;
})();
