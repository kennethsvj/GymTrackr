// ============================================================================
// Router
// Hash-baseret routing (location.hash). Virker uden server-config på enhver host.
// Ruter: #/, #/train, #/history, #/exercises, #/wods, #/settings
// ============================================================================

import { renderHome } from '../screens/home.js';
import { renderTrain } from '../screens/train.js';
import { renderHistory } from '../screens/history.js';
import { renderExercises } from '../screens/exercises.js';
import { renderWods } from '../screens/wods.js';
import { renderSettings } from '../screens/settings.js';

const routes = {
  '': renderHome,
  '/': renderHome,
  '/home': renderHome,
  '/train': renderTrain,
  '/history': renderHistory,
  '/exercises': renderExercises,
  '/wods': renderWods,
  '/settings': renderSettings
};

export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

function handleRoute() {
  const hash = location.hash.slice(1) || '/';
  const [path] = hash.split('?');
  const render = routes[path] || renderHome;
  const app = document.getElementById('app');
  app.innerHTML = '';
  render(app);

  // Update active nav tab
  document.querySelectorAll('[data-route]').forEach(el => {
    el.classList.toggle('active', el.dataset.route === path);
  });

  // Scroll til top ved ruteskift
  window.scrollTo(0, 0);
}

export function navigate(path) {
  location.hash = path;
}
