const SOLVED_KEY = 'tagsmiths-puzzles-solved';

export function loadSolvedPuzzles(): Set<string> {
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

export function markPuzzleSolved(id: string) {
  try {
    const solved = loadSolvedPuzzles();
    solved.add(id);
    localStorage.setItem(SOLVED_KEY, JSON.stringify([...solved]));
  } catch {
    // storage unavailable — nothing to do
  }
}

// Forget a specific set of puzzles (one track's worth) and nothing else.
export function clearSolvedPuzzles(ids: Iterable<string>) {
  try {
    const solved = loadSolvedPuzzles();
    for (const id of ids) solved.delete(id);
    localStorage.setItem(SOLVED_KEY, JSON.stringify([...solved]));
  } catch {
    // storage unavailable — nothing to do
  }
}
