# Sidecar firmware builder: source

The source of `../builder.html`. Sidecar by Leandro Scovino, under the Sidecar License (`../LICENSE`); the libraries it uses keep their own licenses (`../THIRD-PARTY-NOTICES.md`).

- `src/`: the pipeline (`updater.js` reads what it needs from the user's own `boot.img`, `container.js`, `lz4legacy.js`, `tar.js`, `fat16.js`, `cpio.js`, `pipeline.js`, `worker_entry.js`).
- `web/template.html`: the page. `libnamclip.so`: the Sidecar library the page embeds.
- Build: `npm install`, then `node build.mjs libnamclip.so <version string>` makes `dist/Sidecar-Firmware-Builder.html` (one file). To use a changed copy of one of the libraries, change it in `node_modules` (or its entry in `package.json`) before the build; see `../THIRD-PARTY-NOTICES.md`.
