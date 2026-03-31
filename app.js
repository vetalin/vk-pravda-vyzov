import CARDS from './data/cards.js';
import { storage } from './utils/storage.js';
import { haptics } from './utils/haptics.js';
import { sharing, initSharing } from './utils/sharing.js';

import { SplashScreen } from './screens/SplashScreen.js';
import { LobbyScreen } from './screens/LobbyScreen.js';
import { GameSetupScreen } from './screens/GameSetupScreen.js';
import { WheelScreen } from './screens/WheelScreen.js';
import { CardRevealScreen } from './screens/CardRevealScreen.js';
import { RatingScreen } from './screens/RatingScreen.js';
import { HistoryScreen } from './screens/HistoryScreen.js';

const STATES = {
  SPLASH: 'splash',
  LOBBY: 'lobby',
  GAME_SETUP: 'game_setup',
  WHEEL: 'wheel',
  RATING: 'rating',
  HISTORY: 'history',
};

class TruthOrDareApp {
  constructor() {
    this.currentState = STATES.SPLASH;
    this.previousState = null;
    this.appElement = null;
    this.activeScreen = null;
    this._snackbarTimeout = null;

    this.gameState = {
      players: [],
      currentPlayerIndex: 0,
      currentRound: 1,
      gameNumber: 1,
      usedCardIds: new Set(),
      scores: {},
    };

    this.vkBridge = null;
    this.vkUser = null;
    this.isOnline = navigator.onLine;
    this._setupOnlineListener();
  }

  _setupOnlineListener() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this._showSnackbar('Ты снова онлайн!');
    });
    window.addEventListener('offline', () => {
      this.isOnline = false;
      this._showSnackbar('Нет интернета. Часть функций недоступна.');
    });
  }

  async init() {
    this.appElement = document.getElementById('app');
    if (!this.appElement) {
      console.error('[App] #app element not found');
      return;
    }

    await this._initVKBridge();

    // Show splash first, then check session restoration
    this._showSplash();

    // Load session in background — use result to decide where to go after splash
    const savedSession = storage.loadSession();
    if (savedSession && savedSession.players && savedSession.players.length >= 2) {
      // Valid session found — restore it after splash
      this._pendingSessionRestore = savedSession;
    } else {
      this._pendingSessionRestore = null;
    }
  }

  async _initVKBridge() {
    if (typeof window.vkBridge !== 'undefined') {
      try {
        await window.vkBridge.send('VKWebAppInit');
        this.vkBridge = window.vkBridge;
        initSharing(window.vkBridge);
        console.log('[App] VK Bridge initialized');

        try {
          const userData = await window.vkBridge.send('VKWebAppGetUserInfo');
          this.vkUser = userData;
          console.log('[App] VK User:', userData);
        } catch (e) {
          console.warn('[App] VKWebAppGetUserInfo failed:', e.message);
        }
      } catch (e) {
        console.warn('[App] VK Bridge init failed, running in fallback mode:', e.message);
        initSharing(null);
      }
    } else {
      console.warn('[App] VK Bridge not available, running in browser fallback mode');
      initSharing(null);
    }

    const settings = storage.loadSettings();
    haptics.setEnabled(settings.hapticEnabled !== false);
  }

  _showSplash() {
    this._clearScreen();
    this.currentState = STATES.SPLASH;

    const splash = new SplashScreen({
      onReady: () => {
        splash.unmount();
        // Check if we have a pending session to restore
        if (this._pendingSessionRestore) {
          this._restoreSession(this._pendingSessionRestore);
          this._pendingSessionRestore = null;
        } else {
          this._showLobby();
        }
      },
    });

    splash.mount(this.appElement);
  }

  _restoreSession(session) {
    // Restore game state from saved session
    this.gameState.players = session.players || [];
    this.gameState.currentPlayerIndex = session.currentPlayerIndex || 0;
    this.gameState.currentRound = session.currentRound || 1;
    this.gameState.gameNumber = session.gameNumber || 1;
    this.gameState.usedCardIds = new Set(session.usedCardIds || []);
    this.gameState.scores = {};

    (session.players || []).forEach(name => {
      this.gameState.scores[name] = { completed: 0, skipped: 0 };
    });

    // Restore scores if available
    if (session.scores) {
      Object.keys(session.scores).forEach(name => {
        if (this.gameState.scores[name]) {
          this.gameState.scores[name] = session.scores[name];
        }
      });
    }

    console.log('[App] Session restored:', this.gameState);
    this._showLobby(true /* restored */);
  }

  _showLobby(isRestored = false) {
    this._clearScreen();
    this.currentState = STATES.LOBBY;

    const lobby = new LobbyScreen({
      isRestored,
      onCreateGame: () => {
        this._showGameSetup();
      },
      onJoinGame: (code) => {
        this._handleJoinGame(code);
      },
      onInviteFriends: () => {
        this._handleInviteFriends();
      },
      onContinueGame: () => {
        this._showWheel();
      },
    });

    lobby.mount(this.appElement);
    this.activeScreen = lobby;
  }

  async _handleJoinGame(code) {
    // Validate game code (4+ characters)
    if (!code || code.length < 4) {
      this._showSnackbar('Введите корректный код игры (минимум 4 символа)');
      return;
    }

    // Simulate loading
    this._showSnackbar('Подключение к игре...');

    // Simulate async validation (in real app this would call backend)
    await new Promise(resolve => setTimeout(resolve, 800));

    // For demo: any 4+ char code is accepted as offline demo
    // In real VK Mini App this would verify against VK server
    const isValidCode = code && code.length >= 4;

    if (isValidCode) {
      // Store game code
      try {
        localStorage.setItem('tod_gameCode', JSON.stringify({ code, joinedAt: Date.now() }));
      } catch (e) { /* ignore */ }

      // Extract player names from code if embedded (demo mode)
      // For now, go to game setup as joining player
      this._showSnackbar('Подключено! Настраиваем игру...');
      await new Promise(resolve => setTimeout(resolve, 300));
      this._showGameSetup(true, code);
    } else {
      this._showSnackbar('Неверный код игры. Попробуйте снова.');
    }
  }

  async _handleInviteFriends() {
    if (!sharing.isAvailable()) {
      this._showSnackbar('Приглашение доступно только в ВК');
      return;
    }

    const result = await sharing.inviteFriends();
    if (!result.success && !result.fallback) {
      this._showSnackbar('Не удалось открыть приглашение');
    }
  }

  _showGameSetup(isJoining = false, gameCode = null) {
    this._clearScreen();
    this.previousState = this.currentState;
    this.currentState = STATES.GAME_SETUP;

    const setup = new GameSetupScreen({
      gameNumber: this.gameState.gameNumber,
      isJoining,
      gameCode,
      onStart: (playerNames) => {
        this._startGame(playerNames);
      },
      onBack: () => {
        setup.unmount();
        this._showLobby();
      },
    });

    setup.mount(this.appElement);
    this.activeScreen = setup;
  }

  _startGame(playerNames) {
    this.gameState.players = playerNames;
    this.gameState.currentPlayerIndex = 0;
    this.gameState.currentRound = 1;
    this.gameState.usedCardIds = new Set();

    this.gameState.scores = {};
    playerNames.forEach(name => {
      this.gameState.scores[name] = { completed: 0, skipped: 0 };
    });

    // Save session for restoration
    this._saveSession();
    this._saveRating();
    this._showWheel();
  }

  _saveSession() {
    try {
      const session = {
        players: this.gameState.players,
        currentPlayerIndex: this.gameState.currentPlayerIndex,
        currentRound: this.gameState.currentRound,
        gameNumber: this.gameState.gameNumber,
        usedCardIds: Array.from(this.gameState.usedCardIds),
        scores: this.gameState.scores,
        savedAt: Date.now(),
      };
      storage.saveSession(session);
    } catch (e) {
      console.warn('[App] Failed to save session:', e.message);
    }
  }

  _showWheel() {
    this._clearScreen();
    this.previousState = this.currentState;
    this.currentState = STATES.WHEEL;

    const wheel = new WheelScreen({
      players: this.gameState.players,
      gameNumber: this.gameState.gameNumber,
      currentPlayerIndex: this.gameState.currentPlayerIndex,
      currentRound: this.gameState.currentRound,
      onCardReveal: (params) => {
        this._showCardReveal(params);
      },
      onExit: () => {
        wheel.unmount();
        // Save session on exit
        this._saveSession();
        this._showLobby();
      },
      onHistory: () => {
        this._showHistory();
      },
      onRating: () => {
        this._showRating();
      },
    });

    wheel.mount(this.appElement);
    this.activeScreen = wheel;

    // Sync state from wheel
    this.gameState.currentPlayerIndex = wheel.getCurrentPlayerIndex();
    this.gameState.currentRound = wheel.getCurrentRound();
  }

  _showCardReveal(params) {
    const { result, playerName, playerIndex, onDone, onSkip } = params;

    const card = this._pickRandomCard(result);

    if (!card) {
      this._showAllCardsUsedModal();
      return;
    }

    this.gameState.usedCardIds.add(card.id);

    const overlay = new CardRevealScreen({
      card,
      playerName,
      onComplete: (entry) => {
        if (entry.result === 'completed') {
          this.gameState.scores[playerName].completed++;
        } else {
          this.gameState.scores[playerName].skipped++;
        }
        this._saveRating();
        this._saveSession();
        onDone();
      },
      onSkip: (entry) => {
        this.gameState.scores[playerName].skipped++;
        this._saveRating();
        this._saveSession();
        onSkip();
      },
    });

    overlay.mount(document.body);
  }

  _pickRandomCard(preferType) {
    const available = CARDS.filter(c =>
      !this.gameState.usedCardIds.has(c.id)
    );

    if (available.length === 0) return null;

    const preferred = available.filter(c => c.type === preferType);
    const pool = preferred.length > 0 ? preferred : available;

    return pool[Math.floor(Math.random() * pool.length)];
  }

  _showAllCardsUsedModal() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:var(--color-scrim);display:flex;align-items:center;justify-content:center;z-index:var(--z-modal);padding:var(--space-4)';
    overlay.innerHTML = `
      <div style="background:var(--color-background);border-radius:var(--radius-2xl);padding:var(--card-padding-lg);text-align:center;animation:modal-enter 300ms ease-out both;max-width:360px;width:100%">
        <div style="font-size:48px;margin-bottom:var(--space-4)">🎉</div>
        <h2 style="font-size:var(--text-size-2xl);font-weight:var(--font-weight-bold);color:var(--color-text_primary);margin-bottom:var(--space-3)">Вы разыграли все карточки!</h2>
        <p style="font-size:var(--text-size-base);color:var(--color-text_secondary);margin-bottom:var(--space-5)">Вы прошли все 100 заданий. Отличная игра!</p>
        <div style="display:flex;flex-direction:column;gap:var(--space-3)">
          <button id="btnViewRating" style="width:100%;padding:14px 24px;background:var(--color-primary);color:white;border:none;border-radius:var(--radius-lg);font-size:var(--text-size-l);font-weight:var(--font-weight-bold);cursor:pointer;min-height:var(--touch-target-rec)">
            📊 Посмотреть итоги
          </button>
          <button id="btnNewGame" style="width:100%;padding:14px 24px;background:var(--color-background_sec);color:var(--color-text_primary);border:none;border-radius:var(--radius-lg);font-size:var(--text-size-l);font-weight:var(--font-weight-semibold);cursor:pointer;min-height:var(--touch-target-rec)">
            🔄 Начать заново
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#btnViewRating').addEventListener('click', () => {
      overlay.remove();
      this._showRating();
    });

    overlay.querySelector('#btnNewGame').addEventListener('click', () => {
      overlay.remove();
      this._resetGame();
    });
  }

  _showRating() {
    this._clearScreen();
    this.previousState = this.currentState;
    this.currentState = STATES.RATING;

    const players = this.gameState.players.map(name => ({
      name,
      completed: this.gameState.scores[name]?.completed || 0,
      skipped: this.gameState.scores[name]?.skipped || 0,
    }));

    const rating = new RatingScreen({
      onBack: () => {
        rating.unmount();
        this._showWheel();
      },
      onContinue: () => {
        rating.unmount();
        this._showWheel();
      },
    });

    rating.mount(this.appElement);

    setTimeout(() => {
      const sortedPlayers = [...players].sort((a, b) => b.completed - a.completed);
      rating.refreshPlayers(sortedPlayers);
    }, 100);
  }

  _showHistory() {
    this._clearScreen();
    this.previousState = this.currentState;
    this.currentState = STATES.HISTORY;

    const history = new HistoryScreen({
      onBack: () => {
        history.unmount();
        this._showWheel();
      },
      onStartGame: () => {
        history.unmount();
        this._showWheel();
      },
    });

    history.mount(this.appElement);
    this.activeScreen = history;
  }

  _saveRating() {
    try {
      const ratingData = this.gameState.players.map(name => ({
        name,
        completed: this.gameState.scores[name]?.completed || 0,
        skipped: this.gameState.scores[name]?.skipped || 0,
        lastPlayed: Date.now(),
      }));
      storage.saveRating(ratingData);
    } catch (e) {
      console.warn('[App] Failed to save rating:', e.message);
    }
  }

  _resetGame() {
    this.gameState.gameNumber++;
    this.gameState.usedCardIds = new Set();
    this.gameState.currentRound = 1;
    this.gameState.currentPlayerIndex = 0;
    storage.clearSession();
    this._showGameSetup();
  }

  _clearScreen() {
    if (this.appElement) {
      this.appElement.innerHTML = '';
    }
    this.activeScreen = null;
  }

  _showSnackbar(message) {
    if (this._snackbarTimeout) {
      clearTimeout(this._snackbarTimeout);
    }
    const existing = document.querySelector('.vkui-snackbar-root') || document.querySelector('.snackbar');
    if (existing) existing.remove();

    // Custom snackbar using VKUI-inspired styling
    const snack = document.createElement('div');
    snack.className = 'vkui-snackbar-root';
    snack.textContent = message;
    snack.style.cssText = 'position:fixed;bottom:calc(var(--safe-area-bottom) + 80px);left:50%;transform:translateX(-50%);background:var(--vkui--color--background_snackbar, #2C2D2E);color:var(--vkui--color--text_neutralcontrary, white);padding:var(--space-3) var(--space-4);border-radius:var(--vkui--border_radius--regular, 12px);font-size:var(--text-size-m);z-index:var(--z-toast);max-width:calc(100vw - 32px);text-align:center;box-shadow:var(--shadow-lg);animation:fade-in-up 200ms ease-out both';
    document.body.appendChild(snack);
    this._snackbarTimeout = setTimeout(() => {
      if (snack.parentElement) snack.parentElement.removeChild(snack);
    }, 3000);
  }
}

let appInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  appInstance = new TruthOrDareApp();
  appInstance.init().catch(e => {
    console.error('[App] Init error:', e);
  });
});

if (document.readyState !== 'loading') {
  appInstance = new TruthOrDareApp();
  appInstance.init().catch(e => {
    console.error('[App] Init error:', e);
  });
}
