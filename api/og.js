import zlib from 'zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

export default function handler(req, res) {
  const W = 600, H = 315;
  const raw = Buffer.alloc((W * 3 + 1) * H);

  for (let y = 0; y < H; y++) {
    const rowStart = y * (W * 3 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < W; x++) {
      const idx = rowStart + 1 + x * 3;
      const t = (x / W) * 0.6 + (y / H) * 0.4;
      let r = Math.round(7 + t * 18);
      let g = Math.round(12 + t * 28);
      let b = Math.round(28 + t * 68);

      // Glowing Royal-Blue Card Border
      const inOuter = x >= 18 && x <= W - 18 && y >= 18 && y <= H - 18;
      const inInner = x >= 21 && x <= W - 21 && y >= 21 && y <= H - 21;
      if (inOuter && !inInner) { r = 59; g = 130; b = 246; }

      // Top-Left PerGenie 'P' Badge
      if (x >= 44 && x <= 84 && y >= 42 && y <= 82) {
        r = 37; g = 99; b = 235;
        const lx = x - 44, ly = y - 42;
        if ((lx >= 11 && lx <= 16 && ly >= 9 && ly <= 31) ||
            (lx >= 11 && lx <= 27 && ((ly >= 9 && ly <= 13) || (ly >= 18 && ly <= 22))) ||
            (lx >= 23 && lx <= 28 && ly >= 9 && ly <= 22)) {
          r = 255; g = 255; b = 255;
        }
      }

      // Bottom Royal-Blue CTA Pill
      if (x >= 44 && x <= 380 && y >= 225 && y <= 270) {
        r = 37; g = 99; b = 235;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);

  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.status(200).send(png);
}
