// The road as a paper shadow box. The board is a raked stage – its strips of ribbed card
// overlap like shingles, rising toward the back – with grass fringes along their edges.
// Around it stand the box's layers: birch wings at the sides, a fringe of flowers along
// the front, and behind, one flat after another: pines, rolling hills, blue mountains,
// paper clouds and the sky – or, at night, a deep teal sky and the moon.
import * as THREE from 'three';
import type { EncounterDef } from '../../engine/encounters/types';
import type { TimeOfDay } from '../../engine/types';
import { BOARD_D, BOARD_W, tile } from './layout';
import { cutout, paper, paperGrain, setEdgeColor } from './paper';

/** How steeply the stage rises toward the back, like a raked theatre floor. */
export const RAKE = (34 * Math.PI) / 180;

interface Palette {
  sky: [string, string];
  verge: string;
  farVerge: string;
  lane: string;
  gravel: string;
  median: string;
  grass: string;
  pines: string;
  hills: [string, string, string];
  mountains: [string, string];
  cloud: string;
  cloudShade: string;
  birchLeaf: string;
  flowers: string[];
  table: string;
  edge: string;
}

const DAY: Palette = {
  sky: ['#8fb4cc', '#dbe6e2'],
  verge: '#8fa565',
  farVerge: '#9db06c',
  lane: '#5f6367',
  gravel: '#b29f78',
  median: '#d6c79c',
  grass: '#6f8c48',
  pines: '#46603f',
  hills: ['#a9b873', '#cdb46a', '#8ea263'],
  mountains: ['#8aa0b6', '#6f87a1'],
  cloud: '#fbf7ee',
  cloudShade: '#d9dbe0',
  birchLeaf: '#8fae5c',
  flowers: ['#e7c55a', '#d9775a', '#a98cc9', '#f1efe6'],
  table: '#8fa565',
  edge: '#f6efdf',
};

const NIGHT: Palette = {
  sky: ['#173640', '#2f5156'],
  verge: '#4d6646',
  farVerge: '#55704b',
  lane: '#34383d',
  gravel: '#6f6550',
  median: '#7f7861',
  grass: '#3f5638',
  pines: '#1b2b26',
  hills: ['#2f4a44', '#3b5246', '#284039'],
  mountains: ['#2a4250', '#22384a'],
  cloud: '#5c7380',
  cloudShade: '#425866',
  birchLeaf: '#3f5a3d',
  flowers: ['#a99a5a', '#8a5a4a', '#6f6292', '#b9b8ad'],
  table: '#4d6646',
  edge: '#8e9d93',
};

/** A ribbed card: fine lines across it, like corrugated paper or furrows. */
function ribbed(color: string, w: number, d: number, every = 0.12, vertical = true): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 256);
  g.globalAlpha = 0.16;
  g.drawImage(paperGrain().image as HTMLCanvasElement, 0, 0, 256, 256);
  g.globalAlpha = 1;
  const n = Math.max(8, Math.round((vertical ? w : d) / every));
  for (let i = 0; i < n; i++) {
    const p = ((i + 0.5) / n) * 256;
    g.fillStyle = 'rgba(0,0,0,0.10)';
    if (vertical) g.fillRect(p, 0, 1.6, 256);
    else g.fillRect(0, p, 256, 1.6);
    g.fillStyle = 'rgba(255,255,255,0.10)';
    if (vertical) g.fillRect(p + 1.6, 0, 1.2, 256);
    else g.fillRect(0, p + 1.6, 256, 1.2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 });
}

/** A fringe of grass blades, cut from one strip. */
function fringe(color: string, w: number, h: number, flowers: string[] = []): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    const n = Math.round(w * 22);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * cw + Math.sin(i * 12.9) * (cw / n) * 0.4;
      const top = ch * (0.08 + 0.5 * Math.abs(Math.sin(i * 2.3)));
      const lean = Math.sin(i * 4.1) * cw * 0.012;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(x - cw * 0.006, ch);
      g.quadraticCurveTo(x + lean * 0.5, ch * 0.6, x + lean, top);
      g.quadraticCurveTo(x + lean * 0.4 + cw * 0.004, ch * 0.6, x + cw * 0.008, ch);
      g.fill();
    }
    flowers.forEach((f, k) => {
      for (let i = 0; i < Math.round(w * 2); i++) {
        const x = ((i * 7 + k * 3) % Math.round(w * 2) + 0.5) / Math.round(w * 2) * cw + k * cw * 0.03;
        const y = ch * (0.2 + 0.25 * Math.abs(Math.sin(i * 3 + k)));
        g.fillStyle = color;
        g.fillRect(x - 1, y, 2, ch - y);
        g.fillStyle = f;
        for (let p = 0; p < 5; p++) {
          const t = (p / 5) * Math.PI * 2;
          g.beginPath();
          g.arc(x + Math.cos(t) * ch * 0.05, y + Math.sin(t) * ch * 0.05, ch * 0.045, 0, Math.PI * 2);
          g.fill();
        }
      }
    });
  }, 1024, 0.012);
}

/** A row of folk-style pines, stacked triangles cut from one sheet. */
function pines(n: number, color: string, w: number, h: number): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * cw + Math.sin(i * 7.3) * (cw / n) * 0.22;
      const th = ch * (0.6 + 0.38 * Math.abs(Math.sin(i * 3.1)));
      const tw = th * 0.5;
      const trunk = th * 0.08;
      for (let k = 0; k < 3; k++) {
        const base = ch - trunk - th * 0.25 * k;
        const tierW = tw * (1 - k * 0.24);
        g.beginPath();
        g.moveTo(x, base - th * 0.45);
        g.lineTo(x - tierW / 2, base);
        g.lineTo(x + tierW / 2, base);
        g.closePath();
        g.fill();
      }
      g.fillRect(x - tw * 0.06, ch - trunk, tw * 0.12, trunk);
    }
  }, 1024);
}

/** Rolling hills, with furrow lines following their slope – fields cut from card. */
function hills(color: string, w: number, h: number, seed: number, furrows: boolean): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    const edge = (x: number) => ch * (0.3 + 0.2 * Math.sin((x / cw) * 5 + seed) + 0.08 * Math.sin((x / cw) * 13 + seed * 2));
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, ch);
    for (let i = 0; i <= 48; i++) g.lineTo((i / 48) * cw, edge((i / 48) * cw));
    g.lineTo(cw, ch);
    g.closePath();
    g.fill();
    if (!furrows) return;
    g.save();
    g.clip();
    g.strokeStyle = 'rgba(0,0,0,0.12)';
    g.lineWidth = 2;
    for (let k = 1; k < 9; k++) {
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const x = (i / 48) * cw;
        const y = edge(x) + k * ch * 0.08;
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
    g.restore();
  }, 1024);
}

/** Jagged blue mountains, with a pale ridge line. */
function mountains(color: string, w: number, h: number, seed: number): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, ch);
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * cw;
      g.lineTo(x, ch * (0.15 + 0.35 * Math.abs(Math.sin(i * 1.7 + seed))));
      if (i < n) g.lineTo(x + cw / n / 2, ch * (0.45 + 0.25 * Math.abs(Math.cos(i * 2.3 + seed))));
    }
    g.lineTo(cw, ch);
    g.closePath();
    g.fill();
  }, 1024);
}

/** A puffy paper cloud: overlapping rounds on a rounded base, shaded underneath. */
function cloud(color: string, shade: string, w: number, h: number, seed: number): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    const grad = g.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0.3, color);
    grad.addColorStop(1, shade);
    g.fillStyle = grad;
    const puffs = 4 + (seed % 3);
    for (let i = 0; i < puffs; i++) {
      const x = cw * (0.22 + (0.56 * i) / (puffs - 1));
      const r = ch * (0.3 + 0.16 * Math.abs(Math.sin(i * 2.1 + seed)));
      g.beginPath();
      g.arc(x, ch * 0.62 - r * 0.35, r, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.ellipse(cw * 0.5, ch * 0.72, cw * 0.44, ch * 0.24, 0, 0, Math.PI * 2);
    g.fill();
  }, 512, 0.02);
}

/** A birch: a white trunk with dark marks, and leaf clusters cut in two greens. */
function birch(leaf: string, h: number, seed: number): THREE.Mesh {
  return cutout(h * 0.55, h, (g, cw, ch) => {
    const tx = cw * 0.5;
    g.fillStyle = '#f1ece0';
    g.fillRect(tx - cw * 0.05, ch * 0.18, cw * 0.1, ch * 0.82);
    g.fillStyle = '#2b2a26';
    for (let i = 0; i < 9; i++) g.fillRect(tx - cw * 0.05 + ((i * 7) % 3) * cw * 0.02, ch * (0.3 + i * 0.075), cw * (0.04 + (i % 2) * 0.03), ch * 0.012);
    for (let k = 0; k < 2; k++) {
      g.fillStyle = k ? shade(leaf, 0.08) : shade(leaf, -0.08);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4 + seed + k;
        const x = tx + Math.sin(a) * cw * 0.34;
        const y = ch * (0.08 + 0.5 * ((i + k * 0.5) / 16));
        g.beginPath();
        g.ellipse(x, y, cw * (0.075 - k * 0.012), ch * (0.032 - k * 0.006), Math.sin(a) * 0.7, 0, Math.PI * 2);
        g.fill();
      }
    }
  }, 512, 0.02);
}

function shade(hex: string, by: number): string {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, by);
  return `#${c.getHexString()}`;
}

function moon(): THREE.Mesh {
  return cutout(1.6, 1.6, (g, cw, ch) => {
    g.fillStyle = '#efe7c8';
    g.beginPath();
    g.arc(cw / 2, ch / 2, cw * 0.44, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,0.08)';
    for (const [x, y, r] of [[0.4, 0.4, 0.08], [0.6, 0.55, 0.1], [0.45, 0.68, 0.05]]) {
      g.beginPath();
      g.arc(cw * x, ch * y, cw * r, 0, Math.PI * 2);
      g.fill();
    }
  }, 256);
}

function sky(p: Palette): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, p.sky[0]);
  grad.addColorStop(1, p.sky[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: tex }));
}

/** Stand a flat upright on the raked stage. */
/** Asphalt card: speckled, with cracks, and worn white edge lines – or gravel, with crumbs. */
function asphalt(color: string, gravel: boolean): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, 1024, 256);
  let s = 3;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (gravel ? 5000 : 3500); i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(0,0,0,${0.08 + r() * 0.12})` : `rgba(255,255,255,${0.05 + r() * 0.1})`;
    const size = gravel ? 1 + r() * 3 : 1 + r() * 1.5;
    g.fillRect(r() * 1024, r() * 256, size, size);
  }
  if (!gravel) {
    // Cracks, thin and dark, wandering.
    g.strokeStyle = 'rgba(0,0,0,0.25)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      let x = r() * 1024;
      let y = r() * 256;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (r() - 0.3) * 40;
        y += (r() - 0.5) * 30;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // The edge lines, worn through in places.
    g.fillStyle = 'rgba(238,232,214,0.92)';
    for (const y of [14, 230]) for (let x = 0; x < 1024; x += 8) if (r() > 0.12) g.fillRect(x, y + (r() - 0.5) * 2, 8, 9 + r() * 2);
  }
  g.globalAlpha = 0.16;
  g.drawImage(paperGrain().image as HTMLCanvasElement, 0, 0, 1024, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = paper(color, 3);
  mat.map = tex;
  mat.color.set('#ffffff');
  return mat;
}

/** A post-and-rail fence of weathered wood, cut from one strip. */
function fence(w: number, h: number, color: string): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    g.fillStyle = color;
    const n = Math.round(w * 1.4);
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * (cw - cw * 0.012);
      g.fillRect(x, ch * 0.08, cw * 0.012, ch * 0.92);
      g.beginPath();
      g.moveTo(x, ch * 0.08);
      g.lineTo(x + cw * 0.006, 0);
      g.lineTo(x + cw * 0.012, ch * 0.08);
      g.fill();
    }
    for (const y of [0.25, 0.58]) g.fillRect(0, ch * y, cw, ch * 0.1);
  }, 1024, 0.012);
}

/** The Swedish moose-warning sign: a yellow triangle with a red border and a black moose, on a grey post. */
function mooseSign(): THREE.Mesh {
  return cutout(0.8, 1.5, (g, cw, ch) => {
    g.fillStyle = '#8c8f92';
    g.fillRect(cw * 0.46, ch * 0.45, cw * 0.08, ch * 0.55);
    const tri = (inset: number) => {
      g.beginPath();
      g.moveTo(cw / 2, ch * 0.02 + inset * 1.6);
      g.lineTo(cw * 0.98 - inset * 1.4, ch * 0.5 - inset * 0.8);
      g.lineTo(cw * 0.02 + inset * 1.4, ch * 0.5 - inset * 0.8);
      g.closePath();
      g.fill();
    };
    g.fillStyle = '#c23a2c';
    tri(0);
    g.fillStyle = '#f2c230';
    tri(cw * 0.08);
    // The moose, in a few cut shapes.
    g.fillStyle = '#151515';
    const mx = cw * 0.5;
    const my = ch * 0.35;
    g.beginPath();
    g.ellipse(mx, my, cw * 0.14, ch * 0.04, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(mx - cw * 0.12, my, cw * 0.025, ch * 0.07);
    g.fillRect(mx + cw * 0.09, my, cw * 0.025, ch * 0.07);
    g.beginPath();
    g.moveTo(mx + cw * 0.1, my - ch * 0.02);
    g.lineTo(mx + cw * 0.2, my - ch * 0.05);
    g.lineTo(mx + cw * 0.22, my - ch * 0.02);
    g.lineTo(mx + cw * 0.14, my + ch * 0.01);
    g.fill();
    g.fillRect(mx + cw * 0.15, my - ch * 0.08, cw * 0.06, ch * 0.025);
  }, 256, 0.02);
}

/** A roadside reflector post: white, a black band, a small reflector. */
function reflectorPost(): THREE.Mesh {
  return cutout(0.16, 0.75, (g, cw, ch) => {
    g.fillStyle = '#efece4';
    g.fillRect(cw * 0.2, 0, cw * 0.6, ch);
    g.fillStyle = '#1b1b1b';
    g.fillRect(cw * 0.2, ch * 0.08, cw * 0.6, ch * 0.18);
    g.fillStyle = '#f0c060';
    g.fillRect(cw * 0.35, ch * 0.12, cw * 0.3, ch * 0.08);
  }, 64, 0.01);
}

/** A grey stone, or a round bush. */
function lump(color: string, w: number, h: number, seed: number): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    g.fillStyle = color;
    g.beginPath();
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * Math.PI;
      const rr = 0.85 + 0.15 * Math.sin(i * 2.7 + seed);
      const x = cw / 2 + Math.cos(a) * cw * 0.48 * rr;
      const y = ch + Math.sin(a) * ch * 0.95 * rr;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.ellipse(cw * 0.38, ch * 0.45, cw * 0.16, ch * 0.12, -0.4, 0, Math.PI * 2);
    g.fill();
  }, 128, 0.02);
}

/** A red Swedish cottage with white trim; its windows lit at night. */
function cottage(night: boolean, barn: boolean): THREE.Mesh {
  return cutout(barn ? 1.6 : 1.3, barn ? 1.2 : 1.0, (g, cw, ch) => {
    const red = night ? '#6d2620' : '#a8382c';
    const roof = night ? '#2a2826' : '#4a403a';
    const white = night ? '#b9b4a6' : '#f2ede0';
    const wall = ch * 0.45;
    g.fillStyle = roof;
    g.beginPath();
    if (barn) {
      g.moveTo(cw * 0.04, ch - wall);
      g.lineTo(cw * 0.2, ch * 0.18);
      g.lineTo(cw * 0.5, ch * 0.04);
      g.lineTo(cw * 0.8, ch * 0.18);
      g.lineTo(cw * 0.96, ch - wall);
    } else {
      g.moveTo(cw * 0.02, ch - wall);
      g.lineTo(cw * 0.5, ch * 0.1);
      g.lineTo(cw * 0.98, ch - wall);
    }
    g.closePath();
    g.fill();
    g.fillStyle = red;
    g.fillRect(cw * 0.08, ch - wall, cw * 0.84, wall);
    g.fillStyle = white;
    g.fillRect(cw * 0.08, ch - wall, cw * 0.84, ch * 0.03);
    g.fillRect(cw * 0.08, ch - wall, cw * 0.03, wall);
    g.fillRect(cw * 0.89, ch - wall, cw * 0.03, wall);
    if (barn) {
      g.fillRect(cw * 0.38, ch - wall * 0.8, cw * 0.24, wall * 0.8);
      g.fillStyle = red;
      g.fillRect(cw * 0.4, ch - wall * 0.76, cw * 0.2, wall * 0.76);
      g.strokeStyle = white;
      g.lineWidth = cw * 0.015;
      g.beginPath();
      g.moveTo(cw * 0.4, ch - wall * 0.76);
      g.lineTo(cw * 0.6, ch);
      g.moveTo(cw * 0.6, ch - wall * 0.76);
      g.lineTo(cw * 0.4, ch);
      g.stroke();
    } else {
      for (const x of [0.2, 0.62]) {
        g.fillStyle = white;
        g.fillRect(cw * x - cw * 0.01, ch - wall * 0.78, cw * 0.2, wall * 0.42);
        g.fillStyle = night ? '#ffd27a' : '#3a4a55';
        g.fillRect(cw * x, ch - wall * 0.74, cw * 0.08, wall * 0.34);
        g.fillRect(cw * x + cw * 0.1, ch - wall * 0.74, cw * 0.08, wall * 0.34);
      }
      g.fillStyle = white;
      g.fillRect(cw * 0.66, ch * 0.08, cw * 0.08, ch * 0.18);
    }
  }, 256, 0.015);
}

/** A street lamp: a dark post and a hooded light. */
function lamp(): THREE.Mesh {
  return cutout(0.7, 2.4, (g, cw, ch) => {
    g.fillStyle = '#2a2d30';
    g.fillRect(cw * 0.15, ch * 0.05, cw * 0.08, ch * 0.95);
    g.fillRect(cw * 0.15, ch * 0.05, cw * 0.6, cw * 0.06);
    g.beginPath();
    g.moveTo(cw * 0.5, ch * 0.06);
    g.lineTo(cw * 0.9, ch * 0.06);
    g.lineTo(cw * 0.82, ch * 0.11);
    g.lineTo(cw * 0.58, ch * 0.11);
    g.fill();
    g.fillStyle = '#ffdf9a';
    g.fillRect(cw * 0.6, ch * 0.105, cw * 0.2, ch * 0.012);
  }, 256, 0.015);
}

const upright = (m: THREE.Object3D) => {
  m.rotation.x = -RAKE;
  return m;
};

export interface RoadDiorama {
  /** The raked stage: the board's own space, tilted. Standees and cars belong in it. */
  stage: THREE.Group;
  /** Everything else: the box's layers in front of, around and behind the stage. */
  box: THREE.Group;
  /** The zone sheets, by zone, to light them up. */
  tiles: Map<string, THREE.Mesh>;
}

/** The road's shadow box: everything that doesn't move. */
export function buildRoad(def: EncounterDef, time: TimeOfDay, gravel: boolean): RoadDiorama {
  const p = time === 'night' ? NIGHT : DAY;
  setEdgeColor(p.edge);
  const stage = new THREE.Group();
  stage.rotation.x = RAKE;
  const box = new THREE.Group();
  const tiles = new Map<string, THREE.Mesh>();

  // The stage's card: a thick sheet, its front edge showing like stacked board.
  const card = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W + 1.2, 0.2, BOARD_D + 0.3), paper(p.table, 6));
  card.position.set(0, -0.11, 0);
  card.receiveShadow = true;
  card.castShadow = true;
  stage.add(card);

  // The strips, each a sheet of its own, overlapping a little so their edges cast shadows.
  const sorted = def.zones.filter((z) => !z.hidden).sort((a, b) => a.rect[1] - b.rect[1]);
  sorted.forEach((z, i) => {
    const t = tile(z.rect);
    const road = z.id === 'lane1' || z.id === 'lane2';
    const color = road ? (gravel ? p.gravel : p.lane) : z.id === 'median' ? p.median : z.goal ? p.farVerge : p.verge;
    const mat = road ? asphalt(color, gravel) : ribbed(color, t.w, t.d, z.id === 'median' ? 0.18 : 0.1, true);
    // Nearer strips lie a little higher: each overlaps the one behind it, like shingles.
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(t.w, 0.06, t.d + 0.12), mat);
    sheet.position.set(t.x, 0.02 + i * 0.03, t.z + 0.06);
    sheet.receiveShadow = true;
    sheet.castShadow = true;
    sheet.name = z.id;
    tiles.set(z.id, sheet);
    stage.add(sheet);
  });

  // The lane markings: white paper dashes.
  if (!gravel) {
    const white = paper('#efe9d8', 1);
    for (const lane of ['lane1', 'lane2']) {
      const z = def.zones.find((d) => d.id === lane);
      if (!z) continue;
      const t = tile(z.rect);
      const y = (tiles.get(lane)?.position.y ?? 0) + 0.04;
      for (let i = 0; i < 7; i++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.1), white);
        dash.position.set(-BOARD_W / 2 + 0.7 + i * 1.45, y, t.z);
        dash.receiveShadow = true;
        stage.add(dash);
      }
    }
  }

  // Grass fringes along the verges' edges, standing up off the card.
  for (const id of ['dike', 'farDike', 'median']) {
    const z = def.zones.find((d) => d.id === id);
    if (!z) continue;
    const t = tile(z.rect);
    const y = tiles.get(id)?.position.y ?? 0;
    const edges = id === 'dike' ? [t.z - t.d / 2 + 0.05] : id === 'farDike' ? [t.z + t.d / 2 - 0.05, t.z - t.d / 2 + 0.05] : [];
    for (const ez of edges) {
      const f = upright(fringe(p.grass, BOARD_W, id === 'farDike' && ez < t.z ? 0.55 : 0.32));
      f.position.set(0, y + 0.03 + (id === 'farDike' && ez < t.z ? 0.27 : 0.16), ez);
      stage.add(f);
    }
  }

  // The culvert's mouth on the left, if this road has one.
  if (def.zones.some((d) => d.id === 'culvert')) {
    const arch = upright(cutout(1.1, 0.8, (g, cw, ch) => {
      g.fillStyle = '#7d776a';
      g.beginPath();
      g.arc(cw / 2, ch, cw * 0.48, Math.PI, 0);
      g.fill();
      g.fillStyle = '#141414';
      g.beginPath();
      g.arc(cw / 2, ch, cw * 0.32, Math.PI, 0);
      g.fill();
    }, 128));
    const dike = tile(def.zones.find((d) => d.id === 'dike')!.rect);
    arch.position.set(-BOARD_W / 2 + 0.75, 0.45, dike.z - dike.d / 2 + 0.15);
    stage.add(arch);
  }

  // Behind the stage's far edge: where it lies in the world, after the rake.
  const far = new THREE.Vector3(0, 0, -BOARD_D / 2).applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE);
  const layer = (m: THREE.Mesh, y: number, back: number, x = 0) => {
    m.position.set(x, far.y + y, far.z - back);
    box.add(m);
    return m;
  };
  layer(pines(18, p.pines, BOARD_W + 4, 2.0), 0.9, 0.3);
  layer(hills(p.hills[0], BOARD_W + 8, 3.0, 1.2, true), 1.0, 1.4, -1);
  layer(hills(p.hills[1], BOARD_W + 12, 3.6, 3.7, true), 1.5, 2.6, 2);
  layer(hills(p.hills[2], BOARD_W + 16, 4.2, 5.1, false), 2.0, 3.8, -2);
  layer(mountains(p.mountains[0], BOARD_W + 20, 4.4, 0.7), 3.0, 5.2, 1);
  layer(mountains(p.mountains[1], BOARD_W + 24, 5.2, 2.9), 3.6, 6.6, -1);
  if (time === 'night') {
    const m = layer(moon(), 7.4, 7.6, 3.2);
    m.castShadow = false;
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.emissive = new THREE.Color('#ffffff');
    mat.emissiveMap = mat.map;
    mat.emissiveIntensity = 0.9;
  }
  // Clouds hang in front of the sky, at different depths.
  const clouds: [number, number, number, number, number][] = [[-3.6, 8.2, 7.4, 3.2, 1], [2.6, 8.9, 7.0, 3.8, 2], [-0.4, 7.2, 6.0, 2.6, 4], [4.6, 7.5, 6.4, 2.4, 5]];
  for (const [x, y, back, w, seed] of clouds) {
    const c = layer(cloud(p.cloud, p.cloudShade, w, w * 0.42, seed), y - far.y, back, x);
    c.castShadow = true;
    // Paper clouds glow a little: tissue lets the light through.
    const cm = c.material as THREE.MeshStandardMaterial;
    cm.emissive = new THREE.Color(time === 'night' ? '#2a3a44' : '#ffffff');
    cm.emissiveMap = cm.map;
    cm.emissiveIntensity = time === 'night' ? 0.4 : 0.35;
  }
  const s = layer(sky(p), 8, 9, 0);
  s.receiveShadow = true;

  // The wings: birches at the sides, in front of the stage, framing it like a stage.
  const near = new THREE.Vector3(0, 0, BOARD_D / 2).applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE);
  const wings: [number, number, number, number][] = [[-5.4, 6.4, 0.4, 1], [-6.2, 7.4, 1.6, 3], [5.5, 6.8, 0.8, 2], [6.3, 7.8, 2.0, 4]];
  for (const [x, h, back, seed] of wings) {
    const b = birch(p.birchLeaf, h, seed);
    b.position.set(x, near.y + h / 2 - 0.6, near.z - back - 1.2);
    box.add(b);
  }
  // The front: a fringe of grass and flowers along the bottom of the box.
  const front = fringe(p.grass, BOARD_W + 4, 0.9, p.flowers);
  front.position.set(0, near.y - 0.1, near.z + 0.6);
  box.add(front);

  // ---- the dressing: what makes it a place
  const night = time === 'night';
  const farDike = def.zones.find((d) => d.id === 'farDike');
  const dike = def.zones.find((d) => d.id === 'dike');
  if (farDike) {
    const t = tile(farDike.rect);
    const y = (tiles.get('farDike')?.position.y ?? 0) + 0.03;
    // A fence along the far verge's back edge, and beyond it, stones and a bush or two.
    const f = upright(fence(BOARD_W - 0.4, 0.62, night ? '#4a3c30' : '#7d6248'));
    f.position.set(0, y + 0.31, t.z - t.d / 2 - 0.12);
    stage.add(f);
    const beyond: [number, number, string, number, number][] = [[-3.8, 0.5, night ? '#2f4a33' : '#5f7d3f', 0.9, 1], [3.2, 0.6, night ? '#2f4a33' : '#557236', 1.1, 2], [-1.2, 0.25, night ? '#5a5d5c' : '#9a9a92', 0.5, 3], [1.4, 0.22, night ? '#5a5d5c' : '#a3a097', 0.42, 4]];
    for (const [x, h, color, w, seed] of beyond) {
      const l = upright(lump(color, w, h, seed));
      l.position.set(x, y + h / 2, t.z - t.d / 2 - 0.55);
      stage.add(l);
    }
    for (const x of [-4.3, -1.6, 1.1, 3.8]) {
      const r = upright(reflectorPost());
      r.position.set(x, y + 0.37, t.z + t.d / 2 - 0.18);
      stage.add(r);
    }
  }
  if (dike) {
    const t = tile(dike.rect);
    const y = (tiles.get('dike')?.position.y ?? 0) + 0.03;
    for (const x of [-3.0, -0.3, 2.4]) {
      const r = upright(reflectorPost());
      r.position.set(x, y + 0.37, t.z - t.d / 2 + 0.22);
      stage.add(r);
    }
    const sign = upright(mooseSign());
    sign.position.set(3.75, y + 0.75, t.z - t.d / 2 + 0.35);
    stage.add(sign);
    // A second row of grass a little further in, and stones at the edge.
    const g2 = upright(fringe(p.grass, BOARD_W, 0.22));
    g2.position.set(0.2, y + 0.11, t.z - t.d / 2 + 0.6);
    stage.add(g2);
    for (const [x, w, seed] of [[-4.4, 0.4, 5], [3.4, 0.32, 6]] as const) {
      const s = upright(lump(night ? '#5d605e' : '#a6a39a', w, w * 0.5, seed));
      s.position.set(x, y + w * 0.25, t.z + t.d / 2 - 0.4);
      stage.add(s);
    }
    if (night) {
      // A street lamp at the near verge, its light pooling on the road.
      const l = upright(lamp());
      l.position.set(-3.9, y + 1.2, t.z - t.d / 2 + 0.5);
      stage.add(l);
      const glow = new THREE.PointLight('#ffcf80', 9, 7, 1.6);
      glow.position.set(-3.5, y + 2.3, t.z - t.d / 2 + 0.2);
      stage.add(glow);
    }
  }
  // The glen's last farm among the hills: the place we are leaving.
  const house = cottage(night, false);
  house.position.set(-2.4, far.y + 2.05, far.z - 1.95);
  box.add(house);
  const barn = cottage(night, true);
  barn.position.set(2.9, far.y + 2.75, far.z - 3.2);
  box.add(barn);
  if (night) {
    const win = new THREE.PointLight('#ffc970', 2.5, 3, 2);
    win.position.set(-2.4, far.y + 2.0, far.z - 1.6);
    box.add(win);
  }

  return { stage, box, tiles };
}
