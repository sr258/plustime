/**
 * HTTP abstraction layer.
 *
 * Automatically chooses the right transport:
 * - In Tauri (production): uses @tauri-apps/plugin-http (Rust-side, bypasses CORS)
 * - In browser (development): uses native fetch()
 */

const REQUEST_TIMEOUT_MS = 30_000;

/**
 * Options for an HTTP request.
 */
export interface HttpRequestOptions {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: string;
}

/**
 * Response from an HTTP request.
 */
export interface HttpResponse {
  status: number;
  body: string;
  headers: Record<string, string>;
}

/**
 * Detects whether we are running inside a Tauri webview.
 */
export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/**
 * Wraps a promise with a timeout.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Request timed out after ${ms}ms`)),
      ms
    );
    promise.then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); },
    );
  });
}

/**
 * Sends an HTTP request using the appropriate transport.
 */
export async function httpRequest(
  options: HttpRequestOptions
): Promise<HttpResponse> {
  return isTauri()
    ? tauriFetch(options)
    : browserFetch(options);
}

/**
 * Tauri transport: uses the Tauri HTTP plugin (bypasses CORS).
 */
async function tauriFetch(options: HttpRequestOptions): Promise<HttpResponse> {
  const { fetch: tauriFetchFn } = await import("@tauri-apps/plugin-http");

  const response = await withTimeout(
    tauriFetchFn(options.url, {
      method: options.method,
      headers: options.headers,
      body: options.body,
      connectTimeout: REQUEST_TIMEOUT_MS,
    }),
    REQUEST_TIMEOUT_MS
  );

  const body = await withTimeout(response.text(), REQUEST_TIMEOUT_MS);

  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return { status: response.status, body, headers };
}

/**
 * Browser transport: uses native fetch().
 * In development, configure Vite's proxy for cross-origin requests.
 */
async function browserFetch(options: HttpRequestOptions): Promise<HttpResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(options.url, {
      method: options.method,
      headers: options.headers,
      body: options.body,
      signal: controller.signal,
    });

    const body = await response.text();

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return { status: response.status, body, headers };
  } finally {
    clearTimeout(timeoutId);
  }
}
