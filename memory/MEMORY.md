# Row & Escape – Project Memory

## Project Overview
Mobile-first PWA rowing game. Top-down view, swipe to row.

## File Structure (18 files)
```
index.html          – Shell; canvas + DOM UI screens overlaid
manifest.json       – PWA manifest (SVG icons)
sw.js               – Cache-first service worker
styles.css          – Mobile-first CSS, screen system
icons/              – icon-192.svg, icon-512.svg
js/
  config.js         – All game constants (CFG object)
  storage.js        – localStorage wrapper
  audio.js          – Web Audio API (procedural music + SFX)
  input.js          – Touch/swipe/mouse handler
  particles.js      – Particle system (wake, fire, ice, lightning…)
  entities.js       – Boat, SeaMonster, Storm, EnemyBoat, Rock, Waterfall, ExitPortal
  skills.js         – SKILL_DEFS + SkillManager
  levels.js         – LEVELS array (3 levels) + buildLevel()
  renderer.js       – Canvas drawing (water, boat, enemies, particles)
  game.js           – Game loop (RAF), physics, collisions, win/lose
  ui.js             – Screen manager, HUD updates, level/skill menus
  main.js           – App entry; wires everything together
```

## Key Architecture Decisions
- ES modules (type="module") – no bundler needed
- Canvas renders everything; DOM divs are UI-only overlaid
- HUD container: `pointer-events: none` so swipes reach canvas; only `#btn-pause` and `.skill-bar` have `pointer-events: all`
- Camera: smooth lerp toward boat at 62% down screen (CFG.CAM_Y_OFFSET)
- Collision: circle-circle; storm/stun/freeze all share cooldown

## Gameplay Notes
- 3 levels: Calm Cove (120s), River Rapids (150s), Tempest Crossing (180s)
- Unlocks: shield (L1), spin (L2), lightning (L3)
- Starting skills: speedBoost only
- Stars based on time remaining / timeLimit fraction (0.6 = 3★, 0.3 = 2★)

## Known Gotchas
- `ctx.roundRect()` requires Chrome 99+/Safari 15.4+ – acceptable for modern mobile
- Always call `ctx.beginPath()` before `ctx.roundRect()` + `ctx.fill()`
- `_finished` flag in game.js prevents double win/lose triggers
- Level rocks use `Math.random()` so layout varies each run (by design)
- Serve with HTTPS or localhost for service worker registration
