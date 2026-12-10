// Cut the placeholder photos of the garment shapes out of one sheet of cutouts (transparent ground),
// as square shading maps: grey, centred on 50%, so that a fill of any colour under them, with
// mix-blend-mode: hard-light, keeps that colour and gains the folds and the light of the photo.
// Usage: node scripts/shapes.mjs [sheet.png] [out-dir] [size], by default icons/shapes-source.png icons/shapes 320
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { decodePng, encodeGreyPng, resizeRgba } from './png.mjs';

// The shapes of GAR-14 in the order of the sheet: rows left to right, top to bottom.
export const SHEET_ORDER = ['tshirt', 'shirt', 'jersey', 'trousers', 'shorts', 'skirt', 'jacket', 'coat', 'shoe', 'boot', 'bag', 'cap', 'scarf', 'belt'];

const SOLID = 128; // the alpha that counts as part of a garment when the sheet is split
const SPREAD = 0.15; // the standard deviation of the shading map around 0.5

// The boxes of the garments: the connected parts of solid alpha, the large ones as garments and
// each small one (a lace, a loop) merged into the garment box it falls in; in reading order.
export const boxesOf = ({ width, height, rgba }, minArea = 2000) => {
  const seen = new Uint8Array(width * height);
  const parts = [];
  for (let start = 0; start < width * height; start++) {
    if (seen[start] || rgba[start * 4 + 3] < SOLID) continue;
    const box = { x0: width, y0: height, x1: 0, y1: 0, area: 0 };
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const n = stack.pop();
      const x = n % width;
      const y = (n - x) / width;
      Object.assign(box, { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x + 1), y1: Math.max(box.y1, y + 1), area: box.area + 1 });
      for (const m of [x > 0 && n - 1, x < width - 1 && n + 1, y > 0 && n - width, y < height - 1 && n + width]) {
        if (m !== false && !seen[m] && rgba[m * 4 + 3] >= SOLID) { seen[m] = 1; stack.push(m); }
      }
    }
    parts.push(box);
  }
  const boxes = parts.filter(({ area }) => area >= minArea);
  for (const part of parts.filter(({ area }) => area < minArea)) {
    const host = boxes.find((b) => part.x0 >= b.x0 - 4 && part.x1 <= b.x1 + 4 && part.y0 >= b.y0 - 4 && part.y1 <= b.y1 + 4);
    if (host) Object.assign(host, { x0: Math.min(host.x0, part.x0), y0: Math.min(host.y0, part.y0), x1: Math.max(host.x1, part.x1), y1: Math.max(host.y1, part.y1) });
  }
  // Rows: a new row starts where the centre drops more than half the shortest garment below the last.
  const centre = (b) => (b.y0 + b.y1) / 2;
  const step = Math.min(...boxes.map((b) => b.y1 - b.y0)) / 2;
  const rows = [];
  for (const box of [...boxes].sort((a, b) => centre(a) - centre(b))) {
    const row = rows.at(-1);
    if (row && centre(box) - centre(row.at(-1)) < step) row.push(box);
    else rows.push([box]);
  }
  return rows.flatMap((row) => row.sort((a, b) => a.x0 - b.x0));
};

// One box as a square shading map: luminance normalised to mean 0.5 and spread SPREAD, with the
// alpha of the sheet, centred on a transparent square with a margin.
export const shadingOf = ({ width, rgba }, { x0, y0, x1, y1 }) => {
  const w = x1 - x0;
  const h = y1 - y0;
  const lum = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * width + x) * 4;
    if (rgba[i + 3] >= SOLID) lum.push(0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]);
  }
  const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
  const sd = Math.sqrt(lum.reduce((a, b) => a + (b - mean) ** 2, 0) / lum.length) || 1;
  const side = Math.round(Math.max(w, h) * 1.06);
  const out = Buffer.alloc(side * side * 4);
  const ox = Math.floor((side - w) / 2);
  const oy = Math.floor((side - h) / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((y0 + y) * width + x0 + x) * 4;
    const l = 0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2];
    const v = Math.round(255 * Math.min(1, Math.max(0, 0.5 + ((l - mean) / sd) * SPREAD)));
    const o = ((oy + y) * side + ox + x) * 4;
    out[o] = out[o + 1] = out[o + 2] = v;
    out[o + 3] = rgba[i + 3];
  }
  return { width: side, height: side, rgba: out };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [sheet = 'icons/shapes-source.png', dir = 'icons/shapes', size = '320'] = process.argv.slice(2);
  const image = decodePng(readFileSync(sheet));
  const boxes = boxesOf(image);
  if (boxes.length !== SHEET_ORDER.length) throw new Error(`found ${boxes.length} garments, expected ${SHEET_ORDER.length}`);
  mkdirSync(dir, { recursive: true });
  boxes.forEach((box, n) => {
    const resized = resizeRgba(shadingOf(image, box), Number(size));
    writeFileSync(join(dir, `${SHEET_ORDER[n]}.png`), encodeGreyPng(Number(size), resized));
    console.log(SHEET_ORDER[n], `${box.x1 - box.x0}×${box.y1 - box.y0}`);
  });
}
