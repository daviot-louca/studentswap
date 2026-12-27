import { useSyncExternalStore } from "react";

// Même seuil que « lg » dans Tailwind
const QUERY = "(min-width: 1024px)";

const subscribe = (onChange) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);

  return () => media.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(QUERY).matches;

export function useIsDesktop() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
