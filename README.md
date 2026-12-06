# Cipherlab · Post-quantum encryption

[Open the course on GitHub Pages](https://khuongnguyen99.github.io/learn-post-quantum-encryption/)

Work through two chapters. Each session takes about two to four minutes. Try the activity, then answer the **Quick check** from memory before revealing the choices. If you miss it, read the hint and try again. Come back the next day and redo the check before reopening the activity.

### Chapter 1 · RSA and elliptic curves

1. [RSA today](https://khuongnguyen99.github.io/learn-post-quantum-encryption/#session-rsa) covers its invention, encryption, and signatures.
2. **Try RSA with small numbers.** Encrypt a number and recover it.
3. **Elliptic curves today.** Learn where curve-based keys and signatures are used.
4. **Try elliptic-curve key agreement.** Make two public points and see where both paths meet.
5. **The quantum risk.** Decide when a recording of encrypted traffic still matters.

### Chapter 2 · ML-KEM

1. [Meet ML-KEM](https://khuongnguyen99.github.io/learn-post-quantum-encryption/#session-ml-kem) covers Kyber, NIST’s standard, and hybrid TLS.
2. **Follow the exchange.** Track the public key and capsule.
3. **Lattices and noise.** Change an error and watch the public point move.
4. **Hide and recover a bit.** Decode a bit from the closest mark on the dial.
5. **Send a private message.** Use ML-KEM to establish a key and AES-GCM to protect a message.
6. **Why ML-KEM is hard to break.** Compare a theoretical attack with what can run in practice.

The RSA, curve, lattice, and bit exercises use toy arithmetic. The message demo runs ML-KEM-768 and AES-256-GCM with both peers simulated on your device. The course remembers your current session and which checks you’ve passed. Earlier session links and saved positions still work. Message text and keys stay in memory.

If an answer still puzzles you, give your AI tutor the session title and explain how you got there. Ask for a hint or a new example.

## Run locally

Serve the repository root with any static HTTP server. For example, run the following command and open [localhost on port 8000](http://localhost:8000).

```sh
python3 -m http.server 8000
```

No build step, package installation, or external service is required. Browser cryptography works over HTTPS or localhost.

## GitHub Pages

Select **Deploy from a branch**, then **main** and **/ (root)** in the repository’s Pages settings. The app uses relative asset paths and includes a `.nojekyll` file.

## References and licenses

- [Course goals](./MISSION.md)
- [Reading guide and primary sources](./RESOURCES.md)
- [Vendored cryptography modules and licenses](./vendor/NOTICE.md)
- [DM Sans font license](./assets/FONT-LICENSE.txt)
