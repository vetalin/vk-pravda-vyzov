import { LeaderboardPreview } from '../components/Leaderboard.js';
import { storage } from '../utils/storage.js';
import { sharing } from '../utils/sharing.js';

export class LobbyScreen {
  constructor(options = {}) {
    this.onCreateGame = options.onCreateGame || (() => {});
    this.onJoinGame = options.onJoinGame || (() => {});
    this.onInviteFriends = options.onInviteFriends || (() => {});
    this.onContinueGame = options.onContinueGame || (() => {});
    this.isRestored = options.isRestored || false;
    this.leaderboardPreview = null;
    this._joinModalEl = null;
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._loadLeaderboardPreview();
    this._bindEvents();
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'lobby-screen';

    const inviteBtn = sharing.isAvailable()
      ? `<button class="lobby-invite-btn" id="btnInvite" title="Пригласить друзей">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 7C15 5.89543 14.1046 5 13 5C11.8954 5 11 5.89543 11 7C11 8.10457 11.8954 9 13 9C14.1046 9 15 8.10457 15 7Z" stroke="var(--color-primary)" stroke-width="1.5"/>
            <path d="M4 16C4 13.7909 6.46243 12 9.5 12C10.5739 12 11.5698 12.2914 12.4402 12.7893C13.3107 13.2872 14.0137 13.9741 14.4605 14.8036C14.9072 15.6331 15.0651 16.5528 14.9085 17.4471C14.7519 18.3415 14.2894 19.1637 13.5869 19.7929C12.8844 20.4221 11.9811 20.8218 11.0105 20.9327C10.0398 21.0436 9.05297 20.8596 8.18266 20.4065C7.31236 19.9534 6.59962 19.2528 6.13885 18.3986C5.67808 17.5445 5.49165 16.5758 5.60318 15.6127C5.71471 14.6496 6.11917 13.7375 6.76439 13.0016C7.0563 12.6582 7.5 12.5 8 12.5H9.5C9.77614 12.5 10 12.2761 10 12C10 11.7239 9.77614 11.5 9.5 11.5H6C4.34315 11.5 3 12.8431 3 14.5V16.5C3 16.7761 3.22386 17 3.5 17C3.77614 17 4 16.7761 4 16.5V15.5C4 14.9477 4.44772 14.5 5 14.5H6" stroke="var(--color-primary)" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          Пригласить
        </button>`
      : '';

    el.innerHTML = `
      <div class="lobby-container">
        <div class="lobby-hero">
          <div class="lobby-logo">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="28" fill="var(--color-primary)" opacity="0.15"/>
              <circle cx="32" cy="32" r="20" fill="var(--color-primary)" opacity="0.3"/>
              <circle cx="32" cy="32" r="12" fill="var(--color-primary)"/>
              <text x="32" y="38" text-anchor="middle" font-size="14" fill="white">🎭</text>
            </svg>
          </div>
          <h1 class="lobby-title">Правда или Вызов</h1>
          <p class="lobby-subtitle">Классическая игра для компании</p>
        </div>

        <div class="lobby-actions">
          <button class="vkui-btn vkui-btn--primary vkui-btn--size-xl vkui-btn--stretched" id="btnCreate">
            <span style="font-size:18px;margin-right:8px">🎉</span>
            Создать игру
          </button>

          <button class="vkui-btn vkui-btn--secondary vkui-btn--size-xl vkui-btn--stretched" id="btnJoin">
            <span style="font-size:18px;margin-right:8px">🔗</span>
            Присоединиться
          </button>

          ${this.isRestored ? `
          <button class="vkui-btn vkui-btn--tertiary vkui-btn--size-xl vkui-btn--stretched" id="btnContinue" style="margin-top:8px">
            <span style="font-size:18px;margin-right:8px">▶️</span>
            Продолжить игру
          </button>
          ` : ''}
        </div>

        <div class="lobby-social-card" id="leaderboardPreview">
          <div class="skeleton skeleton-row" style="height:80px"></div>
        </div>

        <div class="lobby-footer">
          ${inviteBtn}
          <span class="lobby-footer__text">v1.0 · 2–10 игроков</span>
        </div>
      </div>

      <style>
        .lobby-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100dvh;
          padding: var(--screen-padding-h);
          padding-top: calc(var(--safe-area-top) + var(--screen-padding-v));
          padding-bottom: calc(var(--safe-area-bottom) + var(--screen-padding-v));
        }

        .lobby-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: var(--spacing-3xl);
        }

        .lobby-logo {
          width: 64px;
          height: 64px;
          margin-bottom: var(--space-3);
          animation: fade-in-up 350ms var(--easing-out) 0ms both;
        }

        .lobby-title {
          font-size: var(--text-size-6xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-text_primary);
          line-height: var(--line-height-snug);
          animation: fade-in-up 350ms var(--easing-out) 80ms both;
        }

        .lobby-subtitle {
          font-size: var(--text-size-base);
          font-weight: var(--font-weight-regular);
          color: var(--color-text_secondary);
          margin-top: var(--space-2);
          animation: fade-in-up 350ms var(--easing-out) 160ms both;
        }

        .lobby-actions {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          width: 100%;
          max-width: 360px;
          animation: fade-in-up 350ms var(--easing-out) 240ms both;
        }

        .lobby-social-card {
          margin-top: var(--spacing-xl);
          width: 100%;
          max-width: 360px;
          animation: fade-in-up 350ms var(--easing-out) 320ms both;
        }

        .lobby-footer {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
          padding-top: var(--space-4);
        }

        .lobby-footer__text {
          font-size: var(--text-size-xs);
          color: var(--color-text_tertiary);
          text-align: center;
        }

        .lobby-invite-btn {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: var(--color-background_sec);
          color: var(--color-primary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          font-size: var(--text-size-base);
          font-weight: var(--font-weight-medium);
          font-family: var(--font-body);
          cursor: pointer;
          transition: background var(--duration-fast), transform var(--duration-fast);
          min-height: 44px;
        }

        .lobby-invite-btn:hover {
          background: var(--color-info_bg);
        }

        .lobby-invite-btn:active {
          transform: scale(0.97);
        }

        /* VKUI Button base styles */
        .vkui-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border: none;
          border-radius: var(--radius-lg);
          font-family: var(--font-body);
          font-weight: var(--font-weight-bold);
          cursor: pointer;
          transition: background var(--duration-fast), transform 80ms ease-out, opacity var(--duration-fast);
          -webkit-tap-highlight-color: transparent;
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }

        .vkui-btn:active:not(:disabled) {
          transform: scale(0.97);
        }

        .vkui-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .vkui-btn--size-xl {
          padding: 16px 24px;
          font-size: var(--text-size-l);
          min-height: 56px;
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

        .vkui-btn--secondary {
          background: transparent;
          color: var(--color-primary);
          border: 2px solid var(--color-primary);
        }

        .vkui-btn--secondary:hover:not(:disabled) {
          background: var(--color-info_bg);
        }

        .vkui-btn--tertiary {
          background: var(--color-background_sec);
          color: var(--color-text_primary);
          border: 1px solid var(--color-border);
        }

        .vkui-btn--tertiary:hover:not(:disabled) {
          background: var(--color-background_tertiary);
        }

        /* Join modal */
        .join-modal-overlay {
          position: fixed;
          inset: 0;
          background: var(--color-scrim);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: var(--z-modal);
          padding: var(--space-4);
          animation: fade-in-up 200ms ease-out both;
        }

        .join-modal {
          background: var(--color-background);
          border-radius: var(--radius-2xl);
          padding: var(--card-padding-lg);
          width: min(380px, calc(100vw - 32px));
          box-shadow: var(--shadow-modal);
          animation: modal-enter var(--duration-slow) var(--easing-enter) both;
        }

        .join-modal__header {
          text-align: center;
          margin-bottom: var(--space-5);
        }

        .join-modal__icon {
          font-size: 40px;
          margin-bottom: var(--space-3);
        }

        .join-modal__title {
          font-size: var(--text-size-2xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-text_primary);
          margin-bottom: var(--space-2);
        }

        .join-modal__subtitle {
          font-size: var(--text-size-m);
          color: var(--color-text_secondary);
        }

        .join-modal__input-wrap {
          margin-bottom: var(--space-4);
        }

        .join-modal__input {
          width: 100%;
          height: var(--input-height);
          border: 2px solid var(--color-border);
          border-radius: var(--radius-sm);
          padding: 0 var(--space-3);
          font-size: var(--text-size-xl);
          font-family: var(--font-body);
          background: var(--color-background);
          color: var(--color-text_primary);
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 4px;
          transition: border-color var(--duration-fast);
          box-sizing: border-box;
        }

        .join-modal__input:focus {
          outline: none;
          border-color: var(--color-primary);
        }

        .join-modal__input::placeholder {
          color: var(--color-text_tertiary);
          letter-spacing: 0;
          text-transform: none;
          font-size: var(--text-size-base);
        }

        .join-modal__error {
          color: var(--color-error);
          font-size: var(--text-size-xs);
          margin-top: var(--space-2);
          min-height: 18px;
          text-align: center;
        }

        .join-modal__actions {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .join-modal__spinner {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 56px;
        }

        .join-modal__spinner-dot {
          width: 20px;
          height: 20px;
          border: 2px solid var(--color-border);
          border-top-color: var(--color-primary);
          border-radius: 50%;
          animation: skeleton-pulse 0.8s linear infinite;
        }

        .join-modal__btn-cancel {
          padding: 14px 24px;
          background: var(--color-background_sec);
          color: var(--color-text_secondary);
          border: none;
          border-radius: var(--radius-lg);
          font-size: var(--text-size-base);
          font-weight: var(--font-weight-medium);
          font-family: var(--font-body);
          cursor: pointer;
          min-height: var(--touch-target-rec);
        }

        .join-modal__btn-cancel:hover {
          background: var(--color-background_tertiary);
        }
      </style>
    `;
    return el;
  }

  _loadLeaderboardPreview() {
    const container = this.element.querySelector('#leaderboardPreview');
    container.innerHTML = '';
    try {
      const rating = storage.loadRating();
      const preview = rating.slice(0, 3).map(p => ({ name: p.name, score: p.completed || 0 }));
      this.leaderboardPreview = new LeaderboardPreview(preview);
      this.leaderboardPreview.mount(container);
    } catch (e) {
      container.innerHTML = '<div style="font-size:var(--text-size-m);color:var(--color-text_secondary);text-align:center;padding:var(--space-2)">Пока нет рекордов</div>';
    }
  }

  _bindEvents() {
    const createBtn = this.element.querySelector('#btnCreate');
    const joinBtn = this.element.querySelector('#btnJoin');
    const continueBtn = this.element.querySelector('#btnContinue');
    const inviteBtn = this.element.querySelector('#btnInvite');

    createBtn?.addEventListener('click', () => {
      this.onCreateGame();
    });

    joinBtn?.addEventListener('click', () => {
      this._showJoinModal();
    });

    continueBtn?.addEventListener('click', () => {
      this.onContinueGame();
    });

    inviteBtn?.addEventListener('click', () => {
      this.onInviteFriends();
    });
  }

  _showJoinModal() {
    if (this._joinModalEl) return;

    const overlay = document.createElement('div');
    overlay.className = 'join-modal-overlay';
    this._joinModalEl = overlay;

    overlay.innerHTML = `
      <div class="join-modal">
        <div class="join-modal__header">
          <div class="join-modal__icon">🔗</div>
          <div class="join-modal__title">Присоединиться к игре</div>
          <div class="join-modal__subtitle">Введите код, который показал создатель игры</div>
        </div>

        <div class="join-modal__input-wrap">
          <input
            id="joinCodeInput"
            type="text"
            class="join-modal__input"
            placeholder="Код игры"
            maxlength="8"
            autocomplete="off"
            inputmode="text"
            autocapitalize="characters"
          >
          <div class="join-modal__error" id="joinError"></div>
        </div>

        <div class="join-modal__actions" id="joinActions">
          <button class="vkui-btn vkui-btn--primary vkui-btn--size-xl vkui-btn--stretched" id="btnJoinConfirm">
            Присоединиться
          </button>
          <button class="join-modal__btn-cancel" id="btnJoinCancel">
            Отмена
          </button>
        </div>

        <div class="join-modal__spinner" id="joinSpinner" style="display:none">
          <div class="join-modal__spinner-dot"></div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const input = overlay.querySelector('#joinCodeInput');
    const errorEl = overlay.querySelector('#joinError');
    const actionsEl = overlay.querySelector('#joinActions');
    const spinnerEl = overlay.querySelector('#joinSpinner');
    const confirmBtn = overlay.querySelector('#btnJoinConfirm');
    const cancelBtn = overlay.querySelector('#btnJoinCancel');

    input.focus();

    const close = () => {
      if (overlay.parentElement) overlay.parentElement.removeChild(overlay);
      this._joinModalEl = null;
    };

    confirmBtn.addEventListener('click', async () => {
      const code = input.value.trim().toUpperCase();

      if (!code) {
        errorEl.textContent = 'Введите код игры';
        input.focus();
        return;
      }

      if (code.length < 4) {
        errorEl.textContent = 'Код должен быть минимум 4 символа';
        return;
      }

      // Show loading
      actionsEl.style.display = 'none';
      spinnerEl.style.display = 'flex';
      errorEl.textContent = '';

      // Close modal and trigger join
      close();

      // Call parent handler with code
      this.onJoinGame(code);
    });

    cancelBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') confirmBtn.click();
      if (e.key === 'Escape') close();
    });
    input.addEventListener('input', () => {
      errorEl.textContent = '';
    });
  }

  unmount() {
    if (this.leaderboardPreview) {
      this.leaderboardPreview.destroy();
    }
    if (this._joinModalEl) {
      const overlay = this._joinModalEl;
      if (overlay.parentElement) overlay.parentElement.removeChild(overlay);
      this._joinModalEl = null;
    }
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }
}

export default LobbyScreen;
