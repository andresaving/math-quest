/* Psalter Piano — goal: play from the Trinity Psalter Hymnal with little or no help.
   Curriculum: Astra (ChatGPT) drafted the 22-unit ladder; Claude built the app. Lessons are generated
   fresh on every try, so a retry never repeats the same music. Hymn material is public-domain
   four-part settings, in the hymnal's printed keys. */
(function(){
'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const ST=window.PPStaff, LIB=window.PP_LIB||[], POOL=window.PP_POOL||[];
const LOG='https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse', LOGF='entry.139038487';
const KIDS={cady:{name:'Cady',av:'🎹'},ada:{name:'Ada',av:'🎶'},soren:{name:'Soren',av:'🦕',pre:1}};
const UNITS=[
 [1,'Meet the piano','High and low, black-key groups',4,'🎹'],[2,'Musical alphabet','A to G, middle C, finger numbers',5,'🔤'],
 [3,'First rhythms','Quarter, half and whole notes',5,'🥁'],[4,'Right-hand reading','Treble clef, C to G',8,'🎼'],
 [5,'Left-hand reading','Bass clef, C to G',8,'🎵'],[6,'Grand staff','Both hands take turns, 3/4 time',7,'🎶'],
 [7,'Hymn melody, right hand','Real psalter tunes, five fingers',10,'📖'],[8,'Keeping time','Steady beat with a metronome',7,'⏱️'],
 [9,'Moving positions','Hand shifts and wider notes',10,'🖐️'],[10,'Black keys','Sharps, flats and naturals',8,'♯'],
 [11,'First key signatures','G and F major',10,'🔑'],[12,'Rhythm expansion','Eighths and dotted quarters',10,'🎯'],
 [13,'Extended melody','Thumb-under, whole tunes',12,'🌄'],[14,'Hymn bass, left hand','Whole bass lines',12,'🪨'],
 [15,'Hands together','Both hands at once',10,'🤝'],[16,'Soprano + bass','The tune and the bass together',15,'⛪'],
 [17,'Wider hymn vocabulary','More keys, 6/4 and 3/2',12,'🗝️'],[18,'Two notes in one hand','Thirds to sixths',12,'✌️'],
 [19,'Add the alto','Three voices',15,'🎻'],[20,'Tenor and bass','Left hand in two parts',15,'🎺'],
 [21,'Full four parts','Soprano, alto, tenor, bass',20,'👑'],[22,'Playing from the hymnal','Any hymn, any verse',20,'🏆']];
const READY=7, PASS=0.8;
const GOALS=['I can play the tune','I can play the bass','I can put them together','I can add the harmony','I can play from the hymnal'];
const GOALAT=[7,14,16,19,22];

/* ---------- state ---------- */
const SK='pp1';
let S;try{S=JSON.parse(localStorage.getItem(SK))||{};}catch(e){S={};}
S.kids=S.kids||{};S.input='mic'; // real piano only: the app listens, there are no tap keys
const save=()=>{try{localStorage.setItem(SK,JSON.stringify(S));}catch(e){}};
// default starting units
const START={cady:6,ada:4};
const K=k=>{const x=S.kids[k]=S.kids[k]||{start:START[k]||1,done:{},stars:0,streak:0,last:'',tries:{},hymns:{}};if((x.placed||0)<2&&Object.entries(x.done||{}).every(([d,v])=>!(v>=PASS)||+d.split('.')[0]<(START[k]||1))&&(x.start||1)===1&&(START[k]||1)>1){x.start=START[k];}x.placed=2;return x;};
let kid=null;
function nextLesson(k){const s=K(k);for(const[u,, ,days] of UNITS){if(u<(s.start||1))continue;if(u>READY)return{u,d:1,locked:true};for(let d=1;d<=days;d++)if(!(s.done[u+'.'+d]>=PASS))return{u,d};}return{u:22,d:20,locked:true};}
function unitPct(k,u){const s=K(k),days=UNITS[u-1][3];if(u<(s.start||1))return 1;let n=0;for(let d=1;d<=days;d++)if(s.done[u+'.'+d]>=PASS)n++;return n/days;}
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}

/* ---------- log (same sheet as Math Quest) ---------- */
function post(o){try{const b=new URLSearchParams();b.set(LOGF,JSON.stringify(Object.assign({v:1,app:'piano',kid,date:new Date().toISOString()},o)));
  fetch(LOG,{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}}

/* ---------- sound ---------- */
let LIVE=[],muteUntil=0;const hush=()=>{LIVE.forEach(o=>{try{o.stop(0);}catch(e){}});LIVE=[];};const ac=()=>ear.ctx(); // one sound system for hearing and playing
function tone(m,dur=0.6,when=0,vol=0.22){const a=ac(),t=a.currentTime+when,f=440*Math.pow(2,(m-69)/12);
  [1,2,3,4].forEach((h,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*h;o.type='sine';
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol/(h*h*0.8+0.2),t+0.01);g.gain.exponentialRampToValueAtTime(0.0008,t+dur+0.4);
    o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+0.5);LIVE.push(o);o.onended=()=>{LIVE=LIVE.filter(x=>x!==o);};});}
// a wooden tick, not a beep: the ear only counts sounds that have a pitch, so a tick never counts as a note
function click(when,hi){const a=ac(),t=a.currentTime+when,n=Math.round(a.sampleRate*.012),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  const o=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();o.buffer=b;f.type='highpass';f.frequency.value=hi?3200:1900;g.gain.value=hi?.5:.3;o.connect(f).connect(g).connect(a.destination);o.start(t);LIVE.push(o);o.onended=()=>{LIVE=LIVE.filter(x=>x!==o);};}
function playNotes(notes,bpm=72){const q=60/bpm/4, t0=notes[0][0];notes.forEach(n=>tone(n[2],n[1]*q*0.95,(n[0]-t0)*q));const d=(Math.max(...notes.map(n=>n[0]+n[1]))-t0)*q;mute(d);return d;}
function say(t){if(!kid||!KIDS[kid].pre||S.voice===false||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/Ada/g,'Aid uh'));u.rate=0.95;mute(Math.min(6,t.length*.075));u.onend=()=>{if(LIVE.length===0)muteUntil=Math.min(muteUntil,performance.now()+250);};speechSynthesis.speak(u);}catch(e){}}

/* ---------- input: microphone or touch keys ---------- */
const ear=new Ear();let listeners=[];
function onPlay(cb){cb.since=performance.now();listeners.push(cb);return()=>{listeners=listeners.filter(x=>x!==cb);};}
const mute=sec=>{muteUntil=Math.max(muteUntil,performance.now()+sec*1000+350);};
// judged by when the key was struck, not by when the answer came back
ear.onStrike(st=>{if(st.t<muteUntil)return;listeners.slice().forEach(cb=>{if(st.t>=cb.since)cb(st);});});
ear.onState(s=>{if(/blocked|silent|failed|none/.test(s))post(Object.assign({kind:'ear'},ear.info()));});
function virtualStrike(m){const sc={};sc[m]=1;const st={best:m,conf:9,sc,top:1,echo:false,virtual:true,t:performance.now()};tone(m,0.5);listeners.slice().forEach(cb=>cb(st));}
const heard=(st,m)=>ear.heard(st,m);

/* ---------- keyboard picture ---------- */
const isBlack=m=>[1,3,6,8,10].includes(((m%12)+12)%12);
function keyboard(lo,hi,opts={}){
  const el=document.createElement('div');el.className='kb';const whites=[];for(let m=lo;m<=hi;m++)if(!isBlack(m))whites.push(m);
  const ww=100/whites.length;
  whites.forEach((m,i)=>{const k=document.createElement('div');k.className='w';k.style.left=(i*ww)+'%';k.style.width=ww+'%';k.dataset.m=m;
    if(opts.labels&&(opts.labels===true||opts.labels.includes(m)))k.innerHTML='<span class="lab">'+ST.name(m,0)+(m===60&&opts.mid?'<br><small>middle</small>':'')+'</span>';el.appendChild(k);});
  for(let m=lo;m<=hi;m++)if(isBlack(m)){const i=whites.findIndex(w=>w>m);const k=document.createElement('div');k.className='b';k.style.left=(i*ww-ww*0.32)+'%';k.style.width=(ww*0.64)+'%';k.dataset.m=m;el.appendChild(k);}
  (opts.hl||[]).forEach(m=>{const k=el.querySelector('[data-m="'+m+'"]');if(k)k.classList.add('hl');});
  if(opts.touch){el.querySelectorAll('[data-m]').forEach(k=>k.addEventListener('pointerdown',e=>{e.preventDefault();const m=+k.dataset.m;k.classList.add('ok');setTimeout(()=>k.classList.remove('ok'),180);virtualStrike(m);}));}
  el.mark=(m,c)=>{const k=el.querySelector('[data-m="'+m+'"]');if(!k)return;k.classList.add(c);setTimeout(()=>k.classList.remove(c),500);};
  return el;
}

/* ---------- random helpers (fresh music every try) ---------- */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const CPOS_R=[60,62,64,65,67], CPOS_L=[48,50,52,53,55];
const LETTER_PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function melody(set,len,{steps=true,skips=false,repeats=true}={}){
  // walk through a set of white keys by steps/skips/repeats
  let i=R(0,set.length-1);const out=[set[i]];
  while(out.length<len){const moves=[];if(steps)moves.push(-1,1,-1,1);if(skips)moves.push(-2,2);if(repeats)moves.push(0);
    const ok=moves.map(d=>i+d).filter(j=>j>=0&&j<set.length);i=pick(ok);out.push(set[i]);}
  return out;
}
function rhythmFill(n,ts,kinds,bars){ // n notes -> durations (16ths) filling whole measures
  const ml=ST.measLen(ts);for(let tries=0;tries<2000;tries++){const d=[];let t=0;
    for(let i=0;i<n;i++){const left=ml-(t%ml);const ok=kinds.filter(k=>k<=left);const x=i===n-1?Math.max(...ok):pick(ok);d.push(x);t+=x;}
    if(t%ml===0&&(!bars||t===bars*ml))return d;}
  return new Array(n).fill(4);
}
function seq(ms,ds,fing){let o=0;return ms.map((m,i)=>{const n=[o,ds[i],m,fing?fing(m,i):undefined];o+=ds[i];return n;});}
const fR=m=>CPOS_R.indexOf(m)+1||undefined, fL=m=>5-CPOS_L.indexOf(m)||undefined;

/* ---------- items ---------- */
// key: find a key | name: name the note | play: read & play | tap: clap a rhythm | teach: a card
function kFind(prompt,need,hl){return{t:'key',prompt,need,hl};}
const NEEDS={lo:{lo:1},hi:{hi:1},b2:{pc:[1,3]},b3:{pc:[6,8,10]}};
function letterItem(L,hint){return kFind('Play any '+L,{pc:[LETTER_PC[L]]},hint?[48+LETTER_PC[L],60+LETTER_PC[L],72+LETTER_PC[L]]:null);}
function playItem(notes,o={}){return Object.assign({t:'play',notes,clef:o.clef||'treble',hand:o.hand||'R',ks:0,ts:o.ts||'4/4',pk:0},o);}
function nameItem(m,clef){return{t:'name',m,clef};}
function tapItem(pat,bpm=66,ts='4/4'){return{t:'tap',pat,bpm,ts};}
function teach(h,body,extra={}){return Object.assign({t:'teach',h,body},extra);}

/* ---------- the days (Units 1–7) ---------- */
function hymnPhrases(opt){ // real TPH phrases for Unit 7
  let c=POOL.filter(p=>p.white&&p.span<=4&&p.leap<=opt.leap&&!p.eighth&&p.lo>=57&&p.hi<=79&&p.n.length>=opt.min&&p.n.length<=opt.max&&(opt.dot||!p.dot));
  if(opt.keys)c=c.filter(p=>opt.keys.includes(p.ks));
  return c;
}
function phraseItem(p,o={}){const f=ST.finger(p.n,p.ks,'R');
  return playItem(p.n.map((n,i)=>[n[0],n[1],n[2],o.fing===false&&i>0?undefined:f[i]]),{ks:p.ks,ts:p.ts,pk:p.pk,title:'TPH '+p.tph+' · '+p.title,tune:p.tune,pid:p.tune+'.'+p.i,labels:o.labels});}
function buildDay(u,d){
  const L={u,d,teach:[],warm:[],guided:[],practice:[],boss:[]};
  const mix=(arr,n)=>{const o=[];while(o.length<n)o.push(...shuffle(arr));return o.slice(0,n);};
  if(u===1){
    L.title=['High and low','Two black keys','Three black keys','Black-key boss'][d-1];
    if(d===1){L.teach=[teach('The piano goes low to high','Keys on the LEFT sound low, like a bear. Keys on the RIGHT sound high, like a bird.',{kb:[36,84],hl:[36,38,40,79,81,83]}),teach('Black keys come in groups','Some black keys come in twos. Find a pair of black keys.',{kb:[48,72],hl:[49,51,61,63]})];
      L.warm=[kFind('Play a LOW key (left side)',NEEDS.lo),kFind('Play a HIGH key (right side)',NEEDS.hi)];
      L.guided=[kFind('Play a black key in a group of TWO',NEEDS.b2,[49,51,61,63])];
      L.practice=mix([kFind('Play a LOW key',NEEDS.lo),kFind('Play a HIGH key',NEEDS.hi),kFind('Play a black key in a group of TWO',NEEDS.b2)],6);
      L.boss=mix([kFind('Play a LOW key',NEEDS.lo),kFind('Play a HIGH key',NEEDS.hi),kFind('Black key in a group of TWO',NEEDS.b2)],5);}
    else if(d===2||d===3){const two=d===2;
      L.teach=[teach(two?'Groups of two':'Groups of three',two?'The two black keys look like two friends. Find them all the way up the piano.':'Now find the black keys that come in THREES. They look like three bunk beds.',{kb:[48,72],hl:two?[49,51,61,63]:[54,56,58,66,68,70]})];
      L.warm=[kFind('Play a HIGH key',NEEDS.hi)];L.guided=[kFind(two?'Black key in a group of TWO':'Black key in a group of THREE',two?NEEDS.b2:NEEDS.b3,two?[49,51,61,63]:[54,56,58,66,68,70])];
      const pool=[kFind('Black key in a group of TWO',NEEDS.b2),kFind('Play a LOW key',NEEDS.lo)];if(!two)pool.push(kFind('Black key in a group of THREE',NEEDS.b3),kFind('Black key in a group of THREE',NEEDS.b3));
      L.practice=mix(pool,6);L.boss=mix(pool,5);}
    else{L.teach=[teach('Boss day!','Show what you know: low, high, twos and threes.')];L.warm=[kFind('Play a LOW key',NEEDS.lo)];
      L.practice=mix([kFind('Black key in a group of TWO',NEEDS.b2),kFind('Black key in a group of THREE',NEEDS.b3),kFind('Play a HIGH key',NEEDS.hi)],6);
      L.boss=mix([kFind('Black key in a group of TWO',NEEDS.b2),kFind('Black key in a group of THREE',NEEDS.b3),kFind('Play a LOW key',NEEDS.lo),kFind('Play a HIGH key',NEEDS.hi)],10);}
  }
  else if(u===2){
    const sets=[['C','D','E'],['F','G','A','B'],['C','D','E','F','G','A','B']];
    L.title=['C, D and E','F, G, A and B','All seven letters','Middle C and finger numbers','Alphabet boss'][d-1];
    if(d<=3){const set=sets[d-1];
      L.teach=[d===1?teach('Music uses seven letters','A B C D E F G, then it starts again. C is the white key just LEFT of the two black keys.',{kb:[48,72],hl:[48,60,72],labels:[48,60,72]})
        :d===2?teach('F lives by the three black keys','F is just LEFT of the three black keys. Then G, A, B go up from there.',{kb:[53,71],hl:[53,55,57,59],labels:[53,55,57,59]})
        :teach('All seven','C D E F G A B. Say them as you go up: C D E F G A B C!',{kb:[60,72],labels:true})];
      L.warm=[letterItem(set[0],true)];L.guided=set.map(x=>letterItem(x,true));
      L.practice=mix(set.map(x=>letterItem(x)),7);L.boss=mix(set.map(x=>letterItem(x)),6);}
    else if(d===4){
      L.teach=[teach('Middle C','Middle C is the C in the middle of the piano, right in front of you.',{kb:[48,72],hl:[60],labels:[60],mid:1}),teach('Finger numbers','Thumbs are 1. Pointers are 2. Middle fingers 3, ring 4, pinky 5. Right thumb on middle C: then D is 2, E is 3, F is 4, G is 5.',{kb:[60,67],hl:CPOS_R,labels:CPOS_R})];
      L.warm=[kFind('Play MIDDLE C',{midi:[60]},[60])];
      const fin=[2,3,4,5,1].map(f=>kFind('Right thumb on middle C. Play with finger '+f,{midi:[CPOS_R[f-1]]}));
      L.guided=fin.slice(0,2).map((x,i)=>Object.assign({},x,{hl:[CPOS_R[[1,2][i]]]}));
      L.practice=mix(fin.concat([kFind('Play MIDDLE C',{midi:[60]})]),7);L.boss=mix(fin,5);}
    else{L.teach=[teach('Alphabet boss!','Find each key by its letter.')];L.warm=[kFind('Play MIDDLE C',{midi:[60]})];
      L.practice=mix(sets[2].map(x=>letterItem(x)),7);L.boss=mix(sets[2].map(x=>letterItem(x)),10);}
  }
  else if(u===3){
    const P=[[[4,4,4,4],[4,-4,4,4],[4,4,-4,4],[4,4,4,-4],[-4,4,4,4]],[[8,8],[4,4,8],[8,4,4]],[[16],[8,8],[4,4,-4,4],[8,-8]],[[4,4,8],[12,4],[4,-4,8],[16]],[[4,4,4,4],[8,4,4],[4,-4,8],[12,4],[16]]];
    L.title=['Quarter notes','Half notes','Whole notes and rests','Mix it up','Rhythm boss'][d-1];
    const cards=[teach('A quarter note gets ONE beat','Tap once for each quarter note. Count: 1, 2, 3, 4.',{staff:{notes:seq([71,71,71,71],[4,4,4,4])}}),
      teach('A half note gets TWO beats','Tap once, then hold while you count 2.',{staff:{notes:seq([71,71,71],[8,4,4])}}),
      teach('A whole note gets FOUR beats; a rest means quiet','Tap once and count 1-2-3-4. When you see a rest, don\'t tap.',{staff:{notes:seq([71],[16])}}),
      teach('Mix them up','Quarter = 1 beat, half = 2, whole = 4. Count out loud!'),teach('Rhythm boss!','Tap the big button (or play any piano key) right on the beat.')];
    L.teach=[cards[d-1]];const pats=P[d-1];
    const bar=()=>{const a=pick(pats),b=pick(pats);return a.concat(b);};
    L.warm=[tapItem([4,4,4,4,4,4,4,4])];L.guided=[tapItem(bar())];L.practice=[tapItem(bar()),tapItem(bar()),tapItem(bar())];L.boss=[tapItem(bar()),tapItem(bar()),tapItem(bar()),tapItem(bar()),tapItem(bar())];
  }
  else if(u===4||u===5){
    const R_=u===4, set=R_?CPOS_R:CPOS_L, clef=R_?'treble':'bass', hand=R_?'R':'L', f=R_?fR:fL;
    const sub=[set.slice(0,3),set,set,set,set,set,set,set][d-1];
    L.title=[R_?'C, D, E on the staff':'C, D, E in the bass','Up to G','Steps','Skips','Repeats and half notes','Four-bar melodies','Fewer finger numbers','Reading boss'][d-1];
    if(d===1)L.teach=[teach(R_?'The treble clef':'The bass clef',R_?'Right hand reads the treble staff. Middle C sits on a little line below it. D hangs under the staff, E sits on the bottom line.':'Left hand reads the bass staff. Bass C (an octave below middle C) is in the second space. D on the middle line, E in the third space.',{staff:{clef,notes:seq(set.slice(0,3),[4,4,8]),labels:true,hand}}),teach('Hand position','Put your '+(R_?'right thumb on middle C':'left pinky on the C below middle C')+'. Each finger gets its own key.',{kb:R_?[60,67]:[48,55],hl:set,labels:set})];
    else if(d===2)L.teach=[teach('F and G','Two more notes: F and G. Now all five fingers have a note.',{staff:{clef,notes:seq(set,[4,4,4,4,16]),labels:true,hand}})];
    else if(d===3)L.teach=[teach('Steps','A step goes to the very next note: line to space, or space to line.')];
    else if(d===4)L.teach=[teach('Skips','A skip jumps over one note: line to line, or space to space.')];
    else if(d===5)L.teach=[teach('Repeats','When a note stays on the same line or space, play it again with the same finger.')];
    else L.teach=[teach(d===8?'Reading boss!':'Read it, then play it','Look at the first note, find it, then keep your eyes on the music.')];
    const mk=(len,o)=>{if(d<=2)len=len>4?8:4;/* only quarter notes yet, so whole measures */const ms=melody(sub,len,o);const ds=rhythmFill(len,'4/4',d>=5?[4,8,16]:d>=3?[4,8]:[4],d===6&&len>=8?4:0);return playItem(seq(ms,ds,(m,i)=>d>=7&&i>0?undefined:f(m)),{clef,hand,labels:false});};
    const opt={steps:true,skips:d>=4,repeats:d!==3};
    L.warm=[nameItem(pick(sub),clef),nameItem(pick(sub),clef)];
    L.guided=[Object.assign(mk(4,opt),{labels:true}),Object.assign(mk(4,opt),{labels:true})];
    L.practice=[nameItem(pick(sub),clef),nameItem(pick(sub),clef),mk(d>=6?8:5,opt),mk(d>=6?8:5,opt),mk(d>=6?8:6,opt)];
    L.boss=[nameItem(pick(sub),clef),mk(d>=6?8:6,opt),mk(d>=6?10:6,opt)];
  }
  else if(u===6){
    L.title=['Middle C is shared','Hands take turns','Three-four time','Dotted half notes','Mixed reading','Longer pieces','Grand staff boss'][d-1];
    const ts=d>=3?'3/4':'4/4';
    const cards=[teach('The grand staff','Treble on top for the right hand, bass below for the left. Middle C sits between them on its own little line.',{grand:true,staff:{notes:seq([60],[16])}}),
      teach('Take turns','Right hand plays a bit, then left hand answers. Only one hand moves at a time.'),
      teach('Three beats in a bar','3/4 means three beats in every bar. Count 1-2-3, 1-2-3, like a waltz.'),
      teach('The dot adds half','A dotted half note gets THREE beats. Hold it for 1-2-3.'),teach('Mixed reading','Watch which staff each note is on.'),teach('Longer pieces','Keep going even after a mistake.'),teach('Grand staff boss!','Read both staffs, one hand at a time.')];
    L.teach=[cards[d-1]];
    const mk=len=>{// alternate hands every 2-4 notes
      const ms=[],hand=[];let h=pick(['R','L']);while(ms.length<len){const k=Math.min(len-ms.length,R(2,4));const m=melody(h==='R'?CPOS_R:CPOS_L,k,{skips:d>=4});m.forEach(x=>{ms.push(x);hand.push(h);});h=h==='R'?'L':'R';}
      const ds=rhythmFill(len,ts,d>=4?[4,8,12]:[4,8]);let o=0;const R1=[],L1=[];
      ms.forEach((m,i)=>{const n=[o,ds[i],m,d>=6&&i>0&&hand[i]===hand[i-1]?undefined:(hand[i]==='R'?fR(m):fL(m))];(hand[i]==='R'?R1:L1).push(n);o+=ds[i];});
      return{t:'play',grand:true,parts:[{notes:R1,clef:'treble',hand:'R'},{notes:L1,clef:'bass',hand:'L'}],ts,ks:0,pk:0};};
    L.warm=[nameItem(pick(CPOS_R),'treble'),nameItem(pick(CPOS_L),'bass')];
    L.guided=[Object.assign(mk(6),{labels:true})];L.practice=[mk(6),mk(d>=6?10:8),nameItem(pick(CPOS_L),'bass')];L.boss=[mk(8),mk(d>=6?12:8)];
  }
  else if(u===7){
    L.title=['First psalter phrase','Phrase by phrase','Pickups','Long notes at phrase ends','Ties and holds','Sharps in the key','Flats in the key','Longer phrases','Two phrases in a row','Hymn melody boss'][d-1];
    const cards=[teach('Real psalter tunes!','These melodies are straight from the Trinity Psalter Hymnal. Right hand only. The little numbers tell you which finger.'),
      teach('A phrase is a musical sentence','Each line of a hymn is a phrase. It ends on a longer note, like a breath.'),
      teach('Pickups','Some hymns start before beat 1. That first note is a pickup: it leads into the first full bar.'),
      teach('Phrase endings','Hold the last note of a phrase for its full length before moving on.'),
      teach('Ties','A curved line joining two of the same note means hold it: play once, keep holding.'),
      teach('Sharps in the key','The sharp at the start (♯ on the F line) means every F is F-sharp. These phrases happen to use only white keys, but notice the sign.'),
      teach('Flats in the key','A flat at the start (♭ on the B line) means every B is B-flat. These phrases only use white keys, but read the key signature first.'),
      teach('Longer phrases','Six to eight notes. Read ahead: eyes one note in front of your fingers.'),
      teach('Two phrases in a row','Play one phrase, breathe, play the next.'),teach('Hymn melody boss!','Two phrases you have never seen. Read the first note, find the position, and go.')];
    L.teach=[cards[d-1]];
    const o={leap:d<=2?2:4,min:d<=2?4:5,max:d<=4?6:d<=7?8:10,dot:d>=4,keys:d===6?[1,2]:d===7?[-1,-2,-3]:d<=2?[0,1,-1]:null};
    let c=hymnPhrases(o);if(d===3){const pc=c.filter(p=>p.pk&&(p.pk%ST.measLen(p.ts))!==0);if(pc.length>=6)c=pc;}if(c.length<8)c=hymnPhrases({leap:4,min:4,max:10,dot:true});
    const s=K(kid).hymns, seen=new Set(Object.keys(s));
    const fresh=shuffle(c.filter(p=>!seen.has(p.tune+'.'+p.i))), old=shuffle(c.filter(p=>seen.has(p.tune+'.'+p.i)));
    const take=n=>{const out=[];while(out.length<n&&(fresh.length||old.length))out.push((fresh.length?fresh:old).shift());return out;};
    const b=take(2),g=take(1),pr=take(d>=9?4:3);
    L.warm=[nameItem(pick(CPOS_R),'treble')];
    L.guided=g.map(p=>phraseItem(p,{labels:true}));L.practice=pr.map(p=>phraseItem(p,{fing:d<8}));L.boss=b.map(p=>phraseItem(p,{fing:d<9}));
  }
  return L;
}

/* ---------- screens ---------- */
function h(tag,attrs={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='on')Object.entries(v).forEach(([ev,fn])=>e.addEventListener(ev,fn));else if(k==='html')e.innerHTML=v;else if(v!==false&&v!=null)e.setAttribute(k,v);}kids.flat().forEach(c=>{if(c==null||c===false)return;e.appendChild(typeof c==='string'?document.createTextNode(c.replace(EMO,'')):c);});return e;}
// Oak Tree style: no emoji in the interface (keeps music signs like ♯ ♭ and ✓)
const EMO=/(?:[\u{1F300}-\u{1FAFF}]|[\u2699\u23F1\u2B50\u270C\u25B6\u2328\u23ED])\uFE0F?\s?/gu;
let cleanup=[],GEN=0;function clear(){GEN++;hush();try{speechSynthesis.cancel();}catch(e){}muteUntil=0;cleanup.forEach(f=>{try{f();}catch(e){}});cleanup=[];app.innerHTML='';window.scrollTo(0,0);}
function later(fn,ms){const g=GEN;const id=setTimeout(()=>{if(g===GEN)fn();},ms);cleanup.push(()=>clearTimeout(id));return id;}

function home(){
  clear();kid=null;ear.stop();
  app.append(h('div',{class:'top'},h('h1',{},'Psalter Piano'),h('button',{class:'icon-btn','aria-label':'Grown-up settings',on:{click:settings},html:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'})),
    h('p',{class:'sub',style:'text-align:left;font-size:17px'},'Learn to play the Trinity Psalter Hymnal, one little step a day. Who is playing?'),
    h('div',{class:'kids'},...Object.entries(KIDS).map(([k,v])=>{const n=nextLesson(k);return h('button',{class:'kid',on:{click:()=>{kid=k;map();}}},h('span',{class:'av'},v.av),v.name,h('small',{},n.locked?'All ready lessons done!':'Unit '+n.u+' · Day '+n.d));})),
    h('p',{class:'note',style:'margin-top:16px'},'Pick a name to open lessons and the hymn library.'));
}
function map(){if(window.OAK&&OAK.away(kid))return;
  clear();ear.stop();const s=K(kid),n=nextLesson(kid),U=UNITS[n.u-1];
  const goalOn=GOALAT.map(u=>unitPct(kid,u)>=1);
  app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:()=>{if(qk)location.href='../?kid='+kid;else home();}}},'←'),h('h1',{},KIDS[kid].name),h('span',{class:'pill'},(s.stars||0)+' stars'),h('span',{class:'pill'},(s.streak||0)+'-day streak')),
    h('div',{class:'card'},
      h('div',{class:'tag'},n.locked?'Next up':'Today: unit '+n.u+', day '+n.d),
      h('h2',{style:'font-size:26px;margin:4px 0 2px'},n.locked?'More lessons are on the way':U[1]),
      h('p',{class:'sub',style:'text-align:left;margin:0 0 12px'},n.locked?'Practice psalter tunes in the Hymn library meanwhile.':U[2]),
      n.locked?h('button',{class:'big gold',on:{click:library}},'📖 Hymn library'):h('button',{class:'big gold',on:{click:()=>startLesson(n.u,n.d)}},'▶ Start today\'s lesson'),
      h('div',{class:'goal'},...GOALS.map((g,i)=>h('span',{class:goalOn[i]?'on':''},(goalOn[i]?'✓ ':'')+g)))),
    h('button',{class:'big ghost',style:'margin-top:12px',on:{click:()=>{ear.stop();location.href='../heroes.html?kid='+kid;}}},'Hymnal Heroes'),
    h('div',{class:'grid2',style:'margin-top:12px'},h('button',{class:'big ghost',on:{click:library}},'📖 Hymns'),h('button',{class:'big ghost',on:{click:()=>micCheck(map)}},'🎤 Mic check')),
    h('div',{class:'ladder'},...UNITS.map(([u,t,sub,days,ic])=>{const p=unitPct(kid,u),now=u===n.u&&!n.locked,lock=u>READY||(u>n.u);
      return h('button',{class:'unit'+(p>=1?' done':'')+(now?' now':'')+(lock?' lock':''),disabled:lock?'':false,'aria-label':'Unit '+u+' '+t,on:{click:()=>{if(!lock)unitDays(u);}}},
        h('span',{class:'n'},p>=1?'✓':String(u)),h('span',{class:'t'},h('b',{},t),h('span',{},u>READY?'Coming soon: '+sub:sub+', '+days+' days'),h('div',{class:'bar'},h('i',{style:'width:'+Math.round(p*100)+'%'}))));})));
}
function unitDays(u){
  clear();ear.stop();const U=UNITS[u-1],s=K(kid);
  app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:map}},'←'),h('h1',{},U[4]+' '+U[1])),
    h('div',{class:'ladder'},...Array.from({length:U[3]},(_,i)=>{const d=i+1,sc=(s.best||{})[u+'.'+d]!=null?s.best[u+'.'+d]:s.done[u+'.'+d],open=d===1||s.done[u+'.'+(d-1)]>=PASS||u<(s.start||1);
      return h('button',{class:'unit'+(s.done[u+'.'+d]>=PASS?' done':'')+(open?'':' lock'),disabled:open?false:'',on:{click:()=>open&&startLesson(u,d)}},h('span',{class:'n'},s.done[u+'.'+d]>=PASS?'✓':String(d)),h('span',{class:'t'},h('b',{},'Day '+d),h('span',{},sc!=null?'Best '+Math.round(sc*100)+'%':open?'Ready':'Locked')));})));
}
function settings(){
  const m=h('div',{class:'modal',role:'dialog','aria-label':'Grown-up settings'});
  const close=()=>m.remove();
  const kidSel=h('select',{style:'font:inherit;padding:10px;border-radius:12px;width:100%'},...Object.entries(KIDS).map(([k,v])=>h('option',{value:k},v.name)));
  const unitSel=h('select',{style:'font:inherit;padding:10px;border-radius:12px;width:100%'},...UNITS.slice(0,READY).map(u=>h('option',{value:u[0]},'Start at Unit '+u[0]+': '+u[1])));
  kidSel.onchange=()=>{unitSel.value=K(kidSel.value).start||1;};kidSel.value=kid||'cady';kidSel.onchange();
  m.append(h('div',{class:'card'},h('h2',{},'Grown-ups'),
    h('p',{class:'sub',style:'text-align:left'},'Placement: kids who already read music can skip ahead.'),kidSel,h('div',{style:'height:8px'}),unitSel,
    h('div',{style:'height:10px'}),h('button',{class:'big',on:{click:()=>{K(kidSel.value).start=+unitSel.value;save();close();kid?map():home();}}},'Save placement'),
    h('p',{class:'note'},'Kids play on the real piano. The app listens through the microphone.'),
    h('div',{class:'seg'},h('button',{class:S.voice!==false?'on':'',on:{click:()=>{S.voice=true;save();close();}}},'🔊 Voice for Soren'),h('button',{class:S.voice===false?'on':'',on:{click:()=>{S.voice=false;save();close();}}},'🔇 No voice')),
    h('button',{class:'big ghost',on:{click:close}},'Close')));
  document.body.append(m);
}
const earSoon=()=>Promise.race([ensureEar(),new Promise(r=>setTimeout(r,2500))]); // never hold the page back while the iPad waits for an answer
async function ensureEar(){if(ear.on)return true;try{return await ear.start();}catch(e){return false;}} // earBar says what is wrong, where the child is looking
function micCheck(back){
  clear();
  const msg=h('div',{class:'fb','aria-live':'polite'},ear.on?'Play any key.':'Tap the button, then play any key.');let told=0;
  app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:back}},'←'),h('h1',{},'Mic check')),
    h('div',{class:'card',style:'text-align:center'},h('p',{class:'prompt'},'Can I hear your piano?'),
      h('button',{class:'big gold',on:{click:async()=>{if(await ear.renew().catch(()=>false))msg.textContent='Play any key.';}}},'Let me listen'),
      earBar(),msg,
      h('p',{class:'note'},'Put the iPad on the music stand, with the piano turned up to a normal loudness. Play one key at a time.')));
  const off=onPlay(st=>{if(st.conf<1.15)return;msg.className='fb ok';msg.textContent='I heard '+ST.name(st.best,0)+(Math.floor(st.best/12)-1)+'!';if(++told===5)post(Object.assign({kind:'ear',note:st.best},ear.info()));});
  cleanup.push(off);
}

/* ---------- lesson player ---------- */
let LS=null;
async function startLesson(u,d){
  const g=GEN,who=kid;await earSoon();if(g!==GEN||who!==kid||!kid)return;
  const day=buildDay(u,d);const steps=[];
  day.teach.forEach(x=>steps.push({sec:'teach',it:x}));
  day.warm.forEach(x=>steps.push({sec:'warm',it:x}));day.guided.forEach(x=>steps.push({sec:'guided',it:Object.assign({hint:true},x)}));
  day.practice.forEach(x=>steps.push({sec:'practice',it:x}));day.boss.forEach(x=>steps.push({sec:'boss',it:x}));
  LS={u,d,title:day.title,steps,i:0,right:0,total:0,t0:Date.now(),misses:[]};
  K(kid).tries[u+'.'+d]=(K(kid).tries[u+'.'+d]||0)+1;save();
  step();
}
const SECNAME={teach:'Learn',warm:'Warm-up',guided:'Together',practice:'On my own',boss:'Boss battle'};
function step(){
  clear();if(LS.i>=LS.steps.length)return finish();
  const{sec,it}=LS.steps[LS.i];const scored=sec==='practice'||sec==='boss';
  const fb=h('div',{class:'fb','aria-live':'assertive'}),body=h('div');
  app.append(h('div',{class:'lhead'},h('button',{class:'icon-btn','aria-label':'Quit lesson',on:{click:()=>{if(confirm('Stop this lesson?'))map();}}},'✕'),h('div',{class:'prog'},h('i',{style:'width:'+Math.round(LS.i/LS.steps.length*100)+'%'})),h('span',{class:'tag'},SECNAME[sec])),body,fb);
  const next=()=>{LS.i++;step();};
  const result=(right,total,extra={})=>{if(scored){LS.right+=right;LS.total+=total;}post(Object.assign({kind:'piano',unit:LS.u,day:LS.d,part:sec,item:it.t,right,of:total},extra));};
  RUN[it.t](it,body,fb,{next,result,scored,sec});
}
function earBar(){const lv=h('i'),t=h('span'),mt=h('div',{class:'meter'},lv),fix=h('button',{class:'earfix',on:{click:()=>{ear.renew().catch(()=>{});}}},'Listen again'),help=h('div',{class:'note','aria-live':'polite'}),el=h('div',{},h('div',{class:'ear'},t,mt,fix),help);
  let at=0;const show=()=>{at=performance.now();const w=Ear.words(ear.state);t.textContent=w.t;help.textContent=w.help;help.style.display=w.help?'':'none';fix.style.display=w.fix?'':'none';mt.style.display=ear.state==='on'?'':'none';};
  show();const off=ear.onState(show),iv=setInterval(()=>{if(ear.state==='starting'&&performance.now()-at>6000)fix.style.display='';lv.style.width=Math.round(ear.meter()*100)+'%';},80);cleanup.push(off,()=>clearInterval(iv));return el;}
const RUN={
  teach(it,body,fb,{next}){
    const c=h('div',{class:'card teach'},h('h2',{style:'font-size:26px'},it.h),h('p',{},it.body));
    if(it.kb){c.append(keyboard(it.kb[0],it.kb[1],{hl:it.hl,labels:it.labels,mid:it.mid}));}
    if(it.staff){const m=h('div',{class:'music'});c.append(m);requestAnimationFrame(()=>ST.draw(m,{grand:it.grand,clef:it.staff.clef||'treble',ks:0,ts:'4/4',parts:[{notes:it.staff.notes,clef:it.staff.clef||'treble',hand:it.staff.hand||'R'}],labels:it.staff.labels,width:Math.min(m.clientWidth||360,620),showTime:false,mw:90}));
      c.append(h('button',{class:'big ghost',on:{click:()=>playNotes(it.staff.notes,80)}},'🔊 Listen'));}
    body.append(c,h('div',{class:'foot'},h('button',{class:'big',on:{click:next}},'Got it →')));say(it.h+'. '+it.body);
  },
  key(it,body,fb,{next,result,scored}){
    const kb=keyboard(48,84,{hl:it.hint||!scored?it.hl:null});const showMap=it.hint||!scored;if(!showMap)kb.style.display='none';
    body.append(h('p',{class:'prompt'},it.prompt),h('p',{class:'note'},'Play it on your piano.'),h('div',{class:'card'},kb,earBar()));say(it.prompt);
    let miss=0,done=false;
    const ok=st=>{const m=st.best,n=it.need;if(n.lo)return m<=55;if(n.hi)return m>=72;if(n.pc)return n.pc.includes(((m%12)+12)%12);if(n.midi)return n.midi.some(x=>heard(st,x)==='yes');return false;};
    const off=onPlay(st=>{if(done||ear.ring(st))return;const good=ok(st);if(!good&&it.need.midi&&it.need.midi.some(x=>heard(st,x)==='unclear'))return;
      if(good&&(st.conf>=1.08||st.virtual)){done=true;kb.mark(st.best,'ok');fb.className='fb ok';fb.textContent=pick(['Yes! ','Got it! ','Nice! '])+'✓';result(miss?0:1,1);later(next,800);}
      else if(!good&&ear.sure(st)){miss++;kb.mark(st.best,'bad');fb.className='fb bad';fb.textContent='Not that one, try again';
        if(miss>=2&&it.hl){kb.style.display='';it.hl.forEach(m=>{const k=kb.querySelector('[data-m="'+m+'"]');if(k)k.classList.add('hl');});}}});
    cleanup.push(off);
  },
  name(it,body,fb,{next,result}){
    const m=h('div',{class:'music'});body.append(h('p',{class:'prompt'},'What note is this?'),m);
    requestAnimationFrame(()=>ST.draw(m,{clef:it.clef,ks:0,ts:'4/4',parts:[{notes:[[0,16,it.m]],clef:it.clef}],width:Math.min(m.clientWidth||300,360),showTime:false,mw:120}));
    const ans=ST.name(it.m,0);let miss=0,done=false;
    const row=h('div',{class:'letters'},...'CDEFGAB'.split('').map(L=>h('button',{'aria-label':'Note '+L,on:{click:e=>{if(done)return;if(L===ans){done=true;e.target.classList.add('ok');fb.className='fb ok';fb.textContent='Yes, it\'s '+L+'!';result(miss?0:1,1,{ans:L});later(next,800);}else{miss++;e.target.classList.add('bad');fb.className='fb bad';fb.textContent=miss>=2?'Hint: count up from '+(it.clef==='bass'?'the C in the second space':'middle C')+'.':'Try again';}}}},L)));
    body.append(row);say('What note is this?');
  },
  play(it,body,fb,{next,result,scored}){
    // events: groups of notes starting together
    const parts=it.parts||[{notes:it.notes,clef:it.clef,hand:it.hand}];
    const ev=[];parts.forEach((p,pi)=>p.notes.forEach((n,ni)=>{let e=ev.find(x=>x.o===n[0]);if(!e){e={o:n[0],ns:[]};ev.push(e);}e.ns.push({pi,ni,m:n[2]});}));ev.sort((a,b)=>a.o-b.o);
    if(!ev.length){body.append(h('p',{class:'prompt'},'Rest: this hand waits here'));later(next,1400);return;}
    const marks={};let i=0,miss=0,right=0,firstTry=true,done=false;
    const m=h('div',{class:'music'});
    const all=parts.flatMap(p=>p.notes.map(n=>n[2])), lo=Math.min(...all), hi=Math.max(...all);
    const kLo=lo-(lo%12)-(lo%12<2?0:0), kHi=Math.max(kLo+12,hi+((12-hi%12)%12)+(isBlack(hi)?1:0));const kb=keyboard(kLo,kHi,{labels:it.hint?[kLo]:null}); // never shown: they read the staff and play the real piano
    const title=it.title?h('div',{class:'tag',style:'text-align:center;margin-bottom:6px'},it.title):null;
    body.append(...[h('p',{class:'prompt'},it.hint?'Play along. The blue note is next.':'Read it and play it'),title,m,earBar(),
      h('div',{class:'foot'},h('button',{class:'big ghost',on:{click:()=>playNotes(parts.flatMap(p=>p.notes).sort((a,b)=>a[0]-b[0]),76)}},'🔊 Listen'),h('button',{class:'big ghost',on:{click:()=>{if(!done){miss++;firstTry=false;advance(false);}}}},'Skip note ⏭'))].filter(Boolean));
    const render=()=>{ST.draw(m,{grand:it.grand,clef:it.clef||parts[0].clef,ks:it.ks||0,ts:it.ts||'4/4',pk:it.pk||0,parts,labels:it.labels||it.hint,width:Math.min(m.clientWidth||360,860),marks,cur:i<ev.length?{p:ev[i].ns[0].pi,i:ev[i].ns[0].ni}:null});
      kb.querySelectorAll('.hl').forEach(k=>k.classList.remove('hl'));if((it.hint||miss>=2)&&i<ev.length&&!firstTry||it.hint&&i<ev.length)ev[i].ns.forEach(n=>{const k=kb.querySelector('[data-m="'+n.m+'"]');if(k)k.classList.add('hl');});};
    requestAnimationFrame(render);say(it.hint?'Play along. The blue note is next.':'Read it and play it');
    const advance=(good)=>{held=[];const e=ev[i];e.ns.forEach(n=>marks[n.pi+'.'+n.ni]=good&&firstTry?'ok':good?'oct':'bad');if(good&&firstTry)right++;i++;firstTry=true;
      if(i>=ev.length){done=true;const sc=right/ev.length;fb.className='fb '+(sc>=PASS?'ok':'bad');fb.textContent=right+' of '+ev.length+' right first try'+(sc>=PASS?' 🎉':'');result(right,ev.length,{title:it.title||'',tune:it.tune||''});
        if(it.pid&&scored&&sc>=PASS){K(kid).hymns[it.pid]=1;save();}
        render();later(next,1500);return;}
      render();};
    let held=[];
    const off=onPlay(st=>{if(done)return;const e=ev[i];
      if(e.ns.length===1){let r=heard(st,e.ns[0].m);
        if(r==='no'&&i>0&&i+1<ev.length&&ev[i+1].ns.length===1&&ev[i-1].ns[0].m===e.ns[0].m&&heard(st,ev[i+1].ns[0].m)==='yes'){firstTry=false;advance(false);r='yes';}
        if(r==='yes'||r==='oct'){kb.mark(e.ns[0].m,'ok');if(r==='oct'){firstTry=false;fb.className='fb bad';fb.textContent='Right letter, wrong spot: use the key by the blue one';}else{fb.textContent='';}advance(true);}
        else if(r==='no'){firstTry=false;miss++;kb.mark(st.best,'bad');fb.className='fb bad';fb.textContent='Oops, find '+ST.name(e.ns[0].m,it.ks||0);render();}}
      else{ // several notes at once
        let ok;if(st.virtual){held=held.filter(x=>performance.now()-x.t<900);held.push({m:st.best,t:performance.now()});ok=e.ns.every(n=>held.some(x=>x.m===n.m));if(ok)held=[];else if(!e.ns.some(n=>n.m===st.best)){firstTry=false;}}
        else{const now=st.t,ms=e.ns.map(n=>n.m),c=ear.check4(st,ms);held=held.filter(x=>now-x.t<900);ms.forEach((m,k)=>{if(c.each[k]||heard(st,m)==='yes')held.push({m,t:now});}); // a rolled chord counts
          ok=ms.every(m=>held.some(x=>x.m===m));if(ok)held=[];else if(ear.sure(st)&&ms.every(m=>heard(st,m)==='no'))firstTry=false;}
        if(ok){fb.textContent='';advance(true);}}});
    cleanup.push(off);
  },
  tap(it,body,fb,{next,result}){
    const notes=[];let o=0;it.pat.forEach(d=>{if(d>0)notes.push([o,d,71]);o+=Math.abs(d);});
    const total=o, beat=60/it.bpm, q=beat/4;
    const m=h('div',{class:'music'}),beats=h('div',{class:'beats'},h('i'),h('i'),h('i'),h('i'));
    const pad=h('button',{class:'tap','aria-label':'Tap'},'TAP');
    body.append(h('p',{class:'prompt'},'Tap the rhythm'),m,beats,pad,h('div',{class:'foot'},h('button',{class:'big gold',id:'go'},'▶ Count me in')),earBar());
    requestAnimationFrame(()=>ST.draw(m,{clef:'treble',ks:0,ts:it.ts,fill:true,end:total,parts:[{notes:it.pat.reduce((a,d)=>{const s=a.o;a.o+=Math.abs(d);if(d>0)a.n.push([s,d,71]);return a;},{o:0,n:[]}).n,clef:'treble',stem:-1}],width:Math.min(m.clientWidth||360,620),showTime:true}));
    let t0=null,taps=[],done=false,broke=false;cleanup.push(ear.onState(s=>{if(t0!==null&&s==='asleep')broke=true;}));
    const tapNow=t=>{if(t0===null||done)return;const at=(t||performance.now())-t0;if(at<-beat*400)return;taps.push(at);pad.classList.add('hit');setTimeout(()=>pad.classList.remove('hit'),90);};
    pad.addEventListener('pointerdown',e=>{e.preventDefault();tapNow();});
    const off=onPlay(st=>{if(!ear.ring(st))tapNow(st.t);});cleanup.push(off);
    $('#go').addEventListener('click',()=>{$('#go').disabled=true;ac();const n=parseInt(it.ts);for(let b=0;b<n;b++){click(b*beat,b===0);later(()=>{beats.querySelectorAll('i').forEach((x,j)=>x.classList.toggle('on',j<=b));},b*beat*1000);}
      for(let b=0;b<total/4;b++)click(n*beat+b*beat,b%n===0);
      t0=performance.now()+n*beat*1000;
      later(()=>{if(broke||ac().state!=='running')return step();   // the sound stopped (a call, the lock button): that round does not count
        done=true;const tol=beat*0.3*1000;let right=0;const used=new Set();
        notes.forEach(nn=>{const at=nn[0]*q*1000;const k=taps.findIndex((t,j)=>!used.has(j)&&Math.abs(t-at)<=tol);if(k>=0){used.add(k);right++;}});
        const extra=taps.length-used.size;if(extra>1)right=Math.max(0,right-(extra-1));
        fb.className='fb '+(right/notes.length>=PASS?'ok':'bad');fb.textContent=right+' of '+notes.length+' on the beat';result(right,notes.length);later(next,1500);},(n*beat+total*q+beat*0.6)*1000);});
    say('Tap the rhythm. Press count me in.');
  }
};
function finish(){
  clear();ear.stop();const pct=LS.total?LS.right/LS.total:0, pass=LS.total>0&&pct>=PASS, s=K(kid), key=LS.u+'.'+LS.d;
  const stars=pass?(pct>=0.95?3:pct>=0.88?2:1):0;
  s.best=s.best||{};s.best[key]=Math.max(s.best[key]||0,pct);
  if(pass){s.done[key]=Math.max(s.done[key]||0,pct);s.stars=(s.stars||0)+stars;}
  if(s.last!==today()){const y=new Date();y.setDate(y.getDate()-1);s.streak=s.last===(y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate())?(s.streak||0)+1:1;s.last=today();}
  try{if(window.OAK)OAK.finish(kid,'piano',{pass,pct});}catch(e){}
  save();post({kind:'pianoDone',unit:LS.u,day:LS.d,title:LS.title,right:LS.right,of:LS.total,pct:Math.round(pct*100),passed:pass,ear:ear.info(),mins:Math.round((Date.now()-LS.t0)/6e4),tries:s.tries[key]});
  app.append(h('div',{class:'card done-card'},h('div',{class:'tag'},'Unit '+LS.u+', day '+LS.d),h('h2',{style:'font-size:28px'},LS.title),
    h('div',{class:'score'},Math.round(pct*100)+'%'),h('div',{class:'stars','aria-label':stars+' stars'},'★'.repeat(stars)+'☆'.repeat(3-stars)),
    h('p',{class:'sub'},pass?'You passed! Tomorrow: the next day.':'Almost! You need 80%. Try again: you\'ll get new music.'),
    h('div',{class:'foot'},pass?null:h('button',{class:'big gold',on:{click:()=>startLesson(LS.u,LS.d)}},'↻ Try again'),h('button',{class:'big'+(pass?' gold':' ghost'),on:{click:()=>pass?location.href='../?kid='+encodeURIComponent(kid):map()}},pass?'Back to my school':'Later'))));
  say(pass?'You passed! Great job.':'Almost! Try again with new music.');
}

/* ---------- hymn library ---------- */
const nice=s=>String(s||'').replace(/'S\b/g,"'s");
const tphNum=t=>{const m=String(t.tph[0]).match(/(\d+)([A-Z]?)/);return m?(+m[1])*10+(m[2]?m[2].charCodeAt(0)-64:0):9999;};
function level(t){const s=t.st;let p=0;p+=s.srange>9?1:0;p+=s.acc>=2?1:0;p+=s.acc>=4?1:0;p+=s.eighth?1:0;p+=s.dotted?1:0;p+=s.leaps>4?1:0;return p<=1?['Easier','#d8f5e6']:p<=3?['Medium','#fff0cc']:['Harder','#ffd9d0'];}
function library(){
  if(!kid)return home();clear();ear.stop();
  const list=h('div',{class:'list'}),q=h('input',{type:'search',placeholder:'Search by number or title (e.g. 100 or Abide)','aria-label':'Search hymns'});
  const sorted=LIB.slice().sort((a,b)=>tphNum(a)-tphNum(b));
  const fill=()=>{const v=q.value.trim().toLowerCase();list.innerHTML='';
    sorted.filter(t=>!v||t.tph.some(n=>String(n).toLowerCase().startsWith(v))||t.title.toLowerCase().includes(v)||t.tune.toLowerCase().includes(v)).slice(0,120).forEach(t=>{const[lv,c]=level(t);
      list.append(h('button',{class:'hymn',on:{click:()=>hymn(t)}},h('span',{class:'no'},t.tph.slice(0,2).join(', ')),h('span',{class:'tt'},h('b',{},t.title),h('span',{},nice(t.tune)+(K(kid).hymns['lib.'+t.id]?' · ✓ played':''))),h('span',{class:'lvl',style:'background:'+c},lv)));});};
  q.addEventListener('input',fill);
  app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:()=>kid?map():home()}},'←'),h('h1',{},'Hymn library')),
    h('p',{class:'sub',style:'text-align:left'},LIB.length+' psalms and hymns with public-domain music, in the hymnal\'s keys. Open your Trinity Psalter Hymnal to the same number for the words.'),q,list);
  fill();
}
function phrasesOf(notes,ts){const ml=ST.measLen(ts);const out=[];let cur=[];
  notes.forEach((n,i)=>{cur.push(i);const nx=notes[i+1];const longish=n[1]>=Math.min(8,ml/2)||(nx&&nx[0]-(n[0]+n[1])>0);if(longish&&cur.length>=4){out.push(cur);cur=[];}});
  if(cur.length){if(cur.length<3&&out.length)out[out.length-1].push(...cur);else out.push(cur);}return out;}
let HY=null;
function hymn(t,part='S',ph=0){
  clear();const parts={S:'Tune',B:'Bass',SB:'Tune+Bass',SAB:'+Alto',SATB:'All 4'};
  const phr=phrasesOf(t.S,t.ts), idx=phr[Math.min(ph,phr.length-1)], o0=ph>0?t.S[idx[0]][0]:0, o1=ph<phr.length-1?t.S[phr[ph+1][0]][0]:1e9;   // the bass may move while the tune rests
  const inR=n=>n[0]>=o0&&n[0]<o1;
  const fS=ST.finger(t.S,t.ks,'R'), fB=ST.finger(t.B,t.ks,'L');
  const mk={S:[{notes:t.S.map((n,i)=>[...n,fS[i]]).filter(inR),clef:'treble',hand:'R'}],B:[{notes:t.B.map((n,i)=>[...n,fB[i]]).filter(inR),clef:'bass',hand:'L'}],
    SB:[{notes:t.S.filter(inR),clef:'treble',stem:1,hand:'R'},{notes:t.B.filter(inR),clef:'bass',stem:-1,hand:'L'}],
    SAB:t.A?[{notes:t.S.filter(inR),clef:'treble',stem:1,hand:'R'},{notes:t.A.filter(inR),clef:'treble',stem:-1,hand:'R'},{notes:t.B.filter(inR),clef:'bass',stem:-1,hand:'L'}]:null,
    SATB:t.A?[{notes:t.S.filter(inR),clef:'treble',stem:1,hand:'R'},{notes:t.A.filter(inR),clef:'treble',stem:-1,hand:'R'},{notes:t.T.filter(inR),clef:'bass',stem:1,hand:'L'},{notes:t.B.filter(inR),clef:'bass',stem:-1,hand:'L'}]:null};
  const it=part==='S'||part==='B'?{t:'play',parts:mk[part],clef:part==='S'?'treble':'bass',ks:t.ks,ts:t.ts,pk:t.pk,title:'TPH '+t.tph.join(', ')+' · phrase '+(ph+1)+' of '+phr.length}:{t:'play',grand:true,parts:mk[part],ks:t.ks,ts:t.ts,pk:t.pk,title:'TPH '+t.tph.join(', ')+' · phrase '+(ph+1)+' of '+phr.length};
  const seg=h('div',{class:'seg'},...Object.entries(parts).map(([k,v])=>h('button',{class:k===part?'on':'',disabled:mk[k]?false:'',on:{click:()=>hymn(t,k,ph)}},v)));
  const body=h('div'),fb=h('div',{class:'fb'});
  app.append(...[h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:library}},'←'),h('h1',{style:'font-size:20px'},t.title)),
    h('div',{class:'tag'},'TPH '+t.tph.join(', ')+' · '+nice(t.tune)+(t.by?' · '+t.by:'')),seg,body,fb,
    h('div',{class:'foot'},h('button',{class:'big ghost',disabled:ph>0?false:'',on:{click:()=>hymn(t,part,ph-1)}},'← Phrase'),h('button',{class:'big ghost',disabled:ph<phr.length-1?false:'',on:{click:()=>hymn(t,part,ph+1)}},'Phrase →')),
    part.length>2?h('p',{class:'note'},'Several notes at once are harder for the microphone to hear. A quiet room helps; Skip note if it gets stuck.'):null,h('p',{class:'note'},'Tune = right hand · Bass = left hand')].filter(Boolean));
  const g=GEN;HY=HY&&HY.id===t.id&&HY.part===part&&HY.kid===kid?HY:{id:t.id,part,kid,ok:{}};if(mk[part]&&mk[part].every(p=>!p.notes.length))HY.ok[ph]=1;   // this hand only rests here
  const fin=()=>{if(phr.every((_,j)=>HY.ok[j])){K(kid).hymns['lib.'+t.id]=1;save();return true;}return false;};
  earSoon().then(()=>{if(g!==GEN)return;RUN.play(it,body,fb,{scored:false,next:()=>{if(ph<phr.length-1)hymn(t,part,ph+1);else if(ear.stop(),fin()){fb.className='fb ok';fb.textContent='You played the whole '+(part==='S'?'tune':'piece')+'! 🎉';}else{fb.className='fb';fb.textContent='Last phrase done. Play every phrase well (80%) to finish the hymn.';}},result:(r,n)=>{if(n&&r/n>=PASS){HY.ok[ph]=1;if(ph<phr.length-1&&fin()){fb.className='fb ok';fb.textContent='Every phrase done: you played the whole hymn! 🎉';}}post({kind:'pianoHymn',tune:t.id,tph:t.tph[0],part,phrase:ph+1,right:r,of:n});}});});
}

const qk=new URLSearchParams(location.search).get('kid');
window.PP={ear,click,buildDay,K,S,save,startLesson,library,hymn,map,home,virtualStrike,get LS(){return LS;},set kid(v){kid=v;},get kid(){return kid;}};
if(qk&&KIDS[qk]){kid=qk;map();}else home();
})();
