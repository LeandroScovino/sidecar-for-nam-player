// Web Worker: receives the user's files, builds the Sidecar zip, reports progress. Nothing leaves the browser.
import { patchFirmware, unzipInputs, readInputs } from './pipeline.js';
self.onmessage = async e => {
  const { zip, files, lib, fwver } = e.data;
  try {
    const inputs = zip ? unzipInputs(new Uint8Array(zip)) : readInputs(files.map(f => ({ name: f.name, bytes: new Uint8Array(f.bytes) })));
    if (!inputs['namplayer.fw'] || !inputs['boot.img'] || !inputs['boot.sig']) throw new Error('The zip must contain namplayer.fw, boot.img and boot.sig (the official NAM Player 1.2.0 download).');
    const r = await patchFirmware(inputs, { lib: new Uint8Array(lib), fwver, progress: (m, f) => self.postMessage({ type: 'progress', message: m, fraction: f }) });
    self.postMessage({ type: 'done', zip: r.zip.buffer, fwSha256: r.fwSha256, fwver: r.fwver }, [r.zip.buffer]);
  } catch (err) { self.postMessage({ type: 'error', message: String(err && err.message || err) }); }
};
