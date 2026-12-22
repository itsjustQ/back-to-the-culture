# Art progress

Current batch: ALL DONE
Current asset: none

## Done
- Batch 1: hero_hauler_idle, hero_hauler_walk
- Batch 2: all 18 manifest hauler files (jump_up/down, swapout, ko, recover, pinned, shot1-3, transform, truck, spin, transform_back (reversed transform), portrait 48x48, silhouette + dark (derived by art_tools/derive.py))

## Failed
- none

## Images generated: 8 (batch1 3, batch2 5)

## Notes
- Hauler chat: https://chatgpt.com/c/6b2aca7f-1540-83e9-85b1-643ecadc6284
- Tools: art_tools/sheet.py (job json, multi-row), record.py, derive.py (silhouette/dark), preview.py
- Batch 3: all 13 hero_ace_* + effects/fx_flyby_jet.png (afterburner baked into jet frames)
- Batch 4: all 14 hero_commando_*
- Images generated through batch 4: 13
- Batch 5: 7 Chrono Coupe runner sheets (car_intact/damaged/heavy/explode/repaired/drive/wrecked); 1 image (total 14)
- Batch 6: bg_desert (single 640x360 per manifest) + 8 ui pieces (buttons x3, joystick base/knob, bar frame, star, bubble); 2 images (total ~16)
- Batch 7: 6 enemy_gangster_* + 7 enemy_policecar_* ; 2 images (total ~19)
- Batch 8: all 34 effects/fx_* + runner pickups, portal, whiteout, crash, sentry, parked (ChatGPT) and road, speedlines (procedural script); 5 images (total ~24)
- Batch A: 8 unlockable heroes (glowfist, chompy, voltrunner, vox, mike, claude, djbooboo, dad): idle, walk, main attack, jump_up/down, ko, portrait each (56 files); 8 images (total ~32). Also fx_digits.png drawn by script.
- Batch B: 17 world backgrounds 640x360 (carrier, forest, harlem, neocity, office, jersey, jls, amazon, gearhold, worldeater, hexmoor, valewick, factory, maze, girders, starfield, djayz), made as two per image and split (9 images, total ~41). D-JAYZ is built from the app screenshots, with blank album tiles and no text.
- REDO (coordinator priority): vox and voltrunner redrawn from the new cast.md looks in fresh chats (no old sheets uploaded). idle, walk, attack, jump_up, jump_down, ko and portrait were replaced and re-recorded, and the old raws were deleted (2 images, total ~44). Warlord Kane boss raw saved as raw/cg_boss_shogun.png, not processed yet.
- Batch C: 9 bosses (shogun, hexking, wizard, overseer, bosssean, brothersean, bosspigeon, splat, worldeater): idle, move, attack and hurt at 128x128 (36 files, 9 images, total ~53). Brother Sean is drawn from his photos, and his skin tone was deepened by script to match them. Wide attack frames are clipped on the leading side. World Eater has small white specks trapped inside its cable loops.
- Batch D part 1: arcade enemies (spook red plus pink/cyan/orange hue variants, bear, barrel, ember, bug diver plus purple shooter variant), street enemies (deputy, kane fighter, leaper, goo gunner) and military (soldier, heli, jet). Each has move, attack, hurt and defeated (64 files, 12 images, total ~65).
- Redraws (user approved): Splat Titan (lime green, crown), Bruiser Bear (real bear, hard hat, safety vest), Crimson Leaper (human acrobat, face visible).
- Batch D finished: all animation/adventure enemies and Dad's real-life cast, two enemies per image. boss_splat_piece added.
- Extras (one pass, no redos):
  - Built by script from existing frames (art_tools/derive2.py, specs in raw/derive_*.txt). Enemy arrive = move. Enemy attack-style extras (pistol, gun, shoot, peck, swing, etc.) = attack. Enemy move-style extras (rush, sprint, run, ride, hover, fly, etc.) = move. retreat/flee = mirrored move. staggered/stunned = repeated hurt. spook red_blue = hue shift. spook red_eyes = last defeated frame. Boss intro = idle; boss defeated = hurt then fade. Boss windups = attack frames 0,0,1,1; punch/slam/slap/bolt/zap/swing = attack. bosspigeon land/lift/drop/flap_off come from the new fly sheet. Hero recover = ko reversed, pinned = ko frames 0-1, swapout = idle then fade, glowfist_stun = ko frames repeated. chompy_shrink = grow reversed, splat_reform = split reversed. claude_glitch and djbooboo_flash = red tint. vox_locked = gray.
  - New images: enemy extras (jet_bomb, heli_pilot_fall, zorbo_choke, bikethief_bike, the four sorcerer forms). Boss extras (brothersean_command, bosspigeon_fly, worldeater_hazard, wizard_smoke, wizard_potion, hexking_summon, overseer_leap, overseer_cage). Boss Sean fired, summon_dark, waste_time, replace. Hero moves for glowfist, chompy (incl. giant set and death), claude, voltrunner, djbooboo_crossfade, dad_summon, dad_mauled, vox_blast. agent.png. splat split and drop. ui_title, ui_opening, ui_ending.
- Total about 100 ChatGPT images. delivered.json has 597 entries, all "done", 0 stand-ins.
- Not mine and left alone: art/debris/*, animal_* (second art agent), titlecards and silhouette/dark/echo variants (script agent).
