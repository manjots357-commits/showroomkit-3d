import { Check, Copy } from 'lucide-react';
import type { ModelPrompt } from '../lib/prompts';
import { useCopyFeedback } from '../hooks/useCopyFeedback';

export default function PromptCard({ prompt }: { prompt: ModelPrompt }) {
  const { status, copy } = useCopyFeedback();
  const headingId = `prompt-${prompt.id}`;

  return (
    <article className="card prompt-card reveal" aria-labelledby={headingId}>
      <header className="prompt-card__head">
        <div>
          <h3 id={headingId}>{prompt.model}</h3>
          <p className="muted">{prompt.role}</p>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => copy(prompt.text)}>
          {status === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {status === 'copied' ? 'Copied!' : status === 'error' ? 'Copy failed' : 'Copy Prompt'}
        </button>
      </header>
      <ul className="tag-list">
        {prompt.focus.map((f) => (
          <li key={f} className="tag">
            {f}
          </li>
        ))}
      </ul>
      <pre className="prompt-card__body" tabIndex={0} aria-label={`${prompt.model} prompt text`}>
        {prompt.text}
      </pre>
      <p className="sr-only" aria-live="polite">
        {status === 'copied' ? `${prompt.model} prompt copied to clipboard` : ''}
      </p>
    </article>
  );
}
