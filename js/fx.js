// Effects, floating numbers, speech bubbles, tiny WebAudio blips, drawing helpers.
window.FX = (function () {
  const list = [], bubbles = [];
  const tierColor = { superlight: '#fff', light: '#ffe060', medium: '#ff9a30', heavy: '#ff3030' };
  function spark(x, y, tier, bonus) { list.push({ type: 'spark', x, y, t: 0, life: 0.25, tier, bonus, key: 'fx_hit_' + tier }); }
  function text(x, y, s, color, life) { list.push({ type: 'text', x, y, s: String(s), color: color || '#fff', t: 0, life: life || 0.9 }); }
  function anim(x, y, key, h, life) { list.push({ type: 'anim', x, y, key, h: h || 96, t: 0, life: life || 0.8 }); } // plays a sprite strip once, anchored bottom-centre
  function boom(x, y, r) { list.push({ type: 'boom', x, y, r: r || 30, t: 0, life: 0.45 }); }
  function ring(x, y, r, color) { list.push({ type: 'ring', x, y, r, color: color || '#fff', t: 0, life: 0.35 }); }
  function line(x1, y1, x2, y2, color, life) { list.push({ type: 'line', x1, y1, x2, y2, color: color || '#fff', t: 0, life: life || 0.15 }); }
  function puff(x, y) { list.push({ type: 'puff', x, y, t: 0, life: 0.5 }); }
  // speech bubble attached to an object (o.x, o.y top via o.h) or a fixed point
  function say(o, s, life) {
    for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].o === o) bubbles.splice(i, 1);
    bubbles.push({ o, s, t: 0, life: life || 2 });
  }
  function update(dt) {
    for (let i = list.length - 1; i >= 0; i--) { const f = list[i]; f.t += dt; if (f.t >= f.life) list.splice(i, 1); }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t += dt; if (b.t >= b.life || (b.o && b.o.gone)) bubbles.splice(i, 1); }
  }
  function clear() { list.length = 0; bubbles.length = 0; }
  function draw(ctx) {
    for (const f of list) {
      const k = f.t / f.life;
      ctx.save();
      if (f.type === 'spark') {
        if (Assets.has(f.key)) Assets.draw(ctx, f.key, f.x, f.y + 10, 20, f.t, { fps: 16, once: true });
        else {
          ctx.strokeStyle = f.bonus ? '#0ff' : tierColor[f.tier]; ctx.lineWidth = 2;
          const r = 4 + k * ({ superlight: 6, light: 9, medium: 13, heavy: 18 }[f.tier] || 8);
          for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3 + f.x; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an) * r * 0.4, f.y + Math.sin(an) * r * 0.4); ctx.lineTo(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r); ctx.stroke(); }
        }
      } else if (f.type === 'text') {
        ctx.globalAlpha = 1 - k; ctx.fillStyle = f.color; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
        ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(f.s, f.x, f.y - k * 18); ctx.fillText(f.s, f.x, f.y - k * 18);
      } else if (f.type === 'boom') {
        ctx.globalAlpha = 1 - k; ctx.fillStyle = k < 0.3 ? '#fff' : '#ff8a20';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + k), 0, 7); ctx.fill();
      } else if (f.type === 'ring') {
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k + 4, 0, 7); ctx.stroke();
      } else if (f.type === 'line') {
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke();
      } else if (f.type === 'anim') {
        if (Assets.has(f.key)) { const n = (Assets.info(f.key) || {}).frames || 1; Assets.draw(ctx, f.key, f.x, f.y, f.h, 0, { frame: Math.min(n - 1, Math.floor(k * n)) }); }
      } else if (f.type === 'puff') {
        ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ccc';
        for (let a = 0; a < 5; a++) { ctx.beginPath(); ctx.arc(f.x + Math.cos(a * 1.3) * 12 * k, f.y - 20 + Math.sin(a * 1.3) * 12 * k, 8, 0, 7); ctx.fill(); }
      }
      ctx.restore();
    }
  }
  function drawBubbles(ctx, W) {
    for (const b of bubbles) {
      const x = b.o ? b.o.x : b.x, y = b.o ? (b.o.y - (b.o.h || 60) - 8) : b.y;
      bubble(ctx, x, y, b.s, W);
    }
  }
  function bubble(ctx, x, y, s, W) {
    ctx.save(); ctx.font = 'bold 9px monospace';
    // wrap long lines so the whole speech stays readable
    const words = String(s).split(' '), lines = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (cur && ctx.measureText(t).width > 190) { lines.push(cur); cur = wd; } else cur = t; }
    lines.push(cur);
    const w = Math.min(220, Math.max.apply(null, lines.map(l => ctx.measureText(l).width)) + 10), h = 6 + lines.length * 10;
    let bx = Math.max(2, Math.min((W || 640) - w - 2, x - w / 2)), by = Math.max(2, y - h);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
    ctx.fillRect(bx, by, w, h); ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);
    ctx.beginPath(); ctx.moveTo(x - 3, by + h); ctx.lineTo(x + 3, by + h); ctx.lineTo(x, by + h + 5); ctx.fill();
    ctx.fillStyle = '#000'; ctx.textAlign = 'center';
    lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, by + 11 + i * 10, w - 4));
    ctx.restore();
  }
  // tiny optional blips
  let ac = null;
  function blip(freq, dur, vol) {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.value = freq || 440; g.gain.value = vol || 0.03;
      o.connect(g); g.connect(ac.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (dur || 0.08)); o.stop(ac.currentTime + (dur || 0.08));
    } catch (e) {}
  }
  return { spark, anim, text, boom, ring, line, puff, say, update, clear, draw, drawBubbles, bubble, blip, tierColor };
})();
