import { useSyncExternalStore } from "react";

export const CALCULATOR_HASH = "#rechner";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** Current URL fragment, so that both pages work with links and the back button. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash);
}
