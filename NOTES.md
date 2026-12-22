# Coder notes: rule choices and how to test

## Testing
- Local: `node tools/serve.js` then open http://127.0.0.1:8080 (fetching manifest.json needs http).
- Debug panel: backtick key, or add `?debug=1` to the URL. Add collectibles, jump to any world, skip to the runner, win a round, beat the boss, set endgame flags.
- Headless: `node tools/sim.js 90 all` runs every world with a simple bot (catches runtime errors). `node --check js/*.js` syntax-checks.
- `G.step(n)` in the console runs n frames instantly.
- Art list: `node tools/build_manifest.js` regenerates manifest.json from js/data.js. Art agent records deliveries in art/delivered.json; anything missing draws as a labelled colored box.

## Rule choices (design doc ambiguous or silent)
- All numbers live in js/data.js (tiers, health, modes, waves, runner, unlocks, boss health, heroes, enemies, worlds, debris, text).
- Dad's folder swat CAN kill (type-bonus section says a pigeon dies to one swat); survivors flee for 3 s and come back.
- D-JAYZ had no cast in the design doc: it uses the pop singer (common) and cup robot. Change `worlds.djayz.cast` to taste.
- Guests: any enemy whose guest types include the world type may guest, even if its home world is still locked (the design doc gives a guest-in-an-arcade-world example). Followers appear as guests (1 in 5 rule) in any non-closed world while their hero is in the squad.
- Hex King's bolt, the pop singer blast, the hotfix and World Eater hazards are "blast" projectiles: a hero in the way blocks them with no knockout. Cannon, bomb and bubble knock out any hero; bullets follow the 1/3/immune rule.
- Rivet's heavy melee "when enemies get super close" knocks out the hero (heroes have no health).
- Grimvald: stays a wizard (zaps) while your active hero is not an animal or is a cat; while you are tiger/rabbit/mongoose he takes the form set by his health (winged >60%, cobra 20-60%). Below 20% he vanishes for 10 s and returns at 60 hp as the dragon for good, saying "Did you miss me?". The wizard form has no car attack.
- Boss worlds: after the boss is beaten the Coupe escapes straight into the runner.
- Runner: mode sets only the starting speed; ramp and the 5,000 gate are the same in every mode (later rule wins over the coding prompt's earlier wording).
- Sentry crash -> random unlocked boss world; parked Coupe crash -> random unlocked non-boss world; neither picks Dad's endgame worlds.
- A "Continue" button keeps the running playthrough across browser restarts. Failing still goes back to the last manual save (or zero with the starters if never saved).
- Claude glitch (red, random moves/attacks) after 15 s on the field; swapping out and in resets it.
- DJ Boo Boo lockout band (51-80%) is shown on the condition bar when he is in the squad.

## Stubbed / simple
- Opening and ending scenes are placeholder text (data: text.opening / text.ending). The opening never names the ultimate hero.
- No audio beyond tiny optional beeps.

## Balance pass (Dec 22) - only to-tune knobs; confirmed rules untouched
Confirmed and unchanged: start 10%, +1%/s, damage tiers 3/7/15/32, mode car multipliers 0.5/0.75/1.0, star ranges, wave odds/half sizes/growth/costs.
Knobs (all in js/data.js):
| knob | Easy | Medium | Hard |
|---|---|---|---|
| modes.X.firstWave (s before first wave) | 12 | 12 | 10 |
| modes.X.walkMult (enemy movement speed) | 0.6 | 0.6 | 0.85 |
| modes.X.gapAdd (extra s between waves) | 3 | 5 | 2 |
| modes.X.sizeMult (non-mini half sizes) | 1.0 | 0.6 | 0.85 |
- waves.firstWaveGroups = swarm, squad (no elite or mini boss in a round's first wave).
- waves.bigRampTime = 45: elite and mini boss odds ramp from 0 to full over the first 45 s of a round.
- waves.bossDelay = 8 s before a boss walks in.
- Police car: speed 65, wrecks itself after one ram (blocked by a tier 4 hero it backs off and retries).
- Gangster/deputy fire every 3.2 s; guard soldier bursts 4 shots then rests 5 s; helicopter bursts 4 then rests 3.6 s.
- Fighter jets: 9 s between passes, jets in the same wave stagger their first pass by 1.8 s each, at most 2 jets alive (enemies.X.maxAlive), red warning arrow at the screen edge 1.5 s before a pass, slower bomb fall (bombGravity 200) with a landing shadow so it can be dodged or blocked (a blocking hero is knocked out, per the bomb rule).
- Carrier Medium after this: ~53% over 100 bot runs (was 32%); Easy carrier 95%.
Bot results (tools/balance.js, starters, 60 runs, total 0): Easy desert 100%, carrier 97%, forest 98%. Medium desert 95%, forest 62%, carrier 32% (carrier is the jets-vs-Ace-flyby puzzle; the bot is not smart about it). Hard desert ~23%.
- Title card auto-advances after 2.5 s by wall clock (works even if the tab is throttled); a tap skips it. Scenes have a SKIP button after the first line shows.

## Performance and art loading
- Main loop capped at 60 fps. Hot loops avoid per-frame arrays (platform tops, background gradients, runner sort in place).
- Art: at boot only ui_, fx_, car_, portraits and silhouettes load. Pressing START preloads that round's title card, background, squad heroes, world cast and boss, then the runner art. Anything else loads on first use (placeholder until then). The squad screen re-reads art/delivered.json, so new art shows without a reload.
- Backgrounds: either bg_<world>.png, or layers bg_<world>_far/_mid/_near.png (any subset; missing far falls back to bg_<world>). Layers shift with the hero's position for parallax (far 8 px, mid 20 px, near 36 px across the screen).

## QA round 1 (bugs 1-6)
- Waves: a group the world's own cast lacks no longer rolls (waves.guestGroupWeight = 0), so the cast dominates and guests are ~1 in 5 (tools/wavecount.js shows the share). Worlds with no own wave cast (Hexmoor: the crew is summoned) still use guests.
- Melee attack intervals (to-tune): Dale 2.5 s, Jen 2.2, Kane fighter 2.5, Spooklings 2.5, Ember 2.5, Squirrel 1.6, Pigeon 2, Cassette 2.2, Husky 2.2, Bike thief 2.2, Fangor 2.2, Ogrok 2.6, Floatbot 2.
- Brother Sean sends a husky every 7 s. Cup robot connects every 5 s. Pop singer every 7 s (plus its 3 s song).
- Wizard Mordrel waits 8 s at home before each zap (zapWait). Giant Boss Pigeon rests 7 s at the edge (restTime) and starts with that rest. Overseer rests 6 s; Crimson Leapers rest 2.5 s at the edge between darts. Boss Sean acts every 9 s.
- bossDelay by mode: Easy 15 s, Medium 15 s, Hard 10 s.
- modes.easy.sizeMult 0.6 (Easy reaches 4 stars late in a playthrough; full-size waves were unwinnable there).
- Fighter jets: one pass then fly home; at most 1 alive on Easy/Medium, 2 on Hard. Skyshriek: 2 passes, fire every 0.6 s, at most 1 alive (2 on Hard). Carrier adds 5 s between waves (worlds.carrier.gapAdd).
- Cache: index.html stamps ?v=<build> on every script/css (run node tools/bump.js before pushing), .nojekyll added, service worker fetches with no-cache.
- Bot sweep (sh tools/sweep.sh <mode> 30, owner hero in squad at its unlock total): Easy >= 83% on every world (most 100%). Medium: most worlds 70-100%; Valewick ~50%, Neo City ~50%, Jack London Square ~40-60%.
- Bug 5 (bosses die fast): not changed. Boss health is a confirmed number (250 etc.); fight length comes from hero damage. Easy to lengthen by raising DATA.bossHp if the user wants.

## QA round 2 balance (bugs 3, 4, 9, 10)
- modes.<mode>.pace stretches every enemy's attack/rest timers (rate, burstRest, every, spawnEvery, passWait, restTime, zapWait); bossPace does the same for bosses only. Easy pace 1.3. Medium pace 0.8, bossPace 1.3.
- Medium: sizeMult 0.8, gapAdd 4, plus modes.medium.worldSize (bigger waves in the worlds the bot found too easy).
- Pop singer: at most 3 alive on Easy (4 Medium, 6 Hard). Crimson Leaper rests 4 s. Overseer rests 9 s. Pigeon attacks every 3 s.
- Bot now stands between Mordrel/the wizard and the car during his potion combo, as the doc intends a player to.
- Sweep (30 runs): Easy 93-100% everywhere except Neo City ~77%. Medium: most worlds 50-100%, JLS ~30%.

## Doc audit Dec 22
Re-read design_doc.txt and coding_prompt.txt and checked them against data.js and the code. Every enemy's health tier, weight, group, kind tags, damage tier, home, guest types and followers match the doc. So do the boss health values, the hero kits, the DJ lockout band (51-80), the unlock thresholds, the star ranges, the wave odds, sizes, costs and gap, the knockout counts, and the runner and save rules. Fixes:
- Removed an invented spoken line ("Not the real Michael." from Boomer Vox). The doc lists every line and says there are no other hero lines for now.
- Bosses no longer "say" their name in a speech bubble when they arrive (the doc says no entrance lines). They get a name label instead.
- Vexmoor the Hex King's summon cooldown now uses normal wave timing (base gap + 0.5 s per cost point, plus the mode's wave-gap knob). It used to add an invented flat 4 s.
- Giant boss pigeon: his attempt to lift the car is now a wind-up, so a heavy hit cancels it (doc: "A heavy hit cancels any enemy that is charging up an attack").
- Kept on purpose: Volt Runner's "Hey." on the shoulder touch. The doc describes that move with the line.

## One data file per character
- js/data.js holds each hero, enemy and boss: display name (name/words), sprite prefix (sprite) and stats. Art files are <sprite>_<animation>.png. If sprite is not set, it defaults to hero_<id> / enemy_<id> / boss_<id>, which matches today's files.
- tools/build_manifest.js builds the art file names from sprite, so renaming a character or pointing it at a different sprite set needs no code change.
- Each character also has main (its main attack animation), which the animation fallback uses.

## Animation fallback (Assets.resolve)
- Attack, shot or special animation missing: tries the same name without its number, then without windup, then attack, then the character's main attack, then idle, then move.
- Jump or fall missing: jump_up, then idle.
- swapout or recover missing: idle, drawn blinking. ko or mauled missing: idle, drawn rotated (knocked over). pinned, caged, locked, flash or stunned missing: idle with that state's tint.
- move or walk missing: walk, then move, then idle.
- If none of those exist, any delivered sheet of that character is used. The labelled box is drawn only when the character has no art at all.
- art/delivered_script.json is merged the same way as art/delivered.json. Title cards draw art/titlecards/titlecard_<world>.png when delivered.

## Balance round 3 (bugs 3, 4, 9, 10, 11)
- Mode knobs, all to-tune:
  - easy: pace 1.3, bossPace 1.8.
  - medium: sizeMult 0.8, gapAdd 4, pace 1.05, bossPace 1.6, worldSize {desert 1.5, worldeater 1.4, hexmoor 1.4, factory 1.4, girders 1.6, starfield 1.6, harlem 1.5, maze 1.6, office 1.3, jersey 1.4, forest 0.7, gearhold 0.8, neocity 0.4, carrier 0.7}.
  - hard: firstWave 18, walkMult 0.75, gapAdd 3, sizeMult 0.65, pace 1.3, bossPace 1.8, plus a worldSize list for the toughest worlds.
  - bossDelay: Easy 15, Medium 25, Hard 25.
- Enemy limits: at most 2 pop singers on Easy, 3 on Medium and Hard (Boss Sean's summons respect the cap). At most 2 Crimson Leapers (1 on Hard). Overseer rests 12 s. Jets and Skyshriek: at most 1 alive in every mode.
- Bot sweeps (30 runs; tools/par.sh <mode> <runs> runs every world in parallel):
  - Easy: 93-100% everywhere except Neo City, 83-93%.
  - Medium: most worlds 60-100%. Neo City ~55%, carrier/forest/JLS 55-65%.
  - Hard: 20-100% everywhere. Neo City ~25%, Amazon ~30-50%.
- Bot changes: it jumps the Overseer's cage leap and stands between the wizard and the car, which the doc expects a player to do.

## Polish and art pass (Dec 22, evening)
- Heavy hits now shake the screen (4 px; 6 px when the car takes a heavy hit) and pause the battle for a 60 ms hit-stop (DATA.juice). Crossfade echoes don't trigger either.
- Car damage numbers have their own layer. They use art/effects/fx_digits.png when it is delivered (13 glyphs: 0-9 - % .; added to manifest.json) and plain text until then. When car art is delivered, the car flashes white on each hit.
- Title cards are drawn whole (letterboxed), so their text is never cropped on narrow or wide phones.
- Bosses now stand 150 px from the screen edge, clear of the joystick on the left and the buttons on the right.
- Neo City Easy: modes.easy.worldSize.neocity 0.7. Bot wins 90-100% with four different squads.
- Checked in-world: the new Volt Runner and Chompy sheets and portraits, and the Neo City title card. They draw at the right size and on the ground line.

## Backgrounds and redrawn heroes (Dec 22, late)
- All 18 world backgrounds are delivered and wired in. Each background is scaled to cover the screen, then lined up so the image's floor row (physics.bgFloor 312 by default; worlds.<id>.bgFloor overrides it) sits on the ground line at any phone width. Overrides: office 333, djayz 322, starfield 304.
- Checked at 560 and 779 wide: starfield, girders, amazon, djayz, maze, jersey and office. The ground line and HUD read fine in all of them. Known quirk: the Girders background paints its own girders; the game's jumpable platforms are still drawn as bars over it.
- Boomer Vox and Volt Runner looks were updated to cast.md. Every hero's look text now lives in js/data.js (heroes.<id>.look); tools/build_manifest.js reads it and manifest.json was regenerated. Vox's placeholder color is now charcoal.
- Committed the redrawn Vox and Volt Runner sheets and the script agent's silhouette and dark variants (including the new Vox and Volt Runner ones).
- Girders: the painted girders can't match the jumpable platforms at every width, because the background is scaled to fill the screen. So worlds.girders.platformAlpha = 0.3 draws the platform bars faint whenever bg_girders is delivered. Any world can set platformAlpha.
- Checked the other 11 worlds in battle at 844x390 (desert, carrier, forest, harlem, neocity, jls, gearhold, worldeater, hexmoor, valewick, factory). Heroes and the car stand on each painted floor, and the HUD reads clearly. No floor values needed changing.
- Boss art (idle, move, attack, hurt for the 9 bosses incl. Brother Sean) wired. 128 px sheets draw at enemies.<id>.drawH (hitboxes unchanged): Warlord Kane 96, Brother Sean 80, Giant Boss Pigeon 140, Boss Sean 90, Wizard Mordrel 90, Vexmoor 110, Overseer 96, Splat Titan 140. Missing intro/defeated/special sheets use the fallback chain (windup -> base move -> attack -> idle; defeated -> idle rotated). Checked each boss fight at 844x390: on the ground line, clear of the HUD once parked (they walk in past the controls).
- platformAlpha 0.3 also for neocity, gearhold and factory.

## Batch D enemies + entrances (Dec 22)
- Every enemy now has move/attack/hurt/defeated sheets; they resolve directly (no fallback needed). Bosses still fall back to idle + KO rotate for defeated until their sheets land.
- Design doc 805: "every enemy needs a spawn-in or arrival from the screen edge". Enemies play `<sprite>_intro` (mini bosses) for `DATA.entrance.intro` s, else `<sprite>_arrive` for `DATA.entrance.arrive` s after spawning, when delivered. Hurt/defeated override it.
- `boss_splat_piece` replaces the placeholder circles for Splat Titan's flying pieces.

## Final art wiring (Dec 22, ART DONE)
- Title: when `ui_title` (logo painted in) is delivered it is drawn anchored at the top and the text title is skipped; buttons keep their solid backing.
- Heroes: Claude walks with `roll` (`heroes.claude.walkAnim`), shows `glitch` once glitching (red tint only without that sheet); giant Chompy keeps `giant_heavy`/`grow`; Volt Runner `caged` while caged; `stun` when stunned; DJ Boo Boo `crossfade` on swap-out; Dad's agents drawn at native 32 px.
- Animal forms: `attack` while attacking and `ko` after a wrong-form match.
- Bosses: boss pigeon `drop` (0.5 s) after slamming the car, Splat Titan `drop` (0.8 s) when its pieces are dropped; `defeated` sheets for all 9 bosses.
- Fix: `approach()` sets move/idle every frame, which hid the boss pigeon's `fly`/`flap_off` and the overseer's `leap` sheets. Those phases now set their anim after moving.
