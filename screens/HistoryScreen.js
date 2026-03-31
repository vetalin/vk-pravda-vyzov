import { storage } from '../utils/storage.js';
import { sharing } from '../utils/sharing.js';

export class HistoryScreen {
  constructor(options = {}) {
    this.onBack = options.onBack || (() => {});
    this.onStartGame = options.onStartGame || (() => {});
    this.history = [];
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
    this._loadHistory();
    this._bindEvents();
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'history-screen';
    el.innerHTML = `
      <div class="panel-header">
        <button class="panel-header__back" id="btnBack">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6L9 12L15 18" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Назад
        </button>
        <div class="panel-header__title">История</div>
        <div style="width:60px"></div>
      </div>
      <div class="history-content" id="historyListContainer">
        <div id="historyList"></div>
      </div>
      <div class="history-share">
        <button id="btnShareHistory" class="lobby-btn-primary" style="width:100%">
          <span>📤</span>
          <span>Поделиться историей</span>
        </button>
      </div>
      <style>
        .lobby-btn-primary {
          display:flex;align-items:center;justify-content:center;gap:10px;
          width:100%;padding:16px 24px;
          background:var(--color-primary);color:white;border:none;border-radius:var(--radius-lg);
          font-size:var(--text-size-l);font-weight:var(--font-weight-bold);font-family:var(--font-body);
          cursor:pointer;transition:background var(--duration-fast),transform 80ms ease-out;
          min-height:52px;
        }
        .lobby-btn-primary:hover{background:var(--color-primary_hover)}
        .lobby-btn-primary:active{transform:scale(0.97)}
        .lobby-btn-primary:disabled{opacity:0.5;cursor:not-allowed}
      </style>
    `;
    return el;
  }

  _loadHistory() {
    const container = this.element.querySelector('#historyList');
    try {
      this.history = storage.loadHistory();
    } catch (e) {
      this.history = [];
    }

    if (this.history.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🃏</div>
          <div class="empty-state__title">Пока никто ничего не делал</div>
          <div class="empty-state__text">Начните игру, чтобы увидеть историю</div>
          <button class="lobby-btn-primary" style="max-width:200px;margin-top:var(--space-4)" id="btnEmptyStart">
            Начать игру
          </button>
        </div>
      `;
      const emptyBtn = container.querySelector('#btnEmptyStart');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', () => this.onStartGame());
      }
      const shareBtn = this.element.querySelector('#btnShareHistory');
      if (shareBtn) shareBtn.style.display = 'none';
      return;
    }

    this._renderHistory(container);
  }

  _renderHistory(container) {
    let html = '<div class="history-list">';
    this.history.forEach((entry, idx) => {
      const isTruth = entry.type === 'truth';
      const typeLabel = isTruth ? 'Правда' : 'Вызов';
      const dotClass = isTruth ? 'history-card__dot--truth' : 'history-card__dot--dare';
      const resultClass = entry.result === 'completed'
        ? 'history-card__result--done'
        : 'history-card__result--skipped';
      const resultText = entry.result === 'completed' ? '✓ Выполнено' : '✗ Пропущено';
      const time = this._formatTime(entry.timestamp);

      html += `
        <div class="history-card" style="animation-delay:${idx * 30}ms">
          <div class="history-card__header">
            <div class="history-card__type">
              <div class="history-card__dot ${dotClass}"></div>
              <span class="history-card__type-label">${typeLabel}</span>
              <span class="history-card__player">· ${this._escapeHtml(entry.playerName)}</span>
            </div>
            <span class="history-card__time">${time}</span>
          </div>
          <div class="history-card__text">${this._escapeHtml(entry.text)}</div>
          <div class="history-card__footer">
            <span class="history-card__result ${resultClass}">${resultText}</span>
          </div>
        </div>
      `;
    });
    html += '</div>';
    container.innerHTML = html;
  }

  _formatTime(ts) {
    const d = new Date(ts);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();

    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    const timeStr = `${h}:${m}`;

    if (isToday) return 'сегодня ' + timeStr;

    const dd = d.getDate().toString().padStart(2, '0');
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    return `${dd}.${mm} ${timeStr}`;
  }

  _bindEvents() {
    const backBtn = this.element.querySelector('#btnBack');
    const shareBtn = this.element.querySelector('#btnShareHistory');

    backBtn.addEventListener('click', () => this.onBack());

    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const text = this._buildShareText();
        await sharing.shareToPost(text);
      });
    }
  }

  _buildShareText() {
    if (this.history.length === 0) return '';

    const completed = this.history.filter(e => e.result === 'completed').length;
    const skipped = this.history.filter(e => e.result === 'skipped').length;
    const truthCount = this.history.filter(e => e.type === 'truth').length;
    const dareCount = this.history.filter(e => e.type === 'dare').length;

    let text = `🎭 Правда или Вызов — наша игра!\n\n`;
    text += `📊 Итого: ${completed} выполнено, ${skipped} пропущено\n`;
    text += `🔵 Правда: ${truthCount} | 🔴 Вызов: ${dareCount}\n\n`;
    text += `#ПравдаИлиВызов`;

    return text;
  }

  refresh() {
    if (this.element) {
      const container = this.element.querySelector('#historyList');
      if (container) {
        this._loadHistory();
      }
    }
  }

  unmount() {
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

export default HistoryScreen;
