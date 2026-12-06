# Cipherlab · Post-quantum encryption

[Open the course on GitHub Pages](https://khuongnguyen99.github.io/learn-post-quantum-encryption/)

Follow five chapters in order. **Next chapter** advances the lesson, **Back** revisits the previous chapter, and **Contents** opens any chapter directly.

1. **Sharing a secret** introduces public keys, capsules and shared secrets.
2. **The quantum risk** covers vulnerable key exchanges, long-lived data and the history of ML-KEM.
3. **Lattices and noise** lets you adjust a small example and see how the public values change.
4. **Hide and recover a bit** follows the same values through encryption and decoding.
5. **Send a private message** runs a fresh ML-KEM-768 exchange and AES-256-GCM encryption in one action.

The small lattice and one-bit arithmetic illustrate the construction. The final exchange uses the actual algorithm and simulates both peers on the learner’s device. The course remembers the current chapter locally and supports direct chapter links. Message text and keys stay in memory.

## Run locally

Serve the repository root with any static HTTP server. For example, run the following command and open [localhost on port 8000](http://localhost:8000).

```sh
python3 -m http.server 8000
```

No build step, package installation, or external service is required. Browser cryptography works over HTTPS or localhost.

## GitHub Pages

Select **Deploy from a branch**, then **main** and **/ (root)** in the repository’s Pages settings. The app uses relative asset paths and includes a `.nojekyll` file.

## References and licenses

- [NIST FIPS 203, the ML-KEM standard](https://csrc.nist.gov/pubs/fips/203/final)
- [Vendored cryptography modules and licenses](./vendor/NOTICE.md)
- [DM Sans font license](./assets/FONT-LICENSE.txt)
