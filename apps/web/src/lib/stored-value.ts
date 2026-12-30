import * as React from "react";

/**
 * A small value kept in this browser and shared by every component that shows it. When storage is
 * blocked, it simply lasts until the page is closed.
 */
export function createStoredValue<T>({
  key,
  empty,
  parse,
  readOld,
}: {
  key: string;
  empty: T;
  /** Storage can hold anything: a value that cannot be used becomes `empty`. */
  parse: (value: unknown) => T | null;
  /** Where the value was kept before, read while nothing is stored under `key`. */
  readOld?: () => string | null;
}) {
  const listeners = new Set<() => void>();
  let raw: string | null | undefined;
  let value = empty;
  /** The last value that storage refused. */
  let unsaved: string | null = null;

  function readRaw(): string | null {
    if (unsaved !== null) return unsaved;
    try {
      return localStorage.getItem(key) ?? readOld?.() ?? null;
    } catch {
      return null;
    }
  }

  function read(): T {
    const next = readRaw();
    if (next === raw) return value;
    raw = next;
    try {
      value = (next === null ? null : parse(JSON.parse(next))) ?? empty;
    } catch {
      value = empty;
    }
    return value;
  }

  function write(next: T): void {
    const text = JSON.stringify(next);
    try {
      localStorage.setItem(key, text);
      unsaved = null;
    } catch {
      unsaved = text;
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    read,
    write,
    /** `empty` while the server's HTML is taken over, the stored value right after. */
    useValue: () => React.useSyncExternalStore(subscribe, read, () => empty),
  };
}
