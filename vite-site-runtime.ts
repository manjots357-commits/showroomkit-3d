import { build, type Plugin } from 'vite';

/** `virtual:site-runtime/<name>` → entry whose bundled source becomes a file in the exported ZIP. */
const ENTRIES: Record<string, string> = {
  'virtual:site-runtime/site': 'src/site-runtime/site-entry.ts',
  'virtual:site-runtime/scene': 'src/site-runtime/scene-entry.ts',
};

/**
 * Bundles the exported site's scripts into plain (non-module) JavaScript and hands them to the
 * app as strings. Plain scripts matter: browsers refuse `type="module"` on a page opened by
 * double-click (file://), which is how most people first look at an unzipped site.
 */
export function siteRuntime(): Plugin {
  let root = '';
  const cache = new Map<string, Promise<{ code: string; files: string[] }>>();

  const bundle = async (entry: string) => {
    const files = new Set<string>();
    const result = await build({
      configFile: false,
      root,
      logLevel: 'warn',
      publicDir: false,
      plugins: [
        {
          name: 'collect-sources',
          transform(_code, id) {
            if (!id.includes('node_modules') && !id.startsWith('\0')) files.add(id.split('?')[0]);
          },
        },
      ],
      build: {
        write: false,
        target: 'es2020',
        minify: true,
        chunkSizeWarningLimit: 1000,
        lib: { entry: `${root}/${entry}`, formats: ['iife'], name: 'ShowroomSite' },
      },
    });
    const first = Array.isArray(result) ? result[0] : result;
    if (!('output' in first)) throw new Error('site-runtime: unexpected watcher');
    const chunk = first.output.find((o) => o.type === 'chunk');
    if (!chunk || chunk.type !== 'chunk') throw new Error(`site-runtime: no output for ${entry}`);
    return { code: chunk.code, files: [...files] };
  };

  return {
    name: 'showroomkit:site-runtime',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      return id in ENTRIES ? `\0${id}` : undefined;
    },
    async load(id) {
      const entry = id.startsWith('\0') ? ENTRIES[id.slice(1)] : undefined;
      if (!entry) return undefined;
      if (!cache.has(entry)) cache.set(entry, bundle(entry));
      try {
        const { code, files } = await cache.get(entry)!;
        files.forEach((f) => this.addWatchFile(f));
        return `export default ${JSON.stringify(code)};`;
      } catch (e) {
        cache.delete(entry);
        throw e;
      }
    },
    watchChange(id) {
      if (id.replace(/\\/g, '/').includes('/src/')) cache.clear();
    },
  };
}
