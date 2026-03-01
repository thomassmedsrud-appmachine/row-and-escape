// ── Row & Escape – Input Manager (Touch + Swipe) ──

export class InputManager {
  constructor(canvas) {
    this._canvas = canvas;
    this._touches = new Map();   // id → { x, y, startX, startY, startTime }
    this._onSwipe = null;        // callback(dx, dy, speed)
    this._onTap = null;          // callback(x, y)
    this._boatScreenPos = { x: 0, y: 0 };
    this._boatRadius = 60;       // generous touch target

    canvas.addEventListener('touchstart',  this._onTouchStart.bind(this), { passive: false });
    canvas.addEventListener('touchmove',   this._onTouchMove.bind(this),  { passive: false });
    canvas.addEventListener('touchend',    this._onTouchEnd.bind(this),   { passive: false });
    canvas.addEventListener('touchcancel', this._onTouchEnd.bind(this),   { passive: false });

    // Mouse support (desktop testing)
    canvas.addEventListener('mousedown', this._onMouseDown.bind(this));
    canvas.addEventListener('mousemove', this._onMouseMove.bind(this));
    canvas.addEventListener('mouseup',   this._onMouseUp.bind(this));
    this._mouseActive = false;
  }

  setSwipeCallback(fn)  { this._onSwipe = fn; }
  setTapCallback(fn)    { this._onTap = fn; }
  setBoatScreenPos(x, y, r = 60) {
    this._boatScreenPos = { x, y };
    this._boatRadius = r;
  }

  _nearBoat(sx, sy) {
    const dx = sx - this._boatScreenPos.x;
    const dy = sy - this._boatScreenPos.y;
    return Math.sqrt(dx * dx + dy * dy) < this._boatRadius;
  }

  _onTouchStart(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      this._touches.set(t.identifier, {
        x: t.clientX, y: t.clientY,
        startX: t.clientX, startY: t.clientY,
        startTime: Date.now(),
        onBoat: this._nearBoat(t.clientX, t.clientY),
      });
    }
  }

  _onTouchMove(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const stored = this._touches.get(t.identifier);
      if (stored) { stored.x = t.clientX; stored.y = t.clientY; }
    }
  }

  _onTouchEnd(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const stored = this._touches.get(t.identifier);
      if (!stored) continue;
      this._touches.delete(t.identifier);

      const dx = t.clientX - stored.startX;
      const dy = t.clientY - stored.startY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const dt = Math.max(1, Date.now() - stored.startTime);

      if (dist < 8 && dt < 300) {
        // Tap
        if (this._onTap) this._onTap(t.clientX, t.clientY);
      } else if (stored.onBoat && dist > 10) {
        // Swipe on boat
        const speed = dist / dt * 16; // pixels/frame (≈60fps)
        if (this._onSwipe) this._onSwipe(dx, dy, speed);
      }
    }
  }

  // Dual-touch rowing: called each frame to check active drags on boat
  getActiveDrags() {
    const drags = [];
    for (const [, t] of this._touches) {
      if (t.onBoat) {
        drags.push({ dx: t.x - t.startX, dy: t.y - t.startY });
      }
    }
    return drags;
  }

  // ── Mouse fallback ──────────────────────────────────────────────────────
  _onMouseDown(e) {
    this._mouseActive = true;
    this._mouseStart = { x: e.clientX, y: e.clientY, t: Date.now(), onBoat: this._nearBoat(e.clientX, e.clientY) };
  }
  _onMouseMove(e) {
    if (this._mouseActive) {
      this._mouseCurrent = { x: e.clientX, y: e.clientY };
    }
  }
  _onMouseUp(e) {
    if (!this._mouseActive || !this._mouseStart) return;
    this._mouseActive = false;
    const dx = e.clientX - this._mouseStart.x;
    const dy = e.clientY - this._mouseStart.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const dt = Math.max(1, Date.now() - this._mouseStart.t);
    if (dist < 8 && dt < 300) {
      if (this._onTap) this._onTap(e.clientX, e.clientY);
    } else if (this._mouseStart.onBoat && dist > 10) {
      const speed = dist / dt * 16;
      if (this._onSwipe) this._onSwipe(dx, dy, speed);
    }
  }
}
