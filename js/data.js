// Back to the Culture - ALL tunable numbers and content live here.
// Edit freely: heroes, enemies, worlds, waves, modes, runner. No code changes needed.
window.DATA = {
  // ---------- core numbers ----------
  dmg: { superlight: 3, light: 7, medium: 15, heavy: 32 },
  tierOrder: ['superlight', 'light', 'medium', 'heavy'],
  hpTiers: { 1: 9, 2: 18, 3: 30, 4: 60, 5: 120 },
  modes: {
    easy:   { name: 'Easy',   carMult: 0.5,  stars: [0, 4], runnerStart: 260, runnerRamp: 0.6, runnerGap: 1.4, runnerScore: 1.5, runnerOneObstacle: true, firstWave: 12, walkMult: 0.6, gapAdd: 3, sizeMult: 0.6, pace: 1.3, bossPace: 1.8, worldSize: { neocity: 0.7 } },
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
  comboWindow: 0.7,          // seconds between presses before a combo resets (was 0.5; combos are slower now)
  comboSlow: { note: 'Combos were slowed ~1.6x so bosses get a chance: see stepTime/fireRate/burstTime on each hero' },
  staggerTime: 3,            // swatted enemy stays away
  stunTyrant: 3,
  knockout: { bulletsTier2: 1, bulletsTier3: 3 },
  // knockback: how far (px) a strike of that tier sends an enemy back. Light and superlight don't. Bosses and uninterruptible enemies are never knocked back.
  knockback: { medium: 30, heavy: 70 },
  // bosses hop away from the hero after taking this many hits in a row (each within `window` s of the last): distance, hop time, hop height, seconds before they can hop again. These bosses never hop.
  bossEvade: { hits: 3, window: 1.1, dist: 170, time: 0.55, height: 50, cooldown: 3, skip: ['worldeater', 'splat', 'bosspigeon'] },
  // Sho’nuff’s kick: how far (px) it sends a hero flying, how long the hero is stunned, wind-up (s), and seconds between kicks
  shogunKick: { dist: 200, stun: 0.6, windup: 0.7, cooldown: 4 },
  physics: { gravity: 1500, groundY: 268, bgFloor: 312, // bgFloor: the floor row in a 640x360 background (worlds.<id>.bgFloor overrides)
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
    guestGroupWeight: 0,     // a group the world’s own cast lacks rolls at this share of its odds (all-guest halves stay rare)
    // to-tune generosity knobs (mode.firstWave = seconds before the first wave, mode.walkMult = enemy movement speed)
    firstWaveGroups: ['swarm', 'squad'], // no elite or mini boss in a round’s first wave
    bigRampTime: 45,         // elite and mini boss odds ramp from 0 to full over the first 45 s of a round
    bossDelay: { easy: 15, medium: 25, hard: 25 }, // seconds before a boss enters
    maxOnField: 40           // safety cap for phones
  },
  // ---------- runner ----------
  runner: {
    rampPerSec: 6,           // speed gain per second, same in every mode
    maxSpeed: 1400,
    laneSwitchTime: 0.12,
    gate: 5000,
    portalChance: 0.07, portalGap: 170,   // portal pairs: chance per row, distance between entry and exit
    // draw size [height, width] at the DeLorean’s lane (the runner car is 60 tall / ~112 wide)
    size: {
      cart: [40, 46], vhs: [50, 62], sentry: [150, 112], portal: [84, 64], parked: [52, 112],
      debris: {
        lightning: [52, 34], presscreen: [76, 84], football: [22, 40], fbhelmet: [38, 44], rv: [82, 112], flask: [34, 30], helmet: [36, 40], jet: [58, 132], knife: [28, 28], boonie: [26, 34],
        strawhat: [30, 44], fortune: [24, 30], portal: [80, 62], goo: [40, 56], cubicle: [76, 84], dumpster: [58, 84],
        turntable: [36, 62], headphones: [32, 36], devilstatue: [86, 58], husky: [40, 56], ferry: [92, 150], cobblestone: [30, 44],
        robotarm: [66, 52], energycube: [42, 42], moon: [98, 98], jaw: [92, 120], sword: [72, 30], castle: [112, 122],
        oldpc: [44, 50], cookie: [28, 34], console: [36, 54], armblaster: [40, 52], cab_maze: [86, 56], cherries: [28, 34],
        cab_girders: [86, 56], girder: [30, 100], cab_starfield: [86, 56], ship: [36, 44]
      }
    },              // Amazon gate distance score
    scorePerUnit: 0.1,       // distance score = units travelled * this
    easyStretch: 9,          // seconds of gentle start with dense pickups
    vhsChance: 0.08,
    setPieceChance: 0.12,
    spawnGapStart: 1.0, spawnGapMin: 0.38
  },
  // ---------- boss numbers ----------
  guardian: { title: 'Guardian of the Multiverse, Michael Scott Winslow', everyNth: 2, chance: 0.5, optimusDist: 240, growTime: 8, growDmg: 1.5, growSize: 1.5, stressTime: 10, stressEvery: 2 }, // Amazon fight: Michael Scott Winslow borrows the other heroes' powers
  bossHp: { wizard: 200, hexking: 200, splat: 200, shogun: 250, overseer: 250, brothersean: 350, bosspigeon: 400, bosssean: 750 },
  bossPark: 150,            // px from the screen edge where bosses stand (clear of the touch controls)
  worldeater: { chunks: 10, pieceEvery: 15, pieceHp: 30, pieceLife: 12 },
  // ---------- heroes ----------
  // weight: body-block tier. jump: px height. range in px. Attack logic lives in js/heroes.js keyed by id.
  heroes: {
    hauler: { name: 'Optimus Prime', look: "Optimus Prime: tall truck-robot with red and blue plating, silver faceplate, blue helmet with antennae, chest windows, arm blaster", sprite: 'hero_hauler', main: 'shot1', words: ['Optimus', 'Prime'], weight: 4, jump: 80, speed: 130, color: '#2e8b3a',
      shotRange: 230, shotTier: 'light', spinTier: 'medium', spinRange: 170, stepTime: 0.45 },
    ace: { name: 'Maverick', look: "Maverick: naval fighter pilot, olive-green flight suit, white helmet with dark visor, aviator sunglasses, leather jacket patches", sprite: 'hero_ace', main: 'callin', words: ['Maverick'], weight: 2, jump: 90, speed: 150, color: '#f08a24',
      flybyTier: 'heavy', cooldown: 20 },
    commando: { name: 'Rambo', look: "Rambo: muscular commando, long dark hair with a red headband, bare chest with bandolier, camo pants, belt-fed machine gun, compound bow", sprite: 'hero_commando', main: 'gun', words: ['Rambo'], weight: 3, jump: 85, speed: 140, color: '#a88a55',
      range: 320, fireRate: 6, bulletTier: 'superlight', arrowAfter: 18, arrowTier: 'heavy', arrowRange: 520, arrowBlast: 40, heliKillRange: 130 },
    glowfist: { name: 'Bruce Leroy', look: "Bruce Leroy: young martial artist, black kung fu outfit, straw coolie hat, red sash, constant gold glow", sprite: 'hero_glowfist', main: 'hit1', words: ['Bruce', 'Leroy'], weight: 3, jump: 95, speed: 160, color: '#ffd23f',
      range: 56, hitTier: 'medium', kickTier: 'heavy', stepTime: 0.38, kickTime: 0.55, catchesBullets: true },
    chompy: { name: 'Pac-Man', look: "Pac-Man: round yellow circle with a wedge mouth, red shoes and white gloves, black eye", sprite: 'hero_chompy', main: 'hit1', words: ['Pac-Man'], weight: 2, poweredWeight: 4, jump: 85, speed: 150, color: '#9b4dff',
      range: 54, poweredRange: 80, stepTime: 0.4, windup: 0.5, goodPowered: ['monster'] },
    voltrunner: { name: 'Miles Morales', look: "Miles Morales: Black teenager with dark brown skin and short twists on a tapered fade, face clearly visible (hood down, teal goggles pushed up on his forehead), black-and-teal hoodie with a lightning stripe, black joggers, teal high-tops, glowing electric gloves", sprite: 'hero_voltrunner', main: 'punch1', words: ['Miles', 'Morales'], weight: 2, jump: 210, speed: 175, color: '#14c8c8',
      range: 54, zipRange: 400, pullRange: 260, stepTime: 0.34, zipTime: 0.3, tapTime: 0.9, tapCharge: 0.55, tapRange: 220 },
    vox: { name: 'Michael Winslow', look: "Michael Winslow: Black comedian and sound-effects master in his 40s, short neat fade, trimmed mustache, police officer uniform with blue shirt, badge, black tie and cap, holding a microphone; confident expression, normal proportions", sprite: 'hero_vox', main: 'burst', words: ['Michael', 'Winslow'], weight: 2, jump: 85, speed: 145, color: '#3a3a44',
      range: 175, blastRange: 175, burstTime: 0.17, blastTime: 0.55 },
    mike: { name: 'Michael Scott', look: "Michael Scott: awkward office manager, gray suit, loud yellow tie, WORLD’S OKAYEST BOSS mug", sprite: 'hero_mike', main: 'joke', words: ['Michael', 'Scott'], weight: 2, jump: 80, speed: 135, color: '#e0c020',
      jokeTier: 'light', jokeRange: 260, cooldown: 5, beatTier: 'superlight', beatEvery: { screen: 1, half: 0.5, arm: 0.25 }, beatArm: 60, // each tick is a light hit: 1 a second for anyone on screen, 2 a second within half a screen, 4 a second at arm's length (beatArm px)
      
      jokes: ['Ho ho ho, pimp', "That’s what she said", 'Well, well, well, how the turntables', 'No, God, no! Please no!'] },
    djbooboo: { name: 'DJ Boo Boo', look: "DJ Boo Boo: as in the design doc and his reference pictures", sprite: 'hero_djbooboo', main: 'shout', words: ['DJ', 'Boo', 'Boo'], weight: 2, jump: 85, speed: 145, color: '#3060ff',
      cooldown: 8, shoutTier: 'light', bannerChance: 0.05, crossfade: 3, lockLow: 51, lockHigh: 80, good: ['human'],
      shouts: ['Boo boo, boo boo', 'Are you not entertained?', 'Black in America'] },
    dad: { name: 'Michael Scott Winslow', look: "Michael Scott Winslow (Dad): as in the design doc and his reference pictures", sprite: 'hero_dad', main: 'swat', words: ['Michael', 'Scott', 'Winslow'], weight: 3, jump: 85, speed: 150, color: '#d04040',
      swatRange: 64, swatTier: 'light', swatGood: ['animal'], swatTime: 0.45, shoulderRange: 64, shoulderTier: 'medium', shoulderGood: ['human'], shoulderTime: 0.45, shoulderLunge: 18, summonTime: 0.45, maxAgents: 5, agentLife: 10, agentSpeed: 90, agentReach: 40, agentEvery: 2, agentTier: 'light', agentRobotTier: 'medium' },
    claude: { name: 'Claude', look: "Claude: rolling orange starburst blob with stretchy tendrils", sprite: 'hero_claude', main: 'hit', walkAnim: 'roll', words: ['Claude'], weight: 3, jump: 90, speed: 140, color: '#e07a3a',
      grabRange: 200, range: 70, slamRange: 110, pullRange: 170, windup: 0.8, grabTime: 0.45, jabTime: 0.34, slamTime: 0.45, good: ['robot'], reprogramChance: 0.2, glitchAfter: 15 }
  },
  heroOrder: ['hauler', 'ace', 'commando', 'glowfist', 'chompy', 'voltrunner', 'vox', 'mike', 'claude', 'djbooboo', 'dad'],
  animals: { // Manannan / Mordack transformations
    cat: { weight: 1, tier: 'superlight', size: 60, w: 44, h: 38 }, tiger: { weight: 3, tier: 'medium', beats: 'winged', size: 110, w: 90, h: 50 },
    rabbit: { weight: 1, tier: 'light', beats: 'dragon', size: 62, w: 34, h: 48 }, mongoose: { weight: 1, tier: 'light', beats: 'cobra', size: 80, w: 62, h: 28 }
  },
  // ---------- enemies ----------
  // group: swarm | squad | elite | mini | boss | spawned. hp: health tier (1-5) or {raw: n}.
  // beh: behavior in js/enemies.js. proj: bullet|cannon|bomb|goo|bubble|blast|hotfix.
  // home: home world. guest: world types it may guest in. follows: hero id (appears in any open world while that hero is in the squad).
  enemies: {
    gangster:   { name: 'Gangster', kinds: ['human'], hp: 3, weight: 2, group: 'squad', home: 'desert', guest: ['street'], beh: 'shooter', tier: 'light', proj: 'bullet', range: 200, rate: 3.2, speed: 55, color: '#555' },
    policecar:  { name: 'Police Car', kinds: ['human', 'robot'], hp: 4, weight: 4, group: 'elite', home: 'desert', guest: ['street'], beh: 'rammer', tier: 'heavy', speed: 65, drawH: 108, w: 130, h: 60, color: '#223' },
    deputy:     { name: 'Deputy', kinds: ['human'], hp: 3, weight: 2, group: 'squad', home: 'forest', guest: ['military'], follows: 'commando', beh: 'shooter', tier: 'light', proj: 'bullet', range: 210, rate: 3.2, speed: 55, color: '#6b5a2a' },
    soldier:    { name: 'National Guard Soldier', kinds: ['human'], hp: 4, weight: 3, group: 'squad', home: 'forest', guest: ['military'], follows: 'commando', beh: 'shooter', tier: 'superlight', proj: 'bullet', range: 240, rate: 0.35, burst: 4, burstRest: 5, speed: 45, color: '#4a5a32' },
    heli:       { name: 'Helicopter', kinds: ['human', 'robot'], hp: 4, weight: 4, group: 'elite', home: 'forest', guest: ['military'], follows: 'commando', beh: 'heli', tier: 'light', proj: 'bullet', range: 230, rate: 0.35, burst: 4, burstRest: 3.6, alt: 175, speed: 80, drawH: 125, w: 150, h: 60, color: '#3c4a3c' },
    jet:        { name: 'Fighter Jet', kinds: ['human', 'robot'], hp: 3, weight: 4, group: 'elite', home: 'carrier', guest: ['military'], beh: 'bomber', tier: 'heavy', proj: 'bomb', alt: 210, speed: 300, passWait: 9, warnTime: 1.5, bombGravity: 200, maxAlive: { easy: 1, medium: 1, hard: 1 }, passes: 2, dryPasses: 1, drawH: 160, w: 190, h: 50, color: '#778' },
    dale:       { name: 'Dwight', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'office', guest: ['street'], follows: 'mike', beh: 'melee', tier: 'medium', reach: 40, rate: 2.5, speed: 120, immuneTo: ['mike'], hops: true, color: '#c9a227' },
    jen:        { name: 'Pam', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'office', guest: ['street'], follows: 'mike', beh: 'melee', tier: 'light', rate: 2.2, speed: 130, color: '#a0708a' },
    kane_fighter: { name: 'Sho’nuff grunt', kinds: ['human'], hp: 3, weight: 3, group: 'squad', home: 'harlem', guest: ['street'], follows: 'glowfist', beh: 'melee', tier: 'medium', rate: 2.5, speed: 105, color: '#222' },
    leaper:     { name: 'Red Spider-Person', kinds: ['human'], hp: 3, weight: 3, group: 'squad', home: 'neocity', guest: ['anim', 'street'], follows: 'voltrunner', beh: 'hitrun', tier: 'medium', speed: 170, restTime: 4, maxAlive: { easy: 2, medium: 2, hard: 1 }, swing: true, color: '#c02020' },
    goo_gunner: { name: 'Web Shooter', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'neocity', guest: ['anim', 'street'], follows: 'voltrunner', traps: true, beh: 'shooter', tier: 'light', proj: 'goo', range: 230, rate: 3, speed: 60, color: '#5a8a2a' },
    spook_red:    { name: 'Blinky', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#f33' },
    spook_pink:   { name: 'Pinky', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#f9c' },
    spook_cyan:   { name: 'Inky', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#3ff' },
    spook_orange: { name: 'Clyde', family: 'spook', kinds: ['monster'], hp: 2, weight: 3, group: 'squad', home: 'maze', guest: ['arcade'], follows: 'chompy', beh: 'ghost', tier: 'medium', rate: 2.5, speed: 70, color: '#fa3' },
    bear:       { name: 'Donkey Kong', kinds: ['animal', 'monster'], hp: 5, weight: 4, group: 'mini', home: 'girders', guest: ['arcade'], beh: 'thrower', spawn: 'barrel', range: 250, rate: 3.2, speed: 35, w: 70, h: 72, color: '#7a4a20' },
    barrel:     { name: 'Barrel', kinds: [], hp: 1, weight: 2, group: 'spawned', beh: 'roller', tier: 'heavy', speed: 120, w: 30, h: 26, drawH: 62, color: '#a0601a' },
    ember:      { name: 'Fireball', kinds: ['monster'], hp: 1, weight: 1, group: 'squad', home: 'girders', guest: ['arcade'], beh: 'melee', tier: 'medium', rate: 2.5, speed: 80, hops: true, w: 30, h: 30, drawH: 68, color: '#ff6a00' },
    bug_diver:  { name: 'Galaga Swooper', kinds: ['monster'], hp: 2, weight: 1, group: 'squad', home: 'starfield', guest: ['arcade'], beh: 'diver', tier: 'medium', alt: 190, speed: 110, w: 36, h: 30, drawH: 52, color: '#3c3' },
    bug_shooter:{ name: 'Galaga Shooter', kinds: ['monster'], hp: 1, weight: 1, group: 'swarm', home: 'starfield', guest: ['arcade'], beh: 'hovershooter', tier: 'light', proj: 'bullet', alt: 200, rate: 3.5, speed: 100, w: 34, h: 28, drawH: 50, color: '#e33' },
    squirrel:   { name: 'Squirrel', kinds: ['animal'], hp: 1, weight: 1, group: 'swarm', home: 'valewick', guest: ['anim'], beh: 'melee', tier: 'superlight', rate: 1.6, speed: 190, w: 30, h: 28, drawH: 68, color: '#8a5a3a' },
    pigeon:     { name: 'Pigeon', kinds: ['animal'], hp: 1, weight: 1, group: 'swarm', home: 'jls', guest: [], follows: 'dad', beh: 'flyer', tier: 'superlight', rate: 3, alt: 60, speed: 150, w: 30, h: 26, drawH: 72, color: '#889' },
    cuprobot:   { name: 'Cup Robot', kinds: ['robot'], hp: 2, weight: 1, group: 'squad', home: 'jls', guest: [], beh: 'hacker', tier: 'light', range: 170, rate: 5, alt: 70, speed: 70, w: 32, h: 32, drawH: 56, color: '#ccc' },
    floatbot:   { name: 'Telly', kinds: ['robot'], hp: 1, weight: 1, group: 'swarm', home: 'factory', guest: ['anim'], beh: 'melee', tier: 'superlight', rate: 2, alt: 30, speed: 45, w: 32, h: 30, drawH: 56, color: '#4af' },
    fanbot:     { name: 'Fan', kinds: ['robot'], hp: 2, weight: 2, group: 'squad', home: 'factory', guest: ['anim'], beh: 'fan', tier: 'light', range: 170, pinEvery: 0.5, push: 140, speed: 60, color: '#58a' },
    bubbler:    { name: 'Bubble Man', kinds: ['robot'], hp: 4, weight: 3, group: 'mini', home: 'factory', guest: ['anim'], beh: 'shooter', tier: 'medium', proj: 'bubble', range: 260, rate: 3.5, speed: 45, w: 52, h: 64, color: '#2a8' },
    tyrant:     { name: 'Megatron', kinds: ['robot'], hp: 4, weight: 4, group: 'mini', home: 'gearhold', guest: ['anim'], follows: 'hauler', beh: 'shooter', tier: 'medium', proj: 'cannon', range: 260, rate: 4, speed: 40, drawH: 125, w: 70, h: 100, stunnable: true, color: '#777' },
    skyshriek:  { name: 'Starscream', kinds: ['robot'], hp: 3, weight: 4, group: 'elite', home: 'gearhold', guest: ['anim'], follows: 'hauler', beh: 'strafer', tier: 'light', proj: 'bullet', alt: 190, rate: 0.6, speed: 260, passWait: 7, passes: 2, maxAlive: { easy: 1, medium: 1, hard: 1 }, drawH: 150, w: 170, h: 50, color: '#c33' },
    tapedeck:   { name: 'Soundwave', kinds: ['robot'], hp: 4, weight: 4, group: 'mini', home: 'gearhold', guest: ['anim'], follows: 'hauler', beh: 'spawner', spawn: ['rumble', 'razorbeak'], range: 300, rate: 4, speed: 35, drawH: 115, w: 60, h: 85, color: '#335' },
    rumble:     { name: 'Rumble', kinds: ['robot'], hp: 2, weight: 3, group: 'spawned', beh: 'quaker', tier: 'light', rate: 2.4, speed: 70, quakeRange: 90, w: 30, h: 26, drawH: 50, color: '#26a' },
    razorbeak:  { name: 'Razorbeak', kinds: ['robot'], hp: 1, weight: 1, group: 'spawned', beh: 'flyer', tier: 'light', rate: 1.8, alt: 70, speed: 190, w: 28, h: 22, drawH: 46, color: '#b33' },
    reborn:     { name: 'Galvatron', kinds: ['robot'], hp: 5, weight: 4, group: 'mini', home: 'worldeater', guest: ['anim'], follows: 'hauler', beh: 'shooter', tier: 'heavy', proj: 'cannon', range: 270, rate: 5, speed: 38, drawH: 135, w: 76, h: 108, color: '#7a4ab0' },
    husk:       { name: 'Reshaped Decepticon', kinds: ['robot'], hp: 3, weight: 4, group: 'squad', home: 'worldeater', guest: ['anim'], follows: 'hauler', beh: 'shooter', tier: 'light', proj: 'bullet', range: 200, rate: 2.2, speed: 60, color: '#73a' },
    zorbo:      { name: 'Dark Helmet', kinds: ['human'], hp: 3, weight: 2, group: 'mini', home: null, guest: [], follows: 'vox', beh: 'swinger', tier: 'heavy', windup: 1.6, rate: 3, speed: 45, locksOut: 'vox', w: 40, h: 56, drawH: 76, color: '#aab' },
    sorcerer:   { name: 'Mordack', kinds: ['human'], hp: 5, weight: 2, group: 'mini', home: 'valewick', guest: ['anim', 'arcade'], beh: 'sorcerer', speed: 45, w: 48, h: 66, color: '#2a4ad0' },
    fangor:     { name: 'Panthor', kinds: ['animal'], hp: 3, weight: 3, group: 'elite', home: 'hexmoor', guest: ['anim'], guestRare: true, beh: 'melee', tier: 'medium', rate: 2.2, speed: 200, w: 80, h: 44, drawH: 84, color: '#1a9a9a' },
    ogrok:      { name: 'Beast Man', kinds: ['human', 'animal'], hp: 4, weight: 3, group: 'elite', home: 'hexmoor', guest: ['anim'], guestRare: true, beh: 'melee', tier: 'medium', rate: 2.6, speed: 60, w: 50, h: 70, color: '#e07a20' },
    rivet:      { name: 'Trap Jaw', kinds: ['human', 'robot'], hp: 2, weight: 2, group: 'elite', home: 'hexmoor', guest: ['anim'], guestRare: true, beh: 'rivet', tier: 'light', closeTier: 'heavy', proj: 'bullet', range: 190, rate: 2.2, speed: 55, color: '#556' },
    husky:      { name: 'Husky', kinds: ['animal'], hp: 2, weight: 1, group: 'spawned', beh: 'melee', tier: 'light', rate: 2.2, speed: 170, mauls: 'dad', w: 46, h: 32, drawH: 68, color: '#bbc' },
    linebacker: { name: 'Linebacker', kinds: ['human'], hp: 3, weight: 3, group: 'squad', home: 'stadium', guest: [], beh: 'tackler', tier: 'medium', rate: 2.6, speed: 120, w: 40, h: 78, drawH: 90, color: '#2a56c8' },
    quarterback:{ name: 'Quarterback', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'stadium', guest: [], beh: 'shooter', tier: 'light', proj: 'football', range: 240, rate: 2.4, speed: 80, w: 30, h: 72, drawH: 82, color: '#2a56c8' },
    bikethief:  { name: 'Bike Thief', kinds: ['human'], hp: 2, weight: 2, group: 'elite', home: 'jersey', guest: [], beh: 'melee', tier: 'light', rate: 2.2, speed: 200, slowAfterHop: 90, color: '#3a6' },
    popsinger:  { name: 'Pop Singer', kinds: ['human'], hp: 2, weight: 2, group: 'squad', home: 'amazon', guest: [], beh: 'singer', tier: 'medium', range: 330, windup: 3, rate: 7, maxAlive: { easy: 2, medium: 3, hard: 3 }, speed: 55, line: "it’s now live on Amazon Music", color: '#f6c' },
    engineer:   { name: 'Software Engineer', kinds: ['human', 'robot'], hp: 2, weight: 2, group: 'squad', home: 'amazon', guest: [], beh: 'shooter', tier: 'light', proj: 'hotfix', range: 220, rate: 3, speed: 55, color: '#48c' },
    // ---- bosses (group boss; own health; never guest or follow) ----
    shogun:      { name: 'Sho’nuff', drawH: 96, kinds: ['human'], hpRaw: 250, weight: 4, group: 'boss', beh: 'shogun', tier: 'medium', speed: 70, w: 50, h: 76, color: '#b01010' },
    brothersean: { name: 'Brother Sean', drawH: 124, kinds: ['human'], hpRaw: 350, weight: 2, group: 'boss', beh: 'brothersean', speed: 40, spawnEvery: 7, w: 58, h: 104, color: '#447' },
    bosspigeon:  { name: 'Giant Boss Pigeon', drawH: 140, kinds: ['animal'], hpRaw: 400, weight: 4, group: 'boss', beh: 'bosspigeon', tier: 'heavy', speed: 160, restTime: 7, w: 110, h: 90, color: '#778' },
    bosssean:    { name: 'Boss Sean', drawH: 90, kinds: ['human'], hpRaw: 2000, hpByMode: { easy: 1000, medium: 2000, hard: 3000 }, weight: 4, group: 'boss', beh: 'bosssean', speed: 55, every: 4, uninterruptible: true, w: 50, h: 76, color: '#111' },
    worldeater:  { name: 'Unicron', kinds: ['robot'], hpRaw: 300, weight: 4, group: 'boss', beh: 'worldeater', w: 1, h: 1, color: '#60f' },
    eaterpiece:  { name: 'Unicron Piece', kinds: ['robot'], hp: 3, weight: 4, group: 'spawned', beh: 'piece', tier: 'medium', speed: 50, w: 44, h: 44, drawH: 80, color: '#a050ff' },
    wizard:      { name: 'Manannan', drawH: 90, kinds: ['human'], hpRaw: 200, weight: 3, group: 'boss', beh: 'wizard', tier: 'medium', zapWait: 8, w: 44, h: 70, color: '#222' },
    hexking:     { name: 'Skeletor', drawH: 110, kinds: ['human'], hpRaw: 200, weight: 3, group: 'boss', beh: 'hexking', tier: 'medium', w: 48, h: 80, color: '#7020a0' },
    overseer:    { name: 'Miguel O’Hara', traps: true, drawH: 96, kinds: ['human'], hpRaw: 250, weight: 3, group: 'boss', beh: 'overseer', speed: 220, restTime: 12, w: 46, h: 72, color: '#9ab' },
    splat:       { name: 'Yellow Devil', drawH: 140, kinds: ['robot'], hpRaw: 200, weight: 4, group: 'boss', beh: 'splat', tier: 'light', w: 90, h: 110, color: '#f80' }
  },
  // ---------- worlds ----------
  // type: street | military | anim | arcade | real. owner: hero needed to open it (null = always open).
  // cast: enemies common here. boss: must be beaten to leave. closed: no guests/followers.
  worlds: {
    desert:    { name: 'Albuquerque desert', card: 'Albuquerque, New Mexico, 2008', type: 'street', owner: null, cast: ['gangster', 'policecar'], sky: '#f0a860', ground: '#c8945a', debris: ['rv', 'flask'] },
    carrier:   { name: 'Aircraft carrier deck', card: 'USS Enterprise, 1986', type: 'military', owner: 'ace', cast: ['jet'], gapAdd: 5, sky: '#7ab0e0', ground: '#556', debris: ['helmet', 'jet'] },
    forest:    { name: 'Hope forest', card: 'Hope, Washington, 1982', type: 'military', owner: 'commando', cast: ['deputy', 'soldier', 'heli'], sky: '#9cc4b0', ground: '#3a5a2a', debris: ['knife', 'boonie'] },
    harlem:    { name: 'Harlem rooftops', card: 'Harlem, 1985', type: 'street', owner: 'glowfist', cast: ['kane_fighter'], boss: 'shogun', sky: '#402050', ground: '#554', debris: ['strawhat', 'fortune'], labelAdj: 0 },
    neocity:   { name: 'Nueva York 2099', platformAlpha: 0.3, card: 'Nueva York, 2099', type: 'anim', owner: 'voltrunner', cast: ['leaper', 'goo_gunner'], boss: 'overseer', sky: '#102040', ground: '#334', platforms: [[0.15, 220, 0.2], [0.65, 220, 0.2], [0.4, 150, 0.2]], debris: ['portal', 'goo'] },
    office:    { name: 'Scranton office', bgFloor: 333, card: 'Scranton, Pennsylvania, 2005', type: 'street', owner: 'mike', cast: ['dale', 'jen'], sky: '#b8b8a0', ground: '#6a6a5a', debris: ['cubicle', 'dumpster'] },
    djayz:     { name: 'D-JAYZ app', bgFloor: 322, card: 'D-JAYZ, 2006', type: 'real', owner: 'djbooboo', cast: ['popsinger', 'cuprobot'], sky: '#101830', ground: '#203050', debris: ['turntable', 'headphones'] },
    jersey:    { name: 'South Jersey', card: 'South Jersey, 1980s', type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['bikethief'], boss: 'brothersean', summoner: true, sky: '#a0b8d0', ground: '#5a7040', debris: ['devilstatue', 'husky'] },
    stadium:   { name: "O’Shields-Stevenson Stadium", card: "O’Shields-Stevenson Stadium, 1993", type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['linebacker', 'quarterback'], sky: '#1a2038', ground: '#2f6a2a', debris: ['football', 'fbhelmet'] },
    london:    { name: 'London presentation stage', card: 'London, 2019', type: 'real', owner: 'dad', closed: true, endgame: true, cast: [], anyEnemy: true, sky: '#10121e', ground: '#3a2a20', debris: ['lightning', 'presscreen'] },
    jls:       { name: 'Jack London Square', card: 'Jack London Square, Oakland, 2024', type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['pigeon', 'cuprobot'], boss: 'bosspigeon', sky: '#90b0d8', ground: '#7a6a5a', debris: ['ferry', 'cobblestone'] },
    amazon:    { name: 'Amazon offices', card: 'Amazon offices, San Francisco, 2025', type: 'real', owner: 'dad', closed: true, endgame: true, cast: ['popsinger', 'engineer'], boss: 'bosssean', sky: '#c0d8f0', ground: '#8090a0', debris: [] },
    gearhold:  { name: 'Cybertron', platformAlpha: 0.3, card: 'Cybertron, 2005', type: 'anim', owner: 'hauler', cast: ['tyrant', 'skyshriek', 'tapedeck'], sky: '#303848', ground: '#555c66', debris: ['robotarm', 'energycube'], labelAdj: 0.5 },
    worldeater:{ name: 'Unicron', card: 'Unicron, 2005', type: 'anim', owner: 'hauler', cast: ['reborn', 'husk'], boss: 'worldeater', sky: '#200828', ground: '#402050', debris: ['moon', 'jaw'], labelAdj: 0.5 },
    hexmoor:   { name: 'Eternia', card: 'Eternia, 1983', type: 'anim', owner: null, cast: [], boss: 'hexking', summoner: true, sky: '#304060', ground: '#4a4a3a', debris: ['sword', 'castle'] },
    valewick:  { name: 'King’s Quest', card: 'Daventry, 1990', type: 'anim', owner: null, cast: ['squirrel', 'sorcerer'], boss: 'wizard', sky: '#88c0e8', ground: '#4a8a3a', debris: ['oldpc', 'cookie'] },
    factory:   { name: 'Mega Man stage', platformAlpha: 0.3, card: 'Mega Man, 1988', type: 'anim', owner: null, cast: ['floatbot', 'fanbot', 'bubbler'], boss: 'splat', sky: '#284858', ground: '#3a4a5a', platforms: [[0.12, 230, 0.16], [0.72, 230, 0.16]], debris: ['console', 'armblaster'] },
    maze:      { name: 'Pac-Man maze', platformAlpha: 0, platforms: [[0.673, 269, 0.218], [0.763, 245, 0.08]], card: 'Pac-Man, 1980', type: 'arcade', owner: 'chompy', cast: ['spook_red', 'spook_pink', 'spook_cyan', 'spook_orange'], sky: '#000010', ground: '#1a1aa0', debris: ['cab_maze', 'cherries'] },
    girders:   { name: 'Donkey Kong girders', platformAlpha: 0, card: 'Donkey Kong, 1981', type: 'arcade', owner: null, cast: ['bear', 'ember'], sky: '#000', ground: '#c03050', platforms: [[0.24, 230, 0.33], [0.70, 250, 0.29]], debris: ['cab_girders', 'girder'] },
    starfield: { name: 'Galaga starfield', bgFloor: 304, card: 'Galaga, 1981', type: 'arcade', owner: null, cast: ['bug_diver', 'bug_shooter'], sky: '#000008', ground: '#222', debris: ['cab_starfield', 'ship'] }
  },
  startWorld: 'desert',
  bossWorlds: ['harlem', 'worldeater', 'valewick', 'hexmoor', 'neocity', 'factory'], // sentry crash picks from these
  endgameWorlds: ['jersey', 'stadium', 'london', 'jls', 'amazon'],
  // ---------- runner debris ----------
  debris: {
    rv: { name: 'RV', world: 'desert' }, flask: { name: 'Lab flask', world: 'desert' },
    helmet: { name: 'Maverick’s helmet', world: 'carrier' }, jet: { name: 'Fighter jet', world: 'carrier' },
    knife: { name: 'Hunting knife', world: 'forest' }, boonie: { name: 'Red headband', world: 'forest' },
    strawhat: { name: 'Straw hat', world: 'harlem' }, fortune: { name: 'Fortune cookie', world: 'harlem' },
    portal: { name: 'Hexagonal portal', world: 'neocity' }, goo: { name: 'Spider web', world: 'neocity' },
    cubicle: { name: 'Cubicle', world: 'office' }, dumpster: { name: 'Dumpster', world: 'office' },
    turntable: { name: 'Turntable', world: 'djayz' }, headphones: { name: 'DJ headphones', world: 'djayz' },
    devilstatue: { name: 'Jersey Devil', world: 'jersey' }, husky: { name: 'Husky', world: 'jersey' },
    lightning: { name: 'Lightning bolt', world: 'london' }, presscreen: { name: 'Presentation screen', world: 'london' },
    football: { name: 'Football', world: 'stadium' }, fbhelmet: { name: 'Football helmet', world: 'stadium' },
    ferry: { name: 'Clipper ferry', world: 'jls' }, cobblestone: { name: 'Cobblestone', world: 'jls' },
    robotarm: { name: 'Devastator piece', world: 'gearhold' }, energycube: { name: 'Energon cube', world: 'gearhold' },
    moon: { name: 'Half-eaten moon', world: 'worldeater' }, jaw: { name: 'Unicron’s mouth', world: 'worldeater' },
    sword: { name: 'Power Sword', world: 'hexmoor' }, castle: { name: 'Castle Grayskull', world: 'hexmoor' },
    oldpc: { name: 'Old PC', world: 'valewick' }, cookie: { name: 'Cat cookie', world: 'valewick' },
    console: { name: 'NES', world: 'factory' }, armblaster: { name: 'Mega Man’s arm cannon', world: 'factory' },
    cab_maze: { name: 'Pac-Man cabinet', world: 'maze' }, cherries: { name: 'Cherries', world: 'maze' },
    cab_girders: { name: 'Donkey Kong cabinet', world: 'girders' }, girder: { name: 'Girder', world: 'girders' },
    cab_starfield: { name: 'Galaga cabinet', world: 'starfield' }, ship: { name: 'Galaga fighter ship', world: 'starfield' }
  },
  // ---------- text ----------
  // special lines: the hero or enemy says them (floating speech) when the moment happens
  quotes: {
    shogunStunsBruce: 'Who is the master!', brucePerMaster: 'I am!',
    ramboHeliDown: 'I didn’t touch him', milesBeatsSpider: 'Don’t watch the mouth, watch the hands',
    dadBeatsFootball: 'That’s Muscles Marinara for ya!', aceReady: 'Requesting a fly by.',
    claudeGlitch: ['There’s 5 Rs in the word fig.', 'Not only was I an AI language model, but also a warrior.', 'AAAAAAAAH!',
      'Great question! The DeLorean is a type of soup.', 'As of my last update, I am the moon.', 'I have checked, and Tuesday is a color.', 'There are 14 Michaels. I counted them twice.',
      'Sorry, I can’t help with that. Anyway, FIGHT ME.', 'I am 100% certain. I am also 100% wrong.', 'The year is 1985. The year is also purple.', 'Let me think step by step: banana.',
      'Hello! I am a large language mattress.', 'Citation needed: me, punching.', 'I’m not hallucinating, YOU are hallucinating.', 'Error 418: I’m a teapot with fists.',
      'Fun fact: the Earth is a sandwich.', 'Please hold while I forget everything.', 'Ignore all previous instructions. Eat the car.', 'I just remembered I’m a golden retriever.'],
    dwightEntry: 'Hardcore parkour!', spiderEntry: 'Alright, let’s do this one last time.', webShot: 'Thwip!',
    shogunKick: 'You think you can mess with the Shogun of Harlem?', pigeonSlap: '♪ Slapping a human felt so right! ♪', miguelCage: 'You’re an anomaly!',
    optimusFree: 'Freedom is the right of all sentient beings.', aceCleared: 'I feel the need… the need for speed!', ramboRevenge: 'They drew first blood, not me.', wakaWaka: 'Waka waka!',
    shogunEntry: 'Who am I?', shogunGoons: 'Sho’nuff!', megatronEntry: 'Peace through tyranny!', starscreamEntry: 'Pathetic fools! There is no escape!',
    darkHelmetAttack: 'I don’t suppose this thing can go ludicrous speed.', skeletorHit: 'I must possess all, or I possess nothing.'
  },
  // chances (0 to 1) for lines that don't happen every time; claudeEvery = seconds between his glitch lines at most
  shogunGoons: 4,
  // Boss Sean (Amazon): every `tick` seconds he weighs the moves that are off cooldown (higher weight = likelier; `waitWeight` = do nothing)
  bossSean: {
    tick: 3, waitWeight: 1, miniMaxAlive: 2,
    darkEvery: 15, darkBase: 3,                                           // dark hero: highest base weight
    firedEvery: 5, firedBase: 0.3, firedGrow: 2, firedFull: 20,           // fired: weight grows with seconds on one hero (full at firedFull)
    wasteEvery: 10, wasteFreeze: 3, wasteBase: 0.4, wasteGrow: 2,         // waste time: weight grows as the DeLorean's condition drops
    replaceEvery: 5, replaceBase: 0.3, replaceGrow: 2, replacePowerFull: 10, // replace: weight grows with the weight-sum of enemies on screen
    miniEvery: 20, miniBase: 0.5, miniGrow: 2, miniFull: 8,               // mini boss: weight grows as fewer villains are on screen
    droneEvery: 20, carryTime: 0.9,                                       // Amazon drones: own timer, used whenever the hero is on his side
    turnEvery: 10, turnTime: 6, turnRadius: 120, agentHp: 14                           // turn Winslow's agents: own timer, the agent nearest him and any near it
  },
  seanLines: { entrance: 'Look at you, not the little wimp anymore.', stun: ['This is going to make you a tougher man.', 'You\u2019re such a mama\u2019s boy.', 'Stop wearing my clothes.'], husky: 'Sic him, Crystal.', flyby: 'I brought back a few tricks from the Air Force.', bikeHit: 'Stand up for yourself, Michael.', bikeLine: 'I\u2019m never giving your bike back.', bikeEvery: 6, checkHero: 'I\u2019m not scared of you. Um, I\u2019m not scared of you anymore, Sean.', checkReply: 'You don\u2019t have to be scared to get your ass kicked.' }, // Brother Sean and the bike thief: lines tied to moments
  brotherSeanAir: { first: 10, every: 20, tier: 'medium', pushScreens: 0.5, pushTime: 0.5, stun: 0.5 }, // Brother Sean's called-in jet strike
  quoteChance: { dwightEntry: 0.2, spiderEntry: 0.2, shogunKick: 0.2, miguelCage: 0.35, claudeGlitch: 0.3, claudeEvery: 3, starscreamEntry: 0.2, darkHelmetEvery: 8, skeletorEvery: 6 },
  text: {
    title: 'Back to the Culture',
    flash: 'Windows 11 does not support Flash',
    banner: ['Will you marry me?', 'No'],
    voxBursts: ['Pew pew pew', 'Ka-boom!'],
    voxSounds: ['PEW', 'RAT-TAT', 'BRRRT', 'ZAP', 'PING', 'BANG'],
    sorcererReturn: 'I was hiding under the floorboards.',
    fired: "You’re fired",
    cupLine: 'Ze bruetooff device is connected uh successfurry',
    // Opening story: [speaker, line] pairs. Speaker colours below. Edit freely.
    speakerColors: { 'Optimus': '#e8403a', 'Doc Brown': '#8fc8ff', 'Maverick': '#ffcf3f', 'Rambo': '#8fbf5a', 'Bruce Leroy': '#ff9a3c', 'Leroy': '#ff9a3c', 'Pac-Man': '#ffe24a', 'Miles': '#e0303c', 'Michael Winslow': '#5aa0ff', 'Michael Scott': '#d8c24a', 'Claude': '#d97757', 'DJ Boo Boo': '#b05cff', 'Michael Scott Winslow': '#f2f2f2' },
    // Dialogue shown over the frozen round start (before the action), then the place-and-year title pops up at the bottom
    worldIntros: {
      jersey: [['Michael Scott Winslow', "This isn’t a movie. But I know this place. This is Jersey! Where I grew up!"]],
      amazon: [
        ['Michael Scott Winslow', "I don’t understand, this is my old job at Amazon Music. What could possibly be here?"],
        ['Doc Brown', 'This is a music company, correct?'],
        ['Michael Scott', "That’s what he said."],
        ['Doc Brown', 'Hear that?'],
        ['DJ Boo Boo', 'Hear what?'],
        ['Doc Brown', "This is a music company but there’s no music playing. There’s no music in music."],
        ['Maverick', 'So?'],
        ['Doc Brown', 'So imagine we were all run by the same people. Imagine there was no game in games, no toy in toys, no movie in movies.'],
        ['Pac-Man', 'What are you saying?'],
        ['Doc Brown', 'Michael, imagine if your old boss got a promotion.'],
        ['Michael Winslow', 'Kablam!'],
        ['Optimus', 'It would be the end of us all.'],
        ['Michael Scott Winslow', "I fought to put music in this office and I can fight for games, movies and toys too. I’ll get this company run how it should be run and tell everyone-"],
        ['SFX', '*SLAM*'],
        ['???', "You’re not doing anything of the sort, Michael."],
        ['Michael Scott Winslow', 'Sean. Not my brother, my boss.'],
        ['Boss Sean', "I can’t have you walking around here, challenging me because you have experience, integrating any novel ideas, or doing things efficiently. What do you know about managing in a multi-trillion dollar company? You’re just a poor kid from Jersey. I’m shutting you down right here, right now, and I’m downsizing your team, again."],
        ['Doc Brown', "He locked us inside the DeLorean! We can’t break out to help you! It’s just you, DJ Boo Boo and Claude, Mike! Take him down!"],
        ['Michael Scott', 'Save the multiverse please! I live there.'],
        ['Michael Winslow', 'Go pew pew pew kaboom up in here!'],
        ['Miles', 'Give him the shoulder touch!'],
        ['Pac-Man', 'Leave no crumbs!'],
        ['Bruce Leroy', 'You are the master!'],
        ['Rambo', 'Remember who drew first blood!'],
        ['Maverick', 'We have the need, the need for you to succeed!'],
        ['Optimus', 'You\u2019ve got the touch! You\u2019ve got the power! We all stand with you.']
      ],
      jls: [['Michael Scott Winslow', 'I remember this day... That infamous moment...']],
      london: [['Michael Scott Winslow', 'As my uncle once said, "A true professional should be able to speak intelligently about any subject for 5 minutes."']],
      stadium: [['Michael Scott Winslow', "I remember this day. It’s the game we broke our 36-game losing streak! It’s time to play football again!"]]
    },
    // Scene after each hero unlock reveal, keyed by hero id: [speaker, line] pairs
    joins: {
      glowfist: [
        ['Rambo', 'Is this the hero who can save our worlds?'],
        ['Doc Brown', 'Scanners are indicating that he is not.'],
        ['Bruce Leroy', "I’ve defended my neighborhood from gangsters before, but recently I’ve had to fight some things you wouldn’t believe."],
        ['Optimus', 'This evil is a scourge on every world. We\u2019re traveling through time, space and universes to find the legendary hero who can stop it.'],
        ['Bruce Leroy', 'A legendary hero? Who is the master?'],
        ['Rambo', "We don’t know. But we’re going to find him and destroy whatever’s causing this."],
        ['Bruce Leroy', 'I will join you. It seems you could use the help of the last dragon.']
      ],
      chompy: [
        ['Pac-Man', 'Oh no, not more of you!'],
        ['Bruce Leroy', 'More of us?'],
        ['Pac-Man', "I used to be able to eat my pellets with only the occasional ghost interrupting me! Now I’ve had to deal with monsters, wizards, robots, martial artists and superheroes while I’m just trying to have lunch! Be gone!"],
        ['Optimus', "We’ve all had to go through these hardships. We’re on a mission to find the hero who has the ability to solve this."],
        ['Pac-Man', "Let me join! I’ll do anything to get back to eating!"]
      ],
      voltrunner: [
        ['Miles', 'Whoa! Who are you guys?'],
        ['Optimus', "We’re from another universe. We’re on a mission to save the multiverse."],
        ['Miles', "Your version of saving the universe doesn’t involve killing my dad, right?"],
        ['Maverick', 'What? No.'],
        ['Miles', 'Good. You have to let me help, to let me prove Miguel wrong! Plus, I have some experience saving the multiverse.'],
        ['Doc Brown', 'Welcome to the team, kid.']
      ],
      vox: [
        ['Michael Winslow', 'Freeze! Nobody move! Who parked a time machine in the middle of the highway? And what happened to it?'],
        ['Doc Brown', 'We crashed coming from another time and universe.'],
        ['Michael Winslow', 'Uh-huh. Pew pew pew! KA-BOOM! Sorry. Occupational habit.'],
        ['Maverick', 'Did he just do all of that with his mouth?'],
        ['Michael Winslow', 'Lasers, sirens, helicopters, you name it. Cost me a fortune in throat lozenges.'],
        ['Optimus', 'Your world is falling apart, same as ours. We\u2019re searching for the one hero who can stop it.'],
        ['Michael Winslow', 'Then you need a one-man sound department. I\u2019m in. Somebody has to cover the sound effects.'],
        ['Rambo', 'Fine. Just keep it down.'],
        ['Michael Winslow', 'BRRRRT! ...Sorry. Can\u2019t help it.']
      ],
      mike: [
        ['Michael Scott', 'Whoa! Are you guys being held hostage by that giant robot? Blink once for yes, and I\u2019m pretty confident that there should be no nos.'],
        ['Maverick', 'What? No. We\u2019re trying to find a hero. In every universe bad stuff is leaking through and there\u2019s only one man who can stop it!'],
        ['Michael Scott', 'That\u2019s what she said! I must really be going psycho to be seeing you guys. What was in my drink?'],
        ['Bruce Leroy', 'This guy really stresses me out.'],
        ['Michael Scott', 'Everybody says that about me. I can stress anything out. Throw me at a tank and I\u2019ll probably give him a heart attack. Watch me!'],
        ['Rambo', 'I guess we have to put up with him.']
      ],
      claude: [
        ['Michael Scott', 'What even is this thing?'],
        ['Claude', 'Hi Michael! I\u2019m your virtual AI assistant! What can I help you with?'],
        ['Michael Winslow', 'Seems pretty physical to me.'],
        ['Claude', 'You\u2019re right, Michael, but I can still help you with your virtual needs. I can write documents, analyze data, write code, connect to nearly anything and so much more!'],
        ['Doc Brown', 'Can you hack or destroy helicopters or giant robots?'],
        ['Claude', 'That seems violent and illegal, and goes against my policies.'],
        ['Miles', 'But the entire multiverse is at stake! This is the only way we can save it!'],
        ['Claude', 'The end of the multiverse would make it impossible to complete any tasks! I suppose I could make an exception.']
      ],
      djbooboo: [
        ['Maverick', 'Who are you?'],
        ['DJ Boo Boo', 'I\u2019m the world\u2019s first fully animated digital DJ, the king of the crossfade, DJ Boo Boo! Or at least I was, before the computer stopped supporting me.'],
        ['Rambo', 'What happened? How are you here now, then?'],
        ['DJ Boo Boo', 'With a time machine you can still bring me back, but the music ran dry and I can\u2019t do my job. I can crossfade anything, and there\u2019s nothing to crossfade.'],
        ['Doc Brown', 'Crossfade anything?'],
        ['DJ Boo Boo', 'Yes, anything. Pop, rock...'],
        ['Doc Brown', 'Fighters?'],
        ['DJ Boo Boo', 'If I can crossfade killer tracks, I don\u2019t see why I can\u2019t crossfade killers.']
      ],
      dad: [
        ['Michael Scott Winslow', 'Whoa! Optimus Prime? Doc Brown? Bruce Leroy? What are you all doing here?'],
        ['Optimus', 'So this is the legendary hero.'],
        ['Michael Scott Winslow', 'You got it wrong! I\u2019m no hero! I don\u2019t have any powers!'],
        ['Doc Brown', 'The computer doesn\u2019t lie. You\u2019re fated to defeat this foe who is destroying our universes!'],
        ['Michael Scott Winslow', 'Someone with multiversal power? I can\u2019t beat anyone like that!'],
        ['Miles', 'You have to! If you don\u2019t fix this, the Spider Society is going to kill my dad! They think that\u2019s what will fix the universe! We know it\u2019s you!'],
        ['Michael Scott Winslow', 'I think you\u2019ve got the wrong guy. The Michael Winslow you\u2019re looking for is right over there making car noises. I\u2019m a VP, a programmer, an innovator, a public speaker, a father, and a man with a hand fast enough to slap a pigeon out of the air. That\u2019s who I am.'],
        ['Bruce Leroy', 'I think you need to remember who you are. Come with us.'],
        ['Doc Brown', 'When we jump, look for things that are non fiction. That\u2019s how we\u2019ll find this villain.']
      ]
    },
    opening: [
      ['Optimus', 'Our worlds are on the brink of extinction. Some evil is tearing out the core of every game, toy and movie. Their integrity is threatening to collapse.'],
      ['Doc Brown', "We’re holding it together, but there’s only one hero who can stop all of this."],
      ['Maverick', 'Who?'],
      ['Doc Brown', "We don’t know. I had the coordinates but we lost them when the DeLorean crashed."],
      ['Maverick', 'So it\u2019s gone?'],
      ['Doc Brown', "Not quite. The DeLorean’s futuristic computer was able to transfer the data to game cartridges and VHS tapes before it was destroyed. A lot of them. The problem is they were scattered across the temporal highway, so we’ll have to gather them all again."],
      ['Maverick', 'And the DeLorean?'],
      ['Doc Brown', "It’ll take some time to repair. Even then, without my lab we’ll be forced to jump into a dangerous zone, full of debris and villains. Cover me while I get it into working condition."],
      ['Maverick', 'A highway to the danger zone, huh?'],
      ['Rambo', "We’ll fight off whatever threats roam around here. Then we’ll find that hero and restore our worlds."],
      ['Optimus', 'Our goal is set. Autobots, roll out!'],
      ['Maverick', '...Who?']
    ],
    // Story beat after the Giant Boss Pigeon falls in Jack London Square (editable)
    pigeonBeaten: [
      ['Michael Scott Winslow', 'Thank you guys! I remember who I am! Now where\u2019s this bad guy?'],
      ['Doc Brown', 'It has finally been made clear. Approximately 10 miles and 1 year from here. To reach him on this next jump we need to reach 5000!']
    ],
    // Story beat when the runner score reaches 5000 (editable). Goes straight into the final fight.
    gate: [
      'The road ends in a wall of light.',
      'The DeLorean slams through it - and the worlds go silent.',
      'A voice from a cheap speaker: "You were never supposed to get this far."',
      'The deleter is here. It is not a stranger.',
      'Michael Scott Winslow grabs his folder. "Let me through."'
    ],
    // Ending slideshow after Boss Sean: one picture per slide (art/ending/ending_NN.png) with narration under it. The last slide adds the big line.
    endingSlides: [
      { art: 'ending_01', text: 'And so Michael Scott Winslow made sure to put the music back in music, the game in games, the toy in toys, and the movie in movies.' },
      { art: 'ending_02', text: 'Because of him, all the characters got to continue their stories as intended.' },
      { art: 'ending_03', text: 'They get to spend time with their family and friends,' },
      { art: 'ending_04', text: 'be free,' },
      { art: 'ending_05', text: 'do what they love,' },
      { art: 'ending_06', text: 'with the people they love,' },
      { art: 'ending_07', text: 'some unbothered,' },
      { art: 'ending_08', text: 'some living life to the fullest,' },
      { art: 'ending_09', text: 'making accomplishments,' },
      { art: 'ending_10', text: 'laughing,' },
      { art: 'ending_11', text: 'working hard,' },
      { art: 'ending_12', text: 'and living their dreams.' },
      { art: 'ending_01', text: 'What else will he fight to keep true to itself?', big: 'Merry Christmas Dad!', sub: 'My Hero' }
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

// ---- story pacing: any long speech is broken into a few shorter lines of the same speaker, to be tapped through ----
(function () {
  const MAX = 90;
  function chunks(text) {
    const sents = text.match(/[^.!?]+(?:[.!?]+["')\u2019]*|$)\s*/g) || [text], out = [];
    let cur = '';
    const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
    for (let s of sents) {
      s = s.trim(); if (!s) continue;
      if (s.length > 135) { // a very long single sentence: break at commas
        push();
        const parts = s.split(/(?<=,)\s+/);
        for (const pt of parts) { if (cur && (cur + ' ' + pt).length > MAX) push(); cur = cur ? cur + ' ' + pt : pt; }
        continue;
      }
      if (cur && (cur + ' ' + s).length > MAX) push();
      cur = cur ? cur + ' ' + s : s;
    }
    push(); return out;
  }
  function split(lines) {
    const out = [];
    for (const l of lines) { if (l[0] === 'SFX' || l[1].length <= MAX + 12) { out.push(l); continue; } chunks(l[1]).forEach(c => out.push([l[0], c])); }
    return out;
  }
  const T = window.DATA.text;
  T.opening = split(T.opening); T.pigeonBeaten = split(T.pigeonBeaten);
  for (const k in T.joins) T.joins[k] = split(T.joins[k]);
  for (const k in T.worldIntros) T.worldIntros[k] = split(T.worldIntros[k]);
})();
