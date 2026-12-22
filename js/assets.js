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
    const delivered = (await getJSON('art/delivered.json')) || {};
    for (const file in manifest) byKey[keyOf(file)] = Object.assign({ file }, manifest[file]);
    for (const file in delivered) {
      const k = keyOf(file);
      byKey[k] = Object.assign(byKey[k] || { file }, delivered[file], { file, delivered: true });
    }
    const loads = [];
    for (const k in byKey) {
      const a = byKey[k];
      if (!a.delivered) continue;
      loads.push(new Promise(res => {
        const img = new Image();
        img.onload = () => {
          a.img = img; a.ok = true;
          a.frames = Math.max(1, a.frames || 1);
          if (!a.frameW) a.frameW = Math.floor(img.width / a.frames);
          if (!a.frameH) a.frameH = img.height;
          res();
        };
        img.onerror = () => { a.ok = false; res(); };
        img.src = a.file;
      }));
    }
    await Promise.all(loads);
    ready = true;
  }
  function has(key) { const a = byKey[key]; return !!(a && a.ok); }
  function info(key) { return byKey[key]; }
  // draw anchored at bottom-center (x, y). h = target height in game px. t = time (s) for animation. fps default 8.
  // opts: flip, alpha, fps, frame (explicit), color, label, w (placeholder width), tint
  function draw(ctx, key, x, y, h, t, opts) {
    opts = opts || {};
    const a = byKey[key];
    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha *= opts.alpha;
    if (a && a.ok) {
      const n = a.frames || 1;
      let f = opts.frame != null ? opts.frame : Math.floor((t || 0) * (opts.fps || 8));
      f = opts.once ? Math.min(f, n - 1) : ((f % n) + n) % n;
      const s = h / a.frameH, w = a.frameW * s;
      ctx.translate(Math.round(x), Math.round(y));
      if (opts.flip) ctx.scale(-1, 1);
      ctx.drawImage(a.img, f * a.frameW, 0, a.frameW, a.frameH, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h));
      if (opts.tint) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = opts.tint; ctx.fillRect(-w / 2, -h, w, h); }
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
  function drawFull(ctx, key, W, H, alpha) {
    const a = byKey[key];
    if (!(a && a.ok)) return false;
    ctx.save(); if (alpha != null) ctx.globalAlpha = alpha;
    const s = Math.max(W / a.frameW, H / a.frameH), w = a.frameW * s, h = a.frameH * s;
    ctx.drawImage(a.img, 0, 0, a.frameW, a.frameH, (W - w) / 2, H - h, w, h);
    ctx.restore();
    return true;
  }
  return { init, has, info, draw, drawFull, get ready() { return ready; }, byKey };
})();
