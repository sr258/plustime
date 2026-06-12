/**
 * Application state using Preact Signals.
 *
 * All mutable state is defined here as signals. Components that read
 * these signals will automatically re-render when values change.
 */

import { signal, computed } from "@preact/signals";

// ─── State ──────────────────────────────────────────────────────────────────

/** Counter value demonstrating signal reactivity. */
export const count = signal(0);

/** Notification messages shown as toasts. */
export const notifications = signal<Notification[]>([]);

// ─── Derived State ──────────────────────────────────────────────────────────

/** Whether the counter is at a positive value. */
export const isPositive = computed(() => count.value > 0);

// ─── Types ──────────────────────────────────────────────────────────────────

export interface Notification {
  id: number;
  message: string;
  type: "success" | "warning" | "error";
}

// ─── Actions ────────────────────────────────────────────────────────────────

let nextNotificationId = 1;

export function increment(): void {
  count.value++;
}

export function decrement(): void {
  count.value--;
}

export function reset(): void {
  count.value = 0;
}

export function notify(message: string, type: Notification["type"] = "success"): void {
  const id = nextNotificationId++;
  notifications.value = [...notifications.value, { id, message, type }];

  // Auto-dismiss after 4 seconds
  setTimeout(() => dismissNotification(id), 4000);
}

export function dismissNotification(id: number): void {
  notifications.value = notifications.value.filter((n) => n.id !== id);
}
