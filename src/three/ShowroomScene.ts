import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  effectiveFogDensity,
  hasFog,
  hasSnow,
  MAX_PARTICLES,
  MAX_SNOWFLAKES,
  type CameraState,
  type SceneSettings,
  type WeatherMode,
} from '../lib/sceneConfig';

gsap.registerPlugin(ScrollTrigger);

const BG = 0x0b0f17;
const FLOOR_Y = -2.3;
const MIST_LAYERS = 10;
const SNOW_BOUNDS = { x: 18, minY: -3, maxY: 6, z: 11 };

interface CameraPose {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

const POSES: Record<CameraState, CameraPose> = {
  hero: { position: new THREE.Vector3(0, 0.4, 10), target: new THREE.Vector3(0, 0.3, 0), fov: 38 },
  scroll: { position: new THREE.Vector3(4.6, 3.1, 7.2), target: new THREE.Vector3(0, -0.2, 0), fov: 32 },
};

interface ShowroomSceneOptions {
  container: HTMLElement;
  /** Accessible description for the canvas the scene creates. */
  label: string;
  settings: SceneSettings;
  camera: CameraState;
  reducedMotion: boolean;
}

/**
 * Imperative Three.js scene, kept outside React's render cycle.
 * React only calls update / pulse / setCameraState / dispose.
 */
export class ShowroomScene {
  /** Created per instance, so a remount (e.g. React StrictMode) never reuses a lost WebGL context. */
  readonly canvas: HTMLCanvasElement;
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly fog: THREE.FogExp2;
  private readonly cluster = new THREE.Group();
  private readonly panels: THREE.Mesh[] = [];
  private readonly panelBaseY: number[] = [];
  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly panelMat: THREE.MeshPhysicalMaterial;
  private readonly edgeMat: THREE.LineBasicMaterial;
  private readonly coreMat: THREE.MeshStandardMaterial;
  private readonly floorMat: THREE.MeshBasicMaterial;
  private readonly floor: THREE.Mesh;
  private readonly particleMat: THREE.PointsMaterial;
  private readonly particleGeo: THREE.BufferGeometry;
  private readonly particleSpeed = new Float32Array(MAX_PARTICLES);
  private readonly rimLights: THREE.PointLight[] = [];
  private readonly envTexture: THREE.Texture;
  private readonly floorTexture: THREE.CanvasTexture;

  // Atmosphere: snowfall + ground mist bank.
  private readonly snowGeo: THREE.BufferGeometry;
  private readonly snowMat: THREE.PointsMaterial;
  private readonly snowPoints: THREE.Points;
  private readonly snowSpeed = new Float32Array(MAX_SNOWFLAKES);
  private readonly snowTexture: THREE.CanvasTexture;
  private readonly mistTexture: THREE.CanvasTexture;
  private readonly mist: { sprite: THREE.Sprite; mat: THREE.SpriteMaterial; f: number; drift: number }[] = [];
  private weather: WeatherMode;
  private fogDepth: number;
  private snowFall: number;
  private weatherTween: gsap.core.Tween | null = null;

  private readonly accent = new THREE.Color();
  private accentHex: string;
  private parallax: number;
  private reducedMotion: boolean;

  // Animated scalar state (tweened by GSAP).
  private readonly state = { camMix: 0, pulse: 0, scroll: 0, fog: 0, mist: 0, snow: 0 };
  private cameraState: CameraState;

  private pointerTarget = new THREE.Vector2();
  private pointer = new THREE.Vector2();
  private readonly lookTarget = new THREE.Vector3();
  private idleAngle = 0;
  private elapsed = 0;

  private rafId = 0;
  private lastTime = 0;
  private running = false;
  private dirty = true;
  private inView = true;
  private pageVisible = !document.hidden;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;
  private scrollTrigger: ScrollTrigger | null = null;
  private readonly tweens = new Set<gsap.core.Animation>();

  constructor(opts: ShowroomSceneOptions) {
    this.container = opts.container;
    this.reducedMotion = opts.reducedMotion;
    this.parallax = opts.settings.parallax;
    this.cameraState = opts.camera;
    this.state.camMix = opts.camera === 'scroll' ? 1 : 0;
    this.accentHex = opts.settings.accent;
    this.accent.set(opts.settings.accent);
    this.weather = opts.settings.weather;
    this.fogDepth = opts.settings.fogDepth;
    this.snowFall = opts.settings.snowSpeed;
    this.state.fog = effectiveFogDensity(opts.settings);
    this.state.mist = hasFog(this.weather) ? 1 : 0;
    this.state.snow = hasSnow(this.weather) ? 1 : 0;

    // Renderer -----------------------------------------------------------
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', opts.label);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(BG, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    // Scene & camera -----------------------------------------------------
    this.fog = new THREE.FogExp2(BG, this.state.fog);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(BG);

    this.camera = new THREE.PerspectiveCamera(POSES.hero.fov, 1, 0.1, 100);

    // Procedural environment map for glass reflections (no external files).
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.envTexture = pmrem.fromScene(room, 0.04).texture;
    room.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m: THREE.Material) => m.dispose());
      }
    });
    pmrem.dispose();
    this.scene.environment = this.envTexture;

    // Materials ------------------------------------------------------------
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a2436,
      metalness: 0.1,
      transparent: true,
      ior: 1.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.panelMat = new THREE.MeshPhysicalMaterial({
      color: 0x223049,
      metalness: 0.05,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.edgeMat = new THREE.LineBasicMaterial({ color: this.accent, fog: false });
    this.coreMat = new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: this.accent,
      emissiveIntensity: 1.6,
    });

    // Monolith -------------------------------------------------------------
    const monolithGeo = new RoundedBoxGeometry(1.5, 3.4, 0.5, 4, 0.12);
    const monolith = new THREE.Mesh(monolithGeo, this.glassMat);
    monolith.renderOrder = 2;
    this.cluster.add(monolith);
    this.cluster.add(new THREE.LineSegments(new THREE.EdgesGeometry(monolithGeo, 30), this.edgeMat));

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, 0.06), this.coreMat);
    this.cluster.add(core);

    // Floating glass cards ---------------------------------------------------
    const panelGeo = new RoundedBoxGeometry(1.25, 0.8, 0.05, 2, 0.05);
    const panelEdges = new THREE.EdgesGeometry(panelGeo, 30);
    const count = 6;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.5 + (i % 2) * 0.35;
      const y = Math.sin(i * 1.7) * 1.1;
      const panel = new THREE.Mesh(panelGeo, this.panelMat);
      panel.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      panel.lookAt(0, y, 0);
      panel.rotateY(Math.PI);
      panel.rotateZ((i % 3 - 1) * 0.08);
      panel.renderOrder = 1;
      panel.add(new THREE.LineSegments(panelEdges, this.edgeMat));
      this.panels.push(panel);
      this.panelBaseY.push(y);
      this.cluster.add(panel);
    }
    this.scene.add(this.cluster);

    // Floor glow (procedural radial gradient) --------------------------------
    this.floorTexture = ShowroomScene.makeRadialTexture();
    this.floorMat = new THREE.MeshBasicMaterial({
      map: this.floorTexture,
      color: this.accent,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(7, 48), this.floorMat);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = FLOOR_Y;
    this.scene.add(this.floor);

    // Lights ------------------------------------------------------------------
    this.scene.add(new THREE.HemisphereLight(0xc7dcff, BG, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 6);
    this.scene.add(key);
    for (const pos of [new THREE.Vector3(-3, 2.2, -2.5), new THREE.Vector3(3, -1, -2.5)]) {
      const rim = new THREE.PointLight(this.accent, 28, 14, 2);
      rim.position.copy(pos);
      this.rimLights.push(rim);
      this.scene.add(rim);
    }

    // Particles ---------------------------------------------------------------
    const positions = new Float32Array(MAX_PARTICLES * 3);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = Math.random() * 9 - 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
      this.particleSpeed[i] = 0.08 + Math.random() * 0.22;
    }
    this.particleGeo = new THREE.BufferGeometry();
    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleMat = new THREE.PointsMaterial({
      color: this.accent,
      size: 0.04,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.scene.add(new THREE.Points(this.particleGeo, this.particleMat));

    // Snowfall ------------------------------------------------------------------
    this.snowTexture = ShowroomScene.makeSoftTexture([
      [0, 1],
      [0.35, 0.75],
      [1, 0],
    ]);
    const snowPositions = new Float32Array(MAX_SNOWFLAKES * 3);
    for (let i = 0; i < MAX_SNOWFLAKES; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * SNOW_BOUNDS.x;
      snowPositions[i * 3 + 1] = SNOW_BOUNDS.minY + Math.random() * (SNOW_BOUNDS.maxY - SNOW_BOUNDS.minY);
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * SNOW_BOUNDS.z - 0.5;
      this.snowSpeed[i] = 0.5 + Math.random() * 0.9;
    }
    this.snowGeo = new THREE.BufferGeometry();
    this.snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    this.snowMat = new THREE.PointsMaterial({
      color: 0xe8f1ff,
      size: 0.075,
      map: this.snowTexture,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.snowPoints = new THREE.Points(this.snowGeo, this.snowMat);
    this.snowPoints.renderOrder = 3;
    this.scene.add(this.snowPoints);

    // Ground mist bank (soft billboards; height and thickness follow Fog Depth) ---
    this.mistTexture = ShowroomScene.makeMistTexture();
    for (let i = 0; i < MIST_LAYERS; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.mistTexture,
        color: 0xa9bcdc,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const scale = 5 + Math.random() * 4;
      sprite.scale.set(scale, scale * 0.45, 1);
      sprite.position.set((Math.random() - 0.5) * 16, FLOOR_Y, (Math.random() - 0.5) * 7 - 1);
      sprite.renderOrder = 0;
      this.mist.push({ sprite, mat, f: i / (MIST_LAYERS - 1), drift: 0.08 + (i % 3) * 0.05 });
      this.scene.add(sprite);
    }

    this.applySettings(opts.settings);
    this.applyAtmosphere();
    this.container.appendChild(this.canvas);

    // Observers & events ------------------------------------------------------
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.inView = entry.isIntersecting;
      this.syncLoop();
    });
    this.intersectionObserver.observe(this.container);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('blur', this.onPointerReset);
    document.documentElement.addEventListener('pointerleave', this.onPointerReset);
    document.addEventListener('visibilitychange', this.onVisibility);

    this.setupScrollTrigger();
    this.resize();
    this.syncLoop();
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  update(settings: SceneSettings): void {
    const weatherChanged = settings.weather !== this.weather;
    this.applySettings(settings);
    this.transitionAtmosphere(settings, weatherChanged);
    if (settings.accent.toLowerCase() !== this.accentHex.toLowerCase()) {
      this.setAccent(settings.accent);
    }
    this.invalidate();
  }

  setAccent(hex: string): void {
    this.accentHex = hex;
    const target = new THREE.Color(hex);
    const proxy = { r: this.accent.r, g: this.accent.g, b: this.accent.b };
    this.track(
      gsap.to(proxy, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: this.duration(0.6),
        ease: 'power2.out',
        onUpdate: () => {
          this.accent.setRGB(proxy.r, proxy.g, proxy.b);
          this.applyAccent();
        },
      }),
    );
  }

  /** Short GSAP "pulse": the cluster swells slightly and the rim lights flare. */
  pulse(): void {
    if (this.reducedMotion) {
      this.invalidate();
      return;
    }
    this.state.pulse = 0;
    this.track(
      gsap
        .timeline({ onUpdate: () => this.invalidate() })
        .to(this.state, { pulse: 1, duration: 0.22, ease: 'power2.out' })
        .to(this.state, { pulse: 0, duration: 0.7, ease: 'power3.inOut' }),
    );
  }

  setCameraState(next: CameraState): void {
    if (next === this.cameraState) return;
    this.cameraState = next;
    this.track(
      gsap.to(this.state, {
        camMix: next === 'scroll' ? 1 : 0,
        duration: this.duration(1.2),
        ease: 'power3.inOut',
        onUpdate: () => this.invalidate(),
      }),
    );
  }

  setReducedMotion(reduced: boolean): void {
    if (reduced === this.reducedMotion) return;
    this.reducedMotion = reduced;
    this.setupScrollTrigger();
    this.syncLoop();
    this.invalidate();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('blur', this.onPointerReset);
    document.documentElement.removeEventListener('pointerleave', this.onPointerReset);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.tweens.forEach((t) => t.kill());
    this.tweens.clear();
    this.weatherTween = null;
    this.scrollTrigger?.kill();
    this.scrollTrigger = null;

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
        geometries.add(obj.geometry);
        (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m: THREE.Material) => materials.add(m));
      } else if (obj instanceof THREE.Sprite) {
        // Sprite geometry is shared by three.js internally; only the material is ours.
        materials.add(obj.material);
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    this.floorTexture.dispose();
    this.snowTexture.dispose();
    this.mistTexture.dispose();
    this.envTexture.dispose();
    this.scene.clear();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private applySettings(s: SceneSettings): void {
    this.parallax = s.parallax;
    this.fogDepth = s.fogDepth;
    this.snowFall = s.snowSpeed;
    // Draw range follows the slider in every mode; visibility fades with the weather mix.
    this.snowGeo.setDrawRange(0, Math.round(THREE.MathUtils.clamp(s.snowDensity, 0, 1) * MAX_SNOWFLAKES));

    this.glassMat.opacity = s.glassOpacity;
    this.glassMat.roughness = THREE.MathUtils.lerp(0.65, 0.05, s.sheen);
    this.glassMat.clearcoat = s.sheen;
    this.glassMat.clearcoatRoughness = THREE.MathUtils.lerp(0.5, 0.05, s.sheen);
    this.glassMat.envMapIntensity = 0.4 + s.sheen * 1.6;

    this.panelMat.opacity = Math.max(0.08, s.glassOpacity * 0.7);
    this.panelMat.roughness = THREE.MathUtils.lerp(0.7, 0.1, s.sheen);
    this.panelMat.clearcoat = s.sheen * 0.8;
    this.panelMat.envMapIntensity = 0.3 + s.sheen * 1.4;

    this.particleGeo.setDrawRange(0, Math.max(0, Math.min(MAX_PARTICLES, Math.round(s.particleCount))));
  }

  /** Weather switches fade fog, mist and snow with GSAP; slider moves apply instantly. */
  private transitionAtmosphere(s: SceneSettings, weatherChanged: boolean): void {
    this.weather = s.weather;
    const target = {
      fog: effectiveFogDensity(s),
      mist: hasFog(s.weather) ? 1 : 0,
      snow: hasSnow(s.weather) ? 1 : 0,
    };
    this.weatherTween?.kill();
    this.weatherTween = null;
    if (!weatherChanged || this.reducedMotion) {
      Object.assign(this.state, target);
      this.applyAtmosphere();
      return;
    }
    this.weatherTween = this.track(
      gsap.to(this.state, {
        ...target,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: () => this.applyAtmosphere(),
      }),
    );
  }

  private applyAtmosphere(): void {
    const { fog, mist, snow } = this.state;
    this.fog.density = fog;

    this.snowMat.opacity = 0.9 * snow;
    this.snowPoints.visible = snow > 0.001;

    const height = 0.4 + this.fogDepth * 3.2;
    const base = 0.16 + this.fogDepth * 0.24;
    for (const m of this.mist) {
      m.sprite.position.y = FLOOR_Y + m.f * height;
      m.mat.opacity = base * (1 - m.f * 0.6) * mist;
      m.sprite.visible = mist > 0.001 && m.mat.opacity > 0.002;
    }
    this.invalidate();
  }

  private applyAccent(): void {
    this.edgeMat.color.copy(this.accent);
    this.coreMat.emissive.copy(this.accent);
    this.floorMat.color.copy(this.accent);
    this.particleMat.color.copy(this.accent);
    this.rimLights.forEach((l) => l.color.copy(this.accent));
    this.invalidate();
  }

  private setupScrollTrigger(): void {
    this.scrollTrigger?.kill();
    this.scrollTrigger = null;
    this.state.scroll = 0;
    if (this.reducedMotion) return;
    // Scrubbed scroll-preview: as the sandbox scrolls out of view, the camera
    // rises and the cluster turns, previewing a ScrollTrigger-driven hero.
    this.scrollTrigger = ScrollTrigger.create({
      trigger: this.container,
      start: 'top 30%',
      end: 'bottom top',
      scrub: 0.6,
      onUpdate: (self) => {
        this.state.scroll = self.progress;
        this.invalidate();
      },
    });
  }

  private duration(seconds: number): number {
    return this.reducedMotion ? 0 : seconds;
  }

  private track<T extends gsap.core.Animation>(tween: T): T {
    this.tweens.add(tween);
    tween.eventCallback('onComplete', () => this.tweens.delete(tween));
    return tween;
  }

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (w === 0 || h === 0) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // Keep the cluster clear of the copy overlay (bottom-left) on wide stages.
    const wide = this.camera.aspect > 1.2;
    this.cluster.position.set(wide ? 1.7 : 0, wide ? 0.5 : 1.5, 0);
    this.floor.position.x = this.cluster.position.x;
    this.invalidate();
  }

  private readonly onPointerMove = (e: PointerEvent): void => {
    const rect = this.container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    this.pointerTarget.set(THREE.MathUtils.clamp(x, -1, 1), THREE.MathUtils.clamp(y, -1, 1));
    if (!this.reducedMotion) this.invalidate();
  };

  private readonly onPointerReset = (): void => {
    this.pointerTarget.set(0, 0);
    this.invalidate();
  };

  private readonly onVisibility = (): void => {
    this.pageVisible = !document.hidden;
    this.syncLoop();
  };

  /** Request a frame. In reduced-motion mode this is the only thing that renders. */
  private invalidate(): void {
    this.dirty = true;
    this.syncLoop();
  }

  private shouldRun(): boolean {
    if (this.disposed || !this.inView || !this.pageVisible) return false;
    return !this.reducedMotion || this.dirty;
  }

  private syncLoop(): void {
    if (this.shouldRun()) {
      if (!this.running) {
        this.running = true;
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame(this.frame);
      }
    } else {
      this.stopLoop();
    }
  }

  private stopLoop(): void {
    cancelAnimationFrame(this.rafId);
    this.running = false;
  }

  private readonly frame = (now: number): void => {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.tick(dt);
    this.renderer.render(this.scene, this.camera);
    this.dirty = false;

    if (this.shouldRun()) {
      this.rafId = requestAnimationFrame(this.frame);
    } else {
      this.running = false;
    }
  };

  private tick(dt: number): void {
    const animate = !this.reducedMotion;
    if (animate) {
      this.elapsed += dt;
      this.idleAngle += dt * 0.12;
    }

    // Pointer parallax (frame-rate independent smoothing; snaps when motion is reduced).
    const parallax = this.reducedMotion ? 0 : this.parallax;
    const k = animate ? 1 - Math.exp(-dt * 4) : 1;
    this.pointer.lerp(this.pointerTarget, k);
    if (animate && this.pointer.distanceToSquared(this.pointerTarget) > 1e-6) this.dirty = true;

    const { camMix, pulse, scroll } = this.state;

    this.cluster.rotation.y = this.idleAngle + this.pointer.x * 0.7 * parallax + scroll * 1.1;
    this.cluster.rotation.x = this.pointer.y * 0.28 * parallax;
    this.cluster.scale.setScalar(1 + pulse * 0.06);

    if (animate) {
      this.panels.forEach((p, i) => {
        p.position.y = this.panelBaseY[i] + Math.sin(this.elapsed * 0.8 + i * 1.3) * 0.12;
      });

      const pos = this.particleGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      const n = this.particleGeo.drawRange.count === Infinity ? MAX_PARTICLES : this.particleGeo.drawRange.count;
      for (let i = 0; i < n; i++) {
        const iy = i * 3 + 1;
        arr[iy] += this.particleSpeed[i] * dt;
        arr[i * 3] += Math.sin(this.elapsed * 0.3 + i) * 0.002;
        if (arr[iy] > 5) arr[iy] = -4;
      }
      pos.needsUpdate = true;

      if (this.snowPoints.visible) {
        const snowPos = this.snowGeo.getAttribute('position') as THREE.BufferAttribute;
        const flakes = snowPos.array as Float32Array;
        const count = this.snowGeo.drawRange.count === Infinity ? MAX_SNOWFLAKES : this.snowGeo.drawRange.count;
        const fall = this.snowFall * 0.9;
        const span = SNOW_BOUNDS.maxY - SNOW_BOUNDS.minY;
        for (let i = 0; i < count; i++) {
          const iy = i * 3 + 1;
          flakes[iy] -= this.snowSpeed[i] * fall * dt;
          flakes[i * 3] += Math.sin(this.elapsed * 0.7 + i * 0.37) * 0.004 * this.snowFall;
          if (flakes[iy] < SNOW_BOUNDS.minY) flakes[iy] += span;
        }
        snowPos.needsUpdate = true;
      }

      for (const m of this.mist) {
        if (!m.sprite.visible) continue;
        m.sprite.position.x += m.drift * dt;
        if (m.sprite.position.x > 9) m.sprite.position.x = -9;
      }
    }

    const rimBoost = 1 + pulse * 1.4;
    this.rimLights.forEach((l) => (l.intensity = 28 * rimBoost));
    this.coreMat.emissiveIntensity = 1.6 + pulse * 2;

    // Camera: blend hero ↔ scroll-preview pose, then add scroll scrub and parallax offset.
    const a = POSES.hero;
    const b = POSES.scroll;
    this.camera.position.lerpVectors(a.position, b.position, camMix);
    this.camera.position.y += scroll * 1.6;
    this.camera.position.x += this.pointer.x * 0.6 * parallax;
    this.camera.position.y += -this.pointer.y * 0.4 * parallax;
    const fov = THREE.MathUtils.lerp(a.fov, b.fov, camMix);
    if (fov !== this.camera.fov) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.lookTarget.lerpVectors(a.target, b.target, camMix);
    this.camera.lookAt(this.lookTarget);
  }

  private static makeSoftTexture(stops: [number, number][]): THREE.CanvasTexture {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(([at, alpha]) => g.addColorStop(at, `rgba(255,255,255,${alpha})`));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /** Irregular cloud puff: overlapping soft blobs, generated once (no image files). */
  private static makeMistTexture(): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const blobs: [number, number, number][] = [
        [0.5, 0.55, 0.42],
        [0.32, 0.6, 0.28],
        [0.68, 0.58, 0.3],
        [0.45, 0.42, 0.26],
        [0.6, 0.45, 0.22],
      ];
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x * size, y * size, 0, x * size, y * size, r * size);
        g.addColorStop(0, 'rgba(255,255,255,0.35)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private static makeRadialTexture(): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.28)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
