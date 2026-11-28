# 0006. Persisted state goes through useSyncExternalStore with stable snapshots

Status: Accepted

## Context

The toolbelt remembers settings, window positions and tool state in `localStorage`, under a `storageKey` prefix. It lives inside apps that render on the server and hydrate, and many hooks read the same keys at once. Storage can be blocked (private modes, sandboxed frames) or full.

## Decision

- `usePersistedState` and `useWindowSize` are built on `useSyncExternalStore`. Snapshots keep their identity until the underlying value changes, as `useSyncExternalStore` requires. Every hook reading a key shares one parsed value per stored string through a module-level cache. `useWindowSize` returns the same object until the window resizes.
- The server and hydration render use the fallback (`null` for sizes), so the markup matches. The stored value takes over after hydration. The first fallback a hook is given is the one used, so an inline literal doesn't produce a new snapshot on each render.
- Blocked storage acts as if nothing was stored. Values live in memory for the session, and `clearPersistedState` clears what it can.
- A write that storage refuses (blocked or full) is kept in memory against the string storage holds for the key at that moment, which is `null` when blocked. Reads return it for the rest of the session, until that string changes, for example when another tab writes the key. `clearPersistedState` forgets it.
- A stored string that isn't valid JSON falls back to the default. There is no shape check, so a value from an older, still-valid shape is returned as is.
- The site's own "mode after hydration" hooks (`useThemeMode` in the demo, `useMode` in the playground) follow the same rule: next-themes knows the theme while hydrating, but the server didn't, so the mode is only read after hydration.
- The Viewport frame is saved on every move while a grip is dragged, so the bar's readout follows the drag.

## Consequences

- A write refused because storage is full doesn't survive a reload. After reloading, the older stored string is read again.
- Persisting during a drag writes to `localStorage` and fires a storage event on every pointer move.

## Where

`registry/toolbelt/state/use-persisted-state.ts`, `registry/toolbelt/state/use-window-size.ts`, `registry/toolbelt/tools/viewport.tsx`, `app/demo/demo-toolbelt.tsx`, `app/playground/playground.tsx`.
