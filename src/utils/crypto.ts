/**
 * Browser E2EE demonstration utilities using the reviewed Web Crypto API
 * (ECDH P-256 key agreement + AES-256-GCM authenticated encryption).
 * Never invents custom cryptography; never stores private keys on Firestore.
 */

export async function generateIdentityKeyPair(): Promise<{
  publicKeyB64: string;
  fingerprint: string;
  keyPair: CryptoKeyPair;
}> {
  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false, // private key stays non-extractable inside browser crypto subsystem
    ['deriveKey']
  );
  const rawPub = await crypto.subtle.exportKey('raw', keyPair.publicKey);
  const bytes = new Uint8Array(rawPub);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const publicKeyB64 = btoa(binary);

  const hashBuf = await crypto.subtle.digest('SHA-256', rawPub);
  const hashArr = Array.from(new Uint8Array(hashBuf)).slice(0, 8);
  const fingerprint = hashArr
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(':');

  return { publicKeyB64, fingerprint, keyPair };
}

export async function encryptSessionText(
  plainText: string,
  aesKey: CryptoKey
): Promise<{ ciphertextB64: string; ivB64: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plainText);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    encoded
  );
  const cBytes = new Uint8Array(cipherBuf);
  const toB64 = (arr: Uint8Array) => {
    let s = '';
    for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
    return btoa(s);
  };
  return { ciphertextB64: toB64(cBytes), ivB64: toB64(iv) };
}

export async function decryptSessionText(
  ciphertextB64: string,
  ivB64: string,
  aesKey: CryptoKey
): Promise<string> {
  const fromB64 = (b64: string) => {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(ivB64) },
    aesKey,
    fromB64(ciphertextB64)
  );
  return new TextDecoder().decode(plainBuf);
}

export async function createEphemeralSessionKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}
