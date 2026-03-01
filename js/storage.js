// ── Row & Escape – Storage (localStorage wrapper) ──

const KEY = 'rowEscape_save';

const DEFAULT = {
  highestLevel: 0,        // last unlocked level index (0 = level 1 playable)
  levelStars: {},         // { levelIndex: 1|2|3 }
  levelScores: {},        // { levelIndex: bestScore }
  unlockedSkills: ['speedBoost'],  // always start with speed boost
  equippedSkills: ['speedBoost'],  // active skill slots (max 3)
};

export class Storage {
  constructor() {
    this._data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...DEFAULT, ...JSON.parse(raw) };
    } catch (_) {}
    return { ...DEFAULT };
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this._data)); } catch (_) {}
  }

  get data() { return this._data; }

  recordLevel(levelIndex, stars, score, newSkill) {
    this._data.highestLevel = Math.max(this._data.highestLevel, levelIndex + 1);
    if (!this._data.levelStars[levelIndex] || stars > this._data.levelStars[levelIndex]) {
      this._data.levelStars[levelIndex] = stars;
    }
    if (!this._data.levelScores[levelIndex] || score > this._data.levelScores[levelIndex]) {
      this._data.levelScores[levelIndex] = score;
    }
    if (newSkill && !this._data.unlockedSkills.includes(newSkill)) {
      this._data.unlockedSkills.push(newSkill);
    }
    this.save();
  }

  setEquipped(list) {
    this._data.equippedSkills = list.slice(0, 3);
    this.save();
  }

  isLevelUnlocked(index) {
    return index <= this._data.highestLevel;
  }

  reset() {
    this._data = { ...DEFAULT };
    this.save();
  }
}
