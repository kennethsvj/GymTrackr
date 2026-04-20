// ============================================================================
// Session persistence
//
// Gemmer aktiv workout-state til localStorage ved hver ændring, så en igangværende
// session overlever at brugeren:
//   - Lukker app'en
//   - Skifter til en anden app
//   - Lader telefonen gå i dvale
//
// Ved app-start kan vi tjekke hasActiveSession() og vise et "genoptag" banner.
// ============================================================================

const SESSION_KEY = 'wt:active-session';

/**
 * Gem session-state. Kald ved hver ændring af workout-data.
 */
export function saveSession(state) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      ...state,
      savedAt: Date.now()
    }));
    return true;
  } catch (e) {
    console.error('Session save failed:', e);
    return false;
  }
}

/**
 * Indlæs sidst gemte session, eller null hvis der ikke er nogen.
 */
export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('Session load failed:', e);
    return null;
  }
}

/**
 * Fjern gemte session-data. Kald når workout afsluttes eller forkastes.
 */
export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Er der en aktiv (ikke-afsluttet) session?
 */
export function hasActiveSession() {
  const s = loadSession();
  return s !== null && !s.endedAt;
}
