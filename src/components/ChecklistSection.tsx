import { RotateCcw } from 'lucide-react';
import { CHECKLIST } from '../data/checklist';
import { useLocalStorage } from '../hooks/useLocalStorage';
import SectionHeader from './SectionHeader';
import ReadinessBar, { type CheckedMap } from './ReadinessBar';

const STORAGE_KEY = 'showroomkit:qa:v1';

function isCheckedMap(v: unknown): v is CheckedMap {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'boolean');
}

export default function ChecklistSection() {
  const [checked, setChecked] = useLocalStorage<CheckedMap>(STORAGE_KEY, {}, isCheckedMap);

  const toggle = (id: string) => setChecked((c) => ({ ...c, [id]: !c[id] }));

  return (
    <section id="qa" className="section" aria-labelledby="qa-title">
      <div className="container">
        <SectionHeader
          id="qa-title"
          eyebrow="06 · QA Checklist"
          title="Demo-to-Deployment QA"
          actions={
            <button type="button" className="btn btn--ghost" onClick={() => setChecked({})}>
              <RotateCcw size={16} aria-hidden="true" />
              Reset Checklist
            </button>
          }
        >
          Twelve checks across the three places AI-assisted builds usually fail. Progress saves automatically in this
          browser.
        </SectionHeader>

        <div className="qa-layout">
          <ReadinessBar checked={checked} />
          <div className="qa-groups">
            {CHECKLIST.map((g) => (
              <fieldset key={g.id} className="card qa-group reveal">
                <legend className="sr-only">{g.title}</legend>
                <h3 aria-hidden="true">{g.title}</h3>
                <p className="muted qa-group__desc">{g.description}</p>
                <ul>
                  {g.items.map((item) => {
                    const id = `qa-${item.id}`;
                    return (
                      <li key={item.id}>
                        <label className="check" htmlFor={id}>
                          <input id={id} type="checkbox" checked={!!checked[item.id]} onChange={() => toggle(item.id)} />
                          <span className="check__box" aria-hidden="true" />
                          <span className="check__text">
                            <span className="check__label">{item.label}</span>
                            <span className="check__hint">{item.hint}</span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
