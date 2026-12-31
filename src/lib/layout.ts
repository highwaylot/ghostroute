import { useSyncExternalStore } from 'react';

// Which arrangement the course workspace uses. "classic" is the original;
// "focus" puts the step, the editor and the output side by side. Saved like
// every other preference.
export type Layout = 'classic' | 'focus';

const LAYOUT_KEY = 'tagsmiths-layout';
const listeners = new Set<() => void>();
let current: Layout | null = null;

export function savedLayout(): Layout {
  if (current) return current;
  try {
    current = localStorage.getItem(LAYOUT_KEY) === 'focus' ? 'focus' : 'classic';
  } catch {
    current = 'classic';
  }
  return current;
}

export function setLayout(next: Layout): void {
  current = next;
  try {
    if (next === 'focus') localStorage.setItem(LAYOUT_KEY, next);
    else localStorage.removeItem(LAYOUT_KEY);
  } catch {
    // storage unavailable: the choice lasts for this page only
  }
  listeners.forEach((l) => l());
}

export function useLayout(): Layout {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    savedLayout,
    () => 'classic',
  );
}
