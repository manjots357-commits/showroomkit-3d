/**
 * The 3D stage of an exported site: curtain, spotlight that follows the pointer, three props per
 * industry, mist and snowfall. Bundled into `scene.js` as a classic script, so it also runs when
 * index.html is opened straight from a folder (file://), where browsers block module scripts.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { canvasTexture, metal, mix, rng, woodTexture, type Prop } from './kit';
import { PROP_SETS, type PropSet } from './sets';
import type { SceneApi, SiteConfig, SiteLang, Snap } from './types';

const DEG = Math.PI / 180;
const FOV = 30;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

/** Splits a name into the number of lines that lets it be set largest in the given box. */
function fitName(g: CanvasRenderingContext2D, text: string, font: (px: number) => string, w: number, h: number, leading: number) {
  const words = text.trim().split(/\s+/);
  let best = { lines: [text], px: 0 };
  const tryLines = (lines: string[]) => {
    g.font = font(100);
    const widest = Math.max(...lines.map((l) => g.measureText(l).width), 1);
    const px = Math.min((w / widest) * 100, h / (leading * lines.length));
    if (px > best.px) best = { lines, px };
  };
  const splits = 1 << Math.min(words.length - 1, 7);
  for (let mask = 0; mask < splits; mask++) {
    const lines = [words[0]];
    for (let i = 1; i < words.length; i++) {
      if (mask & (1 << (i - 1))) lines.push(words[i]);
      else lines[lines.length - 1] += ` ${words[i]}`;
    }
    if (lines.length <= 4) tryLines(lines);
  }
  return best;
}

function mistTexture(): THREE.CanvasTexture {
  const r = rng(71);
  return canvasTexture(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const rad = 26 + r() * 62;
      const x = rad + r() * (w - rad * 2);
      const mid = 1 - Math.abs(x / w - 0.5) * 1.5;
      const y = h / 2 + (r() - 0.5) * (h - rad * 2) * mid;
      const a = 0.05 + r() * 0.09;
      const grad = g.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, `rgba(255,255,255,${a})`);
      grad.addColorStop(0.5, `rgba(255,255,255,${a * 0.45})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    }
  });
}

/** Falling particles animated entirely on the GPU. `fall` > 0 is snow, 0 is drifting dust. */
function flakes(count: number, seed: number, o: { size: number; fall: number; color: THREE.Color; opacity: number; box: [number, number, number] }) {
  const r = rng(seed);
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    pos.set([(r() - 0.5) * o.box[0], r() * o.box[1], r() * o.box[2] - 3.4], i * 3);
    rnd.set([r(), r()], i * 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 2));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      t: { value: 0 },
      gust: { value: 0 },
      px: { value: 600 },
      size: { value: o.size },
      fall: { value: o.fall },
      h: { value: o.box[1] },
      color: { value: o.color },
      opacity: { value: o.opacity },
    },
    vertexShader: /* glsl */ `
      attribute vec2 rnd; uniform float t, gust, px, size, fall, h; varying float a;
      void main() {
        vec3 p = position;
        float k = .55 + rnd.x * .9;
        p.y = mod(p.y - t * fall * k + (fall == 0. ? sin(t * .21 + rnd.y * 40.) * .5 : 0.), h);
        p.x += sin(t * (.35 + rnd.y * .5) + rnd.x * 31.) * (.18 + rnd.y * .3) + gust * (.6 + rnd.x);
        p.z += cos(t * (.3 + rnd.x * .4) + rnd.y * 17.) * .22;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float s = size * (.45 + rnd.y * rnd.y * 1.3) * px / -mv.z;
        gl_PointSize = max(s, 1.5);
        a = min(1., s / 1.5) * smoothstep(0., .5, p.y) * smoothstep(h, h - 1., p.y) * (.55 + .45 * rnd.x);
        a *= smoothstep(1.5, 4., -mv.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color; uniform float opacity; varying float a;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        gl_FragColor = vec4(color, smoothstep(1., .25, d) * a * opacity);
        #include <colorspace_fragment>
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

/** Visible shaft of light: brighter near the lamp and through its middle. */
function lightShaft(color: THREE.Color): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const geo = new THREE.CylinderGeometry(0.16, 1, 1, 48, 1, true);
  geo.translate(0, -0.5, 0);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { color: { value: color }, power: { value: 0.2 } },
      vertexShader: /* glsl */ `
        varying vec2 u; varying vec3 n; varying vec3 v;
        void main() {
          u = uv; n = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.); v = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 color; uniform float power; varying vec2 u; varying vec3 n; varying vec3 v;
        void main() {
          float edge = pow(abs(dot(normalize(n), normalize(v))), 2.2);
          gl_FragColor = vec4(color, edge * power * smoothstep(0., .5, u.y) * smoothstep(1., .86, u.y));
        }`,
    }),
  );
}

function curtain(color: THREE.Color): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(44, 17, 620, 6);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const loose = 1 + (0.5 - y / 17) * 0.35;
    p.setZ(i, (Math.sin(x * 3.1 + Math.sin(x * 0.7) * 1.6) * 0.3 + Math.sin(x * 7.3 + y * 0.05) * 0.07) * loose);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.82, sheen: 0.35, sheenRoughness: 0.5, sheenColor: mix(color, '#ffffff', 0.06) }),
  );
  m.position.set(0, 8.1, -4.4);
  m.receiveShadow = true;
  return m;
}

export function mountScene(host: HTMLElement, cfg: SiteConfig, opts: { reduced: boolean; lang: SiteLang; onLost: () => void }): SceneApi {
  const { reduced } = opts;
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const accent = new THREE.Color(cfg.accent);
  const { fog, snow } = cfg.scene.atmosphere;
  const small = Math.min(innerWidth, innerHeight) < 620;
  let ratio = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  // Air colour: the accent, deep and slightly greyed, so fog reads as atmosphere and not as a grey film.
  const air = mix(mix(accent, '#8fa0b8', 0.35), '#04060a', 0.86);
  scene.background = air.clone().multiplyScalar(0.5);
  // The studio's density slider is tuned for its own camera distance; this one stands further back.
  scene.fog = new THREE.FogExp2(air, fog.enabled ? 0.008 + fog.density * 0.42 : 0.006);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.24 + cfg.scene.glass.sheen * 0.3;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 80);

  // Set ----------------------------------------------------------------------
  scene.add(curtain(mix(accent, '#07060a', 0.95)));
  const wood = woodTexture('#2a1d16', '#120b08', 5);
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(9, 5);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 26),
    new THREE.MeshStandardMaterial({
      map: wood,
      color: snow.enabled ? '#cfd8e6' : '#ffffff',
      roughness: snow.enabled ? 0.75 : 0.5 - cfg.scene.glass.sheen * 0.24,
      metalness: 0.05,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 6;
  floor.receiveShadow = true;
  scene.add(floor);

  const make: PropSet = PROP_SETS[cfg.preset] ?? PROP_SETS['clothing-boutique'];
  const props: Prop[] = make(cfg.accent);
  const holders = props.map((prop) => {
    const holder = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.56, 0.16, 72),
      new THREE.MeshPhysicalMaterial({ color: mix(accent, '#101216', 0.8), roughness: 0.22, clearcoat: 0.8, transparent: true, opacity: 0.45 + cfg.scene.glass.opacity * 0.55 }),
    );
    base.position.y = 0.08;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.018, 10, 96), metal(mix(accent, '#ffe9c4', 0.35), 0.2));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.16;
    prop.group.position.y += 0.16;
    holder.add(base, rim, prop.group);
    holder.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    scene.add(holder);
    return holder;
  });

  // Business name, painted on a plane behind the props so the spotlight really lights it -------------
  const nameCanvas = document.createElement('canvas');
  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  nameTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const nameMat = new THREE.MeshStandardMaterial({ map: nameTex, transparent: true, depthWrite: false, roughness: 0.6, emissive: '#ffffff', emissiveMap: nameTex, emissiveIntensity: 0.3, fog: false });
  const namePlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nameMat);
  namePlane.position.z = -2.9;
  namePlane.renderOrder = 1;
  scene.add(namePlane);
  let lang = opts.lang;
  let nameBox = { w: 10, h: 3 };
  const drawName = () => {
    const scale = clamp(2048 / nameBox.w, 40, 260);
    nameCanvas.width = Math.round(nameBox.w * scale);
    nameCanvas.height = Math.round(nameBox.h * scale);
    const g = nameCanvas.getContext('2d')!;
    const text = cfg.name[lang];
    const gurmukhi = /[\u0A00-\u0A7F]/.test(text);
    const face = (px: number) => (gurmukhi ? `800 ${px}px "Noto Sans Gurmukhi", "Raavi", sans-serif` : `600 ${px}px "Bodoni Moda", "Didot", "Bodoni MT", Georgia, serif`);
    const leading = gurmukhi ? 1.18 : 0.96;
    const { lines, px } = fitName(g, text, face, nameCanvas.width * 0.98, nameCanvas.height, leading);
    g.font = face(px);
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#fff7ea';
    const total = lines.length * px * leading;
    // Bottom-aligned: a short name stays close to the props instead of floating up under the menu.
    const top = (nameCanvas.height - total) * 0.55;
    lines.forEach((l, i) => g.fillText(l, nameCanvas.width / 2, top + px * leading * i + px * (gurmukhi ? 0.88 : 0.8)));
    nameTex.dispose(); // the canvas may have a new size
    nameTex.needsUpdate = true;
  };

  // Light --------------------------------------------------------------------
  scene.add(new THREE.HemisphereLight(mix(accent, '#ffffff', 0.7), '#0b0807', 0.42));
  const key = new THREE.SpotLight('#fff1dc', 520, 40, 15 * DEG, 0.55, 1.7);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.camera.near = 5;
  key.shadow.camera.far = 26;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#ffe8d0', 0.85);
  fill.position.set(-3, 6, 10);
  const rimL = new THREE.PointLight(mix(accent, '#ffffff', 0.15), 60, 14, 1.8);
  rimL.position.set(-6.5, 4.4, -2);
  const rimR = rimL.clone();
  rimR.position.x = 6.5;
  scene.add(fill, rimL, rimR);
  const shaft = lightShaft(mix('#fff1dc', accent, 0.25));
  shaft.material.uniforms.power.value = fog.enabled ? 0.1 + fog.density * 2.2 : 0.07;
  scene.add(shaft);

  // Weather ------------------------------------------------------------------
  const mist: { m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; x: number; speed: number; phase: number; o: number }[] = [];
  if (fog.enabled && fog.density > 0) {
    const tex = mistTexture();
    const tint = mix(accent, '#eef3ff', 0.72);
    const r = rng(9);
    const strength = clamp(fog.density / 0.045, 0.15, 2);
    const n = small ? 11 : 16;
    for (let i = 0; i < n; i++) {
      const front = i / (n - 1);
      const w = 9 + r() * 6;
      const h = (1.7 + r() * 1.1) * (0.6 + fog.depth * 1.3);
      const o = (0.2 + r() * 0.16) * strength * (front > 0.75 ? 0.6 : 1);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex, color: tint, transparent: true, opacity: clamp(o, 0, 0.85), depthWrite: false, fog: false }),
      );
      const x = (r() - 0.5) * 17;
      m.position.set(x, h * (0.16 + r() * 0.2), -3.6 + front * 8.2);
      m.renderOrder = 3;
      scene.add(m);
      mist.push({ m, x, speed: (0.12 + r() * 0.2) * (i % 2 ? 1 : -1), phase: r() * 7, o: m.material.opacity });
    }
  }
  const snowCount = snow.enabled ? Math.round(snow.count * (small ? 0.6 : 1)) : 0;
  const flakesPts = snowCount ? flakes(snowCount, 3, { size: 0.085, fall: 0.85 * snow.speed, color: new THREE.Color('#f6faff'), opacity: 0.95, box: [20, 9.5, 13] }) : null;
  if (flakesPts) {
    flakesPts.renderOrder = 4;
    scene.add(flakesPts);
  }
  const dustCount = Math.round(cfg.scene.particles.count * 0.35);
  const dust = dustCount ? flakes(dustCount, 8, { size: 0.022, fall: 0, color: mix(accent, '#ffe9c4', 0.6), opacity: 0.5, box: [16, 7, 9] }) : null;
  if (dust) scene.add(dust);

  // Framing ------------------------------------------------------------------
  let dist = 14;
  let lookY = 2.6;
  let portrait = false;
  const frame = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    portrait = camera.aspect < 0.95;
    const t = Math.tan((FOV / 2) * DEG);
    const wide = portrait ? 5.1 : 10.6;
    const spreadFor = (vw: number) => (portrait ? 1.62 : Math.min(3.55, vw / 3.3));
    dist = Math.max(wide / (2 * t * camera.aspect), portrait ? 15 : 13);
    // The name sits above the props' heads. When they leave it too little room, step the camera back.
    let viewH = 0;
    let topY = 0;
    let bottomY = 0;
    const box = new THREE.Box3();
    for (let step = 0; step < 6; step++) {
      viewH = 2 * t * dist;
      // Floor line sits above the text at the bottom of the hero.
      lookY = viewH * (portrait ? 0.5 - 0.27 : 0.5 - 0.13);
      const spread = spreadFor(viewH * camera.aspect);
      const camY = lookY + 0.35;
      let heads = 0;
      holders.forEach((o, i) => {
        const side = i - 1;
        o.position.set(side * spread, 0, side ? (portrait ? -1.5 : -0.35) : portrait ? 0.7 : 0.45);
        o.rotation.y = -side * 0.3;
        o.scale.setScalar(portrait ? (side ? 0.86 : 1) : 1.06);
        o.updateMatrixWorld(true);
        box.setFromObject(o);
        // Where the top of this prop appears on the plane the name is painted on.
        heads = Math.max(heads, camY + ((box.max.y - camY) * (dist + 2.9)) / (dist - box.max.z));
      });
      const vh = viewH * ((dist + 2.9) / dist);
      topY = lookY + vh * (0.5 - clamp(92 / h, 0.07, 0.16));
      // Only thin tips (ladle, scissors, hanger) may cross the foot of the letters.
      bottomY = heads - vh * (portrait ? 0 : 0.03);
      if (topY - bottomY >= vh * (portrait ? 0.2 : 0.19)) break;
      dist *= 1.09;
    }
    camera.updateProjectionMatrix();
    // Name: as wide as the view at its depth, between the props' heads and the menu.
    const vw = viewH * ((dist + 2.9) / dist) * camera.aspect;
    nameBox = { w: vw * (portrait ? 0.94 : 0.93), h: Math.max(1, topY - bottomY) };
    namePlane.scale.set(nameBox.w, nameBox.h, 1);
    namePlane.position.y = (topY + bottomY) / 2;
    drawName();
    const px = (h * ratio) / (2 * t);
    for (const p of [flakesPts, dust]) if (p) (p.material as THREE.ShaderMaterial).uniforms.px.value = px;
  };

  // Input --------------------------------------------------------------------
  const pointer = { x: 0, y: 0.1, at: -1e9 };
  const eased = { x: 0, y: 0, lx: 0, ly: 2.4 };
  let scroll = 0;
  let kick = 0;
  let kickV = 0;
  let gust = 0;
  const section = host.parentElement ?? host;
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    if (e.clientY > r.bottom) return;
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    pointer.at = performance.now();
  };
  const onDown = (e: PointerEvent) => {
    if ((e.target as Element).closest('a,button,input,textarea,select')) return;
    onMove(e);
    kickV += 7;
  };
  const onScroll = () => {
    const r = host.getBoundingClientRect();
    scroll = clamp(-r.top / Math.max(r.height, 1), 0, 1);
  };

  const parallax = cfg.scene.parallax.intensity;
  const aim = new THREE.Vector3();
  const applyCamera = () => {
    // Scrolling cranes up and pushes in towards the centre piece.
    const s = scroll * scroll * (3 - 2 * scroll);
    const x = eased.x * 1.5 * parallax;
    camera.position.set(x, lookY + 0.35 + eased.y * 0.5 * parallax + s * 2.1, dist - s * 4.2);
    camera.lookAt(x * 0.18, lookY + s * 0.2, 0);
  };
  const placeLight = () => {
    key.position.set(eased.lx * 0.45, 9.5, 8.5);
    key.target.position.set(eased.lx, eased.ly, -1);
    const len = key.position.distanceTo(key.target.position) + 2;
    shaft.position.copy(key.position);
    shaft.lookAt(aim.copy(key.target.position));
    const r = Math.tan(key.angle) * len * 0.92;
    shaft.scale.set(r, r, len);
  };

  let time = 0;
  const step = (dt: number) => {
    time += dt;
    const idle = performance.now() - pointer.at > 3500;
    const px = idle ? Math.sin(time * 0.42) * 0.55 : pointer.x;
    const py = idle ? 0.12 + Math.sin(time * 0.31 + 1) * 0.22 : pointer.y;
    eased.x = damp(eased.x, idle ? px * 0.5 : px, 2.4, dt);
    eased.y = damp(eased.y, idle ? 0 : py, 2.4, dt);
    const t = Math.tan((FOV / 2) * DEG) * dist;
    eased.lx = damp(eased.lx, px * t * camera.aspect, 5, dt);
    eased.ly = damp(eased.ly, clamp(lookY + py * t, 0.8, 7), 5, dt);
    // Damped spring: a click gives every prop a flick and sends a gust through the weather.
    kickV += (-kick * 46 - kickV * 3.6) * dt;
    kick += kickV * dt;
    gust = damp(gust, kick * 1.6, 3, dt);
    animate();
  };
  const animate = () => {
    props.forEach((p) => {
      p.tick?.(time, kick);
      if (p.sway) {
        p.sway.time.value = time;
        p.sway.kick.value = kick;
      }
    });
    holders.forEach((o, i) => {
      o.rotation.y = -(i - 1) * 0.3 + Math.sin(time * 0.4 + i * 2) * 0.09 + eased.x * 0.16 * parallax;
    });
    for (const c of mist) {
      c.m.position.x = c.x + Math.sin(time * c.speed * 0.5 + c.phase) * 2.2 + gust * 0.7;
      c.m.material.opacity = c.o * (0.82 + 0.18 * Math.sin(time * 0.5 + c.phase * 3));
    }
    for (const p of [flakesPts, dust]) {
      if (!p) continue;
      const u = (p.material as THREE.ShaderMaterial).uniforms;
      u.t.value = time;
      u.gust.value = gust;
    }
    placeLight();
    applyCamera();
  };

  // Loop, with quality that steps down on slow devices --------------------------------------------
  let raf = 0;
  let last = 0;
  let visible = true;
  let slow = 0;
  let frames = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05);
    if (last && ++frames > 40) {
      slow = slow * 0.95 + (now - last) * 0.05;
      if (slow > 30 && ratio > 0.8) {
        ratio = Math.max(0.75, ratio * 0.78);
        slow = 0;
        frames = 0;
        renderer.setPixelRatio(ratio);
        renderer.setSize(host.clientWidth, host.clientHeight, false);
      }
    }
    last = now;
    step(dt);
    renderer.render(scene, camera);
  };
  const start = () => {
    if (raf || reduced || !visible || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  /** One finished frame: the whole show for visitors who ask for reduced motion. */
  const still = () => {
    time = 6;
    eased.lx = 0;
    eased.ly = lookY + 0.2;
    animate();
    renderer.render(scene, camera);
  };
  const resize = () => {
    frame();
    if (raf) return;
    still();
  };

  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else stop();
  });
  const onVis = () => (document.hidden ? stop() : start());
  const onLost = (e: Event) => {
    e.preventDefault();
    api.destroy();
    opts.onLost();
  };

  /** Close-ups of the real props, painted into the page's own canvases (service strips, gallery). */
  const bounds = new THREE.Box3();
  const part = new THREE.Box3();
  /** Sprites (steam) and parts marked `loose` (a chandelier's cable) do not count, so they cannot shrink the thing itself. */
  const measure = (o: THREE.Object3D) => {
    if (o.userData.loose) return;
    if ((o as THREE.Mesh).isMesh) bounds.union(part.setFromObject(o));
    else o.children.forEach(measure);
  };
  const snapOne = ({ canvas: out, prop, yaw, zoom, y }: Snap) => {
    const g = out.getContext('2d');
    if (!g) return;
    const hidden = [namePlane, shaft, flakesPts, dust, ...mist.map((c) => c.m), ...holders.filter((_, i) => i !== prop)].filter(Boolean) as THREE.Object3D[];
    hidden.forEach((o) => (o.visible = false));
    const holder = holders[prop];
    const keep = { p: holder.position.clone(), r: holder.rotation.y, s: holder.scale.x };
    holder.position.set(0, 0, 0);
    holder.rotation.y = yaw;
    holder.scale.setScalar(1);
    renderer.setPixelRatio(1);
    renderer.setSize(out.width, out.height, false);
    camera.aspect = out.width / out.height;
    // Framed on the prop's own size: zoom 1 fits all of it, `y` picks the height (0 foot, 1 top) without leaving it.
    holder.updateWorldMatrix(true, true); // the box below reads world matrices, still those of the hero
    const b = bounds.makeEmpty();
    measure(props[prop].group);
    const tall = b.max.y - b.min.y;
    const view = (Math.max(tall, (b.max.x - b.min.x) / camera.aspect) * 1.12) / zoom;
    const cy = view >= tall ? (b.min.y + b.max.y) / 2 + (view - tall) * 0.2 : clamp(b.min.y + tall * y, b.min.y + view / 2, b.max.y + tall * 0.05 - view / 2);
    const cx = (b.min.x + b.max.x) / 2;
    const d = view / (2 * Math.tan((FOV / 2) * DEG)) + (b.max.z - b.min.z) * 0.3;
    camera.position.set(cx, cy + d * 0.05, d);
    camera.lookAt(cx, cy, 0);
    camera.updateProjectionMatrix();
    key.position.set(-7, 9.5, 5.5); // from the side, so the shadow falls outside the picture
    key.target.position.set(cx, cy, 0);
    renderer.render(scene, camera);
    g.drawImage(canvas, 0, 0);
    hidden.forEach((o) => (o.visible = true));
    holder.position.copy(keep.p);
    holder.rotation.y = keep.r;
    holder.scale.setScalar(keep.s);
    renderer.setPixelRatio(ratio);
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    camera.aspect = host.clientWidth / Math.max(host.clientHeight, 1);
    camera.updateProjectionMatrix();
    animate();
    renderer.render(scene, camera);
  };

  let destroyed = false;
  const api: SceneApi = {
    ready: Promise.resolve(),
    setLang(l) {
      lang = l;
      drawName();
      if (!raf) still();
    },
    async snap(list) {
      for (const s of list) {
        snapOne(s);
        await new Promise((r) => setTimeout(r, 30));
      }
    },
    destroy() {
      destroyed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('scroll', onScroll);
      section.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of ([] as THREE.Material[]).concat(m.material ?? [])) x.dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };

  if (!reduced) {
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
    section.addEventListener('pointerdown', onDown);
    document.addEventListener('visibilitychange', onVis);
    onScroll();
  }
  canvas.addEventListener('webglcontextlost', onLost);
  frame();
  // Compile the shaders off the main thread where the browser can, so the page stays responsive.
  api.ready = renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      if (destroyed) return;
      still();
      ro.observe(host);
      io.observe(host);
    });
  return api;
}
