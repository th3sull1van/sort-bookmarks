// scripts/generate-png-icons.js
// Generates valid PNG extension icons (16x16, 48x48, 128x128) using Node.js standard modules (zlib, fs).
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ (-1)) >>> 0;
}

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crcBuf]);
}

function createPng(width, height, pixelDrawer) {
  const header = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0; // Deflate
  ihdrData[11] = 0; // Filter
  ihdrData[12] = 0; // No interlace
  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Scanlines
  const scanlines = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    row[0] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelDrawer(x, y, width, height);
      const offset = 1 + x * 4;
      row[offset] = r;
      row[offset + 1] = g;
      row[offset + 2] = b;
      row[offset + 3] = a;
    }
    scanlines.push(row);
  }

  const rawData = Buffer.concat(scanlines);
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([header, ihdrChunk, idatChunk, iendChunk]);
}

function drawIconPixel(x, y, width, height) {
  // Normalize coords [0, 1]
  const nx = x / width;
  const ny = y / height;

  // Background rounded rect
  const pad = 0.06;
  const radius = 0.22;
  const insideRoundedBox = (px, py) => {
    if (px < pad || px > 1 - pad || py < pad || py > 1 - pad) return false;
    const qx = Math.max(pad + radius - px, 0, px - (1 - pad - radius));
    const qy = Math.max(pad + radius - py, 0, py - (1 - pad - radius));
    return (qx * qx + qy * qy) <= radius * radius;
  };

  if (!insideRoundedBox(nx, ny)) {
    return [0, 0, 0, 0]; // Transparent
  }

  // Base background gradient: Indigo to Violet (#4f46e5 to #7c3aed)
  const t = (nx + ny) / 2;
  let r = Math.round(0x4f + (0x7c - 0x4f) * t);
  let g = Math.round(0x46 + (0x3a - 0x46) * t);
  let b = Math.round(0xe5 + (0xed - 0xe5) * t);
  let a = 255;

  // Bookmark ribbon on the left
  // x from 0.22 to 0.55, y from 0.16 to 0.70
  if (nx >= 0.20 && nx <= 0.52 && ny >= 0.16 && ny <= 0.72) {
    let inRibbon = true;
    if (ny > 0.56) {
      // Ribbon notch: V-shape at bottom
      const mid = 0.36;
      const distFromCenter = Math.abs(nx - mid);
      const vY = 0.56 + (0.16 * (1 - (distFromCenter / 0.16)));
      if (ny > vY) inRibbon = false;
    }
    if (inRibbon) {
      // Ribbon gradient: Sky blue (#38bdf8 to #0284c7)
      const rt = ny;
      r = Math.round(0x38 + (0x02 - 0x38) * rt);
      g = Math.round(0xbd + (0x84 - 0xbd) * rt);
      b = Math.round(0xf8 + (0xc7 - 0xf8) * rt);
    }
  }

  // Sort lines (horizontal bars on right)
  const isLine = (lx1, lx2, ly1, ly2) => nx >= lx1 && nx <= lx2 && ny >= ly1 && ny <= ly2;

  // Line 1 (Long)
  if (isLine(0.42, 0.78, 0.28, 0.33)) {
    return [255, 255, 255, 255];
  }
  // Line 2 (Medium)
  if (isLine(0.42, 0.68, 0.38, 0.43)) {
    return [255, 255, 255, 240];
  }
  // Line 3 (Short)
  if (isLine(0.42, 0.58, 0.48, 0.53)) {
    return [255, 255, 255, 220];
  }

  // Sort arrow badge (bottom right)
  const badgeCx = 0.72;
  const badgeCy = 0.72;
  const badgeR = 0.20;
  const distBadge = Math.hypot(nx - badgeCx, ny - badgeCy);

  if (distBadge <= badgeR) {
    // Arrow circle background (#0ea5e9)
    r = 0x0e;
    g = 0xa5;
    b = 0xe9;

    // Up/Down sort arrow pixels inside badge
    const bx = (nx - badgeCx) / badgeR;
    const by = (ny - badgeCy) / badgeR;

    // Center vertical line
    if (Math.abs(bx) <= 0.15 && Math.abs(by) <= 0.60) {
      return [255, 255, 255, 255];
    }
    // Up arrow head
    if (by <= -0.20 && by >= -0.65 && Math.abs(bx) <= (0.65 + by) * 0.7) {
      return [255, 255, 255, 255];
    }
    // Down arrow head
    if (by >= 0.20 && by <= 0.65 && Math.abs(bx) <= (0.65 - by) * 0.7) {
      return [255, 255, 255, 255];
    }
  }

  return [r, g, b, a];
}

const iconsDir = path.join(__dirname, '..', 'assets', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

[16, 48, 128].forEach(size => {
  const pngBuffer = createPng(size, size, drawIconPixel);
  const outPath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(outPath, pngBuffer);
  console.log(`Generated icon: ${outPath} (${size}x${size})`);
});
