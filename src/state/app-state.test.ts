import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  parseDuration,
  formatMinutes,
  formatElapsed,
  createEntryId,
  createEmptyAppData,
} from "./types";
import {
  entries,
  balanceMinutes,
  timerRunning,
  timerMode,
  elapsedSeconds,
  notifications,
  startTimer,
  stopTimer,
  addEntry,
  deleteEntry,
  notify,
  dismissNotification,
  _resetState,
} from "./app-state";

// Mock the storage module so tests don't hit filesystem/localStorage
vi.mock("../services/storage", () => ({
  loadData: vi.fn().mockResolvedValue({ version: 1, entries: [] }),
  saveData: vi.fn().mockResolvedValue(undefined),
}));

beforeEach(() => {
  _resetState();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

// ─── Types: parseDuration ───────────────────────────────────────────────────

describe("parseDuration", () => {
  it("parses hours and minutes", () => {
    expect(parseDuration("1h30m")).toBe(90);
    expect(parseDuration("2h15m")).toBe(135);
  });

  it("parses hours only", () => {
    expect(parseDuration("2h")).toBe(120);
  });

  it("parses minutes only", () => {
    expect(parseDuration("45m")).toBe(45);
  });

  it("parses plain numbers as minutes", () => {
    expect(parseDuration("30")).toBe(30);
  });

  it("handles whitespace", () => {
    expect(parseDuration("  1h 30m  ")).toBe(90);
  });

  it("returns null for invalid input", () => {
    expect(parseDuration("")).toBeNull();
    expect(parseDuration("abc")).toBeNull();
    expect(parseDuration("h30m")).toBeNull();
  });
});

// ─── Types: formatMinutes ───────────────────────────────────────────────────

describe("formatMinutes", () => {
  it("formats minutes only", () => {
    expect(formatMinutes(45)).toBe("45m");
  });

  it("formats hours only", () => {
    expect(formatMinutes(120)).toBe("2h");
  });

  it("formats hours and minutes", () => {
    expect(formatMinutes(90)).toBe("1h 30m");
  });

  it("formats zero", () => {
    expect(formatMinutes(0)).toBe("0m");
  });

  it("formats negative values using absolute value", () => {
    expect(formatMinutes(-90)).toBe("1h 30m");
  });
});

// ─── Types: formatElapsed ───────────────────────────────────────────────────

describe("formatElapsed", () => {
  it("formats seconds into HH:MM:SS", () => {
    expect(formatElapsed(0)).toBe("00:00:00");
    expect(formatElapsed(61)).toBe("00:01:01");
    expect(formatElapsed(3661)).toBe("01:01:01");
  });
});

// ─── Types: createEntryId ───────────────────────────────────────────────────

describe("createEntryId", () => {
  it("generates unique IDs", () => {
    const id1 = createEntryId();
    const id2 = createEntryId();
    expect(id1).not.toBe(id2);
  });
});

// ─── Types: createEmptyAppData ──────────────────────────────────────────────

describe("createEmptyAppData", () => {
  it("returns empty structure", () => {
    const data = createEmptyAppData();
    expect(data.version).toBe(1);
    expect(data.entries).toEqual([]);
  });
});

// ─── State: balanceMinutes ──────────────────────────────────────────────────

describe("balanceMinutes", () => {
  it("starts at 0", () => {
    expect(balanceMinutes.value).toBe(0);
  });

  it("increases when banking", async () => {
    await addEntry("bank", 30);
    expect(balanceMinutes.value).toBe(30);
  });

  it("decreases when redeeming", async () => {
    await addEntry("bank", 60);
    await addEntry("redeem", 20);
    expect(balanceMinutes.value).toBe(40);
  });

  it("can go negative", async () => {
    await addEntry("redeem", 15);
    expect(balanceMinutes.value).toBe(-15);
  });
});

// ─── State: Timer ───────────────────────────────────────────────────────────

describe("timer", () => {
  it("starts and tracks elapsed seconds", () => {
    startTimer("bank");
    expect(timerRunning.value).toBe(true);
    expect(timerMode.value).toBe("bank");

    vi.advanceTimersByTime(5000);
    expect(elapsedSeconds.value).toBe(5);
  });

  it("stops and returns elapsed minutes", () => {
    startTimer("redeem");
    vi.advanceTimersByTime(90_000); // 90 seconds = 1.5 min rounds to 2
    const minutes = stopTimer();
    expect(minutes).toBe(2);
    expect(timerRunning.value).toBe(false);
  });

  it("does not start if already running", () => {
    startTimer("bank");
    vi.advanceTimersByTime(5000);
    startTimer("redeem"); // should be ignored
    expect(timerMode.value).toBe("bank");
  });
});

// ─── State: addEntry ────────────────────────────────────────────────────────

describe("addEntry", () => {
  it("adds entries and sorts newest first", async () => {
    await addEntry("bank", 30, "first", "2024-01-01T10:00:00.000Z");
    await addEntry("bank", 15, "second", "2024-06-01T10:00:00.000Z");
    expect(entries.value.length).toBe(2);
    expect(entries.value[0].note).toBe("second");
    expect(entries.value[1].note).toBe("first");
  });

  it("sorts by timestamp (newest first)", async () => {
    await addEntry("bank", 10, "older", "2024-01-01T10:00:00.000Z");
    await addEntry("bank", 20, "newer", "2024-06-15T10:00:00.000Z");
    expect(entries.value[0].note).toBe("newer");
    expect(entries.value[1].note).toBe("older");
  });

  it("accepts a custom timestamp", async () => {
    const ts = "2024-03-15T12:00:00.000Z";
    await addEntry("bank", 45, "custom date", ts);
    expect(entries.value[0].timestamp).toBe(ts);
  });

  it("trims notes", async () => {
    await addEntry("bank", 10, "  spaces  ");
    expect(entries.value[0].note).toBe("spaces");
  });

  it("ignores empty notes", async () => {
    await addEntry("bank", 10, "   ");
    expect(entries.value[0].note).toBeUndefined();
  });

  it("ignores zero or negative minutes", async () => {
    await addEntry("bank", 0);
    await addEntry("bank", -5);
    expect(entries.value.length).toBe(0);
  });
});

// ─── State: deleteEntry ─────────────────────────────────────────────────────

describe("deleteEntry", () => {
  it("removes entry by ID", async () => {
    await addEntry("bank", 30, undefined, "2024-01-01T10:00:00.000Z");
    await addEntry("bank", 15, undefined, "2024-06-01T10:00:00.000Z");
    // Newest first: 15m at [0], 30m at [1]
    const id = entries.value[0].id;
    await deleteEntry(id);
    expect(entries.value.length).toBe(1);
    expect(entries.value[0].minutes).toBe(30);
  });
});

// ─── State: notifications ───────────────────────────────────────────────────

describe("notifications", () => {
  it("shows and auto-dismisses", () => {
    notify("test", "success");
    expect(notifications.value.length).toBe(1);
    expect(notifications.value[0].message).toBe("test");

    vi.advanceTimersByTime(4500);
    expect(notifications.value.length).toBe(0);
  });

  it("can be manually dismissed", () => {
    notify("test", "warning");
    const id = notifications.value[0].id;
    dismissNotification(id);
    expect(notifications.value.length).toBe(0);
  });
});
