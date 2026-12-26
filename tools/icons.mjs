// Minimalist custom icon for jp-furusato: indigo ground with warm paper 5-slot seal motif.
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

function inRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.max(0, Math.abs(x - cx) - (hw - r));
  const dy = Math.max(0, Math.abs(y - cy) - (hh - r));
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x2b4c5e;
  const paper = 0xf5f3ec;
  const accent = 0xd98a5f;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      let color = bg;

      // Outer minimalist seal frame
      const outer = inRoundedRect(nx, ny, 0.5, 0.5, 0.30, 0.30, 0.07);
      const inner = inRoundedRect(nx, ny, 0.5, 0.5, 0.24, 0.24, 0.04);
      if (outer && !inner) color = paper;

      // Upper roof / cap bar
      if (inRoundedRect(nx, ny, 0.5, 0.37, 0.16, 0.032, 0.015)) color = paper;

      // Horizontal divider
      if (inRoundedRect(nx, ny, 0.5, 0.46, 0.16, 0.022, 0.01)) color = paper;

      // Five municipality dots along the lower row (4 filled paper + 1 warm highlight)
      for (let i = 0; i < 5; i++) {
        const dx = nx - (0.34 + i * 0.08);
        const dy = ny - 0.59;
        if (dx * dx + dy * dy <= 0.027 * 0.027) {
          color = i === 4 ? accent : paper;
        }
      }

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
