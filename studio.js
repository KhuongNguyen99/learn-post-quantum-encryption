import { createChapterLab } from './lab.js';
import { renderReading } from './readings.js';

const chapters = [
  {
    name: 'Sharing a secret',
    title: 'How do two strangers share a secret?',
    lede: 'Alice wants to send Bob a private message. Anyone between them can copy every packet.',
  },
  {
    name: 'The quantum risk',
    title: 'Why change the lock?',
    lede: 'A machine design may stay valuable for twenty years. Its encrypted transfer lasts a second.',
  },
  {
    name: 'Lattices and noise',
    title: 'Lattices and noise',
    lede: 'A lattice is a grid of points you can reach by taking whole steps along a set of arrows. Try a two-dimensional model of the noisy equations behind ML-KEM.',
  },
  {
    name: 'Hide and recover a bit',
    title: 'Hide and recover a bit',
    lede: 'Alice uses Bob’s noisy public values to hide a 0 or a 1. Follow the numbers to see how Bob recovers it.',
  },
  {
    name: 'Send a private message',
    title: 'Send a private message',
    lede: 'Try the full exchange. Your browser plays both Alice and Bob, using ML-KEM-768 to agree on a key and AES-GCM to protect your message.',
  },
];

const storageKey = 'cipherlab-chapters-v2';
const legacyGroups = [
  ['read-0'], ['read-1', 'read-2', 'read-3'], ['lab-0', 'lab-1'], ['lab-2', 'lab-3'], ['lab-4'],
];
const isIndex = value => Number.isInteger(value) && value >= 0 && value < chapters.length;

function getProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && isIndex(saved.last) && Array.isArray(saved.done)) {
      return { last: saved.last, done: new Set(saved.done.filter(isIndex)) };
    }
    const oldActivities = JSON.parse(localStorage.getItem('cipherlab-pqc-progress-v1'));
    if (Array.isArray(oldActivities)) {
      const done = new Set();
      legacyGroups.forEach((activities, chapter) => {
        if (activities.every(id => oldActivities.includes(id))) done.add(chapter);
      });
      const next = chapters.findIndex((_, i) => !done.has(i));
      return { last: next < 0 ? 0 : next, done };
    }
  } catch { /* Progress also works in memory when storage is unavailable. */ }
  return { last: 0, done: new Set() };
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
const lastChapter = chapters.length - 1;
let current = -1;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ last: progress.last, done: [...progress.done] })); }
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
  link.append(number, chapter.name);
  list.append(link);
}

function updatePager() {
  previous.hidden = current === 0;
  previous.href = chapterHash(Math.max(0, current - 1));
  next.hidden = current === lastChapter;
  status.textContent = '';
  if (current < lastChapter) {
    next.href = chapterHash(current + 1);
    next.setAttribute('aria-label', 'Next chapter, ' + chapters[current + 1].name);
  } else if (progress.done.has(current)) {
    status.textContent = progress.done.size === chapters.length
      ? '✓ Course complete'
      : '✓ Final chapter complete';
  }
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
  const label = 'Chapter ' + (index + 1) + ' of ' + chapters.length;
  document.title = chapter.name + ' · Cipherlab';
  document.getElementById('chapter-count').textContent = label;
  document.getElementById('chapter-track').innerHTML = chapters.map((_, i) =>
    '<i class="' + (i === index ? 'current' : i < index ? 'past' : '') + '"></i>'
  ).join('');
  title.textContent = chapter.title;
  document.getElementById('chapter-lede').textContent = chapter.lede;
  chapterContent.replaceChildren();
  if (index < 2) renderReading(chapterContent, index);
  else lab.mount(chapterContent, index);
  Array.from(list.children).forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  progress.last = index;
  save();
  updatePager();
  if (moveFocus) {
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

next.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  progress.done.add(current);
  save();
});
chapterContent.addEventListener('cipherlab:message-opened', () => {
  if (current !== lastChapter) return;
  progress.done.add(current);
  save();
  updatePager();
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
