import type { IndustryPreset } from '../data/presets';

/** Raw builder inputs. Empty strings fall back to generic placeholders, never to real client data. */
export interface PitchInputs {
  businessName: string;
  region: string;
  service: string;
  cta: string;
  /** Optional contact number for call/WhatsApp buttons in the generated site. */
  phone: string;
}

export type ResolvedPitch = PitchInputs;

export const EMPTY_PITCH: PitchInputs = { businessName: '', region: '', service: '', cta: '', phone: '' };

const PLACEHOLDER_BUSINESS = 'Your Business Name';
const PLACEHOLDER_REGION = 'Your City';
/** Obviously fake sample number: replace with the client's verified number. */
export const PLACEHOLDER_PHONE = '+910000000000';

export interface PitchField {
  key: keyof PitchInputs;
  label: string;
  maxLength: number;
  autoComplete: string;
}

export const PITCH_FIELDS: PitchField[] = [
  { key: 'businessName', label: 'Business Name', maxLength: 48, autoComplete: 'organization' },
  { key: 'region', label: 'City / Region', maxLength: 48, autoComplete: 'off' },
  { key: 'service', label: 'Primary Service', maxLength: 48, autoComplete: 'off' },
  { key: 'cta', label: 'CTA Label', maxLength: 32, autoComplete: 'off' },
  { key: 'phone', label: 'Phone / WhatsApp', maxLength: 20, autoComplete: 'tel' },
];

/** Placeholder shown (and used) for each field while it is empty. */
export function pitchFallbacks(preset: IndustryPreset): ResolvedPitch {
  return {
    businessName: PLACEHOLDER_BUSINESS,
    region: PLACEHOLDER_REGION,
    service: preset.serviceTags[0],
    cta: preset.cta,
    phone: PLACEHOLDER_PHONE,
  };
}

export function resolvePitch(inputs: PitchInputs, preset: IndustryPreset): ResolvedPitch {
  const fallback = pitchFallbacks(preset);
  const pick = (k: keyof PitchInputs) => (inputs[k] ?? '').trim() || fallback[k];
  return {
    businessName: pick('businessName'),
    region: pick('region'),
    service: pick('service'),
    cta: pick('cta'),
    phone: pick('phone'),
  };
}

export function isPitchInputs(v: unknown): v is PitchInputs {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  // `phone` was added later: older saved pitches without it are still valid.
  return PITCH_FIELDS.every((f) => typeof o[f.key] === 'string' || (f.key === 'phone' && o[f.key] === undefined));
}

/** Primary service first, then the preset's other services (no duplicates). */
export function serviceList(pitch: ResolvedPitch, preset: IndustryPreset): string[] {
  const rest = preset.serviceTags.filter((t) => t.toLowerCase() !== pitch.service.toLowerCase());
  return [pitch.service, ...rest].slice(0, 4);
}

// Layouts ----------------------------------------------------------------------

export type SectionId = 'hero' | 'trust' | 'showroom-quote' | 'services' | 'quote';

export type LayoutId = 'hero-trust' | 'showroom-quote' | 'full-stack';

export interface LayoutOption {
  id: LayoutId;
  name: string;
  description: string;
  sections: SectionId[];
}

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Hero + 3D stage',
  trust: 'Trust strip',
  'showroom-quote': '3D showroom + quote form',
  services: 'Services grid',
  quote: 'Quote form',
};

export const LAYOUTS: LayoutOption[] = [
  {
    id: 'hero-trust',
    name: 'Hero + Trust Strip',
    description: 'One focused screen: 3D hero, headline, CTA and a row of proof points.',
    sections: ['hero', 'trust'],
  },
  {
    id: 'showroom-quote',
    name: '3D Showroom + Quote Form',
    description: 'The showroom sits beside a short quote form so visitors can act without scrolling.',
    sections: ['showroom-quote'],
  },
  {
    id: 'full-stack',
    name: 'Full Landing Stack',
    description: 'Hero, trust strip, services grid and a closing quote form in one scrolling page.',
    sections: ['hero', 'trust', 'services', 'quote'],
  },
];

export const DEFAULT_LAYOUT_ID: LayoutId = 'hero-trust';

export const getLayout = (id: LayoutId): LayoutOption => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
