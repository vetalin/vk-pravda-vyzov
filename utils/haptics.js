const HAPTIC_PATTERNS = {
  wheelStop: [50],
  cardComplete: [30],
  cardSkip: [20],
  turnChange: [30, 10, 30],
  error: [100, 50, 100],
  buttonPress: [10],
};

let hapticEnabled = true;

export const haptics = {
  setEnabled(enabled) {
    hapticEnabled = enabled;
  },

  isSupported() {
    return typeof navigator !== 'undefined' && 'vibrate' in navigator;
  },

  vibrate(pattern) {
    if (!hapticEnabled || !this.isSupported()) return;
    try {
      navigator.vibrate(pattern);
    } catch (e) {
      console.warn('[Haptics] vibrate failed:', e.message);
    }
  },

  wheelStop() {
    this.vibrate(HAPTIC_PATTERNS.wheelStop);
  },

  cardComplete() {
    this.vibrate(HAPTIC_PATTERNS.cardComplete);
  },

  cardSkip() {
    this.vibrate(HAPTIC_PATTERNS.cardSkip);
  },

  turnChange() {
    this.vibrate(HAPTIC_PATTERNS.turnChange);
  },

  error() {
    this.vibrate(HAPTIC_PATTERNS.error);
  },

  buttonPress() {
    this.vibrate(HAPTIC_PATTERNS.buttonPress);
  },
};

export default haptics;
