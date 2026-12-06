import { ml_kem768 } from './vendor/post-quantum/ml-kem.js';

export function generateKeyPair() {
  return ml_kem768.keygen();
}

export function encapsulate(publicKey) {
  const { sharedSecret, cipherText } = ml_kem768.encapsulate(publicKey);
  return { senderSecret: sharedSecret, kemCiphertext: cipherText };
}

export function decapsulate(ciphertext, privateKey) {
  return ml_kem768.decapsulate(ciphertext, privateKey);
}
