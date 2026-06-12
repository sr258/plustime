/**
 * Counter component — demonstrates Preact Signals reactivity.
 */
import { count, isPositive, increment, decrement, reset, notify } from "../state/app-state";

export function Counter() {
  const handleReset = () => {
    reset();
    notify("Counter reset to zero", "success");
  };

  return (
    <div class="counter">
      <h2 class="counter-title">Counter: {count}</h2>
      <p class="counter-hint">
        {isPositive.value ? "Value is positive" : "Value is zero or negative"}
      </p>
      <div class="counter-actions">
        <button class="btn btn-secondary" onClick={decrement}>
          - Decrement
        </button>
        <button class="btn btn-primary" onClick={increment}>
          + Increment
        </button>
        <button class="btn btn-tertiary" onClick={handleReset}>
          Reset
        </button>
      </div>
    </div>
  );
}
