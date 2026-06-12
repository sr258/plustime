import { signal, computed } from "@preact/signals";
import {
  TimeEntry,
  TimerMode,
  AppData,
  createEntryId,
  createEmptyAppData,
} from "./types";
import { loadData, saveData } from "../services/storage";

// ─── State ──────────────────────────────────────────────────────────────────

/** All time entries (newest first). */
export const entries = signal<TimeEntry[]>([]);

/** Whether the timer is currently running. */
export const timerRunning = signal(false);

/** The mode the timer is in (bank or redeem). */
export const timerMode = signal<TimerMode>("bank");

/** Elapsed seconds since the timer was started. */
export const elapsedSeconds = signal(0);

/** Whether initial data has been loaded. */
export const initialized = signal(false);

/** Toast notifications. */
export const notifications = signal<Notification[]>([]);

// ─── Derived State ──────────────────────────────────────────────────────────

/** Net balance in minutes (positive = banked, negative = debt). */
export const balanceMinutes = computed(() => {
  return entries.value.reduce((acc, entry) => {
    return entry.type === "bank" ? acc + entry.minutes : acc - entry.minutes;
  }, 0);
});

// ─── Types ──────────────────────────────────────────────────────────────────

export interface Notification {
  id: number;
  message: string;
  type: "success" | "warning" | "error";
}

// ─── Internal ───────────────────────────────────────────────────────────────

let timerInterval: ReturnType<typeof setInterval> | null = null;
let nextNotificationId = 1;

// ─── Actions ────────────────────────────────────────────────────────────────

/** Initialize app by loading persisted data. */
export async function initialize(): Promise<void> {
  const data = await loadData();
  entries.value = data.entries;
  initialized.value = true;
}

/** Start the timer in the given mode. */
export function startTimer(mode: TimerMode): void {
  if (timerRunning.value) return;
  timerMode.value = mode;
  timerRunning.value = true;
  elapsedSeconds.value = 0;
  timerInterval = setInterval(() => {
    elapsedSeconds.value++;
  }, 1000);
}

/** Stop the timer and return elapsed minutes (rounded). */
export function stopTimer(): number {
  if (!timerRunning.value) return 0;
  timerRunning.value = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  const minutes = Math.round(elapsedSeconds.value / 60);
  return minutes;
}

/** Confirm and save the timer result as an entry. */
export async function confirmTimer(note?: string): Promise<void> {
  const minutes = stopTimer();
  if (minutes <= 0) {
    notify("Dauer zu kurz (weniger als 1 Minute).", "warning");
    return;
  }
  await addEntry(timerMode.value, minutes, note);
}

/** Add a manual entry. */
export async function addEntry(
  type: TimerMode,
  minutes: number,
  note?: string,
  timestamp?: string
): Promise<void> {
  if (minutes <= 0) return;

  const entry: TimeEntry = {
    id: createEntryId(),
    timestamp: timestamp || new Date().toISOString(),
    type,
    minutes,
    note: note?.trim() || undefined,
  };

  // Insert sorted by timestamp (newest first)
  const updated = [...entries.value, entry].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  entries.value = updated;
  await persist();

  const verb = type === "bank" ? "Gutgeschrieben" : "Eingelöst";
  notify(`${verb}: ${minutes}m`, "success");
}

/** Delete an entry by ID. */
export async function deleteEntry(id: string): Promise<void> {
  entries.value = entries.value.filter((e) => e.id !== id);
  await persist();
  notify("Eintrag gelöscht", "success");
}

/** Persist current state to storage. */
async function persist(): Promise<void> {
  const data: AppData = {
    version: 1,
    entries: entries.value,
  };
  await saveData(data);
}

/** Show a toast notification. */
export function notify(
  message: string,
  type: Notification["type"] = "success"
): void {
  const id = nextNotificationId++;
  notifications.value = [...notifications.value, { id, message, type }];
  setTimeout(() => dismissNotification(id), 4000);
}

/** Dismiss a notification by ID. */
export function dismissNotification(id: number): void {
  notifications.value = notifications.value.filter((n) => n.id !== id);
}

// ─── Test Helpers ───────────────────────────────────────────────────────────

/** Reset all state (for testing). */
export function _resetState(): void {
  entries.value = [];
  timerRunning.value = false;
  timerMode.value = "bank";
  elapsedSeconds.value = 0;
  initialized.value = false;
  notifications.value = [];
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}
