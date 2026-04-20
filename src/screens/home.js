// ============================================================================
// Home screen
// ============================================================================

import { isAuthed, getUser, signIn, signUp, signOut } from '../stores/auth.js';
import { hasActiveSession } from '../lib/session.js';

export function renderHome(root) {
  const authed = isAuthed();
  const user = getUser();
  const hasActive = authed && hasActiveSession();

  root.innerHTML = `
    <div class="screen">
      <header class="screen-header">
        <h1>Workout Tracker</h1>
        ${authed ? `<p class="subtitle">${escapeHtml(user.email)}</p>` : ''}
      </header>

      ${!authed ? renderSignInCard() : ''}

      ${hasActive ? `
        <div class="active-banner">
          <span>Du har en aktiv træning</span>
          <a href="#/train" class="btn btn--primary" style="min-height: 32px; padding: 6px 12px;">Genoptag</a>
        </div>
      ` : ''}

      ${authed ? `
        <div class="card">
          <h2>Start træning</h2>
          <p class="muted">Log dine sæt, tid dine pauser, se din udvikling.</p>
          <div class="stack-8" style="margin-top: 12px;">
            <a href="#/train" class="btn btn--primary btn--block">Ny tom træning</a>
            <a href="#/wods" class="btn btn--block">Start en WOD</a>
          </div>
        </div>

        <div class="card">
          <h2>Denne uge</h2>
          <p class="muted">Statistik og ugentlig oversigt kommer i Fase 5.</p>
        </div>

        <div class="card">
          <h2>Konto</h2>
          <button id="signout-btn" class="btn btn--block">Log ud</button>
        </div>
      ` : ''}
    </div>
  `;

  const form = root.querySelector('#signin-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const email = data.get('email');
      const password = data.get('password');
      const mode = form.dataset.mode; // 'signin' or 'signup'
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = mode === 'signup' ? 'Opretter...' : 'Logger ind...';

      const fn = mode === 'signup' ? signUp : signIn;
      const { error } = await fn(email, password);

      if (error) {
        alert(`Fejl: ${error.message}`);
        btn.disabled = false;
        btn.textContent = mode === 'signup' ? 'Opret konto' : 'Log ind';
      } else if (mode === 'signup') {
        alert('Konto oprettet! Du er nu logget ind.');
      }
    });

    // Toggle between signin/signup
    const toggle = root.querySelector('#mode-toggle');
    if (toggle) {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const current = form.dataset.mode;
        const next = current === 'signin' ? 'signup' : 'signin';
        form.dataset.mode = next;
        form.querySelector('h2').textContent = next === 'signup' ? 'Opret konto' : 'Log ind';
        form.querySelector('button[type="submit"]').textContent = next === 'signup' ? 'Opret konto' : 'Log ind';
        toggle.textContent = next === 'signup' ? 'Har du allerede en konto? Log ind' : 'Ingen konto? Opret en';
      });
    }
  }

  const signoutBtn = root.querySelector('#signout-btn');
  if (signoutBtn) {
    signoutBtn.addEventListener('click', async () => {
      await signOut();
      location.reload();
    });
  }
}

function renderSignInCard() {
  return `
    <form id="signin-form" data-mode="signin" class="card">
      <h2>Log ind</h2>
      <p class="muted" style="margin-bottom: 12px;">Indtast email og password.</p>
      <input
        type="email"
        name="email"
        placeholder="din@email.dk"
        autocomplete="email"
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password (mindst 6 tegn)"
        autocomplete="current-password"
        minlength="6"
        required
      />
      <button type="submit" class="btn btn--primary btn--block">Log ind</button>
      <div style="text-align: center; margin-top: 12px;">
        <a href="#" id="mode-toggle" style="color: var(--accent); font-size: 14px;">Ingen konto? Opret en</a>
      </div>
    </form>
  `;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}