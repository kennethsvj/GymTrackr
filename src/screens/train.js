// ============================================================================
// Train screen — aktiv workout
// Placeholder indtil Fase 3.
// ============================================================================

export function renderTrain(root) {
  root.innerHTML = `
    <div class="screen">
      <header class="screen-header">
        <h1>Træn</h1>
      </header>
      <div class="placeholder">
        <span class="phase-tag">Fase 3</span>
        <h2>Aktiv workout</h2>
        <p>Her bygger vi sæt-logging, rest-timer, wake lock<br>og session persistence.</p>
      </div>
    </div>
  `;
}
