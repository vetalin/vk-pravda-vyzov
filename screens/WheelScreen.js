import { Wheel } from '../components/Wheel.js';
import { PlayerBadge } from '../components/PlayerAvatar.js';
import { haptics } from '../utils/haptics.js';

export class WheelScreen {
  constructor(options = {}) {
    this.players = options.players || [];
    this.currentPlayerIndex = options.currentPlayerIndex || 0;
    this.currentRound = options.currentRound || 1;
    this.onCardReveal = options.onCardReveal || (() => {});
    this.onExit = options.onExit || (() => {});
    this.onHistory = options.onHistory || (() => {});
    this.onRating = options.onRating || (() => {});
    this.wheel = null;
    this.playerBadge = null;
    this.gameNumber = options.gameNumber || 1;
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._initWheel();
    this._bindEvents();
    this._updateCurrentPlayer();
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'wheel-screen';
    el.innerHTML = `
      <div class="wheel-header">
        <button class="wheel-header__back" id="btnExit">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6L9 12L15 18" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Выход
        </button>
        <div class="wheel-header__title">Игра ${this.gameNumber}</div>
        <div style="display:flex;gap:8px">
          <button class="wheel-header__action" id="btnHistory" title="История">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="17" rx="2" stroke="currentColor" stroke-width="2"/><path d="M3 9H21" stroke="currentColor" stroke-width="2"/><path d="M8 2V5M16 2V5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
          <button class="wheel-header__action" id="btnRating" title="Рейтинг">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L15 9H22L16 14L18 21L12 17L6 21L8 14L2 9H9L12 2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>

      <div class="wheel-player-badge" id="playerBadgeArea"></div>

      <div class="wheel-container" id="wheelContainer"></div>

      <div class="wheel-controls">
        <button id="btnSpin" class="vkui-btn vkui-btn--primary vkui-btn--spin" disabled>
          <span id="spinIcon">🔄</span>
          <span id="spinText">Крутить!</span>
        </button>
        <div class="round-indicator" id="roundIndicator"></div>
      </div>

      <style>
        .wheel-screen {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-4);
          padding-top: calc(var(--safe-area-top) + var(--space-4));
          min-height: 100dvh;
        }

        .wheel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding-bottom: var(--space-3);
          border-bottom: 1px solid var(--color-segmenteers_divider);
          margin-bottom: var(--space-4);
        }

        .wheel-header__back {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          color: var(--color-primary);
          font-size: var(--text-size-base);
          font-weight: var(--font-weight-medium);
          background: none;
          border: none;
          cursor: pointer;
          padding: var(--space-2);
          border-radius: var(--radius-sm);
          min-height: var(--touch-target-min);
          font-family: var(--font-body);
        }

        .wheel-header__title {
          font-size: var(--text-size-xl);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text_primary);
          text-align: center;
        }

        .wheel-header__action {
          background: none;
          border: none;
          cursor: pointer;
          padding: var(--space-2);
          color: var(--color-text_secondary);
          min-height: var(--touch-target-min);
          min-width: var(--touch-target-min);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
        }

        .wheel-header__action:hover {
          background: var(--color-background_sec);
          color: var(--color-text_primary);
        }

        .wheel-player-badge {
          margin-bottom: var(--space-4);
        }

        .wheel-container {
          position: relative;
          width: var(--wheel-size);
          height: var(--wheel-size);
          flex-shrink: 0;
        }

        .wheel-controls {
          margin-top: var(--spacing-xl);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-2);
        }

        .round-indicator {
          font-size: var(--text-size-xs);
          color: var(--color-text_tertiary);
          text-align: center;
          margin-top: var(--space-4);
        }

        .vkui-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
          border-radius: 9999px;
          font-family: var(--font-body);
          font-weight: var(--font-weight-bold);
          cursor: pointer;
          transition: background var(--duration-fast), transform 80ms ease-out, opacity var(--duration-fast);
          -webkit-tap-highlight-color: transparent;
        }

        .vkui-btn:active:not(:disabled) {
          transform: scale(0.95);
        }

        .vkui-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .vkui-btn--primary {
          background: var(--color-primary);
          color: white;
          box-shadow: var(--shadow-md);
        }

        .vkui-btn--primary:hover:not(:disabled) {
          background: var(--color-primary_hover);
        }

        .vkui-btn--primary:active:not(:disabled) {
          background: var(--color-primary_active);
        }

        .vkui-btn--spin {
          width: 200px;
          padding: 16px 32px;
          font-size: var(--text-size-l);
          min-height: 52px;
        }

        .vkui-btn--spin.spinning {
          opacity: 0.7;
        }
      </style>
    `;
    return el;
  }

  _initWheel() {
    const container = this.element.querySelector('#wheelContainer');
    this.wheel = new Wheel(container, {
      onResult: (result) => {
        this._onWheelResult(result);
      },
    });

    // Enable spin button after wheel is ready
    const spinBtn = this.element.querySelector('#btnSpin');
    if (spinBtn) spinBtn.disabled = false;
  }

  _bindEvents() {
    const spinBtn = this.element.querySelector('#btnSpin');
    const exitBtn = this.element.querySelector('#btnExit');
    const historyBtn = this.element.querySelector('#btnHistory');
    const ratingBtn = this.element.querySelector('#btnRating');

    spinBtn.addEventListener('click', () => {
      if (this.wheel && !this.wheel.isSpinning) {
        haptics.buttonPress();
        this._startSpin();
      }
    });

    exitBtn.addEventListener('click', () => this.onExit());
    historyBtn.addEventListener('click', () => this.onHistory());
    ratingBtn.addEventListener('click', () => this.onRating());
  }

  _startSpin() {
    const spinBtn = this.element.querySelector('#btnSpin');
    spinBtn.disabled = true;
    spinBtn.classList.add('spinning');
    const spinIcon = this.element.querySelector('#spinIcon');
    const spinText = this.element.querySelector('#spinText');
    if (spinIcon) spinIcon.textContent = '';
    if (spinText) spinText.textContent = 'Крутится...';

    if (this.wheel) {
      this.wheel.spin();
    }
  }

  _onWheelResult(result) {
    const spinBtn = this.element.querySelector('#btnSpin');
    if (spinBtn) {
      spinBtn.disabled = false;
      spinBtn.classList.remove('spinning');
      const spinIcon = this.element.querySelector('#spinIcon');
      const spinText = this.element.querySelector('#spinText');
      if (spinIcon) spinIcon.textContent = '🔄';
      if (spinText) spinText.textContent = 'Крутить!';
    }

    const currentPlayer = this.players[this.currentPlayerIndex];

    setTimeout(() => {
      this.onCardReveal({
        result,
        playerName: currentPlayer,
        playerIndex: this.currentPlayerIndex,
        onDone: () => this._advanceToNextPlayer(true),
        onSkip: () => this._advanceToNextPlayer(false),
      });
    }, 600);
  }

  _advanceToNextPlayer(completed) {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;

    if (this.currentPlayerIndex === 0) {
      this.currentRound++;
    }

    haptics.turnChange();
    this._updateCurrentPlayer();
  }

  _updateCurrentPlayer() {
    const badgeArea = this.element.querySelector('#playerBadgeArea');
    badgeArea.innerHTML = '';

    const currentPlayer = this.players[this.currentPlayerIndex];
    const initials = currentPlayer ? currentPlayer[0].toUpperCase() : '?';

    const badge = document.createElement('div');
    badge.className = 'player-badge';
    badge.style.animation = 'fade-in-up 300ms ease-out both';
    badge.innerHTML = `
      <div class="player-badge__avatar">${initials}</div>
      <div>
        <div class="player-badge__name">${this._escapeHtml(currentPlayer)}</div>
        <div class="player-badge__current">Сейчас ходит</div>
      </div>
    `;
    badgeArea.appendChild(badge);

    const indicator = this.element.querySelector('#roundIndicator');
    const turnInRound = this.currentPlayerIndex + 1;
    indicator.textContent = `Раунд ${this.currentRound} · Ход ${turnInRound} из ${this.players.length}`;
  }

  getCurrentPlayerIndex() {
    return this.currentPlayerIndex;
  }

  getCurrentRound() {
    return this.currentRound;
  }

  getCurrentPlayer() {
    return {
      name: this.players[this.currentPlayerIndex],
      index: this.currentPlayerIndex,
      round: this.currentRound,
    };
  }

  isSpinning() {
    return this.wheel ? this.wheel.isSpinning : false;
  }

  unmount() {
    if (this.wheel) {
      this.wheel.destroy();
    }
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }

  _escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

export default WheelScreen;
