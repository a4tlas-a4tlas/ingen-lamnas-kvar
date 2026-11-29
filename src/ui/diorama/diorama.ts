// The paper diorama: a pop-up book of a danger, seen from a fixed three-quarter view that
// drifts a little with the pointer. The animals are cut-out standees that hop as they go;
// the flat board's overlays (zones, markers, sweeps) are laid onto the ground by the app,
// with the transform this class reports every frame.
import * as THREE from 'three';
import type { EncounterDef } from '../../engine/encounters/types';
import type { Size, Species, TimeOfDay, ZoneId } from '../../engine/types';
import { silhouetteSvg } from '../silhouettes';
import { BOARD_D, BOARD_W, homography, matrix3d, toWorld, type Quad } from './layout';
import { cutout, svgCutout } from './paper';
import { buildRoad } from './road';

/** One of us, as the board wants it shown. */
export interface Piece {
  id: string;
  species: Species;
  size: Size;
  /** Where on the board, in percent. */
  x: number;
  y: number;
  /** Still with us, or fallen, or gone. */
  state: 'here' | 'dead' | 'gone';
}

/** What the overlays need every frame: the ground's transform, and where each standee stands on screen. */
export interface Frame {
  overlay: string;
  tokens: Map<string, { x: number; y: number; h: number }>;
}

const HEIGHT: Record<Size, number> = { small: 0.78, medium: 1.05, large: 1.3 };
const WALK_MS = 700;
const PUSH_MS = 900;

interface Standee {
  mesh: THREE.Mesh;
  base: THREE.Mesh;
  group: THREE.Group;
  h: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t0: number;
  dur: number;
  pushed: boolean;
  state: Piece['state'];
  fallT0: number;
  hurtT0: number;
}

export class Diorama {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private standees = new Map<string, Standee>();
  private tiles = new Map<string, THREE.Mesh>();
  private cars: { mesh: THREE.Object3D; t0: number; dir: number; z: number }[] = [];
  private raf = 0;
  private aim = new THREE.Vector2();
  private look = new THREE.Vector2();
  private size = { w: 1, h: 1 };
  private observer: ResizeObserver;
  private lit = new Map<string, THREE.Color>();
  private reduced: boolean;
  private onMove = (e: PointerEvent) => {
    if (this.reduced) return;
    const r = this.host.getBoundingClientRect();
    this.aim.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    this.wake();
  };
  private onLeave = () => {
    this.aim.set(0, 0);
    this.wake();
  };
  /** Told every frame where things are, so the app can lay its overlays on them. */
  onFrame: (f: Frame) => void = () => undefined;

  constructor(private host: HTMLElement, def: EncounterDef, time: TimeOfDay, gravel: boolean) {
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(36, 0.8, 0.1, 90);
    const night = time === 'night';
    this.scene.background = new THREE.Color(night ? '#0d1424' : '#9fb4c6');
    this.scene.fog = new THREE.Fog(night ? '#141c2e' : '#c9c6b4', 22, 40);

    // Light: a low warm sun, or the cold moon; soft shadows between the layers.
    this.scene.add(new THREE.HemisphereLight(night ? '#41507a' : '#f2ead8', night ? '#1a1a14' : '#6b6248', night ? 0.9 : 1.4));
    const key = new THREE.DirectionalLight(night ? '#b8c8ff' : '#ffe2b4', night ? 1.3 : 2.4);
    key.position.set(night ? 6 : -7, 11, night ? 4 : 6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -11;
    key.shadow.camera.right = 11;
    key.shadow.camera.top = 11;
    key.shadow.camera.bottom = -11;
    key.shadow.bias = -0.0006;
    key.shadow.radius = 4;
    this.scene.add(key);
    // A soft light from where we sit, so the standees' faces read – no shadows from it.
    const fill = new THREE.DirectionalLight(night ? '#9fb0e0' : '#fff1dc', night ? 0.9 : 1.1);
    fill.position.set(0, 4, 14);
    this.scene.add(fill);

    const road = buildRoad(def, time, gravel);
    this.scene.add(road.group);
    this.tiles = road.tiles;

    host.addEventListener('pointermove', this.onMove);
    host.addEventListener('pointerleave', this.onLeave);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
  }

  private resize() {
    const r = this.host.getBoundingClientRect();
    this.size = { w: Math.max(1, r.width), h: Math.max(1, r.height) };
    this.renderer.setSize(this.size.w, this.size.h, false);
    this.camera.aspect = this.size.w / this.size.h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  /** Bring the board up to date: who stands where, who fell, who is gone; which zones are lit. */
  sync(pieces: Piece[], walking: boolean, glow: Partial<Record<ZoneId, string>> = {}) {
    const now = performance.now();
    for (const p of pieces) {
      const w = toWorld(p.x, p.y);
      const at = new THREE.Vector3(w.x, 0.1, w.z);
      let s = this.standees.get(p.id);
      if (!s) {
        s = this.makeStandee(p, at);
        this.standees.set(p.id, s);
      } else if (!s.to.equals(at)) {
        s.from.copy(this.currentPos(s, now));
        s.to.copy(at);
        s.t0 = now;
        s.pushed = !walking;
        s.dur = this.reduced ? 0 : walking ? WALK_MS : PUSH_MS;
      }
      if (p.state !== s.state) {
        if (p.state === 'dead') s.fallT0 = now;
        s.state = p.state;
      }
    }
    for (const [id, s] of this.standees) if (!pieces.some((p) => p.id === id)) s.group.visible = false;
    // Lit zones: a warm glow where a car will come, or whatever the board asks for.
    for (const [id, tileMesh] of this.tiles) {
      const mat = tileMesh.material as THREE.MeshStandardMaterial;
      const want = glow[id as ZoneId];
      mat.emissive = new THREE.Color(want ?? '#000000');
      mat.emissiveIntensity = want ? 0.12 : 0;
      this.lit.set(id, mat.emissive);
    }
    this.wake();
  }

  /** A hit: the standee shudders. */
  hurt(id: string) {
    const s = this.standees.get(id);
    if (!s) return;
    s.hurtT0 = performance.now();
    this.wake();
  }

  /** A paper car drives across a lane, its headlights before it – unless it is one of the dark ones. */
  car(lane: ZoneId, heavy: boolean, dark: boolean, def: EncounterDef) {
    const z = def.zones.find((d) => d.id === lane);
    if (!z) return;
    const [, y, , h] = z.rect;
    const wz = toWorld(50, y + h / 2).z;
    const body = cutout(heavy ? 2.6 : 1.8, heavy ? 1.2 : 0.8, (g, cw, ch) => {
      g.fillStyle = dark ? '#16181c' : heavy ? '#8a3b2c' : '#3d5a78';
      g.beginPath();
      g.roundRect(cw * 0.04, ch * (heavy ? 0.15 : 0.4), cw * 0.92, ch * (heavy ? 0.6 : 0.38), ch * 0.08);
      g.fill();
      if (!heavy) {
        g.beginPath();
        g.roundRect(cw * 0.25, ch * 0.12, cw * 0.45, ch * 0.34, ch * 0.08);
        g.fill();
        g.fillStyle = dark ? '#16181c' : '#cfe0ea';
        g.fillRect(cw * 0.3, ch * 0.18, cw * 0.15, ch * 0.2);
        g.fillRect(cw * 0.5, ch * 0.18, cw * 0.15, ch * 0.2);
      }
      g.fillStyle = '#111';
      for (const x of [0.22, 0.78]) {
        g.beginPath();
        g.arc(cw * x, ch * 0.8, ch * 0.16, 0, Math.PI * 2);
        g.fill();
      }
      if (!dark) {
        g.fillStyle = '#ffe9a8';
        g.fillRect(cw * 0.94, ch * 0.5, cw * 0.05, ch * 0.12);
      }
    });
    const car = new THREE.Group();
    body.position.y = (heavy ? 1.2 : 0.8) / 2 + 0.05;
    car.add(body);
    if (!dark) {
      const beam = new THREE.SpotLight('#ffe7a6', 6, 6, 0.5, 0.6, 1.4);
      beam.position.set(0.9, 0.5, 0);
      beam.target.position.set(4, 0, 0);
      car.add(beam, beam.target);
    }
    const dir = lane === 'lane1' ? 1 : -1;
    if (dir < 0) car.scale.x = -1;
    car.position.set(-dir * (BOARD_W / 2 + 3), 0, wz);
    this.scene.add(car);
    this.cars.push({ mesh: car, t0: performance.now(), dir, z: wz });
    this.wake();
  }

  /** Where a zone's centre lies on screen, in px within the host: for tests. */
  zoneCenter(rect: readonly [number, number, number, number]): { x: number; y: number } {
    const [x, y, w, h] = rect;
    const p = toWorld(x + w / 2, y + h / 2);
    return this.toScreen(new THREE.Vector3(p.x, 0.05, p.z));
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    this.host.removeEventListener('pointermove', this.onMove);
    this.host.removeEventListener('pointerleave', this.onLeave);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  // ------------------------------------------------------------ inner workings

  private makeStandee(p: Piece, at: THREE.Vector3): Standee {
    const h = HEIGHT[p.size];
    const w = (h * 64) / 48;
    const group = new THREE.Group();
    const mesh = svgCutout(w, h, silhouetteSvg(p.species), () => this.wake(), 256);
    mesh.position.y = h / 2 + 0.04;
    group.add(mesh);
    // The little stand it rests on.
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.16, w * 0.18, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: '#c9bea4', roughness: 0.9 }),
    );
    base.position.y = 0.03;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);
    group.position.copy(at);
    this.scene.add(group);
    return { mesh, base, group, h, from: at.clone(), to: at.clone(), t0: 0, dur: 0, pushed: false, state: p.state, fallT0: 0, hurtT0: 0 };
  }

  private currentPos(s: Standee, now: number): THREE.Vector3 {
    const k = s.dur ? Math.min(1, (now - s.t0) / s.dur) : 1;
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const v = s.from.clone().lerp(s.to, e);
    // A hop – a few small ones on a walk, one long slide when pushed.
    if (k < 1 && !this.reduced) v.y += s.pushed ? 0.08 * Math.sin(Math.PI * k) : 0.22 * Math.abs(Math.sin(Math.PI * 3 * k));
    return v;
  }

  private wake() {
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private frame(now: number) {
    this.raf = 0;
    let busy = false;
    // The camera drifts toward the pointer, and settles.
    this.look.lerp(this.aim, 0.08);
    if (this.look.distanceTo(this.aim) > 0.002) busy = true;
    this.camera.position.set(this.look.x * 0.8, 10.2 - this.look.y * 0.4, 14.6);
    this.camera.lookAt(this.look.x * 0.3, 0.4, -0.4);

    for (const s of this.standees.values()) {
      s.group.position.copy(this.currentPos(s, now));
      if (s.dur && now - s.t0 < s.dur) busy = true;
      // Pushed: a sway as it slides.
      const k = s.dur ? Math.min(1, (now - s.t0) / s.dur) : 1;
      let rz = s.pushed && k < 1 && !this.reduced ? Math.sin(k * Math.PI * 2) * 0.18 : 0;
      // Hit: a shudder.
      const hk = (now - s.hurtT0) / 500;
      if (s.hurtT0 && hk < 1) {
        busy = true;
        rz += Math.sin(hk * Math.PI * 6) * 0.14 * (1 - hk);
      }
      s.mesh.rotation.z = rz;
      // Fallen: it tips backwards and lies on the ground.
      if (s.state === 'dead') {
        const fk = this.reduced ? 1 : Math.min(1, (now - s.fallT0) / 600);
        if (fk < 1) busy = true;
        s.mesh.rotation.x = -fk * Math.PI * 0.48;
        s.mesh.position.y = s.h / 2 + 0.04 - fk * (s.h / 2 - 0.05);
        s.mesh.position.z = -fk * (s.h / 2);
      }
      s.group.visible = s.state !== 'gone';
    }

    // Cars: across in a second and a half, then gone.
    this.cars = this.cars.filter((c) => {
      const k = (now - c.t0) / 1500;
      if (k >= 1) {
        this.scene.remove(c.mesh);
        return false;
      }
      busy = true;
      c.mesh.position.x = -c.dir * (BOARD_W / 2 + 3) + c.dir * (BOARD_W + 6) * k;
      return true;
    });

    this.renderer.render(this.scene, this.camera);
    this.report();
    if (busy) this.wake();
  }

  private toScreen(v: THREE.Vector3): { x: number; y: number } {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.size.w, y: ((1 - p.y) / 2) * this.size.h };
  }

  /** Tell the app where the ground and the standees are on screen. */
  private report() {
    const c = (x: number, z: number) => {
      const p = this.toScreen(new THREE.Vector3(x, 0.06, z));
      return [p.x, p.y] as [number, number];
    };
    const quad: Quad = [c(-BOARD_W / 2, -BOARD_D / 2), c(BOARD_W / 2, -BOARD_D / 2), c(-BOARD_W / 2, BOARD_D / 2), c(BOARD_W / 2, BOARD_D / 2)];
    const tokens = new Map<string, { x: number; y: number; h: number }>();
    for (const [id, s] of this.standees) {
      const foot = this.toScreen(s.group.position);
      const head = this.toScreen(s.group.position.clone().add(new THREE.Vector3(0, s.h + 0.05, 0)));
      tokens.set(id, { x: (foot.x / this.size.w) * 100, y: (foot.y / this.size.h) * 100, h: Math.max(10, foot.y - head.y) });
    }
    this.onFrame({ overlay: matrix3d(homography(this.size.w, this.size.h, quad)), tokens });
  }
}
