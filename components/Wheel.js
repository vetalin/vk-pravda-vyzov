import { haptics } from '../utils/haptics.js';

const SPIN_DURATION_MIN = 3500;
const SPIN_DURATION_MAX = 5500;
const MIN_FULL_ROTATIONS = 4;

export class Wheel {
  constructor(container, options = {}) {
    this.container = container;
    this.onResult = options.onResult || (() => {});
    this.currentRotation = 0;
    this.isSpinning = false;
    this.pendingResult = null;

    this._render();
    this._bindEvents();
  }

  _render() {
    this.container.innerHTML = `
      <div class="wheel-arrow">
        <svg viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 0L24 24H0L12 0Z" fill="var(--color-wheel_arrow)"/>
          <path d="M12 8L18 20H6L12 8Z" fill="var(--color-wheel_border)"/>
        </svg>
      </div>
      <div class="wheel" id="wheelDisc"></div>
    `;

    this.disc = this.container.querySelector('#wheelDisc');
    this._renderWheelContent();
  }

  _renderWheelContent() {
    const labels = `
      <div class="wheel-label wheel-label--truth" style="transform: rotate(-135deg);">
        <span class="wheel-label-text">🎭 ПРАВДА</span>
      </div>
      <div class="wheel-label wheel-label--truth" style="transform: rotate(-45deg);">
        <span class="wheel-label-text">🎭 ПРАВДА</span>
      </div>
      <div class="wheel-label wheel-label--dare" style="transform: rotate(45deg);">
        <span class="wheel-label-text">🎯 ВЫЗОВ</span>
      </div>
      <div class="wheel-label wheel-label--dare" style="transform: rotate(135deg);">
        <span class="wheel-label-text">🎯 ВЫЗОВ</span>
      </div>
    `;
    this.disc.innerHTML = `
      ${labels}
      <div class="wheel-center">
        <span class="wheel-emoji">🎲</span>
      </div>
    `;
  }

  _bindEvents() {
    this.container.addEventListener('click', (e) => {
      if (this.isSpinning) return;
      const wheelEl = e.target.closest('.wheel');
      if (wheelEl) {
        this.spin();
      }
    });
  }

  spin() {
    if (this.isSpinning) return;

    const result = Math.random() < 0.5 ? 'truth' : 'dare';
    this.pendingResult = result;

    const jitter = (Math.random() * 20) - 10;
    const targetAngle = result === 'truth' ? 90 : 270;
    const fullRotations = MIN_FULL_ROTATIONS * 360;
    const finalAngle = this.currentRotation + fullRotations + targetAngle + jitter;

    const duration = SPIN_DURATION_MIN + Math.random() * (SPIN_DURATION_MAX - SPIN_DURATION_MIN);

    this.isSpinning = true;
    this.disc.classList.add('spinning');
    this.disc.classList.remove('result-truth', 'result-dare');

    this.disc.style.setProperty('--wheel-duration', `${duration}ms`);
    this.disc.style.transition = `transform ${duration}ms var(--easing-wheel)`;
    this.disc.style.transform = `rotate(${finalAngle}deg)`;

    setTimeout(() => {
      this._onSpinEnd(result);
    }, duration);
  }

  _onSpinEnd(result) {
    this.isSpinning = false;
    this.disc.classList.remove('spinning');
    this.disc.classList.add(result === 'truth' ? 'result-truth' : 'result-dare');

    haptics.wheelStop();

    this.onResult(result);
  }

  reset() {
    this.isSpinning = false;
    this.pendingResult = null;
    this.disc.classList.remove('spinning', 'result-truth', 'result-dare');
    this.disc.style.transition = 'none';
    this.disc.style.transform = `rotate(${this.currentRotation}deg)`;
  }

  destroy() {
    this.container.innerHTML = '';
  }
}

export default Wheel;
