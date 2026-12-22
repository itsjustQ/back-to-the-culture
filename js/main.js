// Boot, canvas scaling, main loop.
window.G = { W: 640, H: 360, scene: 'boot', sceneT: 0, P: null };
(function () {
  const D = window.DATA;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let k = 1;
  function resize() {
    const cw = window.innerWidth, ch = window.innerHeight;
    G.H = D.physics.viewH;
    G.W = Math.round(Math.max(D.physics.minW, Math.min(D.physics.maxW, G.H * cw / ch)));
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.min(cw / G.W, ch / G.H);
    k = Math.max(1, Math.min(3, Math.round(scale * dpr)));
    canvas.width = G.W * k; canvas.height = G.H * k;
    const w = G.W * scale, h = G.H * scale;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    canvas.style.left = ((cw - w) / 2) + 'px'; canvas.style.top = ((ch - h) / 2) + 'px';
    Input.W = G.W; Input.H = G.H;
    Input.toVirtual = (x, y) => { const r = canvas.getBoundingClientRect(); return { x: (x - r.left) / r.width * G.W, y: (y - r.top) / r.height * G.H }; };
    if (window.Battle && Battle.active) { Battle.W = G.W; Battle.car.x = G.W / 2; }
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  resize();
  Input.attach(canvas);
  Debug.init();
  let last = performance.now();
  function loop(now) {
    if (now - last < 1000 / 62) { requestAnimationFrame(loop); return; } // cap at 60 fps (120 Hz phones)
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(dt);
    requestAnimationFrame(loop);
  }
  // G.step(n): run n frames instantly (debug / headless testing)
  G.step = function (n, dt) { for (let i = 0; i < (n || 1); i++) frame(dt || 1 / 60); };
  function frame(dt) {
    G.sceneT += dt;
    Input.update();
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, G.W, G.H);
    try {
      if (G.scene === 'boot') {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H);
        ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('Loading...', G.W / 2, G.H / 2);
      } else {
        const s = Screens[G.scene];
        if (s && s.frame) s.frame(ctx, dt);
      }
    } catch (err) { console.error(err); }
    Input.endFrame();
  }
  requestAnimationFrame(loop);
  Assets.init().then(() => { Screens.go('title'); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
