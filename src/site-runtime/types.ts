import type { toSceneConfig } from '../lib/sceneConfig';

export type SiteLang = 'en' | 'pa';

/** Everything an exported page tells its scripts, written into index.html as JSON. */
export interface SiteConfig {
  preset: string;
  accent: string;
  name: Record<SiteLang, string>;
  scene: ReturnType<typeof toSceneConfig>;
}

export interface Snap {
  canvas: HTMLCanvasElement;
  /** 0 left, 1 centre, 2 right. */
  prop: number;
  yaw: number;
  zoom: number;
  /** Height the close-up looks at; a prop is about 3 units tall. */
  y: number;
}

export interface SceneApi {
  /** Resolves once the shaders are compiled and the first frame is drawn. */
  ready: Promise<void>;
  setLang(lang: SiteLang): void;
  snap(list: Snap[]): Promise<void>;
  destroy(): void;
}

export type MountScene = (
  host: HTMLElement,
  cfg: SiteConfig,
  opts: { reduced: boolean; lang: SiteLang; onLost: () => void },
) => SceneApi;

declare global {
  interface Window {
    ShowroomScene?: { mount: MountScene };
  }
}
