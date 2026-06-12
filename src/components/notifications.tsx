/**
 * Toast notification system.
 * Displays temporary messages at the bottom of the screen.
 */
import { notifications, dismissNotification } from "../state/app-state";

export function Notifications() {
  const items = notifications.value;
  if (items.length === 0) return null;

  return (
    <div class="toast-container">
      {items.map((n) => (
        <div
          key={n.id}
          class={`toast toast-${n.type}`}
          onClick={() => dismissNotification(n.id)}
        >
          <span class="toast-message">{n.message}</span>
          <button class="toast-close" aria-label="Close">&times;</button>
        </div>
      ))}
    </div>
  );
}
