import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

// Saved only when someone uses the switch. The older 'tagsmiths-theme' key
// was written on every visit, so it cannot tell a choice from a default.
const THEME_KEY = 'tagsmiths-theme-choice';

// Dark is the site's own look (the landing pages are dark in either theme),
// so it is the default; light is one click away and remembered.
function loadTheme(): Theme {
  try {
    if (localStorage.getItem(THEME_KEY) === 'light') return 'light';
  } catch {
    // storage unavailable (private window, etc.): use the default
  }
  return 'dark';
}

type ThemeContextValue = { theme: Theme; toggleTheme: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);

// A single source of truth for the current theme, provided once at the
// app root — needed because several CodeEditor instances can be mounted
// at the same time (puzzle pane and project pane both stay mounted even
// when collapsed), and each one needs the same answer to "light or
// dark," not its own independent read of localStorage.
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(loadTheme);

  // Layout effect, not a regular one — sets the attribute before the
  // browser paints, so entering the app doesn't flash light-then-dark
  // (or vice versa) for a frame.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.setAttribute('data-theme', theme);
    // Two frames: the new colors paint with transitions off, then they come
    // back for ordinary hovers.
    const id = requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage unavailable: the choice lasts for this page only
    }
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
