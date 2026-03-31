let vkBridgeAvailable = false;

export function initSharing(bridge) {
  vkBridgeAvailable = !!bridge;
}

export const sharing = {
  isAvailable() {
    return vkBridgeAvailable;
  },

  async shareCard(card, playerName) {
    if (!vkBridgeAvailable) {
      await this.fallbackShare(card, playerName);
      return { success: false, fallback: true };
    }

    try {
      const text = `🎭 Мне выпало: ${card.type === 'truth' ? 'ПРАВДА' : 'ВЫЗОВ'}\n\n"${card.text}"\n\nИграет: ${playerName}\n\n#ПравдаИлиВызов`;

      const result = await vkBridge.send('VKWebAppShowStoryBox', {
        background_type: 'gradient',
        gradient: ['#5181B8', '#FFB800'],
        text: text,
      });

      return { success: true, result };
    } catch (e) {
      console.warn('[Sharing] VKWebAppShowStoryBox failed:', e.message);
      try {
        await this.fallbackShare(card, playerName);
        return { success: false, fallback: true };
      } catch (fallbackErr) {
        return { success: false, error: fallbackErr.message };
      }
    }
  },

  async fallbackShare(card, playerName) {
    const text = `🎭 Правда или Вызов\n\n${card.type === 'truth' ? '🔵 ПРАВДА' : '🔴 ВЫЗОВ'}: "${card.text}"\n\nИграет: ${playerName}\n\n#ПравдаИлиВызов`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Правда или Вызов',
          text: text,
        });
        return { success: true };
      } catch (e) {
        if (e.name !== 'AbortError') {
          console.warn('[Sharing] navigator.share failed:', e.message);
        }
        return { success: false, error: e.message };
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showCopyToast();
      return { success: true, copied: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async inviteFriends(message = 'Давай сыграем в Правда или Вызов! 🎭') {
    if (!vkBridgeAvailable) {
      return { success: false, fallback: true };
    }

    try {
      const result = await vkBridge.send('VKWebAppShowInviteBox', {
        message: message,
      });
      return { success: true, result };
    } catch (e) {
      console.warn('[Sharing] VKWebAppShowInviteBox failed:', e.message);
      return { success: false, error: e.message };
    }
  },

  async shareToPost(text) {
    if (!vkBridgeAvailable) {
      return this.fallbackShare({ type: 'text', text: text }, '');
    }

    try {
      const result = await vkBridge.send('VKWebAppShowWallPostBox', {
        message: text,
      });
      return { success: true, result };
    } catch (e) {
      console.warn('[Sharing] VKWebAppShowWallPostBox failed:', e.message);
      return { success: false, error: e.message };
    }
  },
};

function showCopyToast() {
  const existing = document.querySelector('.snackbar-share');
  if (existing) return;
  const snack = document.createElement('div');
  snack.className = 'snackbar snackbar-share';
  snack.textContent = 'Текст скопирован в буфер обмена!';
  document.body.appendChild(snack);
  setTimeout(() => snack.remove(), 3000);
}

export default sharing;
