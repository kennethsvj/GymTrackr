// ============================================================================
// Workout Tracker — app entry
// ============================================================================

import './style.css';
import { initAuth, onAuthChange } from './stores/auth.js';
import { initRouter } from './router/router.js';
import { renderNav } from './components/nav.js';

// Register service worker (handled automatically by vite-plugin-pwa in prod)
import { registerSW } from 'virtual:pwa-register';
registerSW({ immediate: true });

async function boot() {
  try {
    await initAuth();
  } catch (e) {
    console.error('Auth init failed:', e);
  }

  renderNav();
  initRouter();

  // Re-render current screen when auth state changes (login/logout)
  onAuthChange(() => {
    // Trigger route re-render
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

boot();
