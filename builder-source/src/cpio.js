// cpio "newc" reader: [{name, mode, data}]
export function cpioList(b) {
  const out = []; let o = 0; const hex = (p, n = 8) => parseInt(String.fromCharCode(...b.subarray(o + p, o + p + n)), 16);
  while (o + 110 <= b.length) {
    if (String.fromCharCode(...b.subarray(o, o + 6)) !== '070701') throw new Error('bad cpio header');
    const mode = hex(14), size = hex(54), nsz = hex(94), nameStart = o + 110;
    const name = String.fromCharCode(...b.subarray(nameStart, nameStart + nsz - 1));
    const dataStart = (nameStart + nsz + 3) & ~3;
    if (name === 'TRAILER!!!') break;
    out.push({ name, mode, data: b.subarray(dataStart, dataStart + size) });
    o = (dataStart + size + 3) & ~3;
  }
  return out;
}
