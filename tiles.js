'use strict';
/* Times Tiles (Andres, Dec 30 2026, for Ada): a 12 by 12 times-table board. Three numbers come up; two are on the board and one is in no table up to 12.
   Put the two on a square where row × column makes them (24 has six homes, any open one counts), the third goes away and three more come. Three minutes; the score is
   how many she put down, and she plays against her own best. Every round starts with the 1s, 2s and 10s and works up, so one score can always be compared with the next.
   The first two times she plays, a walk-through comes first, with no clock. ?try=1 is for a parent: nothing is saved or sent. */
(function(){
const K=KIT,$=K.$,kid=K.kid,KEY='oakTiles:'+kid,TRY=new URLSearchParams(location.search).get('try')==='1',SECS=180,LESSONS=2;
const mem=()=>TRY?{}:K.rd(KEY,{}),keep=f=>{if(TRY)return;const s=K.rd(KEY,{});f(s);K.wr(KEY,s);};
keep(s=>{s.seen=1;});

/* ---------- the numbers ---------- */
const TIER={1:0,2:0,10:0,5:1,11:1,3:2,4:3,9:4,6:4,7:5,8:5,12:5},CAP=[0,0,1,1,2,2,2,3,3,3,4,4,4,5];
const HOMES={};for(let a=1;a<=12;a++)for(let b=1;b<=12;b++)(HOMES[a*b]=HOMES[a*b]||[]).push([a,b]);
const NONE=[];for(let n=13;n<144;n++)if(!HOMES[n])NONE.push(n);
const id=(a,b)=>a+'x'+b,tier=([a,b])=>Math.min(TIER[a],TIER[b]);
const open=n=>(HOMES[n]||[]).filter(([a,b])=>!G.full[id(a,b)]),home=n=>open(n).sort((p,q)=>tier(p)-tier(q))[0];
function deal(){const all=Object.keys(HOMES).map(Number).filter(n=>open(n).length),lv=n=>tier(home(n));if(all.length<2)return null;
  let cap=CAP[Math.min(G.round,CAP.length-1)],pool;do{pool=all.filter(n=>lv(n)<=cap&&!G.recent.includes(n));}while(pool.length<2&&cap++<5);if(pool.length<2)pool=all;
  const hard=pool.filter(n=>lv(n)===cap),one=hard.length&&Math.random()<.6?K.pick(hard):K.pick(pool),two=K.pick(pool.filter(n=>n!==one));
  const far=x=>Math.min(Math.abs(x-one),Math.abs(x-two)),odd=NONE.filter(x=>!G.recent.includes(x)).sort((x,y)=>far(x)-far(y)).slice(0,4);
  const L=[one,two,K.pick(odd)];G.recent=[...G.recent,...L].slice(-9);G.round++;return K.shuffle(L);}

/* ---------- the board ---------- */
let G=null,cells={},S=40,cur=null,drag=null;
{const f=[];for(let a=0;a<=12;a++)for(let b=0;b<=12;b++){const e=document.createElement('i');if(a&&b){e.className='c'+((a+b)%2?' k':'');cells[id(a,b)]=e;}else{e.className='h';e.textContent=a||b||'×';cells[id(a,b)]=e;}f.push(e);}$('board').append(...f);}
function size(){const g=$('game'),c=getComputedStyle(g),W=innerWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),H=innerHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom),wide=W>H*1.15,big=innerWidth>=700&&innerHeight>=600;g.classList.toggle('wide',wide);
  S=Math.floor(wide?Math.min((H-(big?92:76))/13,(W-(H<480?230:big?430:300))/13):Math.min((W-12)/13,(H-(big?80+102+140:64+58+110))/13));S=K.clamp(S,18,72);const r=document.documentElement.style;r.setProperty('--s',S+'px');r.setProperty('--T',K.clamp(Math.round(S*(big?2:1.7)),wide&&H<480?54:72,wide?(big?114:80):big?124:96)+'px');if(drag)drop(true);if(anim)hand(true);}
let anim=null;addEventListener('resize',size);
function aim(p){if(cur&&p&&cur[0]===p[0]&&cur[1]===p[1])return;$('board').querySelectorAll('.on,.lane,.at').forEach(e=>e.classList.remove('on','lane','at'));cur=p;if(!p)return;const[a,b]=p;
  cells[id(a,0)].classList.add('on');cells[id(0,b)].classList.add('on');for(let i=1;i<=b;i++)cells[id(a,i)].classList.add('lane');for(let i=1;i<=a;i++)cells[id(i,b)].classList.add('lane');cells[id(a,b)].classList.add('at');}
const under=(px,py)=>{const r=$('board').getBoundingClientRect(),b=Math.floor((px-r.left)/S),a=Math.floor((py-r.top)/S);return a>0&&a<13&&b>0&&b<13?[a,b]:null;};
const unhint=()=>$('board').querySelectorAll('.hint,.goal').forEach(e=>e.classList.remove('hint','goal'));
function paint(p,n){const e=cells[id(...p)];$('board').querySelectorAll('.new').forEach(x=>x.classList.remove('new'));e.innerHTML=`<span>${n}</span>`;e.classList.add('full','new');setTimeout(()=>e.classList.remove('new'),900);}
function wipe(){Object.entries(cells).forEach(([k,e])=>{if(!/^0x|x0$/.test(k)){e.textContent='';e.classList.remove('full','bad','new');}});unhint();aim(null);}

/* ---------- the three tiles ---------- */
function show(L){G.set=L.map(n=>({n,ok:!!HOMES[n],done:false,miss:0}));G.sel=null;G.since=0;G.told=false;const t=$('tray');t.innerHTML=L.map((n,i)=>`<button class="tile deal" data-i="${i}" aria-label="Tile ${n}">${n}</button>`).join('');t.querySelectorAll('.tile').forEach(e=>{e.addEventListener('pointerdown',grab);e.addEventListener('animationend',()=>e.classList.remove('deal'));});}
const tileEl=i=>$('tray').querySelector(`[data-i="${i}"]`);
function select(i){G.sel=i;$('tray').querySelectorAll('.tile').forEach(e=>e.classList.toggle('sel',+e.dataset.i===i));}
const live=()=>G&&!G.lock&&(G.phase==='play'||G.phase==='tut')&&!!G.set;
function grab(e){if(drag||!live())return;const i=+e.currentTarget.dataset.i;if(G.set[i].done)return;e.preventDefault();begin(e,i,e.pointerType==='mouse'?0:Math.max(48,S*1.15),e.currentTarget);}
$('board').addEventListener('pointerdown',e=>{if(drag||!live())return;if(G.sel==null){K.tell('Pick a tile first.',1500);return;}e.preventDefault();begin(e,G.sel,0,$('board'));});
function begin(e,i,lift,el){select(i);hand(false);drag={pid:e.pointerId,i,lift,x0:e.clientX,y0:e.clientY,moved:el===$('board')};G.since=0;K.tone(330,.06,0,.05);
  $('ghost').querySelector('b').textContent=G.set[i].n;move(e);}
function move(e){if(!drag||e.pointerId!==drag.pid)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8)return;
  if(!drag.moved){drag.moved=true;$('board').querySelectorAll('.new').forEach(x=>x.classList.remove('new'));}const px=e.clientX,py=e.clientY-drag.lift,p=under(px,py),g=$('ghost');tileEl(drag.i).classList.add('up');
  g.hidden=false;g.style.transform=`translate(${px}px,${py}px)`;if(G.phase==='play'&&p!==cur&&(!p||!cur||p[0]!==cur[0]||p[1]!==cur[1])){$('say').setAttribute('aria-live','off');p?K.tell(`${p[0]} × ${p[1]} = ?`,0):first()||K.untell();}aim(p);}
/* until something is down, the line under the board says what to do */
const first=()=>G.phase==='play'&&!G.score&&!G.missed&&(K.tell('Find the two that fit.',0),true);
function drop(cancel){const d=drag,p=cur;drag=null;$('ghost').hidden=true;aim(null);if(!d)return;const t=tileEl(d.i);if(t)t.classList.remove('up');$('say').removeAttribute('aria-live');if(!cancel&&d.moved&&p)place(d.i,p);else if(d.moved&&G&&G.phase==='play')first()||K.untell();}
addEventListener('pointermove',move);addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.pid){move(e);drop();}});addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pid)drop(true);});
addEventListener('keydown',e=>{if(!live()||drag||e.target.closest('.sheet,.go,#back'))return;const n=+e.key;if(n>=1&&n<=G.set.length&&!G.set[n-1].done){select(n-1);if(!cur)aim([1,1]);return;}
  const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(m){e.preventDefault();const[a,b]=cur||[1,1];aim([K.clamp(a+m[0],1,12),K.clamp(b+m[1],1,12)]);}
  else if(e.key==='Enter'&&G.sel!=null&&cur){e.preventDefault();const p=cur;aim(null);place(G.sel,p);}});

function place(i,p){const t=G.set[i],[a,b]=p,v=a*b,k=id(a,b);if(!t||t.done||!live())return;G.since=0;
  if(G.full[k]){K.tell('That square is full. Try another one.',1800);K.tone(200,.08,150,.06);return;}
  if(v===t.n){t.done=true;G.full[k]=1;paint(p,v);unhint();G.sel=null;tileEl(i).classList.remove('sel');tileEl(i).classList.add('gone');K.good(G.run++);
    if(G.phase==='play'){G.score++;hud();if(G.best&&G.score===G.best+1)K.tell(`<span>${a} × ${b} = <em>${v}</em>. New best score!</span>`,2200);else K.tell(`<span>${a} × ${b} = <em>${v}</em></span>`,1800);}
    if(G.set.every(x=>x.done||!x.ok))sweep();else if(G.phase==='tut')step('one');return;}
  // not its square: show what the square really makes, long enough to read
  t.miss++;G.run=0;G.missed++;if(t.ok){const h=home(t.n);if(h)G.slips[t.n]=`${h[0]} × ${h[1]} = ${t.n}`;}else G.odd.push(t.n);
  const e=cells[k],g=G;e.innerHTML=`<span>${v}</span>`;aim([a,b]);e.classList.remove('at','lane');e.classList.add('bad');tileEl(i).classList.add('no');K.oops();G.lock=true;
  K.tell(`<span>${a} × ${b} = ${v}<small>Try a different ${t.ok?'square':'tile'}.</small></span>`,0);
  setTimeout(()=>{if(G!==g)return;e.classList.remove('bad');aim(null);if(!G.full[k])e.textContent='';const x=tileEl(i);if(x)x.classList.remove('no');G.lock=false;if(G.phase!=='play'&&G.phase!=='tut')return;K.untell();if(t.miss>=(G.phase==='tut'?1:2))hint(t);},1300);}
function hint(t){unhint();if(!t.ok){K.tell(`${t.n} is not in any row. Leave it alone.`,3500);return;}const h=home(t.n);if(!h)return;cells[id(h[0],0)].classList.add('hint');
  if(G.phase==='tut')cells[id(...h)].classList.add('goal');K.tell(`Look for ${t.n} in the ${h[0]} row.`,3500);}
/* both are down: the odd one falls away, then three more */
function sweep(){const j=G.set.findIndex(t=>!t.ok),g=G;G.lock=true;if(j>=0)tileEl(j).classList.add('away');
  if(G.phase==='tut'){setTimeout(()=>{if(G===g){G.lock=false;step('swept');}},450);return;}
  setTimeout(()=>{if(G!==g||G.phase!=='play')return;G.lock=false;const L=deal();if(L)show(L);else over();},380);}

/* ---------- the clock ---------- */
const mmss=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function hud(){const p=G&&(G.phase==='play'||G.phase==='over'),b=G?G.best:mem().best||0;['score','time'].forEach(i=>$(i).hidden=!p);$('best').hidden=!b;$('best').innerHTML=`Best <b>${b}</b>`;if(!p)return;
  $('score').innerHTML=`Tiles <b>${G.score}</b>`;$('score').classList.toggle('top',!!G.best&&G.score>G.best);$('time').innerHTML=`<b>${mmss(G.left)}</b>`;$('time').classList.toggle('low',G.left<=15);}
let last=performance.now();
setInterval(()=>{const n=performance.now(),dt=(n-last)/1000;last=n;if(!G||G.phase!=='play'||document.hidden||dt>1.5)return;   // the clock waits while the app is put away
  const was=Math.ceil(G.left);G.left=Math.max(0,G.left-dt);if(Math.ceil(G.left)!==was){hud();if(G.left<=5&&G.left>0)K.tone(520,.07,0,.05);}
  if(G.left<=0)return over();
  if(!drag&&!G.lock){G.since+=dt;if(G.since>15&&!G.told){G.told=true;const t=G.set.find(t=>t.ok&&!t.done);if(t)hint(t);}}},100);

const fresh=phase=>({phase,left:SECS,score:0,round:0,run:0,missed:0,full:{},recent:[],slips:{},odd:[],set:null,sel:null,since:0,lock:false,best:mem().best||0});
function play(){K.uncard();K.untell();K.hush();hand(false);wipe();G=fresh('play');hud();show(deal());first();}
function record(){if(!G||G.phase!=='play'||G.kept||!(G.score||G.missed))return;G.kept=1;const g=G;keep(s=>{s.plays=(s.plays||0)+1;s.best=Math.max(s.best||0,g.score);});
  if(!TRY)K.log({kind:'tilesDone',score:g.score,best:Math.max(g.best,g.score),wrong:g.missed,missed:Object.values(g.slips),odd:g.odd,secs:Math.round(SECS-g.left)});}
function over(){if(drag)drop(true);record();G.phase='over';G.set=null;$('tray').textContent='';K.untell();unhint();hud();const n=G.score,b=G.best,top=n>b,L=Object.values(G.slips).slice(0,4),gap=b-n;
  if(top&&n)K.win();else K.tone(392,.4,330,.07);
  K.card(`<h1>${top&&n?(b?'New best score!':'Well played!'):"Time’s up"}</h1><div class="fig${top&&n?' gold':''}">${n}</div><p>${n===1?'tile':'tiles'} placed in 3 minutes${top?(b?`<br>Your old best was ${b}`:n?'<b>Your best so far!</b>':''):gap?`<br>Your best is ${b}`:b?'<br>That ties your best':''}</p>${L.length?`<ul class="miss"><li>Say ${L.length>1?'these':'this'} out loud:</li>${L.map(x=>`<li>${x.replace(/(\d+)$/,'<em>$1</em>')}</li>`).join('')}</ul>`:''}<div class="acts"><button class="go alt" id="done">Done</button><button class="go" id="again">Play again</button></div>`);
  $('done').onclick=leave;$('again').onclick=begin1;}

/* ---------- the walk-through, before each of her first two games ---------- */
const TUT=[{at:[3,4],three:[10,13,15],hand:true},{at:[4,5],three:[14,17,16]}];
let T=null;
const line=t=>{K.tell(`<span>${t}</span>`,0);K.hush();K.talk(K.spoken(t.replace(/<br>/g,' ').replace(/<[^>]+>/g,'')));},em=n=>`<em>${n}</em>`;
const next=(label,f)=>{$('tray').innerHTML=`<button class="go" id="next">${label}</button>`;$('next').onclick=f;K.focus($('next'));};
function lesson(n){K.uncard();wipe();G=fresh('tut');T=TUT[n%TUT.length];hud();step('show');}
function step(s){const[a,b]=T.at,v=a*b;
  if(s==='show'){aim([a,b]);cells[id(a,b)].innerHTML=`<span>${v}</span>`;line(`Follow row ${em(a)} and column ${em(b)}.<br>${em(`${a} × ${b} = ${v}`)}.`);next('Next',()=>step('drag'));}
  if(s==='drag'){cells[id(a,b)].textContent='';show([v]);T.now='drag';cells[id(a,b)].classList.add('goal');line(`Drag the ${em(v)} to where ${em(a)} and ${em(b)} meet.`);if(T.hand)hand(true);}
  if(s==='swept'&&T.now==='drag'){T.now='three';show(T.three);line('Two of these fit on the board. One doesn’t. Drag the two that fit.');}
  else if(s==='swept'){const odd=T.three.find(n=>!HOMES[n]);line(`${odd} is not in any row, so it goes away. Leave tiles like that alone.`);next('Next',()=>step('clock'));}
  if(s==='one'&&T.now==='three')line('That’s one. Now find the other one that fits.');
  if(s==='clock'){line('You have 3 minutes. Put down as many tiles as you can.');next('Start the clock',()=>{keep(m=>{m.tut=(m.tut||0)+1;});T=null;play();});}}
/* a hand that drags the first tile over, again and again, until she takes it */
function hand(on){const h=$('hand');if(anim){anim.cancel();anim=null;}h.toggleAttribute('hidden',true);if(!on||!h.animate)return;requestAnimationFrame(()=>{const t=tileEl(0);if(!t||!T||drag)return;h.toggleAttribute('hidden',false);const f=t.getBoundingClientRect(),g=cells[id(...T.at)].getBoundingClientRect(),P=(r)=>`translate(${r.left+r.width/2-8}px,${r.top+r.height/2}px)`;
  if(K.calm){h.style.transform=P(f);return;}anim=h.animate([{transform:P(f),opacity:0},{transform:P(f),opacity:1,offset:.15},{transform:P(g),opacity:1,offset:.7},{transform:P(g),opacity:0}],{duration:2400,iterations:Infinity,easing:'ease-in-out'});});}

/* ---------- start and leave ---------- */
function begin1(){const n=mem().tut||0;if(TRY?!begin1.seen:n<LESSONS){begin1.seen=1;lesson(n);}else play();}
function leave(){K.hush();location.href=K.menu;}
$('back').onclick=()=>{record();leave();};addEventListener('pagehide',e=>{K.hush();if(!e.persisted)record();else if(G&&G.phase==='play'){const n=G.score;keep(s=>{s.best=Math.max(s.best||0,n);});}});   // a page only put aside can still be finished
function menu(){const m=mem(),teach=(m.tut||0)<LESSONS;G=null;hud();K.card(`<h1>Times Tiles</h1><p><span>Two tiles fit on the board.</span><span>Drag each one to where its row times its column makes that number.</span><span>Leave the odd one behind.</span></p>${m.best?`<p>Your best is ${m.best}. Can you beat it?</p>`:''}<div class="acts">${teach?'':'<button class="go alt" id="how">How to play</button>'}<button class="go" id="again">${teach?'Show me how':'Start'}</button></div>`);
  $('again').onclick=begin1;if($('how'))$('how').onclick=()=>lesson(0);}
size();menu();
if(TRY)window.TILES={get G(){return G;},home,deal,HOMES,NONE};
})();
