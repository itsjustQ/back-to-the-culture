// node tools/make_icons.js -> icons/icon-192.png, icons/icon-512.png (simple pixel icon)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function png(size, px) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; for (let x = 0; x < size; x++) { const c = px(x / size, y / size); raw.set(c, y * (size * 4 + 1) + 1 + x * 4); } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function px(u, v) {
  const g = 32; u = Math.floor(u * g) / g; v = Math.floor(v * g) / g; // pixelate
  if (Math.hypot(u - 0.5, v - 0.45) < 0.28 && v < 0.62) return [255, 122, 48, 255];          // sun
  if (v > 0.62 && v < 0.78 && u > 0.14 && u < 0.86 && !(v < 0.68 && (u < 0.3 || u > 0.75))) return [26, 166, 166, 255]; // coupe
  if (v >= 0.78 && v < 0.84 && ((u > 0.2 && u < 0.32) || (u > 0.66 && u < 0.78))) return [17, 17, 17, 255];       // wheels
  if (v > 0.62) return [42 + Math.floor(v * 40), 15, 58, 255];
  return [18, 8, 40, 255];
}
fs.mkdirSync(path.join(__dirname, '../icons'), { recursive: true });
for (const s of [192, 512]) fs.writeFileSync(path.join(__dirname, `../icons/icon-${s}.png`), png(s, px));
console.log('icons ok');
