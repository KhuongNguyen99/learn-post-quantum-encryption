const standard = 'https://csrc.nist.gov/pubs/fips/203/final';
const quantumGuide = 'https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography';

function reference(href, label) {
  return `<a class="rd-reference" href="${href}" target="_blank" rel="noopener">${label} <span aria-hidden="true">↗</span></a>`;
}

function keyExchangeDiagram() {
  return `<figure class="rd-plate" aria-labelledby="rd-exchange-caption">
    <figcaption id="rd-exchange-caption">The key exchange</figcaption>
    <svg class="rd-exchange" viewBox="0 0 520 249" role="img" aria-labelledby="rd-flow-title rd-flow-desc">
      <title id="rd-flow-title">How Alice and Bob obtain the same secret</title>
      <desc id="rd-flow-desc">Alice is on the left and Bob is on the right. Follow the walkthrough to see what moves between their computers.</desc>
      <defs>
        <pattern id="rd-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".8" fill="#76afa2" opacity=".26"/>
        </pattern>
        <radialGradient id="rd-glow">
          <stop stop-color="#387d74" stop-opacity=".35"/>
          <stop offset="1" stop-color="#183034" stop-opacity="0"/>
        </radialGradient>
        <symbol id="rd-device" viewBox="0 0 84 66">
          <path d="M15 8.5 58 2l14 8.5-43 7z" fill="#2b5451" stroke="#84bbad"/>
          <path d="m15 8.5 14 9V54l-14-9z" fill="#22403f" stroke="#689c91"/>
          <path d="m29 17.5 43-7V47l-43 7z" fill="#233f40" stroke="#95cebf"/>
          <path d="m34 22 32-5v22l-32 5z" fill="#142c31" stroke="#597e78"/>
          <path d="m40 27 5 3-5 5m9-1 8-1.3" fill="none" stroke="#a4e9c9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="m12 49 14 9 49-8.2-4-2.5M11 53.5l15 9 50-8.5" fill="none" stroke="#4c736e" stroke-linecap="round"/>
        </symbol>
        <symbol id="rd-secret" viewBox="0 0 82 32">
          <rect x="1" y="1" width="80" height="30" rx="7" fill="#213c37" stroke="#739f83"/>
          <g stroke="#aee2b6" stroke-width="2.7" stroke-linecap="round">
            <path d="M12 12.5v7m5-9v11m5-6v1m5-6v11m5-8v5m5-6v7m5-8v9m5-6v2m5-6v11m5-8v5m5-6v7m5-8v9"/>
          </g>
        </symbol>
      </defs>
      <rect width="520" height="249" fill="url(#rd-grid)"/>
      <ellipse cx="87" cy="112" rx="95" ry="93" fill="url(#rd-glow)"/>
      <ellipse cx="433" cy="112" rx="95" ry="93" fill="url(#rd-glow)"/>
      <g class="rd-svg-text" text-anchor="middle">
        <text x="81" y="34" class="rd-peer">Alice</text>
        <text x="439" y="34" class="rd-peer">Bob</text>
      </g>
      <use href="#rd-device" x="35" y="61" width="92" height="84"/>
      <use href="#rd-device" x="393" y="61" width="92" height="84"/>
      <g class="rd-key-lane">
        <path d="M385 86H135m9-5-9 5 9 5" fill="none" stroke="#83cbbb" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="260" y="73" class="rd-svg-text rd-lane-label" text-anchor="middle" fill="#a6e6d6">Public key</text>
        <g class="rd-key">
          <rect x="369" y="78" width="21" height="16" rx="4" fill="#1f4441" stroke="#b6f2d7" stroke-width="1.4"/>
          <circle cx="375" cy="86" r="2" fill="none" stroke="#b6f2d7" stroke-width="1.3"/>
          <path d="M377 86h7l-1 2" fill="none" stroke="#b6f2d7" stroke-width="1.3"/>
        </g>
      </g>
      <g class="rd-capsule-lane">
        <path d="M135 137h250m-9-5 9 5-9 5" fill="none" stroke="#d5ae76" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="260" y="124" class="rd-svg-text rd-lane-label" text-anchor="middle" fill="#f3c98f">Capsule</text>
        <g class="rd-capsule">
          <rect x="132" y="130" width="19" height="14" rx="3" fill="#e7bc80" stroke="#ffdeb0" stroke-width="1.3"/>
          <path d="m134 133 7.5 5 7.5-5" fill="none" stroke="#554638" stroke-width="1.4"/>
        </g>
      </g>
      <g class="rd-pair">
        <use href="#rd-secret" x="40" y="180" width="82" height="32"/>
        <use href="#rd-secret" x="398" y="180" width="82" height="32"/>
        <path d="M81 148v30m358-30v30M130 196h39m182 0h39" fill="none" stroke="#71908a" stroke-dasharray="2 5" stroke-linecap="round"/>
        <text x="260" y="201" text-anchor="middle" class="rd-svg-text rd-match">Same secret</text>
      </g>
    </svg>
  </figure>`;
}

const exchangeSteps = [
  ['Share Bob’s public key', 'Bob makes a key pair. Only Bob holds the private key.'],
  ['Send Alice’s capsule', 'Alice has Bob’s public key. She uses it to produce a shared secret and a capsule.'],
  ['Open the capsule', 'The capsule reaches Bob. Alice keeps her copy of the secret on her computer.'],
  ['Start over', 'Bob uses his private key to recover the same secret. Both can now use it with AES-GCM to protect a message.'],
];

function openingChapter() {
  return `<div class="rd-reading rd-opening" data-exchange-step="0">
    ${keyExchangeDiagram()}
    <section class="rd-activity" aria-labelledby="rd-exchange-heading">
      <h2 id="rd-exchange-heading">Walk through the exchange</h2>
      <p data-exchange-feedback role="status">${exchangeSteps[0][1]}</p>
      <button type="button" class="rd-action" data-exchange-next>${exchangeSteps[0][0]}</button>
      <p class="rd-bridge">ML-KEM runs on ordinary computers and is designed to resist quantum attacks. A real connection also needs a way for Alice to verify Bob’s public key.</p>
      ${reference(standard, 'NIST’s ML-KEM standard')}
    </section>
  </div>`;
}

const milestones = [
  ['2005', 'A mathematical idea', 'Oded Regev builds encryption from Learning With Errors, a problem about hidden values in noisy equations.'],
  ['2016', 'An open competition', 'NIST invites proposals for cryptography that could withstand quantum attacks.'],
  ['2022', 'Kyber is selected', 'After public review, NIST chooses CRYSTALS-Kyber for key establishment.'],
  ['2024', 'ML-KEM becomes a standard', 'NIST publishes FIPS 203, defining a standardized version of Kyber.']
];

function quantumChapter() {
  const timeline = milestones.map(([year, title, summary]) =>
    `<li><span class="rd-year">${year}</span><div><h3>${title}</h3><p>${summary}</p></div></li>`
  ).join('');
  return `<div class="rd-reading rd-history">
    <section class="rd-risk-copy">
      <h2>A recording can stay useful for years</h2>
      <p>Someone can record an encrypted transfer today and read it years later if they recover its session key. This is called <strong>harvest now, decrypt later</strong>.</p>
      <p>A powerful enough quantum computer running Shor’s algorithm could break classical methods such as RSA and elliptic-curve key exchange. ML-KEM uses a different problem involving noisy equations.</p>
      ${reference(quantumGuide, 'NIST’s guide to post-quantum cryptography')}
    </section>
    <section class="rd-activity rd-scenario" aria-labelledby="rd-risk-question">
      <h2 id="rd-risk-question">Which recording matters in ten years?</h2>
      <p>Both transfers use the same older key exchange. Pick the one that still needs protection in ten years.</p>
      <div class="rd-options" role="group" aria-labelledby="rd-risk-question">
        <button type="button" class="rd-action" data-risk-choice="schedule" aria-pressed="false">A draft schedule going public tomorrow</button>
        <button type="button" class="rd-action" data-risk-choice="design" aria-pressed="false">A machine design kept secret for twenty years</button>
      </div>
      <p data-risk-feedback role="status"></p>
    </section>
    <details class="rd-timeline">
      <summary>How ML-KEM became a standard</summary>
      <ol>${timeline}</ol>
      <div class="rd-history-sources">
        ${reference('https://doi.org/10.1145/1060590.1060603', 'Regev’s paper')}
        ${reference('https://www.nist.gov/news-events/news/2022/07/nist-announces-first-four-quantum-resistant-cryptographic-algorithms', 'NIST’s selection')}
        ${reference(standard, 'FIPS 203')}
      </div>
    </details>
  </div>`;
}

export function renderReading(root, chapterIndex) {
  root.innerHTML = chapterIndex === 0 ? openingChapter() : quantumChapter();
  if (chapterIndex === 0) {
    const activity = root.querySelector('[data-exchange-step]');
    const button = root.querySelector('[data-exchange-next]');
    const feedback = root.querySelector('[data-exchange-feedback]');
    let step = 0;
    button.addEventListener('click', () => {
      step = (step + 1) % exchangeSteps.length;
      activity.dataset.exchangeStep = String(step);
      const [action, result] = exchangeSteps[step];
      button.textContent = action;
      feedback.textContent = result;
    });
    return;
  }

  const choices = root.querySelectorAll('[data-risk-choice]');
  const feedback = root.querySelector('[data-risk-feedback]');
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      choices.forEach(other => other.setAttribute('aria-pressed', String(other === choice)));
      feedback.textContent = choice.dataset.riskChoice === 'design'
        ? 'Yes. A recording could expose the design while it is still confidential.'
        : 'The schedule will be public by then. The machine design still needs protection.';
    });
  }
}
