/* OAK TREE: Little Lessons, Agatha's pre-K path (Andres 12/21: "even more elementary... about to turn 5").
   Duolingo-style: short lessons of tap-the-picture questions, every word spoken, nothing to read.
   A wrong tap just wiggles and comes back later in the lesson. Nothing is lost; every lesson ends in a win.
   Progress: localStorage oakSprout:<kid> {n, log}. Results go to Dad's log as kind "sprout". */
(function(){
'use strict';
const U=window.SCHOOL_APP;if(!U)return;
const {h,clear,sheet,say,finished,app,KIDS}=U;
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const COLORS={red:'#d64545',blue:'#2f6fd6',yellow:'#f2c230',green:'#3c9d4e',orange:'#f08a24',purple:'#8a4fc9',pink:'#f07aa8',brown:'#8a5a33'};
const SHAPES=['circle','square','triangle','star','heart','rectangle'];
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const FIXED_CHARS=['apple','fish','bird','sheep']; // counting pictures
// Lesson plan: each entry is the new skill, the rest of the lesson reviews what came before.
const PATH=[
 {k:'color',set:['red','blue','yellow'],title:'Colors'},
 {k:'color',set:['green','orange','purple'],title:'More colors'},
 {k:'shape',set:['circle','square','triangle'],title:'Shapes'},
 {k:'count',max:3,title:'Count to 3'},
 {k:'number',set:[1,2,3],title:'Numbers 1, 2, 3'},
 {k:'letter',set:['A','B','C'],title:'Letters A, B, C'},
 {k:'size',title:'Big and small'},
 {k:'shape',set:['star','heart','rectangle'],title:'More shapes'},
 {k:'count',max:5,title:'Count to 5'},
 {k:'letter',set:['D','E','F'],title:'Letters D, E, F'},
 {k:'number',set:[4,5],title:'Numbers 4 and 5'},
 {k:'color',set:['pink','brown'],title:'Pink and brown'},
 {k:'letter',set:['G','H','I'],title:'Letters G, H, I'},
 {k:'count',max:7,title:'Count to 7'},
 {k:'letter',set:['J','K','L'],title:'Letters J, K, L'},
 {k:'number',set:[6,7],title:'Numbers 6 and 7'},
 {k:'letter',set:['M','N','O'],title:'Letters M, N, O'},
 {k:'count',max:10,title:'Count to 10'},
 {k:'letter',set:['P','Q','R'],title:'Letters P, Q, R'},
 {k:'number',set:[8,9,10],title:'Numbers 8, 9, 10'},
 {k:'letter',set:['S','T','U'],title:'Letters S, T, U'},
 {k:'letter',set:['V','W','X'],title:'Letters V, W, X'},
 {k:'letter',set:['Y','Z'],title:'Letters Y and Z'}];
// One true thing to end each lesson on. Genesis 1 is quoted from the KJV.
const TRUTH={color:'God made every color. And God saw that it was good.',shape:'God made the round sun and the shining stars.',count:'God knows how many stars there are. He calls them all by name.',number:'God knows how many stars there are. He calls them all by name.',letter:'God gave us words, so we can read His Word.',size:'God made the big whale and the little bird.'};
const PROMPT={
 color:x=>'Tap '+x+'.',shape:x=>'Tap the '+x+'.',number:x=>'Tap the number '+NUM[x]+'.',letter:x=>'Tap the letter '+x+'.',
 count:x=>'How many '+PL[x.what]+'?',size:x=>'Tap the '+x+' one.'};
const PL={apple:'apples',fish:'fish',bird:'birds',sheep:'sheep'};
const PASS=0.8; // same bar as math (Andres): under 80% first-try, the lesson repeats
const RIGHT=['That\'s it.','Yes! Good job.','You got it.','Well done.','That\'s right.'];
const WRONG=['Try again.','Look again.'];
const rnd=n=>Math.floor(Math.random()*n),pickN=(a,n)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=rnd(i+1);[b[i],b[j]]=[b[j],b[i]];}return b.slice(0,n);},shuffle=a=>pickN(a,a.length);
const load=k=>{try{return Object.assign({n:0,log:[]},JSON.parse(localStorage.getItem('oakSprout:'+k)||'{}'));}catch(e){return{n:0,log:[]};}};
const store=(k,v)=>{try{localStorage.setItem('oakSprout:'+k,JSON.stringify(v));}catch(e){}};
// what a unit has taught so far, for choices and review
function known(n){const K={color:new Set(),shape:new Set(),number:new Set(),letter:new Set(),count:0,size:0};
  PATH.slice(0,n+1).forEach(u=>{if(u.set)u.set.forEach(x=>K[u.k].add(x));if(u.k==='count')K.count=Math.max(K.count,u.max);if(u.k==='size')K.size=1;});return K;}
function item(kind,x,K){
  if(kind==='color'){const pool=[...K.color].filter(c=>c!==x),fill=Object.keys(COLORS).filter(c=>c!==x&&!pool.includes(c));const ch=shuffle([x,...pickN(pool.length>=2?pool:[...pool,...fill],2)]);return{kind,x,ch,ans:x};}
  if(kind==='shape'){const pool=[...K.shape].filter(c=>c!==x),fill=SHAPES.filter(c=>c!==x&&!pool.includes(c));return{kind,x,ch:shuffle([x,...pickN(pool.length>=2?pool:[...pool,...fill],2)]),ans:x};}
  if(kind==='letter'){const pool=[...K.letter].filter(c=>c!==x),fill=LETTERS.filter(c=>c!==x&&!pool.includes(c)&&c!=='I'&&c!=='O');return{kind,x,ch:shuffle([x,...pickN(pool.length>=2?pool:[...pool,...pickN(fill,2)],2)]),ans:x};}
  if(kind==='number'){const top=Math.max(3,...K.number),pool=[];for(let i=1;i<=top;i++)if(i!==x)pool.push(i);return{kind,x,ch:shuffle([x,...pickN(pool,2)]),ans:x};}
  if(kind==='count'){const what=FIXED_CHARS[rnd(FIXED_CHARS.length)],pool=[];for(let i=1;i<=Math.max(3,K.count);i++)if(i!==x)pool.push(i);return{kind,x:{n:x,what},ch:shuffle([x,...pickN(pool,2)]),ans:x};}
  if(kind==='size'){const what=FIXED_CHARS[rnd(FIXED_CHARS.length)];return{kind,x,what,ch:shuffle(['big','small']),ans:x};}}
function lesson(n){const u=PATH[Math.min(n,PATH.length-1)],K=known(Math.min(n,PATH.length-1)),out=[];
  // six on the new skill
  for(let i=0;i<6;i++){let x;
    if(u.k==='count')x=1+rnd(u.max);else if(u.k==='size')x=i%2?'big':'small';else x=u.set[i%u.set.length];
    out.push(item(u.k,x,K));}
  // two review, from anything learned before
  const prev=[];PATH.slice(0,Math.min(n,PATH.length-1)).forEach(p=>{if(p.set)p.set.forEach(x=>prev.push([p.k,x]));if(p.k==='count')prev.push(['count',1+rnd(p.max)]);if(p.k==='size')prev.push(['size','big']);});
  pickN(prev,2).forEach(([kd,x])=>out.push(item(kd,x,K)));
  return{u,items:shuffle(out)};}
// pictures
const svg=(w,inner,cls)=>h('span',{class:'sp-pic'+(cls?' '+cls:''),html:'<svg viewBox="0 0 100 100" width="'+w+'" height="'+w+'" aria-hidden="true">'+inner+'</svg>'});
const SHAPE_SVG={circle:'<circle cx="50" cy="50" r="38"/>',square:'<rect x="14" y="14" width="72" height="72" rx="6"/>',triangle:'<path d="M50 12 L90 84 L10 84 Z" stroke-linejoin="round"/>',
 star:'<path d="M50 8 L61 38 L93 39 L68 59 L77 90 L50 72 L23 90 L32 59 L7 39 L39 38 Z" stroke-linejoin="round"/>',heart:'<path d="M50 86 C20 64 8 46 14 30 C20 14 42 12 50 30 C58 12 80 14 86 30 C92 46 80 64 50 86 Z"/>',rectangle:'<rect x="6" y="26" width="88" height="48" rx="6"/>'};
const THING={apple:'<path d="M50 30 C30 18 10 30 14 56 C18 80 36 92 50 84 C64 92 82 80 86 56 C90 30 70 18 50 30 Z" fill="#d64545"/><path d="M50 30 Q52 16 60 10" stroke="#6b4a2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 20 Q70 10 78 18 Q66 26 56 20 Z" fill="#3c9d4e"/>',
 fish:'<path d="M18 50 Q42 22 70 40 L90 26 L88 74 L70 60 Q42 78 18 50 Z" fill="#2f8fd6"/><circle cx="32" cy="46" r="4" fill="#1b2a3a"/>',
 bird:'<ellipse cx="48" cy="56" rx="30" ry="22" fill="#f2c230"/><circle cx="70" cy="40" r="14" fill="#f2c230"/><path d="M82 40 L94 44 L82 48 Z" fill="#f08a24"/><circle cx="73" cy="37" r="3" fill="#1b2a3a"/><path d="M30 54 Q44 40 56 56" fill="#e0a91f"/>',
 sheep:'<g fill="#f4efe6" stroke="#cfc6b8" stroke-width="2"><circle cx="34" cy="50" r="16"/><circle cx="52" cy="42" r="17"/><circle cx="66" cy="54" r="15"/><circle cx="46" cy="60" r="16"/></g><ellipse cx="80" cy="46" rx="10" ry="12" fill="#3a3330"/><circle cx="83" cy="43" r="2" fill="#fff"/><g stroke="#3a3330" stroke-width="5" stroke-linecap="round"><path d="M38 72 V86"/><path d="M60 72 V86"/></g>'};
function face(c,big){ // the answer tile
  if(c.kind==='color')return svg(big?88:76,'<circle cx="50" cy="50" r="40" fill="'+COLORS[c.v]+'"/>');
  if(c.kind==='shape')return svg(big?88:76,'<g fill="#2e6b47">'+SHAPE_SVG[c.v]+'</g>');
  if(c.kind==='letter')return h('span',{class:'sp-glyph',translate:'no'},c.v);
  if(c.kind==='number'||c.kind==='count')return h('span',{class:'sp-glyph',translate:'no'},String(c.v),c.kind==='count'?h('span',{class:'sp-dots','aria-hidden':'true'},...Array.from({length:c.v},()=>h('i'))):null);
  if(c.kind==='size')return svg(c.v==='big'?96:44,THING[c.what]);}
function sprout(k){
  clear();app.append(sheet(k));app.querySelector('.top h1').textContent='Little Lessons';
  const st=load(k),n=st.n,L=lesson(n),name=KIDS[k].name;
  const queue=L.items.map((it,i)=>({...it,i})),first={};let done=0,lock=false;const total=queue.length;
  const body=h('div',{class:'sp'});app.append(body);
  const bar=h('div',{class:'sp-bar',role:'progressbar','aria-label':'Lesson progress','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':0},h('i'));
  const prog=()=>{const of=done+queue.length,p=of?Math.round(100*done/of):100;bar.firstChild.style.width=p+'%';bar.setAttribute('aria-valuenow',String(p));};
  const ask=it=>it.kind==='count'?PROMPT.count(it.x):PROMPT[it.kind](it.x);
  const intro=()=>{body.innerHTML='';
    body.append(h('div',{class:'card sp-intro'},
      h('p',{class:'tag'},'Lesson '+(n+1)),h('h2',{class:'les-title'},L.u.title),
      h('p',{class:'hint'},'Grown-ups: she just listens and taps. Each wrong tap comes back later, so every lesson ends in a win.'),
      h('button',{class:'big gold sp-go',on:{click:()=>{OakMotion.soft(q,body);}}},'Start')));
    say(k,'Let\'s learn, '+name+'. '+L.u.title+'.');};
  const q=()=>{body.innerHTML='';lock=false;
    if(!queue.length)return end();
    const it=queue[0];prog();
    const pic=it.kind==='count'?h('div',{class:'sp-count','aria-label':it.x.n+' '+(it.x.n===1?it.x.what:PL[it.x.what])},...Array.from({length:it.x.n},()=>svg(it.x.n>6?54:68,THING[it.x.what]))):
      it.kind==='size'?h('p',{class:'sp-ask-sub'},'Big or small?'):null;
    const tiles=h('div',{class:'sp-tiles sp-n'+it.ch.length},...it.ch.map(v=>{const b=h('button',{class:'sp-tile','aria-label':String(it.kind==='number'||it.kind==='count'?NUM[v]:v)},face({kind:it.kind,v,what:it.what}));
      b.addEventListener('click',()=>pickIt(b,v));return b;}));
    const again=h('button',{class:'sp-hear','aria-label':'Hear it again',html:'<svg viewBox="0 0 24 24" width="28" height="28"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',on:{click:()=>say(k,ask(it))}});
    body.append(bar,h('div',{class:'sp-q'},again,h('p',{class:'sp-ask'},ask(it))),pic||'',tiles);
    if(window.OAKVOICE&&OAKVOICE.turn)OAKVOICE.turn();
    say(k,ask(it));
    function pickIt(b,v){if(lock)return;
      if(v===it.ans){lock=true;b.classList.add('ok');if(!(it.i in first))first[it.i]=true;done++;queue.shift();prog();
        U.tone&&U.tone(880,0,.09,'sine',.07);U.tone&&U.tone(1320,.1,.12,'sine',.06);
        say(k,RIGHT[rnd(RIGHT.length)]);setTimeout(()=>{if(body.isConnected)OakMotion.soft(q,body);},1100);}
      else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');b.disabled=true;if(!(it.i in first))first[it.i]=false;
        say(k,WRONG[rnd(WRONG.length)]+' '+ask(it));
        // after one miss, it also comes back at the end for one more go
        if(!it.again){it.again=1;queue.push({...it,again:1,ch:shuffle(it.ch)});}}}
  };
  const end=()=>{const got=Object.values(first).filter(Boolean).length,pct=got/total,ok=pct>=PASS;body.innerHTML='';
    store(k,{n:ok?n+1:n,log:[...(st.log||[]),{n,got,of:total,d:new Date().toISOString().slice(0,10)}].slice(-60)});
    log(got,ok);
    const t=ok?TRUTH[L.u.k]:'Good trying. We will play this one again next time.';
    body.append(h('div',{class:'card sp-end'},svg(120,'<circle cx="50" cy="56" r="30" fill="#b8742f"/><path d="M22 44 Q50 18 78 44 Z" fill="#6b4a2b"/><path d="M50 26 Q52 14 58 10" stroke="#6b4a2b" stroke-width="5" fill="none" stroke-linecap="round"/>','sp-acorn'),
      h('h2',{class:'les-title'},ok?'Lesson done':'Nice try'),h('p',{class:'q sm'},t),
      h('button',{class:'big gold',on:{click:()=>finished(k,'sprout',{pass:ok,pct})}},'Get my acorns')));
    say(k,ok?'Lesson done. Great work, '+name+'. '+t:'Nice try, '+name+'. '+t);};
  const log=(got,ok)=>{try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'sprout',kid:k,lesson:n,title:L.u.title,got,of:total,pass:ok,date:new Date().toISOString()}));
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}};
  intro();
}
// every fixed line Agatha can hear, for the voice recordings
function lines(name){const S=new Set();
  Object.keys(COLORS).forEach(c=>S.add(PROMPT.color(c)));SHAPES.forEach(s=>S.add(PROMPT.shape(s)));
  for(let i=1;i<=10;i++)S.add(PROMPT.number(i));LETTERS.forEach(l=>S.add(PROMPT.letter(l)));
  FIXED_CHARS.forEach(w=>S.add('How many '+PL[w]+'?'));S.add(PROMPT.size('big'));S.add(PROMPT.size('small'));
  RIGHT.forEach(x=>S.add(x));WRONG.forEach(x=>S.add(x));
  PATH.forEach(u=>S.add('Let\'s learn, '+name+'. '+u.title+'.'));
  Object.values(TRUTH).forEach(t=>S.add('Lesson done. Great work, '+name+'. '+t));S.add('Nice try, '+name+'. Good trying. We will play this one again next time.');
  return[...S];}
U.sprout=sprout;U.SPROUT={PATH,lesson,lines,load};
})();
