# PlusTime — Product Specification

## Overview

A personal time-balance tracker for managing flexible schedule adjustments. Log additional focus time invested in your work, and track your available balance for future schedule flexibility.

## Core Concepts

| Term | Meaning |
|------|---------|
| **Bank** | Record time you invested beyond your regular schedule |
| **Redeem** | Use accumulated balance for schedule flexibility |
| **Balance** | Net banked minus redeemed (can go negative) |

## Functional Requirements

### FR1 — Timer (Bank & Redeem)
- Start/stop timer for both banking and redeeming
- Displays elapsed time in real-time (HH:MM:SS)
- On stop, prompts to confirm and optionally add a note
- 1-minute precision (seconds displayed but stored rounded to minutes)

### FR2 — Manual Entry (Bank & Redeem)
- Input field accepting durations (e.g. `1h30m`, `45m`, `2h`)
- Optional text note per entry
- Creates a history entry with the current timestamp

### FR3 — Balance Display
- Prominent display of current net balance (e.g. "+2h 15m" or "-30m")
- Color-coded: positive = good (green), negative = debt (warning)

### FR4 — History Log
- Full chronological list of all entries
- Each entry shows: date/time, type (bank/redeem), duration, note (if any)
- Newest first

### FR5 — Countdown Timer (Redeem mode)
- When redeeming via timer, optionally shows remaining balance counting down
- Alerts when balance reaches zero (but allows continuing into negative)

### FR6 — Data Persistence
- JSON file stored in Tauri's app data directory
- Loads on startup, saves after every mutation
- Structure: `{ entries: [...], version: 1 }`

### FR7 — Negative Balance
- Balance can go below zero (borrowing against future)
- Visual indicator changes when in debt

## Non-Functional Requirements

- Single normal window (~600x500, resizable)
- No network access needed (HTTP plugin removed)
- Data stays local (no sync, no cloud)
- All UI text uses neutral "time balance" language

## UI Layout (Wireframe)

```
+-------------------------------------+
|  PlusTime                           |
+-------------------------------------+
|                                     |
|         Balance: +2h 15m            |
|                                     |
+------------------+------------------+
|  Timer           |  Manual Entry    |
|                  |                  |
|  [Bank] [Redeem] |  Duration: ___   |
|                  |  Note: ________  |
|  00:00:00        |                  |
|  [Start]         |  [+ Bank]        |
|                  |  [- Redeem]      |
+------------------+------------------+
|  History                            |
|  -----------------------------------+
|  Jun 12  +45m  Bank   "deployment"  |
|  Jun 11  -30m  Redeem               |
|  Jun 10  +1h   Bank   "review"      |
|  ...                                |
+-------------------------------------+
```

## Technology

| Layer | Choice |
|-------|--------|
| UI Framework | Preact + JSX/TSX |
| Reactivity | Preact Signals (`@preact/signals`) |
| Build Tool | Vite + `@preact/preset-vite` |
| Language | TypeScript (strict mode) |
| Styling | Plain CSS with custom properties |
| Desktop | Tauri v2 |
| Storage | JSON file via `@tauri-apps/plugin-fs` |
| Testing | Vitest with jsdom |

## Data Model

```typescript
type EntryType = "bank" | "redeem";

interface TimeEntry {
  id: string;           // ISO timestamp + random suffix
  timestamp: string;    // ISO date string
  type: EntryType;
  minutes: number;      // always positive
  note?: string;
}

interface AppData {
  version: 1;
  entries: TimeEntry[];
}
```

## Implementation Plan

### Phase 1: Foundation (State + Data Layer)
1. Define data types (`TimeEntry`, `EntryType`, `AppData`) in `src/state/types.ts`
2. Create persistence service (read/write JSON) in `src/services/storage.ts`
3. Rewrite `src/state/app-state.ts` with time-balance signals + actions
4. Write tests in `src/state/app-state.test.ts`

### Phase 2: UI Components
5. Balance display component (`src/components/balance.tsx`)
6. Timer component (`src/components/timer.tsx`)
7. Manual entry component (`src/components/manual-entry.tsx`)
8. History list component (`src/components/history.tsx`)
9. Rewire `src/app.tsx` layout
10. Update toolbar with "PlusTime" branding

### Phase 3: Styling & Cleanup
11. Update CSS styles (`src/styles/index.css`)
12. Remove unused counter component and HTTP service

### Phase 4: Tauri Configuration
13. Update `tauri.conf.json` (name, window size)
14. Add `tauri-plugin-fs` to Rust dependencies
15. Register FS plugin, remove HTTP plugin
16. Update capabilities for filesystem access

### Phase 5: Package & Verify
17. Update `package.json` (name, deps)
18. Run tests and build, fix any issues
