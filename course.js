import { classicalChapter } from './classical-course.js';

const fips = 'https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf';

export const chapters = [classicalChapter, {
  title: 'ML-KEM',
  sessions: [
    {
      id: 'ml-kem', name: 'Meet ML-KEM', title: 'What does ML-KEM do?', minutes: 3,
      lede: 'Learn why two computers need a new way to agree on an encryption key.',
      notes: [
        'ML-KEM is a key encapsulation mechanism. It lets two computers establish the same secret key over a public connection. A separate algorithm, such as AES-GCM, uses that key to protect the message.',
        'Joppe Bos and colleagues introduced Kyber in 2017. NIST selected Kyber in 2022 and published ML-KEM, a standard based on it, in 2024.',
        'Cloudflare uses ML-KEM-768 together with the elliptic-curve method X25519 on supported TLS 1.3 connections to its customers’ servers. This is a hybrid. The connection still uses symmetric encryption for its data.',
      ],
      sources: [
        ['https://opencryptology.org/2017/634', 'The original Kyber paper'],
        ['https://www.nist.gov/news-events/news/2022/07/nist-announces-first-four-quantum-resistant-cryptographic-algorithms', 'NIST’s 2022 selection'],
        ['https://csrc.nist.gov/pubs/fips/203/final', 'NIST’s ML-KEM standard'],
        ['https://www.rfc-editor.org/rfc/rfc10024.html#section-4', 'Hybrid key agreement in TLS 1.3'],
        ['https://blog.cloudflare.com/automatic-key-exchange-for-origins/', 'Cloudflare’s hybrid TLS deployment'],
      ],
      bridge: 'Next, follow the public key and capsule across the connection.',
      check: { question: 'What job does ML-KEM do in that connection?', correct: 1, choices: [
        ['It encrypts every message directly', 'The connection uses a symmetric algorithm on the message. ML-KEM goes first.'],
        ['It establishes a shared key', 'Right. The peers use that shared key as input to message protection.'],
        ['It verifies the server’s identity', 'The protocol handles identity separately. Think about what both peers need before they can protect data.'],
      ] },
    },
    {
      id: 'ml-kem-exchange', name: 'Follow the exchange', title: 'How do both sides get the same key?', minutes: 3,
      lede: 'Trace what Alice and Bob send and what each keeps secret.',
      reading: 0,
      sources: [[`${fips}#page=21`, 'The key exchange diagram in FIPS 203']],
      bridge: 'Bob can recover the key using a private value. The next session models how a public value hides that secret.',
      check: { question: 'You recorded the key exchange before Alice sent her message. Which two things are in the recording?', correct: 1, choices: [
        ['Bob’s private key and Alice’s capsule', 'Bob keeps his private key to open the capsule. Think about what he sends Alice first.'],
        ['Bob’s public key and Alice’s capsule', 'Right. Bob sends the public key, then Alice sends the capsule. Each computer ends up with a copy of the same secret.'],
        ['Bob’s public key and Alice’s secret', 'Alice creates two things with the public key. Which one does she send Bob?'],
      ] },
    },
    {
      id: 'lattices', name: 'Lattices and noise', title: 'How does noise shift a public point?', minutes: 3,
      lede: 'Take whole steps along two arrows to reach a lattice point. Then add a little error.',
      lab: 2,
      sources: [[`${fips}#page=37`, 'Noisy public values in FIPS 203 §5.1']],
      bridge: 'Next, see how Bob can still read a bit when a little error carries through.',
      check: { question: 'The public point is (11, 12). Keep the step count fixed and add 1 to the first-coordinate error. Where does the point land?', correct: 2, choices: [
        ['At (11, 13)', 'The first coordinate is x. The slider changes x while y stays at 12.'],
        ['At (12, 13)', 'The first-coordinate error changes only one number in the pair.'],
        ['At (12, 12)', 'Right. Add 1 to 11 and keep y at 12. The step count still locates the same exact point.'],
      ] },
    },
    {
      id: 'decode-bit', name: 'Hide and recover a bit', title: 'How does Bob read through the noise?', minutes: 4,
      lede: 'Switch Alice’s bit and use the closest mark on the dial to read it.',
      lab: 3,
      sources: [[`${fips}#page=40`, 'Decoding in FIPS 203 §5.3']],
      bridge: 'You’ve tried the small model. Next, send a message using the standardized algorithm.',
      check: { question: 'After Bob subtracts his exact sum, the needle lands at 31. Which bit does he read?', correct: 1, choices: [
        ['Bit 1, closer to 16', 'Read the numbers as positions on a circle. What mark is one step past 31?'],
        ['Bit 0, closer to 0', 'Right. On this dial the position after 31 is 0, so 31 is one step away from the 0 mark.'],
        ['Neither, because the result shifted', 'A little noise can move the needle off a mark. Bob reads the bit at the closer mark.'],
      ] },
    },
    {
      id: 'private-message', name: 'Send a private message', title: 'What protects the message itself?', minutes: 3,
      lede: 'Send a test message. Watch the key exchange, then see how Bob opens the encrypted text.',
      lab: 4,
      sources: [
        [`${fips}#page=44`, 'The ML-KEM algorithms in FIPS 203 §7'],
        ['https://csrc.nist.gov/pubs/sp/800/38/d/final', 'How GCM protects messages in NIST SP 800-38D'],
      ],
      bridge: 'To end the course, distinguish what the demo shows from what we know about ML-KEM’s security.',
      check: { question: 'Bob has recovered the shared key. Which pair belongs to the AES-GCM step?', correct: 0, choices: [
        ['The encrypted message and shared key', 'Right. AES-GCM uses the shared key to open the message and detect changes. Bob used the capsule in the earlier ML-KEM step.'],
        ['The capsule and Bob’s private key', 'That pair belongs to ML-KEM. What does Bob use once he has the shared key?'],
        ['The encrypted message and public key', 'AES-GCM uses a symmetric key. Alice and Bob need a copy of the same secret to use it.'],
      ] },
    },
    {
      id: 'ml-kem-security', name: 'Why ML-KEM is hard to break', title: 'What makes ML-KEM hard to reverse?', minutes: 3,
      lede: 'Explain what public research tells us about the cost of attacking ML-KEM at its standard settings.',
      notes: [
        'With enough independent exact equations, you can solve for the unknowns directly. In ML-KEM, the public equations contain small, hidden errors. Recovering the secret from those structured, noisy equations is believed to be hard. The underlying problem is called Module Learning With Errors.',
        'Shor’s algorithm applies to the math behind RSA and elliptic curves. Researchers also study classical and quantum attacks on lattice schemes. At ML-KEM’s approved settings, neither kind of computer has a publicly known way to break the underlying math in practice.',
        'In December 2026, the UK’s National Cyber Security Centre assessed new theoretical research and said it did not pose a practical threat to standardized ML-KEM. A real system still needs a sound implementation and a way to verify who is on the other end.',
      ],
      sources: [
        [`${fips}#page=22`, 'The noisy-equation explanation in FIPS 203'],
        ['https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research', 'NCSC’s assessment of recent lattice research'],
      ],
      bridge: 'For a review tomorrow, explain which job is done by the key exchange and which is done by AES-GCM.',
      check: { question: 'A paper describes a theoretical quantum attack on a lattice problem requiring enormous resources. What can you conclude about standardized ML-KEM?', correct: 2, choices: [
        ['The attack breaks every deployed key', 'A mathematical result does not tell you whether the procedure can run at real parameters. Look at the resources required.'],
        ['The attack proves future attacks impossible', 'An expensive attack tells us about that approach. It does not rule out future discoveries.'],
        ['The attack may still be impractical', 'Right. The attack has to work at the standard’s settings with resources someone can actually obtain.'],
      ] },
    },
  ],
}];
