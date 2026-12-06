# Cipherlab · Post-quantum encryption

An interactive course about ML-KEM. Start with the introduction, follow four short readings, or explore the five experiments in any order.

- Build a two-dimensional lattice from basis vectors.
- Add errors to public equations and inspect the resulting values modulo 32.
- Encrypt a sample bit, predict its decoded value, and check your reasoning.
- Establish a fresh shared secret with ML-KEM-768 and use AES-256-GCM to encrypt and recover your own message.

The small lattice and one-bit arithmetic illustrate the ideas behind the construction. The final exchange runs ML-KEM-768 on the learner’s device, simulating both peers. The app saves course progress in local storage. Message text and keys stay in memory.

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
