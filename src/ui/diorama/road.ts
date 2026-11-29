// The road, as a pop-up book: green paper verges, grey paper lanes with white dashes, a
// pale strip between them, the culvert's dark mouth at the edge – and behind, standing
// flats one after another: the far bank, a row of pines, hills, the sky with its moon or sun.
import * as THREE from 'three';
import type { EncounterDef } from '../../engine/encounters/types';
import type { TimeOfDay } from '../../engine/types';
import { BOARD_D, BOARD_W, tile } from './layout';
import { cutout, paper } from './paper';

const COLORS: Record<string, string> = {
  dike: '#7c9654',
  farDike: '#86a05e',
  lane1: '#5d6166',
  lane2: '#595d62',
  median: '#b9b394',
};
const GRAVEL: Record<string, string> = { lane1: '#a89a78', lane2: '#a39574' };
/** How high each sheet lies: the verges on top, the road sunk a little between them. */
const LIFT: Record<string, number> = { dike: 0.07, farDike: 0.07, median: 0.04, lane1: 0, lane2: 0 };

/** A pine row: folk-style stacked triangles, cut from one sheet. */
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

function hills(color: string, w: number, h: number, seed: number): THREE.Mesh {
  return cutout(w, h, (g, cw, ch) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, ch);
    for (let i = 0; i <= 24; i++) {
      const x = (i / 24) * cw;
      const y = ch * (0.35 + 0.25 * Math.sin(i * 0.55 + seed) + 0.1 * Math.sin(i * 1.7 + seed * 2));
      g.lineTo(x, y);
    }
    g.lineTo(cw, ch);
    g.closePath();
    g.fill();
  }, 512);
}

function grass(color: string): THREE.Mesh {
  return cutout(0.7, 0.32, (g, cw, ch) => {
    g.fillStyle = color;
    for (let i = 0; i < 7; i++) {
      const x = (i + 0.5) * (cw / 7);
      g.beginPath();
      g.moveTo(x - cw * 0.03, ch);
      g.quadraticCurveTo(x + Math.sin(i) * cw * 0.05, ch * 0.3, x + Math.sin(i * 2) * cw * 0.06, ch * (0.05 + 0.25 * Math.abs(Math.cos(i))));
      g.quadraticCurveTo(x + cw * 0.04, ch * 0.5, x + cw * 0.05, ch);
      g.fill();
    }
  }, 128, 0.008);
}

function disc(color: string, r: number, glow: string): THREE.Mesh {
  return cutout(r * 2, r * 2, (g, cw, ch) => {
    const grad = g.createRadialGradient(cw / 2, ch / 2, cw * 0.3, cw / 2, ch / 2, cw / 2);
    grad.addColorStop(0, color);
    grad.addColorStop(1, glow);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cw / 2, ch / 2, cw * 0.46, 0, Math.PI * 2);
    g.fill();
  }, 128);
}

function sky(night: boolean): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  if (night) {
    grad.addColorStop(0, '#0d1424');
    grad.addColorStop(1, '#2b3550');
  } else {
    grad.addColorStop(0, '#9fb4c6');
    grad.addColorStop(1, '#efd9b0');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshBasicMaterial({ map: tex }));
}

/** The road's diorama: everything that doesn't move. The lane sheets are named by zone, to light them up. */
export function buildRoad(def: EncounterDef, time: TimeOfDay, gravel: boolean): { group: THREE.Group; tiles: Map<string, THREE.Mesh> } {
  const night = time === 'night';
  const group = new THREE.Group();
  const tiles = new Map<string, THREE.Mesh>();

  // The table: a big sheet under it all.
  const base = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W + 8, 0.1, BOARD_D + 1.6), paper(night ? '#2f302c' : '#cdbf9c', 8));
  base.position.set(0, -0.1, 0.6);
  base.receiveShadow = true;
  group.add(base);

  // The zone sheets.
  for (const z of def.zones) {
    if (z.hidden) continue;
    const t = tile(z.rect);
    const color = (gravel && GRAVEL[z.id]) || COLORS[z.id] || '#8a8a70';
    const lift = LIFT[z.id] ?? 0.02;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(t.w, 0.05, t.d), paper(color, 3));
    sheet.position.set(t.x, lift, t.z);
    sheet.receiveShadow = true;
    sheet.castShadow = true;
    sheet.name = z.id;
    tiles.set(z.id, sheet);
    group.add(sheet);
  }

  // The lane markings: white paper dashes down the middle of each lane, a solid edge line.
  if (!gravel) {
    const white = paper('#efe9d8', 1);
    for (const lane of ['lane1', 'lane2']) {
      const z = def.zones.find((d) => d.id === lane);
      if (!z) continue;
      const t = tile(z.rect);
      for (let i = 0; i < 7; i++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.09), white);
        dash.position.set(-BOARD_W / 2 + 0.7 + i * 1.45, 0.045, t.z);
        dash.receiveShadow = true;
        group.add(dash);
      }
    }
  }

  // The culvert's mouth on the left: a dark arch in the verge, if this road has one.
  const culvert = def.zones.find((d) => d.id === 'culvert');
  if (culvert) {
    const arch = cutout(1.1, 0.8, (g, cw, ch) => {
      g.fillStyle = '#6f6a5e';
      g.beginPath();
      g.arc(cw / 2, ch, cw * 0.48, Math.PI, 0);
      g.fill();
      g.fillStyle = '#121212';
      g.beginPath();
      g.arc(cw / 2, ch, cw * 0.32, Math.PI, 0);
      g.fill();
    }, 128);
    const dike = tile(def.zones.find((d) => d.id === 'dike')!.rect);
    arch.position.set(-BOARD_W / 2 + 0.75, 0.47, dike.z - dike.d / 2 + 0.1);
    group.add(arch);
  }

  // Grass along the verges, standing up like little flats.
  const grassColor = night ? '#4c6040' : '#6f8a48';
  for (const id of ['dike', 'farDike']) {
    const z = def.zones.find((d) => d.id === id);
    if (!z) continue;
    const t = tile(z.rect);
    for (let i = 0; i < 9; i++) {
      const g = grass(grassColor);
      const edge = id === 'dike' ? t.z - t.d / 2 + 0.25 : t.z + t.d / 2 - 0.25;
      g.position.set(-BOARD_W / 2 + 0.6 + i * 1.12 + Math.sin(i * 5) * 0.2, 0.1 + 0.175, edge + Math.cos(i * 3) * 0.12);
      group.add(g);
    }
  }

  // Behind the far verge: the pop-up flats, each a little further back.
  const back = -BOARD_D / 2;
  const row = pines(16, night ? '#1f2c25' : '#3f5a3e', BOARD_W + 6, 2.2);
  row.position.set(0, 1.1, back - 0.35);
  group.add(row);
  const hill1 = hills(night ? '#3a4760' : '#6d7f58', BOARD_W + 12, 3.4, 1.2);
  hill1.position.set(-1, 1.5, back - 2.2);
  group.add(hill1);
  const hill2 = hills(night ? '#2a3349' : '#8c9a76', BOARD_W + 18, 4.6, 3.7);
  hill2.position.set(2, 2.0, back - 4.2);
  group.add(hill2);
  const orb = night ? disc('#f3ecd0', 0.7, 'rgba(243,236,208,0.3)') : disc('#f6d27a', 0.9, 'rgba(246,210,122,0.4)');
  orb.position.set(night ? 3.4 : -3.2, 4.4, back - 6);
  orb.castShadow = false;
  group.add(orb);
  const backdrop = sky(night);
  backdrop.position.set(0, 4, back - 7.5);
  group.add(backdrop);

  return { group, tiles };
}
