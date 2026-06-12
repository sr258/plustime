# AI TOOL GUIDANCE

This file provides guidance when working with code in this repository.

## Technology Stack

This is a boilerplate Tauri v2 desktop application using Preact.

| Layer | Choice |
|-------|--------|
| UI Framework | Preact + JSX/TSX |
| Reactivity | Preact Signals (`@preact/signals`) |
| Build Tool | Vite + `@preact/preset-vite` |
| Language | TypeScript (strict mode, ES2022) |
| Styling | Plain CSS with custom properties |
| HTTP (production) | `@tauri-apps/plugin-http` (Rust-side, bypasses CORS) |
| HTTP (development) | `fetch()` via Vite dev server (proxy configurable) |
| Desktop Packaging | Tauri v2 |
| Testing | Vitest with jsdom |
| Package Manager | npm |
| CI | GitHub Actions (test + multi-platform build) |

## Development Commands

### Running the Application
```bash
npm run dev              # Start Vite dev server (http://localhost:5173)
```

### Building for Production
```bash
npm run build            # TypeScript check + Vite production build (outputs to dist/)
npx tauri build          # Build Tauri desktop app (calls npm run build internally)
```

### Testing
```bash
npm test                 # Run all tests (vitest run)
npm run test:watch       # Run tests in watch mode (vitest)
```

### Tauri Desktop App
```bash
npx tauri dev            # Start Tauri dev window (starts Vite dev server automatically)
npx tauri build          # Build production desktop app
```

## Project Structure

```
├── index.html                    # Vite entry HTML (<div id="app">)
├── package.json                  # npm config, scripts, dependencies
├── tsconfig.json                 # TypeScript strict config (JSX for Preact)
├── vite.config.ts                # Preact preset, dev proxy, test config
├── .github/workflows/ci.yml      # CI: test + multi-platform Tauri build
├── src/
│   ├── main.tsx                  # Entry point: renders <App /> into #app
│   ├── app.tsx                   # Root component: assembles all UI pieces
│   ├── components/
│   │   ├── toolbar.tsx           # Top bar with app title
│   │   ├── counter.tsx           # Example counter using Signals
│   │   └── notifications.tsx     # Toast notification system
│   ├── services/
│   │   └── http.ts              # HTTP abstraction (Tauri plugin vs fetch)
│   ├── state/
│   │   ├── app-state.ts         # Preact Signals: all app state + actions
│   │   └── app-state.test.ts    # Example tests for state logic
│   └── styles/
│       └── index.css            # Global styles, CSS custom properties
├── src-tauri/                    # Tauri v2 Rust backend
│   ├── src/
│   │   ├── lib.rs               # Registers HTTP plugin
│   │   └── main.rs              # Tauri entry point
│   ├── Cargo.toml               # Rust dependencies
│   ├── tauri.conf.json          # App config: window, build commands
│   ├── capabilities/
│   │   └── default.json         # Tauri v2 capability: allow HTTPS requests
│   └── build.rs                 # Tauri build script
└── LICENSE.md
```

## Architecture

### Key Patterns

1. **Signal-based State**: All mutable state lives in `state/app-state.ts` as Preact Signals. Components are reactive and re-render only when the signals they read change.

2. **Pure Computation**: Use `computed()` signals for derived state. Keep business logic in pure functions that are easy to test independently.

3. **HTTP Abstraction**: `services/http.ts` detects Tauri vs browser at runtime. In dev, requests go through Vite's proxy (configurable in `vite.config.ts`). In production, Tauri's Rust HTTP plugin bypasses CORS.

4. **Component Structure**: Components are simple Preact functional components. They read signals directly and call action functions from `app-state.ts` to trigger state changes.

### Data Flow

1. User interacts with a component
2. Component calls an action function from `state/app-state.ts`
3. Action updates signal values
4. Preact automatically re-renders components that read the changed signals

## CSS Custom Properties

The app uses `--app-*` custom properties (defined in `styles/index.css`):

| Variable | Purpose |
|----------|---------|
| `--app-primary` | Primary color (#1676f3) |
| `--app-warning` | Warning color (#f0a030) |
| `--app-error` | Error color (#e53935) |
| `--app-success-text` | Success text color (#2e7d32) |
| `--app-contrast-*` | Contrast/border colors |
| `--app-text-secondary` | Secondary text color |

## Conventions

- **Code** (variable names, comments, documentation, commit messages) must be in **English**.
- Tests go alongside the code they test with a `.test.ts` suffix.
- State management is centralized in `state/app-state.ts`.
- CSS uses BEM-like flat class names (no nesting libraries).
