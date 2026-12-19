# Contributing to ShowroomKit 3D

Thanks for helping! The project is 100% client-side (Vite + React + TypeScript + three.js), MIT licensed.

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # tsc -b
npm run build      # production build
```

Please run `typecheck` and `build` before opening a pull request.

## Add an industry preset
1. Open `src/data/presets.ts`, add an entry to `PRESETS` (id, name, accent, headline, subcopy, cta, serviceTags, trustSignals).
2. Add the `pa` block (Gurmukhi copy: name, shortName, headline, subcopy, cta, serviceTags, trustSignals). Keep it generic: **no real business names, addresses or phone numbers**.
3. Run `npm run typecheck && npm run build`.

## Add a language
UI strings live in `src/i18n.tsx` (`EN` and `PA` dictionaries). Add a new dictionary, extend `Lang`/`isLang`, and add a toggle in `Nav.tsx`. The generated ZIP site is built in `src/lib/siteGenerator.ts`.

## Ground rules
- No backend, tracking or API keys.
- Keep reduced-motion and the WebGL fallback working.
- Do not commit `.claude/`, `node_modules` or `dist`.
