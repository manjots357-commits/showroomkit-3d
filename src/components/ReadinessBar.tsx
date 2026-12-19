import { CHECKLIST, CHECKLIST_TOTAL } from '../data/checklist';

export type CheckedMap = Record<string, boolean>;

function status(pct: number): { label: string; tone: 'low' | 'mid' | 'high' } {
  if (pct === 100) return { label: 'Deployment-ready', tone: 'high' };
  if (pct >= 60) return { label: 'Getting close', tone: 'mid' };
  return { label: 'Not ready yet', tone: 'low' };
}

export default function ReadinessBar({ checked }: { checked: CheckedMap }) {
  const done = CHECKLIST.reduce((n, g) => n + g.items.filter((i) => checked[i.id]).length, 0);
  const pct = Math.round((done / CHECKLIST_TOTAL) * 100);
  const s = status(pct);

  return (
    <div className="card readiness reveal">
      <div className="readiness__top">
        <div>
          <p className="eyebrow">Readiness score</p>
          <p className="readiness__pct">
            {pct}
            <span>%</span>
          </p>
        </div>
        <span className={`status status--${s.tone}`}>{s.label}</span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label="Deployment readiness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct}% · ${done} of ${CHECKLIST_TOTAL} checks · ${s.label}`}
      >
        <div className="progress__fill" style={{ width: `${pct}%` }} />
      </div>
      <ul className="breakdown">
        {CHECKLIST.map((g) => {
          const n = g.items.filter((i) => checked[i.id]).length;
          return (
            <li key={g.id}>
              <div className="breakdown__row">
                <span>{g.title}</span>
                <span className="muted">
                  {n}/{g.items.length}
                </span>
              </div>
              <div className="progress progress--sm" aria-hidden="true">
                <div className="progress__fill" style={{ width: `${(n / g.items.length) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
