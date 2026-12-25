// Menus, scenes and the round flow: title -> slots/mode -> opening -> squad -> title card -> battle -> runner -> reveals -> squad...
window.Screens = (function () {
  const D = window.DATA;
  const S = {};
  let t = 0;
  function txt(ctx, s, x, y, size, col, align) { ctx.fillStyle = col || '#fff'; ctx.font = 'bold ' + (size || 12) + 'px monospace'; ctx.textAlign = align || 'center'; ctx.fillText(s, x, y); }
  function btn(ctx, x, y, w, h, label, opts) {
    opts = opts || {};
    const hit = !opts.disabled && Input.tapIn(x, y, w, h);
    ctx.fillStyle = opts.disabled ? '#333' : opts.on ? '#ffd23f' : (opts.col || '#2a2a48'); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = opts.on ? '#fff' : '#6a6aa0'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    txt(ctx, label, x + w / 2, y + h / 2 + 4, opts.size || 11, opts.on ? '#000' : opts.disabled ? '#777' : '#fff');
    if (hit) FX.blip(660, 0.04);
    return hit;
  }
  S.btn = btn; S.txt = txt;
  function go(name, arg) { G.scene = name; G.sceneT = 0; t = 0; S.wall0 = performance.now(); Input.reset(); if (S[name] && S[name].enter) S[name].enter(arg); }
  S.go = go;
  function bg(ctx) { const g = ctx.createLinearGradient(0, 0, 0, G.H); g.addColorStop(0, '#120828'); g.addColorStop(1, '#2a0f3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H); }
  function persist() { Save.saveCurrent(G.P); }

  // ---------- title ----------
  S.title = {
    frame(ctx, dt) {
      t += dt; Input.mode = 'menu';
      // ui_title has the logo painted in: anchor it at the top so the logo is never cropped, and skip the text title
      const art = Assets.drawFull(ctx, 'ui_title', G.W, G.H, null, 0, 0, null, [0, 0]);
      if (!art) {
        bg(ctx);
        // sunset grid
        ctx.strokeStyle = 'rgba(255,60,200,.4)'; for (let i = 0; i < 12; i++) { const y = 200 + i * i * 1.5 + (t * 20 % 12); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(G.W, y); ctx.stroke(); }
        ctx.fillStyle = '#ff7a30'; ctx.beginPath(); ctx.arc(G.W / 2, 200, 60, Math.PI, 0); ctx.fill();
      }
      if (!art) {
        txt(ctx, D.text.title, G.W / 2, 80, 30, '#ffd23f');
        txt(ctx, 'a Christmas time-jump brawler', G.W / 2, 100, 10, '#f9c');
      }
      const cur = Save.loadCurrent();
      let y = 200;
      if (cur && !cur.endgame.finished && btn(ctx, G.W / 2 - 90, y, 180, 28, 'CONTINUE (' + D.modes[cur.mode].name + ', ' + cur.total + ')')) { G.P = cur; go('squad'); }
      if (cur && !cur.endgame.finished) y += 34;
      if (btn(ctx, G.W / 2 - 90, y, 180, 28, 'NEW GAME')) go('mode');
      if (btn(ctx, G.W / 2 - 90, y + 34, 180, 28, 'LOAD SAVE')) go('slots', { mode: 'load', back: 'title' });
      if (!Save.storageOk) txt(ctx, 'Saving is blocked in this browser - progress lasts until you close it.', G.W / 2, G.H - 10, 8, '#f88');
    }
  };
  // ---------- mode ----------
  S.mode = {
    frame(ctx) {
      bg(ctx); txt(ctx, 'Choose a mode', G.W / 2, 60, 18, '#ffd23f');
      txt(ctx, 'Locked for this playthrough. Sets enemy toughness, car damage and runner speed.', G.W / 2, 80, 8, '#ccc');
      const ms = ['easy', 'medium', 'hard'];
      ms.forEach((m, i) => {
        const md = D.modes[m];
        if (btn(ctx, G.W / 2 - 240 + i * 165, 120, 150, 90, md.name.toUpperCase(), { size: 14 })) { G.P = Save.fresh(m); persist(); go('scene', { lines: D.text.opening, next: () => { G.P.seenOpening = true; persist(); go('squad'); } }); }
        txt(ctx, { easy: 'A relaxed ride', medium: 'The intended way', hard: 'For the brave' }[m] || '', G.W / 2 - 165 + i * 165, 228, 9, '#aaa');
      });
      if (btn(ctx, 10, 10, 60, 22, 'BACK')) go('title');
    }
  };
  // ---------- save slots ----------
  S.slots = {
    enter(a) { S.slots.a = a || { mode: 'load' }; },
    frame(ctx) {
      const a = S.slots.a; bg(ctx);
      txt(ctx, a.mode === 'save' ? 'Save to which slot?' : 'Load which save?', G.W / 2, 40, 16, '#ffd23f');
      for (let i = 0; i < 3; i++) {
        const info = Save.slotInfo(i), y = 70 + i * 74;
        const label = info ? ('Slot ' + (i + 1) + ': ' + D.modes[info.p.mode].name + '  |  ' + info.p.total + ' collected  |  ' + info.p.unlocked.length + ' heroes  |  ' + info.p.bossesBeaten.length + ' bosses') : 'Slot ' + (i + 1) + ': empty';
        if (btn(ctx, 40, y, G.W - 80, 56, label, { disabled: a.mode === 'load' && !info, size: 10 })) {
          if (a.mode === 'save') { Save.saveSlot(i, G.P); G.P.lastSlot = i; persist(); S.toast = 'Saved to slot ' + (i + 1); go(a.back || 'squad'); }
          else { G.P = Save.loadSlot(i); persist(); go('squad'); }
        }
        if (info) txt(ctx, new Date(info.when).toLocaleString() + '  -  next: ' + D.worlds[info.p.world].name, G.W / 2, y + 48, 8, '#aaa');
      }
      if (btn(ctx, 10, 10, 60, 22, 'BACK')) go(a.back || 'title');
    }
  };


  // ---------- typewriter: text types itself out quickly; it slows down on punctuation and lingers on "..." ----------
  const TW = { cache: {} };
  function twTimes(text) { // cumulative reveal time (s) before each character appears
    if (TW.cache[text]) return TW.cache[text];
    const ts = []; let t = 0;
    for (let i = 0; i < text.length; i++) {
      ts.push(t); const c = text[i], nx = text[i + 1], pv = text[i - 1];
      if (c === '.' && (nx === '.' || pv === '.')) t += 0.28;                 // each dot of an ellipsis hangs in the air
      else if (c === '.' || c === '!' || c === '?') t += (nx === '"' || nx === "'") ? 0.02 : 0.14;
      else if (c === ',' || c === ';' || c === ':' || c === '-') t += 0.07;
      else t += 0.018;
    }
    ts.push(t); return (TW.cache[text] = ts);
  }
  function twCount(text, t) { const ts = twTimes(text); let n = 0; while (n < text.length && ts[n] <= t) n++; return n; }
  function twDone(text, t) { return twCount(text, t) >= text.length; }
  // draws wrapped lines `ls` (from the full text) showing only the first n characters
  function twLines(ctx, ls, n, x, y0, lh, size, col) { let left = n; ls.forEach((l, k) => { const part = left > 0 ? l.slice(0, left) : ''; left -= l.length + 1; if (part) txt(ctx, part, x, y0 + k * lh, size, col, 'left'); }); }
  let twTick = 0;
  function twBlip(n) { if (n > twTick + 2) { FX.blip(520 + (n % 5) * 40, 0.012, 0.01); twTick = n; } if (n < twTick) twTick = n; }
  // ---------- story stage: the speakers' sprites stand over a darkened background; the current speaker is bright and bobbing ----------
  const STAGE_ALIAS = { 'Optimus': 'hauler', 'Optimus Prime': 'hauler', 'Maverick': 'ace', 'Rambo': 'commando', 'Bruce Leroy': 'glowfist', 'Leroy': 'glowfist', 'Pac-Man': 'chompy', 'Miles': 'voltrunner', 'Michael Winslow': 'vox', 'Michael Scott': 'mike', 'Claude': 'claude', 'DJ Boo Boo': 'djbooboo', 'Michael Scott Winslow': 'dad' };
  function stageKey(name) {
    if (name === 'Doc Brown') return { key: 'hero_docbrown_idle', h: 104 };
    if (name === 'Boss Sean' || name === '???') return { key: 'boss_bosssean_idle', h: 150 };
    const id = STAGE_ALIAS[name]; if (id && D.heroes[id]) return { key: D.heroes[id].sprite + '_idle', h: 104 };
    return null;
  }
  // cast = the distinct speakers of the scene (in order of first line); '???' is Boss Sean until he speaks under his own name
  function stageCast(lines) {
    const cast = [], seen = {};
    for (const l of lines) { let n = l[0]; if (n === '???') n = 'Boss Sean'; if (seen[n] || !stageKey(n)) continue; seen[n] = 1; cast.push(n); }
    return cast;
  }
  // Scenes with a *SLAM* line (the Amazon offices): the crowd is spread across the screen with no Boss Sean, on the slam everyone but the fighters is shoved into the DeLorean, then Sean walks on
  const STAY_ON_STAGE = ['Michael Scott Winslow', 'DJ Boo Boo', 'Claude'];
  function stageSlam(ctx, a, i, t, floorY, slamIdx) {
    const lines = a.lines, cur = lines[Math.min(i, lines.length - 1)], who = cur[0] === '???' ? 'Boss Sean' : cur[0];
    if (!a._cast) { const sp0 = stageCast(lines).filter(n => n !== 'Boss Sean' && STAY_ON_STAGE.indexOf(n) < 0); a._cast = STAY_ON_STAGE.concat(sp0); }
    const cast = a._cast, n = cast.length, margin = 56, sp = n > 1 ? (G.W - margin * 2) / (n - 1) : 0, sc = Math.min(1, sp / 62);
    const carX = (window.Battle && Battle.car && Battle.car.x) || G.W / 2;
    if (i === slamIdx && !a._slamSfx) { a._slamSfx = 1; FX.blip(70, 0.4, 0.06); }
    cast.forEach((nm, k) => {
      const sk = stageKey(nm); if (!sk) return;
      const leaving = STAY_ON_STAGE.indexOf(nm) < 0;
      let k2 = 0; if (leaving) { if (i > slamIdx) return; if (i === slamIdx) k2 = Math.min(1, t / 0.6); if (k2 >= 1) return; }
      const x0 = margin + k * sp, x = x0 + (carX - x0) * k2 * k2, on = who === nm || who === 'Everybody', bob = on ? Math.abs(Math.sin(t * 5)) * 3 : 0, h = (sk.h + (on ? 8 : 0)) * sc * (1 - k2 * 0.45);
      Assets.draw(ctx, sk.key, x, floorY - bob, h, t, { flip: !(x < carX), alpha: (on ? 1 : 0.6) * (1 - k2 * 0.8), tint: on ? null : 'rgba(0,0,20,.35)', fps: 6, label: nm, w: h * 0.5 });
    });
    if (i > slamIdx && cast.indexOf(who) >= 0 && STAY_ON_STAGE.indexOf(who) < 0) { // a speaker inside the DeLorean: shown over the car roof
      const sk = stageKey(who); if (sk) Assets.draw(ctx, sk.key, carX, floorY - 6 - Math.abs(Math.sin(t * 5)) * 3, sk.h * 0.7, t, { alpha: 0.85, fps: 6, label: who, w: 30 });
    }
    if (i > slamIdx) { // Boss Sean walks on from the right
      let named = false; for (let q = 0; q <= i && q < lines.length; q++) if (lines[q][0] === 'Boss Sean') named = true;
      const e = i === slamIdx + 1 ? Math.min(1, t / 0.8) : 1, ease = 1 - (1 - e) * (1 - e), x = (G.W + 70) + (G.W - 90 - (G.W + 70)) * ease, on = who === 'Boss Sean';
      const sk = stageKey('Boss Sean'), h = sk.h + (on ? 8 : 0);
      Assets.draw(ctx, sk.key, x, floorY - (on ? Math.abs(Math.sin(t * 5)) * 3 : 0), h, t, { flip: true, alpha: on ? 1 : 0.6, tint: !named ? '#000' : on ? null : 'rgba(0,0,20,.35)', fps: 6, label: 'Boss Sean', w: h * 0.5 });
    }
    if (i === slamIdx && t < 0.35) { ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - t / 0.35)).toFixed(2) + ')'; ctx.fillRect(0, 0, G.W, G.H); }
  }
  function stageDraw(ctx, a, i, t, floorY) {
    const lines = a.lines, cur = lines[Math.min(i, lines.length - 1)];
    if (a._slamIdx === undefined) a._slamIdx = lines.findIndex(l => l[0] === 'SFX' && /slam/i.test(l[1]));
    if (a._slamIdx >= 0) return stageSlam(ctx, a, i, t, floorY, a._slamIdx);
    if (!a._cast) a._cast = stageCast(lines);
    const cast = a._cast, who = cur[0] === '???' ? 'Boss Sean' : cur[0];
    let named = false; for (let k = 0; k <= i && k < lines.length; k++) if (lines[k][0] === 'Boss Sean') named = true;
    const boss = cast.indexOf('Boss Sean') >= 0, left = [], right = []; cast.filter(n => n !== 'Boss Sean').forEach((n, k) => (k % 2 ? right : left).push(n));
    const place = (n, x, faceRight) => {
      const sk = stageKey(n), on = who === n || who === 'Everybody', sil = n === 'Boss Sean' && !named;
      const bob = on ? Math.abs(Math.sin(t * 5)) * 3 : 0, h = sk.h + (on ? 8 : 0);
      Assets.draw(ctx, sk.key, x, floorY - bob, h, t, { flip: !faceRight, alpha: on ? 1 : 0.6, tint: sil ? '#000' : on ? null : 'rgba(0,0,20,.35)', fps: 6, label: n, w: h * 0.5 });
    };
    left.forEach((n, k) => place(n, 70 + k * 92, true));
    right.forEach((n, k) => place(n, G.W - 70 - (boss ? 120 : 0) - k * 92, false));
    if (boss) place('Boss Sean', G.W - 90, false);
  }
  // ---------- text scenes (opening / ending; placeholders until written) ----------
  S.scene = {
    enter(a) { S.scene.a = a; S.scene.i = 0; S.scene.ct = 0; S.scene.lt = 0; S.scene.li = 0; },
    frame(ctx, dt) {
      const a = S.scene.a; S.scene.ct += dt; Input.mode = 'menu';
      if (S.scene.li !== S.scene.i) { S.scene.li = S.scene.i; S.scene.lt = 0; } S.scene.lt += dt;
      if (!Assets.drawFull(ctx, a.art || 'ui_opening', G.W, G.H, 0.5)) bg(ctx);
      if (Array.isArray(a.lines[0])) { // dialogue: [speaker, line] pairs shown one at a time, previous line dimmed above
        const wrap = (s, w, size) => { ctx.font = 'bold ' + size + 'px monospace'; const out = []; let cur = ''; for (const wd of s.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; } out.push(cur); return out; };
        const i = Math.min(S.scene.i, a.lines.length - 1), cur = a.lines[i], col = D.text.speakerColors[cur[0]] || '#fff';
        ctx.fillStyle = 'rgba(0,0,12,.62)'; ctx.fillRect(0, 0, G.W, G.H);
        const fs = cur[1].length > 250 ? 12 : 14, lh = fs + 6, ls = wrap(cur[1], 560, fs), bh = 38 + ls.length * lh, by = G.H - 10 - bh;
        stageDraw(ctx, a, i, S.scene.ct, by - 2);
        if (i > 0) { const pv = a.lines[i - 1]; wrap(pv[0] + ': ' + pv[1], 560, 10).slice(0, 2).forEach((l, k) => txt(ctx, l, G.W / 2, 24 + k * 14, 10, '#888')); }
        ctx.fillStyle = 'rgba(0,0,0,.78)'; ctx.fillRect(G.W / 2 - 300, by, 600, bh); ctx.strokeStyle = col; ctx.strokeRect(G.W / 2 - 300 + 0.5, by + 0.5, 599, bh - 1);
        txt(ctx, cur[0].toUpperCase(), G.W / 2 - 284, by + 22, 13, col, 'left');
        const tn = twCount(cur[1], S.scene.lt); twBlip(tn); twLines(ctx, ls, tn, G.W / 2 - 284, by + 46, lh, fs, '#fff');
        S.scene.typing = tn < cur[1].length;
        txt(ctx, (i + 1) + ' / ' + a.lines.length, G.W / 2 + 284, by + bh - 8, 9, '#777', 'right');
      } else
      for (let i = 0; i <= S.scene.i && i < a.lines.length; i++) txt(ctx, a.lines[i], G.W / 2, 60 + i * 26, i === S.scene.i ? 13 : 11, i === S.scene.i ? '#fff' : '#999');
      if (!Array.isArray(a.lines[0])) txt(ctx, 'tap for the next line', G.W / 2, G.H - 14, 9, '#777');
      const shown = (performance.now() - S.wall0) / 1000 > 0.6;
      if (shown && btn(ctx, G.W - 80, 8, 70, 24, 'SKIP \u25b6\u25b6')) { a.next(); return; }
      if (shown && Input.keyPressed.Escape) { a.next(); return; }
      if (Input.taps.length || Input.btn.attack.pressed || Input.keyPressed.Enter || Input.keyPressed.Space) {
        if (S.scene.typing && Array.isArray(a.lines[0])) { S.scene.lt = 1e9; S.scene.typing = false; return; } // first tap finishes the line, the next one moves on
        S.scene.i++; if (S.scene.i >= a.lines.length) a.next();
      }
    }
  };
  // ---------- ending slideshow: a picture per slide with narration under it ----------
  S.ending = {
    enter() { S.ending.i = 0; S.ending.t = 0; S.ending.prev = null; Assets.preload(['ending_']); },
    frame(ctx, dt) {
      Input.mode = 'menu'; const E = S.ending, sl = D.text.endingSlides, cur = sl[E.i]; E.t += dt;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H);
      const ph = G.H - 64, pw = ph * 640 / 360, px = (G.W - pw) / 2;
      const drawPic = (key, alpha) => { ctx.save(); ctx.globalAlpha = alpha; const a = Assets.byKey[key]; if (a && a.ok) ctx.drawImage(a.img, 0, 0, a.frameW, a.frameH, Math.round(px), 0, Math.round(pw), Math.round(ph)); ctx.restore(); };
      const k = Math.min(1, E.t / 0.6);
      if (E.prev && k < 1) drawPic(E.prev.art, 1);
      drawPic(cur.art, E.prev && k < 1 ? k : 1);
      // narration strip
      ctx.fillStyle = '#000'; ctx.fillRect(0, ph, G.W, G.H - ph);
      const words = cur.text.split(' '); ctx.font = 'bold 13px monospace'; const lines = []; let c = '';
      for (const w of words) { const t2 = c ? c + ' ' + w : w; if (ctx.measureText(t2).width > G.W - 60 && c) { lines.push(c); c = w; } else c = t2; } lines.push(c);
      const tn = twCount(cur.text, Math.max(0, E.t - 0.4)); twBlip(tn); E.typing = tn < cur.text.length; let left = tn;
      lines.forEach((l, i) => { ctx.font = 'bold 13px monospace'; const wl = ctx.measureText(l).width, part = left > 0 ? l.slice(0, left) : ''; left -= l.length + 1; if (part) txt(ctx, part, G.W / 2 - wl / 2, ph + 24 + i * 18, 13, '#fff', 'left'); });
      if (cur.big && E.t > 1.2) { ctx.save(); ctx.globalAlpha = Math.min(1, (E.t - 1.2) / 0.8); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(px, ph / 2 - 34, pw, cur.sub ? 90 : 62); txt(ctx, cur.big.toUpperCase(), G.W / 2, ph / 2 + 12, 30, '#ffd23f'); if (cur.sub) txt(ctx, cur.sub.toUpperCase(), G.W / 2, ph / 2 + 44, 20, '#fff6b0'); ctx.restore(); }
      txt(ctx, (E.i + 1) + ' / ' + sl.length, G.W - 12, G.H - 8, 8, '#555', 'right');
      const shown = (performance.now() - S.wall0) / 1000 > 0.6;
      if (shown && btn(ctx, G.W - 80, 8, 70, 24, 'SKIP \u25b6\u25b6')) { go('title'); return; }
      if (E.t > 0.5 && (Input.taps.length || Input.btn.attack.pressed || Input.keyPressed.Enter || Input.keyPressed.Space)) {
        if (E.typing) { E.t = 1e4; E.typing = false; return; }
        if (E.i + 1 >= sl.length) { go('title'); return; }
        E.prev = cur; E.i++; E.t = 0;
      }
    }
  };
  // ---------- squad select (between rounds; save here) ----------
  // Michael Scott Winslow is only mandatory in his own three maps (D.endgameWorlds); everywhere else he is optional.
  S.dadMandatory = function (P) { return P.unlocked.includes('dad') && D.endgameWorlds.includes(P.world); };
  S.squad = {
    enter() {
      const P = G.P; Input.mode = 'menu'; Assets.refresh();
      const fixed = S.fixedSquad(P);
      S.squad.sel = fixed || P.squad.filter(id => P.unlocked.includes(id)).slice(0, 3);
      if (S.dadMandatory(P) && !S.squad.sel.includes('dad')) S.squad.sel = ['dad'].concat(S.squad.sel).slice(0, 3);
      for (const id of D.heroOrder) if (S.squad.sel.length < 3 && P.unlocked.includes(id) && !S.squad.sel.includes(id)) S.squad.sel.push(id);
    },
    frame(ctx, dt) {
      const P = G.P; bg(ctx); Input.mode = 'menu';
      const wd = D.worlds[P.world], fixed = S.fixedSquad(P);
      if (!fixed && S.dadMandatory(P) && !S.squad.sel.includes('dad')) { S.squad.sel.unshift('dad'); if (S.squad.sel.length > 3) S.squad.sel.length = 3; }
      txt(ctx, 'Pick your squad of three', G.W / 2, 22, 15, '#ffd23f');
      txt(ctx, 'Next: ' + (P.carBroken !== false ? 'the DeLorean is wrecked (10%)' : '') + '  |  Collected ' + P.total + ' (cart ' + P.carts + ', VHS ' + P.vhs + ')  |  ' + D.modes[P.mode].name, G.W / 2, 38, 8, '#aaa');
      const ids = D.heroOrder, cols = 5, cw = Math.min(96, (G.W - 40) / cols), ch = 66;
      ids.forEach((id, i) => {
        const own = id === 'dad', ri = own ? 2 : Math.floor(i / cols), ci = own ? 2 : i % cols; // 2 rows of 5, Michael Scott Winslow gets a row to himself
        const x = 20 + ci * cw + (G.W - 40 - cols * cw) / 2, y = 44 + ri * (ch + 4);
        const un = P.unlocked.includes(id), on = S.squad.sel.includes(id), hd = D.heroes[id];
        ctx.fillStyle = on ? '#ffd23f' : '#222'; ctx.fillRect(x, y, cw - 6, ch);
        if (un) {
          if (Assets.has(D.heroes[id].sprite + '_portrait')) Assets.draw(ctx, D.heroes[id].sprite + '_portrait', x + (cw - 6) / 2, y + 46, 40, 0, {});
          else { ctx.fillStyle = hd.color; ctx.fillRect(x + (cw - 6) / 2 - 18, y + 6, 36, 40); }
          if (hd.name.length > 13) { const pr = hd.name.split(' '), last = pr.pop(); txt(ctx, pr.join(' '), x + (cw - 6) / 2, y + 53, 7, on ? '#000' : '#fff'); txt(ctx, last, x + (cw - 6) / 2, y + 62, 7, on ? '#000' : '#fff'); }
          else txt(ctx, hd.name, x + (cw - 6) / 2, y + 60, 8, on ? '#000' : '#fff');
          if (on) txt(ctx, String(S.squad.sel.indexOf(id) + 1), x + 8, y + 12, 10, '#000');
          const locked = (id === 'dad' && S.dadMandatory(P)) || fixed;
          if (!locked && Input.tapIn(x, y, cw - 6, ch)) {
            if (on) S.squad.sel.splice(S.squad.sel.indexOf(id), 1);
            else if (S.squad.sel.length < 3) S.squad.sel.push(id);
            FX.blip(700, 0.03);
            if (!fixed) { P.squad = S.squad.sel.slice(); persist(); } // every change sticks
          }
        } else {
          if (Assets.has(D.heroes[id].sprite + '_silhouette')) Assets.draw(ctx, D.heroes[id].sprite + '_silhouette', x + (cw - 6) / 2, y + 50, 44, 0, {});
          else { ctx.fillStyle = '#000'; ctx.fillRect(x + (cw - 6) / 2 - 18, y + 6, 36, 40); }
          const u = D.unlocks.find(u => u.hero === id);
          txt(ctx, '???  ' + (u ? u.at : ''), x + (cw - 6) / 2, y + 60, 8, '#777');
        }
      });
      if (fixed) txt(ctx, 'The final squad is set.', G.W / 2, 292, 9, '#f9c');
      else if (S.dadMandatory(P)) txt(ctx, 'Michael Scott Winslow must be in the squad on his own maps.', G.W / 2, 292, 9, '#f9c');
      else { const nx = D.unlocks.find(u => !P.unlocked.includes(u.hero)); if (nx) txt(ctx, 'Next hero at ' + nx.at + ' collected', G.W / 2, 292, 9, '#9cf'); }
      const ready = S.squad.sel.length === 3 || (S.squad.sel.length > 0 && S.squad.sel.length === P.unlocked.length);
      if (btn(ctx, G.W - 170, G.H - 46, 150, 34, 'START \u25b6', { disabled: !ready, col: '#2a6a2a', size: 13 })) {
        P.squad = S.squad.sel.slice(); persist(); S.preloadRound(P, S.fixedSquad(P) || P.squad); go('card');
      }
      if (btn(ctx, 20, G.H - 46, 90, 34, 'SAVE')) { if (!fixed) { P.squad = S.squad.sel.slice(); persist(); } go('slots', { mode: 'save', back: 'squad' }); } // save the lineup as picked, not the old one
      if (btn(ctx, 120, G.H - 46, 90, 34, 'TITLE')) go('title');
      if (S.toast) { txt(ctx, S.toast, G.W / 2, G.H - 60, 10, '#6f6'); S.toastT = (S.toastT || 0) + dt; if (S.toastT > 2) { S.toast = null; S.toastT = 0; } }
    }
  };
  // load only what the next round needs: its card and background, the squad, the world's cast and boss, then the runner
  S.preloadRound = function (P, squad) {
    const w = P.world, wd = D.worlds[w], pre = ['titlecard_' + w, 'bg_' + w];
    for (const id of squad) pre.push(D.heroes[id].sprite + '_');
    for (const id of wd.cast) if (D.enemies[id]) pre.push(D.enemies[id].sprite + '_');
    if (wd.cast.some(id => id.startsWith('spook_'))) pre.push('enemy_spook_');
    if (wd.boss) pre.push(D.enemies[wd.boss].sprite + '_');
    if (squad.includes('dad')) pre.push('agent');
    if (squad.some(id => id === 'chompy')) pre.push('enemy_spook_');
    Assets.preload(pre).then(() => Assets.preload(['pickup_', 'sentry', 'portal', 'parked', 'road', 'speedlines', 'whiteout', 'crash', 'debris_']));
  };
  S.fixedSquad = function (P) { return P.world === 'amazon' ? ['dad', 'djbooboo', 'claude'] : null; };
  // ---------- title card ----------
  S.card = {
    frame(ctx, dt) {
      t += dt; const wd = D.worlds[G.P.world];
      if (D.text.worldIntros && D.text.worldIntros[G.P.world]) return S.startBattle(); // those rounds open with a dialogue pause and a bottom title instead
      if (!Assets.drawFull(ctx, 'titlecard_' + G.P.world, G.W, G.H, null, 0, 0, 'contain')) {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H);
        const parts = wd.card.split(', '), year = parts.pop();
        ctx.globalAlpha = Math.min(1, t * 1.5);
        txt(ctx, parts.join(', '), G.W / 2, G.H / 2 - 4, 20, '#fff');
        txt(ctx, year, G.W / 2, G.H / 2 + 24, 16, '#ffd23f');
        ctx.globalAlpha = 1;
      }
      const wall = (performance.now() - S.wall0) / 1000;
      if (wall > 2.5 || t > 2.5 || (wall > 0.3 && (Input.taps.length || Input.keyPressed.Enter || Input.btn.attack.pressed))) S.startBattle();
    }
  };
  S.startBattle = function () {
    const P = G.P;
    Battle.start(P, P.world, { squad: S.fixedSquad(P) || P.squad });
    const wi = D.text.worldIntros && D.text.worldIntros[P.world];
    if (wi) return go('worldintro', { lines: wi, next: () => { Battle.titleBanner = { text: D.worlds[P.world].card, until: Battle.t + 3.2, dur: 3.2 }; if (P.world === 'amazon') Battle.titleBanner2 = { text: D.guardian.title, until: Battle.t + 6.4, dur: 3.2 }; go('battle'); } });
    go('battle');
  };
  // ---------- pause before the action: the round's background and squad, frozen, with a line of dialogue (then the title banner pops up and the round starts) ----------
  S.worldintro = {
    enter(a) { S.worldintro.a = a; S.worldintro.i = 0; S.worldintro.t0 = performance.now(); },
    frame(ctx, dt) {
      const a = S.worldintro.a; Input.mode = 'menu'; Battle.draw(ctx);
      const cur = a.lines[S.worldintro.i], col = D.text.speakerColors[cur[0]] || '#fff';
      const wrap = (s, w, size) => { ctx.font = 'bold ' + size + 'px monospace'; const out = []; let c = ''; for (const wd of s.split(' ')) { const t2 = c ? c + ' ' + wd : wd; if (ctx.measureText(t2).width > w && c) { out.push(c); c = wd; } else c = t2; } out.push(c); return out; };
      const fs = cur[1].length > 250 ? 12 : 14, lh = fs + 6, ls = wrap(cur[1], 560, fs), bh = 38 + ls.length * lh, by = G.H - 10 - bh;
      ctx.fillStyle = 'rgba(0,0,12,.64)'; ctx.fillRect(0, 0, G.W, G.H); stageDraw(ctx, a, S.worldintro.i, (performance.now() - S.worldintro.t0) / 1000, by - 2);
      ctx.fillStyle = 'rgba(0,0,0,.78)'; ctx.fillRect(G.W / 2 - 300, by, 600, bh); ctx.strokeStyle = col; ctx.strokeRect(G.W / 2 - 300 + 0.5, by + 0.5, 599, bh - 1);
      txt(ctx, cur[0].toUpperCase(), G.W / 2 - 284, by + 22, 13, col, 'left');
      const wt = (performance.now() - S.worldintro.t0) / 1000, tn = twCount(cur[1], wt); twBlip(tn); twLines(ctx, ls, tn, G.W / 2 - 284, by + 46, lh, fs, '#fff'); S.worldintro.typing = tn < cur[1].length;
      if (a.lines.length > 1) txt(ctx, (S.worldintro.i + 1) + ' / ' + a.lines.length, G.W / 2 + 284, by + bh - 8, 9, '#777', 'right');
      if (btn(ctx, G.W - 70, 8, 62, 22, 'SKIP', { size: 10 }) || Input.keyPressed.Escape) { Input.taps.length = 0; return a.next(); }
      if ((performance.now() - S.worldintro.t0) / 1000 > 0.4 && (Input.taps.length || Input.keyPressed.Enter || Input.keyPressed.Space || Input.btn.attack.pressed)) {
        if (S.worldintro.typing) { S.worldintro.t0 = performance.now() - 1e7; S.worldintro.typing = false; return; }
        S.worldintro.i++; S.worldintro.t0 = performance.now(); if (S.worldintro.i >= a.lines.length) a.next(); }
    }
  };
  // ---------- battle ----------
  S.battle = {
    frame(ctx, dt) {
      Input.mode = 'battle';
      if (S.paused) { Battle.draw(ctx); return S.pauseMenu(ctx); }
      if (!Battle.tut && (Input.tapIn(G.W - 34, 0, 34, 26) || Input.keyPressed.Escape || Input.keyPressed.KeyP)) { S.paused = true; return; }
      if (!Battle.tut && Battle.active && !Battle.result && Battle.swapT <= 0 && !(Battle.hitStop > 0)) { const th = Battle.hero(); if (th && !th.isEcho && !Tutorial.seen(th.id)) { Battle.tut = { id: th.id, page: 0, age: 0 }; Tutorial.mark(th.id); } }
      if (Battle.tut) { // first-use hero tutorial: the fight is paused and the screen goes dark
        const tu = Battle.tut; tu.age += dt; Input.mode = 'menu'; Battle.draw(ctx); Tutorial.draw(ctx, tu, G.W, G.H, tu.age);
        if (tu.age > 0.4 && (Input.taps.length || Input.keyPressed.Enter || Input.keyPressed.Space || Input.keyPressed.KeyJ || Input.keyPressed.KeyK || Input.keyPressed.KeyL)) {
          FX.blip(660, 0.04); tu.page++; tu.age = 0.2; Input.reset();
          if (tu.page >= Tutorial.PAGES[tu.id].length) { Battle.tut = null; Input.mode = 'battle'; }
        }
        return;
      }
      Battle.update(dt); Battle.draw(ctx);
      if (Battle.result === 'win' && Battle.endT > (Battle.bossWorld ? 0.7 : 1.4)) S.roundWon();
      if (Battle.result === 'lose' && Battle.endT > 2.2) go('lost');
    }
  };
  S.pauseMenu = function (ctx) {
    Input.mode = 'menu';
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, G.W, G.H);
    txt(ctx, 'PAUSED', G.W / 2, 90, 20, '#ffd23f');
    if (btn(ctx, G.W / 2 - 80, 130, 160, 30, 'RESUME') || Input.keyPressed.Escape) S.paused = false;
    if (btn(ctx, G.W / 2 - 80, 170, 160, 30, 'QUIT TO TITLE')) { S.paused = false; Battle.active = false; go('title'); }
    txt(ctx, 'Quitting keeps your progress from before this round.', G.W / 2, 220, 8, '#aaa');
  };
  S.roundWon = function () {
    const P = G.P, wd = D.worlds[P.world];
    if (P.world === 'london') P.endgame.londonBeaten = true;
    if (P.world === 'stadium') P.endgame.stadiumBeaten = true; // no boss here: surviving until the DeLorean repairs clears it
    if (wd.boss) {
      if (!P.bossesBeaten.includes(wd.boss)) P.bossesBeaten.push(wd.boss);
      if (P.world === 'jersey') P.endgame.seanBeaten = true;
      if (P.world === 'jls') P.endgame.pigeonBeaten = true;
      if (P.world === 'amazon') { P.endgame.finished = true; persist(); Save.clearAuto(); return go('ending'); }
    }
    P.rounds++; persist();
    if (P.world === 'jls') return go('scene', { lines: D.text.pigeonBeaten, art: 'ui_ending', next: () => go('breather') });
    go('breather');
  };
  // ---------- break between a won round and the runner ----------
  S.breather = {
    enter() { S.breather.t = 0; },
    frame(ctx, dt) {
      const P = G.P; S.breather.t += dt; Input.mode = 'menu'; bg(ctx);
      txt(ctx, 'ENTERING THE HIGHWAY', G.W / 2, 64, 18, '#ffd23f');
      txt(ctx, 'TO THE DANGER ZONE', G.W / 2, 94, 18, '#ffd23f');
      txt(ctx, 'Ready?', G.W / 2, 128, 12, '#fff');
      txt(ctx, 'Collected so far: ' + P.total, G.W / 2, 150, 9, '#9cf');
      if (btn(ctx, G.W / 2 - 80, 190, 160, 40, 'READY \u25b6', { col: '#2a6a2a', size: 14 })) { Runner.start(P); go('runner'); }
    }
  };
  // ---------- lost: the DeLorean exploded -> back to the last save ----------
  S.lost = {
    frame(ctx, dt) {
      t += dt; Input.mode = 'menu';
      ctx.fillStyle = '#200'; ctx.fillRect(0, 0, G.W, G.H);
      txt(ctx, 'The DeLorean exploded!', G.W / 2, 100, 18, '#f66');
      const P = G.P, finalBoss = P.world === 'amazon' && Save.loadAuto();
      if (finalBoss) { // lost the final fight: straight back to the start of it (autosaved when the gate was reached)
        txt(ctx, 'Back to the final boss (autosave).', G.W / 2, 130, 10, '#fff');
        if (t > 0.8 && btn(ctx, G.W / 2 - 80, 170, 160, 32, 'TRY AGAIN')) { G.P = Save.loadAuto(); persist(); S.preloadRound(G.P, S.fixedSquad(G.P) || G.P.squad); go('card'); }
        return;
      }
      const has = P.lastSlot != null && Save.slotInfo(P.lastSlot);
      txt(ctx, has ? 'Going back to your last save (slot ' + (P.lastSlot + 1) + ').' : 'No save yet - starting over with the first three heroes.', G.W / 2, 130, 10, '#fff');
      if (t > 0.8 && btn(ctx, G.W / 2 - 80, 170, 160, 32, 'OK')) {
        if (has) G.P = Save.loadSlot(P.lastSlot); else { const m = P.mode; G.P = Save.fresh(m); G.P.seenOpening = true; }
        persist(); go('squad');
      }
    }
  };
  // ---------- runner ----------
  S.runner = {
    frame(ctx, dt) {
      Input.mode = 'runner';
      Runner.update(dt); Runner.draw(ctx); FX.update(dt);
      if (Runner.done) S.runDone();
    }
  };
  S.runDone = function () {
    const P = G.P, R = Runner;
    const before = P.total;
    P.carts += R.got.cart; P.vhs += R.got.vhs;
    P.total = P.carts * D.collectibleValue.cart + P.vhs * D.collectibleValue.vhs;
    P.world = R.result || R.randomWorld(P, false);
    P.carBroken = true;
    const newly = [];
    for (const u of D.unlocks) if (P.total >= u.at && !P.unlocked.includes(u.hero)) { P.unlocked.push(u.hero); newly.push(u.hero); }
    persist();
    if (R.gateHit) {
      // 5000 reached: no run results, no reveal, no squad select. Straight to the Amazon intro dialogue, then the fight.
      P.endgame.gateSeen = true; persist(); Save.saveAuto(P); // autosave for the final boss
      S.preloadRound(P, S.fixedSquad(P) || P.squad); return go('card'); // card -> Amazon intro dialogue -> fight
    }
    go('runresult', { before, newly, gate: R.gateHit });
  };
  S.runresult = {
    enter(a) { S.runresult.a = a; },
    frame(ctx, dt) {
      t += dt; const a = S.runresult.a, P = G.P; Input.mode = 'menu';
      if (a.gate) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, G.W, G.H); txt(ctx, 'The light fades...', G.W / 2, 120, 16, '#000'); }
      else { bg(ctx); txt(ctx, 'Time jump complete', G.W / 2, 60, 16, '#ffd23f'); }
      const col = a.gate ? '#000' : '#fff';
      txt(ctx, 'Cartridges +' + Runner.got.cart + '   VHS +' + Runner.got.vhs + '   Distance ' + Runner.score, G.W / 2, 150, 11, col);
      txt(ctx, 'Collected this playthrough: ' + a.before + ' \u2192 ' + P.total, G.W / 2, 172, 11, col);
      if (t > 0.8 && (btn(ctx, G.W / 2 - 70, 230, 140, 30, 'NEXT') || Input.keyPressed.Enter)) {
        if (a.newly.length) go('reveal', { list: a.newly.slice() }); else go('squad');
      }
    }
  };
  function crashName(o) { return o.type === 'debris' ? D.debris[o.id].name : o.type === 'sentry' ? 'the Terminator' : o.type === 'parked' ? 'the parked DeLorean' : o.type; }
  // ---------- unlock reveal: silhouette, then the name drops in one word at a time ----------
  S.reveal = {
    enter(a) { S.reveal.a = a; S.reveal.ct = 0; },
    frame(ctx, dt) {
      const a = S.reveal.a, id = a.list[0], hd = D.heroes[id]; S.reveal.ct += dt; const ct = S.reveal.ct;
      Input.mode = 'menu';
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H);
      txt(ctx, 'NEW HERO', G.W / 2, 40, 14, '#ffd23f');
      const showArt = ct > 1.2 + hd.words.length * 0.7;
      const k = showArt ? Assets.resolve(D.heroes[id].sprite, 'idle').key : D.heroes[id].sprite + '_silhouette';
      if (!showArt) { ctx.fillStyle = '#2a2a3a'; ctx.beginPath(); ctx.arc(G.W / 2, 160, 70, 0, 7); ctx.fill(); } // backdrop so the black silhouette reads
      const idleKey = Assets.resolve(D.heroes[id].sprite, 'idle').key;
      if (Assets.has(k)) Assets.draw(ctx, k, G.W / 2, 220, 120, ct, {});
      else if (!showArt && Assets.has(idleKey)) Assets.draw(ctx, idleKey, G.W / 2, 220, 120, 0, { tint: '#000' }); // no silhouette sheet yet: idle filled black
      else { ctx.fillStyle = showArt ? hd.color : '#222'; ctx.fillRect(G.W / 2 - 35, 100, 70, 120); ctx.strokeStyle = '#555'; ctx.strokeRect(G.W / 2 - 35, 100, 70, 120); }
      const n = Math.max(0, Math.min(hd.words.length, Math.floor((ct - 1.2) / 0.7) + 1));
      if (ct > 1.2) {
        const shown = hd.words.slice(0, n);
        const drop = ((ct - 1.2) % 0.7) / 0.7;
        shown.forEach((w, i) => { const last = i === n - 1 && n <= hd.words.length && ct - 1.2 < hd.words.length * 0.7; txt(ctx, w, G.W / 2 - (shown.length - 1) * 60 + i * 120, 260 - (last ? (1 - Math.min(1, drop * 2)) * 40 : 0), 22, '#fff'); });
      }
      if (showArt && ct > 2 + hd.words.length * 0.7) {
        txt(ctx, 'tap to continue', G.W / 2, G.H - 14, 9, '#777');
        if (Input.taps.length || Input.keyPressed.Enter) { a.list.shift(); const after = () => { if (a.list.length) go('reveal', a); else go('squad'); }; const j = D.text.joins && D.text.joins[id]; if (j) go('scene', { lines: j, next: after }); else after(); }
      }
    }
  };
  return S;
})();
