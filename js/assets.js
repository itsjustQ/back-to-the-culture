// Sprite loader: reads manifest.json, then art/delivered.json (overrides frames/frameW/frameH).
// Anything not delivered or failing to load is drawn as a colored placeholder with a short label.
window.Assets = (function () {
  const byKey = {};   // key (file basename without .png) -> {file, frameW, frameH, frames, img, ok}
  let ready = false;
  function keyOf(file) { return file.replace(/^.*\//, '').replace(/\.png$/, ''); }
  async function getJSON(url) {
    try { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return null; return await r.json(); } catch (e) { return null; }
  }
  async function init() {
    const manifest = (await getJSON('manifest.json')) || {};
    for (const file in manifest) byKey[keyOf(file)] = Object.assign({ file }, manifest[file]);
    await refresh();
    // only the menu/HUD/effects/car art up front; everything else loads per round (preload) or on first use (lazy)
    await preload(k => /^(ui_|fx_|car_|hero_\w+_portrait|hero_\w+_silhouette)/.test(k));
    ready = true;
  }
  function load(a) {
    if (a.p) return a.p;
    a.p = new Promise(res => {
      const img = new Image();
      img.onload = () => {
        a.img = img; a.ok = true; ver++;
        a.frames = Math.max(1, a.frames || 1);
        if (!a.frameW) a.frameW = Math.floor(img.width / a.frames);
        if (!a.frameH) a.frameH = img.height;
        res();
      };
      img.onerror = () => { a.ok = false; res(); };
      img.src = a.file;
    });
    return a.p;
  }
  // preload every delivered asset whose key passes test (a function or an array of key prefixes)
  function preload(test) {
    const fn = typeof test === 'function' ? test : (k => test.some(p => k.startsWith(p)));
    const ps = [];
    for (const k in byKey) if (byKey[k].delivered && fn(k)) ps.push(load(byKey[k]));
    return Promise.all(ps);
  }
  // re-read delivered.json (new art shows up without a reload, e.g. between rounds)
  // art/delivered.json (Art agent) and art/delivered_script.json (script art agent: title cards, silhouette/dark/echo variants), same format
  async function refresh() {
    const lists = await Promise.all([getJSON('art/delivered.json'), getJSON('art/delivered_script.json'), getJSON('art/delivered_art2.json')]);
    for (const delivered of lists) for (const file in (delivered || {})) {
      const k = keyOf(file), a = byKey[k];
      if (a && a.delivered) continue;
      byKey[k] = Object.assign(a || { file }, delivered[file], { file, delivered: true });
      ver++;
    }
  }
  // ---- animation fallback: the closest delivered sheet for a character's animation ----
  // returns { key, fx } where fx is null, 'ko' (draw rotated), 'flash' (blink) or 'tint' (state shown by tint only)
  let ver = 0; const resCache = {};
  const STATE = { swapout: 'flash', swap_out: 'flash', recover: 'flash', ko: 'ko', knocked_out: 'ko', mauled: 'ko', death: 'ko', defeated: 'ko', pinned: 'tint', caged: 'tint', recaged: 'tint', locked: 'tint', flash: 'tint', stunned: 'tint', stun: 'tint', choked: 'tint', hurt: 'tint' };
  const MOVE = { walk: 1, move: 1, run: 1, fly: 1, drive: 1 };
  const JUMP = { jump_up: 1, jump_down: 1, jump: 1, fall: 1 };
  function delivered(k) { const a = byKey[k]; return !!(a && a.delivered && a.ok !== false); }
  function resolve(prefix, anim, main) {
    const ck = prefix + '|' + anim + '|' + (main || '') + '|' + ver;
    const c = resCache[ck]; if (c) return c;
    const p = prefix + '_';
    let chain;
    if (MOVE[anim]) chain = [anim, 'walk', 'move', 'idle'];
    else if (JUMP[anim]) chain = [anim, 'jump_up', 'idle', 'move'];
    else if (STATE[anim]) chain = [anim, 'idle', 'move'];
    else if (anim === 'idle') chain = ['idle', 'move', 'walk'];
    else chain = [anim, anim.replace(/[_]?\d+$/, ''), anim.replace(/_?(windup|wind_up|charge)$/, ''), 'attack', main, 'idle', 'move'];
    let key = null, fx = null;
    for (const a of chain) if (a && delivered(p + a)) { key = p + a; break; }
    if (!key) for (const k in byKey) if (k.startsWith(p) && delivered(k) && !/_(portrait|silhouette|dark|echo)$/.test(k)) { key = k; break; }
    if (key && key !== p + anim && STATE[anim]) fx = STATE[anim];
    const res = { key: key || p + anim, fx };
    for (const k in resCache) if (!k.endsWith('|' + ver)) delete resCache[k];
    resCache[ck] = res;
    return res;
  }
  function has(key) { const a = byKey[key]; if (a && a.delivered && !a.p) load(a); return !!(a && a.ok); }
  let scr = null; // one reusable scratch canvas (no per-frame allocation)
  function scratch(w, h) {
    if (!scr) scr = document.createElement('canvas');
    if (scr.width < w) scr.width = w; if (scr.height < h) scr.height = h;
    return scr;
  }
  function info(key) { return byKey[key]; }
  // draw anchored at bottom-center (x, y). h = target height in game px. t = time (s) for animation. fps default 8.
  // opts: flip, alpha, fps, frame (explicit), color, label, w (placeholder width), tint
  function draw(ctx, key, x, y, h, t, opts) {
    opts = opts || {};
    const a = byKey[key];
    if (a && a.delivered && !a.p) load(a);
    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha *= opts.alpha;
    if (a && a.ok) {
      const n = a.frames || 1;
      let f = opts.frame != null ? opts.frame : Math.floor((t || 0) * (opts.fps || 8));
      f = opts.once ? Math.min(f, n - 1) : ((f % n) + n) % n;
      const s = h / a.frameH, w = a.frameW * s;
      ctx.translate(Math.round(x), Math.round(y));
      if (opts.flip) ctx.scale(-1, 1);
      if (opts.rot) { ctx.translate(0, -h / 2); ctx.rotate(opts.rot); ctx.translate(0, h / 2); }
      if (opts.tint) { // tint only the sprite's own pixels: tint a copy of the frame on a scratch canvas, then draw that
        const sc = scratch(a.frameW, a.frameH), sx = sc.getContext('2d');
        sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, a.frameW, a.frameH);
        sx.drawImage(a.img, f * a.frameW, 0, a.frameW, a.frameH, 0, 0, a.frameW, a.frameH);
        sx.globalCompositeOperation = 'source-atop'; sx.fillStyle = opts.tint; sx.fillRect(0, 0, a.frameW, a.frameH);
        ctx.drawImage(sc, 0, 0, a.frameW, a.frameH, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h));
      } else ctx.drawImage(a.img, f * a.frameW, 0, a.frameW, a.frameH, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h));
    } else {
      const w = opts.w || h * 0.6;
      ctx.translate(Math.round(x), Math.round(y));
      ctx.fillStyle = opts.color || '#888';
      ctx.fillRect(Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h));
      if (opts.tint) { ctx.fillStyle = opts.tint; ctx.fillRect(Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h)); }
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(-w / 2) + 0.5, Math.round(-h) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
      // facing nub
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.fillRect(opts.flip ? Math.round(-w / 2) : Math.round(w / 2) - 3, Math.round(-h * 0.75), 3, 3);
      if (opts.label) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        ctx.fillText(opts.label.slice(0, 10), 0, Math.round(-h / 2) + 3);
      }
    }
    ctx.restore();
    return !!(a && a.ok);
  }
  // full-screen image (backgrounds, cards). Returns false if not delivered.
  // floor = [srcY, screenY]: line up the image's floor row (source px) with the screen's ground line
  function drawFull(ctx, key, W, H, alpha, ox, pad, fit, floor) {
    const a = byKey[key];
    if (a && a.delivered && !a.p) load(a);
    if (!(a && a.ok)) return false;
    ctx.save(); if (alpha != null) ctx.globalAlpha = alpha;
    // fit = 'contain': whole image visible, centered, black bars (title cards); default covers the screen, anchored at the bottom
    const s = (fit === 'contain' ? Math.min(W / a.frameW, H / a.frameH) : Math.max(W / a.frameW, H / a.frameH) * (1 + (pad || 0))), w = a.frameW * s, h = a.frameH * s;
    if (fit === 'contain') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    let y = fit === 'contain' ? (H - h) / 2 : H - h;
    if (floor) y = Math.min(0, floor[1] - floor[0] * h / a.frameH); // may rise above the bottom edge: the gap under the picture is filled below
    ctx.drawImage(a.img, 0, 0, a.frameW, a.frameH, Math.round((W - w) / 2 + (ox || 0)), Math.round(y), Math.round(w), Math.round(h));
    if (y + h < H - 0.5 && fit !== 'contain') { // picture raised above the bottom edge: stretch its last rows down to fill the gap
      const sx = 8, sy = Math.round(y + h) - 1, sh = Math.max(1, Math.round(8 * a.frameH / h));
      ctx.drawImage(a.img, 0, a.frameH - sh, a.frameW, sh, Math.round((W - w) / 2 + (ox || 0)), sy, Math.round(w), Math.ceil(H - sy));
    }
    ctx.restore();
    return true;
  }
  return { init, has, info, draw, drawFull, preload, refresh, resolve, get ready() { return ready; }, byKey };
})();
