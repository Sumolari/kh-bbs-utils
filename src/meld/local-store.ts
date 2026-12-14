import { useSyncExternalStore } from "react";

// A value in localStorage that all components and all browser tabs share. The server cannot read
// localStorage, so the server HTML and the hydration render use the fallback; React then renders
// again with the saved value.
export function createLocalStore<T>(
  key: string,
  parse: (value: unknown) => T | null,
  fallback: T,
) {
  let cached: T | undefined;
  const listeners = new Set<() => void>();

  function read(): T {
    try {
      const raw = window.localStorage.getItem(key);
      return (raw && parse(JSON.parse(raw))) || fallback;
    } catch {
      return fallback;
    }
  }

  function getSnapshot() {
    cached ??= read();
    return cached;
  }

  function getServerSnapshot() {
    return fallback;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      cached = undefined;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function set(update: (value: T) => T) {
    cached = update(getSnapshot());
    window.localStorage.setItem(key, JSON.stringify(cached));
    for (const listener of listeners) listener();
  }

  return { set, subscribe, getSnapshot, getServerSnapshot };
}

type LocalStore<T> = ReturnType<typeof createLocalStore<T>>;

export function useLocalStore<T>(store: LocalStore<T>) {
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
}
