// First-use hero tutorials: the first time a hero is ever on the field, the battle pauses, the screen goes dark and a few pages explain what makes them tick.
window.Tutorial = (function () {
  const KEY = 'bttc_tut1';
  let seen = null;
  function load() { if (seen) return seen; try { seen = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { seen = {}; } return seen; }
  function mark(id) { load()[id] = 1; try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) { /* memory only */ } }
  // each hero: pages of [heading, text]
  const PAGES = {
    hauler: [
      ['WEIGHT', 'Every hero and enemy has a weight from 1 to 4. Weight 1 and 2 heroes are knocked out by a single bullet, weight 3 can take a few, and weight 4 shrugs bullets off completely. Optimus Prime is weight 4.'],
      ['COMBOS', 'Tap ATTACK again and again to chain a combo. Optimus fires three blaster shots, then transforms and plows through everything in front of him in a medium-damage spin. Wait too long between taps and the combo starts over.']
    ],
    ace: [
      ['COOLDOWNS', 'Some moves have to recharge before you can use them again. Maverick calls in a flyby that hits every enemy on screen for heavy damage, then he has to wait 20 seconds. His cooldown keeps counting down while he is benched, so swap him in when it is ready.']
    ],
    commando: [
      ['AUTOMATIC WEAPON', 'Rambo\'s machine gun is automatic: just hold ATTACK and he keeps firing. Fire long enough and he looses an explosive arrow.'],
      ['PASSIVE', 'Rambo takes down helicopters that get close to him, without ever touching them.']
    ],
    glowfist: [
      ['FIST OF GLOW', 'Bruce Leroy strings together four medium hits and a heavy glowing kick: a powerful combo. He catches bullets out of the air, so he ignores them without needing to be weight 4.']
    ],
    chompy: [
      ['POWER PELLET', 'Pac-Man\'s combo ends with a wind-up chomp that powers him up. Powered up he is weight 4, reaches farther and has a stronger combo (three medium hits and a heavy one). He is extra strong against monster enemies.'],
      ['GHOSTS', 'The ghosts from his own game knock Pac-Man out the moment they touch him. Powered up, he chases them away and eats them.'],
      ['ABSORB', 'While powered up, Pac-Man swallows cannonballs and bombs without getting knocked out.']
    ],
    voltrunner: [
      ['TWO COMBOS', 'Miles fights differently depending on where he starts. In the air he zips to the nearest enemy, throws three punches, then charges a slow shoulder tap that arcs lightning through the whole group. On the ground it is punch, punch, kick.'],
      ['GRAB', 'On the ground, his combo opens by pulling the closest enemy in to him before he starts punching and kicking.']
    ],
    vox: [
      ['SOUND EFFECTS', 'Every tap of ATTACK fires a sound-effect shot. Michael Winslow\'s shots pierce straight through every enemy in their path. The seventh tap is a wide KA-BOOM.']
    ],
    mike: [
      ['STRESS', 'Michael Scott passively damages every enemy near him, just by stressing them out. The closer they are, the faster they take damage.'],
      ['JOKES', 'ATTACK tells a joke that hurts every human nearby. It needs a few seconds to recharge.']
    ],
    claude: [
      ['ROBOT HUNTER', 'Claude has an advantage against robot enemies, and his grab has a chance to reprogram them so they stop fighting you.'],
      ['HALLUCINATION', 'Keep Claude in the battle too long and he starts hallucinating, acting at random. Swap him out before it sets in.']
    ],
    djbooboo: [
      ['CROSSFADE', 'When DJ Boo Boo swaps in, the hero he replaced sticks around for a few seconds at half power and does their combo one more time, whatever their cooldown.'],
      ['ONE LAST SHOUT', 'He also lets out one last attack when he swaps out.']
    ],
    dad: [
      ['THE FOLDER', 'Michael Scott Winslow\'s folder makes enemies it strikes run away for a little while. His moves go folder, shoulder check, then summon.'],
      ['AI AGENTS', 'He can summon AI agents that fight alongside him.']
    ]
  };
  const T = { PAGES };
  T.seen = id => !!load()[id] || !PAGES[id];
  T.mark = mark;
  T.reset = () => { seen = {}; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } };
  // the heading text above the pages: which hero, page n of N
  T.draw = function (ctx, tut, W, H, t) {
    const pages = PAGES[tut.id], pg = pages[tut.page], def = window.DATA.heroes[tut.id];
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, 0, W, H);
    const px = 90;
    Assets.draw(ctx, def.sprite + '_idle', px, H * 0.74, 150, t, {});
    ctx.textAlign = 'center'; ctx.font = 'bold 13px monospace'; ctx.fillStyle = '#ffd23f'; ctx.fillText(def.name.toUpperCase(), px, H * 0.74 + 22);
    const x0 = 170, x1 = W - 26, wMax = x1 - x0;
    ctx.textAlign = 'left'; ctx.font = 'bold 20px monospace'; ctx.fillStyle = '#ffd23f'; ctx.fillText(pg[0], x0, 84);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x0, 92, 60, 2);
    ctx.font = 'bold 13px monospace'; ctx.fillStyle = '#fff';
    const words = pg[1].split(' '); let line = '', y = 120;
    for (const w of words) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > wMax && line) { ctx.fillText(line, x0, y); y += 20; line = w; } else line = test; }
    if (line) ctx.fillText(line, x0, y);
    ctx.textAlign = 'center'; ctx.font = 'bold 11px monospace';
    ctx.fillStyle = Math.floor(t * 2) % 2 ? '#8cf' : '#fff';
    ctx.fillText((tut.page + 1 < pages.length ? 'TAP TO CONTINUE' : 'TAP TO FIGHT') + '   ' + (tut.page + 1) + '/' + pages.length, (x0 + x1) / 2, H - 24);
    ctx.restore();
  };
  return T;
})();
