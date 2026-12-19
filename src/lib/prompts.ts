import { CHECKLIST } from '../data/checklist';
import type { IndustryPreset } from '../data/presets';
import { effectiveFogDensity, getWeather, hasFog, hasSnow, type SceneSettings } from './sceneConfig';
import { toApprovalJSON, type BuildContext } from './handoff';
import { SECTION_LABELS, serviceList } from './pitch';

export type ModelId = 'gemini' | 'chatgpt' | 'claude-code';

export interface ModelPrompt {
  id: ModelId;
  model: string;
  role: string;
  focus: string[];
  text: string;
}

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
/** "a" or "an" followed by the lower-cased noun phrase. */
const withArticle = (phrase: string) => {
  const lower = phrase.toLowerCase();
  return (/^[aeiou]/.test(lower) ? 'an ' : 'a ') + lower;
};

function sceneSummary(s: SceneSettings): string {
  const weather = getWeather(s.weather).label;
  return [
    `accent ${s.accent.toUpperCase()}`,
    `weather "${weather}"`,
    `fog density ${effectiveFogDensity(s).toFixed(3)}`,
    ...(hasFog(s.weather) ? [`mist depth ${Math.round(s.fogDepth * 100)}%`] : []),
    ...(hasSnow(s.weather) ? [`snow density ${Math.round(s.snowDensity * 100)}% at ${s.snowSpeed.toFixed(2)}× speed`] : []),
    `glass opacity ${Math.round(s.glassOpacity * 100)}%`,
    `surface sheen ${Math.round(s.sheen * 100)}%`,
    `parallax intensity ${Math.round(s.parallax * 100)}%`,
    `${s.particleCount} ambient particles`,
  ].join(', ');
}

const layoutSummary = (ctx: BuildContext) =>
  `${ctx.layout.name} (${ctx.layout.sections.map((id) => SECTION_LABELS[id]).join(' → ')})`;

function buildGeminiPrompt(ctx: BuildContext): string {
  const { preset: p, settings: s, pitch } = ctx;
  return `ROLE: You are a research analyst preparing a website brief for ${withArticle(p.name)} business.

CONTEXT
- Business: ${pitch.businessName} (placeholder until the client confirms)
- Business type: ${p.name}
- Service area: ${pitch.region}
- Primary service: ${pitch.service}
- Primary audience: ${p.audience}
- Core services: ${serviceList(pitch, p).join(', ')}
- Draft trust signals: ${p.trustSignals.join(', ')}
- Planned experience: an interactive 3D showroom (${sceneSummary(s)}) in a ${layoutSummary(ctx)} layout.

TASKS
1. Research synthesis: Summarize what this audience in ${pitch.region} typically worries about before contacting ${withArticle(p.shortName)} provider about ${pitch.service.toLowerCase()}. Group concerns into cost, risk, timing and credibility.
2. Customer trust signals: Rank the trust signals above by likely impact, propose up to 5 more that a small local business can realistically prove, and note what evidence the owner must supply for each (licence, photo, review, certificate).
3. User flow: Map the path from first visit to "${pitch.cta}". List each step, the question the visitor has at that step, and the page element that answers it. Flag where a 3D showroom helps and where it could distract.

CONSTRAINTS
- Do not invent statistics, review counts or business names. Mark anything that needs owner verification as [VERIFY].
- Keep the output scannable: headings, short bullets, one table for the user flow.

OUTPUT: A markdown brief titled "Research Brief — ${pitch.businessName}" that I can hand to a copywriter and a developer.`;
}

function buildChatGPTPrompt(ctx: BuildContext): string {
  const { preset: p, settings: s, pitch } = ctx;
  return `ROLE: You are a brand strategist and conversion copywriter for high-trust local service businesses.

INPUT
- Business: ${pitch.businessName}, serving ${pitch.region}
- Business type: ${p.name}
- Primary service: ${pitch.service}
- Audience: ${p.audience}
- Working headline: "${p.headline}"
- Working subcopy: "${p.subcopy}"
- Primary CTA: "${pitch.cta}"
- Services: ${serviceList(pitch, p).join(', ')}
- Trust signals to feature: ${p.trustSignals.join(', ')}
- Visual mood: dark glassmorphic studio, accent ${s.accent.toUpperCase()}, interactive 3D showroom with "${getWeather(s.weather).label}" atmosphere.
- Page structure: ${layoutSummary(ctx)}

TASKS
1. Brand positioning: Write a one-sentence positioning statement and three differentiators that a small local team can actually back up.
2. Credibility copy: Give 3 alternative hero headlines (max 9 words) and subcopy (max 28 words) for each. Write micro-copy for each trust signal pill (max 5 words) and a one-line proof caption for each.
3. Section copy: For each section of the page structure above, give the H2, a 1–2 sentence intro, and the content the owner must provide. Then suggest which extra sections (proof gallery, process, FAQ) would earn their place.

CONSTRAINTS
- Plain, specific language. No clichés like "world-class", "one-stop shop" or "unparalleled".
- Never invent reviews, numbers, awards or addresses. Use [CLIENT TO PROVIDE] placeholders instead.
- Tone: confident, local, human. Write as if the owner would say it to a customer face to face.

OUTPUT: Markdown with clear headings so each block can be pasted straight into the build.`;
}

function buildClaudeCodePrompt(ctx: BuildContext): string {
  const { preset: p, pitch } = ctx;
  const qa = CHECKLIST.map((g) => `${g.title}:\n${list(g.items.map((i) => `${i.label}: ${i.hint}`))}`).join('\n\n');

  return `ROLE: You are a senior front-end engineer building a production website for ${withArticle(p.name)} business.

START IN PLAN MODE. Before writing any code, propose the file structure, component boundaries and animation plan, and wait for my approval.

STACK
Vite + React + TypeScript, Three.js, GSAP with ScrollTrigger, plain modular CSS. 100% client-side, no paid APIs, no heavy external assets.

ARCHITECTURE (multi-file)
- src/three/ — one imperative scene class (init, update(settings), dispose) kept out of React render.
- src/components/ — one component per section of the approved layout: ${layoutSummary(ctx)}.
- src/data/ — all copy and service data in typed modules so content edits never touch layout code.
- src/styles/ — design tokens (CSS custom properties) + component styles.

3D HERO REQUIREMENTS
- Floating glassmorphic monolith / card cluster with exponential fog, drifting particles and accent rim lighting.
- Atmosphere mode "${getWeather(ctx.settings.weather).label}": implement fog mist bank and/or snowfall exactly as the approval JSON specifies; snow and mist stay static under reduced motion.
- Pointer-driven parallax tilt (lerped, clamped). Pixel ratio capped at 2.
- GSAP ScrollTrigger scrubs the camera from the hero framing into a scroll-preview framing as the visitor scrolls.
- Pause rendering when off-screen or the tab is hidden.
- On unmount: cancel the RAF, kill tweens and ScrollTriggers, dispose every geometry, material and texture, then the renderer.
- If WebGL is unavailable, render a designed static fallback with the same copy.
- Respect prefers-reduced-motion: no idle animation, no scrubbed camera, instant transitions.

CONTENT
- Business: ${pitch.businessName} · ${pitch.region} (confirm with the client before launch)
- Headline: "${p.headline}"
- Subcopy: "${p.subcopy}"
- CTA: "${pitch.cta}"
- Services (primary first): ${serviceList(pitch, p).join(', ')}
- Trust signals: ${p.trustSignals.join(', ')}

APPROVAL JSON (exported from ShowroomKit 3D; treat as the source of truth for content, layout, theme and scene values)
\`\`\`json
${toApprovalJSON(ctx)}
\`\`\`

QA GUARDRAILS (acceptance criteria; report pass/fail for each before calling the work done)
${qa}

WORKING RULES
- Work in small steps; after each step run \`npm run build\` and fix every TypeScript and bundling error.
- Do not invent business names, phone numbers, addresses, reviews or metrics; use clearly marked placeholders.
- Do not add dependencies beyond the stack above without asking.
- Leave no dead buttons, unused files or console errors.`;
}

export function buildPrompts(ctx: BuildContext): ModelPrompt[] {
  return [
    {
      id: 'gemini',
      model: 'Gemini',
      role: 'Research & user flow',
      focus: ['Research synthesis', 'Customer trust signals', 'User flow'],
      text: buildGeminiPrompt(ctx),
    },
    {
      id: 'chatgpt',
      model: 'ChatGPT',
      role: 'Positioning & copy',
      focus: ['Brand positioning', 'Credibility copy', 'Section outlines'],
      text: buildChatGPTPrompt(ctx),
    },
    {
      id: 'claude-code',
      model: 'Claude Code',
      role: 'Architecture & build',
      focus: ['Multi-file architecture', 'Three.js + ScrollTrigger', 'Plan mode & QA guardrails'],
      text: buildClaudeCodePrompt(ctx),
    },
  ];
}

export function buildPromptsMarkdown(p: IndustryPreset, prompts: ModelPrompt[], businessName: string): string {
  const body = prompts
    .map((m) => `## ${m.model} — ${m.role}\n\nFocus: ${m.focus.join(' · ')}\n\n\`\`\`text\n${m.text}\n\`\`\``)
    .join('\n\n---\n\n');
  return `# ShowroomKit 3D — Multi-Model Prompt Pack\n\n**Business:** ${businessName}  \n**Preset:** ${p.name}\n\nRun these in order: Gemini (research) → ChatGPT (copy) → Claude Code (build). Paste the earlier outputs into the next model's context.\n\n${body}\n\n---\n\nGenerated with ShowroomKit 3D: https://cybersingh.in\n`;
}
