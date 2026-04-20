// ============================================================================
// Bottom tab navigation
// ============================================================================

const tabs = [
  { route: '/', icon: '⌂', label: 'Hjem' },
  { route: '/train', icon: '◎', label: 'Træn' },
  { route: '/history', icon: '❐', label: 'Historik' },
  { route: '/exercises', icon: '◉', label: 'Øvelser' },
  { route: '/wods', icon: '⊡', label: 'WODs' }
];

export function renderNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  nav.innerHTML = tabs.map(t => `
    <a href="#${t.route}" data-route="${t.route}" class="nav-tab">
      <span class="nav-icon" aria-hidden="true">${t.icon}</span>
      <span class="nav-label">${t.label}</span>
    </a>
  `).join('');
}
