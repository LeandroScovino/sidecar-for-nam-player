# Third-party notices

The Sidecar firmware builder page (`builder.html`) contains these libraries, bundled and minified, unchanged. They are not covered by the Sidecar License; each stays under its own license (texts in `third-party/`).

| Library | License | Source |
|---|---|---|
| openpgp.js 6.3.3 | GNU Lesser General Public License 3.0 or later | https://github.com/openpgpjs/openpgpjs |
| fflate 0.8.3 | MIT | https://github.com/101arrowz/fflate |
| lz4js 0.2.0 | ISC | https://github.com/Benzinga/lz4js |

The builder is made with esbuild (MIT), a build tool that is not part of the page.

## openpgp.js (LGPL-3.0-or-later)

openpgp.js is free software under the GNU Lesser General Public License. You may use, study, change and replace it. The builder's complete source and build script are in `builder-source/`, so you can rebuild the page with a changed version of openpgp.js: change the `openpgp` entry in `builder-source/package.json` (or edit the files in `node_modules/openpgp` after `npm install`) and run `node build.mjs`. For your own use you may change the builder this way; the rest of the Sidecar License still applies to the builder's own code. The license text is in `third-party/openpgp-LGPL-3.0.txt`; the GNU General Public License 3.0 it refers to is at https://www.gnu.org/licenses/gpl-3.0.txt.
