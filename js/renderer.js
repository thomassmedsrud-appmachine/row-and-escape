// ── Row & Escape – Canvas Renderer ──

export class Renderer {
  constructor(canvas, ctx) {
    this._canvas = canvas;
    this._ctx = ctx;
    this._time = 0;
    this._waterCanvas = document.createElement('canvas');
    this._waterCtx = this._waterCanvas.getContext('2d');
  }

  get time() { return this._time; }
  tick() { this._time += 0.016; }

  get W() { return this._canvas.width; }
  get H() { return this._canvas.height; }

  clear(bgColor = '#1a6b8a') {
    const ctx = this._ctx;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, this.W, this.H);
  }

  // ── Background / Sky ──────────────────────────────────────────────────────

  drawBackground(camY, worldH, levelDef) {
    const theme = levelDef.envTheme || 'ocean';
    if      (theme === 'swamp')    this._drawBg_swamp(camY);
    else if (theme === 'ocean')    this._drawBg_ocean(camY);
    else if (theme === 'bayou')    this._drawBg_bayou(camY);
    else if (theme === 'volcanic') this._drawBg_volcanic(camY);
    else if (theme === 'void')     this._drawBg_void(camY);
    else                           this._drawBg_ocean(camY);
  }

  _drawBg_swamp(camY) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;
    const skyP = -camY * 0.2;

    // Murky olive-black sky
    const grad = ctx.createLinearGradient(0, skyP, 0, skyP + H * 0.45);
    grad.addColorStop(0, '#0c0e06');
    grad.addColorStop(0.55, '#1c2210');
    grad.addColorStop(1, '#2a330e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Pale sickly moon
    const moonX = W * 0.72, moonY = Math.max(20, skyP + H * 0.10);
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 55);
    moonGlow.addColorStop(0, 'rgba(190,210,140,0.28)');
    moonGlow.addColorStop(1, 'rgba(190,210,140,0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(Math.max(0, moonX - 55), Math.max(0, moonY - 55), 110, 110);
    ctx.fillStyle = 'rgba(205,215,165,0.72)';
    ctx.beginPath(); ctx.arc(moonX, moonY, 16, 0, Math.PI * 2); ctx.fill();

    // Dead tree silhouettes on horizon
    const horizY = skyP + H * 0.38;
    ctx.fillStyle = 'rgba(12,16,6,0.88)';
    for (let i = 0; i < 9; i++) {
      const tx = ((i / 9) * (W + 60) + (i * 137) % 50) - 20;
      const th = 55 + (i * 61) % 75;
      ctx.fillRect(tx - 4, horizY - th, 8, th);
      ctx.fillRect(tx - 22, horizY - th * 0.62, 44, 4);
      ctx.fillRect(tx - 14, horizY - th * 0.78, 28, 3);
    }

    // Ground fog band
    const fogY = horizY - 20;
    const fogGrad = ctx.createLinearGradient(0, fogY, 0, fogY + 90);
    fogGrad.addColorStop(0, 'rgba(55,65,25,0)');
    fogGrad.addColorStop(0.4, 'rgba(55,65,25,0.28)');
    fogGrad.addColorStop(1, 'rgba(35,50,12,0)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, fogY, W, 90);
  }

  _drawBg_ocean(camY) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;
    const skyP = -camY * 0.2;

    // Near-black stormy sky
    const grad = ctx.createLinearGradient(0, skyP, 0, skyP + H * 0.42);
    grad.addColorStop(0, '#020509');
    grad.addColorStop(0.5, '#05101a');
    grad.addColorStop(1, '#091828');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Faint stars
    for (let i = 0; i < 48; i++) {
      const sx = (i * 137.5 + 50) % W;
      const sy = Math.max(0, ((i * 79.3 + 20 + skyP * 0.5) % (H * 0.33)));
      const blink = 0.3 + 0.4 * Math.sin(t * 1.4 + i * 0.7);
      ctx.globalAlpha = blink * 0.45;
      ctx.fillStyle = '#90b8d0';
      ctx.beginPath(); ctx.arc(sx, sy, 0.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Storm cloud masses
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 190 + t * 6 + (i * 97) % 100) % (W + 200)) - 100;
      const cy = Math.max(0, skyP + 15 + (i * 53) % (H * 0.24));
      const cr = 80 + (i * 67) % 60;
      ctx.fillStyle = `rgba(6,10,18,0.68)`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cr, cr * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + cr * 0.5, cy - 14, cr * 0.68, cr * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Distant lightning flash
    const flashCycle = (t * 0.28) % 1;
    if (flashCycle > 0.95) {
      const fi = (1 - (flashCycle - 0.95) / 0.05);
      ctx.globalAlpha = fi * 0.13;
      ctx.fillStyle = '#a0c0ff';
      ctx.fillRect(0, 0, W, H * 0.4);
      ctx.globalAlpha = 1;
    }
  }

  _drawBg_bayou(camY) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;
    const skyP = -camY * 0.2;

    // Purple twilight
    const grad = ctx.createLinearGradient(0, skyP, 0, skyP + H * 0.46);
    grad.addColorStop(0, '#070318');
    grad.addColorStop(0.5, '#180830');
    grad.addColorStop(1, '#2b0f44');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Purple-tinted stars
    for (let i = 0; i < 38; i++) {
      const sx = (i * 137.5 + 30) % W;
      const sy = Math.max(0, ((i * 91.3 + 10 + skyP * 0.4) % (H * 0.33)));
      const blink = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.2);
      ctx.globalAlpha = blink * 0.55;
      ctx.fillStyle = i % 3 === 0 ? '#c870ff' : '#c0a0ff';
      ctx.beginPath(); ctx.arc(sx, sy, 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Eerie horizon glow (green-purple)
    const glowY = skyP + H * 0.4;
    const glow = ctx.createLinearGradient(0, glowY - 18, 0, glowY + 55);
    glow.addColorStop(0, 'rgba(80,18,130,0)');
    glow.addColorStop(0.5, 'rgba(80,18,130,0.24)');
    glow.addColorStop(1, 'rgba(40,160,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, glowY - 18, W, 73);

    // Distant cypress silhouettes
    ctx.fillStyle = 'rgba(8,3,18,0.92)';
    for (let i = 0; i < 11; i++) {
      const tx = ((i * 95 + (i * 73) % 50) % (W + 40)) - 20;
      const th = 65 + (i * 57) % 60;
      const tw = 18 + (i * 37) % 18;
      ctx.fillRect(tx - 3, skyP + H * 0.38 - th, 6, th);
      for (let b = 0; b < 5; b++) {
        const bw = tw * (1 - b * 0.14);
        const by = skyP + H * 0.38 - th + b * 12;
        ctx.beginPath();
        ctx.moveTo(tx, by - (14 + b * 4));
        ctx.lineTo(tx - bw, by);
        ctx.lineTo(tx + bw, by);
        ctx.closePath(); ctx.fill();
      }
    }
  }

  _drawBg_volcanic(camY) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;
    const skyP = -camY * 0.2;

    // Dark red-orange sky
    const grad = ctx.createLinearGradient(0, skyP, 0, skyP + H * 0.5);
    grad.addColorStop(0, '#0c0202');
    grad.addColorStop(0.38, '#260706');
    grad.addColorStop(0.68, '#3b1008');
    grad.addColorStop(1, '#581700');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Ash clouds
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 185 + t * 9 + (i * 97) % 100) % (W + 300)) - 150;
      const cy = Math.max(0, skyP + 8 + (i * 53) % (H * 0.3));
      const cr = 68 + (i * 41) % 82;
      const r = 14 + (i * 7) % 14, g = 5 + (i * 5) % 9, b = 2 + (i * 3) % 5;
      ctx.fillStyle = `rgba(${r},${g},${b},0.62)`;
      ctx.beginPath(); ctx.ellipse(cx, cy, cr, cr * 0.44, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + cr * 0.5, cy - 12, cr * 0.6, cr * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Distant volcano silhouettes
    ctx.fillStyle = '#090101';
    for (let i = 0; i < 4; i++) {
      const vx = ((i * 145 + 25) % (W + 60));
      const vh = 75 + (i * 63) % 100;
      const vw = 55 + (i * 47) % 80;
      ctx.beginPath();
      ctx.moveTo(vx - vw, skyP + H * 0.44);
      ctx.lineTo(vx, skyP + H * 0.44 - vh);
      ctx.lineTo(vx + vw, skyP + H * 0.44);
      ctx.closePath(); ctx.fill();
      // Lava glow at peak
      const lg = ctx.createRadialGradient(vx, skyP + H * 0.44 - vh, 0, vx, skyP + H * 0.44 - vh, 28);
      lg.addColorStop(0, 'rgba(255,75,0,0.38)');
      lg.addColorStop(1, 'rgba(255,75,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(vx, skyP + H * 0.44 - vh, 28, 0, Math.PI * 2); ctx.fill();
    }

    // Horizon lava glow
    const hz = ctx.createLinearGradient(0, skyP + H * 0.43, 0, skyP + H * 0.5);
    hz.addColorStop(0, 'rgba(255,75,0,0)');
    hz.addColorStop(0.45, 'rgba(255,60,0,0.28)');
    hz.addColorStop(1, 'rgba(200,35,0,0)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, skyP + H * 0.43, W, H * 0.1);
  }

  _drawBg_void(camY) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;
    const skyP = -camY * 0.2;

    // Absolute black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Reality cracks in sky
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const cx = ((i / 9) * W + (i * 73) % 60) - 20;
      const cy = Math.max(0, skyP + (i * 47) % (H * 0.32));
      const len = 38 + (i * 53) % 80;
      const angle = ((i * 137) % 180) * Math.PI / 180;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.5 + i * 1.3));
      const hue = 260 + (i * 23) % 70;

      ctx.strokeStyle = `hsla(${hue},100%,65%,${pulse * 0.55})`;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      const mx = cx + Math.cos(angle) * len * 0.5 + Math.sin(t + i) * 7;
      const my = cy + Math.sin(angle) * len * 0.5;
      const ex = cx + Math.cos(angle) * len;
      const ey = cy + Math.sin(angle) * len;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();

      // Glow halo
      ctx.strokeStyle = `hsla(${hue},100%,70%,${pulse * 0.14})`;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
    }
    ctx.restore();

    // Faint void glow near horizon
    const vg = ctx.createLinearGradient(0, skyP + H * 0.33, 0, skyP + H * 0.5);
    vg.addColorStop(0, 'rgba(45,0,70,0)');
    vg.addColorStop(1, 'rgba(45,0,70,0.18)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, skyP + H * 0.33, W, H * 0.18);
  }

  // ── Water Surface ─────────────────────────────────────────────────────────

  drawWater(camX, camY, worldW, worldH, levelDef) {
    const theme = levelDef.envTheme || 'ocean';
    if      (theme === 'swamp')    this._drawWater_swamp(camX, camY, worldW, worldH);
    else if (theme === 'ocean')    this._drawWater_ocean(camX, camY, worldW, worldH);
    else if (theme === 'bayou')    this._drawWater_bayou(camX, camY, worldW, worldH);
    else if (theme === 'volcanic') this._drawWater_volcanic(camX, camY, worldW, worldH);
    else if (theme === 'void')     this._drawWater_void(camX, camY, worldW, worldH);
    else                           this._drawWater_ocean(camX, camY, worldW, worldH);
  }

  // ── Swamp ─────────────────────────────────────────────────────────────────

  _drawWater_swamp(camX, camY, worldW, worldH) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;

    ctx.fillStyle = '#1b2808';
    ctx.fillRect(0, 0, W, H);

    // Dark depth vignette
    const depth = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.8);
    depth.addColorStop(0, 'rgba(0,8,0,0.18)');
    depth.addColorStop(1, 'rgba(0,4,0,0)');
    ctx.fillStyle = depth; ctx.fillRect(0, 0, W, H);

    // Slow, thick murky waves
    for (let i = 0; i < 10; i++) {
      const worldY = (i / 10) * worldH;
      const screenY = worldY - camY;
      if (screenY < -20 || screenY > H + 20) continue;
      const wAmp = 2 + Math.sin(i * 2.1) * 1.3;
      const wFreq = 0.007 + Math.sin(i * 0.7) * 0.002;
      const wSpeed = 0.14 + i * 0.018;
      const alpha = 0.045 + 0.022 * Math.sin(i * 0.8);
      ctx.strokeStyle = `rgba(35,50,8,${alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 6) {
        const wx = sx + camX;
        const wy = worldY + Math.sin(wx * wFreq + t * wSpeed) * wAmp
                         + Math.sin(wx * wFreq * 0.55 - t * wSpeed * 0.4) * wAmp * 0.4;
        const sy = wy - camY;
        if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Algae/surface scum patches
    for (let i = 0; i < 18; i++) {
      const wx = (i * 139 + 80) % worldW;
      const wy = (i * 97 + 200) % worldH;
      const sx = wx - camX, sy = wy - camY;
      if (sx < -70 || sx > W + 70 || sy < -20 || sy > H + 20) continue;
      ctx.fillStyle = 'rgba(28,44,6,0.14)';
      ctx.beginPath();
      ctx.ellipse(sx + Math.sin(t * 0.28 + i) * 3, sy, 22 + (i % 3) * 10, 7, Math.sin(i * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }

    this._drawShore_swamp(ctx, camX, camY, worldW, worldH, t);
  }

  _drawShore_swamp(ctx, camX, camY, worldW, worldH, t) {
    const H = this.H;
    const shoreW = 55;
    const leftX = -camX;
    const rightX = worldW - camX;

    for (let side = 0; side < 2; side++) {
      const edgeX = side === 0 ? leftX : rightX;
      if (side === 0 && edgeX > this.W + shoreW) continue;
      if (side === 1 && edgeX < -shoreW) continue;

      const gx1 = side === 0 ? edgeX : edgeX - shoreW;
      const gx2 = side === 0 ? edgeX + shoreW : edgeX;
      const mudGrad = ctx.createLinearGradient(gx1, 0, gx2, 0);
      if (side === 0) {
        mudGrad.addColorStop(0, '#281604'); mudGrad.addColorStop(0.65, '#1c1008'); mudGrad.addColorStop(1, 'rgba(28,16,8,0)');
      } else {
        mudGrad.addColorStop(0, 'rgba(28,16,8,0)'); mudGrad.addColorStop(0.35, '#1c1008'); mudGrad.addColorStop(1, '#281604');
      }
      ctx.fillStyle = mudGrad;
      const x0 = side === 0 ? 0 : Math.max(0, gx1);
      ctx.fillRect(x0, 0, this.W, H);

      const spacing = 195;
      const yStart = Math.floor((camY - 220) / spacing);
      const yEnd   = Math.ceil((camY + H + 220) / spacing);

      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 137 + side * 97) % spacing);
        const sy = wy - camY;
        if (sy < -160 || sy > H + 60) continue;
        const tx = side === 0 ? edgeX + 6 + ((i * 73 + side * 41) % 20)
                              : edgeX - 6 - ((i * 73 + side * 41) % 20);
        if (tx < -35 || tx > this.W + 35) continue;
        this._drawDeadTree(ctx, tx, sy, 75 + (i * 53) % 65, i + side * 100, side);
      }

      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 83 + side * 53) % spacing) + spacing * 0.5;
        const sy = wy - camY;
        if (sy < -20 || sy > H + 20) continue;
        const rx = side === 0 ? edgeX + 22 + ((i * 61) % 14)
                              : edgeX - 22 - ((i * 61) % 14);
        if (rx < -12 || rx > this.W + 12) continue;
        this._drawReeds(ctx, rx, sy, i, t);
      }
    }
  }

  _drawDeadTree(ctx, x, y, height, seed, side) {
    const r = 22 + (seed * 7) % 14, g = 14 + (seed * 5) % 9, b = 5 + (seed * 3) % 7;
    ctx.save();
    ctx.strokeStyle = `rgba(${r},${g},${b},0.88)`;
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    const lean = side === 0 ? 2 : -2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean, y - height); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x + lean * 0.5, y - height * 0.54); ctx.lineTo(x + (side===0 ? -19 : 19), y - height * 0.74); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + lean * 0.6, y - height * 0.7); ctx.lineTo(x + (side===0 ? 14 : -14), y - height * 0.84); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + (side===0 ? -19 : 19), y - height * 0.74); ctx.lineTo(x + (side===0 ? -29 : 29), y - height * 0.82); ctx.stroke();
    ctx.restore();
  }

  _drawReeds(ctx, x, y, seed, t) {
    const count = 3 + (seed % 3);
    ctx.strokeStyle = 'rgba(38,55,8,0.72)';
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const rx = x + (i - count / 2) * 6 + (seed * 13) % 4;
      const h = 28 + (seed * 7 + i * 11) % 20;
      const sway = Math.sin(t * 0.75 + seed + i) * 3;
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.quadraticCurveTo(rx + sway, y - h * 0.6, rx + sway * 1.5, y - h);
      ctx.stroke();
      ctx.fillStyle = 'rgba(55,36,8,0.8)';
      ctx.beginPath(); ctx.ellipse(rx + sway * 1.5, y - h, 2.5, 6.5, 0.1, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ── Deep Ocean ────────────────────────────────────────────────────────────

  _drawWater_ocean(camX, camY, worldW, worldH) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;

    ctx.fillStyle = '#03081a';
    ctx.fillRect(0, 0, W, H);

    // Bioluminescent streaks
    for (let i = 0; i < 8; i++) {
      const wx = (i * 170 + 60 + Math.sin(t * 0.18 + i) * 28) % worldW;
      const wy = ((i * 238 + camY + Math.sin(t * 0.14 + i * 0.7) * 55) % worldH + worldH) % worldH;
      const sx = wx - camX, sy = wy - camY;
      if (sx < -130 || sx > W + 130 || sy < -30 || sy > H + 30) continue;
      const blen = 55 + (i * 53) % 80;
      const alpha = 0.13 + 0.1 * Math.sin(t * 1.8 + i * 1.3);
      const grd = ctx.createLinearGradient(sx - blen / 2, sy, sx + blen / 2, sy);
      grd.addColorStop(0, 'rgba(0,195,175,0)');
      grd.addColorStop(0.5, `rgba(0,195,175,${alpha})`);
      grd.addColorStop(1, 'rgba(0,195,175,0)');
      ctx.fillStyle = grd;
      ctx.fillRect(sx - blen / 2, sy - 3, blen, 6);
    }

    // Dark wave bands
    for (let i = 0; i < 12; i++) {
      const worldY = (i / 12) * worldH;
      const screenY = worldY - camY;
      if (screenY < -20 || screenY > H + 20) continue;
      const wAmp = 4 + Math.sin(i * 1.3) * 2;
      const wFreq = 0.017 + Math.sin(i * 0.6) * 0.006;
      const wSpeed = 0.65 + i * 0.1;
      const alpha = 0.05 + 0.03 * Math.sin(i * 0.4);
      ctx.strokeStyle = `rgba(18,55,95,${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 4) {
        const wx = sx + camX;
        const wy = worldY + Math.sin(wx * wFreq + t * wSpeed) * wAmp
                         + Math.sin(wx * wFreq * 0.58 - t * wSpeed * 0.5) * wAmp * 0.5;
        const sy = wy - camY;
        if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    this._drawShore_ocean(ctx, camX, camY, worldW, worldH, t);
  }

  _drawShore_ocean(ctx, camX, camY, worldW, worldH, t) {
    const H = this.H;
    const shoreW = 52;
    const leftX = -camX;
    const rightX = worldW - camX;

    for (let side = 0; side < 2; side++) {
      const edgeX = side === 0 ? leftX : rightX;
      if (side === 0 && edgeX > this.W + shoreW) continue;
      if (side === 1 && edgeX < -shoreW) continue;

      const gx1 = side === 0 ? edgeX : edgeX - shoreW;
      const gx2 = side === 0 ? edgeX + shoreW : edgeX;
      const cliffGrad = ctx.createLinearGradient(gx1, 0, gx2, 0);
      if (side === 0) {
        cliffGrad.addColorStop(0, '#091222'); cliffGrad.addColorStop(0.6, '#0b1630'); cliffGrad.addColorStop(1, 'rgba(11,22,48,0)');
      } else {
        cliffGrad.addColorStop(0, 'rgba(11,22,48,0)'); cliffGrad.addColorStop(0.4, '#0b1630'); cliffGrad.addColorStop(1, '#091222');
      }
      ctx.fillStyle = cliffGrad;
      ctx.fillRect(side === 0 ? 0 : Math.max(0, gx1), 0, this.W, H);

      const spacing = 155;
      const yStart = Math.floor((camY - 160) / spacing);
      const yEnd   = Math.ceil((camY + H + 160) / spacing);
      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 113 + side * 71) % spacing);
        const sy = wy - camY;
        if (sy < -90 || sy > H + 90) continue;
        const kx = side === 0 ? edgeX + 10 + (i * 37) % 25 : edgeX - 10 - (i * 37) % 25;
        if (kx < -8 || kx > this.W + 8) continue;
        this._drawKelp(ctx, kx, sy, i, t, side);
      }
    }
  }

  _drawKelp(ctx, x, y, seed, t, side) {
    const count = 2 + (seed % 3);
    for (let i = 0; i < count; i++) {
      const kx = x + (i - count / 2) * 8;
      const h = 45 + (seed * 11 + i * 17) % 50;
      const sway = Math.sin(t * 0.45 + seed * 0.7 + i) * 6;
      ctx.strokeStyle = `rgba(0,${55 + (seed * 7) % 40},${28 + (seed * 5) % 20},0.5)`;
      ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(kx, y);
      ctx.bezierCurveTo(kx + sway, y - h * 0.3, kx + sway * 1.5, y - h * 0.6, kx + sway * 0.5, y - h);
      ctx.stroke();
    }
  }

  // ── Cursed Bayou ──────────────────────────────────────────────────────────

  _drawWater_bayou(camX, camY, worldW, worldH) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;

    ctx.fillStyle = '#160826';
    ctx.fillRect(0, 0, W, H);

    // Purple shimmer waves
    for (let i = 0; i < 10; i++) {
      const worldY = (i / 10) * worldH;
      const screenY = worldY - camY;
      if (screenY < -20 || screenY > H + 20) continue;
      const wAmp = 2 + Math.sin(i * 1.8) * 1.4;
      const wFreq = 0.011 + Math.sin(i * 0.7) * 0.003;
      const wSpeed = 0.24 + i * 0.028;
      const alpha = 0.05 + 0.03 * Math.sin(i * 0.6 + t * 0.6);
      ctx.strokeStyle = `rgba(110,28,175,${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 5) {
        const wx = sx + camX;
        const wy = worldY + Math.sin(wx * wFreq + t * wSpeed) * wAmp
                         + Math.sin(wx * wFreq * 0.5 - t * wSpeed * 0.5) * wAmp * 0.4;
        const sy = wy - camY;
        if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Mushroom reflection glow pools in water
    for (let i = 0; i < 7; i++) {
      const wx = (i * 178 + 50 + (i * 97) % 100) % worldW;
      const wy = ((i * 205 + camY + 100) % worldH + worldH) % worldH;
      const sx = wx - camX, sy = wy - camY;
      if (sx < -45 || sx > W + 45 || sy < 0 || sy > H) continue;
      const hue = 270 + (i * 37) % 65;
      const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, 28);
      grd.addColorStop(0, `hsla(${hue},80%,58%,0.12)`);
      grd.addColorStop(1, `hsla(${hue},80%,58%,0)`);
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI * 2); ctx.fill();
    }

    this._drawShore_bayou(ctx, camX, camY, worldW, worldH, t);
  }

  _drawShore_bayou(ctx, camX, camY, worldW, worldH, t) {
    const H = this.H;
    const shoreW = 58;
    const leftX = -camX;
    const rightX = worldW - camX;

    for (let side = 0; side < 2; side++) {
      const edgeX = side === 0 ? leftX : rightX;
      if (side === 0 && edgeX > this.W + shoreW) continue;
      if (side === 1 && edgeX < -shoreW) continue;

      const gx1 = side === 0 ? edgeX : edgeX - shoreW;
      const gx2 = side === 0 ? edgeX + shoreW : edgeX;
      const bayouGrad = ctx.createLinearGradient(gx1, 0, gx2, 0);
      if (side === 0) {
        bayouGrad.addColorStop(0, '#180a28'); bayouGrad.addColorStop(0.62, '#14081e'); bayouGrad.addColorStop(1, 'rgba(20,8,30,0)');
      } else {
        bayouGrad.addColorStop(0, 'rgba(20,8,30,0)'); bayouGrad.addColorStop(0.38, '#14081e'); bayouGrad.addColorStop(1, '#180a28');
      }
      ctx.fillStyle = bayouGrad;
      ctx.fillRect(side === 0 ? 0 : Math.max(0, gx1), 0, this.W, H);

      const spacing = 175;
      const yStart = Math.floor((camY - 110) / spacing);
      const yEnd   = Math.ceil((camY + H + 110) / spacing);

      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 107 + side * 83) % spacing);
        const sy = wy - camY;
        if (sy < -65 || sy > H + 65) continue;
        const mx = side === 0 ? edgeX + 13 + (i * 47) % 18 : edgeX - 13 - (i * 47) % 18;
        if (mx < -22 || mx > this.W + 22) continue;
        this._drawMushroom(ctx, mx, sy, i + side * 70, t);
      }

      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 137 + side * 61) % spacing) + spacing * 0.42;
        const sy = wy - camY;
        if (sy < -45 || sy > H + 45) continue;
        const mosX = side === 0 ? edgeX + 7 : edgeX - 7;
        if (mosX < -12 || mosX > this.W + 12) continue;
        this._drawMoss(ctx, mosX, sy, i + side * 50, t, side);
      }
    }
  }

  _drawMushroom(ctx, x, y, seed, t) {
    const size = 8 + (seed * 7) % 10;
    const hue = 265 + (seed * 37) % 85;
    const pulse = 0.55 + 0.45 * Math.sin(t * 1.15 + seed * 0.9);
    ctx.fillStyle = `hsla(${hue},38%,22%,0.85)`;
    ctx.fillRect(x - 2, y - size * 0.58, 4, size * 0.58);
    ctx.fillStyle = `hsla(${hue},68%,38%,0.92)`;
    ctx.beginPath(); ctx.ellipse(x, y - size * 0.52, size * 0.72, size * 0.44, 0, 0, Math.PI * 2); ctx.fill();
    const grd = ctx.createRadialGradient(x, y - size * 0.52, 0, x, y - size * 0.52, size * 1.6);
    grd.addColorStop(0, `hsla(${hue},90%,68%,${pulse * 0.26})`);
    grd.addColorStop(1, `hsla(${hue},90%,68%,0)`);
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(x, y - size * 0.52, size * 1.6, 0, Math.PI * 2); ctx.fill();
  }

  _drawMoss(ctx, x, y, seed, t, side) {
    const len = 28 + (seed * 13) % 24;
    ctx.strokeStyle = 'rgba(18,55,8,0.52)';
    ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    const strands = 3 + (seed % 3);
    for (let i = 0; i < strands; i++) {
      const sx = x + (i - strands / 2) * 5;
      const sway = Math.sin(t * 0.38 + seed + i * 0.5) * 4;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.bezierCurveTo(sx + sway * 0.5, y + len * 0.38, sx + sway, y + len * 0.68, sx + sway * 0.8, y + len);
      ctx.stroke();
    }
  }

  // ── Volcanic Strait ───────────────────────────────────────────────────────

  _drawWater_volcanic(camX, camY, worldW, worldH) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;

    ctx.fillStyle = '#120200';
    ctx.fillRect(0, 0, W, H);

    // Lava glow from depth
    const lavaGlow = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, W * 0.95);
    lavaGlow.addColorStop(0, 'rgba(195,38,0,0.1)');
    lavaGlow.addColorStop(1, 'rgba(195,38,0,0)');
    ctx.fillStyle = lavaGlow; ctx.fillRect(0, 0, W, H);

    // Hot glowing wave bands
    for (let i = 0; i < 12; i++) {
      const worldY = (i / 12) * worldH;
      const screenY = worldY - camY;
      if (screenY < -20 || screenY > H + 20) continue;
      const wAmp = 3 + Math.sin(i * 1.2) * 2;
      const wFreq = 0.015 + Math.sin(i * 0.8) * 0.005;
      const wSpeed = 0.38 + i * 0.058;
      const wavePulse = 0.7 + 0.3 * Math.sin(t * 1.8 + i * 0.5);
      const alpha = (0.04 + 0.028 * Math.sin(i * 0.5 + t * 0.45)) * wavePulse;
      const r = 165 + Math.floor(48 * Math.sin(t * 1.4 + i * 0.5));
      const g = 35 + Math.floor(18 * Math.sin(t * 0.9 + i));
      ctx.strokeStyle = `rgba(${r},${g},0,${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 4) {
        const wx = sx + camX;
        const wy = worldY + Math.sin(wx * wFreq + t * wSpeed) * wAmp
                         + Math.sin(wx * wFreq * 0.7 - t * wSpeed * 0.6) * wAmp * 0.5;
        const sy = wy - camY;
        if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    this._drawShore_volcanic(ctx, camX, camY, worldW, worldH, t);
  }

  _drawShore_volcanic(ctx, camX, camY, worldW, worldH, t) {
    const H = this.H;
    const shoreW = 62;
    const leftX = -camX;
    const rightX = worldW - camX;

    for (let side = 0; side < 2; side++) {
      const edgeX = side === 0 ? leftX : rightX;
      if (side === 0 && edgeX > this.W + shoreW) continue;
      if (side === 1 && edgeX < -shoreW) continue;

      const gx1 = side === 0 ? edgeX : edgeX - shoreW;
      const gx2 = side === 0 ? edgeX + shoreW : edgeX;
      const rockGrad = ctx.createLinearGradient(gx1, 0, gx2, 0);
      if (side === 0) {
        rockGrad.addColorStop(0, '#1a0400'); rockGrad.addColorStop(0.7, '#0e0200'); rockGrad.addColorStop(1, 'rgba(14,2,0,0)');
      } else {
        rockGrad.addColorStop(0, 'rgba(14,2,0,0)'); rockGrad.addColorStop(0.3, '#0e0200'); rockGrad.addColorStop(1, '#1a0400');
      }
      ctx.fillStyle = rockGrad;
      ctx.fillRect(side === 0 ? 0 : Math.max(0, gx1), 0, this.W, H);

      const spacing = 225;
      const yStart = Math.floor((camY - 210) / spacing);
      const yEnd   = Math.ceil((camY + H + 210) / spacing);

      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 113 + side * 89) % spacing);
        const sy = wy - camY;
        if (sy < -110 || sy > H + 110) continue;
        const lx = side === 0 ? edgeX + 22 : edgeX - 22;
        if (lx < -45 || lx > this.W + 45) continue;
        this._drawLavaRiver(ctx, lx, sy, i, t, side);
      }

      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 97 + side * 67) % spacing) + spacing * 0.45;
        const sy = wy - camY;
        if (sy < -45 || sy > H + 45) continue;
        const rx = side === 0 ? edgeX + 6 : edgeX - 6;
        if (rx < -32 || rx > this.W + 32) continue;
        this._drawVolcanicRock(ctx, rx, sy, i + side * 80, side);
      }
    }
  }

  _drawLavaRiver(ctx, x, y, seed, t, side) {
    const len = 55 + (seed * 53) % 80;
    const pulse = 0.48 + 0.52 * Math.sin(t * 1.9 + seed * 0.7);
    const lavaGrd = ctx.createLinearGradient(x, y - len / 2, x, y + len / 2);
    lavaGrd.addColorStop(0, 'rgba(255,75,0,0)');
    lavaGrd.addColorStop(0.32, `rgba(255,${55 + Math.floor(pulse * 42)},0,0.72)`);
    lavaGrd.addColorStop(0.68, `rgba(200,${38 + Math.floor(pulse * 28)},0,0.52)`);
    lavaGrd.addColorStop(1, 'rgba(200,28,0,0)');
    ctx.strokeStyle = lavaGrd;
    ctx.lineWidth = 5 + pulse * 3; ctx.lineCap = 'round';
    const lean = side === 0 ? 5 : -5;
    ctx.beginPath();
    ctx.moveTo(x, y - len / 2);
    ctx.bezierCurveTo(x + lean, y - len / 4, x - lean, y + len / 4, x, y + len / 2);
    ctx.stroke();
    const glowGrd = ctx.createLinearGradient(x, y - len / 2, x, y + len / 2);
    glowGrd.addColorStop(0, 'rgba(255,95,0,0)');
    glowGrd.addColorStop(0.5, `rgba(255,95,0,${pulse * 0.28})`);
    glowGrd.addColorStop(1, 'rgba(255,95,0,0)');
    ctx.strokeStyle = glowGrd;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(x, y - len / 2);
    ctx.bezierCurveTo(x + lean, y - len / 4, x - lean, y + len / 4, x, y + len / 2);
    ctx.stroke();
  }

  _drawVolcanicRock(ctx, x, y, seed, side) {
    const size = 14 + (seed * 17) % 24;
    const pts = 5 + (seed % 4);
    const r = 13 + (seed * 5) % 10, g = 4 + (seed * 3) % 7, b = 2 + (seed * 2) % 5;
    ctx.fillStyle = `rgba(${r},${g},${b},0.92)`;
    ctx.beginPath();
    for (let p = 0; p < pts; p++) {
      const angle = (p / pts) * Math.PI * 2 - Math.PI / 2;
      const rv = size * (0.68 + 0.32 * Math.sin(angle * 2.3 + seed * 0.4));
      const px = x + Math.cos(angle) * rv;
      const py = y + Math.sin(angle) * rv * 0.58;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(${140 + (seed * 18) % 80},${28 + (seed * 12) % 28},0,0.32)`;
    ctx.lineWidth = 1.5; ctx.stroke();
  }

  // ── Void Sea ──────────────────────────────────────────────────────────────

  _drawWater_void(camX, camY, worldW, worldH) {
    const ctx = this._ctx;
    const t = this._time;
    const W = this.W, H = this.H;

    ctx.fillStyle = '#020008';
    ctx.fillRect(0, 0, W, H);

    // Reality cracks in water surface
    for (let i = 0; i < 14; i++) {
      const wx = (i * 131 + 60) % worldW;
      const wy = ((i * 197 + 100) % worldH + worldH) % worldH;
      const sx = wx - camX + Math.sin(t * 0.28 + i) * 5;
      const sy = wy - camY;
      if (sx < -85 || sx > W + 85 || sy < -22 || sy > H + 22) continue;
      const len = 28 + (i * 43) % 62;
      const angle = ((i * 137) % 360) * Math.PI / 180;
      const pulse = 0.28 + 0.72 * Math.abs(Math.sin(t * 1.15 + i * 0.85));
      const hue = 255 + (i * 18) % 65;
      ctx.strokeStyle = `hsla(${hue},100%,65%,${pulse * 0.68})`;
      ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(angle) * len, sy + Math.sin(angle) * len * 0.5);
      ctx.stroke();
      const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, len * 0.55);
      grd.addColorStop(0, `hsla(${hue},100%,60%,${pulse * 0.22})`);
      grd.addColorStop(1, `hsla(${hue},100%,60%,0)`);
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(sx, sy, len * 0.55, 0, Math.PI * 2); ctx.fill();
    }

    // Faint void pulse lines
    for (let i = 0; i < 8; i++) {
      const worldY = (i / 8) * worldH;
      const screenY = worldY - camY;
      if (screenY < -20 || screenY > H + 20) continue;
      const wAmp = 2 + Math.sin(i * 1.5) * 1.4;
      const wFreq = 0.019 + Math.sin(i * 0.6) * 0.007;
      const wSpeed = 0.18 + i * 0.038;
      const alpha = (0.07 + 0.055 * Math.sin(i * 0.5)) * (0.45 + 0.55 * Math.sin(t * 0.75 + i));
      ctx.strokeStyle = `rgba(130,0,210,${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 5) {
        const wx = sx + camX;
        const wy = worldY + Math.sin(wx * wFreq + t * wSpeed) * wAmp
                         + Math.sin(wx * wFreq * 0.6 - t * wSpeed * 0.4) * wAmp * 0.4;
        const sy = wy - camY;
        if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    this._drawShore_void(ctx, camX, camY, worldW, worldH, t);
  }

  _drawShore_void(ctx, camX, camY, worldW, worldH, t) {
    const H = this.H;
    const shoreW = 52;
    const leftX = -camX;
    const rightX = worldW - camX;

    for (let side = 0; side < 2; side++) {
      const edgeX = side === 0 ? leftX : rightX;
      if (side === 0 && edgeX > this.W + shoreW) continue;
      if (side === 1 && edgeX < -shoreW) continue;

      const gx1 = side === 0 ? edgeX : edgeX - shoreW;
      const gx2 = side === 0 ? edgeX + shoreW : edgeX;
      const voidGrad = ctx.createLinearGradient(gx1, 0, gx2, 0);
      if (side === 0) {
        voidGrad.addColorStop(0, '#04000e'); voidGrad.addColorStop(0.62, '#030008'); voidGrad.addColorStop(1, 'rgba(3,0,8,0)');
      } else {
        voidGrad.addColorStop(0, 'rgba(3,0,8,0)'); voidGrad.addColorStop(0.38, '#030008'); voidGrad.addColorStop(1, '#04000e');
      }
      ctx.fillStyle = voidGrad;
      ctx.fillRect(side === 0 ? 0 : Math.max(0, gx1), 0, this.W, H);

      const spacing = 135;
      const yStart = Math.floor((camY - 110) / spacing);
      const yEnd   = Math.ceil((camY + H + 110) / spacing);
      for (let i = yStart; i <= yEnd; i++) {
        const wy = i * spacing + ((i * 107 + side * 79) % spacing);
        const sy = wy - camY;
        if (sy < -45 || sy > H + 45) continue;
        const cx = side === 0 ? edgeX + 10 : edgeX - 10;
        if (cx < -22 || cx > this.W + 22) continue;
        this._drawVoidCrack(ctx, cx, sy, i + side * 60, t, side);
      }
    }
  }

  _drawVoidCrack(ctx, x, y, seed, t, side) {
    const len = 18 + (seed * 37) % 38;
    const pulse = 0.38 + 0.62 * Math.abs(Math.sin(t * 1.9 + seed * 0.75));
    const hue = 255 + (seed * 23) % 65;
    ctx.strokeStyle = `hsla(${hue},100%,68%,${pulse * 0.82})`;
    ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    const dir = side === 0 ? 1 : -1;
    const ang1 = (Math.PI * 0.1 + seed * 0.38) * dir;
    const ang2 = (Math.PI * 0.28 + seed * 0.26) * dir;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang1) * len, y + Math.sin(ang1) * len); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang2) * len * 0.7, y + Math.sin(ang2) * len * 0.7); ctx.stroke();
    const grd = ctx.createRadialGradient(x, y, 0, x, y, len * 0.85);
    grd.addColorStop(0, `hsla(${hue},100%,62%,${pulse * 0.32})`);
    grd.addColorStop(1, `hsla(${hue},100%,62%,0)`);
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(x, y, len * 0.85, 0, Math.PI * 2); ctx.fill();
  }

  // ── Exit Portal ───────────────────────────────────────────────────────────

  drawExitPortal(exit, camX, camY) {
    if (!exit) return;
    const ctx = this._ctx;
    const t = this._time;
    const sx = exit.x - camX, sy = exit.y - camY;
    if (sx < -80 || sx > this.W + 80 || sy < -80 || sy > this.H + 80) return;

    ctx.save();
    for (let r = 3; r > 0; r--) {
      const rad = exit.radius + r * 15 + Math.sin(t * 2 + r) * 5;
      ctx.strokeStyle = `rgba(100,220,255,${0.15 / r})`;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.stroke();
    }
    const swirl = ctx.createRadialGradient(sx, sy, 0, sx, sy, exit.radius);
    swirl.addColorStop(0, 'rgba(200,255,255,0.9)');
    swirl.addColorStop(0.5, 'rgba(60,180,220,0.6)');
    swirl.addColorStop(1, 'rgba(20,80,120,0.2)');
    ctx.fillStyle = swirl;
    ctx.beginPath(); ctx.arc(sx, sy, exit.radius, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + t;
      const x1 = sx + Math.cos(angle) * 10, y1 = sy + Math.sin(angle) * 10;
      const x2 = sx + Math.cos(angle) * exit.radius * 0.8, y2 = sy + Math.sin(angle) * exit.radius * 0.8;
      ctx.strokeStyle = 'rgba(180,240,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', sx, sy + exit.radius + 18);
    ctx.restore();
  }

  // ── Rock ──────────────────────────────────────────────────────────────────

  drawRock(rock, camX, camY) {
    const ctx = this._ctx;
    const sx = rock.x - camX, sy = rock.y - camY;
    const r = rock.radius;
    if (sx < -r * 2 || sx > this.W + r * 2 || sy < -r * 2 || sy > this.H + r * 2) return;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.save(); ctx.translate(4, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    const pts = rock._points;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#6b7c8a';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(180,200,210,0.35)';
    ctx.beginPath();
    ctx.moveTo(pts[0].x * 0.7, pts[0].y * 0.7);
    for (let i = 1; i < Math.min(3, pts.length); i++) ctx.lineTo(pts[i].x * 0.7, pts[i].y * 0.7);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,180,200,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  // ── Waterfall ─────────────────────────────────────────────────────────────

  drawWaterfall(wf, camX, camY) {
    const ctx = this._ctx;
    const t = this._time;
    const sx = wf.x - camX, sy = wf.y - camY;
    const W = wf.width, H = wf.height;
    if (sx < -W || sx > this.W + W || sy < -H * 3 || sy > this.H + H) return;

    ctx.save();
    ctx.translate(sx, sy);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, wf.radius * 2);
    glow.addColorStop(0, 'rgba(100,180,255,0.3)');
    glow.addColorStop(1, 'rgba(100,180,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, wf.radius * 2.5, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const x = (i / 6 - 0.5) * W;
      ctx.strokeStyle = `rgba(168,216,234,${0.4 + 0.4 * Math.sin(t * 4 + i)})`;
      ctx.lineWidth = 4 + Math.sin(t * 3 + i) * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, -H / 2);
      ctx.lineTo(x + Math.sin(t * 2 + i) * 5, H / 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,100,100,0.8)';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ FALLS', 0, -H / 2 - 10);
    ctx.restore();
  }

  // ── Sea Monster ────────────────────────────────────────────────────────────

  drawMonster(m, camX, camY) {
    if (m.dead && m.deathAnim > 1) return;
    const ctx = this._ctx;
    const t = this._time;
    const sx = m.x - camX, sy = m.y - camY;
    const r = m.radius;
    if (sx < -r * 3 || sx > this.W + r * 3 || sy < -r * 3 || sy > this.H + r * 3) return;

    ctx.save();
    ctx.globalAlpha = m.dead ? Math.max(0, 1 - m.deathAnim) : 1;
    if (m.isFrozen) ctx.filter = 'hue-rotate(180deg) saturate(0.5) brightness(1.5)';

    const segments = 5;
    for (let s = segments; s >= 0; s--) {
      const segOffset = s * 0.35;
      const segX = sx - Math.cos(m.angle + segOffset + m.bodyOffset) * s * r * 0.6;
      const segY = sy - Math.sin(m.angle + segOffset + m.bodyOffset) * s * r * 0.6;
      const segR = r * (1 - s * 0.1);
      const alpha = 1 - s * 0.08;
      ctx.globalAlpha = (m.dead ? Math.max(0, 1 - m.deathAnim) : 1) * alpha;
      ctx.fillStyle = m.color;
      ctx.beginPath(); ctx.arc(segX, segY, segR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 1; ctx.stroke();
    }

    ctx.globalAlpha = m.dead ? Math.max(0, 1 - m.deathAnim) : 1;
    ctx.fillStyle = m.color;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,50,0,0.3)';
    ctx.beginPath(); ctx.arc(sx + r * 0.2, sy + r * 0.2, r * 0.7, 0, Math.PI * 2); ctx.fill();

    const eyeDist = r * 0.45;
    const ex1 = sx + Math.cos(m.angle - 0.5) * eyeDist, ey1 = sy + Math.sin(m.angle - 0.5) * eyeDist;
    const ex2 = sx + Math.cos(m.angle + 0.5) * eyeDist, ey2 = sy + Math.sin(m.angle + 0.5) * eyeDist;
    const eyeR = r * 0.22;
    const glowAmt = m._eyeGlow || 0;
    if (glowAmt > 0) { ctx.shadowColor = m.eyeColor; ctx.shadowBlur = 10 * glowAmt; }
    for (const [ex, ey] of [[ex1, ey1], [ex2, ey2]]) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(ex, ey, eyeR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = m.eyeColor;
      ctx.beginPath(); ctx.arc(ex + Math.cos(m.angle) * eyeR * 0.3, ey + Math.sin(m.angle) * eyeR * 0.3, eyeR * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;

    if (m.health < m.maxHealth) this._drawHealthBar(ctx, sx, sy - r - 14, r * 2, m.health / m.maxHealth, '#2ecc71');
    ctx.restore();
  }

  // ── Storm ─────────────────────────────────────────────────────────────────

  drawStorm(storm, camX, camY) {
    if (storm.dead && storm.deathAnim > 1) return;
    const ctx = this._ctx;
    const t = this._time;
    const sx = storm.x - camX, sy = storm.y - camY;
    const r = storm.radius;
    if (sx < -r * 2 || sx > this.W + r * 2 || sy < -r * 2 || sy > this.H + r * 2) return;

    ctx.save();
    ctx.globalAlpha = storm.dead ? Math.max(0, 1 - storm.deathAnim) : 0.85;
    if (storm.isFrozen) ctx.filter = 'brightness(1.6) saturate(0.3)';

    const layers = [
      { r: r * 1.1, color: 'rgba(30,25,50,0.6)' },
      { r: r * 0.85, color: 'rgba(50,40,70,0.7)' },
      { r: r * 0.6, color: 'rgba(70,60,90,0.8)' },
    ];
    for (const l of layers) {
      const offX = Math.sin(t * 0.7 + l.r) * 6, offY = Math.cos(t * 0.5 + l.r) * 4;
      ctx.fillStyle = l.color;
      ctx.beginPath(); ctx.arc(sx + offX, sy + offY, l.r, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      const boltPhase = storm._phase + i * (Math.PI * 2 / 3);
      if (Math.sin(boltPhase * 3) > 0.3) {
        const angle = boltPhase;
        const bx1 = sx + Math.cos(angle) * r * 0.3, by1 = sy + Math.sin(angle) * r * 0.3;
        const bx2 = sx + Math.cos(angle) * r * 0.9, by2 = sy + Math.sin(angle) * r * 0.9;
        ctx.strokeStyle = `rgba(255,255,100,${0.4 + Math.sin(boltPhase * 7) * 0.4})`;
        ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx1, by1);
        ctx.lineTo((bx1 + bx2) / 2 + (Math.random() - 0.5) * 12, (by1 + by2) / 2 + (Math.random() - 0.5) * 12);
        ctx.lineTo(bx2, by2); ctx.stroke();
      }
    }

    ctx.strokeStyle = 'rgba(255,100,50,0.3)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]); ctx.lineDashOffset = -t * 20;
    ctx.beginPath(); ctx.arc(sx, sy, r + 10, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ── Enemy Boat ────────────────────────────────────────────────────────────

  drawEnemyBoat(eb, camX, camY) {
    if (eb.dead && eb.deathAnim > 1) return;
    const ctx = this._ctx;
    const sx = eb.x - camX, sy = eb.y - camY;
    if (sx < -60 || sx > this.W + 60 || sy < -60 || sy > this.H + 60) return;

    ctx.save();
    ctx.globalAlpha = eb.dead ? Math.max(0, 1 - eb.deathAnim) : 1;
    ctx.translate(sx, sy);
    ctx.rotate(eb.rotation + Math.PI / 2);
    if (eb.isFrozen) ctx.filter = 'brightness(1.5) saturate(0.4)';

    ctx.save(); ctx.translate(3, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    ctx.fillStyle = '#8b1a1a';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b0f0f';
    ctx.beginPath(); ctx.ellipse(0, 4, 10, 20, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255,200,200,0.8)';
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💀', 0, 0);

    ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-26, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(26, 8); ctx.stroke();
    ctx.restore();

    if (eb.health < eb.maxHealth) this._drawHealthBar(ctx, sx, sy - 36, 44, eb.health / eb.maxHealth, '#e74c3c');
  }

  // ── Player Boat ────────────────────────────────────────────────────────────

  drawBoat(boat, camX, camY) {
    const ctx = this._ctx;
    const t = this._time;
    const sx = boat.x - camX, sy = boat.y - camY;

    if (boat.isFlashing) {
      const flickerOn = Math.floor(Date.now() / 80) % 2 === 0;
      if (!flickerOn) return;
    }

    ctx.save();
    ctx.translate(sx, sy);
    if (boat.isFlashing) ctx.filter = 'saturate(2) hue-rotate(-10deg)';

    if (boat.hasSpeedBoost) { ctx.shadowColor = '#f0c040'; ctx.shadowBlur = 20; }

    if (boat.hasShield) {
      const shieldR = boat.radius * 1.8;
      const sg = ctx.createRadialGradient(0, 0, shieldR * 0.3, 0, 0, shieldR);
      sg.addColorStop(0, 'rgba(100,200,255,0.1)');
      sg.addColorStop(0.7, 'rgba(100,200,255,0.25)');
      sg.addColorStop(1, 'rgba(100,200,255,0.05)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(0, 0, shieldR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(100,200,255,${0.5 + 0.3 * Math.sin(t * 4)})`;
      ctx.lineWidth = 2; ctx.stroke();
    }

    let drawRot = boat.rotation + Math.PI / 2;
    if (boat.isSpinning) drawRot += boat.spinAngle;
    ctx.rotate(drawRot);

    ctx.save(); ctx.translate(4, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    const hullGrad = ctx.createLinearGradient(-18, -32, 18, 32);
    hullGrad.addColorStop(0, '#d4852f'); hullGrad.addColorStop(0.5, '#c4742f'); hullGrad.addColorStop(1, '#a05a1a');
    ctx.fillStyle = hullGrad;
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 32, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(100,50,10,0.4)'; ctx.lineWidth = 1.5;
    for (let py = -22; py <= 22; py += 10) {
      const hw = 15 * Math.sqrt(Math.max(0, 1 - (py / 32) ** 2));
      ctx.beginPath(); ctx.moveTo(-hw, py); ctx.lineTo(hw, py); ctx.stroke();
    }

    ctx.fillStyle = '#d4965a';
    ctx.beginPath(); ctx.ellipse(0, 4, 12, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b06020';
    ctx.beginPath(); ctx.ellipse(0, -28, 5, 6, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#f0c070';
    ctx.beginPath(); ctx.arc(0, -4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3366bb'; ctx.fillRect(-5, 2, 10, 10);

    const oarPhase = Math.sin(t * 3);
    ctx.strokeStyle = '#8B4513'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.save(); ctx.translate(-18, 0); ctx.rotate(oarPhase * 0.3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 16); ctx.stroke();
    ctx.fillStyle = '#6a3010'; ctx.beginPath(); ctx.ellipse(-14, 16, 8, 3, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(18, 0); ctx.rotate(-oarPhase * 0.3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 16); ctx.stroke();
    ctx.fillStyle = '#6a3010'; ctx.beginPath(); ctx.ellipse(14, 16, 8, 3, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // ── HUD Elements (on canvas) ──────────────────────────────────────────────

  drawLevelProgress(camY, worldH) {
    const ctx = this._ctx;
    const H = this.H;
    const progress = 1 - (camY + H / 2) / worldH;
    const barH = H * 0.4;
    const x = this.W - 14, y = (H - barH) / 2;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.roundRect(x - 4, y, 8, barH, 4); ctx.fill();

    ctx.fillStyle = '#4da8c7';
    ctx.beginPath(); ctx.roundRect(x - 4, y + barH - barH * progress, 8, Math.max(0, barH * progress), 4); ctx.fill();

    ctx.fillStyle = '#f0c040';
    ctx.beginPath(); ctx.arc(x, y + barH - barH * progress, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ── Helper: Health Bar ────────────────────────────────────────────────────

  _drawHealthBar(ctx, x, y, width, fraction, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.roundRect(x - width / 2, y, width, 5, 3); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x - width / 2, y, Math.max(0, width * fraction), 5, 3); ctx.fill();
    ctx.restore();
  }

  // ── Heart Pickup ──────────────────────────────────────────────────────────

  drawHeartPickup(pickup, camX, camY) {
    const ctx = this._ctx;
    const t = this._time;
    const sx = pickup.x - camX, sy = pickup.y - camY;
    if (sx < -40 || sx > this.W + 40 || sy < -40 || sy > this.H + 40) return;

    ctx.save();
    ctx.translate(sx, sy);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 28);
    glow.addColorStop(0, 'rgba(231,76,60,0.45)'); glow.addColorStop(1, 'rgba(231,76,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();

    const pulse = 1 + 0.08 * Math.sin(t * 5);
    ctx.scale(pulse, pulse);
    const s = 10;
    ctx.fillStyle = '#e74c3c'; ctx.strokeStyle = '#ff9080'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s * 0.05, s * 0.05, -s * 1.1, -s * 0.35, -s * 0.95, -s * 0.7);
    ctx.bezierCurveTo(-s * 0.8, -s * 1.05, -s * 0.1, -s * 1.05, 0, -s * 0.55);
    ctx.bezierCurveTo(s * 0.1, -s * 1.05, s * 0.8, -s * 1.05, s * 0.95, -s * 0.7);
    ctx.bezierCurveTo(s * 1.1, -s * 0.35, s * 0.05, s * 0.05, 0, s * 0.4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.5, s * 0.25, s * 0.15, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ── Screen Flash (damage feedback) ───────────────────────────────────────

  drawScreenFlash(ctx, intensity) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, intensity * 0.55);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(0, 0, this.W, this.H);
    const vg = ctx.createRadialGradient(this.W / 2, this.H / 2, this.H * 0.2, this.W / 2, this.H / 2, this.H * 0.75);
    vg.addColorStop(0, 'rgba(200,0,0,0)');
    vg.addColorStop(1, `rgba(200,0,0,${intensity * 0.5})`);
    ctx.globalAlpha = 1; ctx.fillStyle = vg;
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.restore();
  }

  // ── Combo/Float text ──────────────────────────────────────────────────────

  drawFloatText(ctx, text, x, y, alpha, color = '#f0c040') {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 4;
    ctx.font = 'bold 18px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
}
