# Coder notes: rule choices and how to test

## Testing
- Local: `node tools/serve.js` then open http://127.0.0.1:8080 (fetching manifest.json needs http).
- Debug panel: backtick key, or add `?debug=1` to the URL. Add collectibles, jump to any world, skip to the runner, win a round, beat the boss, set endgame flags.
- Headless: `node tools/sim.js 90 all` runs every world with a simple bot (catches runtime errors). `node --check js/*.js` syntax-checks.
- `G.step(n)` in the console runs n frames instantly.
- Art list: `node tools/build_manifest.js` regenerates manifest.json from js/data.js. Art agent records deliveries in art/delivered.json; anything missing draws as a labelled colored box.

## Rule choices (design doc ambiguous or silent)
- All numbers live in js/data.js (tiers, health, modes, waves, runner, unlocks, boss health, heroes, enemies, worlds, debris, text).
- First wave waits 8 s and bosses enter after 8 s (data: waves.firstWaveDelay, waves.bossDelay) so the Coupe is not killed at 10% before Dad can move. Tune freely.
- Dad's folder swat CAN kill (type-bonus section says a pigeon dies to one swat); survivors flee for 3 s and come back.
- D-JAYZ had no cast in the design doc: it uses the pop singer (common) and cup robot. Change `worlds.djayz.cast` to taste.
- Guests: any enemy whose guest types include the world type may guest, even if its home world is still locked (design: "in Donkey Kong you could still see a ghost"). Followers appear as guests (1 in 5 rule) in any non-closed world while their hero is in the squad.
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
