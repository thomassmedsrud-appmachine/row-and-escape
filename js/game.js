// ── Row & Escape – Game Loop & State ──

import { CFG } from './config.js';
import { LEVELS, buildLevel } from './levels.js';
import { Boat, Rock, Waterfall, HeartPickup } from './entities.js';
import { ParticleSystem } from './particles.js';
import { Renderer } from './renderer.js';
import { SkillManager } from './skills.js';

export class Game {
  constructor(canvas, ctx, audio, input, storage) {
    this._canvas = canvas;
    this._ctx = ctx;
    this._audio = audio;
    this._input = input;
    this._storage = storage;

    this._renderer = new Renderer(canvas, ctx);
    this._particles = new ParticleSystem();

    this._levelDef = null;
    this._entities = [];
    this._exit = null;
    this._boat = null;
    this._skillManager = null;

    this._camX = 0;
    this._camY = 0;

    this._startTime = 0;
    this._timeElapsed = 0;
    this._paused = false;
    this._pauseStart = 0;
    this._totalPaused = 0;
    this._finished = false;

    this._score = 0;
    this._scoreTickTimer = 0;

    // Screen flash state (for damage feedback)
    this._screenFlashUntil = 0;

    this._floatTexts = [];

    // Callbacks
    this.onLevelComplete = null;
    this.onGameOver = null;
    this.onTimerUpdate = null;
    this.onScoreUpdate = null;
    this.onHeartsUpdate = null;   // replaces onHealthUpdate

    this._lastTime = 0;
    this._raf = null;
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Setup
  // ──────────────────────────────────────────────────────────────────────────

  loadLevel(levelIndex) {
    this._levelDef = LEVELS[levelIndex];
    if (!this._levelDef) return;

    const { entities, exit, startX, startY } = buildLevel(this._levelDef);
    this._entities = entities;
    this._exit = exit;

    this._boat = new Boat(startX, startY);

    this._input.setSwipeCallback((dx, dy, speed) => {
      if (this._paused) return;
      this._boat.applySwipe(dx, dy, speed);
      this._audio.playRow(Math.min(1, speed / 8));
    });

    const equipped = this._storage.data.equippedSkills || [];
    this._skillManager = new SkillManager(this._audio, this._particles);
    this._skillManager.setEquipped(equipped);
    this._skillManager.setBoatRef(this._boat);

    this._particles.clear();
    this._floatTexts = [];
    this._score = 0;
    this._timeElapsed = 0;
    this._totalPaused = 0;
    this._paused = false;
    this._finished = false;
    this._screenFlashUntil = 0;
    this._startTime = 0;
    this._scoreTickTimer = 0;
    this._ambTimer = 0;

    this._camX = startX - this._canvas.width / 2;
    this._camY = startY - this._canvas.height * CFG.CAM_Y_OFFSET;
  }

  start() {
    this._startTime = performance.now();
    this._lastTime = this._startTime;
    this._audio.startAmbient();
    this._audio.startBgMusic(this._levelDef.index);
    this._run();
  }

  stop() {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    this._audio.stopAmbient();
    this._audio.stopBgMusic();
  }

  pause() {
    this._paused = true;
    this._pauseStart = performance.now();
    this._audio.stopBgMusic();
  }

  resume() {
    this._paused = false;
    this._totalPaused += performance.now() - this._pauseStart;
    this._audio.startBgMusic(this._levelDef.index);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Loop
  // ──────────────────────────────────────────────────────────────────────────

  _run() {
    this._raf = requestAnimationFrame((ts) => this._tick(ts));
  }

  _tick(timestamp) {
    if (!this._raf) return;
    this._raf = requestAnimationFrame((ts) => this._tick(ts));

    const rawElapsed = timestamp - this._startTime - this._totalPaused;
    const dt = Math.min(3, (timestamp - this._lastTime) / (1000 / 60));
    this._lastTime = timestamp;

    if (!this._paused) {
      this._timeElapsed = rawElapsed / 1000;
      this._update(dt);
    }
    this._render();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Update
  // ──────────────────────────────────────────────────────────────────────────

  _update(dt) {
    if (!this._boat || !this._levelDef || this._finished) return;
    const worldW = this._levelDef.worldWidth;
    const worldH = this._levelDef.worldHeight;
    const timeLimit = this._levelDef.timeLimit;

    const timeLeft = Math.max(0, timeLimit - this._timeElapsed);
    if (this.onTimerUpdate) this.onTimerUpdate(timeLeft);
    if (timeLeft <= 0) { this._triggerGameOver('time'); return; }

    // ── Boat ────────────────────────────────────────────────────────────────
    this._boat.update(worldW, worldH);

    // Dual-touch rowing
    for (const d of this._input.getActiveDrags()) {
      const len = Math.sqrt(d.dx * d.dx + d.dy * d.dy);
      if (len > 2) this._boat.applySwipe(d.dx, d.dy, len * 0.05);
    }

    // Wake particles
    const spd = Math.sqrt(this._boat.vx ** 2 + this._boat.vy ** 2);
    if (spd > 0.3 && this._boat.wakeTimer % 3 === 0) {
      this._particles.addWake(this._boat.x, this._boat.y, this._boat.vx, this._boat.vy);
    }

    // ── Entities ─────────────────────────────────────────────────────────────
    const enemies = this._entities.filter(e => ['monster', 'enemyBoat', 'storm'].includes(e.type));

    for (const ent of this._entities) {
      if (ent.type === 'monster')     ent.update(this._boat, this._particles, this._audio, dt);
      else if (ent.type === 'storm')  ent.update(this._boat, this._particles, dt);
      else if (ent.type === 'enemyBoat') ent.update(this._boat, this._particles, dt);
      else if (ent.type === 'waterfall') {
        ent.update(dt);
        const pull = ent.getPull(this._boat.x, this._boat.y);
        this._boat.vx += pull.fx * dt;
        this._boat.vy += pull.fy * dt;
      }
      else if (ent.type === 'heartPickup') ent.update(dt);
    }

    this._exit.update(dt);

    // ── Collisions ────────────────────────────────────────────────────────────
    this._checkCollisions(enemies);

    // ── Heart pickup collection ───────────────────────────────────────────────
    for (const ent of this._entities) {
      if (ent.type !== 'heartPickup' || ent.dead) continue;
      const dx = this._boat.x - ent.x, dy = this._boat.y - ent.y;
      if (Math.sqrt(dx * dx + dy * dy) < this._boat.radius + ent.radius) {
        ent.dead = true;
        this._boat.healHeart();
        this._particles.addShieldPop(ent.x, ent.y);
        this._audio.playHeartPickup();
        this._addFloatText('♥ +1', this._boat.x, this._boat.y - 40, '#e74c3c');
        if (this.onHeartsUpdate) this.onHeartsUpdate(this._boat.hearts);
      }
    }

    // ── Dead entity cleanup ────────────────────────────────────────────────
    const beforeCount = this._entities.filter(
      e => ['monster', 'enemyBoat'].includes(e.type)
    ).length;
    this._entities = this._entities.filter(
      e => e.type === 'rock' || e.type === 'waterfall' || !e.dead || e.deathAnim < 1.2
    );
    const afterCount = this._entities.filter(
      e => ['monster', 'enemyBoat'].includes(e.type)
    ).length;
    const killed = beforeCount - afterCount;
    if (killed > 0) {
      this._addScore(killed * CFG.SCORE_KILL);
      this._addFloatText(`+${killed * CFG.SCORE_KILL}`, this._boat.x, this._boat.y - 40);
    }

    // ── Score ticker ──────────────────────────────────────────────────────
    this._scoreTickTimer += dt;
    if (this._scoreTickTimer >= 60) {
      this._scoreTickTimer -= 60;
      this._addScore(CFG.SCORE_PER_SECOND);
    }

    // ── Camera + input boat-pos ─────────────────────────────────────────────
    this._updateCamera(worldW, worldH);
    this._input.setBoatScreenPos(
      this._boat.x - this._camX,
      this._boat.y - this._camY,
      80
    );

    // ── Ambient particles ─────────────────────────────────────────────────
    this._emitAmbientParticles(dt);

    // ── Skills & particles ────────────────────────────────────────────────
    this._skillManager.update();
    this._particles.update();

    // ── Float texts ───────────────────────────────────────────────────────
    for (const ft of this._floatTexts) { ft.life--; ft.y -= 0.8; }
    this._floatTexts = this._floatTexts.filter(ft => ft.life > 0);

    // ── Win / lose checks ────────────────────────────────────────────────
    const exDx = this._boat.x - this._exit.x;
    const exDy = this._boat.y - this._exit.y;
    if (Math.sqrt(exDx * exDx + exDy * exDy) < this._exit.radius + this._boat.radius) {
      this._triggerLevelComplete(timeLeft, timeLimit); return;
    }
    if (this._boat.isDead) { this._triggerGameOver('health'); return; }

    // ── HUD callbacks ────────────────────────────────────────────────────
    if (this.onHeartsUpdate) this.onHeartsUpdate(this._boat.hearts);
    if (this.onScoreUpdate)  this.onScoreUpdate(this._score);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Collisions
  // ──────────────────────────────────────────────────────────────────────────

  _checkCollisions(enemies) {
    const boat = this._boat;

    // vs Rocks
    for (const ent of this._entities) {
      if (ent.type !== 'rock') continue;
      const dx = boat.x - ent.x, dy = boat.y - ent.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = boat.radius + ent.radius;
      if (dist < minDist) {
        // Push out
        const nx = dx / dist, ny = dy / dist;
        boat.x = ent.x + nx * minDist;
        boat.y = ent.y + ny * minDist;
        // Dampen bounce — heavy boat doesn't ricochet hard
        const dot = boat.vx * nx + boat.vy * ny;
        boat.vx -= 2 * dot * nx * 0.4;
        boat.vy -= 2 * dot * ny * 0.4;

        if (boat.takeDamage()) {
          this._onDamaged('rock');
        }
      }
    }

    // vs Enemies
    for (const ent of enemies) {
      if (ent.dead) continue;
      const dx = boat.x - ent.x, dy = boat.y - ent.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = boat.radius + ent.radius;

      if (dist < minDist) {
        if (boat.isSpinning) {
          const nx = dx / dist, ny = dy / dist;
          ent.vx = nx * 5; ent.vy = ny * 5;
          ent.stunUntil = Date.now() + 1000;
          continue;
        }
        if (boat.hasShield) {
          const nx = dx / dist, ny = dy / dist;
          ent.vx = nx * 3; ent.vy = ny * 3;
          this._particles.addShieldPop(boat.x, boat.y);
          continue;
        }
        if (boat.takeDamage()) {
          this._onDamaged(ent.type);
          // Knockback boat
          if (dist > 0) {
            boat.vx += (dx / dist) * 2;
            boat.vy += (dy / dist) * 2;
          }
        }
      }
    }

    // Storm proximity lightning
    for (const ent of this._entities) {
      if (ent.type !== 'storm' || ent.dead) continue;
      const dx = boat.x - ent.x, dy = boat.y - ent.y;
      if (Math.sqrt(dx * dx + dy * dy) < ent.radius + 30 && !boat.hasShield) {
        if (boat.takeDamage()) this._onDamaged('storm');
      }
    }

    // Waterfall damage (sucked in too close)
    for (const ent of this._entities) {
      if (ent.type !== 'waterfall') continue;
      const dx = boat.x - ent.x, dy = boat.y - ent.y;
      if (Math.sqrt(dx * dx + dy * dy) < ent.radius * 0.8) {
        if (boat.takeDamage()) this._onDamaged('waterfall');
      }
    }
  }

  // Called whenever the boat takes a hit — centralises feedback
  _onDamaged(source) {
    this._particles.addSplash(this._boat.x, this._boat.y);
    this._audio.playHit();
    this._screenFlashUntil = Date.now() + CFG.SCREEN_FLASH_MS;
    this._addFloatText('♥ -1', this._boat.x, this._boat.y - 30, '#e74c3c');
    if (this.onHeartsUpdate) this.onHeartsUpdate(this._boat.hearts);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Ambient Particles
  // ──────────────────────────────────────────────────────────────────────────

  _emitAmbientParticles(dt) {
    const theme = this._levelDef?.envTheme;
    if (!theme) return;

    this._ambTimer += dt;
    if (this._ambTimer < 4) return;
    this._ambTimer -= 4;

    const camX = this._camX, camY = this._camY;
    const W = this._canvas.width, H = this._canvas.height;
    const spawnX = camX + Math.random() * W;
    const spawnY = camY + Math.random() * H;

    switch (theme) {
      case 'swamp':
        if (Math.random() < 0.72) this._particles.addFog(spawnX, spawnY);
        if (Math.random() < 0.18) this._particles.addFirefly(
          camX + 30 + Math.random() * (W - 60),
          camY + 80 + Math.random() * (H - 160)
        );
        break;
      case 'ocean':
        if (Math.random() < 0.45) this._particles.addBioluminescence(spawnX, spawnY);
        break;
      case 'bayou':
        if (Math.random() < 0.65) this._particles.addSpore(spawnX, spawnY);
        break;
      case 'volcanic':
        if (Math.random() < 0.82) this._particles.addAsh(camX + Math.random() * W, camY - 10);
        if (Math.random() < 0.32) this._particles.addEmber(
          camX + (Math.random() < 0.5 ? Math.random() * 65 : W - Math.random() * 65),
          camY + Math.random() * H
        );
        break;
      case 'void':
        if (Math.random() < 0.42) this._particles.addVoidSpark(spawnX, spawnY);
        break;
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Camera
  // ──────────────────────────────────────────────────────────────────────────

  _updateCamera(worldW, worldH) {
    const W = this._canvas.width, H = this._canvas.height;
    const targetX = this._boat.x - W / 2;
    const targetY = this._boat.y - H * CFG.CAM_Y_OFFSET;
    this._camX += (targetX - this._camX) * CFG.CAM_LERP;
    this._camY += (targetY - this._camY) * CFG.CAM_LERP;
    this._camX = Math.max(0, Math.min(worldW - W, this._camX));
    this._camY = Math.max(0, Math.min(worldH - H, this._camY));
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Render
  // ──────────────────────────────────────────────────────────────────────────

  _render() {
    if (!this._levelDef || !this._boat) return;
    const ctx = this._ctx;
    const rend = this._renderer;
    const camX = this._camX, camY = this._camY;
    const worldW = this._levelDef.worldWidth;
    const worldH = this._levelDef.worldHeight;

    rend.tick();
    rend.drawBackground(camY, worldH, this._levelDef);
    rend.drawWater(camX, camY, worldW, worldH, this._levelDef);

    for (const ent of this._entities) {
      if (ent.type === 'rock')       rend.drawRock(ent, camX, camY);
      if (ent.type === 'waterfall')  rend.drawWaterfall(ent, camX, camY);
      if (ent.type === 'heartPickup') rend.drawHeartPickup(ent, camX, camY);
    }

    rend.drawExitPortal(this._exit, camX, camY);

    for (const ent of this._entities) {
      if (ent.type === 'monster')    rend.drawMonster(ent, camX, camY);
      if (ent.type === 'storm')      rend.drawStorm(ent, camX, camY);
      if (ent.type === 'enemyBoat')  rend.drawEnemyBoat(ent, camX, camY);
    }

    this._particles.draw(ctx, camX, camY);
    rend.drawBoat(this._boat, camX, camY);

    for (const ft of this._floatTexts) {
      rend.drawFloatText(ctx, ft.text, ft.x - camX, ft.y - camY, ft.life / ft.maxLife, ft.color);
    }

    rend.drawLevelProgress(camY, worldH);

    // Red screen flash on damage
    const flashAge = Date.now() - (this._screenFlashUntil - CFG.SCREEN_FLASH_MS);
    if (Date.now() < this._screenFlashUntil) {
      const intensity = 1 - flashAge / CFG.SCREEN_FLASH_MS;
      rend.drawScreenFlash(ctx, intensity);
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Skills
  // ──────────────────────────────────────────────────────────────────────────

  activateSkill(id) {
    const enemies = this._entities.filter(e => !e.dead);
    const used = this._skillManager.activate(id, enemies);
    if (used) this._addScore(CFG.SCORE_SKILL_USE);
    return used;
  }

  getSkillManager() { return this._skillManager; }

  // ──────────────────────────────────────────────────────────────────────────
  // Score helpers
  // ──────────────────────────────────────────────────────────────────────────

  _addScore(v) { this._score += v; }

  _addFloatText(text, x, y, color = '#f0c040') {
    this._floatTexts.push({ text, x, y, color, life: 70, maxLife: 70 });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Win / Lose
  // ──────────────────────────────────────────────────────────────────────────

  _computeStars(timeLeft, timeLimit) {
    const fraction = timeLeft / timeLimit;
    // Finishing with all 3 hearts gives at least 3 stars (capped there anyway)
    const heartsBonus = this._boat.hearts >= CFG.MAX_HEARTS;
    if (heartsBonus || fraction >= CFG.STARS_3) return 3;
    if (fraction >= CFG.STARS_2) return 2;
    return 1;
  }

  // Progress percentage: 0 = just started, 1 = at exit
  _computeProgress() {
    if (!this._levelDef || !this._boat) return 0;
    const worldH = this._levelDef.worldHeight;
    const startY = worldH - 200;
    const exitY = 180;
    return Math.max(0, Math.min(1, (startY - this._boat.y) / (startY - exitY)));
  }

  _triggerLevelComplete(timeLeft, timeLimit) {
    if (this._finished) return;
    this._finished = true;
    this.stop();

    const stars = this._computeStars(timeLeft, timeLimit);
    const heartsRemaining = this._boat.hearts;
    const unlockedSkill = this._levelDef.unlocksSkill;

    // Hearts bonus score
    if (heartsRemaining === CFG.MAX_HEARTS) {
      this._score += CFG.SCORE_HEART_BONUS;
    }

    this._storage.recordLevel(this._levelDef.index, stars, this._score, unlockedSkill);
    this._audio.playLevelComplete();

    if (this.onLevelComplete) {
      this.onLevelComplete({
        stars, score: this._score, unlockedSkill,
        levelIndex: this._levelDef.index,
        heartsRemaining,
        perfectHearts: heartsRemaining === CFG.MAX_HEARTS,
      });
    }
  }

  _triggerGameOver(reason = 'health') {
    if (this._finished) return;
    this._finished = true;
    this.stop();
    this._audio.playGameOver();

    const progress = this._computeProgress();

    if (this.onGameOver) {
      this.onGameOver({
        score: this._score,
        levelIndex: this._levelDef?.index ?? 0,
        progress,              // 0–1 fraction of level traversed
        reason,                // 'health' | 'time'
      });
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Getters
  // ──────────────────────────────────────────────────────────────────────────

  get currentLevelIndex() { return this._levelDef?.index ?? 0; }
  get score()             { return this._score; }
  get timeElapsed()       { return this._timeElapsed; }
}
