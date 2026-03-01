// ── Row & Escape – Game Entities ──

import { CFG } from './config.js';

// ────────────────────────────────────────
// Player Boat
// ────────────────────────────────────────
export class Boat {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.rotation = -Math.PI / 2;  // facing up
    this.hearts = CFG.MAX_HEARTS;
    this.maxHearts = CFG.MAX_HEARTS;
    this.invincibleUntil = 0;      // timestamp – iframes after hit
    this.hitFlashUntil = 0;        // timestamp – boat flashes red
    this.speedBoostUntil = 0;
    this.shieldUntil = 0;
    this.spinUntil = 0;
    this.spinAngle = 0;
    this.oarAngle = 0;
    this.wakeTimer = 0;
    this.radius = CFG.BOAT_RADIUS;
    this._dead = false;
  }

  get isDead()        { return this._dead; }
  get hasShield()     { return Date.now() < this.shieldUntil; }
  get hasSpeedBoost() { return Date.now() < this.speedBoostUntil; }
  get isSpinning()    { return Date.now() < this.spinUntil; }
  get isInvincible()  { return Date.now() < this.invincibleUntil; }
  get isFlashing()    { return Date.now() < this.hitFlashUntil; }

  applySwipe(dx, dy, speed) {
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = dx / len, ny = dy / len;
    // Clamp speed to 20 so short swipes naturally give small impulses
    const force = Math.min(speed, 20) * CFG.BOAT_SWIPE_FORCE;
    const mult = this.hasSpeedBoost ? CFG.SKILL_SPEED_BOOST_MULT : 1;
    this.vx += nx * force * mult;
    this.vy += ny * force * mult;
  }

  update(worldW, worldH) {
    if (this.isSpinning) this.spinAngle += 0.3;

    // Drag – high value keeps momentum long (heavy boat on water)
    const drag = this.hasSpeedBoost ? 0.96 : CFG.BOAT_DRAG;
    this.vx *= drag;
    this.vy *= drag;

    // Speed cap
    const spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const maxSpd = this.hasSpeedBoost
      ? CFG.BOAT_MAX_SPEED * CFG.SKILL_SPEED_BOOST_MULT
      : CFG.BOAT_MAX_SPEED;
    if (spd > maxSpd) {
      this.vx = (this.vx / spd) * maxSpd;
      this.vy = (this.vy / spd) * maxSpd;
    }

    this.x += this.vx;
    this.y += this.vy;

    // Face direction of movement (slower turn for weightier feel)
    if (spd > 0.3) {
      const targetRot = Math.atan2(this.vy, this.vx);
      let diff = targetRot - this.rotation;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.rotation += diff * 0.07;   // was 0.1 – slower = more inertia feel
    }

    this.oarAngle = Math.sin(Date.now() * 0.005) * 0.4;

    // World clamp
    this.x = Math.max(this.radius, Math.min(worldW - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(worldH - this.radius, this.y));

    this.wakeTimer++;
  }

  // Returns true if damage was actually applied
  takeDamage() {
    if (this.hasShield || this.isInvincible) return false;
    const now = Date.now();
    this.invincibleUntil = now + CFG.INVINCIBILITY_MS;
    this.hitFlashUntil   = now + CFG.HIT_FLASH_MS;
    this.hearts--;
    if (this.hearts <= 0) { this.hearts = 0; this._dead = true; }
    return true;
  }

  healHeart() {
    if (this.hearts < this.maxHearts) this.hearts++;
  }
}

// ────────────────────────────────────────
// Heart Pickup (floating collectible)
// ────────────────────────────────────────
export class HeartPickup {
  constructor(x, y) {
    this.x = x; this.y = y;
    this._baseY = y;
    this.radius = 18;
    this.type = 'heartPickup';
    this.dead = false;
    this.vx = 0; this.vy = 0;
    this._phase = Math.random() * Math.PI * 2;
  }

  update(dt = 1) {
    this._phase += 0.045 * dt;
    this.y = this._baseY + Math.sin(this._phase) * 7; // gentle bob
  }
}

// ────────────────────────────────────────
// Sea Monster
// ────────────────────────────────────────
export class SeaMonster {
  constructor(x, y, config = {}) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.health = config.health || 100;
    this.maxHealth = this.health;
    this.radius = config.radius || 28;
    this.speed = config.speed || 1.2;
    this.type = 'monster';
    this.angle = Math.random() * Math.PI * 2;
    this.bodyOffset = Math.random() * Math.PI * 2;
    this.aggro = false;
    this.aggroRange = config.aggroRange || 200;
    this.frozenUntil = 0;
    this.stunUntil = 0;
    this.burnUntil = 0;
    this.dead = false;
    this.deathAnim = 0;
    this._patrolAngle = Math.random() * Math.PI * 2;
    this._patrolR = 60 + Math.random() * 80;
    this._patrolCX = x; this._patrolCY = y;
    this._roarTimer = 0;
    this._eyeGlow = 0;
    this.color = config.color || '#2ecc71';
    this.eyeColor = config.eyeColor || '#f1c40f';
  }

  get isFrozen() { return Date.now() < this.frozenUntil; }
  get isStunned() { return Date.now() < this.stunUntil; }

  update(boat, particles, audio, dt = 1) {
    if (this.dead) { this.deathAnim += 0.05; return; }
    if (this.health <= 0) {
      this.dead = true;
      particles.addEnemyDeath(this.x, this.y, this.color);
      return;
    }

    if (this.isFrozen || this.isStunned) {
      this.vx *= 0.8; this.vy *= 0.8;
      return;
    }

    if (Date.now() < this.burnUntil) {
      this.health -= 0.3 * dt;
      particles.addFire(this.x + (Math.random() - 0.5) * 20, this.y + (Math.random() - 0.5) * 20);
    }

    const dx = boat.x - this.x, dy = boat.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    this.aggro = dist < this.aggroRange;

    if (this.aggro) {
      const spd = this.speed * dt;
      this.vx += (dx / dist) * spd * 0.15;
      this.vy += (dy / dist) * spd * 0.15;
      this._eyeGlow = Math.min(1, this._eyeGlow + 0.05);

      this._roarTimer--;
      if (this._roarTimer <= 0) {
        this._roarTimer = 200 + Math.random() * 200;
        if (dist < 150) audio.playMonsterRoar();
      }
    } else {
      this._patrolAngle += 0.008 * dt;
      const tx = this._patrolCX + Math.cos(this._patrolAngle) * this._patrolR;
      const ty = this._patrolCY + Math.sin(this._patrolAngle) * this._patrolR;
      const pdx = tx - this.x, pdy = ty - this.y;
      const pdist = Math.sqrt(pdx * pdx + pdy * pdy) || 1;
      this.vx += (pdx / pdist) * 0.08;
      this.vy += (pdy / pdist) * 0.08;
      this._eyeGlow = Math.max(0, this._eyeGlow - 0.02);
    }

    this.vx *= 0.9; this.vy *= 0.9;
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.angle = Math.atan2(this.vy, this.vx);
    this.bodyOffset += 0.05 * dt;
  }
}

// ────────────────────────────────────────
// Storm Cell
// ────────────────────────────────────────
export class Storm {
  constructor(x, y, config = {}) {
    this.x = x; this.y = y;
    this.radius = config.radius || 80;
    this.type = 'storm';
    this.dead = false;
    this.health = config.health || 200;
    this.maxHealth = this.health;
    this._phase = Math.random() * Math.PI * 2;
    this._speed = config.speed || 0.4;
    this._moveDir = Math.random() * Math.PI * 2;
    this._lightningTimer = 0;
    this.frozenUntil = 0;
    this.stunUntil = 0;
    this.burnUntil = 0;
    this.vx = 0; this.vy = 0;
    this.deathAnim = 0;
  }

  get isFrozen() { return Date.now() < this.frozenUntil; }

  update(boat, particles, dt = 1) {
    if (this.dead) { this.deathAnim += 0.05; return; }

    this._phase += 0.025 * dt;

    if (!this.isFrozen) {
      this._moveDir += 0.005 * dt;
      this.vx += Math.cos(this._moveDir) * this._speed * 0.1;
      this.vy += Math.sin(this._moveDir) * this._speed * 0.1;
      this.vx *= 0.95; this.vy *= 0.95;
      this.x += this.vx * dt; this.y += this.vy * dt;
    }

    this._lightningTimer -= dt;
    if (this._lightningTimer <= 0) {
      this._lightningTimer = 40 + Math.random() * 60;
      const dx = boat.x - this.x, dy = boat.y - this.y;
      if (Math.sqrt(dx * dx + dy * dy) < this.radius + 40) {
        const lx = this.x + (Math.random() - 0.5) * this.radius;
        const ly = this.y + (Math.random() - 0.5) * this.radius;
        particles.addStormFlash(lx, ly);
      }
    }
  }
}

// ────────────────────────────────────────
// Enemy Boat
// ────────────────────────────────────────
export class EnemyBoat {
  constructor(x, y, config = {}) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.health = config.health || 60;
    this.maxHealth = this.health;
    this.radius = 22;
    this.type = 'enemyBoat';
    this.rotation = 0;
    this.speed = config.speed || 1.5;
    this.dead = false;
    this.deathAnim = 0;
    this.frozenUntil = 0;
    this.stunUntil = 0;
    this.burnUntil = 0;
    this.aggroRange = config.aggroRange || 300;
    this._charge = false;
    this._chargeCooldown = 0;
  }

  get isFrozen() { return Date.now() < this.frozenUntil; }
  get isStunned() { return Date.now() < this.stunUntil; }

  update(boat, particles, dt = 1) {
    if (this.dead) { this.deathAnim += 0.05; return; }
    if (this.health <= 0) {
      this.dead = true;
      particles.addEnemyDeath(this.x, this.y, '#e74c3c');
      return;
    }

    if (this.isFrozen || this.isStunned) { this.vx *= 0.8; this.vy *= 0.8; return; }

    if (Date.now() < this.burnUntil) {
      this.health -= 0.2 * dt;
      if (Math.random() < 0.1) particles.addFire(this.x, this.y);
    }

    const dx = boat.x - this.x, dy = boat.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < this.aggroRange) {
      this._chargeCooldown -= dt;
      if (this._chargeCooldown <= 0 && dist < 200) {
        this._charge = true;
        this._chargeCooldown = 120;
      }
      const spd = this._charge ? this.speed * 2 : this.speed;
      this.vx += (dx / dist) * spd * 0.12;
      this.vy += (dy / dist) * spd * 0.12;
      if (dist < 60) this._charge = false;
    }

    this.vx *= 0.88; this.vy *= 0.88;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1) {
      this.rotation = Math.atan2(this.vy, this.vx);
    }
  }
}

// ────────────────────────────────────────
// Rock Obstacle (static)
// ────────────────────────────────────────
export class Rock {
  constructor(x, y, config = {}) {
    this.x = x; this.y = y;
    this.radius = config.radius || (18 + Math.random() * 20);
    this.type = 'rock';
    this.dead = false;
    this.vx = 0; this.vy = 0;
    this._points = this._generatePoints();
  }

  _generatePoints() {
    const pts = [];
    const count = 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = this.radius * (0.7 + Math.random() * 0.5);
      pts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
    return pts;
  }

  update() {}
}

// ────────────────────────────────────────
// Waterfall (hazard zone)
// ────────────────────────────────────────
export class Waterfall {
  constructor(x, y, config = {}) {
    this.x = x; this.y = y;
    this.width = config.width || 80;
    this.height = config.height || 40;
    this.type = 'waterfall';
    this.dead = false;
    this.vx = 0; this.vy = 0;
    this.radius = this.width / 2;
    this._phase = 0;
  }

  update(dt = 1) { this._phase += 0.1 * dt; }

  getPull(bx, by) {
    const dx = this.x - bx, dy = this.y - by;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > this.radius * 3) return { fx: 0, fy: 0 };
    const strength = Math.max(0, 1 - dist / (this.radius * 3));
    return { fx: (dx / dist) * strength * 0.8, fy: (dy / dist) * strength * 0.8 };
  }
}

// ────────────────────────────────────────
// Exit Portal
// ────────────────────────────────────────
export class ExitPortal {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.radius = 40;
    this.type = 'exit';
    this._phase = 0;
  }
  update(dt = 1) { this._phase += 0.04 * dt; }
}
