import { useSyncExternalStore } from "react";
import { readJSON, writeJSON } from "@/lib/storage";

/** A small localStorage-backed list shared by every component that uses it. */
function createStore(key: string, max: number) {
  let value: string[] = readJSON<string[]>(key, []);
  const listeners = new Set<() => void>();
  const set = (next: string[]) => {
    value = next.slice(0, max);
    writeJSON(key, value);
    listeners.forEach((l) => l());
  };
  window.addEventListener("storage", (e) => {
    if (e.key === `aiverse:${key}`) {
      value = readJSON<string[]>(key, []);
      listeners.forEach((l) => l());
    }
  });
  return {
    get: () => value,
    subscribe: (l: () => void) => (listeners.add(l), () => listeners.delete(l)),
    set,
  };
}

const bookmarkStore = createStore("bookmarks", 500);
const recentStore = createStore("recent", 8);

export function useBookmarks() {
  const list = useSyncExternalStore(bookmarkStore.subscribe, bookmarkStore.get);
  return {
    bookmarks: list,
    isBookmarked: (k: string) => list.includes(k),
    toggle: (k: string) => bookmarkStore.set(list.includes(k) ? list.filter((x) => x !== k) : [k, ...list]),
    remove: (k: string) => bookmarkStore.set(list.filter((x) => x !== k)),
  };
}

export function useRecent() {
  const list = useSyncExternalStore(recentStore.subscribe, recentStore.get);
  return {
    recent: list,
    push: (k: string) => recentStore.set([k, ...recentStore.get().filter((x) => x !== k)]),
    clear: () => recentStore.set([]),
  };
}
