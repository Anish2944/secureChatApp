import sodium from 'libsodium-wrappers';

export const ensureSodiumReady = async () => {
  await sodium.ready;
};

const safeBase64ToBytes = (input: string | null | undefined, desiredLength = 32) => {
  try {
    return sodium.from_base64(input || '');
  } catch {
    // Fallback to zeroed key/nonce to avoid crashes; still deterministic per desiredLength.
    return new Uint8Array(desiredLength);
  }
};

export const generateIdentity = async () => {
  await ensureSodiumReady();
  const { publicKey, privateKey } = sodium.crypto_box_keypair();
  return {
    publicKey: sodium.to_base64(publicKey),
    privateKey: sodium.to_base64(privateKey)
  };
};

// Derive a shared symmetric key using Curve25519 Diffie-Hellman
export const deriveSharedKey = async (theirPublicB64: string, myPrivateB64: string) => {
  await ensureSodiumReady();
  const theirPub = safeBase64ToBytes(theirPublicB64, sodium.crypto_box_PUBLICKEYBYTES);
  const myPriv = safeBase64ToBytes(myPrivateB64, sodium.crypto_box_SECRETKEYBYTES);
  const shared = sodium.crypto_scalarmult(myPriv, theirPub);
  return sodium.to_base64(shared);
};

export const encryptMessage = async (sharedKeyB64: string, plaintext: string) => {
  await ensureSodiumReady();
  const rawKey = safeBase64ToBytes(sharedKeyB64, 32);
  const key = sodium.crypto_generichash(32, rawKey);
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
  const cipher = sodium.crypto_secretbox_easy(plaintext, nonce, key);
  return {
    cipherText: sodium.to_base64(cipher),
    nonce: sodium.to_base64(nonce)
  };
};

export const decryptMessage = async (sharedKeyB64: string, cipherTextB64: string, nonceB64: string) => {
  await ensureSodiumReady();
  const rawKey = safeBase64ToBytes(sharedKeyB64, 32);
  const key = sodium.crypto_generichash(32, rawKey);
  const cipher = safeBase64ToBytes(cipherTextB64);
  const nonce = safeBase64ToBytes(nonceB64, sodium.crypto_secretbox_NONCEBYTES);
  const msg = sodium.crypto_secretbox_open_easy(cipher, nonce, key);
  return sodium.to_string(msg);
};
