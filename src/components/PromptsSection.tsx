import { Download } from 'lucide-react';
import type { IndustryPreset } from '../data/presets';
import { buildPromptsMarkdown, type ModelPrompt } from '../lib/prompts';
import { downloadTextFile } from '../lib/download';
import SectionHeader from './SectionHeader';
import PromptCard from './PromptCard';

interface Props {
  preset: IndustryPreset;
  prompts: ModelPrompt[];
  businessName: string;
}

export default function PromptsSection({ preset, prompts, businessName }: Props) {
  const downloadAll = () =>
    downloadTextFile(`showroomkit-prompts-${preset.id}.md`, buildPromptsMarkdown(preset, prompts, businessName));

  return (
    <section id="prompts" className="section" aria-labelledby="prompts-title">
      <div className="container">
        <SectionHeader
          id="prompts-title"
          eyebrow="05 · Prompt Exporter"
          title="Steered Multi-Model AI Prompts"
          actions={
            <button type="button" className="btn btn--ghost" onClick={downloadAll}>
              <Download size={16} aria-hidden="true" />
              Download All Prompts (.md)
            </button>
          }
        >
          Role-split prompts generated from the <strong>{preset.name}</strong> preset, your pitch details, layout and
          current scene settings.
          Run them in order: research, then copy, then build.
        </SectionHeader>
        <div className="prompt-grid">
          {prompts.map((p) => (
            <PromptCard key={p.id} prompt={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
