// The "legacy" LZ4 frame (what `lz4 -l` writes and the pedal's updater reads): magic 0x184C2102, then blocks of [u32 compressed size][LZ4 block], 8 MiB of input per block.
import lz4 from 'lz4js';
const MAGIC = 0x184C2102, BLOCK = 8 << 20;
const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
export function lz4LegacyDecode(src, onProgress) {
  if (u32(src, 0) !== MAGIC) throw new Error('not a legacy LZ4 file');
  const chunks = []; let o = 4, total = 0;
  while (o + 4 <= src.length) {
    const n = u32(src, o); o += 4;
    if (n === MAGIC) continue;
    const dst = new Uint8Array(BLOCK), len = lz4.decompressBlock(src, dst, o, n, 0);
    chunks.push(dst.subarray(0, len)); total += len; o += n; if (onProgress) onProgress(o / src.length);
  }
  const out = new Uint8Array(total); let p = 0; for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}
// An LZ4 block encoder that follows the format's end rules (the last match starts at least 12 bytes before the end, the last 5 bytes are literals):
// the reference lz4 decoder rejects blocks that break them. Greedy, one hash table, fast enough for the 90 MB system image.
function encodeBlock(src, s0, s1, dst) {
  const HB = 16, ht = new Int32Array(1 << HB).fill(-1); let ip = s0, anchor = s0, op = 0;
  const rd = p => (src[p] | (src[p + 1] << 8) | (src[p + 2] << 16) | (src[p + 3] << 24)) >>> 0;
  const lenBytes = n => { while (n >= 255) { dst[op++] = 255; n -= 255; } dst[op++] = n; };
  const emit = (litEnd, offset, mlen) => {   // literals anchor..litEnd, then the match (mlen >= 4) or, for the last sequence, nothing
    const ll = litEnd - anchor, ml = mlen ? mlen - 4 : 0;
    dst[op++] = ((ll >= 15 ? 15 : ll) << 4) | (mlen ? (ml >= 15 ? 15 : ml) : 0);
    if (ll >= 15) lenBytes(ll - 15);
    dst.set(src.subarray(anchor, litEnd), op); op += ll;
    if (mlen) { dst[op++] = offset & 255; dst[op++] = offset >> 8; if (ml >= 15) lenBytes(ml - 15); }
  };
  const mfLimit = s1 - 12, matchEnd = s1 - 5;
  while (ip <= mfLimit) {
    const h = Math.imul(rd(ip), 2654435761) >>> (32 - HB), ref = ht[h]; ht[h] = ip;
    if (ref >= s0 && ip - ref <= 65535 && rd(ref) === rd(ip)) {
      let m = 4; while (ip + m < matchEnd && src[ref + m] === src[ip + m]) m++;
      emit(ip, ip - ref, m); ip += m; anchor = ip;
    } else ip += 1 + ((ip - anchor) >> 6);
  }
  emit(s1, 0, 0);
  return op;
}
export function lz4LegacyEncode(src, onProgress) {
  const parts = [], head = new Uint8Array(4); new DataView(head.buffer).setUint32(0, MAGIC, true); parts.push(head);
  const dst = new Uint8Array(BLOCK + Math.ceil(BLOCK / 255) + 64); let size = 4;
  for (let o = 0; o < src.length; o += BLOCK) {
    const len = Math.min(BLOCK, src.length - o), c = encodeBlock(src, o, o + len, dst);
    const blk = new Uint8Array(4 + c); new DataView(blk.buffer).setUint32(0, c, true); blk.set(dst.subarray(0, c), 4); parts.push(blk); size += blk.length;
    if (onProgress) onProgress(Math.min(1, (o + len) / src.length));
  }
  const out = new Uint8Array(size); let p = 0; for (const x of parts) { out.set(x, p); p += x.length; }
  return out;
}
