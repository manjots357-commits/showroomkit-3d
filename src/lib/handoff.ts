import type { IndustryPreset } from '../data/presets';
import { CHECKLIST } from '../data/checklist';
import { getWeather, THEME, toSceneConfig, type CameraState, type SceneSettings } from './sceneConfig';
import { serviceList, type LayoutOption, type ResolvedPitch } from './pitch';

/** Everything the exporters need: one object, so prompts, code and approval JSON never drift apart. */
export interface BuildContext {
  preset: IndustryPreset;
  settings: SceneSettings;
  camera: CameraState;
  pitch: ResolvedPitch;
  layout: LayoutOption;
}

/** Site content + design values baked into the generated starter files. */
export function toSiteConfig(ctx: BuildContext) {
  const { preset, settings, camera, pitch, layout } = ctx;
  return {
    business: {
      name: pitch.businessName,
      region: pitch.region,
      primaryService: pitch.service,
      industry: preset.name,
    },
    copy: {
      headline: preset.headline,
      subcopy: preset.subcopy,
      cta: pitch.cta,
      services: serviceList(pitch, preset),
      trustSignals: preset.trustSignals,
    },
    layout: { id: layout.id, name: layout.name, sections: layout.sections },
    theme: { ...THEME, accent: settings.accent.toUpperCase() },
    scene: toSceneConfig(settings, camera),
  };
}

function buildApproval(ctx: BuildContext, exportedAt: Date) {
  return {
    $schema: 'showroomkit-3d/approval@2',
    exportedAt: exportedAt.toISOString(),
    status: 'pending-client-approval',
    preset: { id: ctx.preset.id, name: ctx.preset.name },
    weather: { mode: ctx.settings.weather, label: getWeather(ctx.settings.weather).label },
    ...toSiteConfig(ctx),
    accessibility: { respectReducedMotion: true, webglFallback: true, keyboardReachable: true },
    acceptanceCriteria: CHECKLIST.flatMap((g) => g.items.map((i) => `${g.title}: ${i.label}`)),
    notes: 'Placeholder copy must be replaced with details verified by the client before launch.',
  };
}

export const toApprovalJSON = (ctx: BuildContext, exportedAt = new Date()): string =>
  JSON.stringify(buildApproval(ctx, exportedAt), null, 2);

/** Filename-safe slug of the business name (falls back to the preset id). */
export function fileSlug(ctx: BuildContext): string {
  const slug = ctx.pitch.businessName
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || ctx.preset.id;
}
