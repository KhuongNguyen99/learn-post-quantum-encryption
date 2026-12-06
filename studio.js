import { createChapterLab } from './lab.js';
import { renderReading } from './readings.js';

const fips203 = 'https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf';

const chapters = [
  {
    name: 'Sharing a secret',
    title: 'How do two strangers share a secret?',
    lede: 'Trace what Alice and Bob send and what each keeps secret.',
    minutes: 3,
    source: [`${fips203}#page=21`, 'The key exchange diagram in FIPS 203'],
    check: {
      question: 'You recorded the key exchange before Alice sent her message. Which two things are in the recording?',
      correct: 1,
      choices: [
        ['Bob’s private key and Alice’s capsule', 'Bob keeps his private key to open the capsule. Think about what he sends Alice first.'],
        ['Bob’s public key and Alice’s capsule', 'Right. Bob sends the public key, then Alice sends the capsule. Each computer ends up with a copy of the same secret.'],
        ['Bob’s public key and Alice’s secret', 'Alice creates two things with the public key. Which one does she send Bob?'],
      ],
    },
  },
  {
    name: 'The quantum risk',
    title: 'Why change the lock?',
    lede: 'Decide when a recording of encrypted traffic can still do harm years later.',
    minutes: 3,
    source: ['https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography', 'NIST’s guide to post-quantum cryptography'],
    check: {
      question: 'Someone records an encrypted file. Years later, they recover the session key for that transfer. What can they read?',
      correct: 0,
      choices: [
        ['The recorded file from that session', 'Right. They can use that key on the recorded ciphertext, even years after the transfer ended.'],
        ['Any recorded file from other sessions', 'One recovered session key applies to the data protected by that key. Which file was sent in this session?'],
        ['Only files sent after key recovery', 'They already have the ciphertext from the original transfer. What can they do with it now that they have its key?'],
      ],
    },
  },
  {
    name: 'Lattices and noise',
    title: 'Lattices and noise',
    lede: 'Take whole steps along two arrows to reach a lattice point. Then see what changes when you add a little error.',
    minutes: 3,
    source: [`${fips203}#page=37`, 'Noisy public values in FIPS 203 §5.1'],
    check: {
      question: 'The public point is (11, 12). Keep the step count fixed and add 1 to the first-coordinate error. Where does the point land?',
      correct: 2,
      choices: [
        ['At (11, 13)', 'The first coordinate is x. The slider changes x while y stays at 12.'],
        ['At (12, 13)', 'You moved too far. The first-coordinate error changes only one number in the pair.'],
        ['At (12, 12)', 'Right. Add 1 to 11 and keep y at 12. The step count still locates the same exact point.'],
      ],
    },
  },
  {
    name: 'Hide and recover a bit',
    title: 'Hide and recover a bit',
    lede: 'Watch what changes when Alice switches from 0 to 1. Use the closest mark on the dial to read her bit.',
    minutes: 4,
    source: [`${fips203}#page=40`, 'Decoding in FIPS 203 §5.3'],
    check: {
      question: 'After Bob subtracts his exact sum, the needle lands at 31. Which bit does he read?',
      correct: 1,
      choices: [
        ['Bit 1, closer to 16', 'Read the numbers as positions on a circle. What mark is one step past 31?'],
        ['Bit 0, closer to 0', 'Right. On this dial, the position after 31 is 0. That makes 31 one step away from the 0 mark.'],
        ['Neither, because the result shifted', 'A little noise can move the needle off a mark. Bob reads the bit at the closer mark.'],
      ],
    },
  },
  {
    name: 'Send a private message',
    title: 'Send a private message',
    lede: 'Send a test message. See how Alice and Bob agree on a key and use it to protect the text.',
    minutes: 3,
    source: ['https://csrc.nist.gov/pubs/sp/800/38/d/final', 'How GCM protects messages in NIST SP 800-38D'],
    check: {
      question: 'Bob has recovered the shared key. Which pair belongs to the AES-GCM step?',
      correct: 0,
      choices: [
        ['The encrypted message and shared key', 'Right. AES-GCM uses the shared key to open the message and detect changes. Bob used the capsule in the earlier ML-KEM step.'],
        ['The capsule and Bob’s private key', 'That pair belongs to ML-KEM. What does Bob use once he has the shared key?'],
        ['The encrypted message and public key', 'AES-GCM uses a symmetric key. Alice and Bob need a copy of the same secret to use it.'],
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
const source = document.getElementById('chapter-source');
const checkpoint = document.getElementById('checkpoint');
const question = document.getElementById('checkpoint-question');
const options = document.getElementById('checkpoint-options');
const feedback = document.getElementById('checkpoint-feedback');
const reveal = document.getElementById('checkpoint-reveal');
const review = document.getElementById('checkpoint-review');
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
  review.hidden = true;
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
  reveal.open = false;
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
  [source.href, source.textContent] = chapter.source;
  source.hidden = false;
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
  review.hidden = !passed;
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
