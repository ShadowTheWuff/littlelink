import { initBotId } from 'botid/client/core';

initBotId({
  protect: [{
    path: '/api/botid-check', method: 'POST',
    advancedOptions: { checkLevel: 'basic' },
  }],
});

let pending;
function verify() {
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetch('/api/botid-check', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok || result.verified !== true) {
        throw new Error(`BotID verification failed (${response.status})`);
      }
      console.info('BotID verified', result);
      return result;
    } catch (error) {
      console.warn('BotID:', error.message);
      return { verified: false };
    }
  })().finally(() => { pending = undefined; });
  return pending;
}

window.checkBot = verify;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', verify, { once: true });
} else {
  void verify();
}
