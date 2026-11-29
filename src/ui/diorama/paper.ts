// Paper for the diorama: a grain every sheet shares, and cut-outs – shapes drawn on a
// canvas with a thin white cut edge, standing on alpha-tested planes so their shadows
// keep their shape.
import * as THREE from 'three';

let grain: THREE.CanvasTexture | null = null;
/** The colour of the cut edge: cream by day, a dimmer grey-green at night. */
let edgeColor = '#f6efdf';
export const setEdgeColor = (c: string) => {
  edgeColor = c;
};

/** A soft paper grain, tiled over every sheet. */
export function paperGrain(): THREE.CanvasTexture {
  if (grain) return grain;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const img = g.createImageData(128, 128);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 232 + Math.floor(rnd() * 23);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // A few fibres.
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

/** A sheet of coloured paper, its grain repeated so many times over its size. */
export function paper(color: string, repeat = 2): THREE.MeshStandardMaterial {
  const map = paperGrain().clone();
  map.repeat.set(repeat, repeat);
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color, map, roughness: 0.96, metalness: 0 });
}

/** A flat cut-out: the drawing on a canvas, the white edge cut around it, on a plane that casts its shape. */
export function cutout(width: number, height: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, px = 256, edgeWorld = 0.03): THREE.Mesh {
  const w = px;
  const h = Math.round((px * height) / width);
  const art = document.createElement('canvas');
  art.width = w;
  art.height = h;
  draw(art.getContext('2d')!, w, h);
  // The white edge is the same thickness in the world whatever the cut-out's size: about 3 hundredths.
  const tex = new THREE.CanvasTexture(edged(art, Math.max(1, (px * edgeWorld) / width)));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 });
  mat.name = 'cutout';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** The drawing with a white paper edge around it, and the grain over it. */
function edged(art: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = art.width;
  out.height = art.height;
  const g = out.getContext('2d')!;
  // The edge: the drawing's shape in white, stamped around itself.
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
  g.globalAlpha = 0.18;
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
export function svgCutout(width: number, height: number, svg: string, onReady: () => void, px = 256): THREE.Mesh {
  const mesh = cutout(width, height, () => undefined, px);
  svgImage(svg).then((img) => {
    const fresh = cutout(width, height, (g, w, h) => g.drawImage(img, 0, 0, w, h), px);
    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.map?.dispose();
    mat.map = (fresh.material as THREE.MeshStandardMaterial).map;
    mat.needsUpdate = true;
    fresh.geometry.dispose();
    onReady();
  }).catch(() => undefined);
  return mesh;
}
