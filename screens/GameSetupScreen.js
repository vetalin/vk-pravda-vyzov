import { storage } from '../utils/storage.js';

const MAX_PLAYERS = 10;
const MIN_PLAYERS = 2;

export class GameSetupScreen {
  constructor(options = {}) {
    this.onStart = options.onStart || (() => {});
    this.onBack = options.onBack || (() => {});
    this.players = [];
    this.gameNumber = options.gameNumber || 1;
    this.isJoining = options.isJoining || false;
    this.gameCode = options.gameCode || null;
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._bindEvents();
    this._addInitialPlayers();
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'setup-screen';
    el.innerHTML = `
      <div class="setup-header">
        <button class="setup-back" id="btnBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6L9 12L15 18" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>Назад</span>
        </button>
        <div class="setup-header__title">
          ${this.isJoining ? 'Присоединение' : 'Игра ' + this.gameNumber}
        </div>
        <div style="width:60px"></div>
      </div>

      <div class="setup-content">
        ${this.isJoining ? `
        <div class="setup-join-info">
          <div class="setup-join-code">Код: <strong>${this.gameCode || ''}</strong></div>
        </div>
        ` : ''}

        <div class="setup-label">Участники (${MIN_PLAYERS}–${MAX_PLAYERS})</div>
        <div class="setup-players" id="playersList"></div>

        <div class="add-player-row" id="btnAddPlayer">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>Добавить игрока</span>
        </div>
      </div>

      <div class="setup-bottom">
        <div class="setup-hint" id="setupHint">Добавьте минимум ${MIN_PLAYERS} игроков</div>
        <button class="vkui-btn vkui-btn--primary vkui-btn--size-xl vkui-btn--stretched" id="btnStart" disabled>
          <span>🚀</span>
          <span>Начать игру</span>
        </button>
      </div>

      <style>
        .setup-screen {
          display: flex;
          flex-direction: column;
          height: 100dvh;
          padding-top: calc(var(--safe-area-top) + 0px);
        }

        .setup-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-3) var(--screen-padding-h);
          background: var(--color-background);
          border-bottom: 1px solid var(--color-segmenteers_divider);
          min-height: 48px;
          padding-top: calc(var(--safe-area-top) + var(--space-3));
        }

        .setup-back {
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

        .setup-header__title {
          font-size: var(--text-size-xl);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text_primary);
          text-align: center;
          flex: 1;
        }

        .setup-content {
          flex: 1;
          overflow-y: auto;
          padding: var(--screen-padding-h);
          padding-bottom: 140px;
        }

        .setup-join-info {
          background: var(--color-info_bg);
          border: 1px solid var(--color-primary);
          border-radius: var(--radius-md);
          padding: var(--space-3);
          margin-bottom: var(--space-4);
          text-align: center;
        }

        .setup-join-code {
          font-size: var(--text-size-m);
          color: var(--color-text_primary);
        }

        .setup-join-code strong {
          font-weight: var(--font-weight-bold);
          letter-spacing: 2px;
          color: var(--color-primary);
        }

        .setup-label {
          font-size: var(--text-size-m);
          font-weight: var(--font-weight-medium);
          color: var(--color-text_secondary);
          margin-bottom: var(--space-4);
        }

        .setup-players {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .player-row {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2) 0;
          animation: fade-in-up 200ms var(--easing-out) both;
        }

        .player-row__avatar {
          width: var(--avatar-size-lg);
          height: var(--avatar-size-lg);
          border-radius: 50%;
          background: var(--color-background_sec);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-size-xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-primary);
          flex-shrink: 0;
          overflow: hidden;
          border: 2px solid var(--color-border);
        }

        .player-row__avatar--filled {
          background: var(--color-primary_light);
          border-color: var(--color-primary);
        }

        .player-row__input {
          flex: 1;
          height: var(--input-height);
          border: 2px solid var(--color-border);
          border-radius: var(--radius-sm);
          padding: 0 var(--space-3);
          font-size: var(--text-size-base);
          font-family: var(--font-body);
          background: var(--color-background);
          color: var(--color-text_primary);
          transition: border-color var(--duration-fast);
        }

        .player-row__input:focus {
          outline: none;
          border-color: var(--color-primary);
        }

        .player-row__input::placeholder {
          color: var(--color-text_tertiary);
        }

        .player-row__delete {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-text_tertiary);
          transition: color var(--duration-fast), background var(--duration-fast);
          flex-shrink: 0;
        }

        .player-row__delete:hover {
          color: var(--color-error);
          background: var(--color-error_bg);
        }

        .add-player-row {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4);
          border: 2px dashed var(--color-border);
          border-radius: var(--radius-md);
          cursor: pointer;
          color: var(--color-text_secondary);
          font-size: var(--text-size-base);
          transition: border-color var(--duration-fast), color var(--duration-fast);
          margin-top: var(--space-2);
        }

        .add-player-row:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }

        .setup-bottom {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          padding: var(--space-4) var(--screen-padding-h);
          padding-bottom: calc(var(--safe-area-bottom) + var(--space-4));
          background: var(--color-background);
          border-top: 1px solid var(--color-segmenteers_divider);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          z-index: var(--z-sticky);
        }

        .setup-hint {
          font-size: var(--text-size-xs);
          color: var(--color-text_tertiary);
          text-align: center;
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
          transition: background var(--duration-fast), transform 80ms ease-out, opacity var(--duration-fast);
          -webkit-tap-highlight-color: transparent;
          text-decoration: none;
        }

        .vkui-btn:active:not(:disabled) {
          transform: scale(0.97);
        }

        .vkui-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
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

  _addInitialPlayers() {
    this._addPlayer();
    this._addPlayer();
    setTimeout(() => {
      const firstInput = this.element.querySelector('.player-row__input');
      if (firstInput) firstInput.focus();
    }, 50);
  }

  _addPlayer() {
    if (this.players.length >= MAX_PLAYERS) {
      this._showHint('Максимум ' + MAX_PLAYERS + ' игроков');
      return;
    }
    const id = Date.now() + '_' + Math.floor(Math.random() * 1000000);
    const player = { id, name: '' };
    this.players.push(player);
    const row = this._createPlayerRow(player);
    const list = this.element.querySelector('#playersList');
    list.appendChild(row.element);

    const input = row.element.querySelector('.player-row__input');
    if (input) {
      input.focus();
      input.addEventListener('input', () => {
        player.name = input.value;
        const firstChar = input.value.trim() ? input.value.trim()[0].toUpperCase() : '?';
        row.avatar.textContent = firstChar;
        if (input.value.trim()) {
          row.avatar.classList.add('player-row__avatar--filled');
        } else {
          row.avatar.classList.remove('player-row__avatar--filled');
        }
        this._updateValidation();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (this.players.length < MAX_PLAYERS) {
            this._addPlayer();
          }
        }
      });
    }

    row.deleteBtn.addEventListener('click', () => {
      this._removePlayer(player.id);
    });

    this._updateValidation();
  }

  _createPlayerRow(player) {
    const idx = this.players.indexOf(player) + 1;
    const row = document.createElement('div');
    row.className = 'player-row';
    row.innerHTML = `
      <div class="player-row__avatar" id="avatar_${player.id}">?</div>
      <input type="text" class="player-row__input"
        placeholder="Игрок ${idx}"
        value="${player.name || ''}"
        maxlength="30"
        autocomplete="off"
        id="input_${player.id}">
      <button class="player-row__delete" id="delete_${player.id}" title="Удалить">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L14 14M14 6L6 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    `;
    return {
      element: row,
      avatar: row.querySelector(`#avatar_${player.id}`),
      deleteBtn: row.querySelector(`#delete_${player.id}`),
      input: row.querySelector(`#input_${player.id}`),
    };
  }

  _removePlayer(playerId) {
    const idx = this.players.findIndex(p => p.id === playerId);
    if (idx === -1) return;

    const row = this.element.querySelectorAll('.player-row')[idx];
    if (row) {
      row.style.opacity = '0';
      row.style.transform = 'translateX(-20px)';
      row.style.transition = 'opacity 200ms ease-in, transform 200ms ease-in';
      setTimeout(() => {
        row.remove();
        this._updatePlayerPlaceholders();
      }, 200);
    }

    this.players.splice(idx, 1);
    this._updateValidation();
  }

  _updatePlayerPlaceholders() {
    const rows = this.element.querySelectorAll('.player-row');
    rows.forEach((row, idx) => {
      const input = row.querySelector('.player-row__input');
      if (input && !input.value) {
        input.placeholder = `Игрок ${idx + 1}`;
      }
    });
  }

  _updateValidation() {
    const filledCount = this.players.filter(p => p.name.trim()).length;
    const btnStart = this.element.querySelector('#btnStart');
    const hint = this.element.querySelector('#setupHint');
    const addBtn = this.element.querySelector('#btnAddPlayer');

    btnStart.disabled = filledCount < MIN_PLAYERS;

    if (filledCount < MIN_PLAYERS) {
      const remaining = MIN_PLAYERS - filledCount;
      hint.textContent = `Добавьте ещё ${remaining} игрок${remaining === 1 ? 'а' : 'ов'}`;
    } else {
      hint.textContent = `Готово! ${filledCount} игрок${filledCount === 1 ? '' : filledCount < 5 ? 'а' : 'ов'}`;
    }

    if (this.players.length >= MAX_PLAYERS) {
      addBtn.style.display = 'none';
    } else {
      addBtn.style.display = 'flex';
    }
  }

  _showHint(text) {
    const hint = this.element.querySelector('#setupHint');
    const original = hint.textContent;
    hint.textContent = text;
    hint.style.color = 'var(--color-warning)';
    setTimeout(() => {
      hint.textContent = original;
      hint.style.color = '';
    }, 2000);
  }

  _bindEvents() {
    const backBtn = this.element.querySelector('#btnBack');
    const addBtn = this.element.querySelector('#btnAddPlayer');
    const startBtn = this.element.querySelector('#btnStart');

    backBtn.addEventListener('click', () => {
      this.onBack();
    });

    addBtn.addEventListener('click', () => {
      this._addPlayer();
    });

    startBtn.addEventListener('click', () => {
      const validPlayers = this.players.filter(p => p.name.trim());
      if (validPlayers.length >= MIN_PLAYERS) {
        storage.savePlayers(validPlayers.map(p => ({ name: p.name.trim() })));
        this.onStart(validPlayers.map(p => p.name.trim()));
      }
    });
  }

  unmount() {
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }
}

export default GameSetupScreen;
