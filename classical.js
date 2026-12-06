const rsaModulus = 33;
const publicExponent = 3;
const privateExponent = 7;

// Multiples of P = (5, 1) on y² = x³ + 2x + 2 modulo 17, for the lab’s choices.
const toyPoints = {
  2: '(6, 3)', 3: '(10, 6)', 4: '(3, 1)', 6: '(16, 13)',
  8: '(13, 7)', 9: '(7, 6)', 12: '(0, 11)', 16: '(10, 11)',
};

function renderRsa(root) {
  root.innerHTML = `<div class="cl-host"><div class="cl-experiment cl-classical">
    <div class="cl-panel">
      <h2>Send a number to Bob</h2>
      <p>Choose a number and encrypt with Bob’s public key. Predict what Bob will recover, then try his private key.</p>
      <label class="cl-choice">Original number
        <select data-rsa-message>
          <option>2</option><option>3</option><option selected>4</option><option>5</option>
        </select>
      </label>
      <div class="cl-bits cl-classical-actions">
        <button type="button" data-rsa-encrypt>Encrypt with public key</button>
        <button type="button" data-rsa-decrypt disabled>Decrypt with private key</button>
      </div>
      <p class="cl-model-note">Toy RSA uses tiny numbers and no padding. Real RSA encryption uses a much larger modulus and a scheme such as OAEP.</p>
    </div>
    <dl class="cl-plate cl-classical-results" aria-live="polite">
      <div><dt>Public key</dt><dd>Modulus 33, exponent 3</dd></div>
      <div><dt>Ciphertext</dt><dd data-rsa-ciphertext>Raise the original number to 3, then take the remainder modulo 33.</dd></div>
      <div><dt>Bob’s result</dt><dd data-rsa-recovered>Use Bob’s private exponent, 7, on the ciphertext.</dd></div>
    </dl>
  </div></div>`;

  const message = root.querySelector('[data-rsa-message]');
  const encrypt = root.querySelector('[data-rsa-encrypt]');
  const decrypt = root.querySelector('[data-rsa-decrypt]');
  const ciphertext = root.querySelector('[data-rsa-ciphertext]');
  const recovered = root.querySelector('[data-rsa-recovered]');
  const encryptHint = ciphertext.textContent;
  const decryptHint = recovered.textContent;
  let encrypted;

  message.addEventListener('change', () => {
    decrypt.disabled = true;
    ciphertext.textContent = encryptHint;
    recovered.textContent = decryptHint;
  });
  encrypt.addEventListener('click', () => {
    const original = Number(message.value);
    encrypted = original ** publicExponent % rsaModulus;
    ciphertext.textContent = `${original}³ mod 33 = ${encrypted}`;
    recovered.textContent = decryptHint;
    decrypt.disabled = false;
  });
  decrypt.addEventListener('click', () => {
    recovered.textContent = `${encrypted}⁷ mod 33 = ${encrypted ** privateExponent % rsaModulus}`;
  });
}

function renderEcc(root) {
  root.innerHTML = `<div class="cl-host"><div class="cl-experiment cl-classical">
    <div class="cl-panel">
      <h2>Meet at the same point</h2>
      <p>A private number of 3 gives P + P + P, using the curve’s addition rule. Alice and Bob share their public points, then each applies their own private number to the point they receive. Change a number and predict whether their results will match.</p>
      <div class="cl-classical-actions">
        <label class="cl-choice">Alice’s private number
          <select data-ecc-alice>
            <option selected>2</option><option>3</option><option>4</option>
          </select>
        </label>
        <label class="cl-choice">Bob’s private number
          <select data-ecc-bob>
            <option>2</option><option selected>3</option><option>4</option>
          </select>
        </label>
      </div>
      <div class="cl-bits"><button type="button" data-ecc-exchange>Exchange public points</button></div>
      <p class="cl-model-note">This tiny curve makes the math visible. For real curves, finding the private number from the base point and public point is believed to be hard for ordinary computers.</p>
    </div>
    <dl class="cl-plate cl-classical-results" aria-live="polite">
      <div><dt>Shared starting point</dt><dd>P = (5, 1)</dd></div>
      <div><dt>Alice’s public point</dt><dd data-ecc-alice-public></dd></div>
      <div><dt>Bob’s public point</dt><dd data-ecc-bob-public></dd></div>
      <div><dt>Point Alice gets</dt><dd data-ecc-alice-shared></dd></div>
      <div><dt>Point Bob gets</dt><dd data-ecc-bob-shared></dd></div>
    </dl>
  </div></div>`;

  const alice = root.querySelector('[data-ecc-alice]');
  const bob = root.querySelector('[data-ecc-bob]');
  const exchange = root.querySelector('[data-ecc-exchange]');
  const alicePublic = root.querySelector('[data-ecc-alice-public]');
  const bobPublic = root.querySelector('[data-ecc-bob-public]');
  const aliceShared = root.querySelector('[data-ecc-alice-shared]');
  const bobShared = root.querySelector('[data-ecc-bob-shared]');

  function reset() {
    alicePublic.textContent = toyPoints[alice.value];
    bobPublic.textContent = toyPoints[bob.value];
    aliceShared.textContent = 'Waiting for Bob’s point';
    bobShared.textContent = 'Waiting for Alice’s point';
  }

  alice.addEventListener('change', reset);
  bob.addEventListener('change', reset);
  exchange.addEventListener('click', () => {
    const shared = toyPoints[Number(alice.value) * Number(bob.value)];
    aliceShared.textContent = `${alice.value} × ${toyPoints[bob.value]} = ${shared}`;
    bobShared.textContent = `${bob.value} × ${toyPoints[alice.value]} = ${shared}`;
  });
  reset();
}

export function renderClassical(root, kind) {
  if (kind === 'rsa') renderRsa(root);
  if (kind === 'ecc') renderEcc(root);
}
