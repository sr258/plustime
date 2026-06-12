import { Toolbar } from "./components/toolbar";
import { Counter } from "./components/counter";
import { Notifications } from "./components/notifications";

export function App() {
  return (
    <div class="app-root">
      <Toolbar />
      <main class="app-content">
        <Counter />
      </main>
      <Notifications />
    </div>
  );
}
