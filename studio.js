import { createChapterLab } from './lab.js';
import { renderReading } from './readings.js';

const chapters = [
  {
    name: 'Sharing a secret',
    title: 'How do two strangers share a secret?',
    lede: 'Follow Alice and Bob’s exchange. See what they send and what each computer keeps.',
    minutes: 3,
    check: {
      question: 'What crosses the network during the key exchange?',
      correct: 1,
      choices: [
        ['Bob’s private key and Alice’s capsule', 'Bob keeps the private key on his computer. Which of his keys does he share?'],
        ['Bob’s public key and Alice’s capsule', 'Right. Bob shares his public key and Alice sends the capsule. Both computers derive the same secret locally.'],
        ['The shared secret', 'The shared secret stays on each computer. Look for the two items that move between them.'],
      ],
    },
  },
  {
    name: 'The quantum risk',
    title: 'Why change the lock?',
    lede: 'Decide which messages still need protection years after someone records their encrypted traffic.',
    minutes: 3,
    check: {
      question: 'Someone records an encrypted message and later recovers its session key. What can they read?',
      correct: 0,
      choices: [
        ['The recorded message protected by that key', 'Right. A recording can outlast the security of the key exchange. The recovered key can open that recorded message.'],
        ['Only messages sent after they recover the key', 'The recording still contains the encrypted message. Think about what the recovered key can unlock.'],
        ['Nothing, because the message used AES-GCM', 'AES-GCM depends on the key staying secret. What happens once someone has that key and the recorded ciphertext?'],
      ],
    },
  },
  {
    name: 'Lattices and noise',
    title: 'Lattices and noise',
    lede: 'A lattice is a grid you can trace by taking whole steps along a set of arrows. Explore how a small error shifts a public point.',
    minutes: 3,
    check: {
      question: 'Keep the step count fixed and increase the first-coordinate error by 1. What changes?',
      correct: 2,
      choices: [
        ['The exact lattice point moves', 'The step count locates the exact point. Keep it fixed and watch the noisy public point.'],
        ['Only the public point’s second coordinate', 'The second-coordinate error stays at +1. Try the error slider and compare the first coordinates.'],
        ['Only the public point’s first coordinate', 'Right. The error slider moves the public point horizontally. The exact point and the second coordinate stay put.'],
      ],
    },
  },
  {
    name: 'Hide and recover a bit',
    title: 'Hide and recover a bit',
    lede: 'Predict what happens when Alice switches from 0 to 1. Then use the dial to see how Bob reads her bit.',
    minutes: 4,
    check: {
      question: 'How far does the needle move when Alice switches from 0 to 1 with the noise fixed?',
      correct: 1,
      choices: [
        ['One position', 'Alice changes one bit, but she encodes it with a larger offset. Compare both positions on the dial.'],
        ['Half a turn, or 16 positions', 'Right. Encoding 1 adds 16 on a dial with 32 positions. The noise stays the same.'],
        ['A full turn, or 32 positions', 'A full turn would wrap back to the starting position. Compare where the two bits land.'],
      ],
    },
  },
  {
    name: 'Send a private message',
    title: 'Send a private message',
    lede: 'Send a sample message, then compare the encrypted bytes with the text Bob opens.',
    minutes: 3,
    check: {
      question: 'Which part encrypts the message text?',
      correct: 0,
      choices: [
        ['AES-GCM, using the shared key from ML-KEM', 'Right. ML-KEM establishes the shared secret. AES-GCM uses it to encrypt and authenticate the message.'],
        ['ML-KEM, using Bob’s public key directly on the text', 'ML-KEM creates a shared secret and a capsule. Look for the separate step that takes the text as input.'],
        ['The capsule, which contains the message text', 'The capsule helps Bob derive the shared secret. The encrypted text travels alongside it.'],
      ],
    },
  },
];

const storageKey = 'cipherlab-chapters-v3';
const legacyGroups = [
  ['read-0'], ['read-1', 'read-2', 'read-3'], ['lab-0', 'lab-1'], ['lab-2', 'lab-3'], ['lab-4'],
];
const isIndex = value => Number.isInteger(value) && value >= 0 && value < chapters.length;

function readProgress(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function getProgress() {
  const saved = readProgress(storageKey);
  if (isIndex(saved?.last) && Array.isArray(saved.checked)) {
    return { last: saved.last, checked: new Set(saved.checked.filter(isIndex)) };
  }
  // Earlier versions marked chapters complete on Next. Keep the resume point.
  const previous = readProgress('cipherlab-chapters-v2');
  if (isIndex(previous?.last)) return { last: previous.last, checked: new Set() };
  const oldActivities = readProgress('cipherlab-pqc-progress-v1');
  const resume = Array.isArray(oldActivities)
    ? legacyGroups.findIndex(activities => !activities.every(id => oldActivities.includes(id)))
    : 0;
  return { last: Math.max(0, resume), checked: new Set() };
}

const progress = getProgress();
const lab = createChapterLab();
const chapterContent = document.getElementById('chapter-content');
const title = document.getElementById('chapter-title');
const previous = document.getElementById('previous-chapter');
const next = document.getElementById('next-chapter');
const status = document.getElementById('course-status');
const contents = document.getElementById('contents-menu');
const list = document.getElementById('chapter-list');
const track = document.getElementById('chapter-track');
const checkpoint = document.getElementById('checkpoint');
const question = document.getElementById('checkpoint-question');
const options = document.getElementById('checkpoint-options');
const feedback = document.getElementById('checkpoint-feedback');
const lastChapter = chapters.length - 1;
let current = -1;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ last: progress.last, checked: [...progress.checked] })); }
  catch { /* Reading and navigation do not require persistent storage. */ }
}
const chapterHash = index => '#chapter-' + (index + 1);
function chapterFromLocation() {
  const hash = location.hash;
  const chapter = /^#chapter-([1-5])$/.exec(hash);
  if (chapter) return Number(chapter[1]) - 1;
  const legacy = /^#step-([1-5])$/.exec(hash);
  if (legacy) return [2, 2, 3, 3, 4][Number(legacy[1]) - 1];
  if (hash === '#studio' || hash === '#field-guide') return 0;
  return progress.last;
}

for (const [i, chapter] of chapters.entries()) {
  const link = document.createElement('a');
  link.href = chapterHash(i);
  const number = document.createElement('span');
  number.className = 'list-number';
  number.setAttribute('aria-hidden', 'true');
  number.textContent = String(i + 1).padStart(2, '0');
  const mark = document.createElement('span');
  mark.className = 'check-mark';
  mark.textContent = 'Check passed';
  link.append(number, chapter.name, mark);
  list.append(link);
  track.append(document.createElement('i'));
}

function updatePager() {
  previous.hidden = current === 0;
  previous.href = chapterHash(Math.max(0, current - 1));
  next.hidden = current === lastChapter;
  if (current < lastChapter) {
    next.href = chapterHash(current + 1);
    next.setAttribute('aria-label', 'Next session, ' + chapters[current + 1].name);
  }
}

function updateProgress() {
  const count = progress.checked.size;
  status.textContent = count === chapters.length
    ? 'Course complete'
    : count + ' of ' + chapters.length + ' checks passed';
  for (const [i, link] of Array.from(list.children).entries()) {
    const passed = progress.checked.has(i);
    link.lastElementChild.hidden = !passed;
    track.children[i].classList.toggle('complete', passed);
    track.children[i].classList.toggle('current', i === current);
  }
}

function clearFeedback() {
  feedback.textContent = '';
  delete feedback.dataset.result;
}

function showCheckpoint(check) {
  question.textContent = check.question;
  options.replaceChildren();
  check.choices.forEach(([text], index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = String(index);
    input.required = true;
    label.append(input, text);
    options.append(label);
  });
  clearFeedback();
  checkpoint.hidden = false;
}

function showChapter(index, moveFocus) {
  const hash = chapterHash(index);
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
  if (current === index) return;
  lab.unmount();
  current = index;
  contents.open = false;
  document.getElementById('glossary').open = false;
  const chapter = chapters[index];
  const label = 'Session ' + (index + 1) + ' of ' + chapters.length;
  document.title = chapter.name + ' · Cipherlab';
  document.getElementById('chapter-count').textContent = label;
  document.getElementById('chapter-time').textContent = 'About ' + chapter.minutes + ' min';
  title.textContent = chapter.title;
  document.getElementById('chapter-lede').textContent = chapter.lede;
  chapterContent.replaceChildren();
  if (index < 2) renderReading(chapterContent, index);
  else lab.mount(chapterContent, index);
  showCheckpoint(chapter.check);
  Array.from(list.children).forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  progress.last = index;
  save();
  updatePager();
  updateProgress();
  if (moveFocus) {
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

checkpoint.addEventListener('change', clearFeedback);
checkpoint.addEventListener('submit', event => {
  event.preventDefault();
  const choice = checkpoint.querySelector('input[name="answer"]:checked');
  if (!choice) return;
  const index = Number(choice.value);
  const { correct, choices } = chapters[current].check;
  const passed = index === correct;
  feedback.dataset.result = passed ? 'correct' : 'retry';
  feedback.textContent = (passed ? '' : 'Try again. ') + choices[index][1];
  if (!passed || progress.checked.has(current)) return;
  progress.checked.add(current);
  save();
  updateProgress();
});
list.addEventListener('click', event => {
  if (event.target.closest('a')) contents.open = false;
});
document.addEventListener('pointerdown', event => {
  if (contents.open && !contents.contains(event.target)) contents.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && contents.open) {
    contents.open = false;
    contents.querySelector('summary').focus();
  }
});
document.getElementById('skip-link').addEventListener('click', event => {
  event.preventDefault();
  title.focus();
});
window.addEventListener('hashchange', () => showChapter(chapterFromLocation(), true));
showChapter(chapterFromLocation(), false);
