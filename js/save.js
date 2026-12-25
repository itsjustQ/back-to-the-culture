// 3 save slots in localStorage with an in-memory fallback if storage is blocked.
window.Save = (function () {
  const KEY = 'bttc_v1';
  let mem = null, ok = true;
  function readAll() {
    if (mem) return mem;
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { ok = false; }
    if (!d || typeof d !== 'object') d = {};
    if (!Array.isArray(d.slots) || d.slots.length !== 3) d.slots = [null, null, null];
    mem = d; return d;
  }
  function writeAll() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); ok = true; } catch (e) { ok = false; }
  }
  function fresh(mode) {
    return {
      mode: mode || 'easy', carts: 0, vhs: 0, total: 0,
      unlocked: window.DATA.starters.slice(), revealed: window.DATA.starters.slice(),
      bossesBeaten: [], endgame: { jerseyOpen: false, seanBeaten: false, stadiumBeaten: false, londonBeaten: false, pigeonBeaten: false, finished: false },
      squad: window.DATA.starters.slice(), world: window.DATA.startWorld, carBroken: true,
      lastSlot: null, rounds: 0, seenOpening: false
    };
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sanitize(p) {
    const f = fresh(p && p.mode);
    if (!p || typeof p !== 'object') return f;
    const out = Object.assign(f, p);
    out.endgame = Object.assign(fresh().endgame, p.endgame || {});
    if (!Array.isArray(out.unlocked)) out.unlocked = f.unlocked;
    for (const s of window.DATA.starters) if (!out.unlocked.includes(s)) out.unlocked.push(s);
    if (!window.DATA.worlds[out.world]) out.world = window.DATA.startWorld;
    return out;
  }
  return {
    fresh, clone,
    get storageOk() { readAll(); return ok; },
    slots() { return readAll().slots.map(s => s ? sanitize(s.p) && s : null); },
    slotInfo(i) { const s = readAll().slots[i]; return s ? { when: s.when, p: sanitize(s.p) } : null; },
    saveSlot(i, p) { readAll(); p.lastSlot = i; mem.slots[i] = { when: Date.now(), p: clone(p) }; writeAll(); },
    loadSlot(i) { const s = readAll().slots[i]; if (!s) return null; const p = sanitize(clone(s.p)); p.lastSlot = i; return p; },
    // the running playthrough, kept so closing the browser does not lose it (Continue on the title screen)
    saveCurrent(p) { readAll(); mem.current = clone(p); writeAll(); },
    loadCurrent() { const d = readAll(); return d.current ? sanitize(clone(d.current)) : null; },
    // autosave taken the moment the final boss is reached, so losing that fight restarts it instead of rolling back to an old slot
    saveAuto(p) { readAll(); mem.auto = clone(p); writeAll(); },
    loadAuto() { const d = readAll(); return d.auto ? sanitize(clone(d.auto)) : null; },
    clearAuto() { readAll(); delete mem.auto; writeAll(); },
    clearCurrent() { readAll(); delete mem.current; writeAll(); }
  };
})();
