import { Card } from '../components/Card.js';
import { storage } from '../utils/storage.js';
import { sharing } from '../utils/sharing.js';

export class CardRevealScreen {
  constructor(options = {}) {
    this.card = options.card;
    this.playerName = options.playerName || '';
    this.onComplete = options.onComplete || (() => {});
    this.onSkip = options.onSkip || (() => {});
    this.onShare = options.onShare || (() => {});
    this.currentCard = null;
  }

  mount(parent) {
    this.element = this._createOverlay();
    parent.appendChild(this.element);

    const cardContainer = document.createElement('div');
    this.element.appendChild(cardContainer);

    const initials = this.playerName ? this.playerName[0].toUpperCase() : '?';
    this.currentCard = new Card({
      card: this.card,
      playerName: this.playerName,
      playerInitials: initials,
      onComplete: () => {
        this._handleComplete();
      },
      onSkip: () => {
        this._handleSkip();
      },
      onShare: () => {
        this._handleShare();
      },
    });
    this.currentCard.mount(cardContainer);
  }

  _createOverlay() {
    const el = document.createElement('div');
    el.className = 'card-reveal-overlay';
    el.style.cssText = 'position:fixed;inset:0;background:var(--color-scrim);display:flex;align-items:center;justify-content:center;z-index:var(--z-modal);padding:var(--space-4)';
    return el;
  }

  _handleComplete() {
    if (this.currentCard) {
      this.currentCard.dismiss(true);
    }

    const entry = {
      cardId: this.card.id,
      type: this.card.type,
      text: this.card.text,
      difficulty: this.card.difficulty,
      playerName: this.playerName,
      result: 'completed',
      timestamp: Date.now(),
    };

    try {
      storage.appendHistoryEntry(entry);
    } catch (e) {
      console.warn('[CardReveal] Failed to save history:', e.message);
    }

    setTimeout(() => {
      this.unmount();
      this.onComplete(entry);
    }, 400);
  }

  _handleSkip() {
    if (this.currentCard) {
      this.currentCard.dismiss(false);
    }

    const entry = {
      cardId: this.card.id,
      type: this.card.type,
      text: this.card.text,
      difficulty: this.card.difficulty,
      playerName: this.playerName,
      result: 'skipped',
      timestamp: Date.now(),
    };

    try {
      storage.appendHistoryEntry(entry);
    } catch (e) {
      console.warn('[CardReveal] Failed to save history:', e.message);
    }

    setTimeout(() => {
      this.unmount();
      this.onSkip(entry);
    }, 400);
  }

  async _handleShare() {
    await sharing.shareCard(this.card, this.playerName);
  }

  unmount() {
    if (this.currentCard) {
      this.currentCard.unmount();
      this.currentCard = null;
    }
    if (this.element && this.element.parentElement) {
      this.element.parentElement.removeChild(this.element);
    }
    this.element = null;
  }
}

export default CardRevealScreen;
