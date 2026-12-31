import type { Step } from '../data/steps';
import type { Chapter } from '../data/chapters';

type Props = {
  course: [subject: string, name: string];
  steps: Step[];
  chapters: Chapter[];
  current: number;
  onSelect: (index: number) => void;
};

// The focus layout's header: where you are, and a bar with one segment per
// step. Finished segments are buttons, so earlier steps stay reachable the
// way they are from the classic layout's track.
export function RouteProgress({ course, steps, chapters, current, onSelect }: Props) {
  const at = Math.min(current, steps.length - 1);
  const chapter = chapters.findIndex((c) => c.id === steps[at].chapter) + 1;
  return (
    <div className="fx-progress">
      <div className="fx-progress-head">
        <span>
          <b>{course[0]}</b> <span aria-hidden="true">/</span> {course[1]}
        </span>
        <span>
          Chapter {chapter} of {chapters.length} · Step {at + 1} of {steps.length}
        </span>
      </div>
      <ol className="fx-steps" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={s.tag} className={i > 0 && s.chapter !== steps[i - 1].chapter ? 'fx-new-chapter' : undefined}>
            <button
              className={`fx-step ${i <= current ? 'reached' : ''}`}
              disabled={i > current}
              aria-current={i === at ? 'step' : undefined}
              aria-label={`Step ${i + 1}: ${s.tag}`}
              title={`${i + 1}. ${s.tag}`}
              onClick={() => onSelect(i)}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}
