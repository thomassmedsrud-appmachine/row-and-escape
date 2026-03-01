// ── Row & Escape – Skills System ──

import { CFG } from './config.js';

export const SKILL_DEFS = {
  speedBoost: {
    id: 'speedBoost',
    name: 'Speed Boost',
    icon: '⚡',
    desc: 'Burst of speed for 3 seconds',
    cooldown: CFG.CD_SPEED_BOOST,
    duration: CFG.SKILL_SPEED_BOOST_DUR,
    color: '#f0c040',
  },
  shield: {
    id: 'shield',
    name: 'Shield',
    icon: '🛡',
    desc: 'Protective bubble for 4 seconds',
    cooldown: CFG.CD_SHIELD,
    duration: CFG.SKILL_SHIELD_DUR,
    color: '#4da8c7',
  },
  spin: {
    id: 'spin',
    name: 'Spin',
    icon: '🌀',
    desc: '360° spin to deflect threats',
    cooldown: CFG.CD_SPIN,
    duration: CFG.SKILL_SPIN_DUR,
    color: '#9b59b6',
  },
  dash: {
    id: 'dash',
    name: 'Dash',
    icon: '💨',
    desc: 'Instant short-range teleport',
    cooldown: CFG.CD_DASH,
    duration: 200,
    color: '#e8f4f8',
  },
  fire: {
    id: 'fire',
    name: 'Fire',
    icon: '🔥',
    desc: 'Burn nearby obstacles & enemies',
    cooldown: CFG.CD_FIRE,
    duration: CFG.SKILL_FIRE_DUR,
    color: '#e74c3c',
  },
  ice: {
    id: 'ice',
    name: 'Ice',
    icon: '❄',
    desc: 'Freeze nearby enemies',
    cooldown: CFG.CD_ICE,
    duration: CFG.SKILL_ICE_DUR,
    color: '#aef2ff',
  },
  lightning: {
    id: 'lightning',
    name: 'Lightning',
    icon: '⚡',
    desc: 'Stun multiple enemies at once',
    cooldown: CFG.CD_LIGHTNING,
    duration: CFG.SKILL_LIGHTNING_DUR,
    color: '#f5f550',
  },
};

export class SkillManager {
  constructor(audio, particles) {
    this._audio = audio;
    this._particles = particles;
    this._equipped = [];      // skill ids (max 3)
    this._cooldowns = {};     // id → timestamp when ready
    this._active = {};        // id → timestamp when expires
    this._boat = null;
  }

  setEquipped(ids) {
    this._equipped = ids.slice(0, 3);
    this._cooldowns = {};
    this._active = {};
  }

  setBoatRef(boat) { this._boat = boat; }

  getEquipped() { return this._equipped; }

  isOnCooldown(id) {
    return this._cooldowns[id] && Date.now() < this._cooldowns[id];
  }

  isActive(id) {
    return this._active[id] && Date.now() < this._active[id];
  }

  getCooldownFraction(id) {
    if (!this._cooldowns[id]) return 0;
    const def = SKILL_DEFS[id];
    if (!def) return 0;
    const remaining = this._cooldowns[id] - Date.now();
    return Math.max(0, remaining / def.cooldown);
  }

  getActiveFraction(id) {
    if (!this._active[id]) return 0;
    const def = SKILL_DEFS[id];
    if (!def) return 0;
    const remaining = this._active[id] - Date.now();
    return Math.max(0, remaining / def.duration);
  }

  activate(id, enemies) {
    if (this.isOnCooldown(id)) return false;
    const def = SKILL_DEFS[id];
    if (!def || !this._boat) return false;

    const now = Date.now();
    this._active[id] = now + def.duration;
    this._cooldowns[id] = now + def.cooldown;
    this._audio.playSkillActivate(id);

    const bx = this._boat.x, by = this._boat.y;

    switch (id) {
      case 'speedBoost':
        this._boat.speedBoostUntil = now + def.duration;
        break;

      case 'shield':
        this._boat.shieldUntil = now + def.duration;
        this._particles.addShieldPop(bx, by);
        break;

      case 'spin':
        this._boat.spinUntil = now + def.duration;
        // Deflect close enemies
        if (enemies) {
          for (const e of enemies) {
            const dx = e.x - bx, dy = e.y - by;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 80) {
              e.vx = (dx / dist) * 4;
              e.vy = (dy / dist) * 4;
              e.stunUntil = now + 1000;
            }
          }
        }
        break;

      case 'dash':
        // Teleport in movement direction
        if (this._boat.vx !== 0 || this._boat.vy !== 0) {
          const len = Math.sqrt(this._boat.vx ** 2 + this._boat.vy ** 2) || 1;
          this._particles.addDash(bx, by);
          this._boat.x += (this._boat.vx / len) * CFG.SKILL_DASH_DIST;
          this._boat.y += (this._boat.vy / len) * CFG.SKILL_DASH_DIST;
          this._particles.addDash(this._boat.x, this._boat.y);
        }
        break;

      case 'fire':
        this._particles.addFire(bx, by);
        if (enemies) {
          for (const e of enemies) {
            const dx = e.x - bx, dy = e.y - by;
            if (Math.sqrt(dx * dx + dy * dy) < 100) {
              e.health = (e.health || 1) - 30;
              e.burnUntil = now + 2000;
            }
          }
        }
        break;

      case 'ice':
        this._particles.addIce(bx, by);
        if (enemies) {
          for (const e of enemies) {
            const dx = e.x - bx, dy = e.y - by;
            if (Math.sqrt(dx * dx + dy * dy) < 120) {
              e.frozenUntil = now + def.duration;
            }
          }
        }
        break;

      case 'lightning':
        this._particles.addLightning(bx, by);
        if (enemies) {
          for (const e of enemies) {
            const dx = e.x - bx, dy = e.y - by;
            if (Math.sqrt(dx * dx + dy * dy) < 200) {
              e.stunUntil = now + 2000;
              e.health = (e.health || 1) - 15;
            }
          }
        }
        break;
    }

    return true;
  }

  update() {
    // Fire continuous particles while speed boost is active
    if (this.isActive('speedBoost') && this._boat && Math.random() < 0.3) {
      // handled in renderer as glow
    }
  }
}
