// ── Row & Escape – UI / Screen Manager ──

import { LEVELS } from './levels.js';
import { SKILL_DEFS } from './skills.js';

export class UI {
  constructor(app) {
    this._app = app;
    this._currentScreen = null;
    this._lastLevelResult = null;

    this._screens = {
      start:          document.getElementById('screen-start'),
      'level-select': document.getElementById('screen-level-select'),
      game:           document.getElementById('screen-game'),
      pause:          document.getElementById('screen-pause'),
      'level-complete': document.getElementById('screen-level-complete'),
      'game-over':    document.getElementById('screen-game-over'),
      skills:         document.getElementById('screen-skills'),
    };

    this._hud = {
      timer:    document.getElementById('hud-timer'),
      score:    document.getElementById('hud-score'),
      hearts:   [
        document.getElementById('heart-0'),
        document.getElementById('heart-1'),
        document.getElementById('heart-2'),
      ],
      skillBar: document.getElementById('skill-bar'),
    };

    this._bindEvents();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Screen Management
  // ──────────────────────────────────────────────────────────────────────────

  showScreen(name) {
    // Deactivate all
    for (const [, el] of Object.entries(this._screens)) {
      el.classList.remove('active');
      el.classList.add('hidden');
    }
    this._currentScreen = name;
    const el = this._screens[name];
    if (!el) return;
    el.classList.remove('hidden');
    requestAnimationFrame(() => el.classList.add('active'));

    // Screen-specific setup
    if (name === 'level-select') this._buildLevelSelect();
    if (name === 'start') this._updateStartScreen();
    if (name === 'skills') this._buildSkillsMenu();
  }

  showGameHUD() {
    const el = this._screens['game'];
    el.classList.remove('hidden');
    requestAnimationFrame(() => el.classList.add('active'));
    this._buildSkillBar();
    this.updateHearts(3);   // always start full
  }

  hideGameHUD() {
    const el = this._screens['game'];
    el.classList.remove('active');
    el.classList.add('hidden');
  }

  showOverlay(name) {
    const el = this._screens[name];
    if (!el) return;
    el.classList.remove('hidden');
    requestAnimationFrame(() => el.classList.add('active'));
  }

  hideOverlay(name) {
    const el = this._screens[name];
    if (!el) return;
    el.classList.remove('active');
    setTimeout(() => el.classList.add('hidden'), 300);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // HUD Updates (called each frame from game)
  // ──────────────────────────────────────────────────────────────────────────

  updateTimer(secondsLeft) {
    const m = Math.floor(secondsLeft / 60);
    const s = Math.floor(secondsLeft % 60);
    const str = `${m}:${s.toString().padStart(2, '0')}`;
    if (this._hud.timer.textContent !== str) {
      this._hud.timer.textContent = str;
      if (secondsLeft < 30) this._hud.timer.style.color = '#e74c3c';
      else this._hud.timer.style.color = '';
    }
  }

  updateScore(score) {
    this._hud.score.textContent = score.toLocaleString();
  }

  // hearts = number of remaining hearts (0–3)
  updateHearts(hearts) {
    for (let i = 0; i < this._hud.hearts.length; i++) {
      const el = this._hud.hearts[i];
      if (!el) continue;
      const full = i < hearts;
      el.classList.toggle('heart-empty', !full);
      el.classList.toggle('heart-full',   full);
    }
  }

  updateSkillCooldowns() {
    const sm = this._app.game.getSkillManager();
    if (!sm) return;
    for (const id of sm.getEquipped()) {
      const btn = document.getElementById(`skill-btn-${id}`);
      if (!btn) continue;
      const cd = sm.getCooldownFraction(id);
      const overlay = btn.querySelector('.skill-cooldown-overlay');
      if (overlay) {
        overlay.style.transform = `scaleY(${cd})`;
        overlay.style.opacity = cd > 0 ? '1' : '0';
      }
      btn.classList.toggle('on-cooldown', cd > 0);
      btn.classList.toggle('active-skill', sm.isActive(id));
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Start Screen
  // ──────────────────────────────────────────────────────────────────────────

  _updateStartScreen() {
    const save = this._app.storage.data;
    const contBtn = document.getElementById('btn-continue');
    if (save.highestLevel > 0) {
      contBtn.classList.remove('hidden');
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Level Select
  // ──────────────────────────────────────────────────────────────────────────

  _buildLevelSelect() {
    const container = document.getElementById('level-list');
    container.innerHTML = '';
    const save = this._app.storage.data;

    for (const lvl of LEVELS) {
      const unlocked = this._app.storage.isLevelUnlocked(lvl.index);
      const stars = save.levelStars[lvl.index] || 0;
      const card = document.createElement('div');
      card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div class="level-card-num">${lvl.index + 1}</div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        ${!unlocked ? '<div style="font-size:0.7rem;color:#aaa">🔒 LOCKED</div>' : ''}
      `;
      if (unlocked) {
        card.addEventListener('click', () => {
          this._app.audio.init();
          this._app.startLevel(lvl.index);
        });
        card.addEventListener('touchend', (e) => {
          e.preventDefault();
          this._app.audio.init();
          this._app.startLevel(lvl.index);
        });
      }
      container.appendChild(card);
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Skill Bar (HUD)
  // ──────────────────────────────────────────────────────────────────────────

  _buildSkillBar() {
    const bar = this._hud.skillBar;
    bar.innerHTML = '';
    const equipped = this._app.storage.data.equippedSkills || [];

    for (const id of equipped) {
      const def = SKILL_DEFS[id];
      if (!def) continue;
      const btn = document.createElement('button');
      btn.id = `skill-btn-${id}`;
      btn.className = 'skill-btn';
      btn.innerHTML = `
        <span>${def.icon}</span>
        <span class="skill-btn-label">${def.name}</span>
        <div class="skill-cooldown-overlay" style="opacity:0"></div>
      `;
      btn.addEventListener('click', () => this._activateSkill(id));
      btn.addEventListener('touchend', (e) => { e.preventDefault(); this._activateSkill(id); });
      bar.appendChild(btn);
    }
  }

  _activateSkill(id) {
    if (!this._app.game) return;
    this._app.game.activateSkill(id);
    this.updateSkillCooldowns();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Level Complete
  // ──────────────────────────────────────────────────────────────────────────

  showLevelComplete({ stars, score, unlockedSkill, levelIndex, heartsRemaining = 0, perfectHearts = false }) {
    this._lastLevelResult = { stars, score, unlockedSkill, levelIndex };
    this.hideGameHUD();

    document.getElementById('stars-display').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    const heartStr = perfectHearts
      ? `Score: ${score.toLocaleString()} <span style="color:#e74c3c">♥♥♥ Perfect!</span>`
      : `Score: ${score.toLocaleString()} ${'♥'.repeat(heartsRemaining)}${'♡'.repeat(3 - heartsRemaining)}`;
    document.getElementById('score-display').innerHTML = heartStr;

    const unlockEl = document.getElementById('unlock-display');
    if (unlockedSkill && SKILL_DEFS[unlockedSkill]) {
      const def = SKILL_DEFS[unlockedSkill];
      unlockEl.innerHTML = `🎉 New skill unlocked!<br><strong>${def.icon} ${def.name}</strong>`;
      unlockEl.style.display = '';
    } else {
      unlockEl.style.display = 'none';
    }

    // Show/hide next level button
    const nextBtn = document.getElementById('btn-next-level');
    const hasNext = levelIndex + 1 < LEVELS.length;
    nextBtn.style.display = hasNext ? '' : 'none';

    this.showScreen('level-complete');
  }

  showGameOver({ score, levelIndex, progress = 0, reason = 'health' }) {
    this.hideGameHUD();
    this._lastLevelResult = { levelIndex };

    // Encouraging messages based on how far they got
    const pct = Math.round(progress * 100);
    const encouragements = progress >= 0.8
      ? ["So close! You almost made it!", "That last stretch was brutal — you've got this!", "Nearly there! One more run!"]
      : progress >= 0.5
      ? ["Great effort! You're past halfway!", "You're getting the feel for it!", "Keep pushing — the exit is in reach!"]
      : ["Every rower starts somewhere!", "Each run you'll go a little further!", "The water's tough but so are you!"];
    const msg = encouragements[Math.floor(Math.random() * encouragements.length)];

    document.getElementById('go-encourage').textContent = msg;
    document.getElementById('go-progress').textContent =
      reason === 'time'
        ? `⏱ Time ran out — reached ${pct}% of the level`
        : `🚣 You made it ${pct}% through the level`;
    document.getElementById('go-score').textContent = `Score: ${score.toLocaleString()}`;

    this.showScreen('game-over');
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Skills Menu
  // ──────────────────────────────────────────────────────────────────────────

  _buildSkillsMenu() {
    const save = this._app.storage.data;
    const equipped = [...save.equippedSkills];

    // Equipped slots
    const slotsEl = document.getElementById('equipped-slots');
    slotsEl.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const id = equipped[i];
      const def = id ? SKILL_DEFS[id] : null;
      const slot = document.createElement('div');
      slot.className = `equipped-slot ${id ? 'filled' : ''}`;
      slot.dataset.slotIndex = i;
      slot.innerHTML = id
        ? `${def.icon}<span class="equipped-slot-label">${def.name}</span><span class="remove-badge">✕</span>`
        : `<span style="font-size:1.5rem">+</span><span class="equipped-slot-label">EMPTY</span>`;
      if (id) {
        slot.addEventListener('click', () => this._unequipSkill(i));
        slot.addEventListener('touchend', (e) => { e.preventDefault(); this._unequipSkill(i); });
      }
      slotsEl.appendChild(slot);
    }

    // All unlocked skills
    const listEl = document.getElementById('skills-list');
    listEl.innerHTML = '';
    for (const [id, def] of Object.entries(SKILL_DEFS)) {
      const isUnlocked = save.unlockedSkills.includes(id);
      const isEquipped = equipped.includes(id);
      const card = document.createElement('div');
      card.className = `skill-card ${isEquipped ? 'equipped-in-list' : ''} ${!isUnlocked ? 'locked-skill' : ''}`;
      card.innerHTML = `
        <div class="skill-card-icon">${def.icon}</div>
        <div class="skill-card-info">
          <div class="skill-card-name">${def.name}</div>
          <div class="skill-card-desc">${def.desc}</div>
        </div>
        <div class="skill-card-status ${isEquipped ? 'equipped-status' : 'locked-status'}">
          ${isEquipped ? 'EQUIPPED' : isUnlocked ? 'EQUIP' : '🔒'}
        </div>
      `;
      if (isUnlocked && !isEquipped) {
        card.addEventListener('click', () => this._equipSkill(id));
        card.addEventListener('touchend', (e) => { e.preventDefault(); this._equipSkill(id); });
      }
      listEl.appendChild(card);
    }
  }

  _equipSkill(id) {
    const save = this._app.storage.data;
    const equipped = [...save.equippedSkills];
    if (equipped.includes(id) || equipped.length >= 3) return;
    equipped.push(id);
    this._app.storage.setEquipped(equipped);
    this._buildSkillsMenu();
  }

  _unequipSkill(slotIndex) {
    const save = this._app.storage.data;
    const equipped = [...save.equippedSkills];
    equipped.splice(slotIndex, 1);
    this._app.storage.setEquipped(equipped);
    this._buildSkillsMenu();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Event Binding
  // ──────────────────────────────────────────────────────────────────────────

  _bindEvents() {
    const $ = (id) => document.getElementById(id);
    const on = (id, ev, fn) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener(ev, (e) => { e.preventDefault(); fn(e); });
    };
    const onTouch = (id, fn) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('click', (e) => { e.preventDefault(); fn(e); });
      el.addEventListener('touchend', (e) => { e.preventDefault(); fn(e); });
    };

    // Start screen
    onTouch('btn-play', () => {
      this._app.audio.init();
      this.showScreen('level-select');
    });
    onTouch('btn-continue', () => {
      this._app.audio.init();
      const lvl = Math.min(this._app.storage.data.highestLevel, LEVELS.length - 1);
      this._app.startLevel(lvl);
    });

    // Back buttons on level select and skills
    document.querySelectorAll('.btn-back-ls').forEach(btn => {
      btn.addEventListener('click', () => this.showScreen('start'));
      btn.addEventListener('touchend', (e) => { e.preventDefault(); this.showScreen('start'); });
    });
    document.querySelectorAll('.btn-back-skills').forEach(btn => {
      btn.addEventListener('click', () => this._backFromSkills());
      btn.addEventListener('touchend', (e) => { e.preventDefault(); this._backFromSkills(); });
    });

    // Pause
    onTouch('btn-pause', () => {
      this._app.game.pause();
      this.showOverlay('pause');
    });
    onTouch('btn-resume', () => {
      this.hideOverlay('pause');
      this._app.game.resume();
    });
    onTouch('btn-quit', () => {
      this._app.game.stop();
      this.hideOverlay('pause');
      this.hideGameHUD();
      this.showScreen('start');
    });

    // Level complete
    onTouch('btn-next-level', () => {
      if (!this._lastLevelResult) return;
      const next = this._lastLevelResult.levelIndex + 1;
      if (next < LEVELS.length) this._app.startLevel(next);
    });
    onTouch('btn-skills-after', () => {
      this.showScreen('skills');
    });

    // Game over
    onTouch('btn-retry', () => {
      if (!this._lastLevelResult) return;
      this._app.startLevel(this._lastLevelResult.levelIndex);
    });
    onTouch('btn-go-menu', () => {
      this.showScreen('start');
    });
  }

  _backFromSkills() {
    // Determine where to go back
    if (this._lastLevelResult) {
      this.showScreen('level-complete');
    } else {
      this.showScreen('level-select');
    }
  }
}
