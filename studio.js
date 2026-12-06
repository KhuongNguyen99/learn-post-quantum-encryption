import { mountLab } from './lab.js';
import { readings } from './readings.js';

const $ = selector => document.querySelector(selector);
const paths = {
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H19M8 7h7M8 10h4"/>',
  'book-open':'<path d="M3 4.5c3.6-.8 6.6-.1 9 2.2 2.4-2.3 5.4-3 9-2.2v14.3c-3.4-.8-6.4-.1-9 2-2.6-2.1-5.6-2.8-9-2z"/><path d="M12 6.7v14"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.1c-3.09.68-3.74-1.31-3.74-1.31-.51-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.59 1.2 3.23.92.1-.72.39-1.2.7-1.48-2.46-.28-5.06-1.23-5.06-5.49 0-1.21.44-2.2 1.14-2.98-.11-.28-.5-1.41.11-2.93 0 0 .93-.3 3.05 1.14a10.61 10.61 0 0 1 5.56 0c2.11-1.44 3.04-1.14 3.04-1.14.61 1.52.22 2.65.11 2.93.71.78 1.14 1.77 1.14 2.98 0 4.27-2.61 5.21-5.09 5.48.4.35.76 1.02.76 2.06V22c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/>',
  intro: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  why: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.7"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  risks:'<path d="m12 2.8 8 3v5.8c0 4.2-2.7 7.8-8 10-5.3-2.2-8-5.8-8-10V5.8z"/><path d="m12 7-1.5 4 3 1.9L12 17"/>',
  history:'<path d="M4.5 6.5a8.7 8.7 0 1 1-.4 10M3 3.5v5h5M12 6v6l4 2"/>',
  next:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
};
const svg = (name, className='') => '<svg aria-hidden="true" class="'+className+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=svg(el.dataset.icon);});

const stages = ['The lattice','Add noise','Encapsulate','Decapsulate','Send a message'];
const tiles = [
  ['intro','A first look','How two strangers can agree on a secret.','#e6efdf','#537449'],
  ['why','Why it matters','When a secret needs to last for decades.','#f4ead3','#93712c'],
  ['risks','Current risks','What a quantum computer could break.','#f6e6de','#a76448'],
  ['history','A brief history','From noisy equations to a new standard.','#eae8f5','#786c9c']
];
const glossary = [
  ['AES-GCM','A symmetric encryption scheme that protects a message and detects changes. Both sides use the same secret key.'],
  ['Basis vector','One of the independent directions used to generate a lattice. Integer steps along these directions reach every lattice point.'],
  ['Capsule','The ciphertext a KEM sends over the public channel. The recipient combines it with a private key to recover the shared secret.'],
  ['Lattice','A repeating set of points formed from integer combinations of basis vectors. The first diagram shows a two-dimensional example.'],
  ['Learning With Errors (LWE)','The problem of finding secret values from modular equations containing small random errors. ML-KEM uses a structured version called Module-LWE.'],
  ['ML-KEM','Module-Lattice-Based Key-Encapsulation Mechanism. NIST standardized this method for establishing a shared secret in FIPS 203.'],
  ['Modulo','Arithmetic that wraps around at a fixed number. Modulo 32, moving one step beyond 31 brings you back to 0.'],
  ['Shared secret','A secret value that the sender and recipient each obtain. In the last experiment, it supplies the key for AES-GCM.']
];

const key='cipherlab-pqc-progress-v1';
let completed;
try {
  const ids=JSON.parse(localStorage.getItem(key)||'[]');
  completed=new Set(Array.isArray(ids)?ids.filter(x=>typeof x==='string'&&/^(lab-[0-4]|read-[0-3])$/.test(x)):[]);
} catch { completed=new Set(); }
const dialog=$('#reader');
const modalBody=$('#dialog-inner');
let activeReading=null;
let activeStage=0;
function updateProgress(){
  $('#progress-number').textContent=completed.size+' / 9';
  $('#progress-bars').setAttribute('aria-valuenow',completed.size);
  $('#progress-bars').innerHTML=Array.from({length:9},(_,i)=>'<i aria-hidden="true" class="'+(i<completed.size?'filled':'')+'"></i>').join('');
  document.querySelectorAll('.read-card').forEach((el,i)=>{
    el.querySelector('.card-complete').textContent=completed.has('read-'+i)?'✓ Read':'';
  });
  document.querySelectorAll('.step').forEach((el,i)=>{
    el.setAttribute('aria-label','Step '+(i+1)+', '+stages[i]+(completed.has('lab-'+i)?', completed':''));
    el.querySelector('.step-no').textContent=completed.has('lab-'+i)?'✓':String(i+1).padStart(2,'0');
  });
}
function complete(id){
  if(completed.has(id))return;
  completed.add(id);
  try {localStorage.setItem(key,JSON.stringify([...completed]));} catch { /* The lesson also works with temporary progress. */ }
  updateProgress();
}
function setStage(n){
  activeStage=n;
  document.querySelectorAll('.step').forEach((el,i)=>{
    if(i===n)el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
}
$('#steps').innerHTML=stages.map((title,i)=>'<button type="button" class="step" data-stage="'+i+'"><span class="step-no"></span>'+title+'</button>').join('');
$('#readings').innerHTML=tiles.map(([symbol,title,description,tile,color],i)=>'<button type="button" class="read-card" data-read="'+i+'" style="--tile:'+tile+';--symbol:'+color+'"><span class="card-top"><span class="card-icon">'+svg(symbol)+'</span><span class="card-info"><span class="card-complete"></span>'+svg('next','card-arrow')+'</span></span><span class="card-title">'+title+'</span><span class="card-description">'+description+'</span></button>').join('');
updateProgress();

function openDialog(html) {
  modalBody.innerHTML='<div class="dialog-wrap">'+html+'</div>';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  modalBody.querySelector('.dialog-close')?.focus({preventScroll:true});
}
const modalHeader = label => '<div class="dialog-head"><span class="eyebrow">'+label+'</span><button type="button" class="dialog-close" aria-label="Close dialog" data-close>×</button></div>';
function showReading(i) {
  const item=readings[i]; if(!item)return;
  activeReading=i;
  openDialog(modalHeader('Field guide &nbsp;/&nbsp; Reading '+(i+1)+' of 4')+'<h2 id="dialog-title">'+item.title+'</h2><p class="dialog-lede">'+item.lede+'</p>'+item.paragraphs.map(x=>'<p>'+x+'</p>').join('')+'<p class="takeaway">'+item.takeaway+'</p><section class="quiz" aria-label="Check your understanding"><span class="eyebrow">Check your understanding</span><h3>'+item.question+'</h3><div class="quiz-choices">'+item.options.map((o,j)=>'<button type="button" class="quiz-option" aria-pressed="false" data-answer="'+j+'">'+o+'</button>').join('')+'</div><p class="feedback" aria-live="polite"></p></section><div class="source-list">'+item.sources.map(s=>'<a href="'+s.url+'" target="_blank" rel="noopener">'+s.label+' ↗</a>').join('')+'</div><div class="lesson-nav"><button type="button" data-close>Close reading</button>'+(i<3?'<button type="button" data-read="'+(i+1)+'">Next reading →</button>':'<button type="button" data-begin>Explore the lattice →</button>')+'</div>');
  if(completed.has('read-'+i))answer(item.correct);
}
function answer(choice){
  const item=readings[activeReading];
  if(!item)return;
  modalBody.querySelectorAll('[data-answer]').forEach((button,j)=>{
    button.classList.toggle('selected',j===choice);
    button.classList.toggle('right',j===choice&&choice===item.correct);
    button.setAttribute('aria-pressed',String(j===choice));
  });
  modalBody.querySelector('.feedback').textContent=item.feedback[choice];
  if(choice===item.correct)complete('read-'+activeReading);
}
function showGlossary(){
  activeReading=null;
  openDialog(modalHeader('Course reference')+'<h2 id="dialog-title">Glossary</h2><dl class="term-list">'+glossary.map(([term,definition])=>'<div><dt>'+term+'</dt><dd>'+definition+'</dd></div>').join('')+'</dl>');
}
function finish(){
  complete('lab-4');
  activeReading=null;
  const nextRead=readings.findIndex((_,i)=>!completed.has('read-'+i));
  openDialog(modalHeader('Interactive lab')+'<h2 id="dialog-title">Your message made it.</h2><p class="dialog-lede">Alice and Bob recovered the same secret with ML-KEM and used it to exchange an authenticated, encrypted message.</p><p>You have completed '+completed.size+' of 9 course activities.</p><div class="lesson-nav"><button type="button" data-close>Back to lab</button>'+(nextRead>=0?'<button type="button" data-read="'+nextRead+'">Open field guide →</button>':'<button type="button" data-begin>Revisit the lattice →</button>')+'</div>');
}
const hashStage=location.hash.match(/^#step-([1-5])$/);
const initialStage=hashStage?Number(hashStage[1])-1:0;
const lab=mountLab($('#lab'),{initialStage,onStageChange(n){
  setStage(n);
  history.replaceState(null,'','#step-'+(n+1));
  setNav('studio');
},onStageComplete:n=>complete('lab-'+n),onComplete:finish});
setStage(initialStage);

function setNav(section){
  $('#nav-studio').classList.toggle('current',section==='studio');
  $('#nav-guide').classList.toggle('current',section==='guide');
}
function jumpToLab(n){
  if(dialog.open)dialog.close();
  lab.goTo(n);
  $('#studio').scrollIntoView({block:'start'});
}
document.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn)return;
  if(btn.hasAttribute('data-stage'))lab.goTo(Number(btn.dataset.stage));
  else if(btn.hasAttribute('data-read'))showReading(Number(btn.dataset.read));
  else if(btn.hasAttribute('data-answer'))answer(Number(btn.dataset.answer));
  else if(btn.hasAttribute('data-close'))dialog.close();
  else if(btn.hasAttribute('data-begin'))jumpToLab(0);
});
$('#glossary-open').addEventListener('click',showGlossary);
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();
});
window.addEventListener('hashchange',()=>{
  const match=location.hash.match(/^#step-([1-5])$/);
  if(match&&Number(match[1])-1!==activeStage)lab.goTo(Number(match[1])-1);
  setNav(location.hash==='#field-guide'?'guide':'studio');
});
setNav(location.hash==='#field-guide'?'guide':'studio');
