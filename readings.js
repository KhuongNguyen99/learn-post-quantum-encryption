const nistIntroduction = {
  label: 'NIST guide to post-quantum cryptography',
  url: 'https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography',
};

const mlKemStandard = {
  label: 'FIPS 203 · ML-KEM',
  url: 'https://csrc.nist.gov/pubs/fips/203/final',
};

export const readings = [
  {
    tab: 'Introduction',
    title: 'How do two strangers share a secret?',
    lede: 'Imagine sending a private note over a network where anyone can copy every packet. How do you and the recipient get the same encryption key?',
    paragraphs: [
      'A key encapsulation mechanism (KEM) solves that first step. The recipient publishes a public key. The sender uses it to generate a secret and a small packet called a capsule. The recipient opens the capsule with a private key and obtains the same secret.',
      'ML-KEM is a post-quantum KEM. It runs on ordinary computers and uses a problem involving noisy equations that researchers believe is hard even for quantum computers. With their shared secret, the two people can use a cipher such as AES to protect the note.',
    ],
    takeaway: 'The capsule travels across the network. Each side obtains the shared secret locally.',
    question: 'Which item does the recipient need to keep private?',
    options: ['The public key', 'The capsule', 'The key that opens the capsule'],
    correct: 2,
    feedback: [
      'The sender needs a copy of the recipient’s public key to make a capsule.',
      'The sender can transmit the capsule over a public channel.',
      'Exactly. The recipient uses the private key to recover the same shared secret.',
    ],
    sources: [mlKemStandard, nistIntroduction],
  },
  {
    tab: 'Why it matters',
    title: 'How long must a secret last?',
    lede: 'A supplier sends a factory a confidential machine design. The transfer lasts a second. The design may be valuable for twenty years.',
    paragraphs: [
      'Someone could save the encrypted transfer and its public key exchange today. If a future quantum computer can solve that exchange, the recording could reveal the key needed to read the design. This is called “harvest now, decrypt later.”',
      'Replacing the factory’s software next year will protect future transfers. It cannot recall copies that someone has already saved. The lifetime of the design matters when choosing how to protect it today.',
    ],
    takeaway: 'A future ability to recover keys can put information sent today at risk.',
    question: 'Which secret has the longest window of exposure in a recorded transfer?',
    options: ['A code that expires in five minutes', 'A design kept confidential for decades', 'A notice that becomes public tomorrow'],
    correct: 1,
    feedback: [
      'After five minutes, that code loses its value. Consider which secret would still matter years later.',
      'Yes. A saved copy of the design would still be valuable if its key became recoverable years later.',
      'Once the notice is public, recovering the same text reveals little. Consider a longer-lived secret.',
    ],
    sources: [nistIntroduction],
  },
  {
    tab: 'Current risks',
    title: 'Where can today’s protection fail?',
    lede: 'A secure connection can use two kinds of math. A public-key exchange establishes a secret. A symmetric cipher uses it to encrypt the data.',
    paragraphs: [
      'RSA relies on the difficulty of factoring a large number. Elliptic-curve Diffie–Hellman relies on the difficulty of working backward from a public point to a secret number. A sufficiently powerful quantum computer running Shor’s algorithm could solve both problems efficiently.',
      'AES uses a different construction. Shor’s shortcut does not apply to AES. An attacker who recovered the session key from a vulnerable exchange could still use that key to read the AES-encrypted data.',
    ],
    takeaway: 'The strength of a session also depends on how the two sides obtained its key.',
    question: 'A session uses elliptic-curve Diffie–Hellman and AES-256. Which part is exposed to Shor’s algorithm?',
    options: ['The elliptic-curve key exchange', 'The AES block cipher', 'Both in the same way'],
    correct: 0,
    feedback: [
      'Correct. Shor’s algorithm addresses the discrete logarithm problem behind the exchange.',
      'AES has no discrete logarithm for Shor’s algorithm to solve. Look at the step that establishes the key.',
      'The two steps use different mathematical structures. Only the exchange uses an elliptic-curve discrete logarithm.',
    ],
    sources: [
      { label: 'NIST post-quantum FAQ', url: 'https://csrc.nist.gov/projects/post-quantum-cryptography/faqs' },
      { label: 'Shor’s original paper', url: 'https://doi.org/10.1109/SFCS.1994.365700' },
    ],
  },
  {
    tab: 'Brief history',
    title: 'From noisy equations to ML-KEM',
    lede: 'How did deliberately adding tiny errors become a way to protect a key?',
    paragraphs: [
      'In 2005, Oded Regev described a way to build public-key encryption from Learning With Errors. Each public equation contains a small random error. Recovering the hidden values from many such equations becomes difficult at a large enough scale.',
      'In 2016, NIST invited proposals for quantum-resistant cryptography. It selected CRYSTALS-Kyber in 2022 after public review. In August 2024, NIST published FIPS 203, which defines ML-KEM, a standardized variant of Kyber that uses a structured form of Learning With Errors.',
    ],
    takeaway: 'Kyber was the submitted design. FIPS 203 defines the ML-KEM algorithm that grew from it.',
    question: 'What mathematical idea connects Regev’s work to ML-KEM?',
    options: ['Factoring very large numbers', 'Sending keys on a quantum network', 'Hiding relationships with small errors'],
    correct: 2,
    feedback: [
      'Factoring is the problem associated with RSA. Regev’s construction starts with noisy equations.',
      'These algorithms work on ordinary computers. The shared idea is in the equations themselves.',
      'Yes. ML-KEM uses Module Learning With Errors, a structured relative of Regev’s problem.',
    ],
    sources: [
      { label: 'Regev’s 2005 paper', url: 'https://doi.org/10.1145/1060590.1060603' },
      { label: 'NIST’s 2022 selection', url: 'https://www.nist.gov/news-events/news/2022/07/nist-announces-first-four-quantum-resistant-cryptographic-algorithms' },
      mlKemStandard,
    ],
  },
];
