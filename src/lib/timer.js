// ============================================================================
// Timers
//
// Alle timere er baseret på wall-clock timestamps (Date.now()), IKKE på
// setInterval counters. Det betyder at timere fortsætter korrekt selvom:
//   - Telefonen låses
//   - Appen sendes i baggrund
//   - Browseren throttler baggrunds-tabs
//
// State kan serialiseres til localStorage og restores senere uden at tabe tid.
// ============================================================================

/**
 * Stopwatch - tæller op fra 0, understøtter pause/resume.
 * Bruges til total workout-varighed.
 */
export function createStopwatch(state = {}) {
  let startedAt = state.startedAt ?? null;
  let accumulatedMs = state.accumulatedMs ?? 0;

  return {
    start() {
      if (startedAt === null) startedAt = Date.now();
    },
    pause() {
      if (startedAt !== null) {
        accumulatedMs += Date.now() - startedAt;
        startedAt = null;
      }
    },
    reset() {
      startedAt = null;
      accumulatedMs = 0;
    },
    elapsedMs() {
      return startedAt !== null
        ? accumulatedMs + (Date.now() - startedAt)
        : accumulatedMs;
    },
    isRunning() {
      return startedAt !== null;
    },
    serialize() {
      return { startedAt, accumulatedMs };
    }
  };
}

/**
 * Countdown - tæller ned fra targetMs. Én-skuds: oprettes ved start, kan ikke pauses.
 * Bruges til rest-timer mellem sæt.
 */
export function createCountdown(targetMs, state = {}) {
  const startedAt = state.startedAt ?? Date.now();
  const target = state.targetMs ?? targetMs;

  return {
    remainingMs() {
      const elapsed = Date.now() - startedAt;
      return Math.max(0, target - elapsed);
    },
    isComplete() {
      return Date.now() - startedAt >= target;
    },
    targetMs: target,
    startedAt,
    serialize() {
      return { startedAt, targetMs: target };
    }
  };
}

/**
 * Formatér millisekunder som M:SS eller H:MM:SS.
 */
export function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Formatér som kort "M:SS" altid, selv for >1 time (f.eks. til WOD times).
 */
export function formatMinutesSeconds(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
