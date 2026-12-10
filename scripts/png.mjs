// PNG encoder and decoder for 8-bit RGBA, or grey and alpha, without interlace. No dependencies: node:zlib only.
import { deflateSync, inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const crc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
};

const paeth = (left, up, upLeft) => {
  const estimate = left + up - upLeft;
  const dLeft = Math.abs(estimate - left);
  const dUp = Math.abs(estimate - up);
  const dUpLeft = Math.abs(estimate - upLeft);
  if (dLeft <= dUp && dLeft <= dUpLeft) return left;
  return dUp <= dUpLeft ? up : upLeft;
};

// 8-bit PNG of colour type `colour` from rows of `channels` bytes a pixel. Every row uses the
// Paeth filter: on the shading maps it deflates to three quarters of the unfiltered size.
const encode = (size, pixels, colour, channels) => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, colour, 0, 0, 0], 8);
  const stride = size * channels;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 4;
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x;
      const left = x >= channels ? pixels[at - channels] : 0;
      const up = y > 0 ? pixels[at - stride] : 0;
      const upLeft = x >= channels && y > 0 ? pixels[at - stride - channels] : 0;
      raw[y * (stride + 1) + 1 + x] = (pixels[at] - paeth(left, up, upLeft)) & 0xff;
    }
  }
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

export const encodePng = (size, rgba) => encode(size, rgba, 6, 4);

// Grey and alpha (colour type 4) from the R and A channels of square RGBA: half the bytes of RGBA.
export const encodeGreyPng = (size, rgba) => {
  const pixels = Buffer.alloc(size * size * 2);
  for (let n = 0; n < size * size; n++) {
    pixels[n * 2] = rgba[n * 4];
    pixels[n * 2 + 1] = rgba[n * 4 + 3];
  }
  return encode(size, pixels, 4, 2);
};

// Each row of the raw data starts with the filter that predicts its bytes from the bytes before.
const unfilter = (raw, width, height, channels) => {
  const stride = width * channels;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x;
      const left = x >= channels ? pixels[at - channels] : 0;
      const up = y > 0 ? pixels[at - stride] : 0;
      const upLeft = x >= channels && y > 0 ? pixels[at - stride - channels] : 0;
      const predicted = [0, left, up, (left + up) >> 1, paeth(left, up, upLeft)][filter];
      pixels[at] = (raw[y * (stride + 1) + 1 + x] + predicted) & 0xff;
    }
  }
  return pixels;
};

export const decodePng = (png) => {
  if (!png.subarray(0, SIGNATURE.length).equals(SIGNATURE)) throw new Error('not a PNG');
  const data = [];
  let header;
  for (let at = SIGNATURE.length; at < png.length; ) {
    const length = png.readUInt32BE(at);
    const type = png.toString('ascii', at + 4, at + 8);
    const body = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') header = body;
    if (type === 'IDAT') data.push(body);
    at += length + 12;
  }
  const [depth, colour, , , interlace] = header.subarray(8);
  if (depth !== 8 || ![4, 6].includes(colour) || interlace !== 0) throw new Error('only 8-bit RGBA or grey and alpha without interlace');
  const width = header.readUInt32BE(0);
  const height = header.readUInt32BE(4);
  const pixels = unfilter(inflateSync(Buffer.concat(data)), width, height, colour === 6 ? 4 : 2);
  if (colour === 6) return { width, height, rgba: pixels };
  const rgba = Buffer.alloc(width * height * 4);
  for (let n = 0; n < width * height; n++) {
    rgba.fill(pixels[n * 2], n * 4, n * 4 + 3);
    rgba[n * 4 + 3] = pixels[n * 2 + 1];
  }
  return { width, height, rgba };
};

// The least channel of a pixel that counts as the white of the background.
const LIGHT = 240;

// The art with its white background made transparent. The background is the light pixels that
// connect to the edge, so a white inside the art stays. The background and the pixels that touch
// it take back the white they were blended with: alpha is the distance from white.
export const clearWhite = ({ width, height, rgba }) => {
  const out = Buffer.from(rgba);
  const light = (n) => Math.min(rgba[n * 4], rgba[n * 4 + 1], rgba[n * 4 + 2]) >= LIGHT;
  const neighbours = (n) => {
    const x = n % width;
    const y = Math.floor(n / width);
    return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]
      .filter(([nx, ny]) => nx >= 0 && nx < width && ny >= 0 && ny < height)
      .map(([nx, ny]) => ny * width + nx);
  };
  const background = new Uint8Array(width * height);
  const queue = [];
  for (let n = 0; n < width * height; n++) {
    const x = n % width;
    const y = Math.floor(n / width);
    const edge = x === 0 || y === 0 || x === width - 1 || y === height - 1;
    if (edge && light(n)) {
      background[n] = 1;
      queue.push(n);
    }
  }
  while (queue.length) {
    for (const next of neighbours(queue.pop())) {
      if (background[next] || !light(next)) continue;
      background[next] = 1;
      queue.push(next);
    }
  }
  for (let n = 0; n < width * height; n++) {
    if (!background[n] && !neighbours(n).some((next) => background[next])) continue;
    const colour = [0, 1, 2].map((c) => rgba[n * 4 + c]);
    const alpha = Math.max(...colour.map((value) => 255 - value)) / 255;
    colour.forEach((value, c) => {
      out[n * 4 + c] = alpha ? Math.round((value - 255 * (1 - alpha)) / alpha) : 0;
    });
    out[n * 4 + 3] = Math.round(alpha * rgba[n * 4 + 3]);
  }
  return out;
};

// A square RGBA image of side `size`, each pixel the average of the pixels it covers. The colour
// is weighed by alpha, so a transparent pixel adds no colour to its neighbours.
export const resizeRgba = ({ width, height, rgba }, size, samples = 4) => {
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0, 0];
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = Math.floor(((x + (sx + 0.5) / samples) / size) * width);
          const py = Math.floor(((y + (sy + 0.5) / samples) / size) * height);
          const at = (py * width + px) * 4;
          const alpha = rgba[at + 3];
          for (let c = 0; c < 3; c++) sum[c] += rgba[at + c] * alpha;
          sum[3] += alpha;
        }
      }
      const at = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) out[at + c] = sum[3] ? Math.round(sum[c] / sum[3]) : 0;
      out[at + 3] = Math.round(sum[3] / samples ** 2);
    }
  }
  return out;
};
