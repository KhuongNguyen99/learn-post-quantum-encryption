import { generateKeyPair, encapsulate, decapsulate } from './exchange.js';

// Integer arithmetic for a deliberately small LWE public-key encryption example.
// ML-KEM's polynomial arithmetic, compression, hashes and ciphertext check are
// introduced separately, when the lesson switches to a real shared-key exchange.
const Q = 32;
const mod = n => ((n % Q) + Q) % Q;
const masks = [[1, 0], [0, 1], [1, 1]];
const stages = [
  ['The lattice', 'Lattice explorer', 'Combine two arrows to build a regular grid of points. Move the sliders to land on a different point.'],
  ['Add a little noise', 'Noisy equations', 'Bob keeps a short vector s = (1, 2). Each row of his public matrix A gives a clue about s. Add a small error to blur the clue.'],
  ['Wrap one bit', 'Encapsulation model', 'Alice has Bob’s public rows. She adds the rows you choose, then shifts the total by 16 to hide a 1, or by 0 to hide a 0.'],
  ['Recover the bit', 'Decoding dial', 'Bob multiplies the public sum u by his secret vector s and subtracts the result from v. The large terms cancel. Which bit is left?'],
  ['Send a message', 'The secure channel', 'ML-KEM establishes a 32-byte shared secret. Alice uses it as an AES-GCM key to seal a message. Bob opens it with his copy.']
];
const legends = [
  [['lattice', 'Lattice point'], ['basis', 'Basis vector'], ['selected', 'Your point']],
  [['basis', 'Exact value'], ['selected', 'Public value']],
  [['basis', 'Public rows'], ['selected', 'Ciphertext']],
  [['basis', 'Bit 0'], ['selected', 'Bit 1']],
  [['basis', 'Public key'], ['selected', 'Sealed packet']]
];
const teal = '#78e7d2', gold = '#f4c176';
const arrow = '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icon = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="m3 8 9-5 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></g></svg>';
const resetIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.4 7.1M4 4.5V10h5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shortHex = bytes => Array.from(new Uint8Array(bytes).slice(0, 8), n => n.toString(16).padStart(2, '0')).join('');
const pairText = values => '(' + values.join(', ') + ')';
const ink = (x, y, label, options='') => '<text x="'+x+'" y="'+y+'" '+options+'>'+label+'</text>';
const line = (a,b,attrs='') => '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" '+attrs+'/>';
const dot = (p,r,attrs='') => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" '+attrs+'/>';
const round = n => Math.round(n * 100) / 100;
const defaults = () => ({a:2, b:1, noise:1, bit:1, mask:2, guess:null, message:'Meet me at the lattice.', phase:'ready', pair:null, exchange:null, recovered:null, packet:null, opened:'', error:''});

function values(state) {
  const r = masks[state.mask];
  const t = [18 + state.noise, 14];
  const u = [4*r[0] + 9*r[1], 7*r[0] + 2*r[1]];
  const total = t[0]*r[0] + t[1]*r[1];
  const v = mod(total + 16*state.bit);
  const product = u[0] + 2*u[1];
  return {r,t,u,total,v,product, residue:mod(v-product)};
}

function fieldDefs(id) {
  return '<defs><pattern id="'+id+'-paper" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#89c4bc" opacity=".18"/></pattern><radialGradient id="'+id+'-haze"><stop stop-color="#21504d" stop-opacity=".30"/><stop offset="1" stop-color="#10232b" stop-opacity="0"/></radialGradient><radialGradient id="'+id+'-point"><stop stop-color="#8af5da" stop-opacity=".34"/><stop offset="1" stop-color="#8af5da" stop-opacity="0"/></radialGradient><radialGradient id="'+id+'-gold"><stop stop-color="#f3bb6e" stop-opacity=".47"/><stop offset="1" stop-color="#f3bb6e" stop-opacity="0"/></radialGradient><marker id="'+id+'-tip" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 6.5 3.5 0 7 1.8 3.5Z" fill="'+teal+'"/></marker></defs>';
}

function lattice(state, id, previous) {
  const {a,b} = state;
  // A projective transform of a planar lattice onto the drawing surface.
  function p(i,j) {
    const depth = 1 + .035*j;
    return [round(282+(56*i+33*j)/depth), round(158+(17*i-33*j)/depth)];
  }
  const origin=p(0,0), chosen=p(a,b), b1=p(1,0), b2=p(0,1);
  let drawing = '';
  for (let k=-12;k<=12;k++) {
    drawing+=line(p(-13,k),p(13,k),'stroke="#71c4ae" stroke-width=".84" opacity="'+(k===0?'.48':'.28')+'"');
    drawing+=line(p(k,-10),p(k,15),'stroke="#66a2ab" stroke-width=".9" opacity="'+(k===0?'.48':'.34')+'"');
  }
  drawing+='<polygon points="'+[origin,p(a,0),chosen,p(0,b)].map(v=>v.join(',')).join(' ')+'" fill="#75dbc1" fill-opacity=".075" stroke="'+teal+'" stroke-opacity=".55" stroke-dasharray="3.5 4"/>';
  for(let j=-9; j<=14; j++) {
    for(let i=-11; i<=11; i++) {
      const c=p(i,j);
      if(c[0]<-8||c[0]>608||c[1]<-8||c[1]>320) continue;
      const focus=Math.max(.15, 1-Math.hypot((c[0]-310)/470,(c[1]-165)/270));
      const size=1.2+focus*1.4;
      drawing+=dot(c,size*3.4,'fill="url(#'+id+'-point)" opacity="'+round(focus*.85)+'"')+
        dot(c,size,'fill="#a1ead4" opacity="'+round(.29+focus*.58)+'"');
    }
  }
  for(const vec of [b1,b2]) drawing+=line(origin,vec,'stroke="'+teal+'" stroke-width="2.8" marker-end="url(#'+id+'-tip)"');
  drawing+=ink(b1[0]+2,b1[1]+18,'b₁','class="ql-axis-label"')+ink(b2[0]-2,b2[1]-10,'b₂','class="ql-axis-label"')+
    dot(origin,4,'fill="#d0ffec" stroke="#203b3c" stroke-width="1.5"');
  if(a!==0||b!==0) drawing+=ink(origin[0]-11,origin[1]+16,'O','class="ql-origin"');
  const tagX=chosen[0]>475?chosen[0]-83:chosen[0]+17, tagY=chosen[1]<50?chosen[1]+14:chosen[1]-32;
  const before = previous ? p(previous.a,previous.b) : chosen;
  const move = before[0]!==chosen[0] || before[1]!==chosen[1];
  drawing+='<g>'+(move?'<animateTransform attributeName="transform" type="translate" from="'+(before[0]-chosen[0])+' '+(before[1]-chosen[1])+'" to="0 0" dur="0.27s" calcMode="spline" keySplines=".22 .7 .4 1" keyTimes="0;1"/>':'')+
    dot(chosen,22,'fill="url(#'+id+'-gold)"')+dot(chosen,10,'fill="none" stroke="'+gold+'" opacity=".45"')+dot(chosen,4.7,'fill="#ffcf84"')+
    '<path d="M'+chosen.join(' ')+' L'+(tagX+8)+' '+(tagY+14)+'" stroke="'+gold+'" opacity=".62"/><rect x="'+tagX+'" y="'+tagY+'" width="64" height="24" rx="4" stroke="#806d4a" fill="#283235"/>'+
    ink(tagX+32,tagY+16,'('+a+', '+b+')','text-anchor="middle" class="ql-callout"')+'</g>';
  return drawing;
}

function ruler(state) {
  const t=values(state).t;
  let d=ink(40,36,'A · s + e  (mod 32)','class="ql-math"');
  [18,13].forEach((clean,i)=>{
    const y=105+116*i, px=v=>50+v*15.5;
    d+=ink(40,y-26,'ROW '+(i+1)+'    ['+(i===0?'4, 7':'9, 2')+']','class="ql-small"');
    d+=line([50,y],[546,y],'stroke="#527070" stroke-width="1.5"');
    for(let k=0;k<=32;k++) {
      d+=line([px(k),y-3],[px(k),y+(k%4===0?7:3)],'stroke="#587377"');
      if(k%8===0)d+=ink(px(k),y+25,k,'class="ql-small" text-anchor="middle"');
    }
    d+=dot([px(clean),y],6,'fill="#10232b" stroke="'+teal+'" stroke-width="2"')+
      line([px(clean),y-10],[px(t[i]),y-10],'stroke="'+gold+'" stroke-width="1.8"')+
      dot([px(t[i]),y],4,'fill="'+gold+'"')+
      ink(545,y-27,clean+' + ('+(t[i]-clean)+') = '+t[i],'class="ql-value" text-anchor="end"');
  });
  return d;
}

function wrapBit(state) {
  const {r,t,u,total,v}=values(state);
  let d=ink(40,34,'Combine public rows','class="ql-small"');
  [0,1].forEach(i=>{
    const x=45+i*285, active=!!r[i];
    d+='<g opacity="'+(active?'1':'.35')+'"><rect x="'+x+'" y="58" width="220" height="65" rx="8" fill="#132e34" stroke="#426a69"/>'+
      ink(x+15,80,'ROW '+(i+1),'class="ql-small"')+ink(x+15,107,(i===0?'(4, 7)':'(9, 2)')+'  →  '+t[i],'class="ql-equation"')+
      '<path d="M'+(x+110)+' 123v18l'+(i===0?'140':'-145')+' 35" fill="none" stroke="'+teal+'" stroke-dasharray="4 5" class="'+(active?'ql-stream':'')+'"/></g>';
  });
  d+='<rect x="111" y="179" width="378" height="82" rx="9" fill="#253035" stroke="#826b49"/>'+
    ink(130,204,'CIPHERTEXT   (u, v)','class="ql-small-gold"')+
    ink(130,237,pairText(u)+' , '+v,'class="ql-big-value"')+
    ink(300,292,'v = ('+total+' + '+16*state.bit+') mod 32 = '+v,'text-anchor="middle" class="ql-value"');
  return d;
}

function dial(state) {
  const {v,product,residue}=values(state);
  const pt=(k,radius)=>[round(171+Math.sin(k*Math.PI/16)*radius),round(158-Math.cos(k*Math.PI/16)*radius)];
  let d='<path d="M64 158a107 107 0 0 1 214 0" fill="none" stroke="#508e86" stroke-width="9"/><path d="M278 158a107 107 0 0 1-214 0" fill="none" stroke="#a28250" stroke-width="9"/>';
  for(let k=0;k<32;k++) {
    d+=line(pt(k,90),pt(k,k%4===0?101:96),'stroke="#8aa7a8"');
    if(k%8===0){const [x,y]=pt(k,126);d+=ink(x,y+5,k,'class="ql-small" text-anchor="middle"');}
  }
  d+=line([171,158],pt(residue,91),'stroke="#e1eddf" stroke-width="2"')+dot([171,158],5,'fill="#cfddd6"')+
    dot(pt(residue,107),8,'fill="#143033" stroke="#e2f3dc" stroke-width="3"')+
    ink(337,100,'REMOVE THE MASK','class="ql-small"')+
    ink(337,148,v+' − '+product,'class="ql-equation"')+
    ink(337,185,'≡ '+residue+' mod 32','class="ql-equation"')+
    ink(337,229,'0 ↔ bit 0','class="ql-value"')+ink(337,255,'16 ↔ bit 1','class="ql-value-gold"');
  return d;
}

function channel(state) {
  const pair=state.pair, sent=state.exchange, received=state.recovered;
  let d='';
  for (const [x,name,key] of [[104,'Alice',sent?.senderSecret],[496,'Bob',received]]) {
    d+=dot([x,92],33,'fill="#193339" stroke="#395b5e"')+
      '<g stroke="#8ad6c7" fill="none" stroke-width="2.1"><circle cx="'+x+'" cy="83" r="7"/><path d="M'+(x-13)+' 106c0-16 26-16 26 0"/></g>'+
      ink(x,148,name,'text-anchor="middle" class="ql-equation"')+
      ink(x,170,key?'Secret '+shortHex(key).slice(0,8)+'…':'Awaiting secret','text-anchor="middle" class="ql-small"');
  }
  const lane=(y,color,left,active,label)=>{
    const start=left?453:147, end=left?147:453;
    const alpha=active?'1':'.3';
    return '<g opacity="'+alpha+'">'+line([start,y],[end,y],'stroke="'+color+'" stroke-width="1.6" stroke-dasharray="5 5"')+
      '<path d="M'+(end+(left?7:-7))+' '+(y-4)+'l'+(left?-7:7)+' 4 '+(left?7:-7)+' 4" fill="none" stroke="'+color+'" stroke-width="2"/>'+
      ink(300,y-10,label,'text-anchor="middle" class="ql-small"')+'</g>';
  };
  d+=lane(65,teal,true,!!pair,'Bob’s public key')+lane(122,gold,false,!!sent,'Capsule + sealed message');
  if(pair && !sent)d+='<g class="ql-key-packet">'+dot([300,65],5,'fill="'+teal+'"')+'</g>';
  if(sent)d+='<g class="ql-packet"><rect x="289" y="114" width="21" height="15" rx="2" fill="'+gold+'"/><path d="m290 116 10 7 9-7" fill="none" stroke="#54452f" stroke-width="1.2"/></g>';
  d+='<rect x="33" y="194" width="534" height="112" rx="8" fill="#172a31" stroke="#395053"/>';
  const rows = [
    ['PUBLIC KEY',pair ? shortHex(pair.publicKey)+'…   '+pair.publicKey.length+' B' : 'Generated by Bob'],
    ['KEM CAPSULE',sent ? shortHex(sent.kemCiphertext)+'…   '+sent.kemCiphertext.length+' B' : 'Created by Alice'],
    ['AES-GCM',state.packet ? shortHex(state.packet.ct)+'…   '+state.packet.ct.byteLength+' B' : 'Waiting for shared key'],
    [received?'OPENED':'MESSAGE',trimText(received?state.opened:state.message)]
  ];
  rows.forEach(([label,value],i)=>{
    d+=ink(49,217+i*24,label,'class="ql-small-gold"')+
       ink(181,217+i*24,escapeHTML(value),'class="ql-value-bright"');
  });
  return d;
}
function trimText(message) {
  const chars=Array.from(message);
  return chars.length>30?chars.slice(0,29).join('')+'…':chars.join('');
}

function slider(name,label,min,max,value) {
  return '<label class="ql-slider"><span class="ql-control-name">'+label+'</span><output data-value="'+name+'">'+value+'</output>'+
    '<input data-slider="'+name+'" type="range" min="'+min+'" max="'+max+'" value="'+value+'" style="--ql-position:'+100*(value-min)/(max-min)+'%"><span class="ql-scale"><span>'+min+'</span><span>'+max+'</span></span></label>';
}
function choices(name,label,labels,selected) {
  return '<div class="ql-choices" role="group" aria-label="'+label+'"><span class="ql-control-name">'+label+'</span><div class="ql-options">'+
    labels.map((l,i)=>'<button type="button" data-choice="'+name+'" data-index="'+i+'" aria-pressed="'+(selected===i)+'">'+l+'</button>').join('')+'</div></div>';
}
function controls(stage,state,id) {
  switch(stage) {
    case 0:return slider('a','Steps along <i>b</i>₁',-3,3,state.a)+slider('b','Steps along <i>b</i>₂',-2,2,state.b);
    case 1:return slider('noise','First row error <i>e</i>₁',-2,2,state.noise)+'<p class="ql-note">The second error stays at +1. All arithmetic wraps from 31 back to 0.</p>';
    case 2:return choices('mask','Use public rows',['Row 1','Row 2','Both'],state.mask)+choices('bit','Alice’s hidden bit',['0','1'],state.bit);
    case 3:return choices('guess','Predict Bob’s bit',['0','1'],state.guess)+'<p class="ql-note">Read the dial like a clock. Choose the nearer center, 0 or 16.</p>';
    case 4:return '<label class="ql-message-label" for="'+id+'-message">Your message</label><textarea id="'+id+'-message" data-message rows="2" maxlength="240" spellcheck="false" placeholder="Type a short message">'+escapeHTML(state.message)+'</textarea><button class="ql-run" data-act="run" type="button"></button><div class="ql-exchange-note"></div>';
  }
}
function feedback(stage,state) {
  const {t,v,u,residue}=values(state);
  switch(stage) {
    case 0:return 'P = '+state.a+'b₁ '+(state.b<0?'− ':'+ ')+Math.abs(state.b)+'b₂';
    case 1:return 'Public values t = '+pairText(t);
    case 2:return 'Send u = '+pairText(u)+' and v = '+v+'.';
    case 3:return state.guess===null?'Residue = '+residue+' mod 32':state.guess===state.bit?'Correct. '+residue+' is closer to '+(state.bit*16)+' on the dial.':'Try again. Count the shortest path around the circle.';
    case 4:return state.error || (state.phase==='opened'?'Bob reads “'+state.opened+'”':state.phase==='sealed'?'The ciphertext is ready for Bob.':state.phase==='working'?'Computing in your browser…':state.phase==='keys'?'Bob shares his public key with Alice.':'');
  }
}

const detail = [
  '',
  'This toy public key is (A, t), where t = A·s + e modulo 32. ML-KEM uses vectors of polynomials with coefficients modulo 3329, giving many interlocking noisy equations.',
  'This is the one-bit encryption idea inside a KEM. Real ML-KEM encrypts a fresh random 32-byte value, adds noise to both ciphertext parts, compresses them, and derives a shared secret by hashing.',
  'Real decapsulation recovers the random value, derives a candidate key, and re-encrypts to check the capsule. On a mismatch it derives a fallback secret.',
  ''
];
const painters=[lattice,ruler,wrapBit,dial,channel];
let nextId=0;

export function mountLab(root, {onComplete,initialStage=0,onStageChange,onStageComplete}={}) {
  const id='ql-'+(++nextId);
  root.classList.add('ql-host');
  const controller=new AbortController();
  const opts={signal:controller.signal};
  let stage=Math.min(4,Math.max(0,Math.trunc(Number(initialStage))||0));
  let state=defaults(), revision=0;
  const $=selector=>root.querySelector(selector);

  function redraw(previous) {
    const svg=$('.ql-svg');
    const status=feedback(stage,state);
    svg.innerHTML=fieldDefs(id)+'<rect width="600" height="316" fill="url(#'+id+'-paper)"/><ellipse cx="285" cy="160" rx="355" ry="200" fill="url(#'+id+'-haze)"/>'+painters[stage](state,id,previous);
    const caption=$('.ql-result');
    caption.textContent=status;
    caption.hidden=!status;
    root.querySelectorAll('[data-slider]').forEach(input=>{
      const key=input.dataset.slider;
      $('[data-value="'+key+'"]').textContent=state[key];
      input.style.setProperty('--ql-position',100*(state[key]-input.min)/(input.max-input.min)+'%');
    });
    root.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.choice]===Number(b.dataset.index))));
    const next=$('[data-act="next"]');
    next.disabled=(stage===3 && state.guess!==state.bit)||(stage===4 && state.phase!=='opened');
    if(stage===4) {
      const working=state.phase==='working';
      const run=$('[data-act="run"]');
      run.disabled=working||(state.phase==='keys'&&!state.message.trim());
      run.textContent=({ready:'Generate Bob’s keys',keys:'Encrypt as Alice',sealed:'Decrypt as Bob',opened:'New key exchange',working:'Working…'})[state.phase];
      $('.ql-exchange-note').textContent='Live ML-KEM-768 · AES-256-GCM';
    }
  }
  function render() {
    const title=stages[stage];
    root.innerHTML='<div class="ql-lab"><figure class="ql-figure"><div class="ql-figure-head"><span class="ql-figure-title">'+icon+title[1]+'</span><div class="ql-figure-tools"><span>FIG. 0'+(stage+1)+'</span><button type="button" data-act="reset" title="Reset this experiment" aria-label="Reset this experiment">'+resetIcon+'</button></div></div>'+
      '<div class="ql-canvas"><svg viewBox="0 0 600 316" preserveAspectRatio="'+(stage===0?'xMidYMid slice':'xMidYMid meet')+'" class="ql-svg" role="img" aria-label="'+title[1]+'"></svg></div>'+
      '<figcaption class="ql-legend">'+legends[stage].map(([kind,label])=>'<span><i class="ql-mark ql-mark-'+kind+'"></i>'+label+'</span>').join('')+'</figcaption></figure>'+
      '<section class="ql-instructions" aria-labelledby="'+id+'-title"><div class="ql-eyebrow"><span class="ql-accent-bar"></span>STEP 0'+(stage+1)+' / 05</div><h3 id="'+id+'-title" tabindex="-1">'+title[0]+'</h3><p class="ql-description">'+title[2]+'</p>'+
      '<div class="ql-controls">'+controls(stage,state,id)+'</div><p class="ql-result" aria-live="polite"></p>'+(detail[stage]?'<details class="ql-detail"><summary>Inside ML-KEM</summary><p>'+detail[stage]+'</p></details>':'')+'<div class="ql-stage-nav"><div class="ql-dots" aria-label="Experiment steps">'+stages.map(([name],i)=>'<button type="button" data-step="'+i+'" class="'+(i===stage?'is-current':'')+'" aria-current="'+(i===stage?'step':'false')+'" title="'+name+'" aria-label="Step '+(i+1)+', '+name+'"></button>').join('')+'</div>'+
      '<button type="button" class="ql-next" data-act="next">'+(stage===4?'Finish lab':'Next step')+' '+arrow+'</button></div></section></div>';
    redraw();
  }
  function goTo(n,focus=false) {
    if(!Number.isInteger(n)||n<0||n>4) return;
    revision++;
    if(state.phase==='working') state.phase=stablePhase();
    stage=n; render(); onStageChange?.(n);
    if(focus) $('.ql-instructions h3').focus({preventScroll:true});
  }
  function stablePhase() {
    if(state.recovered) return 'opened';
    if(state.packet) return 'sealed';
    return state.pair?'keys':'ready';
  }
  function clearPacket(resetPair=false) {
    revision++;
    if(resetPair) {
      state.pair?.secretKey.fill(0);
      state.pair=null;
    }
    state.exchange?.senderSecret.fill(0);
    state.recovered?.fill(0);
    Object.assign(state,{exchange:null,recovered:null,packet:null,opened:'',error:'',phase:state.pair?'keys':'ready'});
  }
  async function runMessage() {
    if(state.phase==='working') return;
    const previous=state.phase, msg=state.message;
    if(previous==='keys'&&!msg.trim()) return;
    if(previous==='opened') clearPacket(true);
    const version=++revision;
    state.phase='working'; state.error=''; redraw();
    try {
      const subtle=globalThis.crypto?.subtle;
      if(!subtle) throw new Error('Open this lesson over HTTPS or localhost to use browser encryption.');
      if(previous==='ready'||previous==='opened') {
        state.pair=generateKeyPair();
        state.phase='keys';
      } else if(previous==='keys') {
        const sealed=encapsulate(state.pair.publicKey);
        const key=await subtle.importKey('raw',sealed.senderSecret,'AES-GCM',false,['encrypt']);
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const ct=await subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(msg));
        if(version!==revision)return;
        Object.assign(state,{exchange:sealed,packet:{iv,ct},phase:'sealed'});
      } else if(previous==='sealed') {
        const recovered=decapsulate(state.exchange.kemCiphertext,state.pair.secretKey);
        const key=await subtle.importKey('raw',recovered,'AES-GCM',false,['decrypt']);
        const plain=await subtle.decrypt({name:'AES-GCM',iv:state.packet.iv},key,state.packet.ct);
        if(version!==revision)return;
        Object.assign(state,{recovered,opened:new TextDecoder().decode(plain),phase:'opened'});
        onStageComplete?.(4);
      }
    } catch(error) {
      if(version!==revision)return;
      state.phase=stablePhase();
      state.error=error.message||'Unable to run the browser encryption example.';
    }
    redraw();
  }
  root.addEventListener('input',e=>{
    const el=e.target;
    if(el.hasAttribute('data-slider')) {
      const previous=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?null:{a:state.a,b:state.b};
      state[el.dataset.slider]=Number(el.value);
      state.guess=null; redraw(previous);
    } else if(el.hasAttribute('data-message')) {
      clearPacket(); state.message=el.value; redraw();
    }
  },opts);
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn||!root.contains(btn)) return;
    if(btn.hasAttribute('data-step'))return goTo(Number(btn.dataset.step),true);
    if(btn.hasAttribute('data-choice')) {
      const key=btn.dataset.choice;
      if(key!=='guess')state.guess=null;
      state[key]=Number(btn.dataset.index);
      redraw(); return;
    }
    if(btn.dataset.act==='reset') {
      const fresh=defaults();
      if(stage===0) Object.assign(state,{a:fresh.a,b:fresh.b});
      if(stage===1) Object.assign(state,{noise:fresh.noise,guess:null});
      if(stage===2) Object.assign(state,{mask:fresh.mask,bit:fresh.bit,guess:null});
      if(stage===3) state.guess=null;
      if(stage===4) {clearPacket(true); state.message=fresh.message;}
      render(); $('[data-act="reset"]').focus({preventScroll:true}); return;
    }
    if(btn.dataset.act==='next') {
      if(stage<4) {onStageComplete?.(stage);goTo(stage+1,true);}
      else if(state.phase==='opened')onComplete?.();
    }
    if(btn.dataset.act==='run')runMessage();
  },opts);
  render();
  return {goTo, destroy(){clearPacket(true);controller.abort();root.replaceChildren();root.classList.remove('ql-host');}};
}
