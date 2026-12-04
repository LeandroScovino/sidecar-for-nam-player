// Minimal tar reader / editor (ustar, pax and GNU long names on reading; ustar on writing).
const dec = new TextDecoder(), enc = new TextEncoder();
const str = (b, o, n) => { let e = o; while (e < o + n && b[e]) e++; return dec.decode(b.subarray(o, e)); };
function num(b, o, n) {
  if (b[o] & 0x80) { let v = 0; for (let i = 1; i < n; i++) v = v * 256 + b[o + i]; return v; }   // base-256 (big files)
  const s = str(b, o, n).trim(); return s ? parseInt(s, 8) : 0;
}
const isZero = (b, o) => { for (let i = 0; i < 512; i++) if (b[o + i]) return false; return true; };
// entries: [{name, type, size, start (first header incl. pax/longname headers), data (offset), end (after the padded data)}]
export function tarList(b) {
  const out = []; let o = 0, longName = null, paxPath = null, start = -1;
  while (o + 512 <= b.length) {
    if (isZero(b, o)) break;
    if (start < 0) start = o;
    const type = String.fromCharCode(b[o + 156] || 48), size = num(b, o + 124, 12), data = o + 512, end = data + Math.ceil(size / 512) * 512;
    if (end > b.length + 511) throw new Error('truncated tar');
    if (type === 'L') longName = str(b, data, size);
    else if (type === 'x') { const t = dec.decode(b.subarray(data, data + size)); const m = /\d+ path=([^\n]*)\n/.exec(t); if (m) paxPath = m[1]; }
    else if (type === 'g' || type === 'K') { /* ignored */ }
    else {
      let name = longName ?? paxPath ?? ((str(b, o + 345, 155) ? str(b, o + 345, 155) + '/' : '') + str(b, o, 100));
      out.push({ name, type, size, start, data, end }); longName = null; paxPath = null; start = -1;
    }
    o = end;
  }
  return { entries: out, endOffset: start >= 0 ? start : o };   // endOffset: where the end-of-archive zero blocks begin
}
export function tarHeader({ name, size, mode = 0o644, mtime = 0, type = '0' }) {
  const h = new Uint8Array(512); let n = name, prefix = '';
  if (enc.encode(n).length > 100) { const i = n.lastIndexOf('/', 155); if (i < 0) throw new Error('name too long: ' + name); prefix = n.slice(0, i); n = n.slice(i + 1); if (enc.encode(n).length > 100) throw new Error('name too long: ' + name); }
  const put = (o, s) => h.set(enc.encode(s), o), oct = (o, len, v) => put(o, v.toString(8).padStart(len - 1, '0'));
  put(0, n); oct(100, 8, mode); oct(108, 8, 0); oct(116, 8, 0); oct(124, 12, size); oct(136, 12, mtime);
  h.fill(0x20, 148, 156); h[156] = type.charCodeAt(0); put(257, 'ustar\0'); put(263, '00'); if (prefix) put(345, prefix);
  let sum = 0; for (let i = 0; i < 512; i++) sum += h[i]; put(148, sum.toString(8).padStart(6, '0') + '\0 ');
  return h;
}
// build a tar from pieces: [{header, data}] -> Uint8Array with the end-of-archive blocks
export function tarBuild(parts) {
  let total = 1024; for (const p of parts) total += 512 + Math.ceil(p.data.length / 512) * 512;
  const out = new Uint8Array(total); let o = 0;
  for (const p of parts) { out.set(p.header, o); o += 512; out.set(p.data, o); o += Math.ceil(p.data.length / 512) * 512; }
  return out;
}
// a new tar: the old one without the entries named in `drop`, then `add` ([{name, data, mode, mtime}]) appended
export function tarEdit(b, drop, add) {
  const { entries, endOffset } = tarList(b), dropped = entries.filter(e => drop.includes(e.name));
  if (dropped.length !== drop.length) throw new Error('entries to replace not found: ' + drop.filter(d => !dropped.some(e => e.name === d)).join(', '));
  const keep = []; let from = 0;
  for (const e of dropped.sort((a, c) => a.start - c.start)) { keep.push([from, e.start]); from = e.end; }
  keep.push([from, endOffset]);
  const addParts = add.map(a => ({ header: tarHeader({ name: a.name, size: a.data.length, mode: a.mode, mtime: a.mtime }), data: a.data }));
  let total = 1024; for (const [s, e] of keep) total += e - s; for (const p of addParts) total += 512 + Math.ceil(p.data.length / 512) * 512;
  const out = new Uint8Array(total); let o = 0;
  for (const [s, e] of keep) { out.set(b.subarray(s, e), o); o += e - s; }
  for (const p of addParts) { out.set(p.header, o); o += 512; out.set(p.data, o); o += Math.ceil(p.data.length / 512) * 512; }
  return out;
}
