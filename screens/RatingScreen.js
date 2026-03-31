import { Leaderboard } from '../components/Leaderboard.js';
import { storage } from '../utils/storage.js';

export class RatingScreen {
  constructor(options = {}) {
    this.onBack = options.onBack || (() => {});
    this.onContinue = options.onContinue || (() => {});
    this.leaderboard = null;
    this.leaderboardEl = null;
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._initLeaderboard();
    this._bindEvents();
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'rating-screen';
    el.innerHTML = `
      <div class="rating-header">
        <button class="rating-back" id="btnBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6L9 12L15 18" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Назад
        </button>
        <div class="rating-header__title">Рейтинг</div>
        <div style="width:60px"></div>
      </div>
      <div id="leaderboardContainer" class="rating-content"></div>
      <div class="rating-bottom">
        <button class="vkui-btn vkui-btn--primary vkui-btn--size-xl vkui-btn--stretched" id="btnContinue">
          <span>🔄</span>
          <span>Продолжить игру</span>
        </button>
      </div>

      <style>
        .rating-screen {
          display: flex;
          flex-direction: column;
          height: 100dvh;
          padding-top: calc(var(--safe-area-top) + 0px);
        }

        .rating-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-3) var(--screen-padding-h);
          background: var(--color-background);
          border-bottom: 1px solid var(--color-segmenteers_divider);
          min-height: 48px;
          padding-top: calc(var(--safe-area-top) + var(--space-3));
        }

        .rating-back {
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

        .rating-header__title {
          font-size: var(--text-size-xl);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text_primary);
          text-align: center;
          flex: 1;
        }

        .rating-content {
          flex: 1;
          overflow-y: auto;
          padding: var(--screen-padding-h);
          padding-bottom: 100px;
        }

        .rating-bottom {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          padding: var(--space-4) var(--screen-padding-h);
          padding-bottom: calc(var(--safe-area-bottom) + var(--space-4));
          background: var(--color-background);
          border-top: 1px solid var(--color-segmenteers_divider);
          z-index: var(--z-sticky);
        }

        .vkui-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
          border-radius: var(--radius-lg);
          font-family: var(--font-body);
          font-weight: var(--font-weight-bold);
          cursor: pointer;
          transition: background var(--duration-fast), transform 80ms ease-out;
          -webkit-tap-highlight-color: transparent;
        }

        .vkui-btn:active:not(:disabled) {
          transform: scale(0.97);
        }

        .vkui-btn--size-xl {
          padding: 16px 24px;
          font-size: var(--text-size-l);
          min-height: 52px;
        }

        .vkui-btn--stretched {
          width: 100%;
        }

        .vkui-btn--primary {
          background: var(--color-primary);
          color: white;
        }

        .vkui-btn--primary:hover:not(:disabled) {
          background: var(--color-primary_hover);
        }

        .vkui-btn--primary:active:not(:disabled) {
          background: var(--color-primary_active);
        }
      </style>
    `;
    return el;
  }

  _initLeaderboard() {
    const container = this.element.querySelector('#leaderboardContainer');
    let players = [];
    try {
      players = storage.loadRating();
    } catch (e) {
      players = [];
    }
    this.leaderboardEl = container;
    this.leaderboard = new Leaderboard({ players });
    this.leaderboard.mount(container);
  }

  refreshPlayers(players) {
    if (this.leaderboard) {
      this.leaderboard.updatePlayers(players);
    }
  }

  _bindEvents() {
    const backBtn = this.element.querySelector('#btnBack');
    const continueBtn = this.element.querySelector('#btnContinue');

    backBtn.addEventListener('click', () => this.onBack());
    continueBtn.addEventListener('click', () => this.onContinue());
  }

  unmount() {
    if (this.leaderboard) {
      this.leaderboard.destroy();
    }
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }
}

export default RatingScreen;
