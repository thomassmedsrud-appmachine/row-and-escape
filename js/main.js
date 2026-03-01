// ── Row & Escape – Entry Point ──

import { AudioManager } from './audio.js';
import { InputManager } from './input.js';
import { Storage } from './storage.js';
import { Game } from './game.js';
import { UI } from './ui.js';

class App {
  constructor() {
    // Core systems
    this.audio   = new AudioManager();
    this.storage = new Storage();

    // Canvas setup
    this.canvas = document.getElementById('gameCanvas');
    this.ctx    = this.canvas.getContext('2d');
    this.input  = new InputManager(this.canvas);

    // Game & UI
    this.game = new Game(this.canvas, this.ctx, this.audio, this.input, this.storage);
    this.ui   = new UI(this);

    // Wire game events to UI
    this.game.onLevelComplete = (result) => {
      this.ui.showLevelComplete(result);
    };
    this.game.onGameOver = (result) => {
      this.ui.showGameOver(result);
    };
    this.game.onTimerUpdate = (t) => {
      this.ui.updateTimer(t);
      this.ui.updateSkillCooldowns();
    };
    this.game.onScoreUpdate = (s) => {
      this.ui.updateScore(s);
    };
    this.game.onHeartsUpdate = (hearts) => {
      this.ui.updateHearts(hearts);
    };

    // Resize
    this._resize();
    window.addEventListener('resize', () => this._resize());

    // Show start screen
    this.ui.showScreen('start');

    // Register service worker
    this._registerSW();
  }

  _resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  startLevel(index) {
    this.game.stop();
    this.game.loadLevel(index);
    this.ui.showScreen('_none_'); // hide menus
    this.ui.showGameHUD();
    this.game.start();
  }

  _registerSW() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }
}

// ── Bootstrap ────────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();

  // Prevent default touch behaviors (scroll, zoom) on the game canvas
  document.addEventListener('touchstart',  (e) => { if (e.target === document.getElementById('gameCanvas')) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove',   (e) => { if (e.target === document.getElementById('gameCanvas')) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // Prevent double-tap zoom on iOS
  let lastTap = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTap < 300) e.preventDefault();
    lastTap = now;
  }, { passive: false });
});
