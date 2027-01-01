'use strict';
/* Hymnal Heroes (Andres, Jan 1 2027): notes fall onto the keys and she plays them on the real piano. The iPad listens with its microphone, or by cable when one is
   plugged in. Each hymn has a ladder of steps: the falling notes come first, then the page of music takes over, and the last step is the page alone.
   Practice waits for her and is never scored. Play it for real keeps time; 80% passes and opens the next step. The first real try of the day can win acorns.
   The rules are in piano/heroes-core.js. ?try=1 is for a parent: nothing is saved or sent. */
(function(){
const K=KIT,$=K.$,kid=K.kid,C=HHCore,KEY='oakHeroes:'+kid,Q=new URLSearchParams(location.search),TRY=Q.get('try')==='1',YOUNG=K.YOUNG;
const mem=()=>TRY?(mem.t=mem.t||{}):K.rd(KEY,{}),keep=f=>{if(TRY)return f(mem());const s=K.rd(KEY,{});f(s);K.wr(KEY,s);};
keep(s=>{s.seen=1;});
/* easiest first */
const PK={new_britain:4,st_anne_croft:4};   // these two tunes begin on an upbeat, so the bar lines move one beat
const IDS=['hamburg_mason','pentecost_boyd','barre_clark','jesus_loves_me_this_i_know_bradbury','old_hundredth_bourgeois','new_britain','st_anne_croft','ellesdie_mozart','nicaea_dykes','hyfrydol_prichard'];
const SONGS=IDS.map(id=>PP_LIB.find(t=>t.id===id)).filter(Boolean).map(t=>PK[t.id]&&!t.pk?Object.assign({},t,{pk:PK[t.id]}):t),NO={old_hundredth_bourgeois:'100B',barre_clark:'106B'},no=t=>NO[t.id]||t.tph[0];
/* part: S tune, B bass, SB both. bpm is a quarter note. fall: notes fall. letters: names on the keys and the notes. page: the music is shown. */
const ST=(say,part,bpm,o)=>Object.assign({say,part,bpm},o);
const STEPS=YOUNG?[ST('The first line, slowly','S',44,{fall:1,letters:1,lines:1}),ST('Two lines','S',46,{fall:1,letters:1,lines:2}),ST('The whole tune','S',50,{fall:1,letters:1}),ST('The whole tune with the page','S',54,{fall:1,letters:1,page:1})]
 :kid==='ada'?[ST('Falling notes with letters','S',52,{fall:1,letters:1}),ST('Falling notes and the page','S',58,{fall:1,page:1}),ST('The page alone','S',62,{page:1}),ST('Left hand, from the page','B',58,{fall:1,page:1}),ST('The page alone, full speed','S',84,{page:1})]
 :[ST('Both hands, falling notes','SB',50,{fall:1,letters:1}),ST('Both hands, falling notes and the page','SB',56,{fall:1,page:1}),ST('Both hands, the page alone','SB',60,{page:1}),ST('Both hands, a little faster','SB',72,{page:1}),ST('Both hands, full speed','SB',88,{page:1})];
const WIN=YOUNG?300:kid==='ada'?250:210;
const got=(t,i)=>((mem().best||{})[t.id]||[])[i]||0,passed=(t,i)=>got(t,i)>=80,next=t=>{const i=STEPS.findIndex((s,j)=>!passed(t,j));return i<0?STEPS.length-1:i;};
const PC=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],nm=(m,ks)=>PPStaff.name(m,ks||0),say=(m,ks)=>nm(m,ks).replace('♭',' flat').replace('♯',' sharp'),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');

/* ---------- ears ---------- */
const ear=new Ear();ear.worklet='piano/ear-worklet.js';
let touch=false;                                  // no microphone here: she may use the keys on the screen, and nothing is scored for acorns
const judge={heard:(s,m)=>ear.heard(s,m),sure:s=>ear.sure(s),ring:s=>ear.ring(s),chord:(s,ms)=>ear.check4(s,ms),cable:()=>touch||ear.cable()};
ear.onState(s=>{earChip();if(!G)return;if(s==='on')return;if(G.live&&!touch&&s!=='on'&&s!=='starting')lost();});
function earChip(){const e=$('ears');e.hidden=!G;e.firstElementChild.textContent=touch?'Screen keys':ear.cable()?'Cable':ear.state==='on'?'Listening':Ear.words(ear.state).t||'';}
let asking=0;
function askEars(then){K.uncard();touch=false;clearInterval(asking);let shown='';const t0=performance.now();
  const buttons=w=>{K.card(`<h1>${w.t}</h1><p>${w.help}</p><div class="acts"><button class="go alt" id="scr">Use screen keys</button><button class="go" id="again">Listen again</button></div><button class="go alt wide" id="bk">Back to the hymns</button>`);
    $('again').onclick=()=>{ear.renew().catch(()=>{});askEars(then);};$('scr').onclick=()=>{clearInterval(asking);ear.stop();touch=true;K.uncard();then();};$('bk').onclick=menu;};
  // watch the ears until they hear, and never leave her on a card with no way off it
  const look=()=>{const s=ear.state,age=performance.now()-t0;
    if(s==='on'){clearInterval(asking);K.uncard();return then();}
    const want=s==='starting'&&age<7000||s==='off'&&age<1500||s==='asleep'&&age<1500?'wait':s;if(want===shown)return;shown=want;
    if(want==='wait')K.card('<h1>Waking my ears…</h1><p>If the iPad asks to use the microphone, tap Allow.</p>');
    else buttons(s==='starting'||s==='off'?{t:'Waking my ears…',help:'This is taking a while. If the iPad asks to use the microphone, tap Allow.'}:Ear.words(s));};
  if(ear.state!=='on')ear.start().catch(()=>{});look();if(ear.state!=='on')asking=setInterval(look,150);}

/* ---------- one round ---------- */
let G=null,gen=0;
const beatOf=t=>{const n=parseInt(t.ts);return n%3===0&&n<12?3:4;};
function open(t,i){const s=STEPS[i],song=C.build(t,s.part,s.lines);return{t,i,s,song,all:C.build(t,s.part).lines.length,ms:60000/s.bpm/4,beats:beatOf(t)};}
function start(t,i,wait,line){const my=++gen;askEars(()=>{if(my!==gen)return;begin(t,i,wait,line);});}
function begin(t,i,wait,line){K.uncard();clearLoop();
  G=open(t,i);G.wait=wait;G.live=true;G.flash={};G.t00=Date.now();$('list').hidden=true;$('play').hidden=false;
  $('ttl').innerHTML=`<b>${esc(t.title)}</b><span>${wait?'Practice':'For real'}, step ${i+1} of ${STEPS.length}</span>`;
  G.run=new C.Run(G.song,{wait,ms:G.ms,win:Math.min(WIN,G.ms*3.2),ear:judge,on:{hit,wrong,oct,miss,end}});
  earChip();rowChip();G.ln=-1;layout();page(line||0);
  const lead=wait?G.ms*4*1.5:900+G.beats*G.ms*4,first=G.run.T[wait&&line?G.run.T.findIndex(x=>x.line>=line):0].o;
  G.t0=performance.now()+lead-(wait?first*G.ms:0);G.run.begin(G.t0,wait?line:0);
  if(wait){K.tell(YOUNG?'Press the glowing key':'I wait for you. Take your time.',2600);}
  else{G.ticks=[];for(let b=0;b<G.beats;b++)G.ticks.push(G.t0-(G.beats-b)*G.ms*4);}
  G.off=ear.onStrike(st=>strike(st));K.untell&&0;}
function strike(st){if(!G||!G.live)return;if(!st.virtual&&ear.ring(st))return;G.run.strike(st);}
function endLoop(){if(G){G.live=false;if(G.off)G.off();G.off=null;}$('help').hidden=true;}
function clearLoop(){endLoop();G=null;}
const NAMEOF=x=>x.need.filter(n=>!n.got).map(n=>say(n.m,G.t.ks)).join(' and ');
function glow(m,c){G.flash[m]={t:performance.now(),c};}
function hit(x,ns,d,full){const top=ns.find(n=>n.hand==='R')||ns[0];hop(top.m);ns.forEach(n=>{glow(n.m,n.hand);mark(x,n,'ok');spark(n.m,n.hand);if(n.also)mark(x,Object.assign({},n,n.also),'ok');});
  if(G.wait){G.bad=null;if(full)K.untell();}if(full)rowChip();if(touch)return;}
function wrong(x,st){glow(st.best,'bad');rowChip();if(G.wait&&x){x.slips=(x.slips||0)+1;K.tell(`That was ${say(st.best,G.t.ks)}. Find ${NAMEOF(x)}.`,2600);}}
function oct(x){if(G.wait)K.tell(`Right letter! Find the ${NAMEOF(x)} that glows.`,2600);x.show=1;}
// one note's color on the page: green heard, gray not heard, red missed
function stain(x,n){const c=n.got?'ok':n.skip||x.state==='skip'?'skip':x.state==='miss'?'bad':'';if(!c)return;mark(x,n,c);if(n.also)mark(x,Object.assign({},n,n.also),c);}
function miss(x){x.need.forEach(n=>stain(x,n));rowChip();}
function rowChip(){const e=$('row');e.hidden=!G;if(!G)return;const n=G.run?G.run.run:0;G.row=n;e.classList.toggle('prac',!!G.wait);e.innerHTML=G.wait?'Practice':`<b>${n}</b> in a row`;}
function lost(){if(!G||!G.live)return;const{t,i,wait}=G;refund(G);endLoop();const w=Ear.words(ear.state);
  K.card(`<h1>I lost the sound</h1><p>${w.help||''} ${wait?'':'That one doesn’t count.'}</p><div class="acts"><button class="go alt" id="bk">Back</button><button class="go" id="again">Listen again</button></div>`);
  $('bk').onclick=menu;$('again').onclick=()=>{const my=++gen;ear.stop();askEars(()=>{if(my===gen)begin(t,i,wait,0);});};}

/* ---------- the end of a round ---------- */
function end(sc){const g=G;endLoop();const show=(g.wait?donePractice:doneReal)(g,sc);setTimeout(()=>{if(G===g)show();},g.wait?500:900);}   // what she earned is written down at once
function donePractice(g){const f=g.run.firsts(),pct=f.of?Math.round(100*f.right/f.of):0,r=g.run.rough();
  log(g,{kind:'pianoHero',mode:'practice',right:f.right,of:f.of});
  const ready=pct>=80;return()=>{K.win();K.card(`<h1>You played it to the end!</h1><p>${f.right} of ${f.of} right the first time.${ready?' You sound ready to play it for real.':''}</p><div class="acts"><button class="go${ready?' alt':''}" id="prac">${r>0?'Practice line '+(r+1):'Practice again'}</button><button class="go${ready?'':' alt'}" id="real">Play it for real</button></div><button class="quiet" id="bk">All hymns</button>`);
  $('prac').onclick=()=>start(g.t,g.i,true,r>0?r:0);$('real').onclick=()=>start(g.t,g.i,false);$('bk').onclick=menu;};}
function doneReal(g,sc){const pct=Math.floor(sc.pct*100+1e-9),silent=judge.cable()?!g.run.heard:g.run.heard<Math.max(2,sc.notes*.15);   // a stray sound is not a try, but wrong keys are
  if(sc.deaf||silent){refund(g);log(g,{kind:'pianoHero',mode:'unheard',right:sc.right,of:sc.of,skip:sc.skip});
    const all=g.run.T.flatMap(t=>t.need),had=h=>{const n=all.filter(k=>k.hand===h);return n.length?n.filter(k=>k.got).length/n.length:1;},one=!silent&&had('R')>.6&&had('L')<.3?'left':!silent&&had('L')>.6&&had('R')<.3?'right':'';
    return()=>{K.card(`<h1>${one?`I couldn’t hear your ${one} hand`:'I couldn’t hear you well'}</h1><p>That one doesn’t count. ${one?'This step is for both hands together.':'Put the iPad on the piano, near the keys, and turn the piano up a little.'}</p><div class="acts"><button class="go alt" id="bk">All hymns</button><button class="go" id="again">Try again</button></div>`);
    $('bk').onclick=menu;$('again').onclick=()=>start(g.t,g.i,false);};}
  const counts=!touch||YOUNG,pass=sc.pass&&counts;if(pass&&g.try&&!touch)g.paid=K.pay(g);
  const was=got(g.t,g.i),up=pass&&!passed(g.t,g.i);if(counts&&pct>was)keep(s=>{s.best=s.best||{};const a=s.best[g.t.id]=s.best[g.t.id]||[];for(let k=0;k<g.i;k++)a[k]=a[k]||0;a[g.i]=pct;});
  log(g,{kind:'pianoHero',mode:'real',right:sc.right,of:sc.of,extra:sc.extra,skip:sc.skip,pct,late:sc.late,streak:sc.streak,acorns:g.paid||0,touch:touch?1:undefined});
  const last=g.i===STEPS.length-1,r=g.run.rough(),line=r>=0&&g.song.lines.length>1?`Line ${r+1} was the hardest.`:'';
  return()=>{if(pass)K.win();
  const L=!pass&&g.s.page&&g.song.lines[r]?r:-1;if(L>=0){G=g;G.ln=-1;page(L);}const show=L>=0&&G.refs[L]?`<div class="rough">${G.refs[L].svg.outerHTML}</div>`:'';
  K.card(`<h1>${pass?(last?'You know this hymn!':'You passed!'):sc.pass?'Well played':sc.pct>=.7?'So close':'Good try'}</h1><div class="fig${pass?' gold':''}">${pct}%</div><p>${g.paid?`<span class="nuts" aria-hidden="true"><img src="${pic()}" alt="">${Array.from({length:g.paid},(_,k)=>`<i style="--k:${k}">${ACORN}</i>`).join('')}</span><b>You won ${g.paid} acorns on your first try.</b><br>`:''}${sc.skip?`I heard ${sc.notes-sc.skip} of the ${sc.notes} notes, and ${sc.right===sc.notes-sc.skip?'every one was':sc.right===1?'1 was':sc.right+' were'} right.`:`${sc.right} of ${sc.notes} notes right.`} ${sc.extra?`${sc.extra} extra ${sc.extra===1?'note':'notes'} cost you points. `:''}${pass?(up&&!last?'The next step is open.':'Longest run: '+sc.streak+' in a row.'):sc.pass?'Play it on the piano to open the next step.':'80% passes. '+line}</p>${show}
   <div class="acts">${pass&&!last?`<button class="go alt" id="again">Play again</button><button class="go" id="nx">Next step</button>`:pass?`<button class="go alt" id="again">Play again</button><button class="go" id="bk2">All hymns</button>`:`<button class="go alt" id="again">Play again</button><button class="go" id="prac">${r>0?'Practice line '+(r+1):'Practice it'}</button>`}</div>${pass&&last?'':'<button class="quiet" id="bk">All hymns</button>'}`);
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};on('again',()=>start(g.t,g.i,false));on('nx',()=>song(g.t,g.i+1));on('prac',()=>start(g.t,g.i,true,r>0?r:0));on('bk',menu);on('bk2',menu);};}
function log(g,o){if(TRY)return;K.log(Object.assign(o,{hymn:no(g.t),tune:g.t.id,step:g.i+1,part:g.s.part,by:touch?'screen':ear.cable()?'cable':'mic',secs:Math.round((Date.now()-g.t00)/1000)}));}

/* ---------- the page of music ---------- */
function page(li){if(!G||G.ln===li)return;G.ln=li;const P=$('paper');P.textContent='';G.refs={};if(!G.s.page){size();return;}
  // the line she is playing is as big as the screen allows; the lines after it are smaller, and only if they fit above the keys
  const room=innerHeight-P.getBoundingClientRect().top-(G.s.fall?innerHeight*.5:190),base=G.s.part==='SB'?250:150,more=!G.s.fall&&G.song.lines[li+1]?base*PRE+8:0;
  let z=Math.max(.85,Math.min(1.5,(G.s.fall?innerHeight*.3:room-more)/base));add(li,z);for(let k=0;k<4&&P.offsetHeight>room&&z>.6;k++){z=Math.max(.6,z*.86);drop(li);add(li,z);}
  if(!G.s.fall)for(let k=li+1;k<li+4&&G.song.lines[k];k++){add(k,PRE);if(P.offsetHeight>room){drop(k);break;}}
  function add(k,z){const d=document.createElement('div');d.className='ln'+(k>li?' next':'')+(G.s.part==='SB'?' gr':'');P.append(d);draw(d,k,z);}
  function drop(k){P.lastChild.remove();delete G.refs[k];}
  G.run.T.forEach(x=>{if(G.refs[x.line])x.need.forEach(n=>stain(x,n));});size();}
const PRE=.72;
function draw(d,k,z){const L=G.song.lines[k],full=d.clientWidth-(G.s.part==='SB'?40:24),ml=C.meas(G.t.ts),grand=G.s.part==='SB',parts=L.parts.filter(p=>p.notes.length),ix=parts.map(p=>L.parts.indexOf(p));if(!parts.length)return 0;
  const nM=Math.max(1,Math.ceil((L.o1-L.o0)/ml)),head=92+Math.abs(G.t.ks)*10,tight=head+nM*30+Math.max(...parts.map(p=>p.notes.length))*34;z=Math.min(z,Math.max(.6,full/tight));const one=full/(head+nM*126);if(one<z&&one>=.8)z=one;   // one row of music when it still reads well
  const W=Math.round(full/z),mw=Math.max(W<600?105:120,Math.floor((W-head)/(nM+1))-1);
  const inner=document.createElement('div');d.append(inner);const refs=PPStaff.draw(inner,{grand,clef:parts[0].clef,ks:G.t.ks,ts:G.t.ts,pk:G.t.pk,parts,width:W,mw,labels:!!G.s.letters,fingers:false,showTime:k===0,cut:true,more:k<G.song.lines.length-1,part:G.song.lines.length<G.all,aria:'Line '+(k+1)+' of '+G.t.title});
  const sv=d.querySelector('svg');if(!sv.getAttribute('viewBox'))sv.setAttribute('viewBox',`0 0 ${sv.getAttribute('width')} ${sv.getAttribute('height')}`);sv.style.width='100%';sv.style.height='auto';
  const R=G.refs[k]={d,svg:sv,by:{},all:{}};refs.forEach(r=>{const key=ix[r.p]+'.'+r.i;if(!R.by[key])R.by[key]=r.sn;(R.all[key]=R.all[key]||[]).push(r.sn);});
  const ph=document.createElement('div');ph.className='ph';ph.hidden=true;d.prepend(ph);R.ph=ph;return z;}
const COL={ok:'#17a34a',bad:'#e0412b',skip:'#8a8f8c'};
function tint(sn,how){const e=sn.getSVGElement&&sn.getSVGElement();if(!e)return;e.querySelectorAll('path,rect,text').forEach(q=>{q.setAttribute('fill',COL[how]);if(q.getAttribute('stroke')&&q.getAttribute('stroke')!=='none')q.setAttribute('stroke',COL[how]);});}
function mark(x,n,how){const R=G.refs&&G.refs[x.line],sn=R&&R.by[n.p+'.'+n.i];if(!sn)return;R.all[n.p+'.'+n.i].forEach(q=>tint(q,how));const e=sn.getSVGElement&&sn.getSVGElement();if(!e)return;
  // a missed note gets a cross as well, for anyone who cannot tell red from green
  if(how==='bad'&&!e.dataset.x){e.dataset.x=1;const y=sn.getYs()[0],cx=sn.getAbsoluteX()+6,up=y<sn.getStave().getYForLine(2)?-17:17,c=document.createElementNS('http://www.w3.org/2000/svg','path');c.setAttribute('d',`M${cx-5} ${y+up-5}l10 10m0-10l-10 10`);c.setAttribute('stroke',COL.bad);c.setAttribute('stroke-width','2.5');c.setAttribute('stroke-linecap','round');c.setAttribute('fill','none');R.svg.append(c);}}
function spot(x){const R=G.refs[x.line];if(!R)return null;for(const n of x.need){const sn=R.by[n.p+'.'+n.i];if(sn){const a=R.svg.getBoundingClientRect(),b=R.d.getBoundingClientRect(),k=a.width/(+R.svg.getAttribute('width')||1),s=sn.getStave();let top=s.getY();if(G.s.part==='SB'&&n.p==1){const ys=Object.keys(R.by).filter(q=>q[0]==='0').map(q=>R.by[q].getStave().getY()).filter(y=>y<top);if(ys.length)top=Math.max(...ys);}return{x:(sn.getAbsoluteX()+6)*k+a.left-b.left-1,y:top*k+a.top-b.top-1,k};}}return null;}
function head(){const T=G.run.T;if(!G.s.page)return;let a=null,b=null;if(G.wait)a=T[G.run.i];else{for(const x of T)if(x.o<=G.run.pos)a=x;else{b=x;break;}a=a||T[0];}if(!a)return;
  if(a.line!==G.ln)page(a.line);const R=G.refs[a.line];if(!R)return;const p=spot(a);if(!p){R.ph.hidden=true;return;}let px=p.x;
  if(!G.wait&&b&&b.line===a.line&&G.run.pos>a.o){const q=spot(b);if(q&&Math.abs(q.y-p.y)<4)px+=(q.x-p.x)*(G.run.pos-a.o)/(b.o-a.o);}
  const pw=G.wait?30*p.k:6;R.ph.style.width=pw+'px';R.ph.style.marginLeft=-pw/2+'px';R.ph.style.opacity=G.wait?'':.8;R.ph.hidden=false;const grand=G.s.part==='SB';R.ph.style.height=(grand?190:100)*p.k+'px';R.ph.style.transform=`translate(${px}px,${p.y+22*p.k}px)`;}

/* ---------- the falling notes and the keys ---------- */
const cv=$('c'),x=cv.getContext('2d'),BLK=[1,3,6,8,10],isB=m=>BLK.includes(((m%12)+12)%12);let W=0,H=0,D=1,keys=[],kx={},sparks=[];
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),PAL={R:css('--R'),L:css('--L'),bad:css('--bad'),t1:css('--t1'),t2:css('--t2'),bg:css('--bg'),hair:css('--hair')};
function layout(){if(!G)return;const h=innerHeight,grand=0;
  let lo=G.song.lo,hi=G.song.hi;if(lo>60&&lo<68)lo=60;if(hi<60&&hi>52)hi=60;   // middle C is the key everyone can find
  while(isB(lo))lo--;while(isB(hi))hi++;const cnt=()=>{let c=0;for(let m=lo;m<=hi;m++)if(!isB(m))c++;return c;};const min=YOUNG?8:10;let f=0;while(cnt()<min){if(f++%2)do lo--;while(isB(lo));else do hi++;while(isB(hi));}G.lo=lo;G.hi=hi;size();}
function size(){if(!G)return;const r=$('stage').getBoundingClientRect();W=r.width;H=r.height;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;
  keys=[];for(let m=G.lo;m<=G.hi;m++)if(!isB(m))keys.push(m);const pad=14,w=Math.min(96,(W-pad*2)/keys.length),x0=(W-w*keys.length)/2;kx={};keys.forEach((m,i)=>{kx[m]={x:x0+i*w,w,b:0};});for(let m=G.lo;m<=G.hi;m++)if(isB(m)){const a=kx[m-1];if(a)kx[m]={x:a.x+w-w*.3,w:w*.6,b:1};}
  G.kh=Math.min(G.s.fall?200:230,Math.max(110,H*(G.s.fall?.3:.9)),w*4.6);G.ky=H-G.kh-10;}
addEventListener('resize',()=>{if(!G||!G.run)return;const l=G.ln;G.ln=-1;layout();page(l);});
// a flat or sharp sign sits close to its letter, whatever font it comes from
function letter(t,cx,y,f){if(t.length<2){x.fillText(t,cx,y);return;}x.font=`700 ${f*.9}px Figtree,sans-serif`;x.textAlign='left';const a=x.measureText(t[0]).width,m=x.measureText(t[1]),b=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,l=cx-(a+1+b)/2;x.fillText(t[0],l,y);x.fillText(t[1],l+a+1+m.actualBoundingBoxLeft,y);x.textAlign='center';}
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
function spark(m,c){const k=kx[m];if(!k||K.calm)return;for(let i=0;i<9;i++)sparks.push({x:k.x+k.w/2,y:G.ky,vx:(Math.random()-.5)*260,vy:-120-Math.random()*240,t:0,d:.45+Math.random()*.3,c:PAL[c]||PAL.R});}
function paint(now,dt){x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);const T=G.run.T,pos=G.run.pos,ky=G.ky,kh=G.kh,S=G.s;
  const cur=G.wait?T[G.run.i]:null,hint=cur&&(S.letters||S.fall||cur.stuck>3500||cur.show||cur.wrong>1)&&pos>=cur.o-.5;
  if(S.fall){const sp=Math.max(7,Math.min(20,ky/34)),top=pos+ky/sp;
    // lanes and bar lines
    x.strokeStyle=PAL.hair;x.lineWidth=1;x.globalAlpha=.55;keys.forEach(m=>{if([0,5].includes(m%12)){x.beginPath();x.moveTo(kx[m].x+.5,0);x.lineTo(kx[m].x+.5,ky);x.stroke();}});x.globalAlpha=1;
    const ml=C.meas(G.t.ts),pk=G.t.pk||0;for(let o=Math.ceil((pos-pk)/ml)*ml+pk;o<top;o+=ml){const y=ky-(o-pos)*sp;x.strokeStyle=PAL.hair;x.beginPath();x.moveTo(kx[keys[0]].x,y);x.lineTo(kx[keys[keys.length-1]].x+kx[keys[0]].w,y);x.stroke();}
    x.save();x.beginPath();x.rect(0,0,W,ky);x.clip();
    for(const t of T){if(t.state==='past')continue;for(const n of t.need){const y1=ky-(t.o-pos)*sp,h=Math.max(20,n.d*sp-5),y0=y1-h;if(y1<-4||y0>ky+4)continue;const k=kx[n.m];if(!k)continue;const gone=t.state==='miss'||t.state==='skip';
      const w=k.b?k.w:k.w*.78,px=k.b?k.x:k.x+k.w*.11;x.globalAlpha=gone?.22:n.got?.5:1;x.fillStyle=PAL[n.hand];rr(px,y0,w,h,Math.min(10,w*.28));x.fill();
      if(S.letters&&!n.got&&h>=20){const f=Math.min(26,w*.62);x.fillStyle=K.day&&n.hand==='L'?'#fff':'#1c1a10';x.font=`700 ${f}px Figtree,sans-serif`;x.textAlign='center';x.textBaseline='alphabetic';const ty=Math.min(y1-Math.max(7,(Math.min(h,40)-f)/2),ky-8);if(ty-f*.76>=y0)letter(nm(n.m,G.t.ks),px+w/2,ty,f);}   // the letter waits at the line until the note is over
      x.globalAlpha=1;}}
    x.restore();}
  // keys
  const ask=new Map();if(hint)cur.need.forEach(n=>{if(!n.got)ask.set(n.m,n.hand);});
  const face=(m)=>{const f=G.flash[m],k=kx[m],a=f?1-(now-f.t)/(f.c==='bad'?700:420):0;const down=a>0;let c=k.b?'#20261f':'#f3f1e8';x.fillStyle=c;const h=k.b?kh*.6:kh;rr(k.x+(k.b?0:1),ky,k.w-(k.b?0:2),h,[0,0,8,8]);x.fill();
    if(k.b||K.day){x.strokeStyle=k.b?'rgba(255,255,255,.14)':'#a9ada4';x.lineWidth=1;x.stroke();}
    if(ask.has(m)){x.globalAlpha=K.calm?.8:.62+.28*Math.sin(now/260);x.fillStyle=PAL[ask.get(m)];x.fill();x.globalAlpha=1;}
    if(down){x.globalAlpha=Math.min(1,a*1.4);x.fillStyle=f.c==='bad'?PAL.bad:PAL[f.c];x.fill();x.globalAlpha=1;}else if(f)delete G.flash[m];
    if(!k.b){const ltr=S.letters||S.fall&&YOUNG;if(ltr||m===60){const f2=Math.min(ltr?26:15,k.w*(ltr?.5:.3));x.fillStyle='#3a423c';x.textAlign='center';x.textBaseline='alphabetic';if(ltr){x.font=`700 ${f2}px Figtree,sans-serif`;x.fillText(nm(m,0),k.x+k.w/2,ky+kh-14);}
      if(m===60){x.font=`600 ${Math.min(14,k.w*.27)}px Figtree,sans-serif`;x.fillText('middle',k.x+k.w/2,ky+kh-14-(ltr?f2+2:Math.min(14,k.w*.27)+1));if(!ltr)x.fillText('C',k.x+k.w/2,ky+kh-12);}}}};
  keys.forEach(face);for(let m=G.lo;m<=G.hi;m++)if(isB(m)&&kx[m])face(m);
  mascot(now);
  sparks=sparks.filter(p=>(p.t+=dt)<p.d);sparks.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;x.globalAlpha=1-p.t/p.d;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,3.2,0,7);x.fill();});x.globalAlpha=1;}
/* the squirrel stands on the last key she got right, above its letter and below the falling notes */
let sq=null;function hop(m){const k=kx[m];if(!k)return;const to=k.x+k.w/2;sq={g:G,m,from:sq&&sq.g===G?sq.x:to,x:sq&&sq.g===G?sq.x:to,t:performance.now()};}
function mascot(now){if(!sq||sq.g!==G){const m=keys.includes(60)?60:keys[Math.floor(keys.length/2)];hop(m);if(!sq)return;}if(!kx[sq.m])return;const to=kx[sq.m].x+kx[sq.m].w/2,p=K.calm?1:Math.min(1,(now-sq.t)/260),far=Math.abs(to-sq.from);sq.x=sq.from+(to-sq.from)*p*(2-p);const up=Math.sin(p*Math.PI)*Math.min(46,20+far*.12),s=Math.min(.85,G.kh/230);
  K.squirrel(sq.x,(isB(sq.m)?G.ky+G.kh*.6-8:G.ky+G.kh-(sq.m===60&&kx[60].w>40?64:40))-up,s,{air:p<1?1:0,face:to<sq.from-1?-1:1});}
let was=0;function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-was)/1000||0);was=now;if(!G||!G.run||$('play').hidden)return;now=performance.now();
  if(G.live){if(G.ticks&&G.ticks.length){if(now>=G.ticks[0]){const n=G.beats-G.ticks.length+1;G.ticks.shift();K.tell(String(n),G.ms*4*.9);if(now-G.t0<-60)K.tone(n===1?1250:940,.06,0,.09,'square');if(n===1)count();}}
    G.run.tick(now);if(!G||!G.run)return;const c=G.wait&&G.run.T[G.run.i];$('help').hidden=!(c&&c.stuck>9000);}
  const u=$('ears').querySelector('u');if(u)u.style.width=Math.round((touch?0:ear.meter())*100)+'%';
  if(G.run.run!==G.row)rowChip();head();paint(now,dt);}
requestAnimationFrame(frame);
/* the first real try of the day is spent when the count starts. A round the microphone could not hear gives it back. */
function refund(g){if(g&&g.try&&window.OAK){OAK.untry(g.try);g.try=null;}}
function count(){if(TRY||touch)return;if(window.OAK&&K.prize('heroes'))G.try=OAK.firstTry(kid,'heroes');}
$('help').onclick=()=>{if(G&&G.live)G.run.skip();};
cv.addEventListener('pointerdown',e=>{if(!touch||!G||!G.live)return;const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;if(py<G.ky||py>G.ky+G.kh)return;const hitk=Object.keys(kx).map(Number).filter(m=>px>=kx[m].x&&px<kx[m].x+kx[m].w&&(!kx[m].b||py<G.ky+G.kh*.6)).sort((a,b)=>kx[b].b-kx[a].b)[0];if(hitk==null)return;
  K.tone(440*Math.pow(2,(hitk-69)/12),.7,0,.16,'triangle');strike({best:hitk,conf:9,sc:{[hitk]:1},top:1,slide:0,rise:99,echo:false,virtual:true,t:performance.now()});});

/* the squirrel as a picture, for the cards */
let PIC='';function pic(){if(PIC)return PIC;const a=[cv.width,cv.height];cv.width=354;cv.height=300;x.setTransform(3,0,0,3,0,0);K.squirrel(68,95,.95,{up:1});PIC=cv.toDataURL();cv.width=a[0];cv.height=a[1];return PIC;}
/* ---------- menus ---------- */
const ACORN='<svg viewBox="0 0 20 24" aria-hidden="true"><path class="nut" d="M3 10.500c0 6 3.500 10 7 12 3.500-2 7-6 7-12z"/><path class="cap" d="M1.500 10.500C1.500 6 5 4 10 4s8.500 2 8.500 6.500zM10 4V1.500"/></svg>',LOCK='<svg viewBox="0 0 24 24" role="img" aria-label="locked"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
/* how the tune begins, beside its name */
function opening(e,t){const ns=C.build(t,'S',1).lines[0].parts[0].notes.slice(0,6),w=330;if(!e.offsetParent)return;PPStaff.draw(e,{clef:'treble',ks:t.ks,ts:t.ts,pk:t.pk,parts:[{notes:ns}],width:w,mw:60,fingers:false,showTime:false,cut:true,more:true});
  const v=e.querySelector('svg');v.setAttribute('viewBox',`0 22 ${w} 84`);v.removeAttribute('width');v.removeAttribute('height');v.removeAttribute('style');}
function menu(){gen++;clearInterval(asking);clearLoop();K.uncard();K.untell();ear.stop();touch=false;$('play').hidden=true;const L=$('list');L.hidden=false;$('ttl').textContent='';$('ears').hidden=$('row').hidden=true;
  const pz=!TRY&&window.OAK?K.prize('heroes'):0,up=SONGS.find(t=>!passed(t,STEPS.length-1));
  L.innerHTML=`<div><h1>Hymnal Heroes</h1><p>Play the falling notes on your piano. ${YOUNG?'':'Each step shows less help, until you play from the page.'}${pz?` Pass on your first real try today and win ${pz} acorns.`:''}</p>${up?`<button class="up" id="up"><img src="${pic()}" alt=""><span><em>Play next</em><b>${esc(up.title)}</b><i>Hymn ${no(up)}, step ${next(up)+1}: ${STEPS[next(up)].say.toLowerCase()}</i></span><u>Play</u></button>`:''}${SONGS.map((t,i)=>`<button class="hymn" data-i="${i}"><span class="no">${no(t)}</span><span class="nm">${esc(t.title)}</span><span class="inc" aria-hidden="true"></span><span class="pips" role="img" aria-label="${STEPS.filter((s,j)=>passed(t,j)).length} of ${STEPS.length} steps passed">${STEPS.map((s,j)=>`<i class="${passed(t,j)?'on':''}">${ACORN}</i>`).join('')}</span></button>`).join('')}</div>`;
  L.querySelectorAll('.inc').forEach((e,i)=>opening(e,SONGS[i]));if(up)$('up').onclick=()=>song(up);L.querySelectorAll('.hymn').forEach(b=>b.onclick=()=>song(SONGS[+b.dataset.i]));}
function song(t,i){if(i==null)i=next(t);const top=next(t);
  K.card(`<h1>${esc(t.title)}</h1><p>Hymn ${no(t)}</p><div class="steps">${STEPS.map((s,j)=>`<button data-j="${j}" class="${j===i?'on':''}" ${j>top&&!passed(t,j)?'disabled':''} aria-pressed="${j===i}"><b>${j+1}</b><span>${s.say}</span><em>${got(t,j)?got(t,j)+'%':j>top?LOCK:''}</em></button>`).join('')}</div><div class="acts"><button class="go alt" id="prac">Practice</button><button class="go" id="real">Play it for real</button></div><button class="quiet" id="bk">All hymns</button>`);
  $('sheet').querySelectorAll('.steps button').forEach(b=>b.onclick=()=>song(t,+b.dataset.j));
  $('prac').onclick=()=>start(t,i,true);$('real').onclick=()=>start(t,i,false);$('bk').onclick=()=>menu();}
$('back').onclick=()=>{if(G||$('sheet').children.length){const r=G&&G.live&&!G.wait&&G.run;if(r&&!r.loose&&!r.T.some(x=>x.state||x.wrong||x.need.some(n=>n.got)))refund(G);   // nothing played yet: still her first try
  menu();return;}ear.stop();location.href='piano/?kid='+kid;};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.live&&!G.wait){const g=G;endLoop();if(g.run.fair())refund(g);   // a phone call is not her fault; leaving a run that is going badly is
K.card(`<h1>We stopped there</h1><p>That one doesn’t count.</p><div class="acts"><button class="go alt" id="bk">All hymns</button><button class="go" id="again">Start over</button></div>`);$('bk').onclick=menu;$('again').onclick=()=>start(g.t,g.i,false);}});
addEventListener('keydown',e=>{if(e.key==='Escape')$('back').click();});
menu();
window.HH={start,menu,song,ear,SONGS,STEPS,key:window.oakKey,get G(){return G;},get touch(){return touch;}};
})();
