'use strict';
/* Acorn Heist (Andres picked it Dec 25 2026): the squirrel fills jars in a raccoon's den. Each pouch holds a fraction of a jar, and the jar
   has to come out exactly full (or exactly to the red string). Spill, or let his candle burn out, and he wakes and takes a jar back. Three
   wakes end the heist. For Cady only: her answer log, Dec 2026, has same-size slices 22 of 24, comparing 25 of 33, and lesson 17 (1/2 = 2/4)
   passed. So it starts with same-size slices and one pouch, then two, then new names (1/2 for 4/8), then both. Never thirds with fourths. */
(function(){
const $=i=>document.getElementById(i),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[R(0,a.length-1)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const NAMES={cady:'Cady',ada:'Ada',soren:'Soren',agatha:'Agatha'};
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const kid=(()=>{const q=new URLSearchParams(location.search).get('kid'),m=rd('cadyMathMap.v1',{}).kid;return NAMES[q]?q:NAMES[m]?m:'cady';})();
if(kid!=='cady'){location.replace('math.html?kid='+kid);return;}
const KEY='oakHeist:'+kid,TRIES=3,ALL=12,day=document.documentElement.classList.contains('day'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const best=()=>(rd(KEY,{}).best||{}).jars||0,most=()=>(rd(KEY,{}).pts||{}).all||0;
{const s=rd(KEY,{});if(!s.seen){s.seen=1;try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}}   // she found it: the red badges go away
const mute=()=>!!rd('cadyMathMap.v1',{}).mute;

/* ---------- log each heist with the other math games ---------- */
const LOG_URL='https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',OUT='heist.outbox';
let flushing=false;
async function flush(){if(flushing)return;flushing=true;try{let a;while((a=rd(OUT,[])).length){try{await fetch(LOG_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'entry.139038487':JSON.stringify(a[0])})});}catch(e){return;}localStorage.setItem(OUT,JSON.stringify(rd(OUT,[]).slice(1)));}}finally{flushing=false;}}
function log(o){try{localStorage.setItem(OUT,JSON.stringify([...rd(OUT,[]),{v:1,kind:'heistDone',device:rd('cadyMathMap.v1',{}).device||'',date:new Date().toISOString(),kid,...o}]));}catch(e){}flush();}
addEventListener('online',flush);flush();

/* ---------- sound ---------- */
let AC=null;
function tone(f,d=.12,to=0,v=.1,type='sine'){if(mute())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
const later=(ms,f)=>{const g=G;setTimeout(()=>{if(G===g)f();},ms);};

/* ---------- the jars ---------- */
/* One jar: d equal parts, `have` already in it, stop at `to`. Pouches hold whole parts of the same jar (v), some under another name. */
const gcd=(a,b)=>b?gcd(b,a%b):a;
const names=(v,d)=>{const g=gcd(v,d),o=[];for(let k=2;k<=g;k++)if(g%k===0)o.push([v/k,d/k]);return o.filter(f=>f[1]>1);};
function sums(bags,need){const o=[];for(let m=1;m<1<<bags.length;m++){const a=bags.filter((_,i)=>m>>i&1);if(a.reduce((s,b)=>s+b.v,0)===need)o.push(a);}return o.sort((a,b)=>a.length-b.length);}
function level(job){return job<3?1:job<6?2:job<9?3:job<12?4:5;}
function make(job){const lv=level(job),k=lv===1||lv===3?1:lv===5&&Math.random()<.35?3:2,newName=lv>=3,string=lv>=4&&Math.random()<.5;
  for(let t=0;t<4000;t++){const d=pick(k===3?[8,9,10]:newName?[4,6,8,9,10]:lv===1?[4,5,6,8]:[5,6,8,10]),to=string?R(Math.ceil(d*(k===3?.75:.6)),d-1):d,have=k===3?R(0,1):R(lv===1?1:0,to-k-1),need=to-have;if(need<k||need>=d)continue;
    const count=lv===1||d===4?3:4,vs=new Set();while(vs.size<Math.min(count,d-1)){vs.add(k===3?R(1,Math.min(d-1,6)):Math.random()<.6?clamp(need+R(-3,2),1,d-1):R(1,d-1));}
    const bags=[...vs].map(v=>({v,n:v,d}));if(bags.length<count)continue;
    const ans=sums(bags,need);if(!ans.length||ans[0].length!==k||!bags.some(b=>b.v>need)&&k===1)continue;
    if(newName){const a=ans[0].filter(b=>names(b.v,d).length);if(!a.length)continue;const b=pick(a);[b.n,b.d]=pick(names(b.v,d));
      for(const c of bags)if(c.d===d&&names(c.v,d).length&&Math.random()<.4)[c.n,c.d]=pick(names(c.v,d));}
    for(let i=bags.length-1;i>0;i--){const j=R(0,i);[bags[i],bags[j]]=[bags[j],bags[i]];}
    return{job,lv,k,d,have,to,bags,ans:ans[0],blind:lv===5,gold:job>3&&job%5===4};}
  return{job,lv:1,k:1,d:4,have:1,to:4,bags:[{v:2,n:2,d:4},{v:3,n:3,d:4},{v:1,n:1,d:4}],ans:[{v:3,n:3,d:4}],gold:false,blind:false};}
/* how long his candle burns: shorter with every jar, longer when there is more to work out */
const burn=j=>Math.max(5,26-.9*j.job)+5*(j.k-1)+(j.lv>=3?4:0);

/* ---------- the heist ---------- */
let G=null,J=null;   // G the heist, J the jar on the floor
let W=0,H=0,DPR=1,now=0,parts=[],Z=[];
const fr=(n,d)=>`<span class="sr-only">${n}/${d}</span><span class="fr" aria-hidden="true"><b>${n}</b><b>${d}</b></span>`;
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
let keys=false;   // focus only moves for keyboard and switch players, so a tap never leaves a ring that looks like a hint
addEventListener('keydown',()=>{keys=true;},true);addEventListener('pointerdown',()=>{keys=false;},true);
const prize=()=>window.OAK?OAK.prize(kid,'heist'):0;   // acorns for all 12 jars on the first try of the day
const rests=()=>window.OAK?OAK.rest(kid,'heist'):null;let waker=0;
const used=()=>{if(window.OAK)OAK.played(G,kid,'heist');if(G.pz&&!G.try)G.try=OAK.firstTry(kid,'heist')||{won:1};};
function start(){if(rests())return menu();G={pz:prize(),paid:0,job:0,haul:[],peak:0,pts:0,slips:0,took:0,right:0,missed:[],phase:'in',t0:Date.now(),bestWas:best(),mostWas:most(),wake:0,wakeTo:0,told:{},crown:0};parts=[];$('sheet').textContent='';$('sheet').className='';next();const f=$('bags').firstElementChild;if(f&&keys)f.focus({preventScroll:true});}
function next(){J=make(G.job);setup();}
/* the same jar again after a spill, or a new one */
function setup(){G.loot=null;J.fill=J.show=J.have;J.left=J.max=burn(J);J.x=0;J.lid=0;J.seq=[];J.bags.forEach(b=>{b.in=false;b.t=0;});G.phase='in';G.wakeTo=0;G.inT=0;hud();place();
  const new_=J.to<J.d&&!G.told.string?'string':'l'+J.lv,say={l1:'Tap a pouch to pour. Fill the jar to the top!',l2:'This jar takes two pouches',l3:'Some pouches use another name for the same amount',l4:'Two pouches, and one has another name',l5:'No more lines on the jar. Trust the numbers',string:'Stop at the red string'}[new_];
  let ms=450;if(!G.told[new_]){G.told[new_]=1;tell(say,2600);ms=1500;}else if(J.gold)tell('A gold jar! Double points',1700);
  const j=J;later(ms,()=>{if(J===j&&G.phase==='in'){G.phase='wait';place();}});}
function hud(){const on=!!G&&G.phase!=='over';['count','tries','pts'].forEach(i=>$(i).hidden=!on);if(!on)return;
  $('count').textContent=`Jar ${G.job+(G.phase==='win'?0:1)}`;$('pts').textContent=`${G.pts.toLocaleString('en-US')} points${J&&J.gold?', this jar ×2':''}`;$('pts').classList.toggle('dbl',!!(J&&J.gold));
  $('tries').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<TRIES-G.slips?'':'off'}" aria-hidden="true"><path d="M4 20C3 10 9 3 21 3c0 12-7 18-17 17z" fill="#7dbb62"/><path d="M3 21.5C7 15 11 11 16 8" stroke="#3f7a3c" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`).join('');
  $('tries').setAttribute('aria-label',`${TRIES-G.slips} of 3 tries left`);}
let sayT=0;function tell(t,ms=1800){const e=$('say');e.innerHTML=t;e.classList.add('on');clearTimeout(sayT);if(ms)sayT=setTimeout(()=>e.classList.remove('on'),ms);}
const hush=()=>$('say').classList.remove('on');

/* tap a pouch: in it goes. Tap the empty pouch: back it comes. */
function tap(i){if(!G||G.phase!=='wait')return;const b=J.bags[i];if(!b)return;hush();
  if(b.in){b.in=false;J.seq=J.seq.filter(k=>k!==i);J.fill-=b.v;tone(420,.12,300,.07);place();return;}
  used();J.seq.push(i);b.in=true;b.t=0;G.phase='pour';J.pour={i,t:0};tone(260,.1,380,.07);place();}
/* Andres, Dec 28 2026: "they don't know how to undo or reset". Always on screen, and neither wakes him */
$('fix').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||!G||G.phase!=='wait'||!J.seq.length)return;hush();do{const g=J.bags[J.seq.pop()];g.in=false;J.fill-=g.v;}while(b.dataset.u==='all'&&J.seq.length);tone(420,.12,300,.07);place();};
function poured(){const b=J.bags[J.pour.i],was=J.fill;J.pour=null;J.fill+=b.v;for(let k=0;k<4;k++)setTimeout(()=>tone(700+k*70+R(0,60),.05,0,.05,'triangle'),k*45);
  if(J.fill>J.to){spill(b,was);return;}
  if(J.fill===J.to){full();return;}
  G.phase='wait';place();if(!G.told.back){G.told.back=1;tell('Not full yet. Undo takes the last pouch back out',2600);}}
function full(){G.phase='win';G.right++;const used=J.bags.filter(b=>b.in).length,p=(10*used+(J.lv>=3?10:0)+(J.blind?10:0))*(J.gold?2:1);G.pts+=p;G.job++;G.haul.push(J.gold?2:1);G.peak=Math.max(G.peak,G.haul.length);
  [0,4,7].forEach((k,i)=>setTimeout(()=>tone(392*Math.pow(2,k/12),.28,0,.1,'triangle'),i*90));J.winT=0;const L=lay();puff(L.jx,L.jt,12,'#f2c14e',1);hud();place();save();
  if(G.job===ALL&&!G.crown){G.crown=1;if(G.try)G.paid=OAK.winGame(G.try);tell(G.paid?`All 12 jars on your first try! You won ${G.paid} acorns`:'You cleaned out the den! Now for his secret stash',2600);}else tell(`${[...(J.have?[fr(J.have,J.d)]:[]),...J.bags.filter(b=>b.in).map(b=>fr(b.n,b.d))].join(' + ')} = ${J.to<J.d?fr(J.to,J.d):'1 full jar'}`,1500);
  later(G.job===ALL?2700:1600,next);}
const plain=b=>b.d===J.d?'':`${fr(b.n,b.d)} is ${fr(b.v,J.d)}. <br>`;
function wake(){used();G.slips++;G.took+=G.haul.length?1:0;G.wakeTo=1;tone(110,.5,55,.12,'sawtooth');tone(82,.6,46,.09,'square');if(G.haul.length){const p=spot(lay(),G.haul.length-1);G.loot={t:-.5,x:p.x,y:p.y,w:p.w,g:G.haul.pop()===2};later(520,()=>tone(240,.2,120,.08,'square'));}hud();place();}
function settle(again){later(again?4200:4600,()=>{hush();if(G.slips>=TRIES){over();return;}if(again){setup();tell('Same jar, fresh start. Try again!',2200);}else next();});}
function spill(b,was){G.phase='spill';const end=J.to<J.d?`. Stop at ${fr(J.to,J.d)}`:', more than full';
  G.missed.push({q:`${was}/${J.d} + ${b.n}/${b.d}`,to:`${J.to}/${J.d}`,got:`${J.fill}/${J.d}`,a:J.ans,j:J});const L=lay();for(let i=0;i<(calm||J.fill<=J.d?0:16);i++)parts.push({x:L.jx+R(-20,20),y:L.jt,vx:R(-190,190),vy:-R(80,300),r:R(6,9),c:'acorn',t:0,d:1.3});
  tell(`${plain(b)}${was?`${fr(was,J.d)} + ${fr(b.v,J.d)} = `:''}${fr(J.fill,J.d)}${end}`,0);wake();settle(true);}
function late(){G.phase='spill';G.missed.push({q:`${J.have}/${J.d}`,to:`${J.to}/${J.d}`,got:'too slow',a:J.ans,j:J});
  tell(`His candle went out! ${list(J.ans.map(a=>fr(a.n,a.d)))} would fill it.`,0);wake();settle(false);}
function save(){const s=rd(KEY,{}),b=s.best=s.best||{},p=s.pts=s.pts||{};if(G.peak>(b.jars||0)||G.pts>(p.all||0)){b.jars=Math.max(G.peak,b.jars||0);p.all=Math.max(G.pts,p.all||0);s.v=1;try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}}
function record(){if(!G||G.logged||!(G.job||G.slips))return;G.logged=true;log({at:G.job,kept:G.haul.length,points:G.pts,slips:G.slips,missed:G.missed.map(m=>`${m.q} to ${m.to}: ${m.got}`),secs:Math.round((Date.now()-G.t0)/1000)});}
const acts=(a,b)=>`<div class="acts">${a}${b}</div>`;
function over(){if(!G)return;save();record();G.phase='over';hud();place();hush();$('say').textContent='';const n=G.haul.length,s=$('sheet');s.className='sheet low';
  const seen=new Set(),miss=G.missed.filter(m=>!seen.has(m.j)&&seen.add(m.j)).map(m=>`<li>${m.j.have?fr(m.j.have,m.j.d)+' + ':''}${m.a.map(a=>fr(a.n,a.d)).join(' + ')} = ${m.j.to<m.j.d?fr(m.j.to,m.j.d):'1 full jar'}</li>`).join('');
  s.innerHTML=`<div class="card"><h1>${G.pts>G.mostWas&&G.mostWas?'Your best heist yet':G.job>=ALL?'You cleaned out the den':'He’s wide awake!'}</h1><div class="fig">${n}</div><p>${n===1?'jar':'jars'} carried home${G.took?`, ${G.took} taken back`:''}, ${G.pts.toLocaleString('en-US')} points${G.mostWas&&G.pts<=G.mostWas?`. Your best is ${G.mostWas.toLocaleString('en-US')}`:''}</p>${G.paid?`<p class="prize">You won ${G.paid} acorns</p>`:G.try?'<p>No acorns this time. Try again tomorrow.</p>':''}${miss?`<ul class="miss" aria-label="These would have worked"><li class="cap">These would have worked</li>${miss}</ul>`:''}${window.OAK?OAK.restLine(kid,'heist'):''}${acts('','<button class="go" id="again">Done</button>')}</div>`;
  $('again').onclick=leave;if(keys)$('again').focus({preventScroll:true});}
const leave=()=>{location.href='math.html?kid='+kid;};
function menu(){const pz=prize();G=null;J=null;hud();place();hush();const s=$('sheet'),m=most(),z=rests();s.className='sheet low';clearTimeout(waker);
  if(z){s.innerHTML=`<div class="card"><h1>Acorn Heist is resting</h1><p>You can play it again ${z.at}.</p>${acts('','<button class="go" id="again">Back</button>')}</div>`;$('again').onclick=leave;waker=setTimeout(menu,z.t-Date.now()+500);return;}
  s.innerHTML=`<div class="card"><h1>Acorn Heist</h1><p>Pour in pouches until each jar is exactly full. Spill, or let the candle burn out, and the raccoon wakes up and takes a jar back. Wake him three times and the heist is over.</p><p class="prize">${pz?`Fill all ${ALL} jars on your first try and win ${pz} acorns`:'Today’s first try is done. Play for fun!'}</p>${m?`<p>Your best: ${m.toLocaleString('en-US')} points</p>`:''}${acts('','<button class="go" id="again">Sneak in</button>')}</div>`;$('again').onclick=start;if(keys)$('again').focus({preventScroll:true});}

/* ---------- where things stand ---------- */
function lay(){const fl=H*.665,jh=Math.min(H*.38,W*.44),jw=jh*.6,jx=W*.4,n=J?J.bags.length:4,gap=Math.min(18,W*.02),side=W>H,room=side?(W>=700&&H>=700?200:172):0,bw=Math.min((W-24-room-gap*(n-1))/n,H*.235,176),bh=Math.min(bw*1.12,H*.27),tw=bw*n+gap*(n-1),x0=Math.min(W/2-tw/2,side?W-tw-room:W),by=Math.min(H-bh-(side?14:78),H*.735);
  return{side,fl,jh,jw,jx,jb:fl+6,jt:fl+6-jh,bw,bh,by,bx:i=>x0+i*(bw+gap),rx:W*.8,rs:Math.min(H*.42,W*.4)/200,cx:W*.6,sx:W*.4-jw*.5-Math.min(H*.1,W*.1),ss:Math.min(H*.2,W*.2)/92,sh:{x:W*.045,y:H*.33,w:Math.min(W*.24,W*.4-jw*.62-W*.045)}};}
function place(){const e=$('bags'),f=$('fix');f.hidden=!G||!J||G.phase==='over';if(f.hidden){e.textContent='';return;}const L=lay();
  f.className=L.side?'side':'';f.style.top=L.side?`${L.by+L.bh/2}px`:`${L.by+L.bh+12}px`;for(const b of f.children)b.disabled=G.phase!=='wait'||!J.seq.length;
  if(e.children.length!==J.bags.length){const had=e.contains(document.activeElement);e.innerHTML=J.bags.map((_,i)=>`<button class="bag" data-i="${i}"></button>`).join('');if(had&&keys)e.firstElementChild.focus({preventScroll:true});}
  [...e.children].forEach((b,i)=>{const g=J.bags[i];b.style.cssText=`left:${L.bx(i)}px;top:${L.by}px;width:${L.bw}px;height:${L.bh}px`;b.setAttribute('aria-label',g.in?`Take back ${g.n}/${g.d}`:`Pour in ${g.n}/${g.d}. The jar has ${J.fill}/${J.d}${J.to<J.d?`. Stop at the string, ${J.to}/${J.d}`:''}`);});}
let downAt=-1e4;   // the click after a touch is the same tap; a click with no touch is VoiceOver, a switch or a keyboard
$('bags').addEventListener('pointerdown',e=>{const b=e.target.closest('.bag');if(b){downAt=performance.now();tap(+b.dataset.i);}});
addEventListener('pointerup',()=>{downAt=performance.now();},true);
$('bags').addEventListener('click',e=>{const b=e.target.closest('.bag');if(b&&(!e.detail||performance.now()-downAt>400))tap(+b.dataset.i);});
addEventListener('keydown',e=>{if(!e.repeat&&/^[1-4]$/.test(e.key))tap(e.key-1);});
$('back').onclick=()=>{if(G&&G.phase!=='over'){save();record();menu();}else leave();};
addEventListener('pagehide',()=>{if(G&&G.phase!=='over'){save();record();}});

/* ---------- drawing ---------- */
const cv=$('c'),x=cv.getContext('2d');
function size(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;place();}
addEventListener('resize',size);
const C=day?{wall:'#c99a68',wall2:'#b98855',ring:'#ad7c4b',floor:'#8d5f3a',top:'#a8703f',top2:'#8a5830',edge:'#c48a55'}:{wall:'#49354a',wall2:'#3c2b40',ring:'#352639',floor:'#2c2030',top:'#6a4430',top2:'#523322',edge:'#8a5c40'};
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
function frac(n,d,cx,cy,f,ink){x.font=`700 ${f}px Literata,Georgia,serif`;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=ink;const w=Math.max(x.measureText(n).width,x.measureText(d).width)+f*.28;x.fillText(n,cx,cy-f*.2);x.fillText(d,cx,cy+f*.88);rr(cx-w/2,cy-f*.05,w,Math.max(2.5,f*.075),2);x.fill();}
function acorn(ax,ay,r,a=0){x.save();x.translate(ax,ay);x.rotate(a);x.fillStyle='#c98a3f';x.beginPath();x.moveTo(-r*.8,-r*.1);x.quadraticCurveTo(-r*.7,r*.8,0,r*1.15);x.quadraticCurveTo(r*.7,r*.8,r*.8,-r*.1);x.fill();x.fillStyle='#7a4d24';x.beginPath();x.ellipse(0,-r*.25,r*.95,r*.5,0,0,7);x.fill();x.fillRect(-r*.1,-r*1.05,r*.2,r*.4);x.restore();}
const burnt=()=>J?clamp(J.left/J.max,0,1):.8;
function room(L){x.fillStyle=C.wall;x.fillRect(0,0,W,L.fl+2);
  // the inside of a hollow tree: long curved grain
  x.strokeStyle=C.ring;x.lineWidth=3;x.lineCap='round';for(let i=0;i<15;i++){const gx=W*(i+.5)/15,b=(gx-W/2)*.16;x.globalAlpha=.75;x.beginPath();x.moveTo(gx+b,-10);x.bezierCurveTo(gx-b*.3+(i%3-1)*9,L.fl*.35,gx-b*.3,L.fl*.65,gx+b*.7,L.fl);x.stroke();}x.globalAlpha=1;
  // round window, moon and one star
  const wr=Math.min(H*.115,W*.12),wx=W*.6,wy=Math.max(H*.25,wr+(W<700&&H>520?196:88));x.fillStyle=C.top2;x.beginPath();x.arc(wx,wy,wr+9,0,7);x.fill();x.fillStyle=day?'#4d6aa3':'#18264d';x.beginPath();x.arc(wx,wy,wr,0,7);x.fill();x.save();x.clip();x.fillStyle='#f3e8c4';x.beginPath();x.arc(wx+wr*.25,wy-wr*.2,wr*.42,0,7);x.fill();x.fillStyle=day?'#4d6aa3':'#18264d';x.beginPath();x.arc(wx+wr*.45,wy-wr*.32,wr*.36,0,7);x.fill();x.fillStyle='#f3e8c4';for(const[a,b,r]of[[-.5,-.35,2.4],[-.3,.35,1.8],[.5,.5,2]]){x.beginPath();x.arc(wx+a*wr,wy+b*wr,r,0,7);x.fill();}x.restore();x.strokeStyle=C.top2;x.lineWidth=5;x.beginPath();x.moveTo(wx-wr,wy);x.lineTo(wx+wr,wy);x.moveTo(wx,wy-wr);x.lineTo(wx,wy+wr);x.stroke();
  x.fillStyle=C.floor;x.fillRect(0,L.fl,W,H);
  x.fillStyle=day?'#9b4b47':'#6b2f3d';x.beginPath();x.ellipse(W*.56,L.fl+H*.022,W*.42,H*.026,0,0,7);x.fill();x.strokeStyle='rgba(255,220,170,.28)';x.lineWidth=2;x.beginPath();x.ellipse(W*.56,L.fl+H*.022,W*.39,H*.019,0,0,7);x.stroke();}
/* candlelight: it shrinks as the candle burns down */
function light(L){const cy=L.fl-H*.16,b=burnt(),f=calm?0:Math.sin(now*11)*.012+Math.sin(now*7.3)*.01,r=Math.max(W,H)*(mix(.34,.95,b)+f),g=x.createRadialGradient(L.cx,cy,10,L.cx,cy,r),dk=day?.42:.62;g.addColorStop(0,`rgba(255,196,104,${day?.2:.26})`);g.addColorStop(.45,'rgba(60,30,40,.02)');g.addColorStop(1,`rgba(14,8,20,${mix(dk,dk*.4,b)})`);x.fillStyle=g;x.fillRect(0,0,W,H);}
function candle(L){const s=Math.min(H*.2,W*.2),h=s*mix(.06,.62,burnt()),st=L.fl-s*.42,cw=s*.17;
  x.fillStyle=C.top2;rr(L.cx-s*.3,st,s*.6,s*.09,4);x.fill();x.fillRect(L.cx-s*.22,st,s*.07,L.fl-st+4);x.fillRect(L.cx+s*.15,st,s*.07,L.fl-st+4);
  x.fillStyle='#c9a24b';x.beginPath();x.ellipse(L.cx,st-2,cw*1.25,5,0,0,7);x.fill();
  x.fillStyle='#f4e6c6';rr(L.cx-cw/2,st-4-h,cw,h,[5,5,1,1]);x.fill();x.fillStyle='#e3cfa2';x.beginPath();x.ellipse(L.cx-cw*.3,st-h*.55,cw*.14,Math.min(h*.4,16),0,0,7);x.fill();
  const y=st-4-h;x.strokeStyle='#3b2a20';x.lineWidth=2.5;x.beginPath();x.moveTo(L.cx,y);x.lineTo(L.cx,y-8);x.stroke();
  if(J&&J.left<=0){x.strokeStyle='rgba(230,225,235,.6)';x.lineWidth=3;x.beginPath();x.moveTo(L.cx,y-10);x.bezierCurveTo(L.cx+10,y-24,L.cx-10,y-34,L.cx+4,y-52);x.stroke();return;}
  const k=s*.16*(1+(calm?0:Math.sin(now*13)*.08));x.fillStyle='#ffb347';x.beginPath();x.moveTo(L.cx,y-6-k*1.9);x.quadraticCurveTo(L.cx+k*.95,y-6-k*.4,L.cx,y-4);x.quadraticCurveTo(L.cx-k*.95,y-6-k*.4,L.cx,y-6-k*1.9);x.fill();x.fillStyle='#fff3c9';x.beginPath();x.ellipse(L.cx,y-6-k*.45,k*.25,k*.45,0,0,7);x.fill();}
function jarShape(cx,b,w,h){const r=w*.14,n=w*.4,t=b-h;x.beginPath();x.moveTo(cx-n,t-h*.1);x.lineTo(cx-n,t-h*.05);x.quadraticCurveTo(cx-w/2,t-h*.04,cx-w/2,t+h*.03);x.lineTo(cx-w/2,b-r);x.quadraticCurveTo(cx-w/2,b,cx-w/2+r,b);x.lineTo(cx+w/2-r,b);x.quadraticCurveTo(cx+w/2,b,cx+w/2,b-r);x.lineTo(cx+w/2,t+h*.03);x.quadraticCurveTo(cx+w/2,t-h*.04,cx+n,t-h*.05);x.lineTo(cx+n,t-h*.1);x.closePath();}
/* acorns up to `f` of the way, clipped to the glass */
function heap(cx,b,w,h,f){if(f<=0)return;const top=b-h*Math.min(f,1.06);x.save();jarShape(cx,b,w,h);x.clip();x.fillStyle='#8f5b28';x.fillRect(cx-w/2,top,w,b-top);x.beginPath();x.rect(cx-w/2,top,w,b-top);x.clip();const r=w*.075;for(let i=0,y=b-r*.5;y>top-r*2;y-=r*1.75,i++)for(let k=-5;k<=5;k++)acorn(cx+k*r*2.05+(i%2?r:0),y,r,((i*7+k*5)%9-4)*.16);x.restore();}
function glass(cx,b,w,h,gold,lid){jarShape(cx,b,w,h);x.fillStyle=gold?'rgba(255,208,96,.16)':'rgba(205,230,240,.13)';x.fill();x.strokeStyle=gold?(day?'#ffdc6e':'#f2c14e'):day?'#f2fbff':'#cfe3ea';x.lineWidth=Math.max(1.5,w*.022);x.stroke();x.fillStyle='rgba(255,255,255,.3)';rr(cx-w*.41,b-h*.86,w*.045,h*.5,w*.03);x.fill();if(lid){x.fillStyle=gold?'#f2c14e':'#b5534a';rr(cx-w*.44,b-h*1.16-(1-lid)*h*.3,w*.88,h*.1,w*.03);x.fill();}}
function jar(L){if(!J||G.phase==='over')return;const w=L.jw,h=L.jh*.86;let cx=L.jx,b=L.jb,s=1;
  if(G.phase==='win'){const t=clamp((J.winT-.35)/.6,0,1),e=t*t*(3-2*t),p=spot(L,G.haul.length-1);cx=mix(cx,p.x,e);b=mix(b,p.y,e)-Math.sin(e*Math.PI)*H*.06;s=mix(1,p.w/w,e);}
  if(G.phase==='in'&&!calm)b-=(1-clamp(G.inT/.3,0,1))**2*40;
  if(G.phase==='spill'&&!calm&&G.wake<.9)cx+=Math.sin(now*50)*4;
  x.save();x.translate(cx,b);x.scale(s,s);heap(0,0,w,h,J.show/J.d);
  if(J.show>J.d+.05){const q=w*.075;for(const[n,k]of[[5,0],[4,1],[2,2]])for(let i=0;i<n;i++)acorn((i-(n-1)/2)*q*2,-h*1.12-k*q*1.5,q,(i-k)*.3);}
  if(!J.blind)for(let i=1;i<J.d;i++){const y=-h*i/J.d;x.strokeStyle=J.show>=i-.01?'rgba(255,240,205,.85)':day?'rgba(84,50,22,.7)':'rgba(225,240,245,.75)';x.lineWidth=2;x.beginPath();x.moveTo(-w/2,y);x.lineTo(-w*.2,y);x.stroke();}
  x.globalAlpha=J.to<J.d?.3:1;x.strokeStyle=day?'#543216':'#fff6e0';x.lineWidth=4;x.beginPath();x.moveTo(-w/2,-h);x.lineTo(w/2,-h);x.stroke();x.globalAlpha=1;
  if(J.to===J.d&&G.phase!=='win'){x.font=`700 ${clamp(w*.13,15,24)}px Literata,Georgia,serif`;x.textAlign='left';x.textBaseline='middle';x.fillStyle=day?'#38230f':'#fff6e0';x.fillText('Full',w/2+10,-h);x.textBaseline='alphabetic';}
  glass(0,0,w,h,J.gold,G.phase==='win'?clamp(J.winT/.25,0,1):0);
  if(J.to<J.d){const y=-h*J.to/J.d;x.strokeStyle='#ff5a4f';x.lineWidth=5;x.beginPath();x.moveTo(-w/2-3,y);x.lineTo(w/2+3,y);x.stroke();
    x.fillStyle='#ff5a4f';x.beginPath();x.ellipse(-w/2-8,y-5,8,5,.6,0,7);x.ellipse(-w/2-8,y+6,8,5,-.6,0,7);x.fill();}
  x.restore();}
function tags(L){if(!J||!G||G.phase==='win'||G.phase==='over')return;const w=L.jw,h=L.jh*.86;x.save();x.translate(L.jx,L.jb-(G.phase==='in'&&!calm?(1-clamp(G.inT/.3,0,1))**2*40:0));
  const f=clamp(w*.25,24,46),tw=f*1.5,th=f*2.7,sw=(p,q,n,d,bg,ink,cap)=>{x.fillStyle=bg;rr(p-tw/2,q-th/2,tw,th,8);x.fill();frac(n,d,p,q-(cap?f*.24:0),f,ink);if(cap){x.font=`700 ${clamp(f*.36,11,16)}px Figtree,sans-serif`;x.fillText('in jar',p,q+th*.4);}};
    // the amount rides on top of the acorns, so a bigger fraction always sits higher; the string's tag hangs outside the glass
    if(J.to<J.d)sw(w*.5+tw*.12,-h*J.to/J.d,J.to,J.d,'#ff5a4f','#2a0b0b');
    sw(0,-clamp(h*J.show/J.d,th*.56,h*1.02),J.fill,J.d,'#fff6e0',J.fill>J.to?'#a3190f':'#3b2a20',1);x.restore();}
/* her haul on the shelf */
function spot(L,i){const c=6,w=L.sh.w/c*.78,k=i%18;return{x:L.sh.x+L.sh.w*(k%c+.5)/c,y:L.sh.y+Math.floor(k/c)*w*2.1-2,w};}
function shelf(L){const n=G?G.haul.length-(G.phase==='win'?1:0):0,rows=Math.max(1,Math.ceil(Math.min(18,G?G.haul.length+(G.loot&&G.loot.t<0?1:0):0)/6));for(let r=0;r<rows;r++){const y=spot(L,r*6).y+2;x.fillStyle=C.top;rr(L.sh.x-8,y,L.sh.w+16,9,3);x.fill();x.fillStyle=C.top2;x.fillRect(L.sh.x+8,y+9,7,11);x.fillRect(L.sh.x+L.sh.w-15,y+9,7,11);}
  for(let i=0;i<n;i++){const p=spot(L,i),g=G.haul[i]===2;heap(p.x,p.y,p.w,p.w*1.4,1);glass(p.x,p.y,p.w,p.w*1.4,g,1);}}
function pouch(L,i){const b=J.bags[i],w=L.bw,h=L.bh,cx=L.bx(i)+w/2,bot=L.by+h;let px=cx,py=bot,rot=0,a=1,sc=1;const flying=J.pour&&J.pour.i===i;
  if(G.phase==='in'&&!calm){const t=clamp(G.inT*3.2-i*.18,0,1);py+=(1-t)*(1-t)*h*1.3;}
  if(b.in&&!flying){x.fillStyle='#b18f5c';x.beginPath();x.moveTo(cx-w*.44,bot);x.quadraticCurveTo(cx-w*.46,bot-h*.13,cx-w*.24,bot-h*.12);x.quadraticCurveTo(cx-w*.1,bot-h*.24,cx+w*.06,bot-h*.14);x.quadraticCurveTo(cx+w*.3,bot-h*.22,cx+w*.44,bot);x.fill();x.strokeStyle='#8c3b32';x.lineWidth=Math.max(3,h*.03);x.lineCap='round';x.beginPath();x.moveTo(cx+w*.1,bot-h*.13);x.lineTo(cx+w*.2,bot-h*.05);x.stroke();const f=clamp(w*.19,17,30),bk=G.phase==='wait'||G.phase==='pour';x.globalAlpha=bk?1:.5;frac(b.n,b.d,bk?cx-w*.12:cx,bot-h*.55,f,'#f6e9cf');x.globalAlpha=1;if(!bk)return;x.strokeStyle='#f6e9cf';x.lineWidth=3;x.lineCap='round';x.lineJoin='round';const ax=cx+w*.2,ay=bot-h*.5;x.beginPath();x.arc(ax,ay,w*.075,-2.4,2.2);x.stroke();x.beginPath();x.moveTo(ax-w*.12,ay-w*.1);x.lineTo(ax-w*.06,ay-w*.045);x.lineTo(ax-w*.02,ay-w*.12);x.stroke();return;}
  if(flying){const t=clamp(J.pour.t/.42,0,1),e=t*t*(3-2*t);px=mix(cx,L.jx-L.jw*.2,e);py=mix(bot,L.jt-6,e)-Math.sin(e*3.14)*H*.05;rot=clamp((t-.45)/.55,0,1)*1.9;sc=mix(1,.62,e);}
  x.save();x.translate(px,py);x.scale(sc,sc);if(rot){x.translate(0,-h*.5);x.rotate(rot);x.translate(0,h*.5);}
  x.fillStyle='rgba(0,0,0,.22)';if(!flying){x.beginPath();x.ellipse(0,0,w*.42,h*.05,0,0,7);x.fill();}
  // cloth, folds, tie, ruffle
  x.fillStyle='#d9b57c';x.beginPath();x.moveTo(-w*.15,-h*.78);x.bezierCurveTo(-w*.62,-h*.6,-w*.52,0,-w*.3,0);x.lineTo(w*.3,0);x.bezierCurveTo(w*.52,0,w*.62,-h*.6,w*.15,-h*.78);x.closePath();x.fill();
  x.fillStyle='#c39a5e';x.beginPath();x.moveTo(w*.15,-h*.78);x.bezierCurveTo(w*.62,-h*.6,w*.52,0,w*.3,0);x.lineTo(w*.16,0);x.bezierCurveTo(w*.42,-h*.1,w*.44,-h*.55,w*.08,-h*.78);x.fill();
  x.fillStyle='#e6c792';x.beginPath();x.moveTo(-w*.14,-h*.79);x.lineTo(-w*.25,-h*.97);x.quadraticCurveTo(-w*.12,-h*.92,-w*.06,-h*.99);x.quadraticCurveTo(w*.04,-h*.92,w*.12,-h*.99);x.quadraticCurveTo(w*.17,-h*.93,w*.25,-h*.96);x.lineTo(w*.14,-h*.79);x.fill();
  x.strokeStyle='#8c3b32';x.lineWidth=Math.max(4,h*.04);x.lineCap='round';x.beginPath();x.moveTo(-w*.15,-h*.79);x.lineTo(w*.15,-h*.79);x.stroke();
  frac(b.n,b.d,-w*.02,-h*.38,clamp(w*.31,24,52),'#38230f');x.restore();}
function table(L){const y=L.by+L.bh*.8;x.fillStyle=C.top;x.fillRect(0,y,W,H);x.fillStyle=C.edge;x.fillRect(0,y,W,4);x.strokeStyle=C.top2;x.lineWidth=2;for(let i=1;i<4;i++){x.globalAlpha=.6;x.beginPath();x.moveTo(0,y+i*H*.05);x.bezierCurveTo(W*.3,y+i*H*.05+6,W*.7,y+i*H*.05-6,W,y+i*H*.05+2);x.stroke();}x.globalAlpha=1;}
/* asleep in his armchair, and wide awake */
function raccoon(L){const w=G?G.wake:0,s=L.rs,br=calm?0:Math.sin(now*1.7)*(1-w),low=J&&G&&(G.phase==='wait'||G.phase==='pour')?clamp((.35-burnt())/.35,0,1):0;x.save();x.translate(L.rx,L.fl+4);x.scale(s,s);x.lineCap='round';x.lineJoin='round';
  const ch=day?'#4f7a6b':'#3f6a60',ch2=day?'#3d6356':'#2f5249',g='#8b8f9c',g2='#6d7180',dk='#2c2a35',wh='#eceaf0';
  // chair
  x.fillStyle=ch2;rr(-62,-14,16,16,3);x.fill();rr(46,-14,16,16,3);x.fill();x.fillStyle=ch;x.beginPath();x.moveTo(-66,-20);x.lineTo(-66,-120);x.quadraticCurveTo(-60,-186,0,-188);x.quadraticCurveTo(60,-186,66,-120);x.lineTo(66,-20);x.fill();x.strokeStyle=ch2;x.lineWidth=4;x.beginPath();x.moveTo(-50,-60);x.lineTo(-50,-118);x.quadraticCurveTo(-46,-170,0,-172);x.quadraticCurveTo(46,-170,50,-118);x.lineTo(50,-60);x.stroke();
  // tail over the arm
  x.save();x.translate(58,-40);x.rotate(.25-w*.15+(calm?0:Math.sin(now*2)*.03));for(let i=0;i<6;i++){x.fillStyle=i%2?dk:g;x.beginPath();x.ellipse(8+i*4,2+i*9,17-i*1.3,10,.35,0,7);x.fill();}x.restore();
  // body
  x.save();x.translate(0,-w*10);x.fillStyle=g;x.beginPath();x.ellipse(0,-50,42+br*1.2,46+br*1.6,0,0,7);x.fill();x.fillStyle='#b9bcc7';x.beginPath();x.ellipse(0,-44,27,32+br*1.5,0,0,7);x.fill();
  // arms: folded, then thrown up
  for(const d of[-1,1]){x.strokeStyle=g2;x.lineWidth=17;x.beginPath();x.moveTo(d*34,-74);x.quadraticCurveTo(mix(d*44,d*72,w),mix(-44,-80,w),mix(d*8,d*66,w),mix(-46,-132,w));x.stroke();x.fillStyle=dk;x.beginPath();x.arc(mix(d*8,d*66,w),mix(-46,-134,w),10,0,7);x.fill();}
  // head, tipped over while he sleeps
  x.translate(0,-112+br*1.5);x.rotate(mix(.2,0,w)+low*(calm?0:Math.sin(now*22)*.012));
  const tw=low*(calm?0:Math.max(0,Math.sin(now*5))*.25);for(const d of[-1,1]){x.save();x.translate(d*32,-28);x.rotate(d*(.35+(d<0?tw:0)));x.fillStyle=g2;x.beginPath();x.ellipse(0,-8,14,18,0,0,7);x.fill();x.fillStyle=wh;x.beginPath();x.ellipse(0,-6,7.500,11,0,0,7);x.fill();x.restore();}
  x.fillStyle=g;x.beginPath();x.moveTo(-60,14);x.quadraticCurveTo(-48,-44,0,-44);x.quadraticCurveTo(48,-44,60,14);x.quadraticCurveTo(38,20,24,34);x.quadraticCurveTo(0,44,-24,34);x.quadraticCurveTo(-38,20,-60,14);x.fill();
  x.fillStyle=wh;x.beginPath();x.moveTo(-52,8);x.quadraticCurveTo(-30,-26,-4,-14);x.lineTo(0,-30);x.lineTo(4,-14);x.quadraticCurveTo(30,-26,52,8);x.quadraticCurveTo(30,26,0,34);x.quadraticCurveTo(-30,26,-52,8);x.fill();
  x.fillStyle=dk;for(const d of[-1,1]){x.beginPath();x.moveTo(d*6,-8);x.quadraticCurveTo(d*26,-20,d*44,2);x.quadraticCurveTo(d*48,16,d*30,17);x.quadraticCurveTo(d*12,14,d*6,-8);x.fill();}
  x.fillStyle=wh;x.beginPath();x.ellipse(0,17,16,13,0,0,7);x.fill();
  for(const d of[-1,1]){const o=w>.4?1:d<0?low*.35:0;if(o){x.fillStyle='#ffe27a';x.beginPath();x.ellipse(d*25,1,9.500,9.500*o,0,0,7);x.fill();x.fillStyle='#17131f';x.beginPath();x.ellipse(d*25-3,1,4,4*Math.min(1,o*1.6),0,0,7);x.fill();if(w>.4){x.strokeStyle=g2;x.lineWidth=5;x.beginPath();x.moveTo(d*40,-17);x.lineTo(d*14,-9);x.stroke();}}else{x.strokeStyle='#c9ccd6';x.lineWidth=3;x.beginPath();x.arc(d*25,-2,8,.4,2.75);x.stroke();}}
  x.fillStyle='#17131f';x.beginPath();x.ellipse(0,11,7,5,0,0,7);x.fill();
  if(w>.4){x.fillStyle='#5a1f2c';x.beginPath();x.ellipse(0,26,12,8*w,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(-8,20);x.lineTo(-3,20);x.lineTo(-5.500,27);x.moveTo(3,20);x.lineTo(8,20);x.lineTo(5.500,27);x.fill();}else{x.strokeStyle='#17131f';x.lineWidth=2.200;x.beginPath();x.moveTo(0,16);x.lineTo(0,20);x.quadraticCurveTo(-5,25,-9,21);x.moveTo(0,20);x.quadraticCurveTo(5,25,9,21);x.stroke();}
  // nightcap
  x.fillStyle='#4a6ea8';x.beginPath();x.moveTo(-34,-32);x.quadraticCurveTo(0,-54,34,-32);x.quadraticCurveTo(44,-74,66,-58+w*-22);x.quadraticCurveTo(30,-96,-10,-70);x.quadraticCurveTo(-32,-56,-34,-32);x.fill();x.save();x.clip();x.strokeStyle='#dfe6f2';x.lineWidth=6;for(const q of[-14,8,30,50]){x.beginPath();x.moveTo(q-4,-24);x.quadraticCurveTo(q+2,-60,q+16,-100);x.stroke();}x.restore();x.strokeStyle='#e9b44c';x.lineWidth=8;x.beginPath();x.moveTo(-34,-32);x.quadraticCurveTo(0,-53,34,-32);x.stroke();x.fillStyle='#e9b44c';x.beginPath();x.arc(66,-56-w*22,8,0,7);x.fill();
  x.restore();
  // chair arms in front
  x.fillStyle=ch;for(const d of[-1,1]){rr(d*62-15,-66,30,58,12);x.fill();}x.fillStyle=ch2;rr(-62,-26,124,18,6);x.fill();
  if(w<.2)for(let i=0;i<3;i++){const t=calm?i/3+.2:(now*.32*(1-low*.6)+i/3)%1;x.globalAlpha=Math.sin(t*3.14)*(1-low*.7);x.fillStyle=day?'#5a3716':'#f3e8d2';x.font=`700 ${12+t*16}px Literata,Georgia,serif`;x.textAlign='center';x.fillText('z',(W<900?-20:-46)-t*22,(W<900?-172:-150)-t*52);}
  x.globalAlpha=1;x.restore();}
/* the same squirrel as on the Beanstalk, in a burglar's mask */
function squirrel(L){const s=L.ss,happy=G&&G.phase==='win',hop=happy&&!calm?Math.abs(Math.sin(J.winT*9))*10:0;x.save();x.translate(L.sx,L.fl+8-hop);x.scale(s,s);
  const br='#b4602a',lt='#d98a4a',cr='#f6dfba',dk='#33200f',air=happy?.9:J&&J.pour?.5:0,wag=calm?0:Math.sin(now*3)*.06;
  // tail
  x.save();x.translate(-18,-14);x.rotate(-.12+wag-air*.55);x.fillStyle=br;x.beginPath();x.moveTo(4,10);x.bezierCurveTo(-34,16,-52,-20,-38,-52);x.bezierCurveTo(-30,-78,4,-78,6,-56);x.bezierCurveTo(7,-44,-8,-42,-10,-50);x.bezierCurveTo(-24,-34,-14,-12,10,-8);x.closePath();x.fill();x.strokeStyle=lt;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(-18,2);x.bezierCurveTo(-34,-10,-36,-36,-24,-56);x.stroke();x.restore();
  // feet, body, belly
  x.fillStyle=br;const fy=air*8;x.beginPath();x.ellipse(-9,-2+fy,13,6,air*.5,0,7);x.ellipse(12,-2+fy*.6,13,6,-air*.3,0,7);x.fill();
  x.beginPath();x.ellipse(0,-25,20,25,0,0,7);x.fill();x.fillStyle=cr;x.beginPath();x.ellipse(6,-22,12,18,0,0,7);x.fill();
  // arms: up in the air, holding an acorn at rest
  x.strokeStyle=br;x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(-6,-36);x.quadraticCurveTo(4,-30-air*10,mix(12,2,air),mix(-28,-66,air));x.moveTo(14,-36);x.quadraticCurveTo(24,-32-air*10,mix(18,34,air),mix(-27,-60,air));x.stroke();
  if(air<.5){x.fillStyle='#d79a4e';x.beginPath();x.ellipse(17,-25,6.500,8,0,0,7);x.fill();x.fillStyle='#7a4d24';x.beginPath();x.ellipse(17,-31,8,4.500,0,0,7);x.fill();}
  // head
  x.fillStyle=br;x.beginPath();x.moveTo(-9,-66);x.quadraticCurveTo(-13,-86,-3,-80);x.quadraticCurveTo(3,-76,4,-68);x.moveTo(12,-68);x.quadraticCurveTo(14,-86,22,-80);x.quadraticCurveTo(28,-74,20,-62);x.fill();x.beginPath();x.ellipse(7,-57,20,17,0,0,7);x.fill();x.fillStyle=cr;x.beginPath();x.ellipse(16,-51,11,9,0,0,7);x.fill();
  const oops=G&&G.wakeTo;x.strokeStyle='#26202e';x.lineWidth=11;x.beginPath();x.moveTo(-11,-62);x.quadraticCurveTo(8,-64,24,-60);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(11.5,-61,5.6,0,7);x.fill();x.fillStyle=dk;x.beginPath();x.ellipse(11,-61,oops?4.500:3.400,oops?5:4.400,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(12.200,-62.600,1.300,0,7);x.fill();
  x.fillStyle=dk;x.beginPath();x.ellipse(25,-55,3.200,2.500,0,0,7);x.fill();x.strokeStyle=dk;x.lineWidth=1.800;x.beginPath();if(oops)x.arc(20,-46,2.500,0,7);else{x.moveTo(24,-51);x.quadraticCurveTo(20,-45,15,-48);}x.stroke();x.restore();}
function puff(px,py,n,c,big){if(calm)return;for(let i=0;i<n;i++)parts.push({x:px,y:py,vx:(Math.random()-.5)*(big?420:260),vy:-Math.random()*(big?360:200)-30,r:2+Math.random()*(big?5:4),c,t:0,d:.6+Math.random()*.5});}
/* the jar he takes back, off the shelf and into his paw */
function loot(L){const o=G&&G.loot;if(!o)return;const t=calm?1:clamp(o.t/.5,0,1),e=t*t*(3-2*t),w=mix(o.w,L.rs*34,e),px=mix(o.x,L.rx-66*L.rs,e),py=mix(o.y,L.fl-(134+10)*L.rs+4,e)-Math.sin(e*3.14)*H*.08;heap(px,py,w,w*1.4,1);glass(px,py,w,w*1.4,o.g,1);}
function step(dt){now+=dt;if(G&&G.loot)G.loot.t+=dt;parts=parts.filter(p=>(p.t+=dt)<p.d);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=700*dt;});if(!G)return;G.inT+=dt;G.wake+=(G.wakeTo-G.wake)*(calm?1:Math.min(1,dt*9));if(!J)return;
  J.show+=(J.fill-J.show)*(calm?1:Math.min(1,dt*9));if(Math.abs(J.fill-J.show)<.01)J.show=J.fill;if(G.phase==='win')J.winT+=dt;
  if(J.pour&&(J.pour.t+=dt)>=(calm?.1:.46))poured();
  if(G.phase==='wait'){const was=J.left;J.left-=dt;if(J.left<J.max*.3&&Math.floor(was*2)!==Math.floor(J.left*2))tone(150,.05,110,.05,'triangle');if(J.left<=0){J.left=0;late();}}}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);const L=lay();room(L);shelf(L);candle(L);raccoon(L);if(G&&G.phase==='win'){jar(L);squirrel(L);}else{squirrel(L);jar(L);}loot(L);light(L);table(L);if(J&&G&&G.phase!=='over'){J.bags.forEach((b,i)=>{if(!(J.pour&&J.pour.i===i))pouch(L,i);});}
  parts.forEach(p=>{x.globalAlpha=1-(p.t/p.d)**2;if(p.c==='acorn')acorn(p.x,p.y,p.r,p.t*7);else{x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();}});x.globalAlpha=1;tags(L);if(J&&G&&J.pour)pouch(L,J.pour.i);}
let last=0;function frame(t){const dt=Math.min(.04,(t-last)/1000||0);last=t;step(dt);draw();requestAnimationFrame(frame);}
window.HEIST={make,burn,sums,tap,state:()=>G&&{phase:G.phase,job:G.job,haul:G.haul.length,pts:G.pts,slips:G.slips,wake:G.wake,left:J&&J.left,j:J&&{...J,bags:J.bags.map(b=>({...b}))}},set:o=>Object.assign(J,o),skip:n=>{G.job=n;next();}};
size();menu();requestAnimationFrame(frame);document.fonts&&document.fonts.load('700 40px Literata');
})();
