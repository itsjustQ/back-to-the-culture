// Back to the Culture - ALL tunable numbers and content live here.
// Edit freely: heroes, enemies, worlds, waves, modes, runner. No code changes needed.
window.DATA = {
  // ---------- core numbers ----------
  dmg: { superlight: 3, light: 7, medium: 15, heavy: 32 },
  tierOrder: ['superlight', 'light', 'medium', 'heavy'],
  hpTiers: { 1: 9, 2: 18, 3: 30, 4: 60, 5: 120 },
  modes: {
    easy:   { name: 'Easy',   carMult: 0.5,  stars: [0, 4], runnerStart: 260, firstWave: 12, walkMult: 0.6, gapAdd: 3, sizeMult: 0.6, pace: 1.3, bossPace: 1.8, worldSize: { neocity: 0.7 } },
    medium: { name: 'Medium', carMult: 0.75, stars: [2, 5], runnerStart: 320, firstWave: 12, walkMult: 0.6, gapAdd: 4, sizeMult: 0.8, pace: 1.05, bossPace: 1.6,
              worldSize: { desert: 1.5, worldeater: 1.4, hexmoor: 1.4, factory: 1.4, girders: 1.6, starfield: 1.6, harlem: 1.5, maze: 1.6, office: 1.3, jersey: 1.4, forest: 0.7, gearhold: 0.8, neocity: 0.4, carrier: 0.7 } },
    hard:   { name: 'Hard',   carMult: 1.0,  stars: [3, 6], runnerStart: 380, firstWave: 18, walkMult: 0.75, gapAdd: 3, sizeMult: 0.65, pace: 1.3, bossPace: 1.8,
              worldSize: { jls: 0.4, djayz: 0.4, neocity: 0.35, amazon: 0.35, carrier: 0.3, gearhold: 0.45, forest: 0.3, harlem: 0.7, desert: 0.6, valewick: 0.6 } }
  },
  meterFullAt: 355,          // lifetime total where the star meter reaches the mode ceiling
  nudge: 0.5,                // +/- random nudge per round
  car: {
    start: 10, repairPerSec: 1, max: 100,
    slowPerStack: 0.2, slowMaxStacks: 5, slowDuration: 3,
    freezeDuration: 5, width: 112, height: 42
  },
  juice: { shake: 4, hitStop: 0.06 },
  entrance: { arrive: 0.6, intro: 1.0 }, // s: enemies play their _arrive (or mini boss _intro) sheet this long after spawning, when one is delivered // heavy hits: screen shake (px) and hit-stop (s)
  swapOut: 0.5,              // seconds
  comboWindow: 0.5,          // seconds between presses before a combo resets
  staggerTime: 3,            // swatted enemy stays away
  stunTyrant: 3,
  knockout: { bulletsTier2: 1, bulletsTier3: 3 },
  physics: { gravity: 1500, groundY: 312, bgFloor: 312, // bgFloor: the floor row in a 640x360 background (worlds.<id>.bgFloor overrides)
             viewH: 360, minW: 560, maxW: 820 },
  // ---------- unlocks ----------
  starters: ['hauler', 'ace', 'commando'],
  unlocks: [ // lifetime collectible totals (cartridge 1, VHS 5)
    { hero: 'glowfist', at: 10 }, { hero: 'chompy', at: 30 }, { hero: 'voltrunner', at: 60 },
    { hero: 'vox', at: 100 }, { hero: 'mike', at: 150 }, { hero: 'claude', at: 210 },
    { hero: 'djbooboo', at: 280 }, { hero: 'dad', at: 355 }
  ],
  collectibleValue: { cart: 1, vhs: 5 },
  // ---------- waves ----------
  waves: {
    odds: { swarm: 40, squad: 35, elite: 18, mini: 7 },
    halfBase: { swarm: 4, squad: 2, elite: 1, mini: 0.5 },
    halfGrowth: { swarm: 4, squad: 2, elite: 1, mini: 0.5 },
    cost: { swarm: 1, squad: 2, elite: 5, mini: 10 },
    baseGapAt0: 10, baseGapZeroAtStars: 6, perCost: 0.5,
    guestChance: 0.2,        // 1 in 5 enemies may be a guest
    guestGroupWeight: 0,     // a group the world's own cast lacks rolls at this share of its odds (all-guest halves stay rare)
    // to-tune generosity knobs (mode.firstWave = seconds before the first wave, mode.walkMult = enemy movement speed)
    firstWaveGroups: ['swarm', 'squad'], // no elite or mini boss in a round's first wave
    bigRampTime: 45,         // elite and mini boss odds ramp from 0 to full over the first 45 s of a round
    bossDelay: { easy: 15, medium: 25, hard: 25 }, // seconds before a boss enters
    maxOnField: 40           // safety cap for phones
  },
  // ---------- runner ----------
  runner: {
    rampPerSec: 6,           // speed gain per second, same in every mode
    maxSpeed: 1400,
    laneSwitchTime: 0.12,
    gate: 5000,              // Amazon gate distance score
    scorePerUnit: 0.1,       // distance score = units travelled * this
    easyStretch: 9,          // seconds of gentle start with dense pickups
    vhsChance: 0.08,
    setPieceChance: 0.12,
    spawnGapStart: 1.0, spawnGapMin: 0.38
  },
  // ---------- boss numbers ----------
  bossHp: { wizard: 200, hexking: 200, splat: 200, shogun: 250, overseer: 250, brothersean: 350, bosspigeon: 400, bosssean: 500 },
  bossPark: 150,            // px from the screen edge where bosses stand (clear of the touch controls)
  worldeater: { chunks: 10, pieceEvery: 15, pieceHp: 30, pieceLife: 12 },
  // ---------- heroes ----------
  // weight: body-block tier. jump: px height. range in px. Attack logic lives in js/heroes.js keyed by id.
  heroes: {
    hauler: { name: 'Haulbot Max', look: "Haulbot Max: big boxy robot, forest-green and orange plating, yellow visor, a smokestack on each shoulder", sprite: 'hero_hauler', main: 'shot1', words: ['Haulbot', 'Max'], weight: 4, jump: 80, speed: 130, color: '#2e8b3a',
      shotRange: 230, shotTier: 'light', spinTier: 'medium', spinRange: 170, stepTime: 0.28 },
    ace: { name: 'Ace Calloway', look: "Ace Calloway: jet pilot, orange flight suit, white scarf, mirrored aviator visor up on a silver helmet", sprite: 'hero_ace', main: 'callin', words: ['Ace', 'Calloway'], weight: 2, jump: 90, speed: 150, color: '#f08a24',
      flybyTier: 'heavy', cooldown: 20 },
    commando: { name: 'Sgt. Brick Stone', look: "Sgt. Brick Stone: burly commando, tan sleeveless vest, camo boonie hat, buzz cut, stubble, belt-fed machine gun, compound bow", sprite: 'hero_commando', main: 'gun', words: ['Sgt.', 'Brick', 'Stone'], weight: 3, jump: 85, speed: 140, color: '#a88a55',
      range: 320, fireRate: 9, bulletTier: 'superlight', arrowAfter: 18, arrowTier: 'heavy', arrowRange: 520, arrowBlast: 40, heliKillRange: 130 },
    glowfist: { name: 'Golden Dee', look: "Golden Dee: young martial artist, white gi, red sash, high-top fade, constant gold aura", sprite: 'hero_glowfist', main: 'hit1', words: ['Golden', 'Dee'], weight: 3, jump: 95, speed: 160, color: '#ffd23f',
      range: 56, hitTier: 'medium', kickTier: 'heavy', stepTime: 0.22, catchesBullets: true },
    chompy: { name: 'Chompy', look: "Chompy: round purple blob, stubby legs, huge toothy grin, tiny arms", sprite: 'hero_chompy', main: 'hit1', words: ['Chompy'], weight: 2, poweredWeight: 4, jump: 85, speed: 150, color: '#9b4dff',
      range: 54, poweredRange: 80, stepTime: 0.24, windup: 0.35, goodPowered: ['monster'] },
    voltrunner: { name: 'Volt Runner', look: "Volt Runner: Black teenager with dark brown skin and short twists on a tapered fade, face clearly visible (hood down, teal goggles pushed up on his forehead), black-and-teal hoodie with a lightning stripe, black joggers, teal high-tops, glowing electric gloves", sprite: 'hero_voltrunner', main: 'punch1', words: ['Volt', 'Runner'], weight: 2, jump: 210, speed: 175, color: '#14c8c8',
      range: 54, zipRange: 400, stepTime: 0.2 },
    vox: { name: 'Boomer Vox', look: "Boomer Vox: Black stand-up comedian and sound-effects master in his 40s, short neat fade with a clean lineup, trimmed beard, charcoal blazer over a black crew-neck tee, dark jeans, clean white sneakers, holding a microphone; confident natural expression, normal proportions", sprite: 'hero_vox', main: 'burst', words: ['Boomer', 'Vox'], weight: 2, jump: 85, speed: 145, color: '#3a3a44',
      range: 130, blastRange: 240, burstTime: 0.12, blastTime: 0.4 },
    mike: { name: 'Manager Mike', look: "Manager Mike: awkward office manager, gray suit, loud yellow tie, WORLD'S OKAYEST BOSS mug", sprite: 'hero_mike', main: 'joke', words: ['Manager', 'Mike'], weight: 2, jump: 80, speed: 135, color: '#e0c020',
      jokeTier: 'light', jokeRange: 260, cooldown: 5, beatTier: 'superlight', beatMin: 0.6, beatMax: 4, beatPerPx: 0.012,
      jokes: ['Ho ho ho, pimp', "That's what she said", 'Well, well, well, how the turntables', 'No, God, no! Please no!'] },
    djbooboo: { name: 'DJ Boo Boo', look: "DJ Boo Boo: as in the design doc and his reference pictures", sprite: 'hero_djbooboo', main: 'shout', words: ['DJ', 'Boo', 'Boo'], weight: 2, jump: 85, speed: 145, color: '#3060ff',
      cooldown: 8, shoutTier: 'light', bannerChance: 0.05, crossfade: 3, lockLow: 51, lockHigh: 80, good: ['human'],
      shouts: ['Boo boo, boo boo', 'Are you not entertained?', 'Black in America'] },
    dad: { name: 'Michael Scott Winslow', look: "Michael Scott Winslow (Dad): as in the design doc and his reference pictures", sprite: 'hero_dad', main: 'swat', words: ['Michael', 'Scott', 'Winslow'], weight: 2, jump: 85, speed: 150, color: '#d04040',
      swatRange: 64, swatTier: 'light', swatGood: ['animal'], maxAgents: 5, agentLife: 10, agentEvery: 2, agentTier: 'light', agentRobotTier: 'medium' },
    claude: { name: 'Claude', look: "Claude: rolling orange starburst blob with stretchy tendrils", sprite: 'hero_claude', main: 'hit', walkAnim: 'roll', words: ['Claude'], weight: 3, jump: 90, speed: 140, color: '#e07a3a',
      grabRange: 200, range: 70, slamRange: 110, pullRange: 170, windup: 0.6, good: ['robot'], reprogramChance: 0.2, glitchAfter: 15 }
  },
  heroOrder: ['hauler', 'ace', 'commando', 'glowfist', 'chompy', 'voltrunner', 'vox', 'mike', 'claude', 'djbooboo', 'dad'],
  animals: { // Mordrel / Grimvald transformations
    cat: { weight: 1, canAttack: false }, tiger: { weight: 3, tier: 'medium', beats: 'winged' },
    rabbit: { weight: 1, tier: 'light', beats: 'dragon' }, mongoose: { weight: 1, tier: 'light', beats: 'cobra' }
  },
  // ---------- enemies ----------
  // group: swarm | squad | elite | mini | boss | spawned. hp: health tier (1-5) or {raw: n}.
  // beh: behavior in js/enemies.js. proj: bullet|cannon|bomb|goo|bubble|blast|hotfix.
  // home: home world. guest: world types it may guest in. follows: hero id (appears in any open world while that hero is in the squad).
  enemies: {
    gangster:   { name: 'Gangster', kinds: ['human'], hp: 3, weight: 2, group: 'squad', home: 'desert', guest: ['street'], beh: 'shooter', tier: 'light', proj: 'bullet', range: 200, rate: 3.2, speed: 55, color: '#555' },
    policecar:  { name: 'Police Car', kinds: ['human', 'robot'], hp: 4, weight: 4, group: 'elite', home: 'desert', guest: ['street'], beh: 'rammer', tier: 'heavy', speed: 65, w: 90, h: 34, color: '#223' },
    deputy:     { name: 'Deputy', kinds: ['human'], hp: 3, weight: 2, group: 'squad', home: 'forest', guest: ['military'], follows: 'commando', beh: 'shooter', tier: 'light', proj: 'bullet', range: 210, rate: 3.2, speed: 55, color: '#6b5a2a' },
    soldier:    { name: 'Guard Soldier', kinds: ['human'], hp: 4, weight: 3, group: 'squad', home: 'forest', guest: ['military'], follows: 'commando', beh: 'shooter', tier: 'superlight', proj: 'bullet', range: 240, rate: 0.35, burst: 4, burstRest: 5, speed: 45, color: '#4a5a32' },
    heli:       { name: 'Helicopter', kinds: ['human', 'robot'], hp: 4, weight: 4, group: 'elite', home: 'forest', guest: ['military'], follows: 'commando', beh: 'heli', tier: 'light', proj: 'bullet', range: 230, rate: 0.35, burst: 4, burstRest: 3.6, alt: 175, speed: 80, w: 84, h: 40, color: '#3c4a3c' },
    jet:        { name: 'Fighter Jet', kinds: ['human', 'robot'], hp: 3, weight: 4, group: 'elite', home: 'carrier', guest: ['military'], beh: 'bomber', tier: 'heavy', proj: 'bomb', alt: 210, speed: 300, passWait: 9, warnTime: 1.5, bombGravity: 200, maxAlive: { easy: 1, medium: 1, hard: 1 }, passes: 1, w: 80, h: 26, color: '#778' },
    dale:       { name: 'Dale from Sales', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'office', guest: ['street'], follows: 'mike', beh: 'melee', tier: 'medium', reach: 40, rate: 2.5, speed: 120, immuneTo: ['mike'], hops: true, color: '#c9a227' },
    jen:        { name: 'Jen from Reception', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'office', guest: ['street'], follows: 'mike', beh: 'melee', tier: 'light', rate: 2.2, speed: 130, color: '#a0708a' },
    kane_fighter: { name: 'Kane Fighter', kinds: ['human'], hp: 3, weight: 3, group: 'squad', home: 'harlem', guest: ['street'], follows: 'glowfist', beh: 'melee', tier: 'medium', rate: 2.5, speed: 105, color: '#222' },
    leaper:     { name: 'Crimson Leaper', kinds: ['human'], hp: 3, weight: 3, group: 'squad', home: 'neocity', guest: ['anim', 'street'], follows: 'voltrunner', beh: 'hitrun', tier: 'medium', speed: 170, restTime: 4, maxAlive: { easy: 2, medium: 2, hard: 1 }, hops: true, color: '#c02020' },
    goo_gunner: { name: 'Goo Gunner', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'neocity', guest: ['anim', 'street'], follows: 'voltrunner', beh: 'shooter', tier: 'light', proj: 'goo', range: 230, rate: 3, speed: 60, color: '#5a8a2a' },
    spook_red:    { name: 'Spookling', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#f33' },
    spook_pink:   { name: 'Spookling', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#f9c' },
    spook_cyan:   { name: 'Spookling', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#3ff' },
    spook_orange: { name: 'Spookling', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#fa3' },
    bear:       { name: 'Bruiser Bear', kinds: ['animal', 'monster'], hp: 5, weight: 4, group: 'mini', home: 'girders', guest: ['arcade'], beh: 'thrower', spawn: 'barrel', range: 250, rate: 3.2, speed: 35, w: 70, h: 72, color: '#7a4a20' },
    barrel:     { name: 'Barrel', kinds: [], hp: 1, weight: 2, group: 'spawned', beh: 'roller', tier: 'heavy', speed: 120, w: 26, h: 24, color: '#a0601a' },
    ember:      { name: 'Ember', kinds: ['monster'], hp: 1, weight: 1, group: 'squad', home: 'girders', guest: ['arcade'], beh: 'melee', tier: 'medium', rate: 2.5, speed: 80, hops: true, w: 24, h: 26, color: '#ff6a00' },
    bug_diver:  { name: 'Diver Bug', kinds: ['monster'], hp: 2, weight: 1, group: 'squad', home: 'starfield', guest: ['arcade'], beh: 'diver', tier: 'medium', alt: 190, speed: 110, w: 30, h: 26, color: '#3c3' },
    bug_shooter:{ name: 'Shooter Bug', kinds: ['monster'], hp: 1, weight: 1, group: 'swarm', home: 'starfield', guest: ['arcade'], beh: 'hovershooter', tier: 'light', proj: 'bullet', alt: 200, rate: 3.5, speed: 100, w: 28, h: 24, color: '#e33' },
    squirrel:   { name: 'Squirrel', kinds: ['animal'], hp: 1, weight: 1, group: 'swarm', home: 'valewick', guest: ['anim'], beh: 'melee', tier: 'superlight', rate: 1.6, speed: 190, w: 26, h: 20, color: '#8a5a3a' },
    pigeon:     { name: 'Pigeon', kinds: ['animal'], hp: 1, weight: 1, group: 'swarm', home: 'jls', guest: [], follows: 'dad', beh: 'flyer', tier: 'superlight', rate: 3, alt: 60, speed: 150, w: 24, h: 18, color: '#889' },
    cuprobot:   { name: 'Cup Robot', kinds: ['robot'], hp: 2, weight: 1, group: 'squad', home: 'jls', guest: [], beh: 'hacker', tier: 'light', range: 170, rate: 5, alt: 70, speed: 70, w: 26, h: 28, color: '#ccc' },
    floatbot:   { name: 'Floatbot', kinds: ['robot'], hp: 1, weight: 1, group: 'swarm', home: 'factory', guest: ['anim'], beh: 'melee', tier: 'superlight', rate: 2, alt: 30, speed: 45, w: 26, h: 26, color: '#4af' },
    fanbot:     { name: 'Fanbot', kinds: ['robot'], hp: 2, weight: 2, group: 'squad', home: 'factory', guest: ['anim'], beh: 'fan', tier: 'light', range: 170, pinEvery: 0.5, push: 140, speed: 60, color: '#58a' },
    bubbler:    { name: 'Bubbler', kinds: ['robot'], hp: 4, weight: 3, group: 'mini', home: 'factory', guest: ['anim'], beh: 'shooter', tier: 'medium', proj: 'bubble', range: 260, rate: 3.5, speed: 45, w: 52, h: 64, color: '#2a8' },
    tyrant:     { name: 'Gunmetal Tyrant', kinds: ['robot'], hp: 4, weight: 4, group: 'mini', home: 'gearhold', guest: ['anim'], follows: 'hauler', beh: 'shooter', tier: 'medium', proj: 'cannon', range: 260, rate: 4, speed: 40, w: 60, h: 76, stunnable: true, color: '#777' },
    skyshriek:  { name: 'Skyshriek', kinds: ['robot'], hp: 3, weight: 4, group: 'elite', home: 'gearhold', guest: ['anim'], follows: 'hauler', beh: 'strafer', tier: 'light', proj: 'bullet', alt: 190, rate: 0.6, speed: 260, passWait: 7, passes: 2, maxAlive: { easy: 1, medium: 1, hard: 1 }, w: 70, h: 30, color: '#c33' },
    tapedeck:   { name: 'Tape Deck', kinds: ['robot'], hp: 4, weight: 4, group: 'mini', home: 'gearhold', guest: ['anim'], follows: 'hauler', beh: 'spawner', spawn: 'cassette', range: 300, rate: 4, speed: 35, w: 60, h: 64, color: '#335' },
    cassette:   { name: 'Cassette', kinds: ['robot'], hp: 1, weight: 1, group: 'spawned', beh: 'melee', tier: 'light', rate: 2.2, speed: 140, w: 24, h: 16, color: '#222' },
    reborn:     { name: 'Reborn Tyrant', kinds: ['robot'], hp: 5, weight: 4, group: 'mini', home: 'worldeater', guest: ['anim'], follows: 'hauler', beh: 'shooter', tier: 'heavy', proj: 'cannon', range: 270, rate: 5, speed: 38, w: 64, h: 80, color: '#7a4ab0' },
    husk:       { name: 'Husk Drone', kinds: ['robot'], hp: 3, weight: 3, group: 'squad', home: 'worldeater', guest: ['anim'], follows: 'hauler', beh: 'shooter', tier: 'light', proj: 'bullet', range: 200, rate: 2.2, speed: 60, color: '#73a' },
    zorbo:      { name: 'Space Tyrant Zorbo', kinds: ['human'], hp: 3, weight: 2, group: 'mini', home: null, guest: [], follows: 'vox', beh: 'swinger', tier: 'heavy', windup: 1.6, rate: 3, speed: 45, locksOut: 'vox', w: 40, h: 56, color: '#aab' },
    sorcerer:   { name: 'Grimvald', kinds: ['human'], hp: 5, weight: 2, group: 'mini', home: 'valewick', guest: ['anim', 'arcade'], beh: 'sorcerer', speed: 45, w: 48, h: 66, color: '#2a4ad0' },
    fangor:     { name: 'Fangor', kinds: ['animal'], hp: 3, weight: 3, group: 'elite', home: 'hexmoor', guest: ['anim'], guestRare: true, beh: 'melee', tier: 'medium', rate: 2.2, speed: 200, w: 60, h: 40, color: '#1a9a9a' },
    ogrok:      { name: 'Ogrok', kinds: ['human', 'animal'], hp: 4, weight: 3, group: 'elite', home: 'hexmoor', guest: ['anim'], guestRare: true, beh: 'melee', tier: 'medium', rate: 2.6, speed: 60, w: 50, h: 70, color: '#e07a20' },
    rivet:      { name: 'Rivet', kinds: ['human', 'robot'], hp: 2, weight: 2, group: 'elite', home: 'hexmoor', guest: ['anim'], guestRare: true, beh: 'rivet', tier: 'light', closeTier: 'heavy', proj: 'bullet', range: 190, rate: 2.2, speed: 55, color: '#556' },
    husky:      { name: 'Husky', kinds: ['animal'], hp: 2, weight: 1, group: 'spawned', beh: 'melee', tier: 'light', rate: 2.2, speed: 170, mauls: 'dad', w: 40, h: 28, color: '#bbc' },
    bikethief:  { name: 'Bike Thief', kinds: ['human'], hp: 2, weight: 2, group: 'elite', home: 'jersey', guest: [], beh: 'melee', tier: 'light', rate: 2.2, speed: 200, slowAfterHop: 90, color: '#3a6' },
    popsinger:  { name: 'Pop Singer', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'amazon', guest: [], beh: 'singer', tier: 'medium', range: 330, windup: 3, rate: 7, maxAlive: { easy: 2, medium: 3, hard: 3 }, speed: 55, line: "it's now live on Amazon Music", color: '#f6c' },
    engineer:   { name: 'Software Engineer', kinds: ['human', 'robot'], hp: 2, weight: 2, group: 'squad', home: 'amazon', guest: [], beh: 'shooter', tier: 'light', proj: 'hotfix', range: 220, rate: 3, speed: 55, color: '#48c' },
    // ---- bosses (group boss; own health; never guest or follow) ----
    shogun:      { name: 'Warlord Kane', drawH: 96, kinds: ['human'], hpRaw: 250, weight: 4, group: 'boss', beh: 'shogun', tier: 'medium', speed: 70, w: 50, h: 76, color: '#b01010' },
    brothersean: { name: 'Brother Sean', drawH: 80, kinds: ['human'], hpRaw: 350, weight: 2, group: 'boss', beh: 'brothersean', speed: 40, spawnEvery: 7, w: 44, h: 68, color: '#447' },
    bosspigeon:  { name: 'Giant Boss Pigeon', drawH: 140, kinds: ['animal'], hpRaw: 400, weight: 4, group: 'boss', beh: 'bosspigeon', tier: 'heavy', speed: 160, restTime: 7, w: 110, h: 90, color: '#778' },
    bosssean:    { name: 'Boss Sean', drawH: 90, kinds: ['human'], hpRaw: 500, weight: 4, group: 'boss', beh: 'bosssean', speed: 30, every: 9, w: 50, h: 76, color: '#111' },
    worldeater:  { name: 'The World Eater', kinds: ['robot'], hpRaw: 300, weight: 4, group: 'boss', beh: 'worldeater', w: 1, h: 1, color: '#60f' },
    eaterpiece:  { name: 'Gear Chunk', kinds: ['robot'], hp: 3, weight: 4, group: 'spawned', beh: 'piece', tier: 'medium', speed: 50, w: 44, h: 44, color: '#a050ff' },
    wizard:      { name: 'Wizard Mordrel', drawH: 90, kinds: ['human'], hpRaw: 200, weight: 3, group: 'boss', beh: 'wizard', tier: 'medium', zapWait: 8, w: 44, h: 70, color: '#222' },
    hexking:     { name: 'Vexmoor the Hex King', drawH: 110, kinds: ['human'], hpRaw: 200, weight: 3, group: 'boss', beh: 'hexking', tier: 'medium', w: 48, h: 80, color: '#7020a0' },
    overseer:    { name: 'Overseer 2099', drawH: 96, kinds: ['human'], hpRaw: 250, weight: 3, group: 'boss', beh: 'overseer', speed: 220, restTime: 12, w: 46, h: 72, color: '#9ab' },
    splat:       { name: 'Splat Titan', drawH: 140, kinds: ['robot'], hpRaw: 200, weight: 4, group: 'boss', beh: 'splat', tier: 'light', w: 90, h: 110, color: '#f80' }
  },
  // ---------- worlds ----------
  // type: street | military | anim | arcade | real. owner: hero needed to open it (null = always open).
  // cast: enemies common here. boss: must be beaten to leave. closed: no guests/followers.
  worlds: {
    desert:    { name: 'Albuquerque desert', card: 'Albuquerque, New Mexico, 2008', type: 'street', owner: null, cast: ['gangster', 'policecar'], sky: '#f0a860', ground: '#c8945a', debris: ['rv', 'flask'] },
    carrier:   { name: 'Aircraft carrier deck', card: 'Aircraft carrier, Pacific, 1986', type: 'military', owner: 'ace', cast: ['jet'], gapAdd: 5, sky: '#7ab0e0', ground: '#556', debris: ['helmet', 'jet'] },
    forest:    { name: 'Pine forest', card: 'Cascade forest, Washington, 1982', type: 'military', owner: 'commando', cast: ['deputy', 'soldier', 'heli'], sky: '#9cc4b0', ground: '#3a5a2a', debris: ['knife', 'boonie'] },
    harlem:    { name: 'Harlem rooftops', card: 'Harlem, 1985', type: 'street', owner: 'glowfist', cast: ['kane_fighter'], boss: 'shogun', sky: '#402050', ground: '#554', debris: ['strawhat', 'fortune'], labelAdj: 0 },
    neocity:   { name: 'Neo City 2099', platformAlpha: 0.3, card: 'Neo City, 2099', type: 'anim', owner: 'voltrunner', cast: ['leaper', 'goo_gunner'], boss: 'overseer', sky: '#102040', ground: '#334', platforms: [[0.15, 220, 0.2], [0.65, 220, 0.2], [0.4, 150, 0.2]], debris: ['portal', 'goo'] },
    office:    { name: 'Drab office', bgFloor: 333, card: 'Scranton, Pennsylvania, 2005', type: 'street', owner: 'mike', cast: ['dale', 'jen'], sky: '#b8b8a0', ground: '#6a6a5a', debris: ['cubicle', 'dumpster'] },
    djayz:     { name: 'D-JAYZ app', bgFloor: 322, card: 'D-JAYZ, 2006', type: 'real', owner: 'djbooboo', cast: ['popsinger', 'cuprobot'], sky: '#101830', ground: '#203050', debris: ['turntable', 'headphones'] },
    jersey:    { name: 'South Jersey', card: 'South Jersey, 1980s', type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['bikethief'], boss: 'brothersean', summoner: true, sky: '#a0b8d0', ground: '#5a7040', debris: ['devilstatue', 'husky'] },
    jls:       { name: 'Jack London Square', card: 'Jack London Square, Oakland, 2024', type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['pigeon', 'cuprobot'], boss: 'bosspigeon', sky: '#90b0d8', ground: '#7a6a5a', debris: ['ferry', 'cobblestone'] },
    amazon:    { name: 'Amazon offices', card: 'Amazon offices, San Francisco, 2025', type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['popsinger', 'engineer'], boss: 'bosssean', sky: '#c0d8f0', ground: '#8090a0', debris: [] },
    gearhold:  { name: 'Planet Gearhold', platformAlpha: 0.3, card: 'Gearhold, 2005', type: 'anim', owner: 'hauler', cast: ['tyrant', 'skyshriek', 'tapedeck'], sky: '#303848', ground: '#555c66', debris: ['robotarm', 'energycube'], labelAdj: 0.5 },
    worldeater:{ name: 'Inside the World Eater', card: 'The World Eater, 2005', type: 'anim', owner: 'hauler', cast: ['reborn', 'husk'], boss: 'worldeater', sky: '#200828', ground: '#402050', debris: ['moon', 'jaw'], labelAdj: 0.5 },
    hexmoor:   { name: 'Hexmoor realm', card: 'Hexmoor, 1983', type: 'anim', owner: null, cast: [], boss: 'hexking', summoner: true, sky: '#304060', ground: '#4a4a3a', debris: ['sword', 'castle'] },
    valewick:  { name: 'Kingdom of Valewick', card: 'Valewick, 1990', type: 'anim', owner: null, cast: ['squirrel', 'sorcerer'], boss: 'wizard', sky: '#88c0e8', ground: '#4a8a3a', debris: ['oldpc', 'cookie'] },
    factory:   { name: 'Robot factory', platformAlpha: 0.3, card: 'Robot Factory, 1988', type: 'anim', owner: null, cast: ['floatbot', 'fanbot', 'bubbler'], boss: 'splat', sky: '#284858', ground: '#3a4a5a', platforms: [[0.12, 230, 0.16], [0.72, 230, 0.16]], debris: ['console', 'armblaster'] },
    maze:      { name: 'Maze arcade', card: 'Maze Arcade, 1980', type: 'arcade', owner: 'chompy', cast: ['spook_red', 'spook_pink', 'spook_cyan', 'spook_orange'], sky: '#000010', ground: '#1a1aa0', debris: ['cab_maze', 'cherries'] },
    girders:   { name: 'Girder yard arcade', platformAlpha: 0.3, card: 'Girder Yard, 1981', type: 'arcade', owner: null, cast: ['bear', 'ember'], sky: '#000', ground: '#c03050', platforms: [[0.05, 235, 0.25], [0.7, 235, 0.25]], debris: ['cab_girders', 'girder'] },
    starfield: { name: 'Starfield arcade', bgFloor: 304, card: 'Starfield, 1981', type: 'arcade', owner: null, cast: ['bug_diver', 'bug_shooter'], sky: '#000008', ground: '#222', debris: ['cab_starfield', 'ship'] }
  },
  startWorld: 'desert',
  bossWorlds: ['harlem', 'worldeater', 'valewick', 'hexmoor', 'neocity', 'factory'], // sentry crash picks from these
  endgameWorlds: ['jersey', 'jls', 'amazon'],
  // ---------- runner debris ----------
  debris: {
    rv: { name: 'RV', world: 'desert' }, flask: { name: 'Lab flask', world: 'desert' },
    helmet: { name: 'Pilot helmet', world: 'carrier' }, jet: { name: 'Fighter jet', world: 'carrier' },
    knife: { name: 'Hunting knife', world: 'forest' }, boonie: { name: 'Boonie hat', world: 'forest' },
    strawhat: { name: 'Straw hat', world: 'harlem' }, fortune: { name: 'Fortune cookie', world: 'harlem' },
    portal: { name: 'Hex portal', world: 'neocity' }, goo: { name: 'Goo splat', world: 'neocity' },
    cubicle: { name: 'Cubicle', world: 'office' }, dumpster: { name: 'Dumpster', world: 'office' },
    turntable: { name: 'Turntable', world: 'djayz' }, headphones: { name: 'DJ headphones', world: 'djayz' },
    devilstatue: { name: 'Winged devil statue', world: 'jersey' }, husky: { name: 'Husky', world: 'jersey' },
    ferry: { name: 'Ferry boat', world: 'jls' }, cobblestone: { name: 'Cobblestone', world: 'jls' },
    robotarm: { name: 'Giant robot arm', world: 'gearhold' }, energycube: { name: 'Energy cube', world: 'gearhold' },
    moon: { name: 'Half-eaten moon', world: 'worldeater' }, jaw: { name: 'Giant metal jaw', world: 'worldeater' },
    sword: { name: 'Glowing broadsword', world: 'hexmoor' }, castle: { name: 'Horned castle', world: 'hexmoor' },
    oldpc: { name: 'Old beige PC', world: 'valewick' }, cookie: { name: 'Glowing cookie', world: 'valewick' },
    console: { name: 'Retro console', world: 'factory' }, armblaster: { name: 'Arm blaster', world: 'factory' },
    cab_maze: { name: 'Maze cabinet', world: 'maze' }, cherries: { name: 'Cherries', world: 'maze' },
    cab_girders: { name: 'Girder cabinet', world: 'girders' }, girder: { name: 'Girder', world: 'girders' },
    cab_starfield: { name: 'Starfield cabinet', world: 'starfield' }, ship: { name: 'Fighter ship', world: 'starfield' }
  },
  // ---------- text ----------
  text: {
    title: 'Back to the Culture',
    flash: 'Windows 11 does not support Flash',
    banner: ['Will you marry me?', 'No'],
    voxBursts: ['Pew pew pew', 'Ka-boom!'],
    sorcererReturn: 'I was hiding under the floorboards.',
    fired: "You're fired",
    cupLine: 'Connected successfully',
    opening: [
      'The worlds are coming apart.',
      'Someone is deleting the whole team - every hero, every song, every game.',
      'The Chrono Coupe crash-lands in the desert, smoking.',
      '"There is one hero who can stop this," says Haulbot Max.',
      '"Who?" asks Ace.',
      '"Nobody knows. We find them one world at a time."',
      'Keep the Coupe safe while it repairs. Then jump.'
    ],
    ending: [
      'Boss Sean is beaten. The deletions stop.',
      'Every world clicks back into place.',
      'The ultimate hero was Michael Scott Winslow all along.',
      'Thanks, Dad. Merry Christmas.',
      'THE END'
    ]
  }
};
// Every hero, enemy and boss keeps its display name, sprite file prefix and stats in this file.
// sprite = file name prefix: art files are <sprite>_<animation>.png (e.g. hero_hauler_idle.png). Change it here to swap a sprite set.
(function (D) {
  for (const id in D.heroes) { const h = D.heroes[id]; h.sprite = h.sprite || 'hero_' + id; h.main = h.main || 'attack'; }
  for (const id in D.enemies) { const e = D.enemies[id]; e.sprite = e.sprite || (e.group === 'boss' ? 'boss_' : 'enemy_') + id; e.main = e.main || 'attack'; }
})(window.DATA);
