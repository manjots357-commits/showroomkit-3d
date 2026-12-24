/// <reference types="vite/client" />

/** Bundled scripts of the exported site, as source text (see vite-site-runtime.ts). */
declare module 'virtual:site-runtime/*' {
  const source: string;
  export default source;
}
