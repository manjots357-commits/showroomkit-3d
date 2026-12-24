# ShowroomKit 3D

**An interactive 3D showroom starter and multi-model AI workflow toolkit for freelance web designers and small digital studios who build websites for high-trust local service businesses.**

ShowroomKit 3D runs entirely in the browser. It has no backend, no API keys, no paid services and no external assets, so you can fork it, deploy it as a public repo, and use it in client calls.

**Live demo:** https://showroomkit-3d.vercel.app/

---

## The Demo-to-Deployment Gap

AI tools make it fast to produce an impressive demo. The trouble starts between that demo and the site that actually launches:

| Failure point | What goes wrong |
| --- | --- |
| **Context drift** | Layouts, animation timing and breakpoints slowly stop matching the approved design as more AI-generated code is added. The WebGL fallback is forgotten. |
| **Generic messaging** | Copy that could belong to any business. That is a real problem for tile showrooms, freight carriers, real estate firms and salons, where customers buy on trust. |
| **Template UX** | The finished site still feels like a theme: flat depth, weak type hierarchy, slow loads, poor keyboard and contrast support. |

ShowroomKit 3D gives you one place to **tune the 3D experience**, **steer each AI model toward the job it does best**, and **check the build against all three failure points** before it ships.

---

## What's new in v2

- **Atmosphere / Weather controls**: choose Fog Only, Snowfall, Fog + Snow or Clear, then tune Fog Depth, Snow Density and Snow Speed.
- **Live Client Pitch Builder**: enter the business name, city/region, primary service and CTA label, and see them update the sandbox overlay, a wireframe preview, the prompts and the starter code as you type.
- **Section Wireframe & Layout Picker**: preview the pitch as Hero + Trust Strip, 3D Showroom + Quote Form, or Full Landing Stack.
- **Starter Website Code Exporter**: copy or download `index.html`, `App.jsx` and `styles.css` pre-configured with every current setting, plus **Copy Approval JSON** for handoff.

Every v1 feature still works the same way.

---

## For the judges: 2-minute demo

1. Run `npm install`, then `npm run dev`, and open the printed address.
2. Pick a preset (Clothing Boutique, Boutique Salon or Dhaba), type a business name and city.
3. In **Starter Website Code Exporter**, choose **Download site (ZIP)**.
4. Unzip it, open a terminal in the unzipped folder and run `python -m http.server 8000`, then visit `http://localhost:8000`. Opening `index.html` directly also works.
5. Scroll the page, switch to ਪੰਜਾਬੀ, and try it at phone width.

The ZIP has no CDN requests. It can be uploaded as it is to Vercel or GitHub Pages.

| | Desktop | Mobile |
|---|---|---|
| Boutique | <img src="docs/screenshots/boutique-desktop.jpg" width="460" alt="Boutique sample, desktop"> | <img src="docs/screenshots/boutique-mobile.jpg" width="150" alt="Boutique sample, mobile"> |
| Salon | <img src="docs/screenshots/salon-desktop.jpg" width="460" alt="Salon sample, desktop"> | <img src="docs/screenshots/salon-mobile.jpg" width="150" alt="Salon sample, mobile"> |
| Restaurant | <img src="docs/screenshots/restaurant-desktop.jpg" width="460" alt="Restaurant sample, desktop"> | <img src="docs/screenshots/restaurant-mobile.jpg" width="150" alt="Restaurant sample, mobile"> |

Sample names and text are placeholders.

## Features

### 1. Live 3D Showroom Preview Sandbox
- A real-time Three.js scene: a floating glassmorphic monolith and card cluster with exponential fog, drifting particles, accent rim lighting and a procedural environment map.
- Pointer-driven parallax tilt.
- **Atmosphere / Weather selector**: **Fog Only**, **Snowfall**, **Fog + Snow** or **Clear**. Changing the mode crossfades the fog, low mist and snow with GSAP.
- **Atmosphere sliders**: **Fog Density**, **Fog Depth** (how high the low mist layer rises and how strong it is), **Snow Density** and **Snow Speed**. A slider that does not apply to the current mode is disabled and says why.
- **Material and motion sliders**: **Glass Opacity**, **Surface Sheen**, **Parallax Intensity**, **Particle Count** and **Accent Color**.
- A GSAP pulse plays when you switch presets or camera states. The camera has a **Hero / Scroll preview** toggle, and a GSAP ScrollTrigger scrub moves it as you scroll.
- **Reset Scene** and **Copy Starter Config JSON** buttons. The config now includes the weather mode and the snow and fog-depth values.
- The scene builds snow and mist from small procedural canvas textures and one fixed-size particle buffer, with no image files. On unmount it disposes every geometry, material, texture, the renderer, observers, tweens and ScrollTriggers, and removes its own canvas. A designed fallback card appears if WebGL is unavailable or the context is lost.
- three.js is lazy-loaded, and rendering pauses when the canvas is off-screen or the tab is hidden.

### 2. Industry Presets
Four one-click presets: **Tile & Stone Showroom**, **Flatbed Trucking & Logistics**, **Independent Real Estate Firm** and **Boutique Salon & Studio**. Each one updates the scene accent, sample hero headline, service tags, trust-signal pills, pitch defaults, prompts and starter code. All sample copy is generic, with no real business names, addresses or phone numbers.

### 3. Live Client Pitch Builder & Layout Picker
- Inputs for **Business Name**, **City / Region**, **Primary Service** and **CTA Label**. An empty field falls back to a generic placeholder ("Your Business Name", "Your City") or to the preset's own service and CTA, so no real client details are ever hard-coded.
- The sandbox overlay, the wireframe preview, the prompts and the starter code all update as you type. Pitch inputs are saved in `localStorage` in this browser only and never uploaded. **Reset Pitch** clears them.
- The **Section Layout** picker switches the preview between:
  - **Hero + Trust Strip**: one focused screen with the 3D hero, headline, CTA and proof points.
  - **3D Showroom + Quote Form**: the showroom beside a short quote form.
  - **Full Landing Stack**: hero, trust strip, services grid and quote form.
- The browser-frame wireframe shows the chosen structure with the current preset, accent, weather mode and pitch.

### 4. Starter Website Code Exporter
- Generates three files from the current preset, weather mode, 3D values, pitch inputs and layout:
  - `index.html`: meta tags, title and description, already filled in.
  - `src/App.jsx`: a React + three.js page with the same scene, fog, mist, snow, parallax and particles; reduced-motion support; full cleanup on unmount; a WebGL fallback; and the chosen section layout.
  - `src/styles.css`: the dark glass theme tokens and the preset accent.
- Each file has **Copy** and **Download** buttons in a keyboard-accessible tab view.
- **Copy Approval JSON** (also shown as an `approval.json` tab) records the exact preset, scene, weather, pitch, layout and QA acceptance criteria, so a later build or AI session can match exactly what the client approved.
- Generated text is escaped for HTML and comments. The sample quote form does not submit anywhere until you connect it.

**Using the starter files:**

```bash
npm create vite@latest client-site -- --template react
cd client-site
npm install
npm install three
# Replace index.html, src/App.jsx and src/styles.css with the exported files,
# then delete src/main.jsx, src/App.css and src/index.css (App.jsx mounts itself).
npm run dev
```

### 5. Steered Multi-Model AI Prompt Exporter
Role-split prompts generated from the current preset, pitch, layout and scene settings (including weather):
- **Gemini**: research synthesis, customer trust signals and user flow.
- **ChatGPT**: brand positioning, credibility copy and section outlines.
- **Claude Code**: multi-file architecture and a Three.js + GSAP ScrollTrigger build, with a plan-mode-first instruction, QA guardrails and the approval JSON embedded.

Each prompt has a **Copy Prompt** button with instant "Copied!" feedback. **Download All Prompts (.md)** exports the whole pack.

### 6. Demo-to-Deployment QA Checklist
Twelve checks, grouped under **Context Drift**, **Generic Messaging** and **Template UX**. Progress saves automatically to `localStorage`. The section has a live readiness progress bar with a per-group breakdown and a **Reset Checklist** button.

### Accessibility
- Respects `prefers-reduced-motion`. When it is on:
  - Snow and mist stay still.
  - Weather changes apply instantly.
  - There is no idle animation, parallax or scroll scrub.
  - The scene redraws only when something changes.
  - The generated starter follows the same rules.
- Includes a skip link, visible focus rings, native form controls with labels, a radio group for the weather and layout choices, and ARIA tabs for the code exporter.
- Live regions announce copy actions.

---

## Run locally

Requires **Node.js 20.19+ or 22.12+** (needed by Vite 8).

```bash
git clone https://github.com/<your-username>/showroomkit-3d.git
cd showroomkit-3d
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check with `tsc` and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only |

---

## Deploy

The build is a static site in `dist/`. `vite.config.ts` uses `base: './'`, so the same build works at a domain root or under a sub-path.

### Vercel
1. Push the repo to GitHub.
2. In Vercel, click **Add New → Project** and import the repo.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy.

### GitHub Pages
1. In your repo, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
2. Add `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

3. Push to `main`. The site is published at `https://<your-username>.github.io/showroomkit-3d/`.

---

## Tech stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript (strict)
- [Three.js](https://threejs.org/) for the WebGL scene
- [GSAP](https://gsap.com/) + ScrollTrigger for transitions and scroll scrubbing
- [Lucide React](https://lucide.dev/) icons
- Plain modular CSS with design tokens (no CSS framework, no web fonts)

## Project structure

```
src/
  App.tsx                    State: preset, scene settings, camera, pitch, layout
  three/ShowroomScene.ts     Imperative Three.js scene (fog, mist, snow, pulse, camera, dispose)
  components/
    SandboxSection.tsx       3D canvas + ControlPanel (weather and material sliders)
    PitchSection.tsx         Pitch inputs + layout picker
    PitchPreview.tsx         Browser-frame wireframe of the chosen layout
    StarterCodeSection.tsx   Tabbed starter-file viewer, copy/download, approval JSON
    ...                      Presets, prompt cards, QA checklist, nav, footer
  data/                      Industry presets and checklist content
  lib/
    sceneConfig.ts           Scene settings, weather modes, slider definitions
    pitch.ts                 Pitch inputs, placeholders, layouts
    handoff.ts               Shared build context + approval JSON
    starterCode.ts           index.html / App.jsx / styles.css generator
    prompts.ts               Gemini / ChatGPT / Claude Code prompt builders
    clipboard.ts, download.ts, webgl.ts
  hooks/                     Reduced motion, copy feedback, localStorage
  styles/                    tokens.css, base.css, layout.css, components.css
```

To add a new industry, add an entry to `src/data/presets.ts`. The sandbox, preset grid, pitch builder, starter code and prompts all pick it up automatically.

---

## Contributing

Issues and pull requests are welcome. Please:
- Keep the app 100% client-side: no API keys, trackers or paid services.
- Keep sample copy generic: no real business names, addresses or phone numbers.
- Make sure `npm run build` passes with no TypeScript errors before you open a PR.
- Keep changes accessible: keyboard reachable, labelled and motion-safe.

## License

[MIT](./LICENSE) © 2026 Manjot Singh

Exported websites also contain three.js (MIT) and bundled fonts (SIL Open Font License 1.1); their licence texts are included in the ZIP.

## Attribution

Created by **Manjot Singh | Cyber Singh Creative Studio**: [https://cybersingh.in](https://cybersingh.in)

---

## What's new in v1.1: Punjab edition

- **ਪੰਜਾਬੀ / English switch**: the whole UI and every preset work in Gurmukhi (Noto Sans Gurmukhi bundled, no CDN).
- **13 local-business presets** with bilingual copy (generic sample content only).
- **Download Site (ZIP)**: one click generates a complete static bilingual website (`index.html`, `styles.css`, `site.js`, `scene.js`, fonts, licences, `vercel.json`, README) with a 3D hero built for that trade, snow and fog, Call / WhatsApp / Maps buttons, `LocalBusiness` JSON-LD, a low-bandwidth mode (3D off on Save-Data/2G) and a static fallback. Unzip and double-click `index.html`, or drop the folder on Vercel, Netlify or GitHub Pages; no build step, no CDN.
- **Preview Site**: opens the same website in a new tab without downloading it.
- The phone number defaults to an obviously fake placeholder (`+910000000000`): replace it before launch.

### ਸੰਖੇਪ (Punjabi)
ShowroomKit 3D ਹੁਣ ਪੰਜਾਬੀ ਵਿੱਚ ਵੀ ਚੱਲਦਾ ਹੈ, 13 ਲੋਕਲ ਕਾਰੋਬਾਰੀ ਪ੍ਰੀਸੈੱਟ ਹਨ, ਤੇ "Download Site (ZIP)" ਨਾਲ ਪੂਰੀ ਦੋ-ਭਾਸ਼ੀ ਸਾਈਟ ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਬਣ ਜਾਂਦੀ ਹੈ।

See [CONTRIBUTING.md](CONTRIBUTING.md) to add presets or languages.
