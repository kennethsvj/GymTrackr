// ============================================================================
// History screen — tidligere workouts
// Placeholder indtil Fase 3-5.
// ============================================================================

export function renderHistory(root) {
  root.innerHTML = `
    <div class="screen">
      <header class="screen-header">
        <h1>Historik</h1>
      </header>
      <div class="placeholder">
        <span class="phase-tag">Fase 3 + 5</span>
        <h2>Dine workouts</h2>
        <p>Liste af tidligere træningspas, tryk for at se detaljer,<br>grafer over udvikling per øvelse.</p>
      </div>
    </div>
  `;
}
