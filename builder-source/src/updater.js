// What is needed to open the firmware container is read from the user's own boot.img (FAT16 -> image-updater.cpio.gz -> the updater's script).
// Nothing of it is stored in this tool.
import { gunzipSync } from 'fflate';
import { fat16Open } from './fat16.js';
import { cpioList } from './cpio.js';
export function codeFromBootImg(boot) {
  const gz = fat16Open(boot).find('image-updater.cpio.gz'); if (!gz) throw new Error('This boot.img does not have the expected update files.');
  const f = cpioList(gunzipSync(gz)).find(x => x.name.replace(/^\.\//, '') === 'usr/sbin/decrypt.sh'); if (!f) throw new Error('This boot.img does not have the expected update files.');
  const m = /--passphrase\s+(?:"([^"]+)"|'([^']+)'|(\S+))/.exec(new TextDecoder().decode(f.data)); if (!m) throw new Error('This boot.img does not have the expected update files.');
  return m[1] ?? m[2] ?? m[3];
}
