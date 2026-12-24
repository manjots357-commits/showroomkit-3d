import * as THREE from 'three';
import {
  GOLD, STEEL, at, ball, box, canvasTexture, css, curve, cyl, extrude, gloss, glow, group, lathe, many, matte, mesh, metal, mix, newSway,
  phulkari, ring, rng, shape, strands, swaying, tube, woodTexture, type Prop, type V3,
} from './kit';
import type { PropSet } from './props-a';

const idle = (g: THREE.Group, rest = 0, turn = 1.4): Prop['tick'] => (t, k) => {
  g.rotation.y = rest + Math.sin(t * 0.4) * 0.12 + k * turn;
};

/** A flower ball: petals packed on a sphere. */
function flowers(places: V3[], r: number, color: THREE.ColorRepresentation): THREE.InstancedMesh {
  return many(new THREE.IcosahedronGeometry(r, 0), matte(color, { flatShading: true, roughness: 0.85 }), places.map((p, i) => ({ p, r: [i * 1.3, i * 2.1, i] as V3, s: 0.8 + ((i * 7) % 5) * 0.1 })));
}
const along = (pts: V3[], n: number): V3[] => curve(pts).getSpacedPoints(n - 1).map((p) => [p.x, p.y, p.z]);

/* ---------------- wedding palace ---------------- */

export const wedding: PropSet = (accent) => {
  const gold = metal(GOLD, 0.25);
  const ivory = gloss(0xf5ead8, { roughness: 0.45 });
  const pink = mix(accent, 0xffffff, 0.1);
  const pillar = (x: number, z: number) => group(
    cyl(0.17, 0.21, 0.24, gold, [x, 0.42, z]), cyl(0.105, 0.105, 2.2, ivory, [x, 1.6, z]), cyl(0.2, 0.13, 0.2, gold, [x, 2.75, z]),
    flowers(Array.from({ length: 46 }, (_, i) => { const a = i * 0.62; return [x + Math.cos(a) * 0.14, 0.6 + i * 0.045, z + Math.sin(a) * 0.14] as V3; }), 0.06, 0xf2902a),
  );
  const swag = (a: V3, b: V3, color: THREE.ColorRepresentation) => flowers(along([a, [(a[0] + b[0]) / 2, a[1] - 0.45, (a[2] + b[2]) / 2], b], 30), 0.07, color);
  const c: V3[] = [[-1.2, 2.72, 0.8], [1.2, 2.72, 0.8], [1.2, 2.72, -0.8], [-1.2, 2.72, -0.8]];
  const flameDots = many(new THREE.ConeGeometry(0.07, 0.32, 8), glow(0xff8a2a, 3), [0, 1, 2, 3, 4].map((i) => ({ p: [Math.cos(i * 1.26) * 0.09, 0.66, Math.sin(i * 1.26) * 0.09] as V3 })));
  const mandap = group(
    box(3.2, 0.16, 2.3, ivory, [0, 0.08, 0]), box(2.9, 0.14, 2.0, gloss(mix(accent, 0x000000, 0.25)), [0, 0.23, 0]),
    ...c.map(([x, , z]) => pillar(x, z)),
    box(2.75, 0.14, 1.95, gold, [0, 2.9, 0]),
    lathe([[1.0, 0], [1.12, 0.16], [1.08, 0.42], [0.8, 0.76], [0.36, 1.0], [0.1, 1.12], [0.12, 1.24], [0.02, 1.46], [0, 1.48]], gloss(pink), [0, 2.95, 0]),
    many(new THREE.TorusGeometry(1.0, 0.025, 8, 24, Math.PI / 2.1), gold, Array.from({ length: 10 }, (_, i) => ({ p: [0, 2.98, 0] as V3, r: [0, (i / 10) * 6.28, 0] as V3, s: [1.1, 1.0, 1.1] as V3 }))),
    swag(c[0], c[1], 0xf2902a), swag(c[1], c[2], pink), swag(c[3], c[0], pink), swag(c[2], c[3], 0xffd34d),
    ...[-0.6, 0, 0.6].map((x) => flowers(along([[x, 2.8, 0.82], [x, 2.35, 0.82], [x, 2.0, 0.82]], 9), 0.05, 0xfff3dd)),
    box(0.6, 0.28, 0.6, gold, [0, 0.44, 0]), flameDots,
  );
  mandap.scale.setScalar(0.86);
  const centre = group(mandap);

  const bulbs: V3[] = [];
  const crystals: { p: V3; s: V3 }[] = [];
  for (const [rad, y, n] of [[0.95, 0, 12], [0.6, 0.45, 8]] as const) for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28;
    bulbs.push([Math.cos(a) * rad, y + 0.22, Math.sin(a) * rad]);
    for (let j = 0; j < 4; j++) crystals.push({ p: [Math.cos(a) * rad, y - 0.12 - j * 0.12, Math.sin(a) * rad], s: [1, 1.5, 1] });
  }
  const cable = cyl(0.012, 0.012, 4, gold, [0, 3, 0]);
  cable.userData.loose = true;
  const chandelier = group(
    ring(0.95, 0.035, gold, [0, 0, 0], [Math.PI / 2, 0, 0]), ring(0.6, 0.035, gold, [0, 0.45, 0], [Math.PI / 2, 0, 0]),
    lathe([[0, -0.6], [0.1, -0.5], [0.05, -0.3], [0.2, -0.1], [0.06, 0.2], [0.14, 0.5], [0.04, 0.8], [0, 1.0]], gold),
    ...[0, 1, 2, 3, 4, 5].map((i) => tube([[0, 0.7, 0], [Math.cos(i * 1.047) * 0.5, 0.25, Math.sin(i * 1.047) * 0.5], [Math.cos(i * 1.047) * 0.95, 0, Math.sin(i * 1.047) * 0.95]], 0.02, gold)),
    many(new THREE.SphereGeometry(0.065, 12, 10), glow(0xffe1a6, 4), bulbs.map((p) => ({ p, s: [1, 1.5, 1] as V3 }))),
    many(new THREE.OctahedronGeometry(0.045), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, metalness: 0.2, iridescence: 1, envMapIntensity: 3 }), crystals),
    cable,
  );
  const hang = group(at(chandelier, [0, 2.75, 0]));

  const urn = (h: number) => {
    const r = rng(5);
    const pts: V3[] = Array.from({ length: 90 }, () => {
      const a = r() * 6.28; const e = Math.acos(1 - r() * 1.5);
      return [Math.sin(e) * Math.cos(a) * 0.62, h + 0.42 + Math.cos(e) * 0.55, Math.sin(e) * Math.sin(a) * 0.62];
    });
    return group(
      lathe([[0, 0], [0.42, 0], [0.42, 0.1], [0.16, 0.2], [0.13, h * 0.5], [0.2, h * 0.62], [0.4, h * 0.85], [0.46, h], [0.38, h], [0, h * 0.9]], gold),
      ball(0.5, matte(0x2f5d38), [0, h + 0.4, 0]),
      flowers(pts.filter((_, i) => i % 3 === 0), 0.17, pink), flowers(pts.filter((_, i) => i % 3 === 1), 0.15, 0xfff3e4), flowers(pts.filter((_, i) => i % 3 === 2), 0.13, 0xf2902a),
    );
  };
  const left = group(at(urn(1.7), [0, 0, 0]), at(urn(0.95), [0.95, 0, 0.55], [0, 1, 0], 0.8));
  return [
    { group: left, tick: idle(left) },
    { group: centre, tick: (t, k) => { centre.rotation.y = Math.sin(t * 0.3) * 0.2 + k; flameDots.scale.y = 1 + Math.sin(t * 12) * 0.05; } },
    { group: hang, tick: (t, k) => { hang.rotation.z = k * 0.2; chandelier.rotation.y = t * 0.15 + k * 2; } },
  ];
};

/* ---------------- IELTS and immigration ---------------- */

// Coarse hand-made outlines (longitude, latitude): decorative, not a reference map.
const LAND: [number, number][][] = [
  [[-165, 65], [-125, 70], [-95, 72], [-65, 60], [-55, 50], [-80, 27], [-97, 20], [-85, 10], [-105, 22], [-124, 40], [-135, 58]],
  [[-80, 8], [-50, 0], [-35, -8], [-48, -27], [-65, -45], [-72, -53], [-75, -20]],
  [[-15, 28], [10, 36], [32, 31], [50, 11], [40, -15], [28, -34], [15, -30], [8, 4], [-14, 10]],
  [[-9, 38], [0, 50], [10, 60], [28, 70], [70, 73], [110, 75], [170, 68], [140, 52], [122, 32], [108, 12], [96, 18], [78, 8], [68, 24], [50, 14], [36, 34], [20, 38]],
  [[114, -22], [130, -12], [143, -12], [153, -27], [146, -39], [130, -32], [115, -34]],
  [[-50, 60], [-25, 70], [-30, 82], [-60, 80]], [[-6, 50], [1, 52], [-4, 58]], [[131, 32], [141, 38], [143, 44]], [[96, 4], [112, 1], [120, -8], [104, -6]],
];

export const travel: PropSet = (accent) => {
  const gold = metal(GOLD, 0.25);
  const map = canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = css(mix(accent, 0x04101c, 0.82));
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo((i / 24) * w, 0); g.lineTo((i / 24) * w, h); g.stroke(); }
    for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(0, (i / 12) * h); g.lineTo(w, (i / 12) * h); g.stroke(); }
    g.fillStyle = css(mix(accent, 0xffffff, 0.35));
    g.strokeStyle = g.fillStyle;
    g.lineJoin = 'round';
    g.lineWidth = 12;
    for (const land of LAND) {
      g.beginPath();
      land.forEach(([lo, la], i) => g[i ? 'lineTo' : 'moveTo'](((lo + 180) / 360) * w, ((90 - la) / 180) * h));
      g.closePath(); g.fill(); g.stroke();
    }
  });
  const sphere = mesh(new THREE.SphereGeometry(1.08, 72, 56), new THREE.MeshPhysicalMaterial({ map, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }));
  const white = gloss(0xf6f8fb);
  const plane = group(
    mesh(new THREE.CapsuleGeometry(0.09, 0.6, 10, 24), white, [0, 0, 0], [0, 0, Math.PI / 2]),
    extrude(shape([[-0.06, 0], [0.12, 0], [-0.12, 0.62], [-0.22, 0.62]]), 0.02, white, [0, 0, 0], [Math.PI / 2, 0, 0], 0.008),
    extrude(shape([[-0.06, 0], [0.12, 0], [-0.12, -0.62], [-0.22, -0.62]]), 0.02, white, [0, 0, 0], [Math.PI / 2, 0, 0], 0.008),
    extrude(shape([[-0.38, 0.02], [-0.22, 0.02], [-0.36, 0.32], [-0.46, 0.32]]), 0.02, gloss(accent), undefined, undefined, 0.008),
    extrude(shape([[-0.38, -0.22], [-0.28, -0.22], [-0.24, 0], [-0.28, 0.22], [-0.38, 0.22]]), 0.015, white, undefined, [Math.PI / 2, 0, 0], 0.005),
  );
  const orbit = group(at(plane, [0, 0, 1.45], [0, 0, 0.12], 1.1));
  const trail = ring(1.45, 0.008, glow(0xffffff, 1.2), undefined, [Math.PI / 2, 0, 0], Math.PI * 1.1);
  orbit.add(trail);
  trail.rotation.z = Math.PI * 0.35;
  const globe = group(
    at(group(sphere, ring(1.22, 0.035, gold), ball(0.06, gold, [0, 1.22, 0]), ball(0.06, gold, [0, -1.22, 0])), [0, 1.95, 0], [0, 0, -0.41]),
    lathe([[0, 0], [0.75, 0], [0.78, 0.08], [0.3, 0.18], [0.09, 0.32], [0.07, 0.72], [0, 0.74]], gold),
    at(orbit, [0, 1.95, 0], [0.28, 0, 0.2]),
  );

  const shell = gloss(mix(accent, 0x000000, 0.1));
  const tan = matte(0x6e4527);
  const caseBody = group(
    box(1.5, 1.95, 0.62, shell, [0, 1.12, 0], undefined, 0.16),
    ...[-0.5, -0.25, 0, 0.25, 0.5].map((x) => box(0.05, 1.6, 0.66, shell, [x, 1.12, 0], undefined, 0.02)),
    ...[-0.55, 0.55].flatMap((x) => [cyl(0.09, 0.09, 0.08, matte(0x15171b), [x, 0.09, 0.18], [0, 0, Math.PI / 2]), cyl(0.09, 0.09, 0.08, matte(0x15171b), [x, 0.09, -0.18], [0, 0, Math.PI / 2])]),
    tube([[-0.3, 2.05, 0], [-0.3, 2.62, 0], [-0.22, 2.7, 0], [0.22, 2.7, 0], [0.3, 2.62, 0], [0.3, 2.05, 0]], 0.03, metal(STEEL)),
    box(0.4, 0.58, 0.03, matte(0xfff6e2), [0.42, 1.5, 0.36], [0, 0, 0.16]), ring(0.09, 0.012, tan, [0.38, 1.84, 0.36]),
  );

  const cover = canvasTexture(384, 540, (g, w, h) => {
    g.fillStyle = css(mix(accent, 0x05070c, 0.72));
    g.fillRect(0, 0, w, h);
    g.strokeStyle = g.fillStyle = '#e8c06a';
    g.lineWidth = 5;
    g.textAlign = 'center';
    g.font = '600 46px Georgia, serif';
    g.fillText('PASSPORT', w / 2, 110);
    g.beginPath(); g.arc(w / 2, 280, 92, 0, 7); g.stroke();
    for (const k of [0.35, 0.75]) { g.beginPath(); g.ellipse(w / 2, 280, 92 * k, 92, 0, 0, 7); g.stroke(); }
    for (const y of [-46, 0, 46]) { const dx = Math.sqrt(92 * 92 - y * y); g.beginPath(); g.moveTo(w / 2 - dx, 280 + y); g.lineTo(w / 2 + dx, 280 + y); g.stroke(); }
    g.fillRect(w / 2 - 34, 440, 68, 40);
  });
  const book = matte(mix(accent, 0x05070c, 0.72));
  const paper = matte(0xf7f2e6);
  const front = mesh(new THREE.BoxGeometry(1.36, 1.9, 0.05), [book, book, book, book, matte(0xffffff, { map: cover, roughness: 0.5 }), book] as unknown as THREE.Material, [0, 0, 0.09]);
  const passport = group(front, box(1.28, 1.82, 0.12, paper, [0, 0, 0]), box(1.36, 1.9, 0.05, book, [0, 0, -0.09]), at(box(0.72, 1.9, 0.02, matte(0xffffff), undefined, undefined, 0.01), [0.35, 0.42, -0.02], [0, 0, -0.1]));
  const docs = group(at(passport, [0, 1.7, 0], [0.05, -0.35, 0.12]));
  return [
    { group: caseBody, tick: idle(caseBody, 0.4) },
    { group: globe, tick: (t, k) => { sphere.rotation.y = t * 0.2 - 1.3 + k * 4; orbit.rotation.y = t * 0.5 + k * 2; } },
    { group: docs, tick: (t, k) => { docs.position.y = Math.sin(t * 0.9) * 0.08; docs.rotation.y = Math.sin(t * 0.5) * 0.16 + k * 3; } },
  ];
};

/* ---------------- coaching ---------------- */

export const study: PropSet = (accent) => {
  const gold = metal(GOLD, 0.22);
  const book = (w: number, h: number, d: number, color: THREE.ColorRepresentation, y: number, rot: number) => at(group(
    box(w, h * 0.12, d, gloss(color), [0, h * 0.44, 0], undefined, 0.015), box(w, h * 0.12, d, gloss(color), [0, -h * 0.44, 0], undefined, 0.015),
    box(w * 0.95, h * 0.78, d * 0.95, matte(0xf4ecd9), [w * 0.0, 0, 0], undefined, 0.01), box(0.07, h, d, gloss(color), [-w / 2, 0, 0], undefined, 0.03),
    box(0.075, h * 0.3, d * 1.002, gold, [-w / 2 - 0.004, 0, 0], undefined, 0.01),
  ), [0, y, 0], [0, rot, 0]);
  const cap = group(
    lathe([[0, 0.42], [0.5, 0.4], [0.56, 0.1], [0.58, 0], [0.52, 0], [0.5, 0.3], [0, 0.34]], matte(0x14161c)),
    box(1.75, 0.07, 1.75, matte(0x181b22, { roughness: 0.5 }), [0, 0.45, 0], [0, Math.PI / 4, 0], 0.02), ball(0.06, gold, [0, 0.52, 0]),
  );
  const tassel = group(tube([[0, 0.5, 0], [0.55, 0.52, 0.35], [0.82, 0.44, 0.52], [0.86, 0.1, 0.55]], 0.018, gold), strands(Array.from({ length: 16 }, (_, i) => ({ pts: [[0.86, 0.1, 0.55], [0.86 + Math.cos(i) * 0.05, -0.1, 0.55 + Math.sin(i) * 0.05], [0.86 + Math.cos(i) * 0.07, -0.34, 0.55 + Math.sin(i) * 0.07]] as V3[], r: 0.012 })), metal(GOLD, 0.4), 8, 4));
  const hat = group(cap, tassel);
  const cols = [0x1f4e79, accent, 0x8c2f39, 0x2f6b4f, 0xe7dfcf];
  const pile = group(...cols.map((c, i) => book(2.1 - i * 0.09, 0.34, 1.5, c, 0.17 + i * 0.35, [0.1, -0.16, 0.2, -0.05, 0.12][i])), at(hat, [0, 1.78, 0], [0.06, 0.2, -0.08], 1.1));

  const wood = matte(0xf0cf9a);
  const pencil = group(
    cyl(0.2, 0.2, 2.0, gloss(accent, { flatShading: true }), [0, 1.35, 0], undefined, 6), cyl(0.2, 0.05, 0.36, wood, [0, 0.17, 0], undefined, 24), cyl(0.052, 0.0, 0.12, matte(0x22242a), [0, 0.04, 0]),
    cyl(0.21, 0.21, 0.2, metal(STEEL), [0, 2.42, 0]), cyl(0.2, 0.2, 0.26, matte(0xef7f8a), [0, 2.63, 0]),
  );
  const ruler = box(0.34, 2.5, 0.05, matte(0xffffff, { map: canvasTexture(64, 512, (g, w, h) => {
    g.fillStyle = '#f2d16b'; g.fillRect(0, 0, w, h); g.fillStyle = '#33291a';
    for (let i = 0; i < 40; i++) g.fillRect(0, i * 13, i % 5 ? 16 : 30, 2);
  }) }), [0.75, 1.25, -0.15], [0, -0.2, -0.16]);
  const tools = group(at(pencil, [-0.15, 0.05, 0], [0, 0, 0.14]), ruler);

  const atomRings = [0, 1, 2].map((i) => {
    const o = group(ring(0.95, 0.022, metal(accent, 0.3), undefined, [Math.PI / 2, 0, 0]), ball(0.1, glow(accent, 1.4), [0.95, 0, 0]));
    o.rotation.set(0.3, 0, (i * Math.PI) / 3 + 0.4);
    return o;
  });
  const atom = group(...atomRings, ball(0.2, gloss(0xef6a3a), [0.08, 0.05, 0]), ball(0.2, gloss(0x3fa7d6), [-0.12, 0.05, 0.08]), ball(0.2, gloss(0xf4c430), [0, -0.14, -0.05]));
  const model = group(at(atom, [0, 2.05, 0], [0, 0, 0], 1.05), cyl(0.04, 0.04, 1.05, metal(STEEL), [0, 0.6, 0]), cyl(0.5, 0.56, 0.14, gloss(0x1b1e25), [0, 0.07, 0]));
  return [
    { group: tools, tick: (t, k) => { tools.rotation.y = Math.sin(t * 0.4) * 0.2; pencil.rotation.z = 0.14 + Math.sin(t * 1.2) * 0.03 + k * 0.5; } },
    { group: pile, tick: (t, k) => { pile.rotation.y = 0.35 + Math.sin(t * 0.3) * 0.12; hat.position.y = 1.78 + Math.abs(k) * 1.1; hat.rotation.y = 0.2 + k * 4; } },
    { group: model, tick: (t, k) => { atomRings.forEach((o, i) => { o.rotation.y = t * (0.5 + i * 0.2) + k * 4; }); atom.rotation.y = t * 0.15; } },
  ];
};

/* ---------------- jewellery ---------------- */

const gemMat = (color: THREE.ColorRepresentation) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.02, metalness: 0.35, flatShading: true, clearcoat: 1, iridescence: 0.7, envMapIntensity: 3.2, emissive: color, emissiveIntensity: 0.1,
});
const gem = (r: number, color: THREE.ColorRepresentation, seg = 12) => {
  const m = lathe([[0, -r], [r * 0.5, -r * 0.48], [r, 0], [r, r * 0.05], [r * 0.82, r * 0.24], [r * 0.56, r * 0.38], [0, r * 0.38]], gemMat(color), undefined, seg);
  return m;
};

export const jewels: PropSet = (accent) => {
  const gold = metal(GOLD, 0.15);
  const velvet = matte(mix(accent, 0x100510, 0.82), { roughness: 1 });
  const stone = gem(0.52, 0xe8f4ff);
  const band = group(
    ring(0.92, 0.105, gold, [0, 1.12, 0]),
    many(new THREE.OctahedronGeometry(0.065), gemMat(0xffffff), Array.from({ length: 22 }, (_, i) => { const a = Math.PI / 2 + (i < 11 ? 0.42 + i * 0.12 : -0.42 - (i - 11) * 0.12); return { p: [Math.cos(a) * 0.99, 1.12 + Math.sin(a) * 0.99, 0.0] as V3 }; })),
    ...[0, 1, 2, 3, 4, 5].map((i) => tube([[0, 2.0, 0], [Math.cos(i * 1.047) * 0.3, 2.2, Math.sin(i * 1.047) * 0.3], [Math.cos(i * 1.047) * 0.52, 2.62, Math.sin(i * 1.047) * 0.52]], 0.032, gold, false, 20)),
    at(stone, [0, 2.6, 0]),
  );
  const box1 = group(box(1.8, 0.5, 1.5, velvet, [0, 0.25, 0], undefined, 0.1), box(1.84, 0.05, 1.54, gold, [0, 0.36, 0], undefined, 0.02));
  const centre = group(box1, at(band, [0, 0.38, 0], [0, 0, 0], 0.98));

  // A necklace on a velvet bust.
  const bust = lathe([[0, 0], [0.5, 0], [0.55, 0.06], [0.24, 0.18], [0.2, 0.5], [0.5, 0.75], [0.92, 1.1], [1.02, 1.45], [0.9, 1.72], [0.5, 1.92], [0.3, 2.1], [0.26, 2.6], [0.24, 2.85], [0, 2.9]], matte(0x15131a, { roughness: 0.95 }));
  bust.scale.z = 0.62;
  const line = (drop: number, w: number): V3[] => [[-0.26, 2.32, -0.06], [-w * 0.8, 1.95, 0.32], [-w * 0.5, 1.95 - drop * 0.7, 0.58], [0, 1.95 - drop, 0.68], [w * 0.5, 1.95 - drop * 0.7, 0.58], [w * 0.8, 1.95, 0.32], [0.26, 2.32, -0.06]];
  const n1 = along(line(0.42, 0.6), 34);
  const n2 = along(line(0.7, 0.78), 42);
  const drops = n2.slice(8, 34);
  const pendant = at(gem(0.17, accent), [0, 1.0, 0.72], [Math.PI / 2, 0, 0]);
  const neck = group(
    bust,
    many(new THREE.SphereGeometry(0.055, 14, 10), gloss(0xfff8ea, { iridescence: 0.5 }), n1.map((p) => ({ p }))),
    many(new THREE.SphereGeometry(0.05, 14, 10), gold, n2.map((p) => ({ p }))),
    many(new THREE.OctahedronGeometry(0.07), gemMat(accent), drops.map(([x, y, z]) => ({ p: [x, y - 0.13, z + 0.02] as V3, s: [0.8, 1.4, 0.8] as V3 }))),
    pendant, ring(0.19, 0.03, gold, [0, 1.0, 0.71]),
  );

  const bangles = group(
    cyl(0.6, 0.7, 0.24, velvet, [0, 0.12, 0]), cyl(0.36, 0.36, 2.0, velvet, [0, 1.2, 0]),
    ...Array.from({ length: 9 }, (_, i) => {
      const y = 0.45 + i * 0.19;
      return i % 3 === 1
        ? group(ring(0.62, 0.05, gloss(accent), [0, y, 0], [Math.PI / 2, 0, 0]), many(new THREE.OctahedronGeometry(0.05), gemMat(0xffffff), Array.from({ length: 22 }, (_, j) => ({ p: [Math.cos(j * 0.2856) * 0.66, y, Math.sin(j * 0.2856) * 0.66] as V3 }))))
        : ring(0.62, 0.055, gold, [0, y, 0], [Math.PI / 2 + (i % 2 ? 0.05 : -0.04), 0, 0]);
    }),
    at(gem(0.3, accent), [0, 2.55, 0]),
  );
  return [
    { group: neck, tick: idle(neck, 0.2, 0.8) },
    { group: centre, tick: (t, k) => { band.rotation.y = 0.45 + Math.sin(t * 0.45) * 0.5 + k * 4; stone.rotation.y = t * 0.3; } },
    { group: bangles, tick: (t, k) => { bangles.rotation.y = t * 0.2 + k * 3; } },
  ];
};

/* ---------------- clothing ---------------- */

/** Dressmaker's stand; clothes are lathe shells with real pleats. */
function dressForm(profile: [number, number][], mat: THREE.MeshStandardMaterial, trim: THREE.Material, pleats: number, depth: number): Prop {
  const sway = newSway();
  const geo = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 220);
  const p = geo.attributes.position;
  const waist = 1.95;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = Math.max(0, (waist - y) / waist);
    const s = 1 + Math.sin(a * pleats + Math.sin(a * 3) * 0.8) * depth * k;
    p.setXYZ(i, x * s, y, z * s * (y > waist ? 0.72 : 0.72 + 0.24 * Math.min(1, k * 2)));
  }
  geo.computeVertexNormals();
  swaying(mat, sway, waist, 0.012);
  const stand = metal(GOLD, 0.25);
  const g = group(
    mesh(geo, mat), cyl(0.045, 0.045, 0.6, stand, [0, 0.25, 0]), cyl(0.42, 0.46, 0.06, stand, [0, 0.03, 0]),
    lathe([[0, 3.36], [0.05, 3.34], [0.12, 3.24], [0.1, 3.2], [0.14, 3.14], [0.15, 2.92]], stand),
    (() => { const b = ring(0.31, 0.035, trim, [0, waist, 0], [Math.PI / 2, 0, 0]); b.scale.y = 0.76; return b; })(),
  );
  return { group: g, sway, tick: (t, k) => { g.rotation.y = Math.sin(t * 0.32 + pleats) * 0.3 + k * 1.6; } };
}

const GOWN: [number, number][] = [[1.18, 0.12], [1.12, 0.3], [0.94, 0.7], [0.7, 1.15], [0.45, 1.6], [0.29, 1.95], [0.3, 2.1], [0.38, 2.35], [0.42, 2.55], [0.4, 2.7], [0.3, 2.84], [0.15, 2.94]];
const SHEATH: [number, number][] = [[0.62, 0.35], [0.56, 0.6], [0.47, 1.0], [0.48, 1.4], [0.45, 1.65], [0.3, 1.95], [0.31, 2.1], [0.39, 2.35], [0.42, 2.55], [0.4, 2.7], [0.3, 2.84], [0.15, 2.94]];
const KURTA: [number, number][] = [[0.8, 0.72], [0.76, 0.9], [0.62, 1.3], [0.47, 1.65], [0.33, 1.95], [0.33, 2.1], [0.39, 2.35], [0.42, 2.55], [0.4, 2.7], [0.3, 2.84], [0.15, 2.94]];
const satin = (color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, sheen: 1, sheenRoughness: 0.35, sheenColor: mix(color, 0xffffff, 0.5), side: THREE.DoubleSide, ...o });

export const boutique: PropSet = (accent) => {
  const gold = metal(GOLD, 0.25);
  const left = dressForm(SHEATH, satin(0x17171d, { roughness: 0.25 }), gold, 9, 0.03);
  const mid = dressForm(GOWN, satin(accent), gold, 17, 0.09);
  mid.group.scale.setScalar(1.06);

  // Clothes rail.
  const rail = group(
    tube([[-0.95, 0.05, 0], [-0.95, 2.6, 0], [-0.88, 2.72, 0], [0.88, 2.72, 0], [0.95, 2.6, 0], [0.95, 0.05, 0]], 0.035, gold),
    box(0.09, 0.07, 0.9, gold, [-0.95, 0.04, 0]), box(0.09, 0.07, 0.9, gold, [0.95, 0.04, 0]),
  );
  const cloth = [0xf2e9dc, mix(accent, 0x000000, 0.45), 0x274156, 0xc98f5a, accent];
  const hung = cloth.map((c, i) => {
    const s = shape([[-0.12, 0], [-0.42, -0.16], [-0.56, -0.7], [-0.4, -0.76], [-0.33, -0.45], [-0.36, -1.5 - (i % 2) * 0.25], [0.36, -1.5 - (i % 2) * 0.25], [0.33, -0.45], [0.4, -0.76], [0.56, -0.7], [0.42, -0.16], [0.12, 0], [0, -0.1]]);
    return at(group(extrude(s, 0.1, satin(c), undefined, undefined, 0.035), tube([[0, -0.04, 0], [0, 0.1, 0], [0.06, 0.18, 0], [0, 0.24, 0], [-0.05, 0.19, 0]], 0.014, metal(STEEL)), tube([[-0.36, -0.1, 0], [0, 0.02, 0], [0.36, -0.1, 0]], 0.022, gold)), [-0.6 + i * 0.3, 2.5, 0], [0, 1.05, 0]);
  });
  rail.add(...hung);
  return [left, mid, { group: rail, tick: (t, k) => { hung.forEach((h, i) => { h.rotation.z = Math.sin(t * 0.9 + i) * 0.02 + k * 0.4 * (i % 2 ? 1 : 0.7); }); rail.rotation.y = -0.35; } }];
};

export const phulkariSet: PropSet = (accent) => {
  const silks = ['#ffd23f', '#ff7a1a', '#f7f1e3', css(mix(accent, 0xffffff, 0.15)), '#39b36b'];
  const ground = css(mix(accent, 0x3a0612, 0.55));
  const gold = metal(GOLD, 0.25);
  const mid = dressForm(KURTA, satin(0xffffff, { map: phulkari(ground, silks, [4, 2]), roughness: 0.6 }), gold, 13, 0.05);
  // Patiala salwar below the kurta, and a dupatta over the shoulder.
  const salwar = satin(0xffd23f, { roughness: 0.55 });
  for (const s of [-1, 1]) mid.group.add(lathe([[0.1, 0.1], [0.17, 0.12], [0.2, 0.2], [0.36, 0.42], [0.42, 0.75], [0.3, 1.1]], salwar, [s * 0.3, 0, 0], 28));
  mid.group.scale.setScalar(1.05);

  const sheet = (w: number, h: number, folds: number, map: THREE.Texture): { m: THREE.Mesh; sway: ReturnType<typeof newSway> } => {
    const sway = newSway();
    const geo = new THREE.PlaneGeometry(w, h, 120, 40);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w; const v = 0.5 - p.getY(i) / h;
      p.setX(i, p.getX(i) * (0.78 + 0.22 * v));
      p.setZ(i, Math.sin(u * folds * 6.28 + v * 1.3) * (0.07 + 0.09 * v));
    }
    geo.computeVertexNormals();
    return { m: mesh(geo, swaying(satin(0xffffff, { map, roughness: 0.6 }), sway, h / 2, 0.02)), sway };
  };
  const d = sheet(1.9, 2.35, 5, phulkari(css(mix(accent, 0x000000, 0.25)), silks, [3, 4]));
  const fringe = many(new THREE.CylinderGeometry(0.012, 0.03, 0.2, 6), gold, Array.from({ length: 24 }, (_, i) => ({ p: [-0.92 + i * 0.08, 0.32, 0] as V3 })));
  const hang = group(
    at(d.m, [0, 1.6, 0]), fringe, cyl(0.05, 0.05, 2.3, gold, [0, 2.8, 0], [0, 0, Math.PI / 2]), ball(0.1, gold, [-1.18, 2.8, 0]), ball(0.1, gold, [1.18, 2.8, 0]),
    cyl(0.035, 0.035, 2.8, gold, [-1.0, 1.4, -0.12]), cyl(0.035, 0.035, 2.8, gold, [1.0, 1.4, -0.12]), box(0.1, 0.06, 0.8, gold, [-1.0, 0.03, -0.1]), box(0.1, 0.06, 0.8, gold, [1.0, 0.03, -0.1]),
  );

  const spool = (color: THREE.ColorRepresentation, pos: V3, s: number) => {
    const wood = matte(0xffffff, { map: woodTexture('#c08a52', '#6b4220', 2) });
    return at(group(cyl(0.42, 0.42, 0.1, wood, [0, 0.05, 0]), cyl(0.42, 0.42, 0.1, wood, [0, 0.95, 0]), cyl(0.31, 0.31, 0.82, gloss(color, { roughness: 0.5, clearcoat: 0.3 }), [0, 0.5, 0]),
      many(new THREE.TorusGeometry(0.315, 0.016, 6, 40), gloss(color), Array.from({ length: 22 }, (_, i) => ({ p: [0, 0.12 + i * 0.036, 0] as V3, r: [Math.PI / 2 + (i % 2 ? 0.03 : -0.03), 0, 0] as V3 })))), pos, [0, 0, 0], s);
  };
  const needle = at(group(cyl(0.028, 0.004, 1.9, metal(STEEL, 0.12), [0, 0, 0]), ring(0.055, 0.016, metal(STEEL, 0.12), [0, 0.98, 0])), [0.15, 2.5, 0.2], [0, 0, 0.62]);
  const thread = tube([[-0.42, 3.28, 0.2], [-0.9, 2.9, 0.3], [-0.4, 2.35, 0.5], [0.5, 2.1, 0.5], [0.3, 1.4, 0.45], [0.0, 1.2, 0.3]], 0.016, gloss(0xff7a1a));
  const threads = group(spool('#ffd23f', [-0.5, 0, 0], 1), spool(accent, [0.5, 0, 0.1], 1), spool('#39b36b', [0, 0, 0.75], 0.75), spool('#ff7a1a', [0, 0.98, 0], 0.95), needle, thread);
  return [
    { group: hang, sway: d.sway, tick: () => { hang.rotation.y = 0.35; } },
    mid,
    { group: threads, tick: idle(threads, 0, 1.6) },
  ];
};

/* ---------------- clinic ---------------- */

export const clinic: PropSet = (accent) => {
  const white = gloss(0xf4f8fb);
  const tint = gloss(accent);
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.95);
  heartShape.bezierCurveTo(-0.35, -0.6, -1.1, -0.15, -1.1, 0.42);
  heartShape.bezierCurveTo(-1.1, 0.95, -0.35, 1.12, 0, 0.55);
  heartShape.bezierCurveTo(0.35, 1.12, 1.1, 0.95, 1.1, 0.42);
  heartShape.bezierCurveTo(1.1, -0.15, 0.35, -0.6, 0, -0.95);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.3, bevelSegments: 14, curveSegments: 40 });
  heartGeo.translate(0, 0, -0.09);
  const heart = mesh(heartGeo, gloss(0xe23b4e));
  const pulse = tube([[-1.1, 0, 0.5], [-0.5, 0, 0.5], [-0.35, 0.16, 0.5], [-0.2, -0.3, 0.5], [0, 0.5, 0.5], [0.18, -0.34, 0.5], [0.32, 0.1, 0.5], [0.45, 0, 0.5], [1.1, 0, 0.5]], 0.032, glow(0xffffff, 1.4), false, 160);
  const beat = group(heart, pulse);
  const steel = metal(STEEL, 0.18);
  const rubber = gloss(0x1b2a38, { roughness: 0.4 });
  const scope = group(
    tube([[-0.55, 3.35, -0.2], [-0.85, 2.7, 0], [-1.45, 1.8, 0.1], [-1.15, 0.7, 0.35], [0, 0.25, 0.6], [1.05, 0.5, 0.6], [1.45, 1.1, 0.5]], 0.065, rubber, false, 140),
    tube([[0.55, 3.35, -0.2], [0.85, 2.7, 0], [1.35, 2.2, 0], [1.1, 1.0, 0.1], [0.1, 0.27, 0.55]], 0.065, rubber, false, 120),
    tube([[-0.55, 3.35, -0.2], [-0.5, 3.6, -0.15], [-0.32, 3.72, -0.1]], 0.04, steel), tube([[0.55, 3.35, -0.2], [0.5, 3.6, -0.15], [0.32, 3.72, -0.1]], 0.04, steel),
    ball(0.08, rubber, [-0.3, 3.73, -0.1]), ball(0.08, rubber, [0.3, 3.73, -0.1]),
    at(group(cyl(0.36, 0.36, 0.14, steel, undefined, [Math.PI / 2, 0, 0]), cyl(0.3, 0.3, 0.17, tint, undefined, [Math.PI / 2, 0, 0]), cyl(0.12, 0.2, 0.2, steel, [0, 0, -0.14], [Math.PI / 2, 0, 0])), [1.5, 1.35, 0.5], [0, 0.2, 0]),
  );
  const centre = group(at(beat, [0, 1.95, 0.1], [0, 0, 0], 0.92), scope);
  centre.scale.setScalar(0.94);

  const capsule = (a: THREE.Material, b: THREE.Material) => group(
    mesh(new THREE.SphereGeometry(0.34, 36, 18, 0, 6.2832, 0, Math.PI / 2), a, [0, 0.5, 0]), cyl(0.34, 0.34, 0.5, a, [0, 0.25, 0]),
    cyl(0.32, 0.32, 0.5, b, [0, -0.25, 0]), mesh(new THREE.SphereGeometry(0.32, 36, 18, 0, 6.2832, Math.PI / 2, Math.PI / 2), b, [0, -0.5, 0]),
  );
  const c1 = at(capsule(tint, white), [0, 1.95, 0], [0, 0, 0.5], 1.15);
  const pills = group(c1, at(capsule(gloss(0xe23b4e), white), [-0.4, 0.4, 0.4], [0.2, 0.4, Math.PI / 2]), at(capsule(gloss(0xf4b63f), white), [0.55, 0.34, -0.2], [0, -0.5, Math.PI / 2], 0.9),
    cyl(0.34, 0.34, 0.14, white, [0.75, 0.08, 0.7]), box(0.5, 0.02, 0.04, matte(0xc9d5de), [0.75, 0.155, 0.7]));

  const plus = shape([[-0.3, -0.9], [0.3, -0.9], [0.3, -0.3], [0.9, -0.3], [0.9, 0.3], [0.3, 0.3], [0.3, 0.9], [-0.3, 0.9], [-0.3, 0.3], [-0.9, 0.3], [-0.9, -0.3], [-0.3, -0.3]]);
  const cross = group(extrude(plus, 0.34, tint, undefined, undefined, 0.09));
  const sign = group(at(cross, [0, 1.95, 0]), cyl(0.06, 0.06, 0.8, steel, [0, 0.5, 0]), cyl(0.55, 0.62, 0.14, white, [0, 0.07, 0]));
  return [
    { group: pills, tick: (t, k) => { c1.position.y = 1.95 + Math.sin(t) * 0.1; c1.rotation.set(0, t * 0.4, 0.5 + k * 4); } },
    { group: centre, tick: (t, k) => { const b = Math.max(0, Math.sin(t * 5)) ** 6 * 0.05 + Math.abs(k) * 0.12; beat.scale.setScalar(0.92 * (1 + b)); centre.rotation.y = Math.sin(t * 0.4) * 0.22; } },
    { group: sign, tick: (t, k) => { cross.rotation.y = Math.sin(t * 0.5) * 0.5 + k * 3; } },
  ];
};
