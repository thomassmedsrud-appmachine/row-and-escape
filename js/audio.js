// ── Row & Escape – Audio Manager (Web Audio API) ──

export class AudioManager {
  constructor() {
    this._ctx = null;
    this._masterGain = null;
    this._bgGain = null;
    this._sfxGain = null;
    this._ambGain = null;
    this._ambNode = null;
    this._bgNodes = [];
    this._muted = false;
    this._ready = false;
  }

  // Must be called from a user gesture
  init() {
    if (this._ready) return;
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._masterGain = this._ctx.createGain();
      this._masterGain.gain.value = 0.7;
      this._masterGain.connect(this._ctx.destination);

      this._bgGain = this._ctx.createGain();
      this._bgGain.gain.value = 0.25;
      this._bgGain.connect(this._masterGain);

      this._sfxGain = this._ctx.createGain();
      this._sfxGain.gain.value = 0.7;
      this._sfxGain.connect(this._masterGain);

      this._ambGain = this._ctx.createGain();
      this._ambGain.gain.value = 0.18;
      this._ambGain.connect(this._masterGain);

      this._ready = true;
    } catch (_) {}
  }

  get ctx() { return this._ctx; }

  // ── Helpers ──────────────────────────────────────────────────────────────

  _osc(type, freq, dur, gainVal = 0.3, dest = null) {
    if (!this._ready) return;
    const g = dest || this._sfxGain;
    const now = this._ctx.currentTime;
    const osc = this._ctx.createOscillator();
    const env = this._ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(gainVal, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(env); env.connect(g);
    osc.start(now); osc.stop(now + dur);
  }

  _noise(dur, gainVal = 0.2) {
    if (!this._ready) return;
    const buf = this._ctx.createBuffer(1, this._ctx.sampleRate * dur, this._ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this._ctx.createBufferSource();
    src.buffer = buf;
    const env = this._ctx.createGain();
    const now = this._ctx.currentTime;
    env.gain.setValueAtTime(gainVal, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(env); env.connect(this._sfxGain);
    src.start(now);
  }

  // ── Sound Effects ─────────────────────────────────────────────────────────

  playRow(strength = 1) {
    // Water splash sound
    if (!this._ready) return;
    this._noise(0.12, 0.08 * strength);
    this._osc('sine', 180 + Math.random() * 40, 0.18, 0.05 * strength);
  }

  playHit() {
    if (!this._ready) return;
    this._noise(0.25, 0.3);
    this._osc('sawtooth', 120, 0.4, 0.25);
  }

  playSkillActivate(type = 'default') {
    if (!this._ready) return;
    const sounds = {
      speedBoost: () => {
        this._osc('sine', 440, 0.1, 0.3); this._osc('sine', 660, 0.2, 0.2);
      },
      shield: () => {
        [300, 400, 500].forEach((f, i) => {
          const now = this._ctx.currentTime + i * 0.06;
          const osc = this._ctx.createOscillator();
          const env = this._ctx.createGain();
          osc.type = 'sine'; osc.frequency.value = f;
          env.gain.setValueAtTime(0.2, now); env.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.connect(env); env.connect(this._sfxGain);
          osc.start(now); osc.stop(now + 0.35);
        });
      },
      spin: () => {
        const now = this._ctx.currentTime;
        const osc = this._ctx.createOscillator();
        const env = this._ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.5);
        env.gain.setValueAtTime(0.3, now); env.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(env); env.connect(this._sfxGain);
        osc.start(now); osc.stop(now + 0.55);
      },
      dash: () => {
        this._noise(0.08, 0.4);
        this._osc('sawtooth', 800, 0.08, 0.15);
      },
      fire: () => {
        this._noise(0.4, 0.25);
        this._osc('sawtooth', 200, 0.35, 0.15);
      },
      ice: () => {
        [800, 1000, 1200].forEach((f, i) => {
          setTimeout(() => this._osc('sine', f, 0.3, 0.15), i * 50);
        });
      },
      lightning: () => {
        this._noise(0.05, 0.6);
        this._osc('sawtooth', 300, 0.1, 0.3);
      },
    };
    (sounds[type] || sounds.speedBoost)();
  }

  playHeartPickup() {
    if (!this._ready) return;
    const now = this._ctx.currentTime;
    // Warm ascending two-note chime: a gentle "ding-ding"
    [523, 784].forEach((freq, i) => {
      const osc = this._ctx.createOscillator();
      const env = this._ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      // Slight pitch-bend upward for a happy feel
      osc.frequency.linearRampToValueAtTime(freq * 1.05, now + i * 0.12 + 0.15);
      env.gain.setValueAtTime(0, now + i * 0.12);
      env.gain.linearRampToValueAtTime(0.28, now + i * 0.12 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
      osc.connect(env); env.connect(this._sfxGain);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.4);
    });
  }

  playLevelComplete() {
    if (!this._ready) return;
    [523, 659, 784, 1047].forEach((f, i) => {
      const now = this._ctx.currentTime + i * 0.15;
      const osc = this._ctx.createOscillator();
      const env = this._ctx.createGain();
      osc.type = 'triangle'; osc.frequency.value = f;
      env.gain.setValueAtTime(0.25, now); env.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(env); env.connect(this._sfxGain);
      osc.start(now); osc.stop(now + 0.55);
    });
  }

  playGameOver() {
    if (!this._ready) return;
    [300, 250, 200, 150].forEach((f, i) => {
      const now = this._ctx.currentTime + i * 0.2;
      const osc = this._ctx.createOscillator();
      const env = this._ctx.createGain();
      osc.type = 'sawtooth'; osc.frequency.value = f;
      env.gain.setValueAtTime(0.3, now); env.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(env); env.connect(this._sfxGain);
      osc.start(now); osc.stop(now + 0.45);
    });
  }

  playMonsterRoar() {
    if (!this._ready) return;
    const now = this._ctx.currentTime;
    const osc = this._ctx.createOscillator();
    const lfo = this._ctx.createOscillator();
    const lfoGain = this._ctx.createGain();
    const env = this._ctx.createGain();
    lfo.frequency.value = 8; lfoGain.gain.value = 40;
    lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(100, now);
    env.gain.setValueAtTime(0.25, now); env.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc.connect(env); env.connect(this._sfxGain);
    lfo.start(now); osc.start(now); osc.stop(now + 0.85); lfo.stop(now + 0.85);
  }

  // ── Ambient Ocean ─────────────────────────────────────────────────────────

  startAmbient() {
    if (!this._ready || this._ambNode) return;
    const buf = this._ctx.createBuffer(1, this._ctx.sampleRate * 4, this._ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const filter = this._ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 400;
    const src = this._ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    src.connect(filter); filter.connect(this._ambGain);
    src.start();
    this._ambNode = src;
  }

  stopAmbient() {
    if (this._ambNode) { try { this._ambNode.stop(); } catch (_) {} this._ambNode = null; }
  }

  // ── Background Music (procedural) ─────────────────────────────────────────

  startBgMusic(levelIndex = 0) {
    this.stopBgMusic();
    if (!this._ready) return;
    const scales = [
      [261, 293, 330, 349, 392, 440],          // C major (calm)
      [233, 261, 311, 349, 415, 466],          // Bb minor (tense)
      [196, 220, 261, 293, 349, 392],          // G minor (dark)
    ];
    const scale = scales[levelIndex % scales.length];
    const tempo = [0.8, 0.65, 0.5][levelIndex % 3]; // seconds per beat
    let beat = 0;
    const playBeat = () => {
      if (!this._ready) return;
      const freq = scale[Math.floor(Math.random() * scale.length)];
      const now = this._ctx.currentTime;
      const osc = this._ctx.createOscillator();
      const env = this._ctx.createGain();
      osc.type = 'triangle'; osc.frequency.value = freq;
      env.gain.setValueAtTime(0.15, now); env.gain.exponentialRampToValueAtTime(0.001, now + tempo * 0.9);
      osc.connect(env); env.connect(this._bgGain);
      osc.start(now); osc.stop(now + tempo);
      beat++;
      this._bgTimer = setTimeout(playBeat, tempo * 1000);
    };
    playBeat();
  }

  stopBgMusic() {
    clearTimeout(this._bgTimer);
  }

  setMuted(v) {
    this._muted = v;
    if (this._masterGain) this._masterGain.gain.value = v ? 0 : 0.7;
  }

  toggleMute() { this.setMuted(!this._muted); return this._muted; }
}
