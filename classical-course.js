const tls13 = 'https://www.rfc-editor.org/rfc/rfc9846.html';

export const classicalChapter = {
  title: 'RSA and elliptic curves',
  sessions: [
    {
      id: 'rsa',
      name: 'RSA today',
      title: 'What does RSA do?',
      lede: 'See what a public key lets anyone do and what takes the private key.',
      minutes: 2,
      notes: [
        'Bob can share his RSA public key so Alice can encrypt a small secret for him. He opens it with his private key. RSA also supports signatures. Bob signs with his private key, and Alice checks the signature with his public key.',
        'Ronald Rivest, Adi Shamir and Leonard Adleman described RSA in a 1977 MIT memo. Their journal paper followed in 1978.',
        'RSA remains common in HTTPS. In 2025, Cloudflare found RSA public keys in over 65% of the website certificates it studied. In TLS 1.3, the browser can check an RSA signature to verify the site’s identity. The browser and site agree on a separate key to protect traffic.',
      ],
      sources: [
        ['https://dspace.mit.edu/entities/publication/a2e09fea-6f05-48a5-9ce9-5073dfcde567', 'The 1977 MIT memo'],
        ['https://people.csail.mit.edu/rivest/pubs/RSA78.pdf', 'The 1978 RSA paper'],
        ['https://blog.cloudflare.com/new-regional-internet-traffic-and-certificate-transparency-insights-on-radar/', 'Cloudflare’s 2025 certificate data'],
        [tls13, 'RSA signatures and key agreement in TLS 1.3'],
      ],
      bridge: 'Try encrypting a number and recovering it with a tiny RSA key pair.',
      check: {
        question: 'What does an RSA signature do in a TLS 1.3 handshake?',
        correct: 1,
        choices: [
          ['Encrypts traffic for the browser', 'The browser and server encrypt traffic with a shared session key. Think about what the signature tells the browser.'],
          ['Helps the browser verify identity', 'Right. The signature helps the browser verify that the server holds the private key for its certificate.'],
          ['Creates a shared session key', 'Key agreement creates the shared key. The signature helps verify who the browser is talking to.'],
        ],
      },
    },
    {
      id: 'rsa-lab',
      name: 'Try RSA with small numbers',
      title: 'Send a number with RSA',
      lede: 'Use the public key to encrypt 4, then use the private key to get it back.',
      minutes: 3,
      activity: 'rsa',
      notes: [
        'In this example, Bob starts with the primes 3 and 11. Their product, 33, is the modulus used on both sides.',
      ],
      sources: [
        ['https://people.csail.mit.edu/rivest/pubs/RSA78.pdf', 'Modular powers in the original RSA paper'],
        ['https://www.rfc-editor.org/rfc/rfc8017.html#section-7.1', 'The RSA-OAEP encryption specification'],
      ],
      bridge: 'RSA relies on large products that are hard to factor. Elliptic curves give us a different problem to work with.',
      check: {
        question: 'Which value from the lab does Bob keep private?',
        correct: 0,
        choices: [
          ['The power 7', 'Right. Bob uses 7 to recover the original number. Alice can encrypt with the public values.'],
          ['The power 3', 'Alice uses 3 to encrypt, so that value can be public. Which power does Bob use?'],
          ['The number 33', 'Both sides divide by 33 to take the remainder. Look for the value that only Bob needs.'],
        ],
      },
    },
    {
      id: 'ecc',
      name: 'Elliptic curves today',
      title: 'How does a curve make a public key?',
      lede: 'Use a secret number to make a public point.',
      minutes: 2,
      notes: [
        'Alice makes a public share by adding a secret number of copies of a public starting point. Going the other way is the hard part. On a well-chosen curve, knowing the start and the result does not tell you how many copies Alice used.',
        'Victor Miller and Neal Koblitz independently proposed using elliptic curves in cryptography in 1985. Their papers appeared in 1986 and 1987.',
        'HTTPS can use elliptic curves for key agreement through X25519 or P-256, and for signatures through ECDSA. In a 2026 Cloudflare rollout, about 64% of the domains in its initial TLS 1.3 group preferred X25519 on its own when Cloudflare connected to their servers.',
      ],
      sources: [
        ['https://link.springer.com/chapter/10.1007/3-540-39799-X_31', 'Victor Miller’s original paper'],
        ['https://doi.org/10.1090/S0025-5718-1987-0866109-5', 'Neal Koblitz’s original paper'],
        [`${tls13}#section-9.1`, 'Elliptic curves in TLS 1.3'],
        ['https://blog.cloudflare.com/automatic-key-exchange-for-origins/', 'Cloudflare’s 2026 key agreement rollout'],
      ],
      bridge: 'Combine each person’s public point with the other person’s secret to see how both arrive at the same result.',
      check: {
        question: 'How does Alice make a public share for elliptic-curve key agreement?',
        correct: 2,
        choices: [
          ['Count steps between two public points', 'Working out a secret count from two public points is the reverse problem. Alice starts with a count she already knows.'],
          ['Factor a number into secret primes', 'That is the problem RSA relies on. Here, Alice starts with a point and a secret number.'],
          ['Multiply a point by a secret', 'Right. Alice multiplies the public starting point by her private number and shares the resulting point.'],
        ],
      },
    },
    {
      id: 'ecc-lab',
      name: 'Try elliptic-curve key agreement',
      title: 'Meet at the same point',
      lede: 'Follow Alice and Bob’s two paths to a shared point on a tiny curve.',
      minutes: 3,
      activity: 'ecc',
      notes: [
        'This is elliptic-curve Diffie–Hellman, or ECDH. In a real exchange the peers derive a key from the shared result.',
      ],
      sources: [
        ['https://www.rfc-editor.org/rfc/rfc7748.html#section-6.1', 'How X25519 key agreement works'],
        ['https://csrc.nist.gov/projects/elliptic-curve-cryptography', 'NIST’s guide to elliptic-curve cryptography'],
      ],
      bridge: 'Both RSA and elliptic curves rely on a hard reverse step. See what changes with a powerful quantum computer.',
      check: {
        question: 'After Alice and Bob exchange public points, what does Alice combine to reach their shared point?',
        correct: 1,
        choices: [
          ['Her secret and starting point', 'That gives Alice’s own public point. She has already shared it with Bob.'],
          ['Her secret and Bob’s point', 'Right. Bob’s public point already includes his private number. Applying Alice’s private number gives the same point as Bob’s calculation.'],
          ['Her point and Bob’s point', 'Both points are public. Alice still needs her private number to get a result that a listener cannot easily compute.'],
        ],
      },
    },
    {
      id: 'quantum-risk',
      name: 'The quantum risk',
      title: 'When could these keys fail?',
      lede: 'Decide when a recording of encrypted traffic can still do harm years later.',
      minutes: 3,
      reading: 1,
      notes: [
        'Peter Shor showed in 1994 that a capable quantum computer could factor integers and solve discrete logarithms efficiently. Factoring threatens RSA, and a version of the discrete-logarithm algorithm threatens elliptic curves.',
        'A future quantum computer could recover the secret from a recorded elliptic-curve exchange and use it to work out that connection’s traffic keys. In TLS 1.3, RSA signatures help authenticate the server. The signing key is separate from the keys that protect the recorded traffic.',
        'Correctly implemented RSA and elliptic-curve methods with suitable parameters still resist known practical attacks on conventional computers. In October 2026, NIST described the migration as underway before a quantum computer capable of breaking these keys had appeared.',
      ],
      sources: [
        ['https://arxiv.org/abs/quant-ph/9508027', 'Peter Shor’s paper on factoring and discrete logarithms'],
        ['https://arxiv.org/abs/quant-ph/0301141', 'The quantum algorithm for elliptic curves'],
        [tls13, 'Authentication and key agreement in TLS 1.3'],
        ['https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography', 'NIST’s introduction to post-quantum cryptography'],
        ['https://www.nist.gov/news-events/news/2026/10/nist-report-provides-guidelines-transition-post-quantum-cryptography', 'NIST’s October 2026 migration guidance'],
      ],
      bridge: 'Chapter 2 introduces ML-KEM, a way to establish a shared key using math built around noisy equations.',
      check: {
        question: 'Someone records an encrypted file and later recovers the session key for that transfer. What can they read?',
        correct: 2,
        choices: [
          ['Any recorded file from other sessions', 'One recovered session key applies to data protected with that key. Which file used it?'],
          ['Only files sent after key recovery', 'They already have the ciphertext from the original transfer. The time they got the key doesn’t change what it opens.'],
          ['The recorded file from that session', 'Right. The recorded file and its recovered session key are enough to open the file years after the transfer.'],
        ],
      },
    },
  ],
};
