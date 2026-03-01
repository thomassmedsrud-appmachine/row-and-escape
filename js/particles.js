// ── Row & Escape – Particle System ──

import { CFG } from './config.js';

class Particle {
  constructor(x, y, vx, vy, life, color, radius, type = 'circle') {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.life = life;       // frames
    this.maxLife = life;
    this.color = color;
    this.radius = radius;
    this.type = type;       // 'circle' | 'ring' | 'spark' | 'ripple'
    this.alpha = 1;
    this.drag = 0.96;
    this.dead = false;
  }

  update() {
    this.vx *= this.drag; this.vy *= this.drag;
    this.x += this.vx; this.y += this.vy;
    this.life--;
    this.alpha = this.life / this.maxLife;
    if (this.life <= 0) this.dead = true;
  }

  draw(ctx, camX, camY) {
    const sx = this.x - camX;
    const sy = this.y - camY;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    if (this.type === 'ripple') {
      const progress = 1 - this.alpha;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2 * this.alpha;
      ctx.beginPath();
      ctx.ellipse(sx, sy, this.radius * (1 + progress * 2), this.radius * (0.4 + progress * 0.6), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.type === 'spark') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.radius;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - this.vx * 3, sy - this.vy * 3);
      ctx.stroke();
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.5, this.radius * this.alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class ParticleSystem {
  constructor() {
    this._particles = [];
  }

  get count() { return this._particles.length; }

  update() {
    for (const p of this._particles) p.update();
    if (this._particles.length > CFG.MAX_PARTICLES) {
      this._particles.splice(0, this._particles.length - CFG.MAX_PARTICLES);
    }
    this._particles = this._particles.filter(p => !p.dead);
  }

  draw(ctx, camX, camY) {
    for (const p of this._particles) p.draw(ctx, camX, camY);
  }

  clear() { this._particles = []; }

  // ── Emitters ────────────────────────────────────────────────────────────

  // Wake trail behind boat
  addWake(x, y, vx, vy) {
    const count = 3;
    for (let i = 0; i < count; i++) {
      const p = new Particle(
        x + (Math.random() - 0.5) * 8,
        y + (Math.random() - 0.5) * 8,
        -vx * 0.15 + (Math.random() - 0.5) * 0.5,
        -vy * 0.15 + (Math.random() - 0.5) * 0.5,
        40 + Math.random() * 30,
        `rgba(168,216,234,${0.4 + Math.random() * 0.3})`,
        3 + Math.random() * 4,
        'circle'
      );
      p.drag = 0.93;
      this._particles.push(p);
    }
    // Ripple
    if (Math.random() < 0.3) {
      const r = new Particle(x, y, 0, 0, 50, 'rgba(168,216,234,0.6)', 8, 'ripple');
      r.drag = 1;
      this._particles.push(r);
    }
  }

  // Water splash on collision
  addSplash(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3;
      const p = new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        30 + Math.random() * 20,
        `rgba(168,216,234,${0.5 + Math.random() * 0.5})`,
        2 + Math.random() * 3,
        'circle'
      );
      this._particles.push(p);
    }
    // Big ripple
    const r = new Particle(x, y, 0, 0, 40, 'rgba(255,255,255,0.7)', 12, 'ripple');
    r.drag = 1; this._particles.push(r);
  }

  // Fire skill
  addFire(x, y) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const p = new Particle(
        x + (Math.random() - 0.5) * 20,
        y + (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 1.5,
        -1 - Math.random() * 2,
        20 + Math.random() * 20,
        `hsl(${20 + Math.random() * 40},100%,${50 + Math.random() * 30}%)`,
        4 + Math.random() * 6,
        'circle'
      );
      p.drag = 0.92;
      this._particles.push(p);
    }
  }

  // Ice skill
  addIce(x, y) {
    const count = 10;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 1 + Math.random() * 2;
      const p = new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        40 + Math.random() * 20,
        `rgba(${180 + Math.floor(Math.random()*40)},230,255,0.9)`,
        3 + Math.random() * 4,
        'circle'
      );
      p.drag = 0.9;
      this._particles.push(p);
    }
    const ring = new Particle(x, y, 0, 0, 45, 'rgba(180,230,255,0.9)', 30, 'ripple');
    ring.drag = 1; this._particles.push(ring);
  }

  // Lightning skill
  addLightning(x, y) {
    const count = 15;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      const p = new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        15 + Math.random() * 15,
        `rgba(255,255,${100 + Math.floor(Math.random()*155)},0.9)`,
        1.5,
        'spark'
      );
      p.drag = 0.88;
      this._particles.push(p);
    }
  }

  // Shield pop
  addShieldPop(x, y) {
    for (let i = 0; i < 3; i++) {
      const r = new Particle(x, y, 0, 0, 30 + i * 10, 'rgba(100,200,255,0.6)', 30 + i * 10, 'ripple');
      r.drag = 1; this._particles.push(r);
    }
  }

  // Dash trail
  addDash(x, y) {
    for (let i = 0; i < 8; i++) {
      const p = new Particle(
        x + (Math.random() - 0.5) * 30,
        y + (Math.random() - 0.5) * 30,
        (Math.random() - 0.5),
        (Math.random() - 0.5),
        20,
        'rgba(255,255,200,0.8)',
        3 + Math.random() * 4,
        'circle'
      );
      this._particles.push(p);
    }
  }

  // Enemy death
  addEnemyDeath(x, y, color = '#40c070') {
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      const p = new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        40 + Math.random() * 30,
        color,
        4 + Math.random() * 5,
        'circle'
      );
      this._particles.push(p);
    }
    this.addSplash(x, y, 8);
  }

  // Storm lightning flash
  addStormFlash(x, y) {
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const len = 20 + Math.random() * 40;
      const p = new Particle(
        x, y,
        Math.cos(angle) * (len / 10),
        Math.sin(angle) * (len / 10),
        10,
        'rgba(255,255,100,0.95)',
        2,
        'spark'
      );
      p.drag = 0.7;
      this._particles.push(p);
    }
  }

  // ── Ambient Emitters (per environment) ──────────────────────────────────

  // Swamp: drifting fog wisps
  addFog(x, y) {
    const p = new Particle(
      x + (Math.random() - 0.5) * 45,
      y + (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 0.28,
      -(Math.random()) * 0.18,
      110 + Math.random() * 80,
      `rgba(${55 + Math.floor(Math.random() * 20)},${65 + Math.floor(Math.random() * 18)},${28 + Math.floor(Math.random() * 14)},0.13)`,
      14 + Math.random() * 18,
      'circle'
    );
    p.drag = 0.995;
    this._particles.push(p);
  }

  // Swamp: tiny glowing fireflies
  addFirefly(x, y) {
    const p = new Particle(
      x, y,
      (Math.random() - 0.5) * 0.75,
      (Math.random() - 0.5) * 0.75,
      55 + Math.random() * 55,
      `rgba(195,240,95,${0.55 + Math.random() * 0.45})`,
      1.4 + Math.random() * 1.4,
      'circle'
    );
    p.drag = 0.975;
    this._particles.push(p);
  }

  // Ocean: bioluminescent rising motes
  addBioluminescence(x, y) {
    const g = 175 + Math.floor(Math.random() * 60), b = 155 + Math.floor(Math.random() * 60);
    const p = new Particle(
      x + (Math.random() - 0.5) * 65,
      y + (Math.random() - 0.5) * 42,
      (Math.random() - 0.5) * 0.35,
      -(Math.random()) * 0.28,
      75 + Math.random() * 60,
      `rgba(0,${g},${b},${0.18 + Math.random() * 0.28})`,
      1.8 + Math.random() * 2.8,
      'circle'
    );
    p.drag = 0.992;
    this._particles.push(p);
  }

  // Volcanic: falling ash flakes
  addAsh(x, y) {
    const v = 45 + Math.floor(Math.random() * 28);
    const p = new Particle(
      x + (Math.random() - 0.5) * 32,
      y,
      (Math.random() - 0.5) * 0.45,
      0.28 + Math.random() * 0.38,
      95 + Math.random() * 58,
      `rgba(${v},${Math.floor(v * 0.65)},${Math.floor(v * 0.48)},${0.28 + Math.random() * 0.3})`,
      1.4 + Math.random() * 1.8,
      'circle'
    );
    p.drag = 0.993;
    this._particles.push(p);
  }

  // Volcanic: rising embers
  addEmber(x, y) {
    const r = 215 + Math.floor(Math.random() * 40), g = 55 + Math.floor(Math.random() * 80);
    const p = new Particle(
      x + (Math.random() - 0.5) * 22,
      y,
      (Math.random() - 0.5) * 0.75,
      -(0.45 + Math.random() * 0.95),
      38 + Math.random() * 38,
      `rgba(${r},${g},0,${0.55 + Math.random() * 0.45})`,
      1 + Math.random() * 2,
      'spark'
    );
    p.drag = 0.972;
    this._particles.push(p);
  }

  // Bayou: drifting magic spores
  addSpore(x, y) {
    const hue = 258 + Math.random() * 82;
    const p = new Particle(
      x + (Math.random() - 0.5) * 52,
      y + (Math.random() - 0.5) * 32,
      (Math.random() - 0.5) * 0.45,
      -(Math.random()) * 0.22,
      85 + Math.random() * 68,
      `hsla(${hue},80%,60%,${0.22 + Math.random() * 0.24})`,
      1.4 + Math.random() * 2.4,
      'circle'
    );
    p.drag = 0.993;
    this._particles.push(p);
  }

  // Void: reality sparks
  addVoidSpark(x, y) {
    const hue = 250 + Math.random() * 60;
    const p = new Particle(
      x + (Math.random() - 0.5) * 42,
      y + (Math.random() - 0.5) * 42,
      (Math.random() - 0.5) * 1.4,
      (Math.random() - 0.5) * 1.4,
      22 + Math.random() * 24,
      `hsla(${hue},100%,65%,${0.48 + Math.random() * 0.52})`,
      1,
      'spark'
    );
    p.drag = 0.9;
    this._particles.push(p);
  }
}
