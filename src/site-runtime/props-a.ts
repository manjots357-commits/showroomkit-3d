import * as THREE from 'three';
import {
  COPPER, GOLD, STEEL, at, ball, box, canvasTexture, css, cyl, extrude, gloss, glow, group, lathe, many, marble, matte, mesh, metal,
  mix, newSway, ring, rng, shape, strands, swaying, tube, woodTexture, type Prop, type V3,
} from './kit';

/** Left, centre and right stage props for one industry. */
export type PropSet = (accent: string) => [Prop, Prop, Prop];

const spin = (g: THREE.Group, still = 0): Prop['tick'] => (t, k) => {
  g.rotation.y = still + Math.sin(t * 0.4) * 0.1 + k * 1.2;
};

/* ---------------- salon ---------------- */

function headGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.6, 120, 96);
  const p = geo.attributes.position;
  const bump = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) =>
    Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i) * 1.28;
    let z = p.getZ(i);
    const low = Math.max(0, -y / 0.77);
    x *= 0.9 - 0.36 * low ** 1.6;
    z *= 1 - 0.14 * low ** 2;
    if (z > 0) {
      const ax = Math.abs(x);
      z += 0.15 * bump(x, y, 0, -0.12, 0.06, 0.12) + 0.06 * bump(x, y, 0, 0.05, 0.05, 0.14); // nose
      z -= 0.085 * bump(ax, y, 0.19, 0.07, 0.11, 0.075); // eye sockets
      z += 0.035 * bump(ax, y, 0.19, 0.055, 0.075, 0.035); // lids
      z += 0.03 * bump(ax, y, 0.2, 0.2, 0.14, 0.05); // brow
      z += 0.075 * bump(x, y, 0, -0.335, 0.11, 0.03) + 0.075 * bump(x, y, 0, -0.41, 0.095, 0.035); // lips
      z += 0.07 * bump(x, y, 0, -0.62, 0.13, 0.1); // chin
      z += 0.03 * bump(ax, y, 0.3, -0.12, 0.1, 0.12); // cheekbones
    }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** The scalp is painted on the head itself, with a soft hairline, so there is no cap edge to see. */
function paintScalp(geo: THREE.BufferGeometry, skin: number, hair: THREE.Color): THREE.BufferGeometry {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const base = new THREE.Color(skin);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i) / 1.28;
    const z = p.getZ(i);
    const down = Math.acos(THREE.MathUtils.clamp(y / Math.hypot(x, y, z), -1, 1));
    const round = Math.abs(Math.atan2(x, z));
    const line = 0.72 + 1.35 * THREE.MathUtils.smoothstep(round, 0.35, 1.9);
    c.copy(hair).lerp(base, THREE.MathUtils.smoothstep(down, line - 0.05, line + 0.05));
    c.toArray(colors, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

type HairStyle = 'long' | 'curls' | 'bob';

function salonHead(style: HairStyle, color: number, seed: number, skin: number): Prop {
  const r = rng(seed);
  const sway = newSway();
  const body = gloss(skin, { roughness: 0.22 });
  const cy = 2.32;
  const g = group(
    mesh(paintScalp(headGeometry(), skin, mix(color, 0x000000, 0.45)), gloss(0xffffff, { roughness: 0.26, vertexColors: true }), [0, cy, 0]),
    (() => {
      const bust = lathe(
        [[0, 0], [0.5, 0], [0.54, 0.05], [0.4, 0.13], [0.3, 0.26], [0.42, 0.42], [0.78, 0.66], [0.98, 0.9], [0.98, 1.04], [0.8, 1.18], [0.44, 1.3], [0.27, 1.42], [0.225, 1.6], [0.24, 1.95]],
        body,
      );
      bust.scale.z = 0.62;
      return bust;
    })(),
    ball(0.055, metal(GOLD), [0.52, cy - 0.28, 0.05]),
    ball(0.055, metal(GOLD), [-0.52, cy - 0.28, 0.05]),
  );

  const n = style === 'curls' ? 150 : 190;
  const paths: { pts: V3[]; r: number; shade: number }[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI + (r() - 0.5) * 0.05; // 0 = face side
    const side = a0 < 0 ? -1 : 1;
    const layer = 1.05 + r() * 0.16;
    const fringe = style === 'bob' && Math.abs(a0) < 0.98;
    const open = style === 'bob' ? 1.02 : 1.2; // how far the hair is parted off the face
    const pts: V3[] = [];
    const thetaMax = fringe ? 1.18 : 1.62;
    let last: V3 = [0, 0, 0];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const th = 0.06 + t * thetaMax;
      const a = fringe ? a0 : side * Math.max(Math.abs(a0), open * Math.min(1, t * 1.7));
      const rr = 0.6 * layer;
      last = [Math.sin(th) * Math.sin(a) * rr * 0.98, Math.cos(th) * rr * 1.26 + 0.02, Math.sin(th) * Math.cos(a) * rr * 1.04];
      pts.push([last[0], last[1] + cy, last[2]]);
    }
    if (!fringe) {
      const back = Math.cos(a0) < 0 ? 1 : 0.86;
      const len = (style === 'long' ? 1.75 : style === 'curls' ? 1.12 : 0.56) * back * (0.88 + r() * 0.2);
      const steps = style === 'curls' ? 22 : 9;
      const phase = r() * 6.28;
      const freq = style === 'curls' ? 19 + r() * 5 : 5.2;
      const amp = style === 'curls' ? 0.095 : style === 'long' ? 0.085 : 0;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const grow = Math.min(1, t * 2.2);
        const flare = style === 'curls' ? 1 + 0.5 * Math.sin(t * 2.4) : style === 'long' ? 1 + 0.42 * t : 1.06 - 0.2 * t * t;
        pts.push([
          last[0] * flare + Math.cos(phase + t * freq * len) * amp * grow,
          last[1] + cy - len * t,
          last[2] * flare + Math.sin(phase + t * freq * len) * amp * grow - (style === 'long' ? 0.12 * t : 0),
        ]);
      }
    }
    paths.push({ pts, r: (style === 'curls' ? 0.034 : 0.042) * (0.8 + r() * 0.5), shade: 0.6 + r() * 0.55 });
  }
  const hairMat = swaying(
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color(color), side: THREE.DoubleSide }),
    sway, cy + 0.2, 0.012,
  );
  g.add(strands(paths, hairMat, style === 'curls' ? 74 : 34, 5, style === 'bob' ? 0.8 : 0.25));
  return {
    group: g,
    sway,
    tick: (t, k) => { g.rotation.y = Math.sin(t * 0.35 + seed) * 0.14 + k * 0.35; },
  };
}

function scissors(accent: string): THREE.Group {
  const steel = metal(STEEL, 0.16);
  const half = (s: number) => {
    const blade = extrude(shape([[-0.05, 0], [0.1, 0.02], [0.13, 0.5], [0.02, 1.75], [-0.05, 0.6]]), 0.035, steel, [0, 0, s * 0.03], [0, 0, 0], 0.012);
    const arm = tube([[0, 0.02, s * 0.03], [-0.06, -0.35, s * 0.03], [-0.2, -0.68, 0]], 0.05, steel);
    const loop = ring(0.23, 0.055, gloss(accent), [-0.32, -0.92, 0]);
    loop.scale.set(1, 1.25, 1);
    const h = group(blade, arm, loop);
    if (s < 0) h.scale.x = -1;
    return h;
  };
  const a = half(1);
  const b = half(-1);
  const g = group(a, b, cyl(0.07, 0.07, 0.16, metal(GOLD), [0, 0.02, 0], [Math.PI / 2, 0, 0]));
  g.userData.open = (v: number) => { a.rotation.z = -v; b.rotation.z = v; };
  g.userData.open(0.3);
  return g;
}

export const salon: PropSet = (accent) => {
  const red = salonHead('long', 0xc2310f, 3, 0x17171b);
  const curls = salonHead('curls', 0xe0ae52, 8, 0x17171b);
  const bob = salonHead('bob', 0x1c1a22, 5, new THREE.Color(accent).multiplyScalar(0.6).getHex());
  const sc = at(scissors(accent), [1.5, 2.35, 0.75], [0, -0.35, -0.55], 0.72);
  curls.group.add(sc);
  const base = curls.tick!;
  curls.tick = (t, k) => {
    base(t, k);
    sc.position.y = 2.35 + Math.sin(t * 0.9) * 0.08;
    sc.userData.open(0.26 + Math.sin(t * 2.2) * 0.1 + Math.abs(k) * 0.3);
  };
  return [red, curls, bob];
};

/* ---------------- tile and stone ---------------- */

export const tiles: PropSet = (accent) => {
  const slab = (tex: THREE.Texture, w: number, h: number) => box(w, h, 0.12, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06 }), undefined, undefined, 0.015);
  const wood = matte(0xffffff, { map: woodTexture('#8a5a34', '#3d2413', 4) });

  const rack = group(
    at(slab(marble('#f2efe9', '#7c7f88', 11), 1.7, 2.7), [-0.1, 1.55, 0.18], [-0.13, 0, 0]),
    at(slab(marble('#1b1d22', '#d8b36a', 5), 1.7, 2.5), [0.18, 1.45, -0.08], [-0.13, 0, 0]),
    at(slab(marble('#2f5b4c', '#e6efe6', 9), 1.7, 2.85), [0.46, 1.62, -0.34], [-0.13, 0, 0]),
    box(2.5, 0.16, 0.24, wood, [0.15, 0.1, 0.42]), box(2.5, 0.16, 0.24, wood, [0.15, 0.1, -0.42]),
    box(0.18, 0.18, 1.3, wood, [-0.8, 0.09, 0]), box(0.18, 0.18, 1.3, wood, [1.1, 0.09, 0]),
  );

  const pattern = canvasTexture(1024, 1024, (g, w) => {
    const n = 4;
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.save();
      g.translate((x + 0.5) * s, (y + 0.5) * s);
      g.fillStyle = '#f3ede2';
      g.fillRect(-s / 2 + 4, -s / 2 + 4, s - 8, s - 8);
      for (let k = 0; k < 4; k++) {
        g.rotate(Math.PI / 2);
        g.fillStyle = css(mix(accent, 0x000000, 0.15));
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(s * 0.26, -s * 0.05, s * 0.42, 0);
        g.quadraticCurveTo(s * 0.26, s * 0.24, 0, 0);
        g.fill();
        g.fillStyle = '#1f3f55';
        g.beginPath();
        g.moveTo(s / 2 - 4, s / 2 - 4);
        g.arc(s / 2 - 4, s / 2 - 4, s * 0.24, Math.PI, Math.PI * 1.5);
        g.fill();
      }
      g.fillStyle = '#1f3f55';
      g.beginPath();
      g.arc(0, 0, s * 0.07, 0, 7);
      g.fill();
      g.restore();
    }
  });
  const face = new THREE.MeshPhysicalMaterial({ map: pattern, roughness: 0.2, clearcoat: 1 });
  const cube = group(box(1.95, 1.95, 1.95, face, undefined, undefined, 0.05));
  const plinth = box(1.5, 0.5, 1.5, matte(0x24262c), [0, 0.25, 0]);
  const centre = group(plinth, at(cube, [0, 2.02, 0], [0.62, 0.78, 0], 0.88));

  const blade = group(
    cyl(1.05, 1.05, 0.05, metal(STEEL, 0.28), undefined, [Math.PI / 2, 0, 0], 72),
    many(new THREE.BoxGeometry(0.17, 0.12, 0.09), metal(GOLD, 0.4), Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return { p: [Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0] as V3, r: [0, 0, a + Math.PI / 2] as V3 };
    })),
    cyl(0.32, 0.32, 0.1, gloss(accent), undefined, [Math.PI / 2, 0, 0]),
    cyl(0.1, 0.1, 0.16, metal(0x444a52), undefined, [Math.PI / 2, 0, 0]),
  );
  const stack = group(
    ...[0, 1, 2, 3, 4].map((i) => box(1.5, 0.13, 1.1, gloss([0xf0ebe0, 0x2e3a45, 0xc77f4a, 0xe8e2d4, 0x466b5e][i]), [((i * 37) % 7) * 0.02 - 0.06, 0.08 + i * 0.145, 0], [0, ((i * 13) % 5) * 0.05 - 0.1, 0], 0.02)),
    at(blade, [0, 1.95, 0], [0, -0.45, 0]),
  );
  return [
    { group: rack, tick: spin(rack, 0.3) },
    { group: centre, tick: (t, k) => { cube.rotation.set(0.62, 0.78 + t * 0.22 + k * 3, 0); } },
    { group: stack, tick: (t, k) => { blade.rotation.z = t * 0.6 + k * 9; } },
  ];
};

/* ---------------- shared vehicle parts ---------------- */

function wheel(r: number, w: number, hub: THREE.Material): THREE.Group {
  const rubber = matte(0x17181b, { roughness: 0.92 });
  const treads = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2;
    return { p: [Math.cos(a) * r, Math.sin(a) * r, 0] as V3, r: [0, 0, a] as V3 };
  });
  return group(
    cyl(r * 0.97, r * 0.97, w, rubber, undefined, [Math.PI / 2, 0, 0], 48),
    many(new THREE.BoxGeometry(r * 0.09, r * 0.11, w * 1.02), rubber, treads),
    cyl(r * 0.58, r * 0.58, w * 1.04, hub, undefined, [Math.PI / 2, 0, 0]),
    cyl(r * 0.2, r * 0.26, w * 1.25, metal(STEEL, 0.35), undefined, [Math.PI / 2, 0, 0]),
    many(new THREE.CylinderGeometry(r * 0.045, r * 0.045, w * 1.14, 8), metal(0x60666e), Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return { p: [Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, 0] as V3, r: [Math.PI / 2, 0, 0] as V3 };
    })),
  );
}

/* ---------------- flatbed logistics ---------------- */

export const truck: PropSet = (accent) => {
  const paint = gloss(accent);
  const dark = matte(0x1d2026, { roughness: 0.5, metalness: 0.4 });
  const chrome = metal(0xe5e9ee, 0.14);
  const glass = gloss(0x0c1a26, { roughness: 0.05 });
  const plank = matte(0xffffff, { map: woodTexture('#a3703f', '#4a2b14', 7) });
  const crate = (w: number, h: number, d: number, pos: V3) => group(
    box(w, h, d, plank, pos),
    ...[-1, 1].flatMap((s) => [
      box(w + 0.03, 0.09, 0.03, matte(0x6d4422), [pos[0], pos[1] + (s * h) / 2 - s * 0.06, pos[2] + d / 2]),
      box(0.09, h, 0.03, matte(0x6d4422), [pos[0] + (s * w) / 2 - s * 0.06, pos[1], pos[2] + d / 2 + 0.01]),
    ]),
  );
  const wheels: THREE.Group[] = [];
  const g = group(
    // cab (front is +x)
    box(0.95, 1.35, 1.25, paint, [1.75, 1.4, 0], undefined, 0.14),
    box(0.75, 0.66, 1.15, paint, [2.45, 0.98, 0], undefined, 0.12),
    box(0.08, 0.5, 1.06, glass, [2.2, 1.68, 0], [0, 0, 0.14]),
    box(0.5, 0.42, 1.28, glass, [1.88, 1.68, 0], undefined, 0.05),
    box(0.07, 0.5, 0.85, chrome, [2.83, 1.0, 0]),
    box(0.16, 0.22, 1.3, chrome, [2.84, 0.6, 0]),
    ball(0.1, glow(0xfff1c9, 3), [2.82, 0.95, 0.5]), ball(0.1, glow(0xfff1c9, 3), [2.82, 0.95, -0.5]),
    cyl(0.055, 0.055, 1.6, chrome, [1.22, 1.75, 0.5]), cyl(0.055, 0.055, 1.6, chrome, [1.22, 1.75, -0.5]),
    many(new THREE.SphereGeometry(0.035, 10, 8), glow(0xffa640, 3), [-0.4, -0.2, 0, 0.2, 0.4].map((z) => ({ p: [1.98, 2.1, z] as V3 }))),
    // bed
    box(5.5, 0.14, 0.7, dark, [-0.3, 0.62, 0]),
    box(4.1, 0.16, 1.4, dark, [-1.0, 0.82, 0]),
    box(4.05, 0.05, 1.32, plank, [-1.0, 0.925, 0]),
    box(4.12, 0.08, 0.03, glow(accent, 0.6), [-1.0, 0.82, 0.71]),
    // load
    crate(1.15, 1.05, 1.05, [-0.05, 1.48, 0]), crate(1.25, 0.8, 1.05, [-1.35, 1.35, 0]), crate(0.8, 0.55, 0.85, [-1.35, 2.04, 0]),
    ...[-2.35, -2.35, -2.35].map((x, i) => cyl(0.24, 0.24, 1.2, metal(0x8b949e, 0.35), [x + [-0.26, 0.26, 0][i], 1.2 + (i === 2 ? 0.42 : 0), 0], [Math.PI / 2, 0, 0])),
    // straps
    box(0.07, 1.1, 1.12, gloss(accent), [-0.05, 1.47, 0]), box(0.07, 0.84, 1.12, gloss(accent), [-1.72, 1.36, 0]),
  );
  for (const x of [2.35, 1.0, 0.35, -2.0, -2.65]) for (const z of [0.55, -0.55]) {
    const w = at(wheel(0.39, 0.26, chrome), [x, 0.39, z]);
    wheels.push(w);
    g.add(w);
  }
  g.scale.setScalar(0.92);
  const centre = group(g);

  const forklift = group(crate(1.15, 0.9, 1.0, [0, 0.62, 0]), crate(0.85, 0.7, 0.8, [0.08, 1.45, 0]),
    ...[-0.4, 0, 0.4].map((z) => box(1.3, 0.12, 0.14, plank, [0, 0.07, z])));
  const cone = group(
    box(0.95, 0.08, 0.95, matte(0x17181b), [0, 0.04, 0]),
    cyl(0.09, 0.36, 1.3, gloss(0xff5a1f), [0, 0.72, 0]),
    cyl(0.213, 0.268, 0.24, matte(0xffffff, { roughness: 0.35 }), [0, 0.78, 0]),
  );
  return [
    { group: forklift, tick: spin(forklift, 0.4) },
    { group: centre, tick: (t, k) => {
      centre.rotation.y = -0.42 + Math.sin(t * 0.25) * 0.08;
      g.position.set(k * 0.6, Math.abs(Math.sin(t * 9)) * 0.008, 0);
      for (const w of wheels) w.rotation.z = -k * 4;
    } },
    { group: cone, tick: (t, k) => { cone.rotation.z = k * 0.5; cone.rotation.y = t * 0.1; } },
  ];
};

/* ---------------- farm machinery ---------------- */

export const farm: PropSet = (accent) => {
  const paint = gloss(accent);
  const rim = gloss(0xf4c430);
  const dark = matte(0x23262c, { roughness: 0.5, metalness: 0.5 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fc4d8, roughness: 0.05, transparent: true, opacity: 0.28 });
  const wheels: THREE.Group[] = [];
  const t = group(
    box(1.75, 0.62, 0.72, paint, [0.95, 1.28, 0], undefined, 0.16),
    box(0.1, 0.52, 0.6, dark, [1.84, 1.26, 0]),
    many(new THREE.BoxGeometry(0.04, 0.035, 0.56), metal(0x8b929a), Array.from({ length: 6 }, (_, i) => ({ p: [1.9, 1.07 + i * 0.075, 0] as V3 }))),
    ball(0.09, glow(0xfff1c9, 3), [1.88, 1.48, 0.24]), ball(0.09, glow(0xfff1c9, 3), [1.88, 1.48, -0.24]),
    box(2.7, 0.28, 0.42, dark, [0.45, 0.88, 0]),
    cyl(0.05, 0.05, 1.0, metal(0x3a3f46, 0.4), [1.2, 2.0, 0.22]),
    // cab
    ...[[0.05, 0.5], [0.05, -0.5], [-1.0, 0.5], [-1.0, -0.5]].map(([x, z]) => box(0.07, 1.25, 0.07, dark, [x, 2.05, z])),
    box(1.0, 1.05, 0.96, glass, [-0.47, 2.05, 0]),
    box(1.35, 0.12, 1.25, paint, [-0.45, 2.73, 0], undefined, 0.06),
    box(0.5, 0.14, 0.5, matte(0x111317), [-0.6, 1.5, 0]), box(0.12, 0.5, 0.5, matte(0x111317), [-0.85, 1.78, 0], [0, 0, 0.12]),
    ring(0.18, 0.025, matte(0x111317), [-0.12, 1.85, 0], [0, Math.PI / 2 - 0.4, 0]),
    ...[-1, 1].map((s) => {
      const f = ring(0.98, 0.07, paint, [-0.75, 0.95, s * 0.76], undefined, Math.PI * 0.8);
      f.rotation.z = 0.3;
      f.scale.z = 3.2;
      return f;
    }),
  );
  const add = (r: number, w: number, x: number, z: number) => {
    const o = at(wheel(r, w, rim), [x, r, z]);
    wheels.push(o);
    t.add(o);
  };
  for (const s of [-1, 1]) { add(0.88, 0.42, -0.75, s * 0.76); add(0.5, 0.28, 1.45, s * 0.6); }
  const centre = group(at(t, [0, 0, 0], [0, 0, 0], 1.12));

  const r = rng(6);
  const straw = matte(0xe0b04e, { side: THREE.DoubleSide });
  const stalks = Array.from({ length: 130 }, () => {
    const a = r() * 6.28;
    const d = Math.sqrt(r()) * 0.3;
    const top = 0.55 + r() * 0.5;
    const pts: V3[] = [
      [Math.cos(a) * d * 1.9, 0, Math.sin(a) * d * 1.9], [Math.cos(a) * d * 0.8, 1.0, Math.sin(a) * d * 0.8],
      [Math.cos(a) * d * 2.3, 1.9, Math.sin(a) * d * 2.3], [Math.cos(a) * (d * 2.3 + top * 0.5), 2.3 + r() * 0.35, Math.sin(a) * (d * 2.3 + top * 0.5)],
    ];
    return { pts, r: 0.02, shade: 0.7 + r() * 0.5 };
  });
  const sway = newSway();
  const ears = many(new THREE.SphereGeometry(0.055, 8, 6), matte(0xf0c667), stalks.map((s) => {
    const p = s.pts[3];
    return { p, r: [Math.atan2(p[2], 1) * 0.8, 0, -Math.atan2(p[0], 1) * 0.8] as V3, s: [1, 3.6, 1] as V3 };
  }));
  const sheaf = group(strands(stalks, straw, 14, 4, 0.8), ears, ring(0.3, 0.05, gloss(accent), [0, 1.0, 0], [Math.PI / 2, 0, 0]));

  const baleTex = canvasTexture(512, 512, (g, w) => {
    g.fillStyle = '#c99a45';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 2600; i++) {
      const a = r() * 6.28;
      const d = r() * w * 0.52;
      g.strokeStyle = ['#f0cd7c', '#8f6622', '#dcae55'][i % 3];
      g.globalAlpha = 0.55;
      g.beginPath();
      g.arc(w / 2, w / 2, d, a, a + 0.25 + r() * 0.4);
      g.stroke();
    }
  });
  const bale = group(
    mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.25, 64), [matte(0xd3a550, { roughness: 0.95 }), matte(0xffffff, { map: baleTex }), matte(0xffffff, { map: baleTex })] as unknown as THREE.Material, [0, 0.95, 0], [Math.PI / 2, 0, 0]),
    ...[-0.35, 0, 0.35].map((z) => ring(0.957, 0.015, matte(0xf6f0df), [0, 0.95, z])),
  );
  return [
    { group: sheaf, sway, tick: (time, k) => { sheaf.rotation.z = Math.sin(time * 0.8) * 0.02 + k * 0.3; } },
    { group: centre, tick: (time, k) => {
      centre.rotation.y = -0.5 + Math.sin(time * 0.25) * 0.1;
      t.position.set(k * 0.5, Math.abs(Math.sin(time * 11)) * 0.007, 0);
      for (const w of wheels) w.rotation.z = -k * 3;
    } },
    { group: bale, tick: (time, k) => { bale.rotation.y = -0.45 + Math.sin(time * 0.3) * 0.06; bale.position.x = Math.sin(k * 2) * 0.3; } },
  ];
};

/* ---------------- real estate ---------------- */

export const homes: PropSet = (accent) => {
  const wall = matte(0xf1ece3);
  const stone = matte(0x4a4f57);
  const timber = matte(0xffffff, { map: woodTexture('#9a6237', '#47270f', 3) });
  const lit = glow(0xffd58a, 1.5);
  const leaf = matte(0x3f7d4c, { flatShading: true });
  const tree = (x: number, z: number, s: number) => group(
    cyl(0.05 * s, 0.07 * s, 0.6 * s, timber, [x, 0.4 * s, z]),
    mesh(new THREE.IcosahedronGeometry(0.42 * s, 1), leaf, [x, 0.98 * s, z]), mesh(new THREE.IcosahedronGeometry(0.28 * s, 1), leaf, [x + 0.16 * s, 1.35 * s, z]),
  );
  const house = group(
    box(4.0, 0.12, 2.4, matte(0x39424a), [0, 0.06, 0]), box(3.9, 0.04, 2.3, matte(0x3c6b45), [0, 0.13, 0]),
    box(2.2, 1.0, 1.4, wall, [-0.35, 0.65, -0.1]), box(1.1, 1.0, 1.3, stone, [1.2, 0.65, -0.15]),
    box(2.45, 0.1, 1.75, stone, [-0.35, 1.2, 0]), box(1.3, 0.1, 1.6, timber, [1.2, 1.2, 0]),
    box(1.9, 0.9, 1.3, wall, [0.2, 1.7, -0.1]), box(2.25, 0.11, 1.75, stone, [0.2, 2.2, 0.02]),
    box(0.55, 0.9, 0.04, timber, [0.45, 1.7, 0.56]),
    box(1.15, 0.68, 0.05, lit, [-0.7, 0.66, 0.6]), box(0.8, 0.55, 0.05, lit, [-0.25, 1.68, 0.56]), box(0.38, 0.55, 0.05, lit, [0.95, 1.68, 0.56]),
    box(0.42, 0.82, 0.05, gloss(accent), [0.35, 0.56, 0.62]), box(0.8, 0.7, 0.05, matte(0x2a2f36), [1.2, 0.52, 0.52]),
    ...[-1.25, -0.7, -0.15].map((x) => box(0.035, 0.7, 0.07, stone, [x, 0.66, 0.62])),
    box(0.55, 0.03, 0.9, matte(0xcfc8ba), [0.35, 0.16, 0.95]),
    box(0.9, 0.05, 0.55, gloss(0x2fb0d8, { roughness: 0.05 }), [-1.2, 0.15, 0.95]),
    tree(-1.7, -0.5, 1.15), tree(1.85, 0.75, 0.8),
  );
  const centre = group(at(house, [0, 0, 0], [0, 0, 0], 1.08));

  const tower = (w: number, h: number, seed: number) => {
    const r = rng(seed);
    const map = canvasTexture(256, 512, (g, cw, ch) => {
      g.fillStyle = '#10161f';
      g.fillRect(0, 0, cw, ch);
      for (let y = 0; y < 18; y++) for (let x = 0; x < 7; x++) {
        g.fillStyle = r() < 0.46 ? (r() < 0.75 ? '#ffd58a' : '#bfe3ff') : '#22303f';
        g.fillRect(8 + x * 35, 8 + y * 28, 26, 18);
      }
    });
    return group(box(w, h, w, new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.4 }), [0, h / 2, 0], undefined, 0.02), box(w * 0.6, 0.16, w * 0.6, stone, [0, h + 0.08, 0]));
  };
  const city = group(at(tower(0.85, 3.2, 3), [0, 0, 0]), at(tower(0.72, 2.2, 7), [0.85, 0, 0.35]), at(tower(0.65, 1.55, 11), [-0.75, 0, 0.5]));

  const gold = metal(GOLD, 0.2);
  const key = group(
    ring(0.46, 0.11, gold, [0, 2.35, 0]), cyl(0.09, 0.09, 1.65, gold, [0, 1.12, 0]), ring(0.13, 0.05, gold, [0, 1.85, 0], [Math.PI / 2, 0, 0]),
    box(0.42, 0.14, 0.12, gold, [0.24, 0.42, 0]), box(0.32, 0.14, 0.12, gold, [0.2, 0.68, 0]),
  );
  const tag = group(ring(0.16, 0.02, metal(STEEL), [0, 0, 0]), extrude(shape([[-0.32, -0.95], [0.32, -0.95], [0.32, -0.42], [0, -0.14], [-0.32, -0.42]]), 0.07, gloss(accent)));
  const keys = group(at(key, [0, 0.2, 0]), at(tag, [0.42, 2.32, 0.12], [0, 0, 0.2]));
  return [
    { group: city, tick: spin(city, 0.35) },
    { group: centre, tick: (t, k) => { centre.rotation.y = -0.38 + Math.sin(t * 0.28) * 0.14 + k * 0.8; } },
    { group: keys, tick: (t, k) => { keys.rotation.y = Math.sin(t * 0.6) * 0.5 + k * 3; keys.position.y = Math.sin(t) * 0.06; tag.rotation.z = 0.2 + Math.sin(t * 1.5) * 0.08 + k * 0.6; } },
  ];
};

/* ---------------- dhaba ---------------- */

function steam(at0: V3, count = 7): { group: THREE.Group; tick: (t: number, k: number) => void } {
  const map = canvasTexture(128, 128, (g, w) => {
    const f = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    f.addColorStop(0, 'rgba(255,255,255,.8)');
    f.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, w, w);
  });
  const puffs = Array.from({ length: count }, () => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })));
  const g = at(group(...puffs), at0);
  return {
    group: g,
    tick: (t, k) => puffs.forEach((p, i) => {
      const a = (t * 0.22 + i / count) % 1;
      p.position.set(Math.sin(t * 0.8 + i * 2) * 0.16 * (0.3 + a), a * 1.7, Math.cos(i * 3) * 0.12);
      p.scale.setScalar(0.35 + a * 1.1);
      p.material.opacity = Math.sin(a * Math.PI) * (0.2 + Math.abs(k) * 0.3);
    }),
  };
}

export const dhaba: PropSet = (accent) => {
  const copper = metal(COPPER, 0.26);
  const brass = metal(0xd9a441, 0.24);
  const steel = metal(0xdfe4ea, 0.2);
  const r = rng(12);

  const curry = (color: number, rad: number, pos: V3) => group(
    lathe([[0, 0], [rad * 0.7, 0], [rad, rad * 0.75], [rad * 1.06, rad * 0.78], [rad * 0.92, rad * 0.7], [0, rad * 0.56]], steel, pos, 40),
    cyl(rad * 0.93, rad * 0.93, 0.03, gloss(color, { roughness: 0.2 }), [pos[0], pos[1] + rad * 0.64, pos[2]]),
    many(new THREE.SphereGeometry(rad * 0.1, 8, 6), gloss(mix(color, 0xffffff, 0.35)), Array.from({ length: 7 }, () => {
      const a = r() * 6.28; const d = r() * rad * 0.7;
      return { p: [pos[0] + Math.cos(a) * d, pos[1] + rad * 0.66, pos[2] + Math.sin(a) * d] as V3 };
    })),
  );
  const rotiTex = canvasTexture(256, 256, (g, w) => {
    g.fillStyle = '#e8c48a';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = i % 3 ? 'rgba(122,66,22,.45)' : 'rgba(60,28,10,.6)';
      g.beginPath();
      g.ellipse(r() * w, r() * w, 3 + r() * 13, 3 + r() * 9, r() * 3, 0, 7);
      g.fill();
    }
  });
  const roti = (pos: V3, rot: V3) => cyl(0.5, 0.5, 0.05, matte(0xffffff, { map: rotiTex }), pos, rot);
  const thali = group(
    lathe([[0, 0], [1.42, 0], [1.55, 0.18], [1.6, 0.18], [1.46, -0.05], [0, -0.05]], brass, [0, 0.05, 0], 72),
    curry(0xb5361a, 0.36, [-0.78, 0.1, -0.5]), curry(0xe0a21f, 0.36, [0.04, 0.1, -0.92]), curry(0x3f7a2c, 0.36, [0.84, 0.1, -0.5]), curry(0xf6f1e4, 0.28, [1.02, 0.1, 0.32]),
    roti([-0.5, 0.14, 0.55], [0, 0, 0]), roti([-0.42, 0.2, 0.5], [0.05, 0.6, 0]), roti([-0.55, 0.26, 0.56], [0, 1.4, 0.06]),
    many(new THREE.SphereGeometry(0.045, 6, 5), matte(0xfdf8ec), Array.from({ length: 260 }, () => {
      const a = r() * 6.28; const d = Math.sqrt(r()) * 0.42;
      return { p: [0.38 + Math.cos(a) * d, 0.13 + (0.42 - d) * 0.65 * r(), 0.42 + Math.sin(a) * d] as V3, r: [r() * 3, r() * 3, 0] as V3, s: [0.6, 0.6, 1.5] as V3 };
    })),
  );
  const leg = (a: number) => cyl(0.05, 0.05, 0.9, brass, [Math.cos(a) * 0.9, 0.45, Math.sin(a) * 0.9]);
  const table = group(cyl(1.3, 1.3, 0.12, matte(0xffffff, { map: woodTexture('#7d4a26', '#30180a', 8) }), [0, 0.92, 0]), leg(0.5), leg(2.6), leg(4.7));
  const st = steam([0, 0.6, -0.4]);
  const tilted = at(group(thali, st.group), [0, 1.42, 0], [0.5, 0, 0], 1.02);
  const centre = group(table, tilted);

  const flame = many(new THREE.ConeGeometry(0.1, 0.5, 10), glow(0xff7a1a, 3), Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * 6.28;
    return { p: [Math.cos(a) * 0.36, 0.42, Math.sin(a) * 0.36] as V3, s: 0.7 + (i % 3) * 0.25 };
  }));
  const st2 = steam([0, 1.7, 0], 6);
  const pot = group(
    lathe([[0, 0.75], [0.6, 0.8], [0.92, 1.12], [0.92, 1.5], [0.68, 1.78], [0.78, 1.92], [0.84, 1.92], [0.74, 1.76], [0.86, 1.5], [0.86, 1.15], [0, 0.9]], copper),
    ...[-1, 1].map((s) => ring(0.18, 0.04, brass, [s * 0.96, 1.42, 0], [0, 0, 0])),
    cyl(0.7, 0.7, 0.04, gloss(0xa83a14), [0, 1.74, 0]),
    tube([[0.2, 1.7, 0], [0.5, 2.3, 0.1], [0.78, 2.85, 0.15]], 0.045, steel),
    ...[0, 1, 2, 3, 4, 5].map((i) => box(0.52, 0.34, 0.34, matte([0x9c4a2c, 0x7f3920][i % 2]), [Math.cos(i * 1.047) * 0.72, 0.17, Math.sin(i * 1.047) * 0.72], [0, -i * 1.047 + 1.57, 0])),
    flame, st2.group,
  );

  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffb347, roughness: 0.1, transparent: true, opacity: 0.55, side: THREE.DoubleSide, emissive: 0xff9a2e, emissiveIntensity: 0.5 });
  const lantern = group(
    cyl(0.42, 0.5, 0.18, brass, [0, 0.09, 0]), cyl(0.36, 0.36, 0.95, glassMat, [0, 0.66, 0]), cyl(0.16, 0.44, 0.34, brass, [0, 1.3, 0]),
    ...[0, 1, 2, 3].map((i) => cyl(0.025, 0.025, 1.0, brass, [Math.cos(i * 1.571) * 0.4, 0.66, Math.sin(i * 1.571) * 0.4])),
    ring(0.2, 0.03, brass, [0, 1.6, 0]), mesh(new THREE.SphereGeometry(0.12, 16, 12), glow(0xffd27a, 5), [0, 0.6, 0]),
  );
  lantern.children[lantern.children.length - 1].scale.y = 1.9;
  const lassi = group(
    lathe([[0, 0], [0.3, 0], [0.32, 0.06], [0.27, 0.2], [0.42, 1.0], [0.46, 1.12], [0.42, 1.12], [0.36, 0.98], [0, 0.94]], steel),
    ball(0.39, matte(0xfffaf0), [0, 1.02, 0], [1, 0.36, 1]), ball(0.07, gloss(accent), [0.1, 1.18, 0.08]),
  );
  const right = group(at(lantern, [0, 0, 0], [0, 0, 0], 1.3), at(lassi, [0.95, 0, 0.6]));
  return [
    { group: pot, tick: (t, k) => { st2.tick(t, k); flame.scale.y = 1 + Math.sin(t * 11) * 0.12 + Math.abs(k) * 0.6; pot.rotation.y = k * 0.5; } },
    { group: centre, tick: (t, k) => { st.tick(t, k); thali.rotation.y = t * 0.12 + k * 2.5; } },
    { group: right, tick: (t, k) => { lantern.rotation.z = Math.sin(t * 0.9) * 0.02 + k * 0.25; lassi.position.y = Math.abs(k) * 0.4; } },
  ];
};
