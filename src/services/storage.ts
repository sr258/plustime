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
      const { BaseDirectory, readTextFile, exists } = await import(
        "@tauri-apps/plugin-fs"
      );
      const fileExists = await exists(FILE_NAME, {
        baseDir: BaseDirectory.AppData,
      });
      if (!fileExists) return createEmptyAppData();
      const content = await readTextFile(FILE_NAME, {
        baseDir: BaseDirectory.AppData,
      });
      return JSON.parse(content) as AppData;
    } else {
      // Dev fallback: localStorage
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyAppData();
      return JSON.parse(raw) as AppData;
    }
  } catch (err) {
    console.error("Failed to load data, starting fresh:", err);
    return createEmptyAppData();
  }
}

/** Save app data to persistent storage. */
export async function saveData(data: AppData): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  try {
    if (isTauri()) {
      const { BaseDirectory, writeTextFile, mkdir, exists } = await import(
        "@tauri-apps/plugin-fs"
      );
      // Ensure app data directory exists
      const dirExists = await exists("", { baseDir: BaseDirectory.AppData });
      if (!dirExists) {
        await mkdir("", { baseDir: BaseDirectory.AppData, recursive: true });
      }
      await writeTextFile(FILE_NAME, json, {
        baseDir: BaseDirectory.AppData,
      });
    } else {
      // Dev fallback: localStorage
      localStorage.setItem(STORAGE_KEY, json);
    }
  } catch (err) {
    console.error("Failed to save data:", err);
  }
}
