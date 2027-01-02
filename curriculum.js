/* OAK TREE curriculum: Reading (the family's own books), Science and History (lessons in lessons.js).
   Built from the family bookshelf (vault: OBSIDIAN ORTIZ/Homeschool/Bookshelf.md). No book text is copied here:
   only titles, authors and chapter counts. ch:0 = count not set; a grown-up marks the book finished. */
(function(){
'use strict';
const U=window.SCHOOL_APP,{ico,h,clear,sheet,say,holdBtn,pwBtn,finished,tone,app,KIDS}=U;
/* Sherlock Holmes (Andres 2027-01-02). Each part stops before Holmes explains, and she writes her own guess before reading on.
   The first two stories are in The Adventures of Sherlock Holmes, the third in The Memoirs of Sherlock Holmes. */
const HOLMES={t:'Sherlock Holmes: Three Mysteries',a:'Arthur Conan Doyle',q:'sherlock-holmes',ch:8,
  names:['The Red-Headed League, part 1','The Red-Headed League, part 2','The Red-Headed League, part 3','The Blue Carbuncle, part 1','The Blue Carbuncle, part 2','Silver Blaze, part 1','Silver Blaze, part 2','Silver Blaze, part 3'],
  stops:['Start the story. Stop when the notice on the office door says the League is finished.','Start where you stopped. Stop when Watson agrees to come to Baker Street at ten. Don\'t read on!','Now read to the end and see if you were right.',
    'Start the story. Stop when shouting breaks out at the goose stall. Don\'t read on!','Now read to the end and see if you were right.',
    'Start the story. Stop when the train ride is over and they reach Tavistock.','Start where you stopped. Stop when Holmes talks about the dog in the night. Don\'t read on!','Now read to the end and see if you were right.'],
  asks:['What is strange about Mr. Wilson\'s job? Tell what you noticed.','What is Spaulding really up to? Give your three best clues.','What did Holmes notice that you missed?',
    'How did the stone get inside the goose? Give your three best clues.','Was Holmes right to do what he did with the thief? Tell why.',
    'What do you know so far about the night the horse disappeared?','Who took the horse out that night? Give your three best clues.','What did Holmes notice that you missed?']};
const READING={
 cady:{mode:'self',books:[
  {t:'On the Edge of the Dark Sea of Darkness',a:'Andrew Peterson',q:'wingfeather-1',ch:0,finale:[[46,47,49,50],[35,37,38,39]]},
  /* the copy with the Memoria Press student guide. No finish date: she is still in the book before it (Andres 2026-12-30) */
  {t:'Dangerous Journey',a:'The Story of Pilgrim\'s Progress, arranged by Oliver Hunkin',q:'dangerous-journey',ch:9,guide:1,
    names:['The Slough of Despond','The Interpreter\'s House','The Hill Difficulty','The Fight with Apollyon','The Valley of the Shadow of Death','Vanity Fair','Doubting Castle','The Dark River','Christiana\'s Story']},
  HOLMES,
  {t:'The Hobbit',a:'J. R. R. Tolkien',q:'the-hobbit',ch:19},
  {t:'Caddie Woodlawn',a:'Carol Ryrie Brink',ch:24},
  {t:'Misty of Chincoteague',a:'Marguerite Henry',ch:0},
  {t:'Strawberry Girl',a:'Lois Lenski',ch:0},
  {t:'The Secret Garden',a:'Frances Hodgson Burnett',ch:27},
  {t:'A Wrinkle in Time',a:'Madeleine L\'Engle',ch:12}]},
 ada:{mode:'aloud',books:[
  {t:'Farmer Boy',a:'Laura Ingalls Wilder',q:'farmer-boy',ch:29},
  HOLMES,
  {t:'Little House on the Prairie',a:'Laura Ingalls Wilder',ch:26},
  {t:'Stuart Little',a:'E. B. White',ch:15},
  {t:'On the Banks of Plum Creek',a:'Laura Ingalls Wilder',ch:41},
  {t:'A Bear Called Paddington',a:'Michael Bond',ch:8}]},
 soren:{mode:'aloud',books:[
  {t:'Billy and Blaze',a:'C. W. Anderson',ch:3,unit:'reading'},
  {t:'Blueberries for Sal',a:'Robert McCloskey',ch:3,unit:'reading'},
  {t:'A Child\'s Garden of Verses',a:'Robert Louis Stevenson',ch:0,unit:'poem'},
  {t:'The Little Island',a:'Golden MacDonald',ch:3,unit:'reading'},
  {t:'The Tale of Three Trees',a:'Angela Elwell Hunt',ch:3,unit:'reading'},
  {t:'Aesop\'s Fables',a:'Aesop',ch:0,unit:'fable'}]}
};
const NARRATE={
 big:['Tell the chapter back in order: beginning, middle and end.','Who were the most important characters today, and what did each one want?','Which character made a choice today? Was it wise? Why?','What problem came up in this chapter? How was it handled?','What do you think will happen next, and why?','Pick one new word from the chapter. What do you think it means?','Where did this chapter happen? Describe the place so we can see it.','How did one character change or learn something?','What was the most exciting moment? Tell it in detail.','Did anyone do something kind, brave or selfish? What happened?','What would you have done differently than the main character?','Name two things that happened in the chapter and say which came first.','What part of this chapter reminds you of something in the Bible or in real life?','If you could ask the author one question about this chapter, what would it be?'],
 mid:['Who was in the chapter today?','What happened first?','What happened last?','What happened in the middle?','What was your favorite part, and why?','How did someone feel? How do you know?','What would you have done in that spot?','Tell one thing you could see, hear or smell in the chapter.','Where were they in this chapter?','Was there a problem? What was it?','Who was kind or helpful in the chapter?','What do you think will happen next?','What was one new or funny word you heard?'],
 small:['Who was in the story?','What happened first?','What happened at the end?','What was your favorite picture?','How did they feel: happy, sad or scared?','Where did the story happen?','What animal or thing was in the story?','What was the funniest part?','Was anyone in trouble? What happened?','Who helped?','What colors do you remember?','Would you like to be in this story? Why?']
};
const ageOf=k=>KIDS[k].age;
const YEARS=[476,530,432,529,622,800,793,878,1066,1100,1150,1095,1215,1271,1347,1429,1380,1415,1450,1492,1517,1526,1541,1554];
const UNITS=[['Creation',6,'#ffb72b'],['Plants',3,'#61ae60'],['Bugs',3,'#e9523f'],['Oceans',3,'#2fb7e8'],['Earth',3,'#b45309'],['Space',3,'#7c3aed'],['How things work',3,'#14204a']];
const ART_SCI={Creation:'creation',Plants:'plants',Bugs:'insects',Oceans:'oceans'},ART_WV={Introduction:'wvintro',Theology:'theology',Philosophy:'philosophy',Ethics:'ethics',Biology:'biology',Psychology:'psychology',Sociology:'sociology',Law:'law'};
const SHAPES=[{name:'Blue square',svg:'<svg viewBox="0 0 32 32"><rect x="6" y="6" width="20" height="20" rx="5" fill="#6499b6"/></svg>'},{name:'Orange circle',svg:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="#e0a43a"/></svg>'},{name:'Green triangle',svg:'<svg viewBox="0 0 32 32"><path d="M16 5q1.6 0 2.6 1.8l9 15.6q1 2.6-1.8 2.6H6.2q-2.8 0-1.8-2.6l9-15.6Q14.4 5 16 5z" fill="#65966a"/></svg>'},{name:'Red star',svg:'<svg viewBox="0 0 32 32"><path d="M16 3q1.5 0 4 8.4l8.6.8q1.6.8-5 6.4l2 8.6q-.4 1.6-9.6-4.2-9.2 5.8-9.6 4.2l2-8.6q-6.6-5.6-5-6.4l8.6-.8Q14.5 3 16 3z" fill="#d76d63"/></svg>'}];
function artFor(s,i,les){if(s==='science'){const u=unitOf(i);return u?ART_SCI[u.name]||null:null;}if(s==='history')return i<8?'middleages':i<16?'castles':null;if(s==='worldview')return ART_WV[les.area]||null;return null;}
function unitOf(i){let n=0;for(const u of UNITS){if(i<n+u[1])return{name:u[0],c:u[2],at:i-n+1,of:u[1]};n+=u[1];}return null;}
const ERAS=[[400,1600,'Middle Ages'],[1500,1800,'Reformation to Revolution'],[1750,2030,'Modern times']];
function timeline(i,les){const y=(les&&les.year)||YEARS[i];if(!y)return null;const e=ERAS.find(e=>y>=e[0]&&y<e[1])||ERAS[ERAS.length-1];const pos=Math.max(0,Math.min(100,(y-e[0])/(e[1]-e[0])*100));
  return h('div',{class:'tl','aria-label':'Around the year '+y},h('div',{class:'tl-bar'},h('i',{style:'left:'+pos+'%'}),h('b',{style:'left:'+pos+'%'},'AD '+y)),h('div',{class:'tl-ends'},h('span',{},String(e[0])),h('span',{},e[2]),h('span',{},String(Math.min(e[1],2026)))));}
function areaChip(les,i,L){if(!les.area)return null;const n=L.filter(x=>x.area===les.area),at=n.indexOf(les)+1;
  return h('div',{class:'unit',style:'--uc:#0e7490'},h('b',{},les.area),h('span',{},'Part '+at+' of '+n.length),h('div',{class:'dots'},...n.map((_,j)=>h('i',{class:j<at?'on':''}))));}
function unitChip(i,les,L){if(les&&les.unit){const n=L.filter(x=>x.unit===les.unit),at=n.indexOf(les)+1;
    return h('div',{class:'unit',style:'--uc:#17a34a'},h('b',{},les.unit),h('span',{},'Part '+at+' of '+n.length),h('div',{class:'dots'},...n.map((_,j)=>h('i',{class:j<at?'on':''}))));}
  const u=unitOf(i);if(!u)return null;return h('div',{class:'unit',style:'--uc:'+u.c},h('b',{},u.name),h('span',{},'Part '+u.at+' of '+u.of),h('div',{class:'dots'},...Array.from({length:u.of},(_,j)=>h('i',{class:j<u.at?'on':''}))));}
function prog(k){const s=OAK.load(),K=OAK.kidOf(s,k);K.prog=K.prog||{};const p=K.prog;
  if(!p.reading)p.reading={b:0,c:1};if(p.science==null)p.science=0;if(p.history==null)p.history=0;if(p.worldview==null)p.worldview=0;return{s,p};}
function setProg(k,fn){const{s,p}=prog(k);fn(p);OAK.save(s);}
/* School days done on paper (the iPad was away). Each entry runs once per device and only ever moves a place forward;
   it never pays acorns or marks a day finished. at = "at least this many lessons done"; extra = extra lessons done; read = chapters read. */
const PAPER=[{id:'paper-2026-12-22',kids:{
  cady:{at:{science:4,worldview:3},extra:['moh1-86'],read:1},
  ada:{at:{science:2},extra:['wvx-marx','moh1-84'],read:1},
  soren:{phonics:1}}}];
function paperDays(){PAPER.forEach(P=>Object.entries(P.kids).forEach(([k,d])=>{
  if(!KIDS[k]||(prog(k).p.paper||{})[P.id])return;
  setProg(k,p=>{(p.paper=p.paper||{})[P.id]=1;
    Object.entries(d.at||{}).forEach(([s,n])=>{p[s]=Math.max(p[s]||0,n);});
    (d.extra||[]).forEach(id=>{(p.extraDone=p.extraDone||{})[id]=1;});
    for(let i=0;i<(d.read||0);i++){const B=READING[k].books,b=B[Math.min(p.reading.b,B.length-1)];
      if(b.ch&&p.reading.c>=b.ch){p.reading.done=p.reading.done||[];if(!p.reading.done.includes(b.t))p.reading.done.push(b.t);if(p.reading.b<B.length-1){p.reading.b++;p.reading.c=markOf(k,p);}}else p.reading.c++;}});
  if(d.phonics)try{const K='oakPhonics:'+k,x=JSON.parse(localStorage.getItem(K)||'null')||{n:0,log:[]};if(x.n<d.phonics){x.n=d.phonics;localStorage.setItem(K,JSON.stringify(x));}}catch(e){}}));}
/* Harder lessons from a date on, once per device: Cady answers these fast and right, below her own grade (Andres 2026-12-28).
   It only ever raises a level. Two failed lessons in a row still bring it back down. */
const LIFT=[{id:'lift-2026-12-28',kid:'cady',to:{worldview:1,science:2,history:2}}];
function liftLevels(){LIFT.forEach(V=>{if((prog(V.kid).p.lift||{})[V.id])return;
  setProg(V.kid,p=>{(p.lift=p.lift||{})[V.id]=1;Object.entries(V.to).forEach(([s,t])=>{const st=lvState(p,s,V.kid);if(st.t<t){st.t=t;st.h=[];}});});});}
/* a book moved to the front of the line: if she had begun the one it displaced, her place there is kept (Andres 2026-12-29) */
const markOf=(k,p)=>{const B=READING[k].books;while(p.reading.b<B.length-1&&(p.reading.done||[]).includes(B[p.reading.b].t))p.reading.b++;const b=B[Math.min(p.reading.b,B.length-1)];return(p.reading.at||{})[b.t]||1;};
const QUEUE=[{id:'dangerous-journey',kid:'cady',b:1},{id:'sherlock-holmes',kid:'cady',b:2},{id:'sherlock-holmes',kid:'ada',b:1}];
function queueBooks(){QUEUE.forEach((V,i)=>{if((prog(V.kid).p.queued||{})[V.id])return;
  const B=READING[V.kid].books,later=QUEUE.slice(i).filter(X=>X.kid===V.kid).map(X=>B[X.b].t),old=B.filter(b=>!later.includes(b.t));   // the list as it was before this book joined it
  setProg(V.kid,p=>{(p.queued=p.queued||{})[V.id]=1;const q=p.reading;
    if(q.b>=V.b){const was=old[Math.min(q.b,old.length-1)];if(q.c>1&&!q.all)(q.at=q.at||{})[was.t]=q.c;q.b=V.b;q.c=1;delete q.all;}
    (q.log||[]).forEach(e=>{if(e.b>=V.b)e.b++;});});});}
/* Sherlock Holmes starts "this coming week" (Andres 2027-01-02). One book at a time: the book she is in waits, and she goes back
   to the same chapter afterwards. Once per child, and never if Mom or Dad picks a book first (school.js). It runs when she opens Reading,
   not when the page loads, so an iPad gets the other one's work first. */
const START=[{id:'holmes-2027-01-04',day:'2027-01-04',book:HOLMES,kids:['cady','ada']}];
function startBooks(who){
  [who].forEach(k=>{const q=prog(k).p.reading||{},R=q.resume,B=READING[k].books;   // another iPad already finished it: go back to her own book
    if(R&&(q.done||[]).includes(R.t)&&B[q.b]&&B[q.b].t===R.t)setProg(k,p=>{const q=p.reading;q.b=R.b;const m=markOf(k,p);q.c=q.b===R.b?R.c:m;delete q.resume;});});
  START.forEach(V=>{if(OAK.day()<V.day)return;V.kids.filter(k=>k===who).forEach(k=>{if((prog(k).p.started||{})[V.id])return;
  setProg(k,p=>{(p.started=p.started||{})[V.id]=1;const q=p.reading,B=READING[k].books,i=B.indexOf(V.book);
    if(q.b===i||(q.done||[]).includes(V.book.t))return;
    if(!q.all){q.resume={t:V.book.t,b:q.b,c:q.c};if(B[q.b])(q.at=q.at||{})[B[q.b].t]=q.c;}delete q.all;q.b=i;q.c=1;});});});}
/* "She's not almost done. She needs to read up to chapter 15" (Andres 2026-12-30): back to that book, one lesson up to that chapter, then a chapter a day.
   The goal counts as met once her place is past it, so a lesson a parent sends back brings it up again. Once per child. */
const GOALS=[{id:'wingfeather-15',kid:'cady',b:0,to:15}];
function setGoals(){GOALS.forEach(V=>{if((prog(V.kid).p.goals||{})[V.id])return;
  setProg(V.kid,p=>{(p.goals=p.goals||{})[V.id]=1;const q=p.reading,B=READING[V.kid].books,t=B[V.b].t;
    if(q.b!==V.b){if(q.c>1&&B[q.b])(q.at=q.at||{})[B[q.b].t]=q.c;q.c=1+Math.max(0,...(q.log||[]).filter(e=>e.b===V.b&&!e.fin).map(e=>e.c||0));q.b=V.b;}
    q.c=Math.min(q.c,V.to);q.done=(q.done||[]).filter(x=>x!==t);q.log=(q.log||[]).filter(e=>!(e.fin&&e.b===V.b));delete q.all;q.goal={t,to:V.to};});});}
/* Approvals a parent asked to cancel, because a child typed the PIN (Andres 2026-12-23). Runs once per device, and only undoes
   what the PIN approved that day before `until`: subjects, jobs, bonuses, shop tickets and gifts. Work the app graded itself
   (Math, a passed chapter quiz, the car drill) stays. The subjects open again so they can be done and checked properly. */
const VOID=[{id:'pin-2026-12-23',kid:'cady',day:'2026-12-23',until:Date.parse('2026-12-23T11:30:00-05:00'),floor:{science:4,worldview:3}}];
function voidApprovals(){VOID.forEach(V=>{const s=OAK.load(),K=s.kids[V.kid],D=K&&(K.days||{})[V.day];
  if(!D||(K.voided||{})[V.id])return;
  const p=K.prog=K.prog||{},out=[],hit=t=>t&&t<V.until,before=K.acorns||0,dn=Math.floor(Date.parse(V.day+'T00:00:00Z')/864e5);
  ['science','history','worldview','reading','writing','bible'].forEach(x=>{const r=D[x];if(!r||!hit(r.done)||(x==='reading'&&r.pct!=null))return;
    K.acorns-=r.acorns||0;delete D[x];out.push(x);
    if(x==='reading'&&p.reading){const R=p.reading,L=R.log||[];let i=L.length-1;while(i>=0&&(L[i].day!==dn||L[i].quiz))i--;
      if(i>=0){const e=L[i],B=READING[V.kid].books[e.b];L.splice(i,1);
        if(R.b===e.b&&R.c===e.c+1)R.c=e.c;
        else if(B&&(R.b===e.b+1&&R.c===1||R.all)){R.b=e.b;R.c=e.c;delete R.all;R.done=(R.done||[]).filter(t=>t!==B.t);}
        try{localStorage.removeItem('oakRead:'+V.kid+':'+dn+':'+e.b+':'+e.c);}catch(err){}}}
    if(x==='science'||x==='history'||x==='worldview'){const X=((window.LESSONS_EXTRA||{})[x]||[]).filter(l=>!l.kids||l.kids.includes(V.kid)),E=p.extraDone||{},fl=V.floor[x]||0;
      if((p[x]||0)>fl)p[x]--;                                       // a regular lesson
      else{const n=X.findIndex(l=>!E[l.id]),l=(n<0?X:X.slice(0,n)).pop();if(l)delete E[l.id];}   // an extra lesson
      const st=p.lv&&p.lv[x];if(st&&st.h&&st.h.length&&st.h[st.h.length-1].pass)st.h.pop();}});
  K.awards=(K.awards||[]).filter(a=>{if(a.day!==V.day||!hit(a.at)||!/^(job:|teach$|ch:)/.test(a.why))return true;
    K.acorns-=a.n;D._bonus=Math.max(0,(D._bonus||0)-a.n);out.push(a.why+' '+a.n);return false;});
  if(D._all&&out.some(x=>OAK.SUBJ[x])){const b=D._allB||0;K.acorns-=b;D._bonus=Math.max(0,(D._bonus||0)-b);delete D._all;delete D._allB;out.push('allDone '+b);
    if(K.lastAll===V.day){K.streak=Math.max(0,(K.streak||1)-1);K.lastAll=K.streak?OAK.prevSchoolDay(new Date(V.day+'T12:00:00')):'';}}
  K.bought=(K.bought||[]).filter(t=>{if(t.day===V.day&&hit(t.at)){K.spent=Math.max(0,(K.spent||0)-t.cost);out.push('bought '+t.name+' '+t.cost);return false;}
    if(t.used&&t.usedAt>=Date.parse(V.day+'T00:00:00-05:00')&&hit(t.usedAt)){delete t.used;delete t.usedAt;out.push('used '+t.name);}return true;});
  (K.gifts||[]).filter(g=>g.from===V.kid&&g.day===V.day&&hit(g.at)).forEach(g=>{const T=s.kids[g.to];if(!T||OAK.balance(T)<g.n||(T.got||0)<g.n){out.push('gift kept '+g.to+' '+g.n);return;}
    K.spent=Math.max(0,(K.spent||0)-g.n);T.got-=g.n;const no=q=>!(q.at===g.at&&q.from===g.from&&q.to===g.to);K.gifts=K.gifts.filter(no);T.gifts=(T.gifts||[]).filter(no);out.push('gift '+g.to+' '+g.n);});
  K.acorns=Math.max(0,K.acorns||0);(K.voided=K.voided||{})[V.id]=Date.now();OAK.save(s);
  if(out.length)try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'approvalsCancelled',kid:V.kid,day:V.day,items:out,before,total:K.acorns,balance:OAK.balance(K),date:new Date().toISOString()}));
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}});}
/* Fines set by a parent (Andres 2026-12-23: Cady's new balance is -500). Runs once per device, after the cancellation above.
   Only spendable acorns change; the tree keeps what was really earned. */
const FINES=[{id:'fine-2026-12-23',kid:'cady',after:'pin-2026-12-23',to:-500}];
function applyFines(){FINES.forEach(F=>{const s=OAK.load(),K=s.kids[F.kid];if(!K||!(K.voided||{})[F.after]||(K.fines||[]).some(f=>f.id===F.id))return;
  const raw=(K.acorns||0)+(K.got||0)-(K.spent||0),n=raw-F.to;K.spent=(K.spent||0)+n;(K.fines=K.fines||[]).push({id:F.id,n,at:Date.now()});OAK.save(s);
  try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'fine',kid:F.kid,before:raw,balance:OAK.balance(K),total:K.acorns,date:new Date().toISOString()}));
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}});}
/* Acorns the app paid by mistake, taken back once (Andres 2026-12-28: five of Cady's lessons were paid three times). They were never earned,
   so they leave the lifetime total too. Marked in K.fixes, which is how sync.js keeps two iPads from taking them twice. */
const FIXES=[{id:'fix-2026-12-28',kid:'cady',day:'2026-12-28~1',n:120}];
function applyFixes(){let on=false;try{on=!!localStorage.getItem('oakSync.code');}catch(e){}if(!on)return;
  FIXES.forEach(F=>{const s=OAK.load(),K=s.kids&&s.kids[F.kid],D=K&&(K.days||{})[F.day];if(!D||!Object.values(D).some(r=>r&&r.ok)||(K.fixes||{})[F.id]||(K.acorns||0)<F.n)return;
    const before=OAK.balance(K);K.acorns-=F.n;(K.fixes=K.fixes||{})[F.id]=F.n;OAK.save(s);
    try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'correction',kid:F.kid,why:'same lessons paid more than once',n:-F.n,before,balance:OAK.balance(K),total:K.acorns,date:new Date().toISOString()}));
      fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}});}
/* Jobs a parent approved by word (Andres 2026-12-28). Paid like any job in Earn: once a day each, and two iPads never pay the same one twice.
   Only on a device with the family code, where the real acorns are. */
/* Lessons waiting in the basket that a parent approved by word, from a photo of it (Andres 2026-12-28, 10:32). Only these, only as they stood then:
   same day, subject and acorns. Anything finished later still waits for the PIN. */
const OKAYED=[{kid:'cady',by:Date.UTC(2026,11,28,15,33),list:['12-26 science 18','12-26 worldview 12','12-26 reading 8','12-26 history 12','12-28 reading 8','12-28 science 20','12-28 history 10','12-28 worldview 12','12-28 bible 10']}];
const TOLD=[{kid:'soren',day:'2026-12-28',why:'job:dining',n:15},{kid:'soren',day:'2026-12-28',why:'job:dishes',n:10}];
function toldJobs(){let on=false;try{on=!!localStorage.getItem('oakSync.code');}catch(e){}if(!on)return;TOLD.forEach(j=>OAK.award(j.kid,j.n,j.why,j.day));
  OKAYED.forEach(o=>OAK.waiting(o.kid).forEach(w=>{if(w.at&&w.at<=o.by&&o.list.includes([w.day.slice(5,10),w.sub,w.n].join(' ')))OAK.release(o.kid,w.day,w.sub,w.at);}));}
/* Levels: each subject keeps its own level per kid. Home level = the kid's grade (Soren 1, Ada 3, Cady 4).
   Every quiz adds 2 challenge questions one grade up. 3 strong lessons in a row (all core right, half the
   challenges right) move the kid up a level; 2 fails in a row move them down one, so nobody keeps failing. */
const TIERS=['small','mid','big'],GRADE={small:1,mid:3,big:4};
function lvState(p,s,k){p.lv=p.lv||{};const st=p.lv[s]=p.lv[s]||{};if(st.t==null)st.t=TIERS.indexOf(ageOf(k));st.h=st.h||[];st.miss=st.miss||[];return st;}
function levelOf(k,s){const{p}=prog(k);return TIERS[lvState(p,s,k).t];}
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((m,n)=>m[0]-n[0]).map(x=>x[1]);

/* ---------- No skipping (Andres 2026-12-28: "Turn up the heat on her. She shouldn't be easily skipping through this.") ----------
   For these kids a page has to stay up long enough to be read, the history book takes real minutes, and "tell it back" is written,
   so Mom or Dad sees her own words before the acorns are approved. The 80% rule is the same for everybody. */
const RIGOR={cady:1};
const PAGE_WPM=130,PAGE_MIN=10e3,BOOK_MS=5*60e3,AGAIN_MS=2*60e3;
/* a button that opens at a set time; the gold fills while she waits. The time is kept, so reloading doesn't restart or skip it. */
function hold(btn,ms,key,wait){const old=btn._hold;if(old)old();let end=0;const K='oakHold:'+key;
  if(key)try{end=+localStorage.getItem(K)||0;}catch(e){}
  if(!end||end>Date.now()+ms){end=Date.now()+ms;if(key)try{localStorage.setItem(K,String(end));}catch(e){}}
  const label=[...btn.childNodes].map(n=>n.cloneNode(true)),fill=h('i',{class:'lock-fill','aria-hidden':'true'}),txt=h('span',{});let iv=0;
  const left=()=>end-Date.now(),off=()=>{clearInterval(iv);btn._hold=null;btn.disabled=false;btn.classList.remove('locked');btn.replaceChildren(...label);};
  if(left()<=0)return off();
  const tick=()=>{const l=left();if(l<=0)return off();fill.style.width=Math.min(100,100-l/ms*100)+'%';const m=Math.ceil(l/60e3);txt.textContent=l>60e3?wait+' ('+m+' min)':wait;};
  btn.disabled=true;btn.classList.add('locked');btn.replaceChildren(fill,txt);tick();iv=setInterval(tick,250);btn._hold=off;U.onClean(()=>clearInterval(iv));}
/* her answer in her own words: enough of them, real ones, and about this lesson */
const wordsOf=t=>String(t).toLowerCase().match(/[a-z][a-z'’]*/g)||[];
function sayCheck(t,min,about){const w=wordsOf(t),u=new Set(w);if(w.length<min)return w.length?(min-w.length)+' more word'+(min-w.length===1?'':'s'):'Write at least '+min+' words';
  if(u.size<Math.ceil(min*.55)||w.filter(x=>/[aeiouy]/.test(x)).length<w.length*.85||w.some(x=>/(.)\1{3}/.test(x)))return 'Write it in real sentences';
  if(about){const A=new Set(wordsOf(about).filter(x=>x.length>4));if(A.size>5&&[...u].filter(x=>A.has(x)).length<2)return 'Say more about this lesson';}
  return '';}
function sayBox({ask,min,about,button,go}){const ta=h('textarea',{class:'say-box',rows:5,maxlength:700,autocomplete:'off','aria-label':ask}),note=h('p',{class:'hint','aria-live':'polite'}),b=h('button',{class:'big gold',disabled:true},button);
  const upd=()=>{const bad=sayCheck(ta.value,min,about);b.disabled=!!bad;note.textContent=bad||'Good. Mom or Dad will read this.';};
  ta.addEventListener('paste',e=>e.preventDefault());ta.addEventListener('drop',e=>e.preventDefault());ta.addEventListener('input',upd);upd();
  b.addEventListener('click',()=>{if(!sayCheck(ta.value,min,about)){b.disabled=true;go(ta.value.trim().replace(/\s+/g,' '));}});
  return [ta,note,b];}
window.OAK_RIGOR={on:k=>!!RIGOR[k],hold,sayBox};

/* ---------- Locked timers for reading and writing (Andres 2026-12-29: "They shouldn't be able to finish a 20 minute timed task in 5 seconds.") ----------
   Every child. The finish button stays shut until the time is up. After most of it (OAK.tgt floor, 60%) a child who is really done may stop
   early, but has to type why, and that answer goes to Mom or Dad with the real minutes. A child who can't type yet needs a parent's PIN.
   The clock keeps going while the iPad sleeps (they read a paper book), and stops when they leave the lesson. The place is kept, so a reload skips nothing. */
const TK=(k,s)=>'oakTimer:'+k+':'+s+':'+OAK.dayNum(),tRead=q=>{try{return JSON.parse(localStorage.getItem(q))||{};}catch(e){return{};}},tSave=(q,t)=>{try{localStorage.setItem(q,JSON.stringify(t));}catch(e){}};
const ranOf=t=>(t.ran||0)+(t.at?Math.max(0,Date.now()-t.at):0),tStop=q=>{const t=tRead(q);if(t.at){t.ran=ranOf(t);t.at=0;tSave(q,t);}return t;};
const stopAll=()=>{try{Object.keys(localStorage).filter(q=>q.startsWith('oakTimer:')).forEach(q=>+q.split(':')[3]===OAK.dayNum()?tStop(q):localStorage.removeItem(q));}catch(e){}};
stopAll();addEventListener('pagehide',stopAll);
window.OAK_TIME={
  /* what the finished lesson says about its time; read once, so doing it over starts a new clock */
  take(k,s){const q=TK(k,s),t=tRead(q);try{localStorage.removeItem(q);}catch(e){}if(t.m==null)return null;return{m:Math.floor(t.m*10)/10,g:t.g,...(t.m<t.g?t.pin?{pin:1}:{why:t.why||''}:{})};},
  /* noun: Reading | Writing; ready: the finish button; go: what comes after it */
  card(k,s,{noun,hint,ready,go,mins}){
    const q=TK(k,s),{floor,target}=mins?{floor:Math.ceil(mins*.6),target:mins}:OAK.tgt(k,s),G=target*60e3,F=floor*60e3,pre=!!KIDS[k].pre,verb=noun.toLowerCase();
    const clock=h('div',{class:'clock'},'0:00'),ring=h('span',{class:'ring',html:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" class="rt"/><circle cx="32" cy="32" r="28" class="rf" pathLength="100" stroke-dasharray="0 100"/></svg>'});
    const pause=h('button',{class:'pause-btn',on:{click:()=>{tStop(q);draw();}}},'Pause'),start=h('button',{class:'big gold start-read',on:{click:()=>{const t=tRead(q);t.at=Date.now();delete t.m;delete t.why;delete t.pin;tSave(q,t);draw();}}}),note=h('p',{class:'hint start-hint'},hint);
    const fill=h('i',{class:'lock-fill','aria-hidden':'true'}),txt=h('span',{}),locked=h('button',{class:'big gold locked',disabled:true},fill,txt);
    const open=h('button',{class:'big gold',on:{click:()=>leave()}},ready),early=h('button',{class:'big ghost',on:{click:()=>ask()}},'I finished early'),box=h('div',{class:'card qa'});box.hidden=true;
    const byPin=pre?pwBtn('Mom or Dad: finish early',()=>leave({pin:1}),'big ghost'):null;
    const buttons=h('div',{class:'t-btns'},locked,open,early,byPin);let gone=false;
    const leave=(x={})=>{if(gone)return;gone=true;const t=tStop(q);Object.assign(t,{m:t.ran/60e3||0,g:target},x);tSave(q,t);clearInterval(iv);clockRow.querySelector('.pause-btn').remove();start.remove();note.remove();buttons.remove();box.remove();go();};
    /* the same question every time, in Andres's words */
    const ask=()=>{const t=tStop(q);draw();if(t.why)return leave();buttons.hidden=true;start.hidden=true;box.hidden=false;const Q='Why did you finish so quickly?';
      box.replaceChildren(h('p',{class:'q sm'},Q),h('p',{class:'hint'},'Type out your answer. You stopped at '+Math.floor(ranOf(t)/60e3)+' of '+target+' minutes.'),...sayBox({ask:Q+' Type out your answer.',min:8,button:'Send my answer',go:why=>leave({why})}),
        h('button',{class:'big ghost',on:{click:()=>{box.hidden=true;buttons.hidden=false;start.hidden=false;start.click();}}},'Go back to '+verb));
      box.querySelector('textarea').focus({preventScroll:true});box.scrollIntoView({block:'center'});};
    const clockRow=h('div',{class:'clock-row'},h('span',{class:'ring-wrap'},ring,clock),h('span',{class:'clock-l'},h('b',{},noun+' time'),h('span',{},'Goal '+target+' minutes'),pause));
    const draw=()=>{if(gone)return;const t=tRead(q),ran=ranOf(t),sec=Math.floor(ran/1000),met=ran>=G,begun=ran>0||!!t.at,left=Math.ceil((G-ran)/60e3);
      clock.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');ring.querySelector('.rf').setAttribute('stroke-dasharray',Math.min(100,ran/G*100).toFixed(1)+' 100');ring.classList.toggle('met',met);
      pause.hidden=!t.at||met;start.hidden=!!t.at||met||!box.hidden;start.textContent=begun?'Keep '+verb:'Start '+verb;note.hidden=begun;
      locked.hidden=!begun||met;open.hidden=!met;early.hidden=met||pre||ran<F;if(byPin)byPin.hidden=met;
      fill.style.width=Math.min(100,ran/G*100)+'%';txt.textContent=(t.at?'Keep '+verb:'Paused')+' ('+left+' min to go)';};
    const iv=setInterval(()=>{if(box.hidden)draw();},500);U.onClean(()=>{clearInterval(iv);if(!gone)tStop(q);});draw();
    return{clock:[clockRow,start,note],finish:[buttons,box]};}
};
/* ---------- Paper books before the lesson (Andres 2026-12-29: "They need to read physical books, not just stay on the iPad.") ----------
   Worldview: Understanding the Times (Harvest House, 891 pages). Each lesson's area is one section of the book; its three chapters are read in
   turn, Biblical Christianity first. Science: the family's own book for that topic; a topic with no book at home goes straight to the lesson.
   Chapter names are from the publisher's contents list; no page numbers are guessed. The clock is the locked one above.
   prog.utt = {ch:{chapter: page the bookmark is on}, fin:{chapter: finished}}: numbers only ever grow, so two iPads merge cleanly.
   quiz (Andres 2026-12-29: "create quizzes from each chapter"): she starts with the two opening chapters, stays with a chapter until it is finished,
   and on that day its quiz is the lesson. Only a passed quiz (fin 2) finishes a chapter for her; n counts the days she spent in it. */
const UTT={key:'utt',quiz:{cady:1},q:'understanding-the-times',t:'Understanding the Times',a:'David A. Noebel',pages:891,mins:{cady:15,ada:10},
  secs:['Theology','Philosophy','Ethics','Biology','Psychology','Sociology','Law','Politics','Economics','History']};
UTT.ch=['The Battle for Hearts and Minds','Religious Worldviews in Conflict',...UTT.secs.flatMap(a=>['Secular Humanism','Marxism/Leninism','Biblical Christianity'].map(w=>a+', '+w))];
const SCI_MINS={cady:10,ada:8},SCI_BOOKS={
  works:['See Inside How Things Work','Usborne'],plants:['The Secret World of Plants',''],bugs:['Everything You Need to Know About Bugs',''],sea:['the DK book about ocean life',''],
  earth:['Earth','DK'],space:['Universe','DK'],made:['The Amazing Story of Creation','Duane Gish']};
const SCI_UNIT={'Simple Machines':'works','Forces and Motion':'works','Energy':'works','Electricity and Magnetism':'works','Technology':'works','Weather':'earth','Earth':'earth','Habitats':'earth','Animals':'made','Plants':'plants','Space':'space'};
/* lesson number: book. The first 24 have no unit; the rest are the odd ones inside a unit */
const SCI_AT={1:'works',2:'earth',3:'plants',4:'space',5:'sea',6:'made',7:'plants',8:'plants',9:'plants',10:'bugs',11:'bugs',12:'bugs',13:'sea',14:'sea',15:'sea',16:'earth',17:'earth',18:'earth',19:'space',20:'space',21:'space',22:'works',23:'works',24:'works',
  108:'made',109:'made',111:'made',118:'sea',119:'bugs',120:'bugs',121:'sea',177:'works',178:'made',179:'space',180:'made'};
function bookFor(k,s,les,i){
  if(les.extra||les.assign)return null;
  if(s==='worldview'&&UTT.mins[k]){const u=prog(k).p.utt||{},ch=u.ch||{},fin=u.fin||{},i0=UTT.secs.indexOf(les.area),first=3+i0*3,quiz=!!UTT.quiz[k],read=x=>(fin[x]||0)>=(quiz?2:1);
    // today's section first; when that is read, the opening chapters, then whatever is left
    const order=[...(quiz?[1,2]:[]),...(i0<0?[]:[first+2,first,first+1]),...Array.from({length:32},(_,x)=>x+1)],c=(quiz&&order.find(x=>ch[x]&&!read(x)))||order.find(x=>!read(x))||(quiz?0:order[0]);if(!c)return null;const at=read(c)?0:ch[c]||0,n=c<3?-1:Math.floor((c-3)/3);
    const name=n<0?['The Battle for Hearts and Minds','Religious Worldviews in Conflict'][c-1]:['Secular Humanism','Marxism/Leninism','Biblical Christianity'][(c-3)%3];
    return{quiz,t:UTT.t,by:UTT.a,mins:UTT.mins[k],aloud:!RIGOR[k],pages:UTT.pages,c,at,tag:n<0?'The opening chapters':'Section '+(n+1)+': '+UTT.secs[n],head:'Chapter '+c+': '+name,
      where:at?'Open it to your bookmark, page '+at+'.':'Find Chapter '+c+' in the table of contents and start there.'};}
  if(s==='science'&&SCI_MINS[k]){const b=SCI_BOOKS[SCI_AT[i+1]||SCI_UNIT[les.unit]];if(!b)return null;const rev=/^Review/.test(les.title),what=rev?(les.unit==='Year Review'?'the pages you liked best this year':'the pages you liked best about '+les.unit.toLowerCase()):'"'+les.title+'"';
    return{t:b[0],by:b[1],mins:SCI_MINS[k],at:0,tag:'Science',head:rev?'Look back':les.title,
      where:rev?'Turn to '+what+'.':'Look for '+what+' in the contents or the index. If it is not there, read the pages that come closest.'};}
  return null;}
const bookDue=(k,s)=>{const t=tRead(TK(k,s));return !(t.m!=null&&(t.pg||t.pin));};
/* what goes to Mom or Dad with the finished lesson */
const bookSaid=(k,s)=>{const t=tRead(TK(k,s));return t.pg&&t.bk?t.bk+(t.said?': '+t.said:'.'):'';};
/* "Did you finish the chapter?": yes opens its quiz, not yet opens the writing box */
function doneAsk(c,name,yes,tellIt,first){tellIt.hidden=true;const no=h('button',{class:'big ghost',on:{click:()=>{no.hidden=true;tellIt.hidden=false;first.focus({preventScroll:true});tellIt.scrollIntoView({block:'center'});}}},'Not yet');
  return[h('p',{class:'q sm',style:'margin-top:18px'},'Did you finish chapter '+c+', '+name+'?'),h('p',{class:'hint'},'If you did, the chapter quiz is your lesson today.'),h('div',{class:'t-btns'},h('button',{class:'big gold',on:{click:yes}},'Yes, give me the quiz'),no),tellIt];}
function bookStep(k,s,b,go){
  clear();app.append(sheet(k));app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;
  const q=TK(k,s),own=!!RIGOR[k],card=h('div',{class:'card book'}),after=h('div',{class:'card qa'});after.hidden=true;
  const how=b.aloud?'Sit with Mom or Dad. Read it out loud together for '+b.mins+' minutes.':'Put the iPad down and read on your own for '+b.mins+' minutes.'+(own?'':' Ask for help with hard words.');
  const pageAsk=()=>{after.hidden=false;const inp=h('input',{type:'number',inputmode:'numeric',min:1,max:b.pages||999,'aria-label':'The page you stopped on'}),msg=h('p',{class:'hint','aria-live':'polite'},b.c?'Put your bookmark there. You start on that page next time.':'Type the last page you read.');let sure=0;
    const end=b.c&&!b.quiz?h('input',{type:'checkbox'}):null;
    const save=(said,x={})=>{const n=Math.round(+inp.value);
      if(!(n>=1&&n<=(b.pages||999))){msg.textContent='Type the page number printed in the book.';inp.focus();return false;}
      if(b.at&&n<b.at){msg.textContent='You started on page '+b.at+'. Look at the page number again.';inp.focus();return false;}
      if(b.at&&n-b.at>40&&sure!==n){sure=n;msg.textContent='That is '+(n-b.at)+' pages. Check the number, then tap the button again.';return false;}
      let days=1;if(b.c)setProg(k,p=>{const u=p.utt=p.utt||{};(u.ch=u.ch||{})[b.c]=n;if(end&&end.checked)(u.fin=u.fin||{})[b.c]=1;if(b.quiz)days=(u.n=u.n||{})[b.c]=(u.n[b.c]||0)+1;});
      const t=tRead(q);t.pg=n;t.bk=b.t.replace(/^the /,'The ')+(b.c?', chapter '+b.c:'')+(b.at?', pages '+b.at+' to '+n:', page '+n)+(end&&end.checked?', chapter finished':b.quiz&&!x.quiz?', still in it on day '+days:'');if(x.quiz){t.quiz=b.c;t.from=b.at;}if(said)t.said=said;tSave(q,t);go();return true;};
    const ask=b.c?'What did the book say today? Tell one thing it taught.':'What did you find in the book? Tell one thing you learned.';let foot;
    if(own){const B=sayBox({ask,min:12,button:'Go to the lesson',go:text=>{if(!save(text))B[2].disabled=false;}});foot=[h('p',{class:'q sm',style:'margin-top:18px'},ask),...B];if(b.quiz)foot=doneAsk(b.c,UTT.ch[b.c-1],()=>save('',{quiz:1}),h('div',{},...foot),B[0]);}
    else foot=[h('p',{class:'hint'},'Tell Mom or Dad one thing it taught.'),h('button',{class:'big gold',on:{click:()=>save('')}},'Go to the lesson')];
    after.replaceChildren(h('label',{class:'fld'},h('span',{class:'q sm'},'What page did you stop on?'),inp),msg,...(end?[h('label',{class:'fld row'},end,h('span',{},'I finished this whole chapter'))]:[]),...foot);
    after.scrollIntoView({block:'start'});say(k,'What page did you stop on?');};
  const got=tRead(q).m!=null,T=got?null:OAK_TIME.card(k,s,{noun:'Reading',mins:b.mins,hint:'Get the book first. The clock starts when you tap Start.',ready:b.aloud?'We read it':'I read it',go:pageAsk});
  card.append(h('p',{class:'tag'},'Before today\'s lesson'),h('p',{class:'q'},'Get '+b.t+' from the shelf.'),h('p',{class:'hint'},(b.by?b.by+'. ':'')+'The real book, not the iPad.'),
    h('p',{class:'chap'},b.head),b.c?h('p',{class:'hint'},b.tag):'',h('p',{class:'hint'},b.where+' '+how),b.c?h('p',{class:'hint',style:'margin-top:10px'},'If something is confusing or bothers you, stop and ask Mom or Dad.'):'',...(T?T.clock:[]));
  app.append(card,...(T?T.finish:[]),after);
  const skip=pwBtn('Mom or Dad: no book today',()=>{const t=tStop(q);Object.assign(t,{m:ranOf(t)/60e3,g:b.mins,pin:1});tSave(q,t);go();},'big ghost');app.append(skip);
  if(got)pageAsk();else say(k,'Get '+b.t+' from the shelf. '+b.where+' '+how);
}
/* ---------- Church history, on paper: Cady only (Andres 2026-12-29: "I LOVE this book. Make it part of Cady's curriculum as church history") ----------
   On its days Church History in Plain Language is the whole History lesson. Copy in the house: Thomas Nelson, 2nd edition.
   prog.shelley = {ch: the chapter being read, pg: the bookmark, from, day, n: days in this chapter, end}. Only a passed quiz moves the chapter on. */
const SHELLEY={key:'shelley',t:'Church History in Plain Language',a:'Bruce L. Shelley',pages:520,mins:{cady:20},quiz:{cady:1},q:'church-history',days:[2,4],whole:1,
  ch:["Away with the King!", "Wineskins", "Only worthless people", "If the Tiber floods", "Arguing about the event", "The rule of books", "The school for sinners", "Apostles to intellectuals", "Laying her sceptre down", "Splitting important hairs", "Emmanuel!", "Exiles from life", "The sage of the ages", "Peter as pontifex maximus", "Somewhere between heaven and earth", "Bending the necks of victors", "God's consul", "The search for unity", "Lifted in a mystic manner", "The nectar of learning", "A song to Lady Poverty", "Sleeping men and the law of necessity", "Judgment in the process of time", "A wild boar in the vineyard", "Radical discipleship", "Thrust into the game", "The curse upon the crown", "\"Another Man\" at Manresa", "Opening the rock", "The rule of the saints", "Unwilling to die for an old idea", "Aiming at the foundations", "The heart and its reasons", "A brand from the burning", "A new order of the ages", "The restoration of fortresses", "A new social frontier", "To earth's remotest people", "The destiny of a nation", "A bridge for intelligent moderns", "Nothing to lose but chains", "Graffiti on a wall of shame", "Rootless immigrants in a sick society", "New creeds for breakfast", "The medicine of mercy"]};
const BOOKS={worldview:UTT,history:SHELLEY};   // chapter questions: data/readq/<q>.json
const bookAt=(k,B)=>prog(k).p[B.key]||{},chOf=(k,B)=>bookAt(k,B).ch||1;
const courseDue=(k,s)=>s==='history'&&!!SHELLEY.mins[k]&&SHELLEY.days.includes(new Date().getDay())&&!bookAt(k,SHELLEY).end&&bookDue(k,s);
/* she said this chapter is finished: its quiz is open until it is passed (sent back: she reads again first, then the same chapter quiz) */
const quizDue=(k,s)=>{const B=BOOKS[s];if(!B||!B.quiz[k])return 0;const c=tRead(TK(k,s)).quiz;return c&&(B===UTT?((bookAt(k,B).fin||{})[c]||0)<2:c===chOf(k,B))?c:0;};
/* what goes to Mom or Dad with the finished lesson */
const courseSaid=(k,s)=>{const t=tRead(TK(k,s));return t.pg?BOOKS[s].t+', pages '+t.from+' to '+t.pg+(t.said?': '+t.said:'.'):'';};
function courseStep(k,s,go){
  const B=BOOKS[s],c=chOf(k,B),cName=B.ch[c-1]||'';
  clear();app.append(sheet(k));app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;
  const q=TK(k,s),mins=B.mins[k],last=bookAt(k,B).pg||0,T0=tRead(q),at=T0.from&&!T0.pg?(T0.from>1?T0.from:0):last,card=h('div',{class:'card book'}),after=h('div',{class:'card qa'});after.hidden=true;
  const where=at?'Open it to your bookmark, page '+at+'.':'Start at chapter 1.';
  const how='Put the iPad down and read on your own for '+mins+' minutes.';
  const pageAsk=()=>{after.hidden=false;const inp=h('input',{type:'number',inputmode:'numeric',min:1,max:B.pages,'aria-label':'The page you stopped on',value:T0.from&&!T0.pg&&last?last:''}),msg=h('p',{class:'hint','aria-live':'polite'},'Put your bookmark there. You start on that page next time.');let sure=0;
    const save=(said,x={})=>{const n=Math.round(+inp.value),from=at||1;
      if(!(n>=1&&n<=B.pages)){msg.textContent='Type the page number printed in the book.';inp.focus();return false;}
      if(n<from){msg.textContent='You started on page '+from+'. Look at the page number again.';inp.focus();return false;}
      if(n-from>40&&sure!==n){sure=n;msg.textContent='That is '+(n-from)+' pages. Check the number, then tap the button again.';return false;}
      const day=OAK.dayNum();let days=1;
      setProg(k,p=>{const was=p[B.key]||{},b=p[B.key]={pg:n,from,day};if(c){b.ch=at||!last||T0.from?c:1;days=b.n=(was.day!==day?1:0)+(was.n||0)||1;}if(x.end)b.end=1;});
      const t=tRead(q);t.pg=n;t.from=from;if(x.quiz)t.quiz=c;if(said)t.said=(cName&&!x.end?'(still in chapter '+c+', day '+days+') ':'')+said;tSave(q,t);
      if(!x.quiz)finished(k,s,{pass:true,hold:1,say:courseSaid(k,s)});else go();return true;};
    const ask='What did the book say today? Tell one thing it taught.';let foot;
    const Y=sayBox({ask,min:25,button:'Finish',go:text=>{if(!save(text))Y[2].disabled=false;}}),tellIt=h('div',{},h('p',{class:'q sm',style:'margin-top:18px'},ask),...Y);
    if(cName)foot=doneAsk(c,cName,()=>save('',{quiz:1}),tellIt,Y[0]);
    else foot=[tellIt,h('button',{class:'big ghost',on:{click:()=>{if(!Y[2].disabled)save(Y[0].value.trim(),{end:1});else Y[1].textContent='First write what the book said today.';}}},'I finished the whole book')];
    after.replaceChildren(h('label',{class:'fld'},h('span',{class:'q sm'},'What page did you stop on?'),inp),msg,...foot);
    after.scrollIntoView({block:'start'});say(k,'What page did you stop on?');};
  const got=tRead(q).m!=null,T=got?null:OAK_TIME.card(k,s,{noun:'Reading',mins,hint:'Get the book first. The clock starts when you tap Start.',ready:'I read it',go:pageAsk});
  card.append(h('p',{class:'tag'},'Today\'s lesson'),h('p',{class:'q'},'Get '+B.t+' from the shelf.'),h('p',{class:'hint'},B.a+'. The real book, not the iPad.'),
    h('p',{class:'chap'},cName?'Chapter '+c+': '+cName:'Page '+at),h('p',{class:'hint'},where+' '+how),h('p',{class:'hint',style:'margin-top:10px'},'If something is confusing or bothers you, stop and ask Mom or Dad.'),...(T?T.clock:[]));
  app.append(card,...(T?T.finish:[]),after);
  const skip=pwBtn('Mom or Dad: no book today',()=>{const t=tStop(q);Object.assign(t,{m:ranOf(t)/60e3,g:mins,pin:1});tSave(q,t);go();},'big ghost');app.append(skip);
  if(got)pageAsk();else say(k,'Get '+B.t+' from the shelf. '+where+' '+how);
}
/* the chapter quiz: one try at each question, 80% to pass. The misses are named, never answered: she looks them up in the book. */
function bookQuiz(k,s,c,go){
  const B=BOOKS[s],name=B.ch[c-1],box=h('div',{});clear();app.append(sheet(k),box);app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;
  const card=(...x)=>{box.replaceChildren(h('div',{class:'card qa lesson-quiz'},...x.filter(Boolean)));box.scrollIntoView({block:'start'});},tag=()=>h('p',{class:'tag'},'Chapter '+c+': '+name);
  const notYet=()=>h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>{const q=TK(k,s),t=tRead(q);delete t.quiz;if(B.whole)delete t.pg;tSave(q,t);go();}}},'I have not finished the chapter yet');
  const load=()=>fetch('data/readq/'+B.q+'.json?v=1',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(D=>{if(!box.isConnected)return;const C=D&&D.chapters&&D.chapters[c];
    if(!C)return card(tag(),h('p',{class:'q sm'},'The questions could not load. Check the Wi-Fi, then try again.'),h('button',{class:'big gold',on:{click:load}},'Try again'),notYet());run(C.items);});
  const run=items=>{const qs=shuffle(items),miss=[];let i=0;
    const one=()=>{if(i>=qs.length)return score();const it=qs[i],right=it.ch[it.a],order=shuffle(it.ch),fb=h('p',{class:'hint rq-fb','aria-live':'polite'}),next=h('button',{class:'big gold',style:'margin-top:16px',on:{click:()=>{i++;one();}}},i+1<qs.length?'Next question':'See how I did');next.hidden=true;
      const opts=h('div',{class:'opts'},...order.map((o,n)=>h('div',{class:'opt-row'},h('button',{class:'opt',on:{click:e=>{if(!next.hidden)return;const ok=o===right;e.currentTarget.classList.add(ok?'ok':'bad');opts.querySelectorAll('.opt').forEach(b=>b.disabled=true);
        if(ok)tone(880,0,.1,'triangle',.08);else{miss.push(it);if(onQ)onQ.tried=o;if(miss.length>1)blink();tone(200,0,.15,'sine',.06);}fb.textContent=ok?'That\'s right.':'Not that one. Look it up in the book when you finish.';next.hidden=false;next.focus({preventScroll:true});}}},h('span',{class:'opt-n'},String(n+1)),h('span',{class:'opt-label'},o)))));
      card(h('div',{class:'prog'},h('i',{style:'width:'+((i+1)/qs.length*100)+'%'})),tag(),h('p',{class:'q sm'},it.q),opts,fb,next);onQ={el:opts,s:OAK.SUBJ[s].name+', '+B.t+', '+name,q:it.q,a:right,ch:order};};
    const score=()=>{const n=qs.length,got=n-miss.length,need=Math.ceil(n*.8-1e-9);
      if(got>=need){const ask='What did this chapter teach? Tell it in your own words.';
        return card(tag(),h('p',{class:'q'},got+' of '+n+' right'),h('p',{class:'q sm'},ask),h('p',{class:'hint'},'Write it in whole sentences.'),...sayBox({ask,min:25,about:[name,...items.map(x=>x.q+' '+x.ch[x.a])].join(' '),button:'Finish',go:text=>{
          setProg(k,p=>{const b=p[B.key]=p[B.key]||{};if(B===UTT)(b.fin=b.fin||{})[c]=2;else{b.ch=c+1;b.n=0;}});
          finished(k,s,{pass:true,hold:1,pct:got/n,back:{bk:B.key,ch:c,pg:(f=>f>1?f:0)(tRead(TK(k,s)).from||0)},say:(B===UTT?bookSaid:courseSaid)(k,s)+' CHAPTER '+c+' QUIZ: '+got+' of '+n+'. '+text});}}));}
      blink();const again=h('button',{class:'big gold',on:{click:()=>run(items)}},'Try the quiz again');
      card(tag(),h('p',{class:'q'},got+' of '+n+' right'),h('p',{class:'hint'},'You need '+need+'. Find these in the chapter, then take the quiz again.'),h('ol',{class:'hunt-list'},...miss.map(x=>h('li',{},x.q))),again,notYet());hold(again,AGAIN_MS,'','Look in the book first');};
    one();};
  load();
}

/* Hoot's owl blinks when a lesson is going badly, and knows which question is on the screen */
const blink=()=>{try{window.OAKOWL&&OAKOWL.nudge&&OAKOWL.nudge();}catch(e){}};
let onQ=null;window.OAKWORK=()=>onQ&&onQ.el.isConnected&&onQ.el.offsetParent?{subject:onQ.s,q:onQ.q,a:onQ.a,choices:onQ.ch,tried:onQ.tried||'',about:onQ.about||''}:null;

/* ---------- Reading ---------- */
const SPINE=['#2e6b47','#82552a','#3d5a80','#9a3b3b','#5b4b8a','#2f6f73','#a0672a','#4a5a3a'];
function shelf(plan,bi,done,from=bi){const books=plan.books;return h('div',{class:'card shelf-card'},h('p',{class:'tag'},'Your shelf this year'),
  h('div',{class:'shelf',role:'list'},...books.map((b,i)=>{const fin=done.includes(b.t)||i<from,cur=i===bi&&!fin;let hsh=0;for(const ch of b.t)hsh=(hsh*31+ch.charCodeAt(0))>>>0;
    return h('span',{class:'spine'+(cur?' cur':'')+(fin?' fin':''),role:'listitem',title:b.t,style:'--c:'+SPINE[hsh%SPINE.length]+';height:'+(84+hsh%5*8)+'px','aria-label':b.t+(cur?', reading now':fin?', finished':'')},h('span',{class:'sp-t'},b.t));})),
  h('p',{class:'hint'},books.filter((b,i)=>done.includes(b.t)||i<from).length+' of '+books.length+' books read'));}
function reading(k){
  startBooks(k);clear();const plan=READING[k],{p}=prog(k),at=Math.min(p.reading.b,plan.books.length-1),before=plan.books[at-1];
  // she said the last book is finished: before the next one starts, ten questions from its last chapters show it (Andres 2026-12-28)
  const fin=!!(before&&before.finale&&p.reading.c===1&&(p.reading.done||[]).includes(before.t)&&!(p.reading.log||[]).some(x=>x.fin&&x.b===at-1));
  const bi=fin?at-1:at,bk=plan.books[bi],c=fin?0:p.reading.c;
  const G=p.reading.goal,goal=!fin&&G&&G.t===bk.t&&c<=G.to?G.to:0;   // read up to this chapter in one lesson
  const read=(p.reading.done||[]).filter(t=>!(fin||goal)||t!==bk.t);
  const tgt=OAK.tgt(k,'reading').target,unit=bk.unit||'chapter';
  // a book with a finish date: the chapters left, shared out over the days left
  const daysLeft=bk.due?Math.max(1,Math.round((new Date(bk.due+'T12:00')-new Date(OAK.day()+'T12:00'))/864e5)+1):0,upTo=bk.due&&!fin?Math.min(bk.ch,c+Math.ceil((bk.ch-c+1)/daysLeft)-1):goal||c;
  if(bk.due&&!fin&&!(p.reading.from||{})[bk.t]){app.append(sheet(k),h('div',{class:'card book'},h('p',{class:'tag'},'Today\'s book'),h('p',{class:'q'},bk.t),h('p',{class:'hint'},bk.a),
      h('p',{class:'q sm',style:'margin-top:18px'},'Which chapter do you read next?'),h('div',{class:'opts'},...bk.names.map((n,i)=>h('div',{class:'opt-row'},h('button',{class:'opt',on:{click:()=>{setProg(k,p=>{(p.reading.from=p.reading.from||{})[bk.t]=i+1;p.reading.c=i+1;});reading(k);}}},h('span',{class:'opt-n'},String(i+1)),h('span',{class:'opt-label'},n)))))));
    app.querySelector('.top h1').textContent='Reading';return say(k,'Which chapter do you read next?');}
  const what=fin?'Finish the book':goal?'Read up to chapter '+goal:bk.due?(upTo>c?'Chapters '+c+' to '+upTo+' of '+bk.ch:'Chapter '+c+' of '+bk.ch+': '+bk.names[c-1]):bk.ch?(unit==='reading'?'Reading '+c+' of '+bk.ch:bk.stops?bk.names[c-1]:'Chapter '+c+' of '+bk.ch+(bk.names?': '+bk.names[c-1]:'')):(unit==='poem'?'A few poems':unit==='fable'?'Two fables':'Chapter '+c);
  const stop=!fin&&bk.stops?bk.stops[c-1]:'';
  const how=(stop?stop+' ':'')+(fin?'Read to the very last page. Then answer 10 questions about how it ends. '+plan.books[at].t+' is next.':goal?'Start where you left off and read to the end of chapter '+goal+'. Then answer 10 questions about it.':bk.due?'Read '+(upTo>c?'these chapters':'this chapter')+' on your own'+(bk.guide?', then do the same '+(upTo>c?'chapters':'chapter')+' in the student guide':'')+'. The whole book is due '+new Date(bk.due+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'.':plan.mode==='self'?'Read it on your own. About '+tgt+' minutes.'+(bk.guide?' Then do the same chapter in the student guide.':''):KIDS[k].pre?'Snuggle up. Mom or Dad reads it to you.':'Mom or Dad reads it with you. You read a page too!');
  // tell it back: one question at a time out loud, then a grown-up marks each answer; that mark is the record
  const pr=NARRATE[ageOf(k)],day=OAK.dayNum();let qs=[...Array(10).keys()].map(i=>pr[(day*3+i)%pr.length]).filter((v,i,a)=>a.indexOf(v)===i);
  const log=p.reading.log||[],prev=log[log.length-1];
  if(prev&&prev.day!==day)qs=[KIDS[k].pre?'What happened in the story last time?':'Before today: what happened in the last chapter you read?',...qs.slice(0,9)];
  let qi=0;const marks=[];const tell=h('div',{class:'card qa'});tell.style.display='none';
  const advance=()=>setProg(k,p=>{if(upTo>c)p.reading.c=upTo;const b=READING[k].books[Math.min(p.reading.b,READING[k].books.length-1)];
    const last=p.reading.b>=READING[k].books.length-1;p.reading.done=p.reading.done||[];
    if(b.ch&&p.reading.c>=b.ch){if(!p.reading.done.includes(b.t))p.reading.done.push(b.t);const R=p.reading.resume;if(R&&R.t===b.t){p.reading.b=R.b;const m=markOf(k,p);p.reading.c=p.reading.b===R.b?R.c:m;delete p.reading.resume;}else if(last)p.reading.all=true;else{p.reading.b++;p.reading.c=markOf(k,p);}}else p.reading.c++;});
  const place=()=>{const{p}=prog(k);return[p.reading.b,p.reading.c];},step=fn=>{const w=prog(k).p.reading.resume;fn();return{b:bi,c,t:bk.t,to:place(),...(w&&!prog(k).p.reading.resume?{resume:w}:{})};};   // where a sent-back chapter returns to
  const wholeBook=()=>setProg(k,p=>{p.reading.done=p.reading.done||[];if(!p.reading.done.includes(bk.t))p.reading.done.push(bk.t);if(p.reading.b>=READING[k].books.length-1)p.reading.all=true;else{p.reading.b++;p.reading.c=markOf(k,p);}});
  const logIt=n=>setProg(k,p=>{(p.reading.log=p.reading.log||[]).push({b:bi,c,day,got:n,of:qs.length});if(p.reading.log.length>60)p.reading.log.splice(0,p.reading.log.length-60);});
  const parentMark=()=>{tell.innerHTML='';
    const recent=log.slice(-5).map(x=>x.got+' of '+x.of);
    tell.append(U.gradeSheet({title:'Reading, '+KIDS[k].name+(recent.length?'. Last few: '+recent.join(', '):''),
      editable:'These are the marks you made during the questions. Tap any answer to change it.',
      rows:qs.map((q,i)=>({q,ok:!!marks[i]})),
      passLabel:bk.ch?'Finish':'Finish this '+(unit==='chapter'?'chapter':'reading'),
      onPass:rows=>{logIt(rows.filter(r=>r.ok).length);advance();finished(k,'reading',{pass:true,pin:1});},
      onRetry:rows=>{logIt(rows.filter(r=>r.ok).length);reading(k);}}),
      bk.ch?null:pwBtn('We finished this whole book',()=>{logIt(qs.length);wholeBook();finished(k,'reading',{pass:true,pin:1});},'big ghost'));
    tell.scrollIntoView({block:'start'});
  };
  const drawQ=()=>{tell.innerHTML='';
    if(qi<qs.length){tell.append(h('p',{class:'tag'},'Tell it back, '+(qi+1)+' of '+qs.length),h('p',{class:'q'},qs[qi]),h('p',{class:'hint'},KIDS[k].pre?'Answer out loud to Mom or Dad.':'Answer out loud, in whole sentences.'),
      h('button',{class:'big ghost',on:{click:()=>say(k,qs[qi])}},ico('spk'),'Hear it'),
      h('p',{class:'hint'},KIDS[k].pre?'Mom or Dad: tap one after the answer.':'Mark yourself honestly. Mom or Dad will ask you about it.'),h('div',{class:'ph-row',style:'margin-top:12px'},h('button',{class:'big ghost',on:{click:()=>{marks[qi]=false;qi++;OakMotion.soft(drawQ,tell);}}},'Not quite'),h('button',{class:'big gold',on:{click:()=>{marks[qi]=true;qi++;OakMotion.soft(drawQ,tell);}}},'Got it')));say(k,qs[qi]);return;}
    const got=marks.filter(Boolean).length,ok=got>=Math.ceil(qs.length*.8);
    const done=(fn,note)=>{logIt(got);finished(k,'reading',{pass:true,hold:1,pct:got/qs.length,note,back:step(fn)});};
    tell.append(...[h('p',{class:'tag'},'Tell it back'),h('p',{class:'q sm'},got+' of '+qs.length+' told back.'),
      h('p',{class:'hint'},ok?'Mom or Dad will ask you about it.':'You need '+Math.ceil(qs.length*.8)+' to finish. Look back through it and try again.'),
      ok?h('button',{class:'big gold',on:{click:()=>done(advance,'told')}},'Finish'):h('button',{class:'big gold',on:{click:()=>{logIt(got);qi=0;marks.length=0;OakMotion.soft(drawQ,tell);}}},'Try the questions again'),
      ok&&!bk.ch&&!goal?h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>done(wholeBook,'book')}},'I finished this whole book'):null,
      ok?null:h('div',{style:'height:10px'}),ok?null:pwBtn('Tell it to Mom or Dad instead',parentMark,'big ghost')].filter(Boolean));};
  const writeIt=(lead,pct)=>{tell.innerHTML='';const ask=!goal&&bk.asks?bk.asks[c-1]:goal||upTo>c?'What happened in these chapters? Tell who, what and why.':unit==='chapter'?'What happened in this chapter? Tell who, what and why.':'What did you read today? Tell it in your own words.';
    const from=(p.reading.from||{})[bk.t],go=(fn,note)=>text=>finished(k,'reading',{pass:true,hold:1,pct,note,say:(goal?bk.t+', up to chapter '+goal+'. ':bk.stops?bk.names[c-1]+'. ':bk.due||bk.guide?bk.t+', '+(upTo>c?'chapters '+c+' to '+upTo:'chapter '+c)+(from>1?' (started at chapter '+from+')':'')+(bk.guide?'. Check the student guide too':'')+'. ':'')+text,back:step(fn)}),box=sayBox({ask,min:!RIGOR[k]?15:pct==null?40:25,button:'Finish',go:t=>go(advance,pct==null?'told':'')(t)}),ta=box[0];
    tell.append(...[h('p',{class:'tag'},'Tell it back'),h('p',{class:'q sm'},ask),h('p',{class:'hint'},lead+'Write it in whole sentences.'),...box,
      bk.ch||goal?null:(()=>{const w=h('button',{class:'big ghost',style:'margin-top:10px',disabled:true,on:{click:()=>go(wholeBook,'book')(ta.value.trim().replace(/\s+/g,' '))}},'I finished this whole book');ta.addEventListener('input',()=>{w.disabled=box[2].disabled;});return w;})()].filter(Boolean));
    say(k,ask);tell.scrollIntoView({block:'start'});};
  // chapter quiz: real questions about this chapter, answered in the app (Andres 12/21: multiple choice, close choices)
  const bankFor=()=>bk.q?fetch('data/readq/'+bk.q+'.json?v=1',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null):Promise.resolve(null);
  const runQuiz=items=>{const pre=!!KIDS[k].pre,first=[];let i=0;
    const one=()=>{tell.innerHTML='';
      if(i>=items.length)return score();
      const it=items[i],order=[...it.ch.keys()].sort(()=>Math.random()-.5);let tried=false,lock=false;
      const spoken=()=>it.q+' '+order.map((o,n)=>(pre?'':(n+1)+'. ')+it.ch[o]).join('. ')+'.';
      const next=h('button',{class:'big gold',style:'display:none;margin-top:16px',on:{click:()=>{i++;OakMotion.soft(one,tell);}}},i+1<items.length?'Next question':'See how I did');
      const fb=h('p',{class:'hint rq-fb','aria-live':'polite'});
      const opts=h('div',{class:'opts'},...order.map((o,n)=>{const b=h('button',{class:'opt'},pre?null:h('span',{class:'opt-n'},String(n+1)),h('span',{class:'opt-label'},it.ch[o]));
        b.addEventListener('click',()=>{if(lock)return;lock=true;
          const right=o===it.a;if(first[i]==null)first[i]=right;
          if(right){b.classList.add('ok');tone(880,0,.09,'sine',.07);tone(1320,.1,.12,'sine',.06);fb.textContent='That\'s right.';say(k,'That\'s right.');}
          else{if(first.filter(x=>x===false).length>1)blink();b.classList.add('bad');const rb=opts.querySelectorAll('.opt')[order.indexOf(it.a)];rb.classList.add('ok');tone(200,0,.15,'sine',.06);fb.textContent='The answer was: '+it.ch[it.a]+'.';say(k,'Not quite. The answer was '+it.ch[it.a]+'.');}
          opts.querySelectorAll('.opt').forEach(x=>x.disabled=true);next.style.display='';next.focus({preventScroll:true});});
        return h('div',{class:'opt-row'},b,pre?h('button',{class:'opt-say','aria-label':'Hear '+it.ch[o],on:{click:()=>say(k,it.ch[o])}},ico('spk')):null);}));
      tell.append(h('p',{class:'tag'},'Question '+(i+1)+' of '+items.length),h('div',{class:'q-row'},h('p',{class:'q'},it.q),h('button',{class:'opt-say','aria-label':'Hear the question',on:{click:()=>say(k,spoken())}},ico('spk'))),opts,fb,next);onQ={el:opts,s:'reading, '+bk.t,q:it.q,a:it.ch[it.a],ch:order.map(o=>it.ch[o])};
      if(pre)say(k,spoken());};
    const score=()=>{const got=first.filter(Boolean).length,pct=got/items.length,ok=pct>=0.8;
      if(!fin)setProg(k,p=>{(p.reading.log=p.reading.log||[]).push({b:bi,c,day,got,of:items.length,quiz:1});if(p.reading.log.length>60)p.reading.log.splice(0,p.reading.log.length-60);});
      if(!ok)blink();
      // passed: now she tells it in writing, and that is what Mom or Dad reads
      if(ok&&!fin&&(RIGOR[k]||bk.asks))return writeIt(got+' of '+items.length+' right. ',pct);
      tell.append(...[h('p',{class:'tag'},fin?'How it ends':'Chapter quiz'),h('p',{class:'q'},got+' of '+items.length+' right'),
        h('p',{class:'hint'},ok?'You really read it. Well done.':'You need '+Math.ceil(items.length*0.8-1e-9)+' right to finish. Look back through the '+(fin?'last chapters':bk.stops?'story':'chapter')+' and try again.'),
        ok?h('button',{class:'big gold',on:{click:()=>{const back=fin?(finDone(got),{fin:bi}):step(advance);finished(k,'reading',{pass:true,pct,back});}}},'Finish'):
          h('button',{class:'big gold',on:{click:()=>{if(fin)return startQuiz();i=0;first.length=0;OakMotion.soft(one,tell);}}},'Try the questions again'),
        fin&&!ok?byParent():null,
        ok&&!fin&&!bk.ch&&!goal?h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>finished(k,'reading',{pass:true,hold:1,pct,note:'book',back:step(wholeBook)})}},'I finished this whole book'):null].filter(Boolean));
      say(k,got+' of '+items.length+' right.'+(ok?' Well done.':' Look back and try again.'));};
    one();};
  // how the book ends: six questions from its last chapters and four from just before them; a new try draws again
  const endQuiz=B=>{const pick=(chs,n)=>chs.flatMap(x=>((B.chapters||{})[String(x)]||{items:[]}).items).sort(()=>Math.random()-.5).slice(0,n);
    return[...pick(bk.finale[1],4),...pick(bk.finale[0],6)];};
  const finDone=n=>setProg(k,p=>{(p.reading.log=p.reading.log||[]).push({b:bi,c:0,day,got:n,of:10,fin:1});});
  const byParent=()=>pwBtn('Mom or Dad: they finished the book',()=>{finDone(null);finished(k,'reading',{pass:true,pin:1});},'big ghost');
  const startQuiz=()=>bankFor().then(B=>{if(!tell.isConnected)return;
    if(fin){tell.style.display='';if(B)runQuiz(endQuiz(B));else{tell.innerHTML='';tell.append(h('p',{class:'q sm'},'The questions could not load. Check the Wi-Fi, then try again.'),h('button',{class:'big gold',on:{click:startQuiz}},'Try again'),byParent());}tell.scrollIntoView({block:'start'});return;}
    let C=B&&B.chapters&&B.chapters[String(c)];
    // several chapters at once: ten questions shared between them; the day the book ends, half come from the whole book
    if(C&&bk.due){const all=(a,b)=>shuffle([...Array(b-a+1).keys()]).flatMap(i=>shuffle((B.chapters[a+i]||{items:[]}).items).map((x,j)=>[j,x])).sort((m,n)=>m[0]-n[0]).map(x=>x[1]),end=upTo>=bk.ch&&c>1;C={items:[...all(c,upTo).slice(0,end?5:10),...(end?all(1,c-1).slice(0,5):[])]};}
    // up to a chapter: four questions from that chapter, the rest shared between the ones before it
    if(goal&&B){const of=x=>shuffle(((B.chapters||{})[String(x)]||{items:[]}).items),end=of(goal).slice(0,4),L=Object.keys(B.chapters||{}).map(Number).filter(x=>x<goal).flatMap(x=>of(x).map((y,j)=>[j,y])).sort((m,n)=>m[0]-n[0]).map(x=>x[1]);C={items:shuffle([...L.slice(0,10-end.length),...end])};}
    const items=C&&C.items&&C.items.length?C.items:null;
    tell.style.display='';if(items)runQuiz(items);else if(RIGOR[k]||bk.asks)writeIt('',null);else drawQ();tell.scrollIntoView({block:'start'});});
  const T=OAK_TIME.card(k,'reading',{noun:'Reading',hint:'Get the book first. The clock starts when you tap Start.',ready:KIDS[k].pre?'We read it':'I read it, now tell it back',go:startQuiz});
  app.append(sheet(k),
    h('div',{class:'card book'},h('p',{class:'tag'},'Today\'s book'),h('p',{class:'q'},bk.t),h('p',{class:'hint'},bk.a),
      h('p',{class:'chap'},what),h('p',{class:'hint'},how),...T.clock),
    shelf(plan,bi,read,p.reading.resume&&p.reading.resume.t===plan.books[bi].t?p.reading.resume.b:bi),
    ...T.finish,tell,
    h('p',{class:'note'},'Book '+(bi+1)+' of '+plan.books.length+(read.length?' · finished: '+read.length:'')));
  app.querySelector('.top h1').textContent='Reading';
  say(k,'Today\'s book: '+bk.t+'. '+how);
}

/* ---------- Science and History lessons ---------- */
function paras(t,n){const ss=String(t).match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g)||[t],out=[];for(let i=0;i<ss.length;i+=n)out.push(ss.slice(i,i+n).join('').trim());return out.filter(Boolean);}
function lesson(k,s){
  clear();const L=(window.LESSONS||{})[s]||[];const{p}=prog(k);
  app.append(sheet(k));app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;
  if(!L.length){app.append(h('div',{class:'card'},h('p',{class:'q'},'Lessons are on their way.'),h('button',{class:'big gold',on:{click:()=>finished(k,s,{pass:true,hold:1})}},'I finished')));return;}
  const i=p[s]%L.length,XL=((window.LESSONS_EXTRA||{})[s]||[]).find(x=>!(p.extraDone||{})[x.id]&&(!x.kids||x.kids.includes(k))),les=XL||L[i],st=lvState(p,s,k),tier=TIERS[st.t],lv=les[tier]||les.mid,g=les.gr&&les.gr[tier]?les.gr[tier]:les.v2?{small:1,mid:4,big:6}[tier]:GRADE[tier],home=TIERS.indexOf(ageOf(k));
  const paper=bookFor(k,s,les,i);if(paper&&bookDue(k,s))return bookStep(k,s,paper,()=>lesson(k,s));   // the paper book comes first
  if(courseDue(k,s))return courseStep(k,s,()=>lesson(k,s));
  {const c=quizDue(k,s);if(c)return bookQuiz(k,s,c,()=>lesson(k,s));}
  const mk=(x,kind)=>({q:x.q,right:x.a[0],opts:shuffle(x.a),kind,src:x});
  const rev=st.miss.filter(m=>m.id!==les.id).slice(0,2).map(m=>mk(m,'rev'));
  const qs=[...rev,...lv.q.map(x=>mk(x,'core')),...(lv.ch||[]).map(x=>mk(x,'ch'))];
  // never fewer than 10: this lesson's other levels first, then earlier lessons as review
  {const seen=new Set(qs.map(x=>x.q)),add=(x,kind)=>{if(qs.length<10&&x&&x.q&&!seen.has(x.q)){seen.add(x.q);qs.push(mk(x,kind));}};
   (les.v2?[tier,tier==='big'?'mid':'big']:[tier,'mid','small','big']).forEach(t=>((les[t]||{}).q||[]).concat((les[t]||{}).ch||[]).forEach(x=>add(x,'more')));
   for(const j of [...Array(L.length-1).keys()].map(x=>x+1).sort((a,b)=>((i-a<0)-(i-b<0))||0)){if(qs.length>=10)break;const o=L[(i-j+L.length)%L.length],ol=o[tier]||o.mid;if(les.v2&&!o.v2)continue;(ol.q||[]).forEach(x=>add(x,'rev'));}}
  const marks=[];
  const coreN=lv.q.length,chN=(lv.ch||[]).length;let qi=0,first=0,firstCh=0;const body=h('div');
  const pre=KIDS[k].pre,pages=paras(lv.read,pre?1:3),seen=new Set();let pg=0;
  const termP=t=>{const p=h('p',{});const re=/\b(called|named)\s+([A-Za-z][A-Za-z]+)/g,STOP=/^(the|a|an|it|him|her|them|us|me|out|up|after|for|on|to|in|this|that|his|its|their|our|by|back|together|upon)$/i;let last=0,m;while((m=re.exec(t))){if(STOP.test(m[2]))continue;p.append(t.slice(last,m.index+m[1].length+1),h('b',{class:'term'},m[2]));last=m.index+m[0].length;}p.append(t.slice(last));return p;};
  const read=h('div',{class:'read'+(pre?' pre-read':'')}),dots=h('span',{class:'pg-dots','aria-hidden':'true'},...pages.map(()=>h('i'))),live=h('span',{class:'sr','aria-live':'polite'});
  const back=h('button',{class:'pg-btn','aria-label':'Previous page',on:{click:()=>show(pg-1)}},ico('back'));
  const next=h('button',{class:'big gold pg-next',on:{click:()=>pg<pages.length-1?show(pg+1):startQuiz()}},'Next');
  const extras=h('div',{class:'les-extra'},s==='worldview'&&les.verse?h('p',{class:'wv-verse'},les.verse):null,lv.do?h('details',{class:'do'},h('summary',{},'Try it'),h('p',{},lv.do)):null,
    les.book&&!(paper&&(s==='science'||les.book===UTT.t))?h('p',{class:'parent-note'},'For Mom and Dad: '+les.book.replace(/\s*\(for Mom and Dad\)/i,'')):null);
  const pager=h('div',{class:'pager'},back,dots,live,next);
  const card=h('div',{class:'card lesson'},
    h('div',{class:'les-head'},(art=>art?h('span',{class:'les-art has-img'},h('img',{src:'art/'+art+'.jpg',alt:'',width:'112',height:'112',decoding:'async'})):h('span',{class:'les-art',style:'background:var(--tint-'+s+','+(U.SUBCOL&&U.SUBCOL[s]?U.SUBCOL[s][1]:'#eef2ee')+')',html:'<svg viewBox="0 0 48 48" aria-hidden="true">'+((U.ICON&&U.ICON[s])||'')+'</svg>'}))(artFor(s,i,les)),
      h('div',{},h('p',{class:'tag'},(les.extra?(les.n?'Mystery of History, lesson '+les.n:'Extra lesson'):'Lesson '+(i+1)+' of '+L.length)+', grade '+g+(st.t>home?', above grade':'')),h('h2',{class:'les-title'},les.title))),
    les.extra?(les.assign?h('div',{class:'card-note assign'},h('b',{},'Read first'),h('p',{},les.assign)):null):s==='history'?timeline(i,les):s==='worldview'?areaChip(les,i,L):unitChip(i,les,L),
    pre?h('button',{class:'listen',on:{click:()=>say(k,pages[pg])}},ico('spk'),'Read to me'):null,
    read,extras,pager);
  const key=e=>{if(e.key==='ArrowRight'&&pg<pages.length-1&&!next.disabled)show(pg+1);else if(e.key==='ArrowLeft'&&pg>0)show(pg-1);};
  document.addEventListener('keydown',key);U.onClean(()=>document.removeEventListener('keydown',key));
  function show(n){if(!read.firstChild)return drawPage(n);return OakMotion.soft(()=>drawPage(n),read,n<pg);}
  function drawPage(n){pg=Math.max(0,Math.min(pages.length-1,n));read.innerHTML='';const p=termP(pages[pg]);p.className='pg-in';read.append(p);
    [...dots.children].forEach((d,j)=>d.className=j===pg?'on':j<pg?'past':'');live.textContent='Page '+(pg+1)+' of '+pages.length;
    back.style.visibility=pg?'visible':'hidden';const lastPg=pg===pages.length-1;next.textContent=lastPg?'I\'m ready for questions':'Next';extras.style.display=lastPg?'':'none';
    if(next._hold)next._hold();next.textContent=lastPg?'I\'m ready for questions':'Next';
    if(RIGOR[k]&&!seen.has(pg)){const me=pg;hold(next,Math.max(PAGE_MIN,pages[me].split(/\s+/).length/PAGE_WPM*60e3),'','Read this page first');const iv=setInterval(()=>{if(pg===me&&!next.disabled){seen.add(me);clearInterval(iv);}else if(pg!==me)clearInterval(iv);},200);U.onClean(()=>clearInterval(iv));}
    if(pages.length<2)dots.style.display='none';
    say(k,(pg===0?les.title+'. ':'')+pages[pg]);}
  let quizStarted=false;
  function startQuiz(){return OakMotion.soft(drawQuizStart,body);}
  function drawQuizStart(){
    document.removeEventListener('keydown',key);pager.remove();card.style.display='none';body.style.display='';
    const again=h('button',{class:'big ghost again'},ico('back'),useApp?'Read it again':'Back to the book');
    again.addEventListener('click',()=>OakMotion.soft(()=>{
      card.style.display='';again.remove();
      if(!useApp){body.style.display='none';}
      else if(pre){body.style.display='none';card.append(pager);document.addEventListener('keydown',key);show(0);}
      else{read.innerHTML='';pages.forEach(t=>read.append(termP(t)));}
      card.scrollIntoView({block:'start'});
    },card,true));
    body.after(again);
    if(!quizStarted){quizStarted=true;quiz();}else{const hear=body.querySelector('.q-row .opt-say');if(hear)hear.click();}
    window.scrollTo(0,0);
  }
  // History: the answers come from a real book, not the app. The app page is a parent-unlocked fallback.
  let useApp=s!=='history',noBook=false;
  if(!useApp){
    const bookName=(les.book||'').replace(/\s*\(for Mom and Dad\)/i,'').trim();
    read.style.display='none';pager.style.display='none';
    const today=qs.filter(x=>x.kind!=='rev'),older=qs.length-today.length;
    const list=h('ol',{class:'hunt-list'},...today.map(x=>h('li',{},x.q)));
    const readIt=h('button',{class:'big gold',on:{click:()=>startQuiz()}},'I read it. Ready for questions'),HK=k+':'+OAK.dayNum()+':'+(les.id||les.title);
    const step2=h('div',{class:'hunt-step',style:'display:none'},
      h('p',{class:'q sm',tabindex:'-1'},pre?'Mom or Dad reads the book with you. Listen for these answers.':'Read the pages and hunt for these answers. Keep the book open for the questions.'),
      list,older?h('p',{class:'hint'},'Plus '+older+' review question'+(older>1?'s':'')+' from earlier lessons.'):null,
      readIt);
    const hunt=h('div',{class:'hunt'},
      h('p',{class:'tag'},'Find it in a book'),
      h('p',{class:'q'},bookName?'Get '+bookName+' from the shelf.':'Find a history book about this, at home or at the library.'),
      h('p',{class:'hint'},les.page?'Turn to Lesson '+les.n+' on page '+les.page+'.':'Look for "'+les.title+'" in the table of contents or the index.'+(bookName?' Any good book about it works too.':'')),
      h('button',{class:'big gold',on:{click:e=>{e.currentTarget.remove();step2.style.display='';if(RIGOR[k])hold(readIt,BOOK_MS,HK,'Read the pages first');step2.firstChild.focus({preventScroll:true});step2.scrollIntoView({block:'start',behavior:'smooth'});say(k,'Hunt for these answers.');}}},pre?'We have the book':'I found the book'),
      step2,
      h('button',{class:'ghost',on:{click:()=>{noBook=true;useApp=true;hunt.remove();body.style.display='none';card.style.display='';read.style.display='';pager.style.display='';if(!pager.isConnected)card.append(pager);document.removeEventListener('keydown',key);document.addEventListener('keydown',key);show(0);}}},'No book today? Read it in the app'));
    card.insertBefore(hunt,read);
    say(k,les.title+'. '+(bookName?'Get '+bookName+' from the shelf.':'Find a history book about this.'));
  }
  app.append(card,body);if(useApp)show(0);
  function quiz(){const previous=OakMotion.widths(body);const render=()=>{if(!body.isConnected)return;drawQuiz();OakMotion.progress(previous,body);};return body.childElementCount?OakMotion.soft(render,body):render();}
  function drawQuiz(){body.innerHTML='';
    if(qi>=qs.length){const rows=qs.map((x,j)=>marks[j]||{q:x.q,ok:false,note:'Answer: '+x.right}),nOk=rows.filter(r=>r.ok).length,pass=nOk>=Math.ceil(rows.length*.8),bonus=pass?firstCh*2*OAK.mult(k):0;
      const record=(passed)=>{let msg='';setProg(k,p=>{if(passed){if(les.extra){p.extraDone=p.extraDone||{};p.extraDone[les.id]=1;}else p[s]=(p[s]||0)+1;}const st=lvState(p,s,k);
            st.h.push({c:nOk/rows.length,x:chN?firstCh/chN:null,pass:passed});st.h=st.h.slice(-6);const last=st.h.slice(-3),l2=st.h.slice(-2);
            if(st.t<2&&last.length===3&&last.every(e=>e.c>=(k==='cady'?.9:1)&&e.x!=null&&e.x>=.5)){st.t++;st.h=[];msg='up';}
            else if(st.t>0&&l2.length===2&&l2.every(e=>!e.pass)){st.t--;st.h=[];msg='down';}});return msg;};
      const wrap=text=>{const back=les.extra?{x:les.id}:{n:p[s]||0},msg=record(true);
        if(msg==='up')alert('Level up! '+KIDS[k].name+' moves to grade '+GRADE[TIERS[TIERS.indexOf(tier)+1]]+' '+OAK.SUBJ[s].name+'.');
        finished(k,s,{pass:true,hold:1,pct:nOk/rows.length,bonus,back,note:noBook?'app':'',say:bookSaid(k,s)?bookSaid(k,s)+' LESSON: '+text:text});};
      const writeBack=()=>{body.innerHTML='';const old=app.querySelector('.again.big');if(old)old.remove();
        body.append(h('div',{class:'card qa'},h('p',{class:'tag'},'Tell it back'),h('p',{class:'q sm'},lv.tell),h('p',{class:'hint'},nOk+' of '+rows.length+' right on the first try.'+(bonus?' Challenge bonus +'+bonus+' acorns.':'')+' Now write your answer in whole sentences.'),
          ...sayBox({ask:lv.tell,min:25,about:[les.title,lv.read,lv.tell,...qs.map(x=>x.q+' '+x.right)].join(' '),button:'Finish',go:wrap})));say(k,lv.tell);};
      body.append(U.gradeSheet({title:les.title+', '+KIDS[k].name,rows,
        passLabel:'Tell it back',
        onPass:()=>{if(RIGOR[k])return writeBack();body.innerHTML='';body.append(h('div',{class:'card qa'},h('p',{class:'tag'},'Tell it back'),h('p',{class:'q sm'},lv.tell),h('p',{class:'hint'},nOk+' of '+rows.length+' right on the first try.'+(bonus?' Challenge bonus +'+bonus+' acorns.':'')),
          h('button',{class:'big gold',on:{click:()=>{const back=les.extra?{x:les.id}:{n:p[s]||0},msg=record(true);
            if(msg==='up')alert('Level up! '+KIDS[k].name+' moves to grade '+GRADE[TIERS[TIERS.indexOf(tier)+1]]+' '+OAK.SUBJ[s].name+'.');
            finished(k,s,{pass:true,hold:1,pct:nOk/rows.length,bonus,back,note:noBook?'app':'',...(bookSaid(k,s)?{say:bookSaid(k,s)}:{})});}}},'Finish')));say(k,lv.tell);},
        onRetry:()=>{record(false);if(RIGOR[k])try{localStorage.setItem('oakHold:'+k+':'+OAK.dayNum()+':'+(les.id||les.title),String(Date.now()+AGAIN_MS));}catch(e){}lesson(k,s);}}));
      if(!pass)blink();
      say(k,pass?'You passed! '+nOk+' of '+rows.length+'.':nOk+' of '+rows.length+'. Not yet. Let\'s read it again and try again.');body.scrollIntoView({behavior:'instant',block:'start'});return;}
    const it=qs[qi];let tried=false,wrongs=0,locked=false,heard=null;const PRE_K=!!KIDS[k].pre,pp=PRE_K&&typeof picSvg==='function'?it.opts.map(picSvg):[],PICS=pp.length&&pp.every(Boolean)&&new Set(pp).size===pp.length?pp:null;const optSay=(oi,o)=>PICS||!PRE_K?o:SHAPES[oi%4].name+': '+o;const readAll=()=>it.q+' '+(PRE_K?it.opts.map((o,oi)=>optSay(oi,o)).join('. '):it.opts.map((o,oi)=>(oi+1)+'. '+o).join(' '));
    const again=h('p',{class:'again',role:'status'});
    const opts=h('div',{class:'opts'+(PICS?' pics':PRE_K?' shapes':'')},...it.opts.map((o,oi)=>h('div',{class:'opt-row'},h('button',{class:'opt',style:PRE_K&&!PICS?'--marker:'+['100,153,182','224,164,58','101,150,106','215,109,99'][oi%4]:null,'aria-pressed':PRE_K?'false':null,'aria-label':PRE_K?optSay(oi,o):null,on:{click:e=>{
      if(locked)return;
      if(PRE_K){
        const btn=e.currentTarget;
        if(heard!==btn){
          if(heard){heard.classList.remove('heard');heard.setAttribute('aria-pressed','false');}
          heard=btn;btn.classList.add('heard');btn.setAttribute('aria-pressed','true');say(k,optSay(oi,o));return;
        }
        btn.classList.remove('heard');btn.setAttribute('aria-pressed','false');heard=null;
      }
      if(o===it.right){locked=true;again.textContent='';marks[qi]={q:it.q,ok:!tried,note:'Answer: '+it.right};if(!tried){if(it.kind==='core')first++;else if(it.kind==='ch')firstCh++;}
        if(it.kind==='rev'&&!tried)setProg(k,p=>{const st=lvState(p,s,k);st.miss=st.miss.filter(m=>m.q!==it.q);});e.currentTarget.classList.add('ok');tone(880,0,.1,'triangle',.08);setTimeout(()=>{qi++;quiz();},650);}
      else{if(!tried&&it.kind!=='rev')setProg(k,p=>{const st=lvState(p,s,k);if(!st.miss.some(m=>m.q===it.q))st.miss.push({id:les.id,q:it.src.q,a:it.src.a});st.miss=st.miss.slice(-12);});
        tried=true;wrongs++;if(onQ)onQ.tried=o;if(wrongs>1||(qi&&marks[qi-1]&&!marks[qi-1].ok))blink();e.currentTarget.classList.add('bad');e.currentTarget.disabled=true;tone(200,0,.15,'sine',.06);again.textContent='Not that one. Pick another answer.';say(k,again.textContent);}}}},...(PRE_K?(PICS?[h('span',{class:'opt-pic','aria-hidden':'true',html:PICS[oi]})]:[h('span',{class:'opt-shape','aria-hidden':'true',html:SHAPES[oi%4].svg})]):[h('span',{class:'opt-n'},String(oi+1))]),h('span',{class:'opt-label'},o)))));
    const tagT=it.kind==='ch'?'Challenge, grade '+(g+1):it.kind==='rev'?'Review':null;
    body.append(h('div',{class:'card qa lesson-quiz'+(it.kind==='ch'?' chq':'')},h('div',{class:'prog'},h('i',{style:'width:'+((qi+1)/qs.length*100)+'%'})),tagT?h('p',{class:'tag'},tagT):null,h('div',{class:'q-row'},h('p',{class:'q sm'},it.q),KIDS[k].pre?h('button',{class:'opt-say','aria-label':'Hear the question',on:{click:()=>say(k,readAll())}},ico('spk')):null),opts,again));onQ={el:opts,s:OAK.SUBJ[s].name+', '+les.title,q:it.q,a:it.right,ch:it.opts,about:it.kind==='rev'?'':lv.read};
    say(k,readAll());body.scrollIntoView({behavior:'instant',block:'start'});
  }
}
function levelSettings(){const box=h('div',{class:'card'},h('p',{class:'q sm'},'Levels'),h('p',{class:'hint'},'Each subject moves up after 3 strong lessons in a row and down after 2 failed lessons in a row. Tap to set it yourself.'));
  for(const k of Object.keys(KIDS))for(const s of ['science','history','worldview']){const{p}=prog(k);const st=lvState(p,s,k);
    const lab=h('span',{},KIDS[k].name+' · '+OAK.SUBJ[s].name+': grade '+GRADE[TIERS[st.t]]);
    const set=d=>setProg(k,p=>{const x=lvState(p,s,k);x.t=Math.max(0,Math.min(2,x.t+d));x.h=[];lab.textContent=KIDS[k].name+' · '+OAK.SUBJ[s].name+': grade '+GRADE[TIERS[x.t]];});
    box.append(h('div',{class:'lvrow'},lab,h('button',{class:'stp','aria-label':'Lower',on:{click:()=>set(-1)}},'−'),h('button',{class:'stp','aria-label':'Raise',on:{click:()=>set(1)}},'+')));}
  return box;}
function lazyLesson(k,s){
  if(OAK_SUBJECTS.has(s))return lesson(k,s);
  clear();
  OAK_DATA.show(app,()=>OAK_SUBJECTS.ensure(s),()=>OakMotion.run(()=>lesson(k,s)),()=>U.school(k));
}
queueBooks();paperDays();liftLevels();voidApprovals();setGoals();applyFines();toldJobs();applyFixes();
U.reading=reading;U.lesson=lazyLesson;U.READING=READING;U.levelSettings=levelSettings;U.levelOf=levelOf;
})();
