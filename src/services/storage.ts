import { AppData, createEmptyAppData } from "../state/types";

/**
 * Storage service for persisting app data.
 *
 * In production (Tauri), uses the Tauri FS plugin to read/write a JSON file
 * in the app's data directory.
 *
 * In development (browser), falls back to localStorage.
 */

const STORAGE_KEY = "plustime-data";
const FILE_NAME = "plustime-data.json";

/** Detect whether we're running inside Tauri. */
function isTauri(): boolean {
  return "__TAURI_INTERNALS__" in window;
}

/** Load app data from persistent storage. */
export async function loadData(): Promise<AppData> {
  try {
    if (isTauri()) {
      const { BaseDirectory, readTextFile } = await import(
        "@tauri-apps/plugin-fs"
      );
      const content = await readTextFile(FILE_NAME, {
        baseDir: BaseDirectory.AppData,
      });
      return JSON.parse(content) as AppData;
    } else {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyAppData();
      return JSON.parse(raw) as AppData;
    }
  } catch (err) {
    // File doesn't exist yet or is unreadable — start fresh
    console.info("No existing data found, starting fresh.", err);
    return createEmptyAppData();
  }
}

/** Save app data to persistent storage. */
export async function saveData(data: AppData): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  try {
    if (isTauri()) {
      const { BaseDirectory, writeTextFile, mkdir } = await import(
        "@tauri-apps/plugin-fs"
      );
      // Ensure the AppData directory exists before writing.
      // mkdir with recursive:true is idempotent — safe to call every time.
      try {
        await mkdir("", { baseDir: BaseDirectory.AppData, recursive: true });
      } catch {
        // Directory likely already exists — ignore
      }
      await writeTextFile(FILE_NAME, json, {
        baseDir: BaseDirectory.AppData,
      });
    } else {
      localStorage.setItem(STORAGE_KEY, json);
    }
  } catch (err) {
    console.error("Failed to save data:", err);
  }
}
