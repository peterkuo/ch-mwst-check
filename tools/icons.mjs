// Custom minimalist Swiss VAT split icon for ch-mwst-check (#f5f3ec ink on #2f5746 sage with #a63429 Swiss accent).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.044;
  const ringR = n * 0.095;
  const ringThick = n * 0.036;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Diagonal percentage slash
      const dSlash = distToSegment(u, v, n * 0.24, n * 0.66, n * 0.72, n * 0.22);
      // Top-left and bottom-right rings for "%"
      const dTopRing = Math.abs(Math.hypot(u - n * 0.30, v - n * 0.30) - ringR);
      const dBotRing = Math.abs(Math.hypot(u - n * 0.66, v - n * 0.60) - ringR);
      // Bottom split bar (Net vs VAT)
      const inNetBar = Math.abs(v - n * 0.80) < stroke * 0.85 && u >= n * 0.20 && u <= n * 0.64;
      const inVatBar = Math.abs(v - n * 0.80) < stroke * 0.85 && u >= n * 0.69 && u <= n * 0.80;

      const isInk = dSlash < stroke || dTopRing < ringThick || dBotRing < ringThick || inNetBar;
      const color = inVatBar ? 0xd96b52 : isInk ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
