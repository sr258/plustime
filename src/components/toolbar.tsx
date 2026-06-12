/**
 * Toolbar component — top bar with app title and actions.
 */
export function Toolbar() {
  return (
    <header class="toolbar">
      <h1 class="toolbar-title">My App</h1>
      <div class="toolbar-actions">
        <span class="connection-status">Preact + Signals + Tauri</span>
      </div>
    </header>
  );
}
