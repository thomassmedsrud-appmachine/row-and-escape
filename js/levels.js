// ── Row & Escape – Level Definitions ──

import { SeaMonster, Storm, EnemyBoat, Rock, Waterfall, ExitPortal, HeartPickup } from './entities.js';

export const LEVELS = [
  // ─── LEVEL 1: The Murky Swamp ────────────────────────────────────────────
  {
    index: 0,
    name: 'Murky Swamp',
    subtitle: 'Something lurks below',
    envTheme: 'swamp',
    timeLimit: 120,
    worldWidth: 540,
    worldHeight: 3200,
    bgColor: '#1b2808',
    shoreColor: '#281604',
    unlocksSkill: 'shield',
    build(worldH) {
      const wW = 540;
      const entities = [];

      const rocks = [
        [80, worldH - 600], [400, worldH - 750], [200, worldH - 950],
        [350, worldH - 1100], [120, worldH - 1300], [460, worldH - 1500],
        [270, worldH - 1700], [90, worldH - 1900], [420, worldH - 2100],
        [180, worldH - 2300],
      ];
      for (const [x, y] of rocks) entities.push(new Rock(x, y));

      // Giant Eel — dark green serpentine monsters
      entities.push(new SeaMonster(160, worldH - 1200, { speed: 0.8, aggroRange: 180, color: '#2a6b20', eyeColor: '#88ff44' }));
      entities.push(new SeaMonster(380, worldH - 2000, { speed: 0.9, aggroRange: 160, color: '#1e5c14', eyeColor: '#66ff22' }));

      entities.push(new HeartPickup(270, worldH - 1450));
      entities.push(new HeartPickup(180, worldH - 2500));

      const exit = new ExitPortal(wW / 2, 180);
      return { entities, exit, startX: wW / 2, startY: worldH - 200 };
    },
  },

  // ─── LEVEL 2: The Deep Ocean ─────────────────────────────────────────────
  {
    index: 1,
    name: 'Deep Ocean',
    subtitle: 'The Kraken stirs',
    envTheme: 'ocean',
    timeLimit: 150,
    worldWidth: 540,
    worldHeight: 4000,
    bgColor: '#03081a',
    shoreColor: '#091222',
    unlocksSkill: 'spin',
    build(worldH) {
      const wW = 540;
      const entities = [];

      const rocks = [
        [60, worldH - 500], [450, worldH - 700], [200, worldH - 900],
        [330, worldH - 1100], [100, worldH - 1400], [480, worldH - 1600],
        [250, worldH - 1800], [80, worldH - 2100], [400, worldH - 2300],
        [170, worldH - 2600], [440, worldH - 2800], [280, worldH - 3100],
        [130, worldH - 3300], [370, worldH - 3500],
      ];
      for (const [x, y] of rocks) entities.push(new Rock(x, y));

      // Kraken — dark blue-black with bioluminescent eyes
      entities.push(new SeaMonster(150, worldH - 1100, { speed: 1.2, aggroRange: 220, color: '#0a1a4a', eyeColor: '#00eeff' }));
      entities.push(new SeaMonster(400, worldH - 1900, { speed: 1.3, aggroRange: 200, color: '#0f2060', eyeColor: '#00ccff' }));
      entities.push(new SeaMonster(100, worldH - 2700, { speed: 1.4, aggroRange: 200, color: '#0a1a4a', eyeColor: '#00eeff' }));
      entities.push(new SeaMonster(420, worldH - 3400, { speed: 1.5, aggroRange: 240, color: '#081545', eyeColor: '#44ddff' }));
      entities.push(new Storm(270, worldH - 2200, { radius: 70, speed: 0.5 }));
      entities.push(new EnemyBoat(300, worldH - 3000, { speed: 1.6, aggroRange: 280 }));

      entities.push(new HeartPickup(390, worldH - 1650));
      entities.push(new HeartPickup(130, worldH - 3200));

      const exit = new ExitPortal(wW / 2, 200);
      return { entities, exit, startX: wW / 2, startY: worldH - 200 };
    },
  },

  // ─── LEVEL 3: The Cursed Bayou ────────────────────────────────────────────
  {
    index: 2,
    name: 'Cursed Bayou',
    subtitle: 'The Sea Witch watches',
    envTheme: 'bayou',
    timeLimit: 180,
    worldWidth: 540,
    worldHeight: 5000,
    bgColor: '#160826',
    shoreColor: '#180a28',
    unlocksSkill: 'lightning',
    build(worldH) {
      const wW = 540;
      const entities = [];

      for (let i = 0; i < 20; i++) {
        const x = 50 + Math.random() * 440;
        const y = worldH - 400 - i * 220 - Math.random() * 100;
        entities.push(new Rock(x, y, { radius: 15 + Math.random() * 25 }));
      }

      // Sea Witch — purple-violet with glowing magenta eyes
      const monsterPositions = [
        [120, worldH - 900], [420, worldH - 1400], [200, worldH - 2000],
        [350, worldH - 2600], [100, worldH - 3300], [440, worldH - 4000],
      ];
      const monsterColors = [
        { color: '#4a1a6a', eyeColor: '#ff44dd' },
        { color: '#3a1058', eyeColor: '#cc22ff' },
        { color: '#5a2078', eyeColor: '#ff66ee' },
        { color: '#3d1462', eyeColor: '#dd44ff' },
        { color: '#4e1870', eyeColor: '#ff55ee' },
        { color: '#5c1c80', eyeColor: '#aa00ff' },
      ];
      for (let i = 0; i < 6; i++) {
        entities.push(new SeaMonster(...monsterPositions[i], {
          speed: 1.5 + i * 0.14,
          aggroRange: 220 + i * 14,
          ...monsterColors[i],
        }));
      }

      entities.push(new Storm(180, worldH - 1700, { radius: 90, speed: 0.7 }));
      entities.push(new Storm(360, worldH - 2900, { radius: 80, speed: 0.8 }));
      entities.push(new Storm(240, worldH - 4200, { radius: 100, speed: 0.6 }));
      entities.push(new EnemyBoat(150, worldH - 2400, { speed: 2.0, aggroRange: 320 }));
      entities.push(new EnemyBoat(390, worldH - 3700, { speed: 2.2, aggroRange: 340 }));
      entities.push(new Waterfall(270, worldH - 3000, { width: 120, height: 60 }));

      entities.push(new HeartPickup(270, worldH - 2200));

      const exit = new ExitPortal(wW / 2, 200);
      return { entities, exit, startX: wW / 2, startY: worldH - 200 };
    },
  },

  // ─── LEVEL 4: The Volcanic Strait ─────────────────────────────────────────
  {
    index: 3,
    name: 'Volcanic Strait',
    subtitle: 'The Leviathan rises',
    envTheme: 'volcanic',
    timeLimit: 200,
    worldWidth: 540,
    worldHeight: 5800,
    bgColor: '#120200',
    shoreColor: '#1a0400',
    unlocksSkill: 'fire',
    build(worldH) {
      const wW = 540;
      const entities = [];

      // Dense rock field — volcanic terrain
      for (let i = 0; i < 28; i++) {
        const x = 45 + Math.random() * 450;
        const y = worldH - 350 - i * 190 - Math.random() * 90;
        entities.push(new Rock(x, y, { radius: 18 + Math.random() * 28 }));
      }

      // Leviathan — massive dark red-orange fire serpents
      const lPositions = [
        [130, worldH - 850],  [410, worldH - 1400], [200, worldH - 1950],
        [360, worldH - 2550], [110, worldH - 3150], [430, worldH - 3750],
        [260, worldH - 4350], [90,  worldH - 4900],
      ];
      const lColors = [
        { color: '#7a1800', eyeColor: '#ff8800' },
        { color: '#8b1c00', eyeColor: '#ff6600' },
        { color: '#6e1500', eyeColor: '#ffaa00' },
        { color: '#961e00', eyeColor: '#ff7700' },
        { color: '#7e1a00', eyeColor: '#ff9900' },
        { color: '#8c1d00', eyeColor: '#ff5500' },
        { color: '#a02000', eyeColor: '#ff8800' },
        { color: '#6a1400', eyeColor: '#ffbb00' },
      ];
      for (let i = 0; i < lPositions.length; i++) {
        entities.push(new SeaMonster(...lPositions[i], {
          speed: 1.8 + i * 0.18,
          aggroRange: 240 + i * 16,
          radius: 28 + (i % 3) * 8,
          ...lColors[i],
        }));
      }

      // Lava storms
      entities.push(new Storm(180, worldH - 1600, { radius: 85, speed: 0.9 }));
      entities.push(new Storm(360, worldH - 2800, { radius: 95, speed: 1.0 }));
      entities.push(new Storm(200, worldH - 3900, { radius: 100, speed: 0.85 }));
      entities.push(new Storm(380, worldH - 4800, { radius: 90, speed: 1.1 }));

      entities.push(new EnemyBoat(170, worldH - 2200, { speed: 2.4, aggroRange: 360 }));
      entities.push(new EnemyBoat(400, worldH - 3300, { speed: 2.6, aggroRange: 380 }));
      entities.push(new EnemyBoat(120, worldH - 4500, { speed: 2.8, aggroRange: 400 }));

      // Waterfalls become lava flows
      entities.push(new Waterfall(270, worldH - 2700, { width: 130, height: 65 }));
      entities.push(new Waterfall(180, worldH - 4100, { width: 110, height: 55 }));

      // Few heart pickups — this is a hard level
      entities.push(new HeartPickup(300, worldH - 1800));
      entities.push(new HeartPickup(170, worldH - 3600));

      const exit = new ExitPortal(wW / 2, 200);
      return { entities, exit, startX: wW / 2, startY: worldH - 200 };
    },
  },

  // ─── LEVEL 5: The Void Sea ────────────────────────────────────────────────
  {
    index: 4,
    name: 'Void Sea',
    subtitle: 'Reality unravels',
    envTheme: 'void',
    timeLimit: 240,
    worldWidth: 540,
    worldHeight: 6500,
    bgColor: '#020008',
    shoreColor: '#04000e',
    unlocksSkill: 'dash',
    build(worldH) {
      const wW = 540;
      const entities = [];

      // Dense jagged void rocks
      for (let i = 0; i < 35; i++) {
        const x = 40 + Math.random() * 460;
        const y = worldH - 300 - i * 175 - Math.random() * 80;
        entities.push(new Rock(x, y, { radius: 16 + Math.random() * 32 }));
      }

      // Void entities — nearly-black with glowing purple/white eyes
      const vPositions = [
        [120, worldH - 800],  [420, worldH - 1280], [200, worldH - 1780],
        [360, worldH - 2300], [100, worldH - 2850], [430, worldH - 3400],
        [240, worldH - 3950], [380, worldH - 4500], [110, worldH - 5050],
        [300, worldH - 5600],
      ];
      const vColors = [
        { color: '#0a0020', eyeColor: '#cc00ff' },
        { color: '#050018', eyeColor: '#aa00ee' },
        { color: '#0c0028', eyeColor: '#dd44ff' },
        { color: '#080022', eyeColor: '#bb00dd' },
        { color: '#0a001e', eyeColor: '#ee22ff' },
        { color: '#060020', eyeColor: '#9900cc' },
        { color: '#0c002a', eyeColor: '#ff44ff' },
        { color: '#08001c', eyeColor: '#cc22ee' },
        { color: '#0a0024', eyeColor: '#ff00ff' },
        { color: '#060018', eyeColor: '#dd00ff' },
      ];
      for (let i = 0; i < vPositions.length; i++) {
        entities.push(new SeaMonster(...vPositions[i], {
          speed: 2.0 + i * 0.2,
          aggroRange: 260 + i * 18,
          radius: 26 + (i % 4) * 7,
          ...vColors[i],
        }));
      }

      // Void storms
      for (let i = 0; i < 5; i++) {
        const x = 120 + i * 80;
        const y = worldH - 1500 - i * 950;
        entities.push(new Storm(x, y, { radius: 88 + i * 12, speed: 0.8 + i * 0.15 }));
      }

      entities.push(new EnemyBoat(180, worldH - 2100, { speed: 2.8, aggroRange: 400 }));
      entities.push(new EnemyBoat(380, worldH - 3100, { speed: 3.0, aggroRange: 420 }));
      entities.push(new EnemyBoat(150, worldH - 4200, { speed: 3.2, aggroRange: 440 }));
      entities.push(new EnemyBoat(350, worldH - 5200, { speed: 3.4, aggroRange: 460 }));

      // Void rifts (waterfalls repurposed)
      entities.push(new Waterfall(270, worldH - 2500, { width: 120, height: 60 }));
      entities.push(new Waterfall(200, worldH - 3700, { width: 130, height: 65 }));
      entities.push(new Waterfall(350, worldH - 4900, { width: 115, height: 58 }));

      // One precious heart in the abyss
      entities.push(new HeartPickup(280, worldH - 2000));
      entities.push(new HeartPickup(200, worldH - 4300));

      const exit = new ExitPortal(wW / 2, 200);
      return { entities, exit, startX: wW / 2, startY: worldH - 200 };
    },
  },
];

export function buildLevel(levelDef) {
  const worldH = levelDef.worldHeight;
  const { entities, exit, startX, startY } = levelDef.build(worldH);
  return { entities, exit, startX, startY };
}
