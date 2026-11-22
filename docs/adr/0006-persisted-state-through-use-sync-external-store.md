# 0006. Persisted state goes through useSyncExternalStore with stable snapshots

Status: Accepted

## Context

The toolbelt remembers settings, window positions and tool state in `localStorage`, under a `storageKey` prefix. It's server-rendered inside apps that hydrate, and many hooks read the same keys at once. Storage can be blocked (private modes, sandboxed frames) or full.

## Decision

- `usePersistedState` and `useWindowSize` are built on `useSyncExternalStore`. Snapshots keep their identity until the underlying value changes, as `useSyncExternalStore` requires. Every hook reading a key shares one parsed value per stored string through a module-level cache. `useWindowSize` returns the same object until the window resizes.
- The server and hydration render use the fallback (`null` for sizes), so the markup matches. The stored value takes over after hydration. The first fallback a hook is given is the one used, so an inline literal doesn't produce a new snapshot on each render.
- Blocked storage acts as if nothing was stored. Values live in memory for the session, and `clearPersistedState` clears what it can.
- A stored string that isn't valid JSON falls back to the default. There is no shape check, so a value from an older, still-valid shape is returned as is.
- The site's own "mode after hydration" hooks (`useThemeMode` in the demo, `useMode` in the playground) follow the same rule: next-themes knows the theme while hydrating, but the server didn't, so the mode is only read after hydration.
- The Viewport frame is saved on every move while a grip is dragged, so the bar's readout follows the drag.

## Consequences

- When storage is full but the key already holds a stored string, the in-memory fallback is missed on the next read and the new value is lost straight away. See the `tech debt` issue on `usePersistedState`.
- Persisting during a drag writes to `localStorage` and fires a storage event on every pointer move.

## Where

`registry/toolbelt/state/use-persisted-state.ts`, `registry/toolbelt/state/use-window-size.ts`, `registry/toolbelt/tools/viewport.tsx`, `app/demo/demo-toolbelt.tsx`, `app/playground/playground.tsx`.
