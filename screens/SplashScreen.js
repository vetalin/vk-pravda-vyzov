export class SplashScreen {
  constructor(options = {}) {
    this.onReady = options.onReady || (() => {});
    this.minDuration = 1500;
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._startTimer();
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'splash-screen';
    el.innerHTML = `
      <div class="splash-logo">
        <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="36" fill="var(--color-primary)" opacity="0.15"/>
          <circle cx="40" cy="40" r="28" fill="var(--color-primary)" opacity="0.3"/>
          <circle cx="40" cy="40" r="20" fill="var(--color-primary)"/>
          <text x="40" y="47" text-anchor="middle" font-size="20" fill="white">🎭</text>
        </svg>
      </div>
      <div class="splash-title">Правда или Вызов</div>
      <div class="splash-spinner" id="splashSpinner">
        <div style="width:24px;height:24px;border:3px solid var(--color-border);border-top-color:var(--color-primary);border-radius:50%;animation:skeleton-pulse 0.8s linear infinite"></div>
      </div>
      <div class="splash-stripe"></div>

      <style>
        .splash-screen {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100dvh;
          background: var(--color-background);
          padding: var(--screen-padding-h);
        }
      </style>
    `;
    return el;
  }

  _startTimer() {
    const start = performance.now();

    const check = () => {
      const elapsed = performance.now() - start;
      if (elapsed >= this.minDuration) {
        this.onReady();
      } else {
        requestAnimationFrame(check);
      }
    };

    requestAnimationFrame(check);
  }

  unmount() {
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }
}

export default SplashScreen;
