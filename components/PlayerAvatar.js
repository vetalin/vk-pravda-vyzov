export class PlayerAvatar {
  constructor(options = {}) {
    this.name = options.name || '';
    this.photoUrl = options.photoUrl || null;
    this.size = options.size || 'base';
    this.initials = options.initials || this._getInitials(this.name);
    this.filled = options.filled || false;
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
  }

  _createElement() {
    const el = document.createElement('div');
    const sizeClass = `player-badge__avatar`;
    el.className = sizeClass;
    if (this.filled) el.classList.add('player-badge__avatar--filled');

    if (this.photoUrl) {
      const img = document.createElement('img');
      img.src = this.photoUrl;
      img.alt = this.name;
      img.onerror = () => {
        el.textContent = this.initials;
      };
      el.appendChild(img);
    } else {
      el.textContent = this.initials;
    }

    return el;
  }

  setName(name) {
    this.name = name;
    this.initials = this._getInitials(name);
    if (!this.photoUrl) {
      this.element.textContent = this.initials;
    }
  }

  setPhoto(url) {
    this.photoUrl = url;
    this.element.innerHTML = '';
    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = this.name;
      img.onerror = () => {
        this.element.textContent = this.initials;
      };
      this.element.appendChild(img);
    } else {
      this.element.textContent = this.initials;
    }
  }

  destroy() {
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
  }
}

export class PlayerBadge {
  constructor(options = {}) {
    this.playerName = options.playerName || '';
    this.isCurrent = options.isCurrent || false;
    this.photoUrl = options.photoUrl || null;
    this._initials = options.initials || this._getInitials(options.playerName);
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
  }

  _createElement() {
    const el = document.createElement('div');
    el.className = 'player-badge';
    el.innerHTML = `
      <div class="player-badge__avatar">
        ${this.photoUrl ? `<img src="${this._escapeAttr(this.photoUrl)}" alt="${this._escapeAttr(this.playerName)}">` : this._escapeHtml(this._initials)}
      </div>
      <div>
        <div class="player-badge__name">${this._escapeHtml(this.playerName)}</div>
        ${this.isCurrent ? '<div class="player-badge__current">Сейчас ходит</div>' : ''}
      </div>
    `;
    return el;
  }

  updateName(name) {
    this.playerName = name;
    this._initials = this._getInitials(name);
    const nameEl = this.element.querySelector('.player-badge__name');
    const avatarEl = this.element.querySelector('.player-badge__avatar');
    if (nameEl) nameEl.textContent = name;
    if (!this.photoUrl && avatarEl) avatarEl.textContent = this._initials;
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

  _escapeAttr(str) {
    if (!str) return '';
    return str.replace(/"/g, '&quot;');
  }
}

export default PlayerAvatar;
