// Paper for the diorama: a grain and a fibre relief every sheet shares, small differences
// of tone from sheet to sheet, and cut-outs – shapes drawn on a canvas with a thin cut
// edge, standing on alpha-tested planes so their shadows keep their shape, with a darker
// backing behind them so the card has thickness, and a gentle curl on the big ones.
import * as THREE from 'three';

let grain: THREE.CanvasTexture | null = null;
let fibres: THREE.CanvasTexture | null = null;
/** The colour of the cut edge: cream by day, a dimmer grey-green at night. */
let edgeColor = '#f6efdf';
export const setEdgeColor = (c: string) => {
  edgeColor = c;
};

/** A small, repeatable randomness: the same diorama looks the same every time. */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** A soft paper grain, tiled over every sheet. */
export function paperGrain(): THREE.CanvasTexture {
  if (grain) return grain;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const img = g.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 232 + Math.floor(rnd() * 23);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    const x = rnd() * 128;
    const y = rnd() * 128;
    g.moveTo(x, y);
    g.lineTo(x + (rnd() - 0.5) * 18, y + (rnd() - 0.5) * 18);
    g.stroke();
  }
  grain = new THREE.CanvasTexture(c);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.colorSpace = THREE.SRGBColorSpace;
  return grain;
}

/** The paper's relief as a normal map: soft lumps and long fibres, so light catches the sheet. */
export function paperFibres(): THREE.CanvasTexture {
  if (fibres) return fibres;
  const n = 256;
  // A height field: blurred noise, then fibres pressed into it.
  const hc = document.createElement('canvas');
  hc.width = hc.height = n;
  const hg = hc.getContext('2d')!;
  hg.fillStyle = '#808080';
  hg.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(100 + rnd() * 60);
    hg.fillStyle = `rgba(${v},${v},${v},0.25)`;
    hg.beginPath();
    hg.arc(rnd() * n, rnd() * n, 2 + rnd() * 7, 0, Math.PI * 2);
    hg.fill();
  }
  hg.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const v = rnd() < 0.5 ? 70 : 190;
    hg.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    hg.lineWidth = 0.6 + rnd() * 1.2;
    const x = rnd() * n;
    const y = rnd() * n;
    const a = rnd() * Math.PI * 2;
    const l = 6 + rnd() * 26;
    hg.beginPath();
    hg.moveTo(x, y);
    hg.quadraticCurveTo(x + Math.cos(a + 0.4) * l * 0.5, y + Math.sin(a + 0.4) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    hg.stroke();
  }
  const h = hg.getImageData(0, 0, n, n).data;
  const at = (x: number, y: number) => h[(((y + n) % n) * n + ((x + n) % n)) * 4] / 255;
  const out = document.createElement('canvas');
  out.width = out.height = n;
  const og = out.getContext('2d')!;
  const img = og.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * 2.2;
    const dy = (at(x, y - 1) - at(x, y + 1)) * 2.2;
    const len = Math.hypot(dx, dy, 1);
    const i = (y * n + x) * 4;
    img.data[i] = ((dx / len) * 0.5 + 0.5) * 255;
    img.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
    img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
    img.data[i + 3] = 255;
  }
  og.putImageData(img, 0, 0);
  fibres = new THREE.CanvasTexture(out);
  fibres.wrapS = fibres.wrapT = THREE.RepeatWrapping;
  return fibres;
}

/** The fibre relief repeated so many times over a sheet. */
function fibreMap(rx: number, ry: number): THREE.CanvasTexture {
  const t = paperFibres().clone();
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}

/** No two sheets of card are quite the same tone. */
export function jitter(color: string, amount = 0.025): THREE.Color {
  const c = new THREE.Color(color);
  c.offsetHSL((rnd() - 0.5) * amount * 0.4, (rnd() - 0.5) * amount, (rnd() - 0.5) * amount);
  return c;
}

/** A sheet of coloured card, its grain and relief repeated so many times over its size. */
export function paper(color: string, repeat = 2): THREE.MeshStandardMaterial {
  const map = paperGrain().clone();
  map.repeat.set(repeat, repeat);
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    color: jitter(color), map, roughness: 0.94, metalness: 0,
    normalMap: fibreMap(repeat * 1.5, repeat * 1.5), normalScale: new THREE.Vector2(0.45, 0.45),
  });
}

export interface CutOptions {
  /** How far the sheet bends back at its sides, in world units: big flats are never quite flat. */
  curl?: number;
  /** The darker card behind it, giving it thickness. On by default. */
  rim?: boolean;
}

/**
 * A flat cut-out: the drawing on a canvas, the edge cut around it, on a plane that casts
 * its shape – with a darker backing a little behind, so it reads as card.
 */
export function cutout(width: number, height: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, px = 256, edgeWorld = 0.03, opts: CutOptions = {}): THREE.Mesh {
  const w = px;
  const h = Math.round((px * height) / width);
  const art = document.createElement('canvas');
  art.width = w;
  art.height = h;
  draw(art.getContext('2d')!, w, h);
  // The edge is the same thickness in the world whatever the cut-out's size.
  const tex = new THREE.CanvasTexture(edged(art, Math.max(1, (px * edgeWorld) / width)));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({
    map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92,
    normalMap: fibreMap(Math.max(1, width * 1.2), Math.max(1, height * 1.2)), normalScale: new THREE.Vector2(0.5, 0.5),
  });
  mat.name = 'cutout';
  const geo = new THREE.PlaneGeometry(width, height, opts.curl ? 24 : 1, 1);
  if (opts.curl) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (width / 2);
      pos.setZ(i, -opts.curl * x * x);
    }
    geo.computeVertexNormals();
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (opts.rim !== false) {
    // The card's thickness: the same shape, darker, just behind – it shows at the edges and deepens the shadow.
    const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: '#7d7466', roughness: 1 }));
    back.position.set(0.012, -0.012, -0.035);
    back.castShadow = true;
    back.receiveShadow = true;
    mesh.add(back);
    mesh.userData.back = back;
  }
  return mesh;
}

/** The drawing with a paper edge around it, and the grain over it. */
function edged(art: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = art.width;
  out.height = art.height;
  const g = out.getContext('2d')!;
  const white = document.createElement('canvas');
  white.width = art.width;
  white.height = art.height;
  const wg = white.getContext('2d')!;
  wg.drawImage(art, 0, 0);
  wg.globalCompositeOperation = 'source-in';
  wg.fillStyle = edgeColor;
  wg.fillRect(0, 0, white.width, white.height);
  for (let a = 0; a < 12; a++) {
    const t = (a / 12) * Math.PI * 2;
    g.drawImage(white, Math.cos(t) * edge, Math.sin(t) * edge);
  }
  g.drawImage(art, 0, 0);
  // The grain over everything – then cut back to the paper's shape below.
  g.globalAlpha = 0.2;
  g.fillStyle = g.createPattern(paperGrain().image as HTMLCanvasElement, 'repeat')!;
  g.globalCompositeOperation = 'multiply';
  g.fillRect(0, 0, out.width, out.height);
  g.globalCompositeOperation = 'destination-in';
  g.globalAlpha = 1;
  g.drawImage(edgedMask(art, edge), 0, 0);
  return out;
}

/** The cut shape with its edge, as a mask: so the grain never spills outside the paper. */
function edgedMask(art: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const m = document.createElement('canvas');
  m.width = art.width;
  m.height = art.height;
  const g = m.getContext('2d')!;
  for (let a = 0; a < 12; a++) {
    const t = (a / 12) * Math.PI * 2;
    g.drawImage(art, Math.cos(t) * edge, Math.sin(t) * edge);
  }
  g.drawImage(art, 0, 0);
  return m;
}

/** An SVG drawing as an image, ready to draw onto a canvas. Resolves once it has loaded. */
export function svgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** A cut-out whose drawing is an SVG: blank until the image has loaded, then redrawn. */
export function svgCutout(width: number, height: number, svg: string, onReady: () => void, px = 256, opts: CutOptions = {}): THREE.Mesh {
  const mesh = cutout(width, height, () => undefined, px, 0.03, opts);
  svgImage(svg).then((img) => {
    const fresh = cutout(width, height, (g, w, h) => g.drawImage(img, 0, 0, w, h), px, 0.03, { rim: false });
    const map = (fresh.material as THREE.MeshStandardMaterial).map;
    for (const m of [mesh, mesh.userData.back as THREE.Mesh | undefined]) {
      if (!m) continue;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (m === mesh) mat.map?.dispose();
      mat.map = map;
      mat.needsUpdate = true;
    }
    fresh.geometry.dispose();
    onReady();
  }).catch(() => undefined);
  return mesh;
}
