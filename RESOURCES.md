# Cipherlab’s reading guide

## Primary sources

- [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final). Start with [Figure 1](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf#page=21) for the key exchange. NIST’s Alice and Bob have swapped roles from the course. [§5.1](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf#page=37) describes the noisy public equations behind the lattice model, and [§5.3](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf#page=40) explains subtracting the secret contribution and decoding. [§7](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf#page=44) defines ML-KEM’s key generation, encapsulation, and decapsulation.
- [NIST’s introduction to post-quantum cryptography](https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography). Read the section on harvest now, decrypt later for the risk to long-lived data.
- [NIST SP 800-38D](https://csrc.nist.gov/pubs/sp/800/38/d/final). The abstract explains how GCM protects a message and lets the receiver check for changes.
