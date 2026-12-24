import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Small modelling kit shared by every industry's stage props. Units: floor is y = 0, a prop is about 3 tall. */

export type V3 = [number, number, number];

/** Shared by every swaying material (hair, cloth): `time` runs always, `kick` is the click impulse. */
export interface SwayUniforms {
  time: { value: number };
  kick: { value: number };
}

export interface Prop {
  group: THREE.Group;
  /** Called every frame. `kick` springs around 0 after a click. */
  tick?: (time: number, kick: number) => void;
  sway?: SwayUniforms;
}

/** Deterministic random, so a site always looks the same. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type MatOpts = THREE.MeshPhysicalMaterialParameters;

export const matte = (color: THREE.ColorRepresentation, o: MatOpts = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
export const gloss = (color: THREE.ColorRepresentation, o: MatOpts = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
export const metal = (color: THREE.ColorRepresentation, rough = 0.24, o: MatOpts = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 1, ...o });
export const glow = (color: THREE.ColorRepresentation, power = 1.6) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.5 });

export const GOLD = 0xe2b04a;
export const STEEL = 0xc9d1da;
export const COPPER = 0xc8713a;

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const box = (w: number, h: number, d: number, mat: THREE.Material, pos?: V3, rot?: V3, r = 0.04) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, pos, rot);
export const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, pos?: V3, rot?: V3, seg = 40) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, pos, rot);
export const ball = (r: number, mat: THREE.Material, pos?: V3, scale: V3 = [1, 1, 1]) => {
  const m = mesh(new THREE.SphereGeometry(r, 36, 28), mat, pos);
  m.scale.set(...scale);
  return m;
};
export const ring = (r: number, t: number, mat: THREE.Material, pos?: V3, rot?: V3, arc = Math.PI * 2) =>
  mesh(new THREE.TorusGeometry(r, t, 20, 72, arc), mat, pos, rot);
export const lathe = (pts: [number, number][], mat: THREE.Material, pos?: V3, seg = 64) =>
  mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat, pos);
export const tube = (pts: V3[], r: number, mat: THREE.Material, closed = false, seg = 80) =>
  mesh(new THREE.TubeGeometry(curve(pts, closed), seg, r, 12, closed), mat);
export const curve = (pts: V3[], closed = false) =>
  new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed);

export function extrude(shape: THREE.Shape, depth: number, mat: THREE.Material, pos?: V3, rot?: V3, bevel = 0.02): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  return mesh(geo, mat, pos, rot);
}

export function shape(pts: [number, number][]): THREE.Shape {
  return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
}

export function group(...children: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}

export function at<T extends THREE.Object3D>(o: T, pos: V3, rot: V3 = [0, 0, 0], scale = 1): T {
  o.position.set(...pos);
  o.rotation.set(...rot);
  o.scale.setScalar(scale);
  return o;
}

/** One geometry copied to many places: petals, bulbs, stitches. */
export function many(geo: THREE.BufferGeometry, mat: THREE.Material, places: { p: V3; r?: V3; s?: number | V3 }[]): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geo, mat, places.length);
  const o = new THREE.Object3D();
  places.forEach(({ p, r = [0, 0, 0], s = 1 }, i) => {
    o.position.set(...p);
    o.rotation.set(...r);
    if (typeof s === 'number') o.scale.setScalar(s);
    else o.scale.set(...s);
    o.updateMatrix();
    inst.setMatrixAt(i, o.matrix);
  });
  inst.castShadow = true;
  inst.receiveShadow = true;
  return inst;
}

/** Tapered strands merged into one mesh: hair, wheat, thread, fringe. */
export function strands(paths: { pts: V3[]; r: number; shade?: number }[], mat: THREE.MeshStandardMaterial, seg = 26, radial = 5, tip = 0.25): THREE.Mesh {
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const geos = paths.map(({ pts, r, shade = 1 }) => {
    const path = curve(pts);
    const geo = new THREE.TubeGeometry(path, seg, r, radial, false);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3).fill(shade);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const k = t < 0.6 ? 1 : 1 - ((t - 0.6) / 0.4) ** 2 * (1 - tip);
      path.getPointAt(t, c);
      for (let j = 0; j <= radial; j++) {
        const n = i * (radial + 1) + j;
        v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(k).add(c);
        pos.setXYZ(n, v.x, v.y, v.z);
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  });
  mat.vertexColors = true;
  return mesh(mergeGeometries(geos), mat);
}

/** Makes everything below `topY` hang and swing, a little always and a lot after a click. */
export function swaying<T extends THREE.Material>(mat: T, sway: SwayUniforms, topY: number, amount = 0.03): T {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSwayTime = sway.time;
    shader.uniforms.uSwayKick = sway.kick;
    shader.vertexShader = `uniform float uSwayTime;\nuniform float uSwayKick;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float hang = clamp(${topY.toFixed(3)} - position.y, 0.0, 4.0);
      transformed.x += hang * (sin(uSwayTime * 1.1 + position.y * 1.7) * ${amount.toFixed(4)} + uSwayKick * 0.34);
      transformed.z += hang * (cos(uSwayTime * 0.9 + position.x * 2.0) * ${(amount * 0.7).toFixed(4)} + abs(uSwayKick) * 0.12);`,
    );
  };
  mat.customProgramCacheKey = () => `sway${topY}:${amount}`;
  return mat;
}

export const newSway = (): SwayUniforms => ({ time: { value: 0 }, kick: { value: 0 } });

/* ---------- procedural textures: no image files, so nothing to load or license ---------- */

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

export const css = (c: THREE.ColorRepresentation) => `#${new THREE.Color(c).getHexString()}`;
export const mix = (a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);

export function marble(base: string, vein: string, seed: number): THREE.CanvasTexture {
  const r = rng(seed);
  return canvasTexture(512, 768, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = vein;
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      let x = r() * w * 1.4 - w * 0.2;
      let y = -20;
      const lean = 0.5 + r() * 0.9;
      g.globalAlpha = 0.08 + r() * 0.4;
      g.lineWidth = r() < 0.2 ? 5 + r() * 7 : 0.6 + r() * 2;
      g.beginPath();
      g.moveTo(x, y);
      while (y < h + 20) {
        x += (r() - 0.5) * 46 + lean * 12;
        y += 14 + r() * 30;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

export function woodTexture(base: string, dark: string, seed: number): THREE.CanvasTexture {
  const r = rng(seed);
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = dark;
    for (let i = 0; i < 46; i++) {
      const y = r() * h;
      g.globalAlpha = 0.1 + r() * 0.3;
      g.lineWidth = 0.6 + r() * 2;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + r() * 12 - 6, w * 0.6, y + r() * 12 - 6, w, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

/** Phulkari-style darn stitch: concentric diamonds of slanted silk stitches on a plain ground. */
export function phulkari(ground: string, silks: string[], repeat: [number, number]): THREE.CanvasTexture {
  return canvasTexture(512, 512, (g, w) => {
    g.fillStyle = ground;
    g.fillRect(0, 0, w, w);
    const n = 32;
    const s = w / n;
    g.lineWidth = s * 0.36;
    g.lineCap = 'round';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const dx = Math.abs((x % 16) + 0.5 - 8);
        const dy = Math.abs((y % 16) + 0.5 - 8);
        const d = Math.floor(dx + dy);
        if (d === 4 || d === 8 || d > 10) continue;
        g.strokeStyle = silks[d % silks.length];
        const up = (x % 16 < 8) !== (y % 16 < 8);
        g.beginPath();
        g.moveTo((x + 0.18) * s, (y + (up ? 0.8 : 0.2)) * s);
        g.lineTo((x + 0.82) * s, (y + (up ? 0.2 : 0.8)) * s);
        g.stroke();
      }
    }
  }, repeat);
}
