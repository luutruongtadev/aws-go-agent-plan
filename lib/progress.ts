"use client";

import { useSyncExternalStore } from "react";

type State = Record<string, boolean | string>;

const STORAGE_KEY = "aws-go-agent-study:v1";
const EMPTY: State = {};
let cache: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as State;
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: State) {
  cache = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    state,
    done: (k: string) => state[k] === true,
    toggle: (k: string) => write({ ...read(), [k]: !read()[k] }),
    note: (k: string) => (typeof state[k] === "string" ? (state[k] as string) : ""),
    setNote: (k: string, v: string) => write({ ...read(), [k]: v }),
    count: (keys: string[]) => keys.filter((k) => state[k] === true).length,
    exportJSON: () => JSON.stringify(read(), null, 2),
    importJSON: (raw: string) => write(JSON.parse(raw) as State),
    reset: () => write({}),
  };
}
