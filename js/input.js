// Touch (joystick left, Attack/Jump/Swap right), mouse taps, keyboard (arrows/WASD, J attack, K jump, L swap).
window.Input = (function () {
  const I = {
    mode: 'menu',          // 'menu' | 'battle' | 'runner'
    moveX: 0, moveY: 0,
    btn: { attack: mk(), jump: mk(), swap: mk() },
    taps: [], swipes: [], keys: {}, keyPressed: {},
    joy: null,             // {id, bx, by, x, y}
    toVirtual: (cx, cy) => ({ x: cx, y: cy }),
    W: 640, H: 360
  };
  function mk() { return { down: false, pressed: false, ids: new Set(), kb: false }; }
  I.layout = function () {
    const W = I.W, H = I.H;
    return {
      attack: { x: W - 62, y: H - 62, r: 34, label: 'ATK' },
      jump: { x: W - 140, y: H - 40, r: 26, label: 'JUMP' },
      swap: { x: W - 50, y: H - 145, r: 24, label: 'SWAP' }
    };
  };
  const ptrs = {}; // pointerId -> {sx, sy, x, y, t, kind}
  let fsTried = false;
  function goFull() { // phones: fullscreen + landscape lock on the first touch (ignored where unsupported)
    if (fsTried || ev0()) return; fsTried = true;
    try { const d = document.documentElement, r = d.requestFullscreen || d.webkitRequestFullscreen; if (r) { const p = r.call(d); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }).catch(() => {}); } } catch (e) {}
  }
  function ev0() { return !('ontouchstart' in window) || document.fullscreenElement; }
  function onDown(ev) {
    ev.preventDefault(); goFull();
    const p = I.toVirtual(ev.clientX, ev.clientY);
    const rec = { sx: p.x, sy: p.y, x: p.x, y: p.y, t: performance.now(), kind: 'tap' };
    ptrs[ev.pointerId] = rec;
    if (I.mode === 'battle') {
      const L = I.layout();
      for (const k in L) {
        const b = L[k];
        if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 14) { rec.kind = 'btn'; rec.btn = k; const B = I.btn[k]; if (!B.down) B.pressed = true; B.ids.add(ev.pointerId); B.down = true; return; }
      }
      if (p.x < I.W * 0.5 && p.y > 60) { rec.kind = 'joy'; I.joy = { id: ev.pointerId, bx: p.x, by: p.y, x: p.x, y: p.y }; return; }
    }
    try { ev.target.setPointerCapture && ev.target.setPointerCapture(ev.pointerId); } catch (e) {}
  }
  function onMove(ev) {
    const rec = ptrs[ev.pointerId]; if (!rec) return;
    if (ev.pointerType === 'mouse' && ev.buttons === 0) { onUp(ev); return; } // release was missed
    const p = I.toVirtual(ev.clientX, ev.clientY); rec.x = p.x; rec.y = p.y;
    if (rec.kind === 'joy' && I.joy && I.joy.id === ev.pointerId) { I.joy.x = p.x; I.joy.y = p.y; }
    if (I.mode === 'runner' && rec.kind === 'tap') {
      const dx = p.x - rec.sx;
      if (Math.abs(dx) > 28) { I.swipes.push(dx > 0 ? 1 : -1); rec.kind = 'swiped'; }
    }
  }
  function onUp(ev) {
    const rec = ptrs[ev.pointerId]; delete ptrs[ev.pointerId]; if (!rec) return;
    if (rec.kind === 'btn') { const B = I.btn[rec.btn]; B.ids.delete(ev.pointerId); B.down = B.ids.size > 0 || B.kb; }
    else if (rec.kind === 'joy') { I.joy = null; }
    else if (rec.kind === 'tap') {
      if (I.mode === 'runner' && performance.now() - rec.t < 350) I.swipes.push(rec.x < I.W / 2 ? -1 : 1);
      I.taps.push({ x: rec.x, y: rec.y });
    }
  }
  const keyMap = { KeyJ: 'attack', KeyZ: 'attack', KeyK: 'jump', Space: 'jump', KeyX: 'jump', KeyL: 'swap', KeyC: 'swap' };
  function onKey(ev, down) {
    const c = ev.code;
    if (down && !I.keys[c]) I.keyPressed[c] = true;
    I.keys[c] = down;
    const b = keyMap[c];
    if (b) { const B = I.btn[b]; if (down && !B.down) B.pressed = true; B.kb = down; B.down = down || B.ids.size > 0; }
    if (down && I.mode === 'runner') {
      if (c === 'ArrowLeft' || c === 'KeyA') I.swipes.push(-1);
      if (c === 'ArrowRight' || c === 'KeyD') I.swipes.push(1);
    }
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(c)) ev.preventDefault();
  }
  I.attach = function (el) {
    el.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', e => onKey(e, true)); window.addEventListener('keyup', e => onKey(e, false));
    window.addEventListener('blur', () => { for (const k in I.btn) { I.btn[k].down = false; I.btn[k].ids.clear(); I.btn[k].kb = false; } I.joy = null; I.keys = {}; });
    el.addEventListener('contextmenu', e => e.preventDefault());
  };
  I.update = function () { // call once per frame before game update
    let mx = 0, my = 0;
    if (I.keys.ArrowLeft || I.keys.KeyA) mx -= 1;
    if (I.keys.ArrowRight || I.keys.KeyD) mx += 1;
    if (I.keys.ArrowUp || I.keys.KeyW) my -= 1;
    if (I.keys.ArrowDown || I.keys.KeyS) my += 1;
    if (I.joy) {
      const dx = I.joy.x - I.joy.bx, dy = I.joy.y - I.joy.by, R = 40;
      mx = Math.abs(dx) < 6 ? 0 : Math.max(-1, Math.min(1, dx / R));
      my = Math.max(-1, Math.min(1, dy / R));
    }
    I.moveX = mx; I.moveY = my;
    // buttons follow the fingers every frame: a finger that slides onto a button counts, one that slides off (or whose release got lost) lets go
    if (I.mode === 'battle') {
      const L = I.layout(), want = { attack: new Set(), jump: new Set(), swap: new Set() };
      for (const id in ptrs) {
        const rec = ptrs[id]; if (rec.kind === 'joy' || rec.kind === 'swiped') continue;
        let hit = null;
        for (const k in L) { const b = L[k]; if (Math.hypot(rec.x - b.x, rec.y - b.y) < b.r + 14) { hit = k; break; } }
        if (hit) { rec.kind = 'btn'; rec.btn = hit; want[hit].add(+id); }
        else if (rec.kind === 'btn') { rec.kind = 'tap-lost'; rec.btn = null; }
      }
      for (const k in want) { const B = I.btn[k]; if (!B.down && want[k].size) B.pressed = true; B.ids = want[k]; B.down = B.ids.size > 0 || B.kb; }
    }
  };
  I.endFrame = function () { // clear edge events
    for (const k in I.btn) I.btn[k].pressed = false;
    I.taps.length = 0; I.swipes.length = 0; I.keyPressed = {};
  };
  I.tapIn = function (x, y, w, h) {
    for (const t of I.taps) if (t.x >= x && t.x <= x + w && t.y >= y && t.y <= y + h) return true;
    return false;
  };
  I.reset = function () { for (const k in I.btn) { I.btn[k].pressed = false; } I.taps.length = 0; I.swipes.length = 0; };
  return I;
})();
