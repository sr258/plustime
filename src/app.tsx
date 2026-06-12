import { useEffect } from "preact/hooks";
import { Toolbar } from "./components/toolbar";
import { Balance } from "./components/balance";
import { Timer } from "./components/timer";
import { ManualEntry } from "./components/manual-entry";
import { History } from "./components/history";
import { Notifications } from "./components/notifications";
import { initialize, initialized } from "./state/app-state";

export function App() {
  useEffect(() => {
    initialize();
  }, []);

  if (!initialized.value) {
    return (
      <div class="app-root">
        <Toolbar />
        <main class="app-content app-content--loading">
          <p>Laden...</p>
        </main>
      </div>
    );
  }

  return (
    <div class="app-root">
      <Toolbar />
      <main class="app-content">
        <Balance />
        <div class="app-panels">
          <Timer />
          <ManualEntry />
        </div>
        <History />
      </main>
      <Notifications />
    </div>
  );
}
