import type { IndustryPreset } from '../data/presets';

export type CameraState = 'hero' | 'scroll';

export type WeatherMode = 'fog' | 'snow' | 'fog-snow' | 'clear';

export interface WeatherOption {
  id: WeatherMode;
  label: string;
  hint: string;
}

export const WEATHER_MODES: WeatherOption[] = [
  { id: 'fog', label: 'Fog Only', hint: 'Exponential fog with a low mist bank' },
  { id: 'snow', label: 'Snowfall', hint: 'Falling snow over a light haze' },
  { id: 'fog-snow', label: 'Fog + Snow', hint: 'Mist bank and snowfall together' },
  { id: 'clear', label: 'Clear', hint: 'Crisp air, no mist or snow' },
];

export const hasFog = (w: WeatherMode): boolean => w === 'fog' || w === 'fog-snow';
export const hasSnow = (w: WeatherMode): boolean => w === 'snow' || w === 'fog-snow';

export const getWeather = (w: WeatherMode): WeatherOption => WEATHER_MODES.find((m) => m.id === w) ?? WEATHER_MODES[0];

export interface SceneSettings {
  weather: WeatherMode;
  fogDensity: number; // 0 – 0.12
  fogDepth: number; // 0 – 1: height and thickness of the ground mist bank
  snowDensity: number; // 0 – 1: share of MAX_SNOWFLAKES drawn
  snowSpeed: number; // 0.2 – 2: fall-speed multiplier
  glassOpacity: number; // 0.15 – 1
  sheen: number; // 0 – 1
  parallax: number; // 0 – 1
  particleCount: number; // 0 – MAX_PARTICLES
  accent: string; // hex
}

export const MAX_PARTICLES = 1500;
export const MAX_SNOWFLAKES = 2000;

/** Fog density actually rendered for a weather mode (non-fog modes keep a faint haze for depth). */
export function effectiveFogDensity(s: Pick<SceneSettings, 'weather' | 'fogDensity'>): number {
  if (hasFog(s.weather)) return s.fogDensity;
  return s.weather === 'snow' ? Math.min(s.fogDensity, 0.018) : 0.006;
}

const snowflakeCount = (s: Pick<SceneSettings, 'weather' | 'snowDensity'>): number =>
  hasSnow(s.weather) ? Math.round(s.snowDensity * MAX_SNOWFLAKES) : 0;

export const DEFAULT_SETTINGS: Omit<SceneSettings, 'accent'> = {
  weather: 'fog-snow',
  fogDensity: 0.045,
  fogDepth: 0.5,
  snowDensity: 0.5,
  snowSpeed: 1,
  glassOpacity: 0.55,
  sheen: 0.6,
  parallax: 0.6,
  particleCount: 600,
};

type NumericKey = {
  [K in keyof SceneSettings]: SceneSettings[K] extends number ? K : never;
}[keyof SceneSettings];

export interface SliderSpec {
  key: NumericKey;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  /** Only meaningful in some weather modes; disabled (with a hint) otherwise. */
  activeWhen?: (w: WeatherMode) => boolean;
  inactiveHint?: string;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

export const ATMOSPHERE_SLIDERS: SliderSpec[] = [
  {
    key: 'fogDensity',
    label: 'Fog Density',
    min: 0,
    max: 0.12,
    step: 0.005,
    format: (v) => v.toFixed(3),
    activeWhen: hasFog,
    inactiveHint: 'Used by Fog Only and Fog + Snow',
  },
  {
    key: 'fogDepth',
    label: 'Fog Depth',
    min: 0,
    max: 1,
    step: 0.01,
    format: pct,
    activeWhen: hasFog,
    inactiveHint: 'Used by Fog Only and Fog + Snow',
  },
  {
    key: 'snowDensity',
    label: 'Snow Density',
    min: 0,
    max: 1,
    step: 0.01,
    format: pct,
    activeWhen: hasSnow,
    inactiveHint: 'Used by Snowfall and Fog + Snow',
  },
  {
    key: 'snowSpeed',
    label: 'Snow Speed',
    min: 0.2,
    max: 2,
    step: 0.05,
    format: (v) => `${v.toFixed(2)}×`,
    activeWhen: hasSnow,
    inactiveHint: 'Used by Snowfall and Fog + Snow',
  },
];

export const MATERIAL_SLIDERS: SliderSpec[] = [
  { key: 'glassOpacity', label: 'Glass Opacity', min: 0.15, max: 1, step: 0.01, format: pct },
  { key: 'sheen', label: 'Surface Sheen', min: 0, max: 1, step: 0.01, format: pct },
  { key: 'parallax', label: 'Parallax Intensity', min: 0, max: 1, step: 0.01, format: pct },
  { key: 'particleCount', label: 'Particle Count', min: 0, max: MAX_PARTICLES, step: 50, format: (v) => String(v) },
];

const round = (v: number, digits: number) => Number(v.toFixed(digits));

/** Scene block shared by the starter config, the approval JSON and the generated starter code. */
export function toSceneConfig(settings: SceneSettings, camera: CameraState) {
  return {
    atmosphere: {
      weather: settings.weather,
      fog: {
        type: 'exp2' as const,
        enabled: hasFog(settings.weather),
        density: round(effectiveFogDensity(settings), 3),
        depth: round(settings.fogDepth, 2),
      },
      snow: {
        enabled: hasSnow(settings.weather),
        count: snowflakeCount(settings),
        speed: round(settings.snowSpeed, 2),
      },
    },
    glass: { opacity: round(settings.glassOpacity, 2), sheen: round(settings.sheen, 2) },
    parallax: { intensity: round(settings.parallax, 2) },
    particles: { count: settings.particleCount },
    camera: { initialState: camera, scrollPreview: 'gsap-scrolltrigger-scrub' },
  };
}

export const THEME = {
  background: '#0B0F17',
  surface: '#131A27',
  border: '#263248',
  text: '#E5E7EB',
  heading: '#FFFFFF',
} as const;

export function toStarterConfigJSON(settings: SceneSettings, preset: IndustryPreset, camera: CameraState): string {
  return JSON.stringify(
    {
      $schema: 'showroomkit-3d/starter-config@2',
      preset: {
        id: preset.id,
        name: preset.name,
        headline: preset.headline,
        cta: preset.cta,
        serviceTags: preset.serviceTags,
        trustSignals: preset.trustSignals,
      },
      theme: { ...THEME, accent: settings.accent.toUpperCase() },
      scene: toSceneConfig(settings, camera),
      accessibility: { respectReducedMotion: true, webglFallback: true },
    },
    null,
    2,
  );
}
