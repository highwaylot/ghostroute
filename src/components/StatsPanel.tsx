import { countUnclosed } from '../lib/htmlCheck';

type Props = {
  code: string;
  stepLabel: string;
  // One line under the editor instead of a card beside it.
  inline?: boolean;
};

export function StatsPanel({ code, stepLabel, inline }: Props) {
  const lines = code.split('\n').length;
  const chars = code.length;
  const unclosed = countUnclosed(code);

  if (inline) {
    const n = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
    return (
      <p className="fx-stats">
        {n(lines, 'line')} · {n(chars, 'character')} · <span className={unclosed ? 'err' : undefined}>{n(unclosed, 'unclosed tag')}</span>
      </p>
    );
  }

  return (
    <div className="stats">
      <div className="stat">
        <div className="stat-label">Lines</div>
        <div className="val">{lines}</div>
      </div>
      <div className="stat">
        <div className="stat-label">Characters</div>
        <div className="val">{chars}</div>
      </div>
      <div className={`stat ${unclosed === 0 ? 'ok' : 'err'}`}>
        <div className="stat-label">Unclosed tags</div>
        <div className="val">{unclosed}</div>
      </div>
      <div className="stat">
        <div className="stat-label">Route step</div>
        <div className="val">{stepLabel}</div>
      </div>
    </div>
  );
}
