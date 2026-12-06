import { renderClassical } from './classical.js';
import { chapters } from './course.js';
import { createChapterLab } from './lab.js';
import { renderReading } from './readings.js';

const sessions = chapters.flatMap((chapter, chapterIndex) => chapter.sessions.map((session, index) => ({
  ...session, chapterIndex, number: index + 1,
})));
const sessionById = new Map(sessions.map((session, index) => [session.id, index]));
const sessionHash = id => '#session-' + id;
const storageKey = 'cipherlab-sessions-v4';
const earlierSessions = ['ml-kem-exchange', 'quantum-risk', 'lattices', 'decode-bit', 'private-message'];
const earlierSteps = ['lattices', 'lattices', 'decode-bit', 'decode-bit', 'private-message'];
const legacyActivities = [
  ['read-0'], ['read-1', 'read-2', 'read-3'], ['lab-0', 'lab-1'], ['lab-2', 'lab-3'], ['lab-4'],
];

function readProgress(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch { return null; }
}

function getProgress() {
  const saved = readProgress(storageKey);
  if (sessionById.has(saved?.last) && Array.isArray(saved.checked)) {
    return { last: saved.last, checked: new Set(saved.checked.filter(id => sessionById.has(id))) };
  }
  const checkedVersion = readProgress('cipherlab-chapters-v3');
  if (Number.isInteger(checkedVersion?.last) && earlierSessions[checkedVersion.last] && Array.isArray(checkedVersion.checked)) {
    return {
      last: earlierSessions[checkedVersion.last],
      checked: new Set(checkedVersion.checked.filter(Number.isInteger).map(index => earlierSessions[index]).filter(Boolean)),
    };
  }
  // Earlier versions marked chapters complete on Next. Keep only the resume point.
  const previous = readProgress('cipherlab-chapters-v2');
  if (Number.isInteger(previous?.last) && earlierSessions[previous.last]) {
    return { last: earlierSessions[previous.last], checked: new Set() };
  }
  const activities = readProgress('cipherlab-pqc-progress-v1');
  if (Array.isArray(activities)) {
    const resume = legacyActivities.findIndex(group => !group.every(id => activities.includes(id)));
    return { last: earlierSessions[Math.max(0, resume)], checked: new Set() };
  }
  return { last: sessions[0].id, checked: new Set() };
}

const progress = getProgress();
const lab = createChapterLab();
const sessionContent = document.getElementById('chapter-content');
const title = document.getElementById('chapter-title');
const chapterName = document.getElementById('chapter-name');
const previous = document.getElementById('previous-chapter');
const next = document.getElementById('next-chapter');
const status = document.getElementById('course-status');
const contents = document.getElementById('contents-menu');
const list = document.getElementById('chapter-list');
const track = document.getElementById('chapter-track');
const sources = document.getElementById('session-sources');
const bridge = document.getElementById('session-bridge');
const checkpoint = document.getElementById('checkpoint');
const question = document.getElementById('checkpoint-question');
const options = document.getElementById('checkpoint-options');
const feedback = document.getElementById('checkpoint-feedback');
const reveal = document.getElementById('checkpoint-reveal');
const review = document.getElementById('checkpoint-review');
const links = new Map();
let current = -1;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ last: progress.last, checked: [...progress.checked] })); }
  catch { /* Reading and navigation do not require persistent storage. */ }
}

function sessionFromLocation() {
  const hash = location.hash;
  if (hash.startsWith('#session-') && sessionById.has(hash.slice(9))) return hash.slice(9);
  const earlier = /^#(chapter|step)-([1-5])$/.exec(hash);
  if (earlier) return (earlier[1] === 'chapter' ? earlierSessions : earlierSteps)[Number(earlier[2]) - 1];
  if (hash === '#studio' || hash === '#field-guide') return earlierSessions[0];
  return progress.last;
}

for (const [chapterIndex, chapter] of chapters.entries()) {
  const group = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = 'Chapter ' + (chapterIndex + 1) + ' · ' + chapter.title;
  group.append(heading);
  for (const session of chapter.sessions) {
    const link = document.createElement('a');
    link.href = sessionHash(session.id);
    const mark = document.createElement('span');
    mark.className = 'check-mark';
    mark.textContent = 'Check passed';
    mark.hidden = true;
    link.append(session.name, mark);
    group.append(link);
    links.set(session.id, link);
  }
  list.append(group);
}

function updatePager() {
  const before = sessions[current - 1];
  const upcoming = sessions[current + 1];
  previous.hidden = !before;
  if (before) previous.href = sessionHash(before.id);
  next.hidden = !upcoming;
  if (!upcoming) return;
  const newChapter = upcoming.chapterIndex !== sessions[current].chapterIndex;
  const label = newChapter ? 'Start chapter ' + (upcoming.chapterIndex + 1) : 'Next session';
  next.href = sessionHash(upcoming.id);
  document.getElementById('next-label').textContent = label;
  next.setAttribute('aria-label', label + ', ' + upcoming.name);
}

function updateProgress() {
  const summary = progress.checked.size === sessions.length
    ? 'Course complete'
    : progress.checked.size + ' of ' + sessions.length + ' checks passed';
  if (status.textContent !== summary) status.textContent = summary;
  for (const [id, link] of links) link.lastElementChild.hidden = !progress.checked.has(id);
  const active = sessions[current];
  track.replaceChildren(...chapters[active.chapterIndex].sessions.map(session => {
    const mark = document.createElement('i');
    mark.classList.toggle('complete', progress.checked.has(session.id));
    mark.classList.toggle('current', active.id === session.id);
    return mark;
  }));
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

function renderNotes(root, notes) {
  const overview = document.createElement('div');
  overview.className = 'session-notes';
  for (const text of notes) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    overview.append(paragraph);
  }
  root.append(overview);
}

function renderSources(references) {
  sources.replaceChildren(...references.map(([url, label]) => {
    const link = document.createElement('a');
    link.className = 'rd-reference';
    link.href = url;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener';
    return link;
  }));
  sources.hidden = false;
}

function showSession(id, moveFocus) {
  const index = sessionById.get(id);
  const hash = sessionHash(id);
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
  if (current === index) return;
  lab.unmount();
  current = index;
  contents.open = false;
  document.getElementById('glossary').open = false;
  const session = sessions[index];
  const chapter = chapters[session.chapterIndex];
  document.title = session.name + ' · Cipherlab';
  chapterName.textContent = 'Chapter ' + (session.chapterIndex + 1) + ' · ' + chapter.title;
  document.getElementById('chapter-count').textContent = 'Session ' + session.number + ' of ' + chapter.sessions.length;
  document.getElementById('chapter-time').textContent = 'About ' + session.minutes + ' min';
  title.textContent = session.title;
  document.getElementById('chapter-lede').textContent = session.lede;
  sessionContent.replaceChildren();
  // The existing simulations mount into an empty activity node. Add prose around that node.
  if (session.notes) renderNotes(sessionContent, session.notes);
  if (session.reading !== undefined || session.lab !== undefined || session.activity) {
    const activity = document.createElement('div');
    sessionContent.append(activity);
    if (session.reading !== undefined) renderReading(activity, session.reading);
    else if (session.lab !== undefined) lab.mount(activity, session.lab);
    else renderClassical(activity, session.activity);
  }
  showCheckpoint(session.check);
  renderSources(session.sources);
  bridge.textContent = session.bridge;
  for (const [linkId, link] of links) {
    if (linkId === id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  progress.last = id;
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
  const { id, check } = sessions[current];
  const passed = index === check.correct;
  feedback.dataset.result = passed ? 'correct' : 'retry';
  feedback.textContent = (passed ? '' : 'Try again. ') + check.choices[index][1];
  review.hidden = !passed;
  if (!passed || progress.checked.has(id)) return;
  progress.checked.add(id);
  save();
  updateProgress();
});
list.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  contents.open = false;
  if (link.hash === location.hash) {
    event.preventDefault();
    title.focus();
  }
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
window.addEventListener('hashchange', () => showSession(sessionFromLocation(), true));
showSession(sessionFromLocation(), false);
