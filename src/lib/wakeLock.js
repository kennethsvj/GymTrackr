// ============================================================================
// Screen Wake Lock
// Holder skærmen tændt under aktiv træning. Safari iOS 16.4+ understøtter dette.
// Re-acquires automatically when tab returns to foreground (iOS releases on hide).
// ============================================================================

let sentinel = null;
let wantLock = false;

export async function requestWakeLock() {
  wantLock = true;
  return tryAcquire();
}

export async function releaseWakeLock() {
  wantLock = false;
  if (sentinel) {
    try { await sentinel.release(); } catch {}
    sentinel = null;
  }
}

export function isWakeLockActive() {
  return sentinel !== null;
}

async function tryAcquire() {
  if (!('wakeLock' in navigator)) {
    console.info('Wake Lock API ikke understøttet i denne browser.');
    return false;
  }
  if (sentinel) return true;
  try {
    sentinel = await navigator.wakeLock.request('screen');
    sentinel.addEventListener('release', () => {
      sentinel = null;
    });
    return true;
  } catch (e) {
    console.warn('Wake Lock anmodning afvist:', e.message);
    return false;
  }
}

// iOS Safari releases wake lock when tab goes to background.
// Re-acquire when tab becomes visible again, if the user still wants it.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wantLock && !sentinel) {
    tryAcquire();
  }
});
