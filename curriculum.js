/* OAK TREE curriculum: Reading (the family's own books), Science and History (lessons in lessons.js).
   Built from the family bookshelf (vault: OBSIDIAN ORTIZ/Homeschool/Bookshelf.md). No book text is copied here:
   only titles, authors and chapter counts. ch:0 = count not set; a grown-up marks the book finished. */
(function(){
'use strict';
const U=window.SCHOOL_APP,{h,clear,sheet,say,holdBtn,finished,tone,app,KIDS}=U;
const READING={
 cady:{mode:'self',books:[
  {t:'On the Edge of the Dark Sea of Darkness',a:'Andrew Peterson',ch:0},
  {t:'The Hobbit',a:'J. R. R. Tolkien',ch:19},
  {t:'Caddie Woodlawn',a:'Carol Ryrie Brink',ch:24},
  {t:'Misty of Chincoteague',a:'Marguerite Henry',ch:0},
  {t:'Strawberry Girl',a:'Lois Lenski',ch:0},
  {t:'The Secret Garden',a:'Frances Hodgson Burnett',ch:27},
  {t:'A Wrinkle in Time',a:'Madeleine L\'Engle',ch:12}]},
 ada:{mode:'aloud',books:[
  {t:'Little House in the Big Woods',a:'Laura Ingalls Wilder',ch:13},
  {t:'Farmer Boy',a:'Laura Ingalls Wilder',ch:29},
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
 big:['Tell the chapter back in order: beginning, middle and end.','Which character made a choice today? Was it wise? Why?','What do you think will happen next, and why?','Pick one new word from the chapter. What do you think it means?','Where did this chapter happen? Describe the place so we can see it.','What did this chapter show about being brave, kind or honest?','Which character are you most like right now? Why?'],
 mid:['Who was in the chapter today?','What happened first? What happened last?','What was your favorite part, and why?','How did someone feel? How do you know?','What would you have done in that spot?','Tell one thing you could see, hear or smell in the chapter.'],
 small:['Who was in the story?','What happened in the story?','What was your favorite picture?','How did they feel: happy, sad or scared?']
};
const ageOf=k=>KIDS[k].age;
const YEARS=[476,530,432,529,622,800,793,878,1066,1100,1150,1095,1215,1271,1347,1429,1380,1415,1450,1492,1517,1526,1541,1554];
const UNITS=[['Creation',6,'#ffb72b'],['Plants',3,'#61ae60'],['Bugs',3,'#e9523f'],['Oceans',3,'#2fb7e8'],['Earth',3,'#b45309'],['Space',3,'#7c3aed'],['How things work',3,'#14204a']];
function unitOf(i){let n=0;for(const u of UNITS){if(i<n+u[1])return{name:u[0],c:u[2],at:i-n+1,of:u[1]};n+=u[1];}return null;}
function timeline(i){const y=YEARS[i];if(!y)return null;const pos=Math.max(0,Math.min(100,(y-400)/(1600-400)*100));
  return h('div',{class:'tl','aria-label':'Around the year '+y},h('div',{class:'tl-bar'},h('i',{style:'left:'+pos+'%'}),h('b',{style:'left:'+pos+'%'},'AD '+y)),h('div',{class:'tl-ends'},h('span',{},'400'),h('span',{},'Middle Ages'),h('span',{},'1600')));}
function areaChip(les,i,L){if(!les.area)return null;const n=L.filter(x=>x.area===les.area),at=n.indexOf(les)+1;
  return h('div',{class:'unit',style:'--uc:#0e7490'},h('b',{},les.area),h('span',{},'Part '+at+' of '+n.length),h('div',{class:'dots'},...n.map((_,j)=>h('i',{class:j<at?'on':''}))));}
function unitChip(i){const u=unitOf(i);if(!u)return null;return h('div',{class:'unit',style:'--uc:'+u.c},h('b',{},u.name),h('span',{},'Part '+u.at+' of '+u.of),h('div',{class:'dots'},...Array.from({length:u.of},(_,j)=>h('i',{class:j<u.at?'on':''}))));}
function prog(k){const s=OAK.load(),K=OAK.kidOf(s,k);K.prog=K.prog||{};const p=K.prog;
  if(!p.reading)p.reading={b:0,c:1};if(p.science==null)p.science=0;if(p.history==null)p.history=0;if(p.worldview==null)p.worldview=0;return{s,p};}
function setProg(k,fn){const{s,p}=prog(k);fn(p);OAK.save(s);}
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((m,n)=>m[0]-n[0]).map(x=>x[1]);

/* ---------- Reading ---------- */
function reading(k){
  clear();const plan=READING[k],{p}=prog(k),bi=Math.min(p.reading.b,plan.books.length-1),bk=plan.books[bi],c=p.reading.c;
  const tgt=OAK.tgt(k,'reading').target,unit=bk.unit||'chapter';
  const what=bk.ch?(unit==='reading'?'Reading '+c+' of '+bk.ch:'Chapter '+c+' of '+bk.ch):(unit==='poem'?'A few poems':unit==='fable'?'Two fables':'Chapter '+c);
  const how=plan.mode==='self'?'Read it on your own. About '+tgt+' minutes.':KIDS[k].pre?'Snuggle up. Mom or Dad reads it to you.':'Mom or Dad reads it with you. You read a page too!';
  const r=OAK.today(k).reading||{},t0=r.start||Date.now();
  const clock=h('div',{class:'clock'},'0:00'),bar=h('div',{class:'grow'},h('i'));
  const tick=()=>{const sec=Math.floor((Date.now()-t0)/1000);clock.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');bar.firstChild.style.width=Math.min(100,sec/60/tgt*100)+'%';};
  const iv=setInterval(tick,1000);U.onClean(()=>clearInterval(iv));tick();
  const pr=NARRATE[ageOf(k)],day=OAK.dayNum(),qs=[0,1,2].map(i=>pr[(day+i*2)%pr.length]).filter((v,i,a)=>a.indexOf(v)===i);
  const tell=h('div',{class:'card qa hidden-tell'},h('p',{class:'tag'},'TELL IT BACK'),...qs.map(q=>h('p',{class:'q sm'},q)),
    h('p',{class:'hint'},'Answer out loud to Mom or Dad.'),
    holdBtn('Grown-up: hold to finish',2000,()=>{
      setProg(k,p=>{const b=READING[k].books[Math.min(p.reading.b,READING[k].books.length-1)];
        const last=p.reading.b>=READING[k].books.length-1;p.reading.done=p.reading.done||[];
        if(b.ch&&p.reading.c>=b.ch){if(!p.reading.done.includes(b.t))p.reading.done.push(b.t);if(last)p.reading.all=true;else{p.reading.b++;p.reading.c=1;}}else p.reading.c++;});
      finished(k,'reading',{pass:true});}),
    bk.ch?null:holdBtn('Grown-up: we finished this book',2000,()=>{setProg(k,p=>{p.reading.done=p.reading.done||[];if(!p.reading.done.includes(bk.t))p.reading.done.push(bk.t);if(p.reading.b>=READING[k].books.length-1)p.reading.all=true;else{p.reading.b++;p.reading.c=1;}});finished(k,'reading',{pass:true});},'big ghost'));
  tell.style.display='none';
  const ready=h('button',{class:'big gold',on:{click:()=>{ready.remove();tell.style.display='';tell.scrollIntoView({behavior:'smooth',block:'start'});say(k,qs.join(' '));}}},KIDS[k].pre?'We read it!':'I read it!');
  app.append(sheet(k),
    h('div',{class:'card book'},h('p',{class:'tag',style:'color:#0f8f80'},'TODAY\'S BOOK'),h('p',{class:'q'},bk.t),h('p',{class:'hint'},bk.a),
      h('p',{class:'chap'},what),h('p',{class:'hint'},how),clock,bar),
    ready,tell,
    h('p',{class:'note'},'Book '+(bi+1)+' of '+plan.books.length+(p.reading.done&&p.reading.done.length?' · finished: '+p.reading.done.length:'')));
  app.querySelector('.top h1').textContent='Reading';
  say(k,'Today\'s book: '+bk.t+'. '+how);
}

/* ---------- Science and History lessons ---------- */
function lesson(k,s){
  clear();const L=(window.LESSONS||{})[s]||[];const{p}=prog(k);
  app.append(sheet(k));app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;
  if(!L.length){app.append(h('div',{class:'card'},h('p',{class:'q'},'Lessons are on their way.'),holdBtn('Grown-up: hold when it\'s done',2000,()=>finished(k,s,{pass:true}))));return;}
  const i=p[s]%L.length,les=L[i],lv=les[ageOf(k)]||les.mid,qs=lv.q.map(x=>({q:x.q,right:x.a[0],opts:shuffle(x.a)}));
  let qi=0,first=0;const body=h('div');
  const card=h('div',{class:'card lesson'},h('p',{class:'tag',style:'color:'+({science:'#17a34a',history:'#b45309',worldview:'#0e7490'})[s]},s.toUpperCase()+' · LESSON '+(i+1)+' OF '+L.length),
    s==='history'?timeline(i):s==='worldview'?areaChip(les,i,L):unitChip(i),h('p',{class:'q'},les.title),les.book?h('p',{class:'hint'},'Open: '+les.book):null,
    h('p',{class:'read'},lv.read),s==='worldview'&&les.verse?h('p',{class:'wv-verse'},les.verse):null,KIDS[k].pre?h('button',{class:'big ghost',on:{click:()=>say(k,lv.read)}},'🔊 Hear it again'):null,
    lv.do?h('details',{class:'do'},h('summary',{},'Try it'),h('p',{},lv.do)):null);
  const go=h('button',{class:'big gold',on:{click:()=>{go.remove();quiz();}}},'I\'m ready for questions');
  app.append(card,go,body);say(k,les.title+'. '+lv.read);
  function quiz(){body.innerHTML='';
    if(qi>=qs.length){const pass=first>=Math.ceil(qs.length*2/3);
      body.append(h('div',{class:'card qa'},h('p',{class:'tag'},'TELL IT BACK'),h('p',{class:'q sm'},lv.tell),h('p',{class:'hint'},first+' of '+qs.length+' right on the first try.'),
        holdBtn('Grown-up: hold to finish',2000,()=>{if(pass)setProg(k,p=>{p[s]=(p[s]||0)+1;});finished(k,s,{pass,pct:first/qs.length});})));
      say(k,lv.tell);body.scrollIntoView({behavior:'smooth',block:'start'});return;}
    const it=qs[qi];let tried=false,locked=false;
    const opts=h('div',{class:'opts'},...it.opts.map(o=>h('button',{class:'opt',on:{click:e=>{
      if(locked)return;if(o===it.right){locked=true;if(!tried)first++;e.currentTarget.classList.add('ok');tone(880,0,.1,'triangle',.08);setTimeout(()=>{qi++;quiz();},650);}
      else{tried=true;e.currentTarget.classList.add('bad');e.currentTarget.disabled=true;tone(200,0,.15,'sine',.06);}}}},o)));
    body.append(h('div',{class:'card qa'},h('div',{class:'prog'},h('i',{style:'width:'+(qi/qs.length*100)+'%'})),h('p',{class:'q sm'},it.q),opts,
      KIDS[k].pre?h('button',{class:'big ghost',on:{click:()=>say(k,it.q+' '+it.opts.join(', or '))}},'🔊 Hear it'):null));
    say(k,it.q+' '+it.opts.join(', or '));body.scrollIntoView({behavior:'smooth',block:'start'});
  }
}
U.reading=reading;U.lesson=lesson;U.READING=READING;
})();
