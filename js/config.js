// ── Row & Escape – Game Configuration ──

export const CFG = {
  // World
  WORLD_WIDTH: 540,
  TILE: 60,

  // Boat physics — weighted, deliberate rowing feel
  BOAT_DRAG: 0.94,          // high drag = momentum carries long (heavy boat feel)
  BOAT_MAX_SPEED: 4.2,      // 40% slower than before
  BOAT_SWIPE_FORCE: 0.13,   // short swipe → small movement; proportional to drag change
  BOAT_RADIUS: 22,

  // Camera
  CAM_LERP: 0.08,
  CAM_Y_OFFSET: 0.62,

  // Lives / Hearts
  MAX_HEARTS: 3,
  INVINCIBILITY_MS: 1500,   // iframes after taking a hit
  HIT_FLASH_MS: 1500,       // how long boat & screen flash after damage
  SCREEN_FLASH_MS: 400,     // shorter bright-red flash duration

  // Score
  SCORE_PER_SECOND: 2,
  SCORE_SKILL_USE: 10,
  SCORE_KILL: 50,
  SCORE_HEART_BONUS: 200,   // bonus for finishing with all hearts intact

  // Particle budget
  MAX_PARTICLES: 300,

  // Skill durations (ms)
  SKILL_SPEED_BOOST_DUR: 3000,
  SKILL_SPEED_BOOST_MULT: 1.7,  // slightly toned-down on slower boat
  SKILL_SHIELD_DUR: 4000,
  SKILL_SPIN_DUR: 600,
  SKILL_DASH_DIST: 100,
  SKILL_FIRE_DUR: 3000,
  SKILL_ICE_DUR: 4000,
  SKILL_LIGHTNING_DUR: 2000,

  // Cooldowns (ms)
  CD_SPEED_BOOST: 8000,
  CD_SHIELD: 12000,
  CD_SPIN: 5000,
  CD_DASH: 6000,
  CD_FIRE: 10000,
  CD_ICE: 12000,
  CD_LIGHTNING: 14000,

  // Stars thresholds (time remaining fraction)
  STARS_3: 0.55,
  STARS_2: 0.25,
};
