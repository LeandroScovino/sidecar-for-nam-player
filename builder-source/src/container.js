// The firmware file's outer container: open it and seal it again with the same code (the code comes from updater.js).
import * as openpgp from 'openpgp';
export async function openContainer(bytes, code) {
  const message = await openpgp.readMessage({ binaryMessage: bytes });
  const { data } = await openpgp.decrypt({ message, passwords: [code], format: 'binary' });
  return data;
}
export async function sealContainer(bytes, code) {
  const message = await openpgp.createMessage({ binary: bytes });
  return openpgp.encrypt({ message, passwords: [code], format: 'binary',
    config: { preferredSymmetricAlgorithm: openpgp.enums.symmetric.aes256, preferredCompressionAlgorithm: openpgp.enums.compression.uncompressed, aeadProtect: false } });
}
