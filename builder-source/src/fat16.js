// Minimal read-only FAT16 reader: enough to pull one file out of the official boot.img (a FAT16 image).
const u16 = (b, o) => b[o] | (b[o + 1] << 8), u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
export function fat16Open(img) {
  const bps = u16(img, 11), spc = img[13], rsv = u16(img, 14), nfat = img[16], rootEnt = u16(img, 17), spf = u16(img, 22);
  if (!bps || !spc || !spf || String.fromCharCode(...img.subarray(54, 59)) !== 'FAT16') throw new Error('boot.img is not a FAT16 image');
  const fat0 = rsv * bps, rootDir = (rsv + nfat * spf) * bps, rootSz = rootEnt * 32, data = rootDir + rootSz, cs = bps * spc;
  const next = c => u16(img, fat0 + c * 2);
  const chain = (c, size) => { const parts = []; let n = 0; while (c >= 2 && c < 0xfff0 && n < size + cs) { parts.push(img.subarray(data + (c - 2) * cs, data + (c - 1) * cs)); n += cs; c = next(c); } const out = new Uint8Array(Math.min(n, size)); let o = 0; for (const p of parts) { const k = Math.min(p.length, out.length - o); out.set(p.subarray(0, k), o); o += k; } return out; };
  function entries(buf) {   // directory entries with their long names
    const out = []; let lfn = [];
    for (let o = 0; o + 32 <= buf.length; o += 32) {
      if (buf[o] === 0) break; if (buf[o] === 0xe5) { lfn = []; continue; }
      const attr = buf[o + 11];
      if (attr === 0x0f) { const seq = buf[o] & 0x1f, ch = []; for (const p of [1, 14, 28]) for (let i = 0; i < (p === 1 ? 5 : p === 14 ? 6 : 2); i++) { const v = u16(buf, o + p + i * 2); if (v && v !== 0xffff) ch.push(String.fromCharCode(v)); } lfn[seq] = ch.join(''); continue; }
      let name = lfn.length ? lfn.slice(1).join('') : (String.fromCharCode(...buf.subarray(o, o + 8)).trimEnd() + (buf[o + 8] !== 32 ? '.' + String.fromCharCode(...buf.subarray(o + 8, o + 11)).trimEnd() : ''));
      lfn = [];
      if (attr & 0x08) continue;   // volume label
      out.push({ name, dir: !!(attr & 0x10), cluster: u16(buf, o + 26), size: u32(buf, o + 28) });
    }
    return out;
  }
  function find(name, buf = img.subarray(rootDir, rootDir + rootSz)) {
    for (const e of entries(buf)) {
      if (e.name.toLowerCase() === name.toLowerCase() && !e.dir) return chain(e.cluster, e.size);
      if (e.dir && e.name !== '.' && e.name !== '..') { const r = find(name, chain(e.cluster, 1 << 24)); if (r) return r; }
    }
    return null;
  }
  return { find };
}
