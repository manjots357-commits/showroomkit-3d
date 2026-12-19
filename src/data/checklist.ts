export interface ChecklistItem {
  id: string;
  label: string;
  hint: string;
}

export interface ChecklistGroup {
  id: 'context-drift' | 'generic-messaging' | 'template-ux';
  title: string;
  description: string;
  items: ChecklistItem[];
}

export const CHECKLIST: ChecklistGroup[] = [
  {
    id: 'context-drift',
    title: 'Context Drift',
    description: 'Where the AI-built demo slowly stops matching the approved design.',
    items: [
      { id: 'cd-layout', label: 'Layout consistency', hint: 'Spacing, grid and section order match the approved demo on every page.' },
      { id: 'cd-timing', label: 'Animation timing', hint: 'GSAP / ScrollTrigger durations and easing feel the same across sections.' },
      { id: 'cd-breakpoints', label: 'Responsive breakpoints', hint: 'Checked at 360px, 768px, 1024px and 1440px with no overflow or clipped text.' },
      { id: 'cd-webgl', label: 'WebGL fallback', hint: 'A designed static fallback appears when WebGL is unavailable, and the scene is disposed on route change.' },
    ],
  },
  {
    id: 'generic-messaging',
    title: 'Generic Messaging',
    description: 'Where the copy sounds like it could belong to any business.',
    items: [
      { id: 'gm-proof', label: 'Real local proof points', hint: 'Licences, service areas, reviews and project photos come from the client, not placeholders.' },
      { id: 'gm-cta', label: 'Clear primary CTA', hint: 'One obvious next step above the fold, repeated at natural decision points.' },
      { id: 'gm-specific', label: 'Service specificity', hint: 'Services are named the way the client\'s customers search for them.' },
      { id: 'gm-tone', label: 'Human-edited tone', hint: 'Every AI-drafted line was read aloud and edited by a person.' },
    ],
  },
  {
    id: 'template-ux',
    title: 'Template UX',
    description: 'Where the site still feels like a theme instead of a brand.',
    items: [
      { id: 'tu-depth', label: 'Visual depth', hint: '3D, lighting and layering support the content instead of decorating it.' },
      { id: 'tu-type', label: 'Typography hierarchy', hint: 'Clear H1 → H3 scale, readable line length, consistent weights.' },
      { id: 'tu-speed', label: 'Loading speed', hint: 'Heavy 3D code is code-split, images are compressed, and first paint is not blocked by WebGL.' },
      { id: 'tu-a11y', label: 'Keyboard & contrast readability', hint: 'All controls reachable by keyboard with visible focus; text meets WCAG AA contrast.' },
    ],
  },
];

export const CHECKLIST_TOTAL = CHECKLIST.reduce((sum, g) => sum + g.items.length, 0);
