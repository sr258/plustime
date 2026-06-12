// ─── Core Types ─────────────────────────────────────────────────────────────

/** Whether time is being added to or subtracted from the balance. */
export type EntryType = "bank" | "redeem";

/** A single time-balance entry. */
export interface TimeEntry {
  /** Unique identifier (ISO timestamp + random suffix). */
  id: string;
  /** When this entry was recorded (ISO string). */
  timestamp: string;
  /** Whether time was banked or redeemed. */
  type: EntryType;
  /** Duration in minutes (always positive). */
  minutes: number;
  /** Optional user note. */
  note?: string;
}

/** Top-level persisted data structure. */
export interface AppData {
  /** Schema version for future migrations. */
  version: 1;
  /** All time entries, newest first. */
  entries: TimeEntry[];
}

// ─── Timer State ────────────────────────────────────────────────────────────

/** Active timer mode selection. */
export type TimerMode = "bank" | "redeem";

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Generate a unique entry ID. */
export function createEntryId(): string {
  const now = new Date().toISOString();
  const rand = Math.random().toString(36).slice(2, 8);
  return `${now}-${rand}`;
}

/** Create an empty AppData structure. */
export function createEmptyAppData(): AppData {
  return { version: 1, entries: [] };
}

/**
 * Parse a human-friendly duration string into minutes.
 * Supports formats like: "1h30m", "45m", "2h", "90"
 * Returns null if the input cannot be parsed.
 */
export function parseDuration(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Try "XhYm" format
  const hm = trimmed.match(/^(\d+)\s*h\s*(\d+)\s*m$/i);
  if (hm) return parseInt(hm[1]) * 60 + parseInt(hm[2]);

  // Try "Xh" format
  const h = trimmed.match(/^(\d+)\s*h$/i);
  if (h) return parseInt(h[1]) * 60;

  // Try "Xm" format
  const m = trimmed.match(/^(\d+)\s*m$/i);
  if (m) return parseInt(m[1]);

  // Try plain number (treated as minutes)
  const n = trimmed.match(/^(\d+)$/);
  if (n) return parseInt(n[1]);

  return null;
}

/**
 * Format a number of minutes into a human-readable string.
 * Examples: 90 -> "1h 30m", 45 -> "45m", 0 -> "0m"
 */
export function formatMinutes(totalMinutes: number): string {
  const abs = Math.abs(totalMinutes);
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;

  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Format seconds into HH:MM:SS display.
 */
export function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => v.toString().padStart(2, "0")).join(":");
}
