// Builds dist/Sidecar-Firmware-Builder.html: one file (page + worker + the Sidecar library), no network needed.
// Usage: node build.mjs [path to libnamclip.so] [firmware version string]
import fs from 'fs'; import crypto from 'crypto'; import path from 'path'; import { build } from 'esbuild';
const lib = fs.readFileSync(process.argv[2] || '../dist/S2.25.1/libnamclip.so'), fwver = process.argv[3] || fs.readFileSync('VERSION', 'utf8').trim();
const r = await build({ entryPoints: ['src/worker_entry.js'], bundle: true, write: false, format: 'iife', platform: 'browser', minify: true, target: 'es2020', legalComments: 'none', define: { global: 'self' } });
const worker = r.outputFiles[0].text.replace(/<\/script/gi, '<\/script');
let t = fs.readFileSync('web/template.html', 'utf8');
const rep = (k, v) => { if (!t.includes(k)) throw new Error('template lacks ' + k); t = t.split(k).join(v); };
rep('{{WORKER_JS}}', worker); rep('{{LIB_B64}}', lib.toString('base64')); rep('{{LIB_SHA}}', crypto.createHash('sha256').update(lib).digest('hex')); rep('{{FWVER}}', fwver); rep('{{SIDECAR}}', fwver.replace(/^.*_S/, ''));
fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/Sidecar-Firmware-Builder.html', t);
console.log('dist/Sidecar-Firmware-Builder.html', (t.length / 1e6).toFixed(2) + ' MB (worker ' + (worker.length / 1e3 | 0) + ' kB, library ' + (lib.length / 1e3 | 0) + ' kB)');
