export class Timer {
  constructor(options = {}) {
    this.duration = options.duration || 60;
    this.onTick = options.onTick || (() => {});
    this.onComplete = options.onComplete || (() => {});
    this.remaining = this.duration;
    this._intervalId = null;
    this._isRunning = false;
  }

  start() {
    if (this._isRunning) return;
    this._isRunning = true;
    this._intervalId = setInterval(() => {
      this.remaining--;
      this.onTick(this.remaining);
      if (this.remaining <= 0) {
        this.stop();
        this.onComplete();
      }
    }, 1000);
  }

  stop() {
    this._isRunning = false;
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }

  reset(newDuration) {
    this.stop();
    if (newDuration !== undefined) this.duration = newDuration;
    this.remaining = this.duration;
  }

  getIsRunning() {
    return this._isRunning;
  }

  format() {
    const mins = Math.floor(this.remaining / 60);
    const secs = this.remaining % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  destroy() {
    this.stop();
  }
}

export class CountdownSpinner {
  constructor(options = {}) {
    this.duration = options.duration || 3000;
    this.onComplete = options.onComplete || (() => {});
    this._startTime = null;
    this._rafId = null;
    this._isRunning = false;
  }

  start() {
    this._isRunning = true;
    this._startTime = performance.now();
    this._tick();
  }

  _tick() {
    if (!this._isRunning) return;
    const elapsed = performance.now() - this._startTime;
    const progress = Math.min(elapsed / this.duration, 1);

    if (progress >= 1) {
      this._isRunning = false;
      this.onComplete();
      return;
    }
    this._rafId = requestAnimationFrame(() => this._tick());
  }

  stop() {
    this._isRunning = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  destroy() {
    this.stop();
  }
}

export default Timer;
