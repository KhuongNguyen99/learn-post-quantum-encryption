import { ml_kem768 } from './vendor/post-quantum/ml-kem.js';

// Simulate two peers on one device. Only the capsule crosses between them.
export function exchange() {
  const { publicKey, secretKey } = ml_kem768.keygen();
  try {
    const { sharedSecret: senderSecret, cipherText: kemCiphertext } = ml_kem768.encapsulate(publicKey);
    const receiverSecret = ml_kem768.decapsulate(kemCiphertext, secretKey);
    return { senderSecret, receiverSecret, kemCiphertext };
  } finally {
    secretKey.fill(0);
  }
}
