const STORAGE_KEYS = {
  SESSION: 'tod_session',
  HISTORY: 'tod_history',
  PLAYERS: 'tod_players',
  RATING: 'tod_rating',
  SETTINGS: 'tod_settings',
};

const HISTORY_EXPIRY_DAYS = 7;

function safeGetItem(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn('[Storage] getItem failed:', e.message);
    return null;
  }
}

function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      console.warn('[Storage] Quota exceeded');
      showStorageQuotaWarning();
    } else {
      console.warn('[Storage] setItem failed:', e.message);
    }
    return false;
  }
}

function showStorageQuotaWarning() {
  const existing = document.querySelector('.snackbar-storage');
  if (existing) return;
  const snack = document.createElement('div');
  snack.className = 'snackbar snackbar-storage';
  snack.textContent = 'Не удалось сохранить данные. Очистите место в браузере.';
  document.body.appendChild(snack);
  setTimeout(() => snack.remove(), 4000);
}

export const storage = {
  saveSession(session) {
    return safeSetItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  },

  loadSession() {
    const raw = safeGetItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  },

  clearSession() {
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (e) { /* ignore */ }
  },

  savePlayers(players) {
    return safeSetItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
  },

  loadPlayers() {
    const raw = safeGetItem(STORAGE_KEYS.PLAYERS);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },

  saveHistory(history) {
    const wrapped = {
      items: history,
      savedAt: Date.now(),
    };
    return safeSetItem(STORAGE_KEYS.HISTORY, JSON.stringify(wrapped));
  },

  loadHistory() {
    const raw = safeGetItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    try {
      const wrapped = JSON.parse(raw);
      const ageDays = (Date.now() - wrapped.savedAt) / (1000 * 60 * 60 * 24);
      if (ageDays > HISTORY_EXPIRY_DAYS) {
        localStorage.removeItem(STORAGE_KEYS.HISTORY);
        return [];
      }
      return wrapped.items || [];
    } catch (e) {
      return [];
    }
  },

  appendHistoryEntry(entry) {
    const history = this.loadHistory();
    history.unshift(entry);
    if (history.length > 200) history.length = 200;
    this.saveHistory(history);
  },

  saveRating(rating) {
    return safeSetItem(STORAGE_KEYS.RATING, JSON.stringify(rating));
  },

  loadRating() {
    const raw = safeGetItem(STORAGE_KEYS.RATING);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },

  saveSettings(settings) {
    return safeSetItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  loadSettings() {
    const raw = safeGetItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return { soundEnabled: true, hapticEnabled: true };
    try {
      return JSON.parse(raw);
    } catch (e) {
      return { soundEnabled: true, hapticEnabled: true };
    }
  },

  clearAll() {
    Object.values(STORAGE_KEYS).forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch (e) { /* ignore */ }
    });
  },
};

export default storage;
