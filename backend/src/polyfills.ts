// Polyfill for crypto.randomUUID for Node.js 16
const crypto = require('crypto');

if (!globalThis.crypto) {
  globalThis.crypto = crypto.webcrypto || crypto;
}

// Ensure randomUUID is available
if (!globalThis.crypto.randomUUID) {
  globalThis.crypto.randomUUID = () => {
    return crypto.randomUUID();
  };
}
