export class Leaderboard {
  constructor(options = {}) {
    this.players = options.players || [];
    this.onContinue = options.onContinue || (() => {});
  }

  _getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  _sortPlayers() {
    return [...this.players].sort((a, b) => {
      const aScore = a.completed || 0;
      const bScore = b.completed || 0;
      return bScore - aScore;
    });
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'rating-content';

    const sorted = this._sortPlayers();

    if (sorted.length === 0) {
      el.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🏆</div>
          <div class="empty-state__title">Сыграйте первый раунд!</div>
          <div class="empty-state__text">Рейтинг появится после первых выполненных заданий</div>
        </div>
      `;
      return el;
    }

    let html = '';

    const leader = sorted[0];
    html += `
      <div class="rating-leader" style="animation-delay: 0ms">
        <div class="rating-leader__avatar-wrap" style="position:relative">
          <div class="rating-leader__avatar">${this._escapeHtml(this._getInitials(leader.name))}</div>
          <span style="position:absolute;top:-8px;left:-4px;font-size:20px">👑</span>
        </div>
        <div class="rating-leader__info">
          <div class="rating-leader__name">${this._escapeHtml(leader.name)}</div>
          <div class="rating-leader__stats">${leader.completed || 0} выполнено · ${leader.skipped || 0} пропущено</div>
        </div>
        <div class="rating-leader__score">
          <div class="rating-leader__score-num">${leader.completed || 0}</div>
          <div class="rating-leader__score-label">очков</div>
        </div>
      </div>
    `;

    const medals = ['🥈', '🥉'];
    sorted.slice(1).forEach((player, idx) => {
      const rank = idx + 2;
      html += `
        <div class="rating-row" style="animation-delay: ${(idx + 1) * 50}ms">
          <div class="rating-row__rank">${medals[idx] || rank}</div>
          <div class="rating-row__avatar">${this._escapeHtml(this._getInitials(player.name))}</div>
          <div class="rating-row__info">
            <div class="rating-row__name">${this._escapeHtml(player.name)}</div>
            <div class="rating-row__stats">${player.completed || 0} выполнено · ${player.skipped || 0} пропущено</div>
          </div>
          <div class="rating-row__score">${player.completed || 0}</div>
        </div>
      `;
    });

    el.innerHTML = html;
    return el;
  }

  updatePlayers(players) {
    this.players = players;
    if (this.element && this.element.parentElement) {
      const parent = this.element.parentElement;
      this.destroy();
      this.mount(parent);
    }
  }

  destroy() {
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

export class LeaderboardPreview {
  constructor(players = []) {
    this.players = players;
  }

  mount(parent) {
    this.element = this._createElement();
    parent.appendChild(this.element);
  }

  _createElement() {
    const sorted = [...this.players].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 3);
    const medals = ['👑', '🥈', '🥉'];

    if (sorted.length === 0) {
      const el = document.createElement('div');
      el.className = 'empty-leaderboard';
      el.textContent = 'Пока нет рекордов. Будь первым!';
      return el;
    }

    const el = document.createElement('div');
    el.className = 'game-card game-card--shadow';

    let html = `<div class="leaderboard-preview">`;
    sorted.forEach((player, idx) => {
      html += `
        <div class="leaderboard-preview__row">
          <span class="leaderboard-preview__rank">${medals[idx] || (idx + 1)}</span>
          <span class="leaderboard-preview__name">${this._escapeHtml(player.name)}</span>
          <span class="leaderboard-preview__score">${player.score || 0} очков</span>
        </div>
      `;
    });
    html += `</div>`;
    el.innerHTML = html;
    return el;
  }

  update(players) {
    this.players = players;
    if (this.element && this.element.parentElement) {
      const parent = this.element.parentElement;
      this.destroy();
      this.mount(parent);
    }
  }

  destroy() {
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
  }

  _escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

export default Leaderboard;
