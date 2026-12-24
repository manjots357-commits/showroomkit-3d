/** Everything the exported site ships besides its own HTML and CSS. Loaded only when a site is built. */
import siteJs from 'virtual:site-runtime/site';
import sceneJs from 'virtual:site-runtime/scene';
import bodoni600 from '../site-runtime/fonts/bodoni-moda-latin-600-normal.woff2?inline';
import dmSans400 from '../site-runtime/fonts/dm-sans-latin-400-normal.woff2?inline';
import dmSans600 from '../site-runtime/fonts/dm-sans-latin-600-normal.woff2?inline';
import gurmukhi400 from '../site-runtime/fonts/noto-sans-gurmukhi-gurmukhi-400-normal.woff2?inline';
import gurmukhi800 from '../site-runtime/fonts/noto-sans-gurmukhi-gurmukhi-800-normal.woff2?inline';
import bodoniLicence from '../site-runtime/fonts/bodoni-moda-OFL.txt?raw';
import dmSansLicence from '../site-runtime/fonts/dm-sans-OFL.txt?raw';
import gurmukhiLicence from '../site-runtime/fonts/noto-sans-gurmukhi-OFL.txt?raw';
import threeLicence from '../../node_modules/three/LICENSE?raw';

export { siteJs, sceneJs };

export interface SiteFont {
  family: string;
  weight: number;
  file: string;
  dataUrl: string;
  range: string;
}

const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122';
const GURMUKHI = 'U+0951-0952, U+0964-0965, U+0A01-0A76, U+200C-200D, U+20B9, U+25CC, U+262C, U+A830-A839';

export const FONTS: SiteFont[] = [
  { family: 'Bodoni Moda', weight: 600, file: 'bodoni-moda-600.woff2', dataUrl: bodoni600, range: LATIN },
  { family: 'DM Sans', weight: 400, file: 'dm-sans-400.woff2', dataUrl: dmSans400, range: LATIN },
  { family: 'DM Sans', weight: 600, file: 'dm-sans-600.woff2', dataUrl: dmSans600, range: LATIN },
  { family: 'Noto Sans Gurmukhi', weight: 400, file: 'noto-sans-gurmukhi-400.woff2', dataUrl: gurmukhi400, range: GURMUKHI },
  { family: 'Noto Sans Gurmukhi', weight: 800, file: 'noto-sans-gurmukhi-800.woff2', dataUrl: gurmukhi800, range: GURMUKHI },
];

export const LICENCES = [
  { file: 'three-LICENSE.txt', text: threeLicence },
  { file: 'bodoni-moda-OFL.txt', text: bodoniLicence },
  { file: 'dm-sans-OFL.txt', text: dmSansLicence },
  { file: 'noto-sans-gurmukhi-OFL.txt', text: gurmukhiLicence },
];

export function dataUrlBytes(url: string): Uint8Array {
  const bin = atob(url.slice(url.indexOf(',') + 1));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
