import { useSyncExternalStore } from "react";

const KEY = "bacflow-hide-nova";
const EVENT = "bacflow-helper-visibility";

export function helperVisible() {
  try { return localStorage.getItem(KEY) !== "1"; } catch { return true; }
}

export function setHelperVisible(visible: boolean) {
  try { localStorage.setItem(KEY, visible ? "0" : "1"); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useHelperVisible() {
  return useSyncExternalStore(subscribe, helperVisible, () => true);
}