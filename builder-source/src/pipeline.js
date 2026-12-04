// Official NAM Player 1.2.0 zip (namplayer.fw, boot.img, boot.sig) -> the same zip with Sidecar added to namplayer.fw.
// Everything runs on the caller's bytes; nothing is fetched or stored. The library (libnamclip.so) is passed in by the caller.
import { unzipSync, zipSync, strToU8 } from 'fflate';
import { codeFromBootImg } from './updater.js';
import { tarList, tarBuild, tarHeader, tarEdit } from './tar.js';
import { lz4LegacyDecode, lz4LegacyEncode } from './lz4legacy.js';
import { openContainer, sealContainer } from './container.js';

// the only package this can patch (the library checks the program again on the pedal)
export const OFFICIAL = {
  'namplayer.fw': 'a8a183c8ef571e327fec384973c4862a9a97fe356209044c83411b2b250123be',
  'boot.img': '861d6d7b9ea22a3443e0958a856f59d6bad0a0d6d2aa2731a144aad768b39bc7',
  'boot.sig': '1e1761ce8942c56ed15d81cd8ca794261475ffd78070c6a3de452fa078100e32',
  rootfs: '1daad220d451e737e5ace7412cd8828788d2cb5e2ac404e8ad95a39115000694',
};
const MTIME = 1724371200;   // 2024-08-23, the date of the official boot files
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const sha256 = async b => hex(await crypto.subtle.digest('SHA-256', b));
const enc = s => new TextEncoder().encode(s);

export function startScript(libHash) {   // the pedal's start script: the library is preloaded only when its checksum is intact; if namplayer ever stops, it is started again without it
  return `#!/bin/sh

# Sidecar: the library is preloaded only if its checksum is intact. If namplayer
# stops while it is loaded, namplayer is started again without it (stock).
L=/usr/lib/libnamclip.so
H=${libHash}
(
  if [ "$(sha256sum "$L" 2>/dev/null | cut -d ' ' -f 1)" = "$H" ]; then
    LD_PRELOAD="\${LD_PRELOAD:+$LD_PRELOAD }$L" /usr/sbin/namplayer
    echo "namclip: namplayer stopped ($?), restarting without namclip" > /dev/console
  fi
  exec /usr/sbin/namplayer
) &
`;
}
export const INSTALL_TXT = `Sidecar for the NAM Player: firmware package (official firmware 1.2.0 with Sidecar added)

1. Copy the three files (boot.img, boot.sig, namplayer.fw) to the top level of a USB stick.
2. Switch the pedal off, plug the stick in, hold footswitch 4 while you switch the pedal on, and wait until the pedal restarts by itself.
3. Settings, page 4, is now titled "Sidecar".

To go back to the official firmware, install the official namplayer.fw the same way.
boot.img and boot.sig are the official files, unchanged. Your presets and models are not touched.
This package contains the official firmware: it is for your own pedal, do not share it.

DISCLAIMER. At your own risk. Sidecar is an unofficial community project by Leandro Scovino, not affiliated with, authorised or endorsed by Dimehead (https://www.dimehead.de/), who created the NAM Player; the pedal's firmware and original code are Dimehead's property. It has been tested on the author's own pedal only (firmware 1.2.0): other units or hardware revisions may behave differently, and on them it may not work, or it may leave the pedal unusable (bricked). Modifying the firmware can void the warranty. Patching and using the patched firmware are entirely the responsibility of the owner of the pedal. There is no guarantee of any kind; the author accepts no liability for damage, loss of data or any other loss. NAM Player and Dimehead are trademarks of their owners.
`;

// files: {'namplayer.fw': Uint8Array, 'boot.img': ..., 'boot.sig': ...}
export async function patchFirmware(files, { lib, fwver = '1.2.0_S2.24.2', progress = () => {} }) {
  if (/\s/.test(fwver) || !fwver) throw new Error('version string must be one word');
  for (const n of ['namplayer.fw', 'boot.img', 'boot.sig']) {
    if (!files[n]) throw new Error('missing ' + n);
    if ((await sha256(files[n])) !== OFFICIAL[n]) throw new Error(n + ' is not the file of the official NAM Player 1.2.0 package. Sidecar is made for firmware 1.2.0 only; nothing was changed.');
  }
  progress('Official files recognised', 0.05);
  const code = codeFromBootImg(files['boot.img']); progress('Update package recognised', 0.08);
  const outer = await openContainer(files['namplayer.fw'], code); progress('Firmware opened', 0.25);
  const oe = tarList(outer).entries, get = n => { const e = oe.find(x => x.name === n); if (!e) throw new Error('namplayer.fw has no ' + n); return outer.subarray(e.data, e.data + e.size); };
  const root = lz4LegacyDecode(get('rootfs.tar.lz4')); progress('System image unpacked', 0.4);
  if ((await sha256(root)) !== OFFICIAL.rootfs) throw new Error('the system image is not the official 1.2.0 one. Nothing was changed.');
  const libHash = await sha256(lib);
  const patched = tarEdit(root, ['./etc/rc5.d/S01A_namplayer', './version.txt'], [
    { name: './etc/rc5.d/S01A_namplayer', data: enc(startScript(libHash)), mode: 0o755, mtime: MTIME },
    { name: './usr/lib/libnamclip.so', data: lib, mode: 0o644, mtime: MTIME },
    { name: './etc/namclip.txt', data: enc(`Sidecar (version.txt ${fwver}), added to the official firmware 1.2.0. Remove: reinstall the official namplayer.fw.\n`), mode: 0o644, mtime: MTIME },
    { name: './version.txt', data: enc(fwver + '\n'), mode: 0o744, mtime: MTIME },
  ]); progress('Sidecar added to the system image', 0.5);
  const lz = lz4LegacyEncode(patched, f => progress('Packing the system image', 0.5 + 0.2 * f));
  if ((await sha256(lz4LegacyDecode(lz))) !== (await sha256(patched))) throw new Error('internal check failed: the packed system image does not unpack to what was built');   // nothing is offered for download in that case
  const ver = enc(fwver + '\n');
  const fwTar = tarBuild([
    { header: tarHeader({ name: 'rootfs.tar.lz4', size: lz.length, mtime: MTIME }), data: lz },
    { header: tarHeader({ name: 'boot.img', size: get('boot.img').length, mtime: MTIME }), data: get('boot.img') },
    { header: tarHeader({ name: 'boot.sig', size: get('boot.sig').length, mtime: MTIME }), data: get('boot.sig') },
    { header: tarHeader({ name: 'version.txt', size: ver.length, mode: 0o744, mtime: MTIME }), data: ver },
  ]);
  progress('Building the firmware file', 0.75);
  const fw = await sealContainer(fwTar, code); progress('Firmware file ready', 0.92);
  const zip = zipSync({ 'namplayer.fw': [fw, { level: 0 }], 'boot.img': [files['boot.img'], { level: 0 }], 'boot.sig': [files['boot.sig'], { level: 0 }], 'INSTALL.txt': strToU8(INSTALL_TXT) });
  progress('Done', 1);
  return { zip, fw, fwver, libHash, fwSha256: await sha256(fw) };
}
// the official download is a zip with the three files (possibly in a folder), or the three files themselves
export function readInputs(entries) {   // entries: [{name, bytes}] or a zip's bytes
  const out = {};
  for (const e of entries) { const base = e.name.split(/[\\/]/).pop().toLowerCase(); if (['namplayer.fw', 'boot.img', 'boot.sig'].includes(base)) out[base] = e.bytes; }
  return out;
}
export function unzipInputs(zipBytes) {
  const files = unzipSync(zipBytes, { filter: f => ['namplayer.fw', 'boot.img', 'boot.sig'].includes(f.name.split(/[\\/]/).pop().toLowerCase()) });
  return readInputs(Object.entries(files).map(([name, bytes]) => ({ name, bytes })));
}
