# Back to the Culture: handover

This is a plain HTML/CSS/JS canvas game. There is no build step, no frameworks and no CDNs. GitHub Pages serves the repo root (main branch).

## File layout

```
index.html            loads the scripts in order (data -> assets -> input -> save -> fx -> heroes -> enemies -> bosses -> battle -> runner -> screens -> debug -> main)
css/style.css         pixelated canvas, "rotate your phone" overlay, debug panel
js/data.js            EVERY number, name, sprite prefix and line: heroes, enemies, bosses, worlds, modes, waves, runner, text
js/assets.js          sprite loader (manifest + delivered lists), lazy loading, animation fallback (Assets.resolve), backgrounds
js/input.js           touch joystick and buttons, keyboard (arrows/WASD, J attack, K jump, L swap)
js/save.js            3 save slots + autosave in localStorage (key bttc_v1), in-memory fallback
js/fx.js              sparks, text, speech bubbles, beeps
js/heroes.js          the 11 hero kits
js/enemies.js         enemy behaviours (by "beh" name in data.js)
js/bosses.js          bosses and special mini bosses
js/battle.js          the brawl: waves, car condition, hits, knockouts, drawing, HUD
js/runner.js          time-jump runner (three lanes)
js/screens.js         title, mode, slots, story scenes, squad select, title card, round results, reveal
js/debug.js           debug panel
js/main.js            screen scaling, 60 fps loop, service worker registration
manifest.json         full art list (generated, see below)
art/                  delivered art (owned by the art agents) + art/delivered*.json
icons/, manifest.webmanifest, sw.js   installable app (network-first service worker)
tools/                local server, art and test tools (below)
NOTES.md              every rule choice and tuning decision, with dates
```

## Run it locally

```
node tools/serve.js        # http://127.0.0.1:8080  (optional port: node tools/serve.js 8081)
```

Open the page in a browser and make the window landscape. The service worker caches files. If a page shows old code while the server is down, start the server and reload.

## Debug panel

Press the backtick key (`) or open the page with `?debug=1`. The panel can:
- add +10 cartridges or +10 VHS, or set the total to 355 (everything unlocked)
- go to a chosen world
- skip to the runner
- win the round, set the car to 99%, kill all enemies or beat the boss
- set the endgame flags

From the browser console, `G.step(n)` runs n frames instantly. This is handy when the tab is in the background.

## Tuning (js/data.js)

Everything lives in `window.DATA`. The main groups:
- **Damage and health:** `dmg` (3/7/15/32), `hpTiers`, `bossHp`.
- **Modes:** `modes.easy|medium|hard`:
  - `carMult` (doc numbers) and `stars` (star range).
  - `firstWave` (seconds before the first wave), `gapAdd` (extra seconds between waves), `sizeMult` (wave size).
  - `pace` and `bossPace` (stretch the enemies' and bosses' attack timers).
  - `worldSize` (per-world wave size).
- **Waves:** odds, half sizes, growth per star, costs, gap, guest chance, `bossDelay`.
- **Heroes:** `heroes.<id>` holds the name, the reveal words, `look` (art description), `sprite` (file prefix), `main` (main attack animation) and the kit numbers.
- **Enemies and bosses:** `enemies.<id>` holds the name, `sprite`, health tier, weight, group, home world, guest types, `follows`, behaviour (`beh`), damage tier, timers, `maxAlive`, and `drawH` (draw height for big sprites).
- **Worlds:** `worlds.<id>` holds the title card text, type, owner, cast, boss, `bgFloor` (where the background's floor row sits), `platformAlpha`, `gapAdd` and debris.
- **Text:** `text` holds every spoken line, word for word from the design doc.
- **Runner:** `runner` holds the speed ramp, the 5000 gate and the pickup odds.

To rename a character, change `name` (and `words` for heroes) in data.js. No code change is needed.

## Art: adding or swapping a sprite

- File names are `<sprite>_<animation>.png`, for example `art/heroes/hero_hauler_idle.png`.
- A sheet is one row of frames. Its size must be exactly `frames × frameW` by `frameH`.
- `manifest.json` lists every asset the game knows about. Regenerate it after changing data.js names or looks:
  `node tools/build_manifest.js`
- Art becomes "delivered" when it is listed in `art/delivered.json`, `art/delivered_script.json` or `art/delivered_art2.json`. All three use the same format:
  `{ "art/heroes/hero_x_idle.png": { "frames": 4, "frameW": 64, "frameH": 64, "status": "done" } }`
  The loader merges all three. Anything not delivered is drawn as a labelled placeholder box.
- To swap a character's whole sprite set, point `sprite` in data.js at the new prefix.
- If an animation is missing, the closest delivered one is used (attack -> main attack -> idle; jump -> idle; ko/swap/pinned -> idle with an effect; walk -> move -> idle).
- Check every delivered sheet's size and file: `node tools/check_art.js`
- Backgrounds can be `bg_<world>.png` or the parallax layers `bg_<world>_far/_mid/_near.png`. Title cards are `titlecard_<world>.png`.

## Before every push

```
node tools/bump.js         # stamps ?v=<build> on the script/css tags so phones never mix old and new files
for f in js/*.js; do node --check $f; done
node tools/sim.js 10 all   # must print "no errors"
```

## Test and balance tools

- `node tools/sim.js <runs> all`: runs a simple bot through every world and the runner, and reports runtime errors.
- `node tools/balance.js <world> <mode> <total> <runs> [squad,comma]`: bot win rate for one world, plus what damaged the car.
- `sh tools/par.sh <mode> <runs>`: every world at its unlock total with its owner hero in the squad, run in parallel.
- `sh tools/sweep.sh <mode> <runs>`: the same sweep, one world at a time.
- `node tools/wavecount.js <world> <mode> <total> [squad]`: rolls 200 waves and shows the enemy mix and the guest share.
- `node tools/check_art.js`: checks every delivered sheet (file exists, it is a PNG, its size matches the delivered list).
- `node tools/make_icons.js`: regenerates the app icons.
