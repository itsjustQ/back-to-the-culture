// node tools/build_manifest.js  -> writes manifest.json (the full art list) from js/data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = {};
eval(fs.readFileSync(path.join(root, 'js/data.js'), 'utf8'));
const D = window.DATA;
const out = {};
function add(file, description, frameW, frameH, frames) { out[file] = { description, frameW, frameH, frames }; }

// ---- heroes ----
const heroLooks = {
  hauler: 'Haulbot Max: big boxy robot, forest-green and orange plating, yellow visor, a smokestack on each shoulder',
  ace: 'Ace Calloway: jet pilot, orange flight suit, white scarf, mirrored aviator visor up on a silver helmet',
  commando: 'Sgt. Brick Stone: burly commando, tan sleeveless vest, camo boonie hat, buzz cut, stubble, belt-fed machine gun, compound bow',
  glowfist: 'Golden Dee: young martial artist, white gi, red sash, high-top fade, constant gold aura',
  chompy: 'Chompy: round purple blob, stubby legs, huge toothy grin, tiny arms',
  voltrunner: 'Volt Runner: teen parkour hero, black-and-teal hoodie with lightning stripe, teal goggles, glowing electric gloves',
  vox: 'Boomer Vox: sound-effects comedian, purple tracksuit, big afro, microphone',
  mike: "Manager Mike: awkward office manager, gray suit, loud yellow tie, WORLD'S OKAYEST BOSS mug",
  djbooboo: 'DJ Boo Boo: as in the design doc and his reference pictures',
  dad: 'Michael Scott Winslow (Dad): as in the design doc and his reference pictures',
  claude: 'Claude: rolling orange starburst blob with stretchy tendrils'
};
const heroMoves = {
  hauler: [['shot1', 'blaster shot pose 1', 4], ['shot2', 'blaster shot pose 2', 4], ['shot3', 'blaster shot pose 3', 4], ['transform', 'transform into green semi-truck cab', 6], ['truck', 'truck form driving', 4], ['spin', 'truck spin-out hit', 6], ['transform_back', 'transform back to robot', 6]],
  ace: [['callin', 'call-in pose (radio to jet)', 6], ['ready', 'cooldown ready glow', 4]],
  commando: [['gun', 'belt-fed machine gun burst', 4], ['bow', 'bow draw and explosive arrow release', 6], ['helikill', 'instant helicopter kill leap/grab', 6]],
  glowfist: [['hit1', 'melee hit 1', 4], ['hit2', 'melee hit 2', 4], ['hit3', 'melee hit 3', 4], ['hit4', 'melee hit 4', 4], ['kick', 'glowing kick', 6], ['catch', 'catches bullet in teeth', 4], ['stun', 'stunned pose (3 s)', 4]],
  chompy: [['hit1', 'light hit 1', 4], ['hit2', 'light hit 2', 4], ['windup', 'wind-up medium hit', 6], ['grow', 'eats Mega Snack and grows', 6], ['giant_idle', 'giant idle', 4], ['giant_walk', 'giant walk', 6], ['giant_hit', 'giant medium hit', 4], ['giant_heavy', 'giant heavy hit', 6], ['shrink', 'shrink back to normal', 6], ['death', 'death animation when a spookling touches him', 8]],
  voltrunner: [['punch1', 'ground punch 1', 4], ['punch2', 'ground punch 2', 4], ['kick', 'ground kick', 4], ['zip', 'energy grapple zip to enemy', 4], ['air_hit', 'air medium hit', 4], ['air_punch', 'air punch', 4], ['tap', 'shoulder-tap electric shock', 6], ['caged', 'caged in energy cage', 4]],
  vox: [['burst', 'quick sound burst into microphone', 4], ['blast', 'long-range sound blast', 6], ['locked', 'locked-out pose (choked by Zorbo)', 4]],
  mike: [['joke', 'joke pose (speech bubble)', 6]],
  djbooboo: [['shout', 'shout-out pose', 6], ['crossfade', 'crossfade pose', 6], ['flash', 'frozen red Flash lockout', 2]],
  dad: [['swat', 'folder swat', 6], ['summon', 'summon an AI agent', 6], ['mauled', 'mauled by a husky', 6]],
  claude: [['roll', 'rolling move', 6], ['grab', 'tendril grab and pull', 6], ['hit', 'medium tendril hit', 4], ['jab', 'super light tendril jab', 4], ['windup', 'wind-up pull', 6], ['slam', 'area slam', 6], ['glitch', 'red glitch loop', 4]]
};
for (const id of D.heroOrder) {
  const look = heroLooks[id];
  const base = [['idle', 'idle', 4], ['walk', 'walk', 6], ['jump_up', 'jump up', 2], ['jump_down', 'jump down', 2], ['swapout', 'swap-out (0.5 s)', 6], ['ko', 'knocked out', 4], ['recover', 'recovery pose on swap-in', 4], ['pinned', 'pinned by goo', 2]];
  for (const [a, d, n] of base.concat(heroMoves[id])) add(`art/heroes/${D.heroes[id].sprite}_${a}.png`, `${look}. ${d}. Side view, facing right.`, 64, 64, n);
  add(`art/heroes/${D.heroes[id].sprite}_portrait.png`, `${look}. Square portrait for squad bar and hero select.`, 48, 48, 1);
  add(`art/heroes/${D.heroes[id].sprite}_silhouette.png`, `${look}. Solid black silhouette for unlock reveal.`, 64, 64, 1);
  if (id !== 'dad' && id !== 'djbooboo') add(`art/heroes/${D.heroes[id].sprite}_dark.png`, `${look}. Dark recolor (Boss Sean's dark hero), idle+walk+attack frames.`, 64, 64, 6);
}
add('art/heroes/agent.png', "Dad's AI agent: small glowing helper bot. Spawn, float, zap frames.", 32, 32, 6);
for (const a of ['cat', 'tiger', 'rabbit', 'mongoose']) {
  add(`art/heroes/animal_${a}_idle.png`, `Hero transformed into a ${a}: idle`, 48, 48, 4);
  add(`art/heroes/animal_${a}_walk.png`, `Hero transformed into a ${a}: walk`, 48, 48, 4);
  if (a !== 'cat') { add(`art/heroes/animal_${a}_attack.png`, `${a} attack`, 48, 48, 4); add(`art/heroes/animal_${a}_ko.png`, `${a} knocked out (wrong form)`, 48, 48, 2); }
}
// ---- enemies ----
const enemyLooks = {
  gangster: 'desert gangster, bald, sunglasses, bolo tie, pistol', policecar: 'police car (side view)', deputy: 'small-town deputy with pistol',
  soldier: 'guard soldier with machine gun and vest', heli: 'military helicopter (side view) with gunner', jet: 'enemy fighter jet (side view)',
  dale: 'Dale from Sales: mustard shirt, glasses, foam-dart shotgun', jen: 'Jen from Reception: cardigan, stapler', kane_fighter: 'martial-arts fighter in black gi',
  leaper: 'Crimson Leaper: acrobat in red bodysuit', goo_gunner: 'goo-cannon trooper', spook_red: 'red Spookling: lantern-shaped wisp with one big eye',
  spook_pink: 'pink Spookling', spook_cyan: 'cyan Spookling', spook_orange: 'orange Spookling', bear: 'Bruiser Bear: giant brown bear in a hard hat',
  barrel: 'rolling wooden barrel', ember: 'Ember: hopping living flame', bug_diver: 'Diver Bug: green beetle', bug_shooter: 'Shooter Bug: red beetle',
  squirrel: 'mean little squirrel', pigeon: 'city pigeon', cuprobot: 'Cup Robot: little speaker-cup that hovers', floatbot: 'Floatbot: floating cylinder bot',
  fanbot: 'Fanbot: stubby robot with a big fan in its chest', bubbler: 'Bubbler: green diving-suit robot', tyrant: 'Gunmetal Tyrant: hulking gray robot, purple chest core, arm cannon',
  skyshriek: 'Skyshriek: red-and-gray jet robot', tapedeck: 'Tape Deck: boombox-shaped robot', cassette: 'cassette bug with legs', reborn: 'Reborn Tyrant: violet-and-gold robot, big cannon',
  husk: 'Husk Drone: lanky violet robot', zorbo: 'Space Tyrant Zorbo: tiny caped villain in an enormous silver crown, ring-saber', sorcerer: 'Grimvald: blue-robed sorcerer',
  fangor: 'Fangor: teal saber-tooth cat', ogrok: 'Ogrok: tusked orange ogre', rivet: 'Rivet: cyborg brute with cannon arm', husky: 'husky dog',
  bikethief: 'bike thief kid on a stolen bike', popsinger: 'generic pop star with microphone', engineer: 'software engineer with laptop', eaterpiece: 'glowing violet gear-chunk'
};
const enemyExtra = {
  gangster: ['pistol'], policecar: ['ram', 'wreck'], dale: ['vault', 'shotgun'], jen: ['sprint', 'swing'], kane_fighter: ['rush', 'kick'], leaper: ['dart', 'retreat'], goo_gunner: ['shot'],
  deputy: ['pistol'], soldier: ['gun'], heli: ['shoot', 'pilot_fall'], jet: ['bombpass', 'bomb'], spook_red: ['blue', 'eyes'], bear: ['throw'], bug_diver: ['dive'], bug_shooter: ['shot'],
  sorcerer: ['winged', 'cobra', 'ringfire', 'dragon', 'dragon_fire'], tyrant: ['cannon', 'stunned'], skyshriek: ['strafe'], tapedeck: ['eject'], reborn: ['cannon'], rivet: ['shot', 'melee'],
  floatbot: [], fanbot: ['wind'], bubbler: ['bubble'], pigeon: ['fly', 'peck', 'staggered'], husky: ['run', 'maul', 'flee'], bikethief: ['ride', 'hop', 'punch', 'bike'],
  cuprobot: ['hover', 'connect'], popsinger: ['sing', 'blast'], engineer: ['hotfix'], zorbo: ['swing', 'choke'], eaterpiece: ['break']
};
for (const id in D.enemies) {
  const e = D.enemies[id]; if (e.group === 'boss') continue;
  const big = (e.w || 40) > 64 || (e.h || 60) > 70;
  const fw = big ? 128 : 64, fh = big ? 96 : 64, look = enemyLooks[id] || e.name;
  for (const a of ['move', 'attack', 'hurt', 'defeated', 'arrive'].concat(enemyExtra[id] || [])) add(`art/enemies/${D.enemies[id].sprite}_${a}.png`, `${look}. ${a}. Side view, facing right.`, fw, fh, a === 'hurt' ? 2 : 4);
  if (e.group === 'mini') add(`art/enemies/${D.enemies[id].sprite}_intro.png`, `${look}. intro pose`, fw, fh, 4);
}
// ---- bosses ----
const bossLooks = {
  shogun: 'Warlord Kane: martial-arts villain in red lacquered armor, black topknot', brothersean: 'Brother Sean: as in the design doc reference pictures',
  bosspigeon: 'Giant boss pigeon', bosssean: 'Boss Sean: generic white man in a dark suit, cosmic villain (no real likeness)', worldeater: 'The World Eater interior: violet machine maw',
  wizard: 'Wizard Mordrel: gaunt wizard in black robes with silver stars', hexking: 'Vexmoor the Hex King: tall warlock, purple robes, ram-horned helmet, green staff',
  overseer: 'Overseer 2099: chrome-armored future hunter, claw gauntlets', splat: 'Splat Titan: orange gel giant'
};
const bossExtra = {
  shogun: ['punch_windup', 'punch'], brothersean: ['command', 'grab_windup', 'slam'], bosspigeon: ['fly', 'land', 'lift', 'drop', 'flap_off', 'slap_windup', 'slap'],
  bosssean: ['fired', 'summon_dark', 'waste_time', 'replace'], worldeater: ['hazard'], wizard: ['zap', 'smoke', 'potion_windup', 'potion'],
  hexking: ['summon', 'bolt_charge', 'bolt'], overseer: ['leap', 'cage', 'swing'], splat: ['split', 'piece', 'reform', 'drop']
};
for (const id in bossLooks) for (const a of ['idle', 'move', 'attack', 'hurt', 'defeated', 'intro'].concat(bossExtra[id])) add(`art/bosses/${D.enemies[id].sprite}_${a}.png`, `${bossLooks[id]}. ${a}. Side view, facing right.`, a === 'piece' ? 48 : 128, a === 'piece' ? 48 : 128, a === 'hurt' ? 2 : 4);
// ---- effects ----
const fx = [['hit_superlight', 'small hit spark'], ['hit_light', 'hit spark'], ['hit_medium', 'big hit spark'], ['hit_heavy', 'huge hit spark'], ['hit_bonus', 'bonus-hit flash'],
  ['stun', 'stun stars'], ['ko', 'knocked-out marker'], ['windup', 'wind-up warning flash'], ['goo', 'goo glob'], ['goo_pin', 'goo pinning a hero'], ['cage', 'energy cage'], ['puff', 'transformation puff'],
  ['bullet', 'bullet'], ['cannon', 'cannon blast'], ['bomb', 'falling bomb'], ['explosion', 'explosion'], ['bubble', 'bubble shot'], ['ring', "Zorbo's ring-saber arc"], ['bolt', "Hex King's bolt"],
  ['ringfire', "Grimvald's ring of fire"], ['heartbeat', 'heartbeat tick'], ['shout', 'shout-out burst'], ['rings', 'sound rings'], ['glitch', 'red glitch tint'], ['drag', 'repair slowdown icon'],
  ['blaster', 'blaster bolt'], ['arrow', 'explosive arrow'], ['flyby_jet', 'white-and-orange fighter jet flyby (wide)'], ['sound', 'sound blast wave'], ['potion', 'thrown potion'], ['smoke', 'teleport smoke'], ['sparkle', 'collect sparkle'], ['hotfix', 'hotfix packet'], ['flame', 'flame trail']];
for (const [id, d] of fx) add(`art/effects/fx_${id}.png`, d, id === 'flyby_jet' ? 128 : 32, id === 'flyby_jet' ? 48 : 32, 4);
// car damage numbers: one frame per glyph, in this order: 0 1 2 3 4 5 6 7 8 9 - % .
add('art/effects/fx_digits.png', 'Car damage number glyphs, red pixel font with dark outline, one glyph per frame in this order: 0 1 2 3 4 5 6 7 8 9 - % .', 8, 12, 13);
// ---- car / runner ----
for (const [id, d, n] of [['car_intact', 'Chrono Coupe: teal wedge coupe, chrome roof fins, glowing blue vents (side view)', 1], ['car_damaged', 'Chrono Coupe damaged', 1], ['car_heavy', 'Chrono Coupe heavily damaged, smoking', 2],
  ['car_explode', 'Chrono Coupe explosion', 8], ['car_repaired', 'Chrono Coupe repaired: lights flashing', 4]]) add(`art/runner/${id}.png`, d, 128, 64, n);
for (const [id, d, w, h, n] of [['car_drive', 'Chrono Coupe from behind, driving (runner view)', 96, 64, 4], ['car_wrecked', 'Chrono Coupe from behind, wrecked', 96, 64, 4],
  ['pickup_cart', 'video game cartridge pickup', 32, 32, 4], ['pickup_vhs', 'VHS tape pickup', 32, 32, 4], ['sentry', 'chrome robot sentry blocking a lane (front view)', 64, 96, 4],
  ['portal', 'time portal in a side lane', 64, 64, 4], ['parked', 'parked twin Chrono Coupe with door open and a friendly mechanic waving', 96, 64, 4], ['road', 'three-lane time tunnel road texture', 256, 256, 1],
  ['speedlines', 'speed lines', 128, 128, 4], ['whiteout', 'white-out glow', 64, 64, 4], ['crash', 'crash burst', 96, 96, 6]]) add(`art/runner/${id}.png`, d, w, h, n);
// ---- debris ----
for (const id in D.debris) add(`art/debris/debris_${D.debris[id].world}_${id}.png`, `Runner obstacle: ${D.debris[id].name} (front view)`, 64, 64, 1);
// ---- backgrounds / title cards ----
for (const id in D.worlds) {
  add(`art/backgrounds/bg_${id}.png`, `Background: ${D.worlds[id].name}. Side-on, ground band at bottom 15%.`, 640, 360, 1);
  add(`art/titlecards/titlecard_${id}.png`, `Title card: "${D.worlds[id].card}" (place and year only)`, 640, 360, 1);
}
// ---- ui ----
for (const [id, d, w, h] of [['title', 'Title screen art: Back to the Culture logo over the Chrono Coupe', 640, 360], ['btn_attack', 'attack button', 64, 64], ['btn_jump', 'jump button', 64, 64],
  ['btn_swap', 'swap button', 64, 64], ['joystick_base', 'joystick base', 96, 96], ['joystick_knob', 'joystick knob', 48, 48], ['bar_frame', 'condition bar frame', 160, 16],
  ['star', 'difficulty star', 16, 16], ['bubble', 'speech bubble 9-slice', 48, 48], ['opening', 'opening scene art', 640, 360], ['ending', 'ending scene art', 640, 360]]) add(`art/ui/ui_${id}.png`, d, w, h, 1);

fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(out, null, 1));
console.log('manifest.json:', Object.keys(out).length, 'assets');
