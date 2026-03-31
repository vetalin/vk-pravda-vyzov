import { haptics } from '../utils/haptics.js';

const DIFFICULTY_COLORS = {
  1: 'var(--color-difficulty-easy)',
  2: 'var(--color-difficulty-medium)',
  3: 'var(--color-difficulty-bold)',
};

export class Card {
  constructor(options = {}) {
    this.card = options.card;
    this.playerName = options.playerName;
    this.playerInitials = options.playerInitials || this._getInitials(options.playerName);
    this.onComplete = options.onComplete || (() => {});
    this.onSkip = options.onSkip || (() => {});
    this.onShare = options.onShare || (() => {});
  }

  _getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._bindEvents();
  }

  _createElement() {
    const isTruth = this.card.type === 'truth';
    const typeLabel = isTruth ? 'ПРАВДА' : 'ВЫЗОВ';
    const typeIcon = isTruth ? '🔵' : '🔴';
    const difficultyColor = DIFFICULTY_COLORS[this.card.difficulty] || DIFFICULTY_COLORS[1];

    const el = document.createElement('div');
    el.className = 'card-reveal-overlay';
    el.innerHTML = `
      <div class="card-reveal card-reveal--${this.card.type}">
        <div class="card-reveal__badge">
          <span class="card-reveal__badge-icon">${typeIcon}</span>
          <span class="card-reveal__badge-text">${typeLabel}</span>
          <span class="card-reveal__difficulty" style="background:${difficultyColor}"></span>
        </div>
        <p class="card-reveal__text">${this._escapeHtml(this.card.text)}</p>
        <div class="card-reveal__divider"></div>
        <div class="card-reveal__player">
          <div class="card-reveal__player-avatar">${this._escapeHtml(this.playerInitials)}</div>
          <span class="card-reveal__player-name">${this._escapeHtml(this.playerName)}</span>
        </div>
        <div class="card-reveal__actions">
          <button class="card-reveal__btn card-reveal__btn--done" data-action="complete">
            <span>✓</span>
            <span>Выполнено</span>
          </button>
          <button class="card-reveal__btn card-reveal__btn--skip" data-action="skip">
            <span>✗</span>
            <span>Пропустить</span>
          </button>
        </div>
      </div>
    `;
    return el;
  }

  _bindEvents() {
    const doneBtn = this.element.querySelector('[data-action="complete"]');
    const skipBtn = this.element.querySelector('[data-action="skip"]');

    doneBtn.addEventListener('click', (e) => {
      haptics.cardComplete();
      this._addRipple(e, doneBtn);
      this._setLoading(doneBtn);
      setTimeout(() => this.onComplete(), 300);
    });

    skipBtn.addEventListener('click', (e) => {
      haptics.cardSkip();
      this._addRipple(e, skipBtn);
      this._setLoading(skipBtn);
      setTimeout(() => this.onSkip(), 200);
    });
  }

  _setLoading(btn) {
    btn.classList.add('card-reveal__btn--loading');
    const sibling = btn.parentElement.querySelector('button:not(.card-reveal__btn--loading)');
    if (sibling) sibling.disabled = true;
    const spinner = document.createElement('span');
    spinner.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" style="animation:skeleton-pulse 1s infinite"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="20" stroke-dashoffset="10"/></svg>`;
    btn.appendChild(spinner);
  }

  _addRipple(e, btn) {
    const ripple = document.createElement('span');
    ripple.className = 'card-reveal__btn-ripple';
    const rect = btn.getBoundingClientRect();
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top = (e.clientY - rect.top) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  }

  dismiss(completed = true) {
    const cardEl = this.element.querySelector('.card-reveal');
    cardEl.style.animation = completed
      ? 'card-dismiss-down 200ms ease-in forwards'
      : 'card-slide-out-left 200ms ease-in forwards';

    setTimeout(() => {
      if (this.element && this.element.parentElement) {
        this.element.style.opacity = '0';
        this.element.style.transition = 'opacity 150ms ease-in';
        setTimeout(() => this.unmount(), 150);
      }
    }, completed ? 200 : 200);
  }

  unmount() {
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }

  _escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;');
  }
}

export default Card;
