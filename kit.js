'use strict';
/* What the newer math games share: who is playing, sounds, the answer log, cards, first-try acorns, each kid's level, and the squirrel. */
window.KIT=(function(){
const $=i=>document.getElementById(i),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[R(0,a.length-1)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
const NAMES={cady:'Cady',ada:'Ada',soren:'Soren',agatha:'Agatha'};
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const kid=(()=>{const q=new URLSearchParams(location.search).get('kid'),m=rd('cadyMathMap.v1',{}).kid;return NAMES[q]?q:NAMES[m]?m:'cady';})();
const YOUNG=kid==='soren'||kid==='agatha',day=document.documentElement.classList.contains('day'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mute=()=>!!rd('cadyMathMap.v1',{}).mute;

/* ---------- log ---------- */
const LOG_URL='https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',OUT='kit.outbox';
let flushing=false;
async function flush(){if(flushing)return;flushing=true;try{let a;while((a=rd(OUT,[])).length){try{await fetch(LOG_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'entry.139038487':JSON.stringify(a[0])})});}catch(e){return;}wr(OUT,rd(OUT,[]).slice(1));}}finally{flushing=false;}}
function log(o){wr(OUT,[...rd(OUT,[]),{v:1,device:rd('cadyMathMap.v1',{}).device||'',date:new Date().toISOString(),kid,...o}]);flush();}
addEventListener('online',flush);flush();

/* ---------- sound ---------- */
let AC=null;
function tone(f,d=.12,to=0,v=.1,type='sine',wait=0){if(mute())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime+wait,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24,26],good=i=>{const f=262*Math.pow(2,SCALE[Math.min(i||0,11)]/12);tone(f,.16);tone(f*1.5,.22,0,.07,'sine',.07);},oops=()=>tone(280,.45,110,.08,'triangle'),win=()=>[0,4,7,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),.3,0,.09,'sine',i*.11));
const talk=t=>{if(!mute())try{OAKVOICE.speak(t);}catch(e){}},hush=()=>{try{OAKVOICE.stop();}catch(e){}};
let keys=false;   // focus only moves for keyboard players, so a tap never leaves a ring that looks like a hint
addEventListener('keydown',()=>{keys=true;},true);addEventListener('pointerdown',()=>{keys=false;},true);
const focus=e=>{if(e&&keys)e.focus({preventScroll:true});};

/* ---------- numbers on the page ---------- a/b is a fraction, :5 is five dots */
const html=t=>String(t).replace(/(^|\s):(\d+)/g,(m,p,n)=>`${p}<span class="sr-only">${n} dots</span><span class="dots" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`).replace(/(\d+)\/(\d+)/g,(m,a,b)=>`<span class="sr-only">${m}</span><span class="fr" aria-hidden="true"><b>${a}</b><b>${b}</b></span>`);
const PART={2:'half',3:'third',4:'fourth',5:'fifth',6:'sixth',8:'eighth',9:'ninth',10:'tenth',12:'twelfth'};
const spoken=t=>String(t).replace(/(\d+)\/(\d+)/g,(m,a,b)=>`${a} ${b==='2'&&+a>1?'halves':PART[b]+(+a>1?'s':'')}`).replace(/(^|\s):(\d+)/g,'$1$2').replace(/−/g,'minus').replace(/\+/g,'plus').replace(/×/g,'times').replace(/÷/g,'divided by').replace(/=/g,'is');

/* ---------- each kid's numbers ----------
   Cady: 4th grade, RightStart D; times and divide to 12, and 1/2 under another name is still weak. Ada: 3A chapter 2, two-digit adding; tables only of 2, 5, 10 and small.
   Soren: 1st grade, adding and taking away to 10, then to 20. Agatha: counting dots to 6. lv goes up as a game goes on. */
const HALF={'1/2':[[2,4],[3,6],[4,8],[5,10],[6,12]],'1/3':[[2,6],[3,9],[4,12]],'1/4':[[2,8],[3,12]],'3/4':[[6,8],[9,12]],'2/3':[[4,6],[6,9],[8,12]],'1/5':[[2,10]]};
const NOT={'1/2':['2/3','3/5','3/8','4/6','4/10','5/8','2/5','6/10','5/12','3/4'],'1/3':['2/5','3/6','3/12','4/9','2/8','4/10','3/5','3/8'],'1/4':['2/6','3/9','4/12','2/4','4/8','3/8','2/10','1/5'],'3/4':['6/10','4/6','9/10','6/9','5/8','8/12'],'2/3':['4/8','6/8','6/10','8/10','4/9','3/6'],'1/5':['2/5','2/8','3/10','5/10','1/10']};
const f2=a=>a.join('/');
function fact(lv=0){
  if(kid==='agatha'){const n=R(1,Math.min(6,3+lv));return{q:':'+n,v:String(n)};}
  if(kid==='soren'){const top=lv>2?20:10;if(lv>2&&Math.random()<.5){const b=R(1,9);return{q:`10 + ${b}`,v:String(10+b)};}
    const s=R(3,Math.min(top,10)),a=R(1,s-1);return Math.random()<(lv?.35:.1)?{q:`${s} − ${a}`,v:String(s-a)}:{q:`${a} + ${s-a}`,v:String(s)};}
  if(kid==='ada'){const z=Math.random();if(z<.2){const t=pick([2,5,10]),b=R(2,5);return{q:`${t} × ${b}`,v:String(t*b)};}
    if(z<.45){const a=R(12,69),b=10*R(1,2);return Math.random()<.5?{q:`${a} + ${b}`,v:String(a+b)}:{q:`${a+b} − ${b}`,v:String(a)};}
    const b=R(3,9),a=R(lv?14:8,lv?58:28);return Math.random()<.55?{q:`${a} + ${b}`,v:String(a+b)}:{q:`${a+b} − ${b}`,v:String(a)};}
  const z=Math.random();if(z<.3){const v=lv?pick(['1/2','1/2','1/3','1/4','3/4','2/3']):'1/2';return{q:f2(pick(HALF[v])),v,frac:1};}
  const a=R(3,lv>1?12:9),b=R(3,lv?9:7);return z<.72?{q:`${a} × ${b}`,v:String(a*b),by:a}:{q:`${a*b} ÷ ${a}`,v:String(b)};}
/* wrong answers she could really land on */
function wrongs(f,n){if(f.frac)return shuffle(NOT[f.v]).slice(0,n);const v=+f.v,c=[v+1,v-1,v+2,v-2];if(kid==='agatha')return shuffle([1,2,3,4,5,6].filter(x=>x!==v)).slice(0,n).map(String);if(v>20)c.push(v+10,v-10);if(f.by)c.push(v+f.by,v-f.by);if(v<4)c.push(v+3,v+4);return shuffle([...new Set(c)].filter(x=>x>0&&x!==v)).slice(0,n).map(String);}
const why=f=>f.q[0]===':'?`That is ${f.v} ${f.v==='1'?'dot':'dots'}`:f.frac?`${f.q} is the same as ${f.v}`:`${f.q} is ${f.v}`;

/* ---------- cards, message, tries ---------- */
const NUT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20C3 10 9 3 21 3c0 12-7 18-17 17z" fill="#7dbb62"/><path d="M3 21.500C7 15 11 11 16 8" stroke="#3f7a3c" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
let sayT=0;const tell=(t,ms=2200)=>{const e=$('say');clearTimeout(sayT);e.innerHTML=html(t);e.classList.add('on');if(ms)sayT=setTimeout(()=>e.classList.remove('on'),ms);},untell=()=>{clearTimeout(sayT);$('say').classList.remove('on');};
function tries(left,of=3){const e=$('tries');e.hidden=left==null;if(left==null)return;if(!e.children.length)e.innerHTML=NUT.repeat(of);[...e.children].forEach((s,i)=>s.classList.toggle('off',i>=left));e.setAttribute('aria-label',`${left} of ${of} tries left`);}
function card(h,cls=''){const s=$('sheet');s.className='sheet '+cls;s.innerHTML=`<div class="card">${h}</div>`;focus(s.querySelector('.go:not(.alt)'));return s;}
const uncard=()=>{const s=$('sheet');s.className='';s.textContent='';};
/* for the two who do not read yet: a play arrow and a button that says it again */
const PLAY='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15a1 1 0 0 0 1.500.850l12-7.500a1 1 0 0 0 0-1.700l-12-7.500A1 1 0 0 0 7 4.500z" fill="currentColor"/></svg>',EAR='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.200a8.200 8.200 0 0 1 0 11.600"/></svg>';
const goBtn=t=>YOUNG?`<div class="acts"><button class="go ear" id="ear" aria-label="Hear it again">${EAR}</button><button class="go" id="again">${PLAY}<span>${t}</span></button></div>`:`<button class="go wide" id="again">${t}</button>`;
/* the first try of the day, for acorns with no parent PIN */
const prize=id=>window.OAK?OAK.prize(kid,id):0,used=(G,id)=>{if(window.OAK)OAK.played(G,kid,id);if(G.pz&&!G.try)G.try=OAK.firstTry(kid,id)||{won:1};},pay=G=>G.try?(G.paid=OAK.winGame(G.try)):0;

/* ---------- canvas ---------- */
const cv=$('c'),x=cv&&cv.getContext('2d'),V={W:0,H:0,now:0};
const noise=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s);};
/* a number, a sum, a fraction or dots, centered at (px,py). f is the size of the digits */
function lab(t,px,py,f,col,edge){t=String(t);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const F=s=>{x.font=`700 ${s}px Literata,Georgia,serif`;},w=(s,a,b)=>{if(edge){x.strokeStyle=edge;x.lineWidth=f*.16;x.strokeText(s,a,b);}x.fillStyle=col;x.fillText(s,a,b);};
  if(t[0]===':'){const n=+t.slice(1),P=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]][n]||[];x.fillStyle=col;for(const[a,b]of P){x.beginPath();x.arc(px+a*f*.36,py+b*f*.36,f*.15,0,7);x.fill();}return;}
  const m=t.match(/^(\d+)\/(\d+)$/);if(m){const s=f*.74;F(s);const ww=Math.max(x.measureText(m[1]).width,x.measureText(m[2]).width)+s*.2;w(m[1],px,py-s*.52);w(m[2],px,py+s*.6);if(edge){x.strokeStyle=edge;x.lineWidth=f*.2;x.lineCap='round';x.beginPath();x.moveTo(px-ww/2,py);x.lineTo(px+ww/2,py);x.stroke();}x.strokeStyle=col;x.lineWidth=f*.075;x.lineCap='round';x.beginPath();x.moveTo(px-ww/2,py);x.lineTo(px+ww/2,py);x.stroke();return;}
  F(f);w(t,px,py+f*.04);}
const fit=(t,w,f)=>{t=String(t);if(t[0]===':'||t.includes('/'))return f;x.font=`700 ${f}px Literata,Georgia,serif`;return Math.min(f,f*w/x.measureText(t).width);};
function cloud(cx,cy,s,a,col){x.globalAlpha=a;x.fillStyle=col||(day?'#fff':'#6f86ab');x.beginPath();for(const[u,v,r]of[[-1.1,.1,.42],[-.5,-.2,.6],[.2,-.32,.7],[.85,-.02,.52],[1.35,.16,.34]]){x.moveTo(cx+u*s+r*s,cy+v*s);x.arc(cx+u*s,cy+v*s,r*s,0,7);}x.rect(cx-1.1*s,cy+.02*s,2.45*s,.48*s);x.fill();x.globalAlpha=1;}
/* the same squirrel as on the Beanstalk. (px,py) is where the feet stand; s=1 is about 90 px tall */
function squirrel(px,py,s,o={}){const air=o.air||0;x.save();x.translate(px,py);x.rotate(o.rot||0);x.scale((o.face||1)*s*(o.sx||1),s*(o.sy||1));
  const br='#b4602a',lt='#d98a4a',cr='#f6dfba',dk='#33200f',wag=calm?0:Math.sin(V.now*3)*.06;
  x.save();x.translate(-18,-14);x.rotate(-.12+wag-air*.55);x.fillStyle=br;x.beginPath();x.moveTo(4,10);x.bezierCurveTo(-34,16,-52,-20,-38,-52);x.bezierCurveTo(-30,-78,4,-78,6,-56);x.bezierCurveTo(7,-44,-8,-42,-10,-50);x.bezierCurveTo(-24,-34,-14,-12,10,-8);x.closePath();x.fill();x.strokeStyle=lt;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(-18,2);x.bezierCurveTo(-34,-10,-36,-36,-24,-56);x.stroke();x.restore();
  x.fillStyle=br;const fy=air*8;x.beginPath();x.ellipse(-9,-2+fy,13,6,air*.5,0,7);x.ellipse(12,-2+fy*.6,13,6,-air*.3,0,7);x.fill();
  x.beginPath();x.ellipse(0,-25,20,25,0,0,7);x.fill();x.fillStyle=cr;x.beginPath();x.ellipse(6,-22,12,18,0,0,7);x.fill();
  const up=o.up==null?air:o.up;x.strokeStyle=br;x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(-6,-36);x.quadraticCurveTo(4,-30-up*10,mix(12,2,up),mix(-28,-66,up));x.moveTo(14,-36);x.quadraticCurveTo(24,-32-up*10,mix(18,34,up),mix(-27,-60,up));x.stroke();
  if(up<.5&&!o.bare){x.fillStyle='#d79a4e';x.beginPath();x.ellipse(17,-25,6.5,8,0,0,7);x.fill();x.fillStyle='#7a4d24';x.beginPath();x.ellipse(17,-31,8,4.5,0,0,7);x.fill();}
  x.fillStyle=br;x.beginPath();x.moveTo(-9,-66);x.quadraticCurveTo(-13,-86,-3,-80);x.quadraticCurveTo(3,-76,4,-68);x.moveTo(12,-68);x.quadraticCurveTo(14,-86,22,-80);x.quadraticCurveTo(28,-74,20,-62);x.fill();x.beginPath();x.ellipse(7,-57,20,17,0,0,7);x.fill();x.fillStyle=cr;x.beginPath();x.ellipse(16,-51,11,9,0,0,7);x.fill();
  x.fillStyle=dk;x.beginPath();x.ellipse(11,-61,o.oops?4.5:3.4,o.oops?5:4.4,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(12.2,-62.6,1.3,0,7);x.fill();
  x.fillStyle=dk;x.beginPath();x.ellipse(25,-55,3.2,2.5,0,0,7);x.fill();x.strokeStyle=dk;x.lineWidth=1.8;x.beginPath();if(o.oops)x.arc(20,-46,2.5,0,7);else{x.moveTo(24,-51);x.quadraticCurveTo(20,-45,15,-48);}x.stroke();x.restore();}
let parts=[];
function puff(px,py,n,col,big){if(calm)return;for(let i=0;i<n;i++)parts.push({x:px,y:py,vx:(Math.random()-.5)*(big?460:280),vy:-Math.random()*(big?400:220)-30,r:2.5+Math.random()*(big?6:4),c:Array.isArray(col)?pick(col):col,t:0,d:.6+Math.random()*.6});}
function run(step,draw,resize){const size=()=>{const D=Math.min(2,devicePixelRatio||1);V.W=innerWidth;V.H=innerHeight;cv.width=V.W*D;cv.height=V.H*D;V.D=D;if(resize)resize();};addEventListener('resize',size);size();let last=0;
  const f=t=>{const dt=Math.min(.04,(t-last)/1000||0);last=t;V.now+=dt;step(dt);parts=parts.filter(p=>(p.t+=dt)<p.d);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=620*dt;});
    x.setTransform(V.D,0,0,V.D,0,0);draw();parts.forEach(p=>{x.globalAlpha=1-p.t/p.d;x.fillStyle=p.c;x.beginPath();x.ellipse(p.x,p.y,p.r*1.4,p.r,p.t*6,0,7);x.fill();});x.globalAlpha=1;requestAnimationFrame(f);};requestAnimationFrame(f);}
const menu=(kid==='agatha'?'./?kid=':'math.html?kid=')+kid;   // where Back goes
return{menu,PLAY,EAR,goBtn,$,R,pick,clamp,mix,shuffle,NAMES,rd,wr,kid,YOUNG,day,calm,mute,log,tone,good,oops,win,talk,hush,focus,html,spoken,HALF,NOT,f2,fact,wrongs,why,NUT,tell,untell,tries,card,uncard,prize,used,pay,x,V,cv,noise,lab,fit,cloud,squirrel,puff,run};
})();
