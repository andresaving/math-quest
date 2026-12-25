'use strict';
/* Beanstalk (Andres, Dec 24 2026): climb by jumping to the leaf with the next multiple. The other leaf is a near miss
   (13 beside 14, 29 beside 28). From the second leaf a monster climbs after her, and the higher she is the faster he comes, so no table can
   go on forever. A miss drops her a few leaves, with him right behind; three misses end the climb. Some leaves hide their number (35 as "36−1"),
   and a gold pair doubles the points for six leaves (Andres, Dec 25). He waits while she reads what she missed. */
(function(){
const $=i=>document.getElementById(i),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const NAMES={cady:'Cady',ada:'Ada',soren:'Soren',agatha:'Agatha'};
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const kid=(()=>{const q=new URLSearchParams(location.search).get('kid'),m=rd('cadyMathMap.v1',{}).kid;return NAMES[q]?q:NAMES[m]?m:'cady';})();
const KEY='oakStalk:'+kid,TRIES=3,TOP=12,YOUNG=kid==='soren'||kid==='agatha',DROP=YOUNG?2:3,day=document.documentElement.classList.contains('day'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Ada's answer log, Dec 25: lessons at place value and two-digit adding, 2 of 10 on times tables. So no dividing and no big tables until her lessons get there. */
const ADA=kid==='ada',TABLES=YOUNG||ADA?[2,5,10,3]:[2,3,4,5,6,7,8,9,10,11,12];
const best=()=>rd(KEY,{}).best||{};
{const s=rd(KEY,{});if(!s.seen){s.seen=1;try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}}   // she found it: the red badges on Math and Beanstalk go away
const mute=()=>!!rd('cadyMathMap.v1',{}).mute;

/* ---------- log each climb with the other math games ---------- */
const LOG_URL='https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',OUT='stalk.outbox';
let flushing=false;
async function flush(){if(flushing)return;flushing=true;try{let a;while((a=rd(OUT,[])).length){try{await fetch(LOG_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'entry.139038487':JSON.stringify(a[0])})});}catch(e){return;}localStorage.setItem(OUT,JSON.stringify(rd(OUT,[]).slice(1)));}}finally{flushing=false;}}
function log(o){try{localStorage.setItem(OUT,JSON.stringify([...rd(OUT,[]),{v:1,kind:'stalkDone',device:rd('cadyMathMap.v1',{}).device||'',date:new Date().toISOString(),kid,...o}]));}catch(e){}flush();}
addEventListener('online',flush);flush();

/* ---------- sound ---------- */
let AC=null;
function tone(f,d=.12,to=0,v=.1,type='sine'){if(mute())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24,26],note=i=>262*Math.pow(2,SCALE[Math.min(i,11)]/12);
const talk=t=>{if(!mute())try{OAKVOICE.speak(t);}catch(e){}};

/* ---------- the numbers ---------- */
/* A near miss she could really land on: one or two off, or the ones or tens digit slipped. Never a multiple, never lower than where she stands. */
function decoy(n,at,last){const right=n*(at+1),here=n*at,c=[right-1,right+1,right-2,right+2,right-1,right+1];
  if(right>20)c.push(right+10,right-10);if(n>4)c.push(right+3,right-3);
  const ok=[...new Set(c)].filter(x=>x>here&&x>0&&x%n&&x!==last);
  if(n%2===0&&n>2&&Math.random()<.6){const even=ok.filter(x=>x%2===0);if(even.length)return even[R(0,even.length-1)];}
  return ok[R(0,ok.length-1)];}
/* A number to work out: "36−1", "31+4" or, for Cady, half of a number up to 100. Ada gets 1 or 2 more or less, or 10 more or less. Both leaves of a pair get one, so she has to do both sums or know her table cold. */
function hide(v,i){if(ADA){const k=v>20&&Math.random()<.35?10:R(1,2);return v>k&&Math.random()<.5?`${v-k}+${k}`:`${v+k}−${k}`;}
  const k=Math.min(v-1,YOUNG?1:R(1,i>9?9:4)),q=Math.random();if(!YOUNG&&i>=8&&v<=50&&q<.25)return`${v*2}÷2`;return q<.7?`${v+k}−${k}`:`${v-k}+${k}`;}
const trick=i=>i<(ADA?6:4)?0:YOUNG||ADA?.3:Math.min(.75,.25+.03*i),spoken=t=>String(t).replace('−',' minus ').replace('+',' plus ').replace('÷',' divided by ');
let sideRun=0,lastSide=0;
function pickSide(){let s=Math.random()<.5?-1:1;if(s===lastSide&&sideRun>=2)s=-s;sideRun=s===lastSide?sideRun+1:1;lastSide=s;return s;}

/* ---------- the climb ---------- */
let G=null;   // {n, at: leaves climbed, rows, slips, missed, phase}
let H=0,W=0,DPR=1,cam=0,now=0,parts=[],hero={x:0,y:0,sx:1,sy:1,face:1,rot:0,air:0};
const GAP=()=>clamp(H*.235,120,215),LX=()=>clamp(W*.24,92,210),LEAF=()=>clamp(Math.min(W*.2,H*.13),70,112);
const rowY=i=>-i*GAP();   // world height: 0 is the first perch, up is negative
const leafX=s=>s*LX();
function makeRow(i){const n=G.n;if(i===0)return{y:0};
  const s=pickSide(),row={s,right:n*i,wrong:i===1?null:decoy(n,i-1),t:0,gone:0};
  if(row.wrong!=null){row.x2=i>=6&&i-G.gold>=7&&Math.random()<.45;if(row.x2)G.gold=i;if(row.x2||Math.random()<trick(i)){row.rl=hide(row.right,i);row.wl=hide(row.wrong,i);}}return row;}
function row(i){return G.rows[i]||(G.rows[i]=makeRow(i));}
function start(n){sideRun=0;G={n,at:0,peak:0,pts:0,bestPts:(rd(KEY,{}).pts||{})[n]||0,dbl:0,gold:0,rows:[],slips:0,missed:[],phase:'wait',t0:Date.now(),since:0,bestWas:best()[n]||0,crown:0,right:0,seen:0,m:null,ate:-1,beat:0};row(0);row(1);row(2);
  parts=[];cam=0;hero={x:0,y:0,sx:1,sy:1,face:1,rot:0,air:0};$('sheet').textContent='';$('sheet').className='';hud();ask();
  tell(`Count up by ${n}. Jump to ${n}!`,2600);talk(`Count up by ${n}.`);}
function hud(){const on=!!G&&G.phase!=='over';['count','tries','pts','L','R'].forEach(i=>$(i).hidden=!on);if(!on)return;
  $('count').textContent=G.at?`${G.n} × ${G.at} = ${G.n*G.at}`:`Counting by ${G.n}`;
  $('pts').textContent=`${G.pts.toLocaleString('en-US')} points${G.dbl?' ×2':''}`;$('pts').classList.toggle('dbl',!!G.dbl);
  $('tries').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<TRIES-G.slips?'':'off'}" aria-hidden="true"><path d="M5 10h14c0 7-4 9-7 12-3-3-7-5-7-12z" fill="#d79a4e"/><path d="M3 10c0-5 5-6 9-6s9 1 9 6z" fill="#8a5a2c"/><path d="M12 4V1.500" stroke="#8a5a2c" stroke-width="2" stroke-linecap="round"/></svg>`).join('');
  $('tries').setAttribute('aria-label',`${TRIES-G.slips} of 3 tries left`);}
function ask(){const r=row(G.at+1),v=s=>s===r.s?r.rl||r.right:r.wl||r.wrong;for(const[id,s]of[['L',-1],['R',1]]){const x=v(s);$(id).setAttribute('aria-label',x==null?'No leaf here':'Jump to '+spoken(x)+(r.x2?', double points':''));}
  row(G.at+2);G.phase='wait';G.since=now;}
let sayT=0;function tell(t,ms=1800){const e=$('say');e.textContent=t;e.classList.add('on');clearTimeout(sayT);if(ms)sayT=setTimeout(()=>e.classList.remove('on'),ms);}

function jump(s){if(!G||G.phase!=='wait')return;const r=row(G.at+1),val=s===r.s?r.right:r.wrong;if(val==null){tone(200,.08,150,.06);return;}
  $('say').classList.remove('on');G.phase='jump';hero.face=s;tone(300,.16,560,.08);
  G.hop={t:0,d:calm?.12:.42,x0:hero.x,y0:hero.y,x1:leafX(s),y1:rowY(G.at+1),s,ok:s===r.s,val,lab:s===r.s?r.rl:r.wl};}
function land(){const h=G.hop,r=row(G.at+1);hero.x=h.x1;hero.y=h.y1;
  if(h.ok){G.at++;r.t=now;G.right++;const fresh=G.at>G.peak;if(r.x2)G.dbl=6;if(fresh){G.peak=G.at;G.pts+=(r.rl?20:10)*(G.dbl?2:1);}if(G.dbl)G.dbl--;hero.sx=1.28;hero.sy=.72;r.dip=1;tone(note((G.at-1)%12),.3,0,.13,'triangle');puff(hero.x,hero.y,6,'#a9d977');
    if(G.at===WAKE&&G.m==null){G.m=G.at-3.4;tell('A monster! Climb!',1800);growl();}
    if(G.at===TOP&&!G.crown){G.crown=now;[0,4,7,12].forEach((k,i)=>setTimeout(()=>tone(523*Math.pow(2,k/12),.4,0,.12,'triangle'),i*110));for(let i=0;i<4;i++)puff(hero.x+R(-80,80),hero.y-R(20,140),9,['#f2c14e','#ff8f73','#fff3d0','#a9d977'][i],1);
      save();tell(`You climbed all the ${G.n}s! Keep going above the clouds.`,3600);talk(`You climbed all the ${G.n}s!`);}
    else if(r.x2){tell('Double points for 6 leaves!',1500);if(YOUNG)talk('Double points!');puff(hero.x,hero.y-30,12,'#f2c14e',1);tone(784,.3,1047,.1,'triangle');}
    else if(fresh&&G.at===G.bestWas+1&&G.bestWas>=3)tell('New best climb!',1500);
    hud();ask();}
  else slip(r,h);}
/* ---------- the monster ---------- */
/* G.m is how high his head is, in leaves. Speed in leaves a second: quicker with every leaf, and quicker on the tables that are easy to count.
   He is never far below, so a fast start doesn't buy a rest, and never closes in while she is falling or reading. */
const WAKE=2,EASY={2:1.3,5:1.3,10:1.4,11:1.3,3:1.1,4:1},PACE=YOUNG?.5:ADA?.55:1;
const speed=(at,n)=>PACE*(EASY[n]||.8)*(.2+.02*at),far=at=>Math.max(1.2,2.1-.03*at);
const lag=()=>G&&G.m!=null?G.at-G.m:9;
const growl=()=>{tone(95,.5,48,.12,'sawtooth');tone(70,.6,40,.1,'square');};
function chase(dt){if(G.m==null||(G.phase!=='wait'&&G.phase!=='jump'))return;G.m+=speed(G.at,G.n)*(G.phase==='wait'&&row(G.at+1).rl?.7:1)*dt;   // a little slower while there is a sum to do
  if(lag()>far(G.at))G.m+=(lag()-far(G.at))*Math.min(1,dt*2.5);
  if(G.phase==='wait'&&lag()<=.35){eaten();return;}
  const f=Math.floor(G.m-.1);if(f>G.ate){G.ate=f;if(f>0){puff(leafX(row(f).s),rowY(f),7,'#6f9a4c');tone(130,.09,80,.05,'square');}}
  if(G.phase==='wait'&&lag()<1.25&&now-G.beat>mix(.28,.75,clamp(lag()/1.25,0,1))){G.beat=now;tone(72,.13,46,.13,'triangle');}}
function eaten(){G.phase='eaten';G.caught=true;G.eat=0;$('say').classList.remove('on');growl();const g=G;
  setTimeout(()=>{if(G===g){tone(190,.12,60,.15,'square');puff(hero.x,hero.y-20,8,'#d79a4e');}},340);setTimeout(()=>{if(G===g)tell(`${G.n*G.at} and ${G.n} more is ${row(G.at+1).right}`,0);},700);setTimeout(()=>{if(G===g)over();},2300);}
/* down a few leaves, and he slides down with her to stay just below */
function slip(r,h){const from=G.at,to=Math.max(0,from-DROP),why=from?`${G.n*from} and ${G.n} more is ${r.right}`:`The first jump is ${r.right}`;G.slips++;G.dbl=0;G.missed.push({q:`${G.n*from} + ${G.n} = ${r.right}`,got:h.val});r.gone=now;G.phase='fall';tone(280,.5,90,.09,'sawtooth');puff(h.x1,h.y1,8,'#8fae5a');
  G.at=to;const m1=G.m==null?null:Math.min(G.m,to-1.5);G.fall={t:0,d:calm?.15:.5+.12*(from-to),from,x0:hero.x,y0:hero.y,x1:to?leafX(row(to).s):0,y1:rowY(to),m0:G.m,m1};if(m1!=null)G.ate=Math.min(G.ate,Math.floor(m1-.1));hud();
  G.long=!!h.lab;tell((h.lab?`${h.lab} is ${h.val}. `:'')+why,0);talk((h.lab?`${spoken(h.lab)} is ${h.val}. `:'')+why+'.');}
function recover(){hero.rot=0;hero.sx=1.3;hero.sy=.7;const g=G;if(G.slips>=TRIES){G.phase='end';setTimeout(()=>{if(G===g)over();},1500);return;}
  // new leaves from here up; he waits while she reads why
  G.phase='read';G.rows.length=G.at+1;G.gold=Math.min(G.gold,G.at);row(G.at+1).grow=now;row(G.at+2);
  setTimeout(()=>{if(G!==g||G.phase!=='read')return;$('say').classList.remove('on');ask();},G.long?2400:1700);}
function save(){const s=rd(KEY,{}),b=s.best=s.best||{},p=s.pts=s.pts||{};if(G.peak>(b[G.n]||0)||G.pts>(p[G.n]||0)){b[G.n]=Math.max(G.peak,b[G.n]||0);p[G.n]=Math.max(G.pts,p[G.n]||0);s.v=1;try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}}
function record(){if(!G||G.logged||!(G.at||G.slips))return;G.logged=true;log({n:G.n,at:G.peak,reached:G.n*G.peak,points:G.pts,slips:G.slips,caught:!!G.caught,missed:G.missed.map(m=>m.q+' picked '+m.got),secs:Math.round((Date.now()-G.t0)/1000)});}
function over(){if(!G)return;const bp=G.bestPts;save();record();G.phase='over';hud();$('say').classList.remove('on');
  const won=G.peak>=TOP,nb=G.peak>G.bestWas,miss=[...new Set(G.missed.map(m=>m.q))],s=$('sheet');s.className='sheet';if(G.caught)miss.push(row(G.at+1)&&`${G.n*G.at} + ${G.n} = ${G.n*(G.at+1)}`);
  s.innerHTML=`<div class="card"><h1>${won?`All the ${G.n}s, ${NAMES[kid]}`:nb&&G.peak?'Your best climb yet':G.caught?'The monster got you':'Good climb'}</h1><div class="fig">${G.n*G.peak}</div><p>${G.peak===1?'1 leaf':G.peak+' leaves'} up, ${G.pts.toLocaleString('en-US')} points${bp?G.pts>bp?'. Your most points yet':`. Your best is ${bp.toLocaleString('en-US')}`:''}</p><ul class="miss" aria-label="Jumps to remember">${[...new Set(miss)].map(m=>`<li>${m}</li>`).join('')}</ul><div class="acts"><button class="go alt" id="other">Pick a number</button><button class="go" id="again">Climb again</button></div></div>`;
  $('again').onclick=()=>start(G.n);$('other').onclick=menu;$('again').focus({preventScroll:true});}
function menu(){G=null;hud();cam=0;hero={x:0,y:0,sx:1,sy:1,face:1,rot:0,air:0};$('say').classList.remove('on');const b=best(),s=$('sheet');s.className='sheet';
  s.innerHTML=`<div class="card"><h1>Beanstalk</h1><p>Jump to the leaf with the next multiple before the monster gets you. Miss and you fall. Gold leaves double your points.</p><div class="nums">${TABLES.map(n=>`<button data-n="${n}" class="${(b[n]||0)>=TOP?'top':''}" aria-label="Count by ${n}. ${b[n]?'Best '+n*b[n]:'Not climbed yet'}"><b>${n}</b>${b[n]?`<span>best ${n*b[n]}</span>`:''}</button>`).join('')}</div></div>`;
  s.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>start(+e.dataset.n));if(kid==='soren'||kid==='agatha')talk('Pick a number to count by.');}

/* ---------- drawing ---------- */
const cv=$('c'),x=cv.getContext('2d');
function size(){DPR=Math.min(2,devicePixelRatio||1);const oW=W;W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;if(G&&oW){hero.y=rowY(G.at);hero.x=G.at?leafX(row(G.at).s):0;cam=hero.y;hero.air=0;hero.rot=0;if(G.phase==='jump'){G.phase='wait';G.since=now;}else if(G.phase==='fall'){const f=G.fall;f.x0=f.x1=hero.x;f.y0=f.y1=hero.y;}}}
addEventListener('resize',size);
/* sky colors at the ground, the clouds, and the stars: [top, bottom] */
const SKY=day?[['#7fbfe3','#d5eef2'],['#5fa6dc','#bfe2f2'],['#33508f','#8fb4dd'],['#1a2450','#3f5a94']]:[['#1b2c4d','#3b5870'],['#17244a','#34507a'],['#101838','#2a3a6b'],['#0a0f26','#1c2450']];
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lerpC=(a,b,t)=>{const p=hx(a),q=hx(b);return`rgb(${p.map((v,i)=>Math.round(mix(v,q[i],t))).join()})`;};
const noise=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s);};
const height=()=>-cam/GAP();   // in leaves
function sky(){const h=clamp(height()/6,0,2.999),i=Math.floor(h),t=h-i,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,lerpC(SKY[i][0],SKY[i+1][0],t));g.addColorStop(1,lerpC(SKY[i][1],SKY[i+1][1],t));x.fillStyle=g;x.fillRect(0,0,W,H);
  const st=day?clamp((height()-9)/6,0,1):clamp(.35+height()/12,0,1);
  if(st>0){for(let k=0;k<90;k++){const sx=noise(k)*W,sy=((noise(k+200)*H*1.1-cam*.06)%(H*1.1)+H*1.1)%(H*1.1)-10,s=.6+noise(k+400)*1.5;x.globalAlpha=st*(.35+.6*(calm?.6:.5+.5*Math.sin(now*1.3+k*2)));x.fillStyle='#fff6da';x.beginPath();x.arc(sx,sy,s,0,7);x.fill();}x.globalAlpha=1;}
  // moon by night, sun by day, low on the right and slow to pass
  const my=H*.2-cam*.05,mr=clamp(H*.05,26,46),mx=W*.84;if(my<H+90){x.fillStyle=day?'#ffe08a':'#efe6c4';x.beginPath();x.arc(mx,my,mr,0,7);x.fill();if(!day){x.fillStyle='rgba(150,140,110,.28)';for(const[a,b,c]of[[-.3,-.2,.22],[.3,.25,.16],[.1,-.45,.12]]){x.beginPath();x.arc(mx+a*mr,my+b*mr,c*mr,0,7);x.fill();}}}}
function cloud(cx,cy,s,a){x.globalAlpha=a;x.fillStyle=day?'#fff':'#6f86ab';x.beginPath();for(const[u,v,r]of[[-1.1,.1,.42],[-.5,-.2,.6],[.2,-.32,.7],[.85,-.02,.52],[1.35,.16,.34]]){x.moveTo(cx+u*s+r*s,cy+v*s);x.arc(cx+u*s,cy+v*s,r*s,0,7);}x.rect(cx-1.1*s,cy+.02*s,2.45*s,.48*s);x.fill();x.globalAlpha=1;}
function clouds(front){for(let k=0;k<26;k++){if((k%5===0)!==front)continue;const par=front?1:.55,wy=-k*GAP()*.62*par-GAP()*.8,y=wy-cam*par+H*.5;if(y<-120||y>H+120)continue;const s=(front?60:34)+noise(k+9)*30,dir=noise(k+3)<.5?-1:1,off=W*(front?.44:.18+noise(k+5)*.28)*dir,drift=calm?0:Math.sin(now*.12+k)*14;cloud(W/2+off+drift,y,s,(day?.92:.4)*(front?1:.8));}
}
// the cloud floor she breaks through at times 12
function floor(){const y=rowY(TOP)-cam+H*.62+GAP()*.42;if(y>-140&&y<H+140)for(let i=-1;i<=Math.ceil(W/110);i++)cloud(i*110+30*Math.sin(i),y+18*noise(i+70),62,day?.95:.5);}
function ground(){const y=H*.62-cam+GAP()*.36;if(y>H+40)return;x.fillStyle=day?'#8cc068':'#2c4a34';x.beginPath();x.moveTo(0,H+2);x.lineTo(0,y+26);x.quadraticCurveTo(W*.25,y-14,W*.5,y+2);x.quadraticCurveTo(W*.78,y+18,W,y-8);x.lineTo(W,H+2);x.fill();x.fillStyle=day?'#74a955':'#233d2b';x.beginPath();x.moveTo(0,H+2);x.lineTo(0,y+64);x.quadraticCurveTo(W*.4,y+36,W,y+74);x.lineTo(W,H+2);x.fill();}
const sway=y=>calm?0:Math.sin(now*.9+y*.004)*3;
/* two stems twisted round each other */
function stalk(){const w=clamp(W*.028,15,25),amp=w*.62,T=H*.36,yTop=-20,yBot=Math.min(H+20,H*.62-cam+GAP()*.5),c=day?[['#4f8a3c','#6cab4e'],['#3f7433','#5b9843']]:[['#3f7a45','#5a9d58'],['#2f6139','#477f49']];
  const path=(ph,y)=>W/2+Math.sin((y+cam)/T*6.283+ph)*amp+sway(y+cam),depth=(ph,y)=>Math.cos((y+cam)/T*6.283+ph);
  const strand=(ph,k,front)=>{const step=8;for(let y=yTop;y<yBot;y+=step){if((depth(ph,y+4)>=0)!==front)continue;for(const[col,lw,dx]of[[c[k][0],w,0],[c[k][1],w*.34,-w*.2]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(path(ph,y-1)+dx,y-1);x.lineTo(path(ph,y+step+1)+dx,y+step+1);x.stroke();}}};
  x.lineCap='butt';strand(0,0,false);strand(Math.PI,1,false);strand(0,0,true);strand(Math.PI,1,true);
  for(let k=0;k<40;k++){const wy=-k*GAP()*.5-GAP()*.24,y=wy-cam+H*.62;if(y<-60||y>yBot)continue;const s=k%2?1:-1,b=W/2+sway(wy)+s*w*.8;x.strokeStyle=c[0][1];x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(b,y);if(k%3===0){x.bezierCurveTo(b+s*26,y-4,b+s*34,y-30,b+s*18,y-28);x.bezierCurveTo(b+s*8,y-26,b+s*14,y-14,b+s*22,y-19);x.stroke();}else{x.quadraticCurveTo(b+s*8,y-8,b+s*13,y-11);x.stroke();x.fillStyle=c[1][1];x.beginPath();x.ellipse(b+s*20,y-15,11,5.500,-s*.6,0,7);x.fill();}}}
function leaf(wx,wy,s,label,o={}){const L=LEAF()*(o.scale==null?1:o.scale),y=wy-cam+H*.62+(o.dip||0),cx=W/2+wx+sway(wy);if(y<-140||y>H+160||L<2)return;
  x.save();x.globalAlpha=o.a==null?1:o.a;const b=W/2+sway(wy)+s*8;x.strokeStyle=day?'#4f8a3c':'#4a8a4c';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(b,y+30);x.quadraticCurveTo(mix(b,cx,.45),y+34,cx-s*L*.72,y+8);x.stroke();
  x.translate(cx,y);x.rotate((o.tilt||0)*s+s*-.05);x.scale(s,1);
  const g=x.createLinearGradient(0,-L*.35,0,L*.5);const pal=o.gold?['#f7d774','#d99f2e']:day?['#8fd063','#4f9a41']:['#86c766','#3f8347'];g.addColorStop(0,o.dry?'#c9b06a':pal[0]);g.addColorStop(1,o.dry?'#8d7440':pal[1]);
  x.fillStyle='rgba(0,0,0,.16)';x.beginPath();x.ellipse(0,L*.40,L*.8,L*.1,0,0,7);x.fill();
  x.fillStyle=g;x.beginPath();x.moveTo(-L*.98,L*.02);x.bezierCurveTo(-L*.7,-L*.42,L*.35,-L*.5,L*1.12,-L*.1);x.bezierCurveTo(L*.7,L*.46,-L*.5,L*.56,-L*.98,L*.02);x.fill();
  x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=2;x.beginPath();x.moveTo(-L*.9,L*.02);x.quadraticCurveTo(0,-L*.12,L*1.02,-L*.09);x.stroke();
  if(label!=null){x.scale(s,1);const t=String(label),f=L*(t.length>5?.36:t.length>4?.41:t.length>3?.48:.58);x.font=`700 ${f}px Literata,Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=o.dry?'#5b4a24':o.gold?'#fff1c4':'#17381f';x.lineWidth=f*.17;const ty=o.under?L*.1:L*.03;if(!o.gold)x.strokeText(t,0,ty);x.fillStyle=o.gold?'#3b2a08':'#fff';x.fillText(t,0,ty);}
  if(o.tag){if(label==null)x.scale(s,1);x.fillStyle='#3b2a08';x.beginPath();x.arc(0,-L*.56,L*.23,0,7);x.fill();x.fillStyle='#f7d774';x.font=`700 ${L*.24}px Figtree,system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('×2',0,-L*.55);}
  x.restore();}
function squirrel(){const s=LEAF()/92,px=W/2+hero.x+sway(hero.y),py=hero.y-cam+H*.62-LEAF()*.16;x.save();x.translate(px,py);x.rotate(hero.rot);x.scale(hero.face*s*hero.sx,s*hero.sy);
  const br='#b4602a',lt='#d98a4a',cr='#f6dfba',dk='#33200f',air=hero.air,wag=calm?0:Math.sin(now*3)*.06;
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
  const oops=G&&(G.phase==='fall'||G.phase==='end'||G.phase==='eaten'||lag()<.8);x.fillStyle=dk;x.beginPath();x.ellipse(11,-61,oops?4.500:3.400,oops?5:4.400,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(12.200,-62.600,1.300,0,7);x.fill();
  x.fillStyle=dk;x.beginPath();x.ellipse(25,-55,3.200,2.500,0,0,7);x.fill();x.strokeStyle=dk;x.lineWidth=1.800;x.beginPath();if(oops)x.arc(20,-46,2.500,0,7);else{x.moveTo(24,-51);x.quadraticCurveTo(20,-45,15,-48);}x.stroke();x.restore();}
/* Shaggy, plum colored, all mouth. y 0 is the top of his head; the mouth sits at y 92. part 1: all but the lower jaw, part 2: the lower jaw in front of her. */
function monster(part=0){if(!G||G.m==null)return;const s=LEAF()/92,near=clamp(1.4-lag(),0,1),fed=G.phase==='eaten'||(G.phase==='over'&&G.caught),e=fed?clamp(G.eat/.26,0,1):0,shut=fed?clamp((G.eat-.26)/.1,0,1):0;
  const climb=G.m*7.5,bob=calm?0:Math.sin(climb)*5,hx0=hero.x*mix(.1,.5,near),px=W/2+sway(rowY(G.m))+mix(hx0,hero.x,e),py=mix(rowY(G.m)-cam+H*.62+bob,hero.y-cam+H*.62-LEAF()*.16-128*s,e*(2-e));if(py>H+70)return;
  const fur='#7b4a8c',dark='#5a3269',lite='#a06fb0',in_='#3a1230',gulp=shut&&!calm?Math.sin(clamp((G.eat-.36)*5,0,3.14))*.07:0;
  const open=shut?mix(1,.04,shut):Math.max(e,mix(.3,.85,near)+(calm?0:Math.sin(now*5)*.05)),my=92,mh=54*open,mw=58;
  x.save();x.translate(px,py);x.scale(s*(1+gulp),s*(1-gulp));x.lineCap='round';x.lineJoin='round';
  if(part!==2){
    // arms, hand over hand up the vine
    for(const d of[-1,1]){const up=e?-26:Math.sin(climb+(d<0?0:Math.PI))*24,hxx=mix(d*20,d*74,e),hy=-20+up;x.strokeStyle=dark;x.lineWidth=30;x.beginPath();x.moveTo(d*70,150);x.quadraticCurveTo(d*128,60,hxx,hy);x.stroke();x.strokeStyle=fur;x.lineWidth=20;x.stroke();
      x.fillStyle=fur;x.beginPath();x.arc(hxx,hy,17,0,7);x.fill();x.strokeStyle='#f1e2bd';x.lineWidth=5;for(const k of[-1,0,1]){x.beginPath();x.moveTo(hxx+k*9,hy-14);x.lineTo(hxx+k*10-d*2,hy-23);x.stroke();}}
    // horns
    x.fillStyle='#f1e2bd';for(const d of[-1,1]){x.beginPath();x.moveTo(d*30,16);x.quadraticCurveTo(d*40,-24,d*70,-26);x.quadraticCurveTo(d*66,6,d*56,30);x.fill();}
    // shaggy body: a dome, then long sides
    const pts=[];for(let a=0;a<=10;a++){const q=Math.PI*(1-a/10);pts.push([Math.cos(q)*82,72-Math.sin(q)*72]);}for(let k=1;k<=9;k++){pts.push([82+k*3,72+k*52]);pts.unshift([-82-k*3,72+k*52]);}
    x.fillStyle=fur;x.beginPath();x.moveTo(...pts[0]);for(let k=1;k<pts.length;k++){const[a,b]=pts[k-1],[c,d]=pts[k],ux=(a+c)/2,uy=(b+d)/2,out=uy<72?1.13:1.16;x.quadraticCurveTo(ux*out,uy<72?72-(72-uy)*out:uy+14,c,d);}x.closePath();x.fill();
    x.strokeStyle=dark;x.lineWidth=4;for(let k=0;k<9;k++){const ty=190+(k%3)*46+k*9,tx=-60+(k*37)%122;x.beginPath();x.moveTo(tx-8,ty);x.quadraticCurveTo(tx,ty+15,tx+8,ty);x.stroke();}
    x.strokeStyle=lite;x.lineWidth=5;x.beginPath();x.arc(0,72,62,3.7,4.25);x.stroke();
    // eyes on her
    const lx=clamp((hero.x-(px-W/2))/60,-1,1)*5;for(const d of[-1,1]){x.fillStyle='#fff6da';x.beginPath();x.ellipse(d*25,40,17,shut?5:18,0,0,7);x.fill();if(!shut){x.fillStyle='#241022';x.beginPath();x.arc(d*25+lx,33,7.5,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(d*25+lx+2.5,30,2.4,0,7);x.fill();}
      x.strokeStyle=dark;x.lineWidth=8;x.beginPath();x.moveTo(d*46,shut?27:14);x.lineTo(d*10,shut?25:23);x.stroke();}
    // the mouth, tongue and top teeth
    x.fillStyle=in_;x.beginPath();x.moveTo(-mw,my-14);x.quadraticCurveTo(0,my-22,mw,my-14);x.quadraticCurveTo(mw*.9,my+mh*1.25,0,my+mh*1.25);x.quadraticCurveTo(-mw*.9,my+mh*1.25,-mw,my-14);x.fill();
    if(open>.2){x.save();x.clip();x.fillStyle='#d9617a';x.beginPath();x.ellipse(0,my+mh*1.15,36,mh*.55,0,0,7);x.fill();x.restore();}
    x.fillStyle='#fff6da';for(const k of[-2,-1,0,1,2]){const a=k*21,b=my-18+Math.abs(k)*1.6;x.beginPath();x.moveTo(a-9,b);x.lineTo(a+9,b);x.lineTo(a,b+(k%2?17:11)*Math.max(.55,open));x.fill();}}
  if(part!==1){x.strokeStyle=fur;x.lineWidth=15;x.beginPath();x.moveTo(-mw+2,my+2);x.quadraticCurveTo(-mw*.8,my+mh*1.3+6,0,my+mh*1.3+6);x.quadraticCurveTo(mw*.8,my+mh*1.3+6,mw-2,my+2);x.stroke();
    if(open>.15){x.fillStyle='#fff6da';for(const k of[-1,1]){const b=my+mh*1.25;x.beginPath();x.moveTo(k*28-8,b);x.lineTo(k*28+8,b-3*k);x.lineTo(k*28,b-19*open);x.fill();}}}
  x.restore();}
function puff(px,py,n,col,big){if(calm)return;for(let i=0;i<n;i++)parts.push({x:px,y:py,vx:(Math.random()-.5)*(big?420:260),vy:-Math.random()*(big?380:200)-30,r:2+Math.random()*(big?5:4),c:col,t:0,d:.6+Math.random()*.6});}

function step(dt){now+=dt;
  hero.sx+=(1-hero.sx)*Math.min(1,dt*12);hero.sy+=(1-hero.sy)*Math.min(1,dt*12);
  parts=parts.filter(p=>(p.t+=dt)<p.d);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=620*dt;});
  if(G&&G.phase==='jump'){const h=G.hop;h.t+=dt;const t=Math.min(1,h.t/h.d);hero.x=mix(h.x0,h.x1,t);hero.y=mix(h.y0,h.y1,t)-Math.sin(t*Math.PI)*GAP()*.42;hero.air=Math.sin(t*Math.PI);hero.rot=(calm?0:.18)*h.s*Math.sin(t*Math.PI);if(t===1){hero.air=0;hero.rot=0;land();}}
  else if(G&&G.phase==='fall'){const f=G.fall;f.t+=dt;const t=Math.min(1,f.t/f.d),e=t*t;hero.x=mix(f.x0,f.x1,t);hero.y=mix(f.y0,f.y1,e);hero.rot=calm||f.d<.2?0:Math.sin(t*Math.PI)*-.5*hero.face;hero.air=1-t;if(f.m0!=null)G.m=mix(f.m0,f.m1,t);if(t===1)recover();}
  else if(G&&G.phase==='eaten'){G.eat+=dt;if(G.eat>.34)hero.gone=1;}
  if(G)chase(dt);
  const want=G?rowY(G.at)*1+(G.phase==='jump'&&G.hop.ok?-GAP()*Math.min(1,G.hop.t/G.hop.d):0):0;cam+=(want-cam)*(calm?1:Math.min(1,dt*7));}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);sky();clouds(false);clouds(true);stalk();ground();
  const base=G?G.phase==='fall'?G.fall.from:G.at:0;   // while she falls, the leaves above are still the ones she climbed
  if(G)for(let i=Math.min(base+2,G.rows.length-1);i>=Math.max(0,G.at-3);i--){if(G.m!=null&&i<G.m-.1&&i<G.at)continue;const r=row(i);if(!i){leaf(0,0,1,null,{scale:.9});continue;}const y=rowY(i),grown=calm?1:clamp((now-(r.grow||0))/.3,0,1),ahead=i>base;
    r.dip=(r.dip||0)*.9;const dip=Math.sin(clamp((now-r.t)*9,0,3.14))*(i===G.at?14:0)*(r.t?1:0);
    const look=ahead?(i===base+1?1:.0):1;   // the row after next stays blank until she gets there
    const num=v=>look?v:null,sc=(i===base+2?.72:1)*(r.grow?grown:1);
    leaf(leafX(r.s),y,r.s,num(ahead&&r.rl||r.right),{dip,scale:sc,a:ahead&&!look?.55:1,gold:i===TOP&&!ahead||r.x2&&ahead,tag:r.x2&&ahead,under:i===G.at});
    if(r.wrong!=null){const g=r.gone?clamp((now-r.gone)/.7,0,1):0;if(ahead)leaf(leafX(-r.s),y,-r.s,num(r.wl||r.wrong),{gold:r.x2&&!r.gone,tag:r.x2&&!r.gone,scale:sc,a:(look?1:.55)*(1-g),tilt:g*1.1,dip:g*GAP()*.7,dry:!!r.gone});}}
  else leaf(0,0,1,null,{scale:.9});
  if(hero.gone)monster();else if(G&&G.phase==='eaten'){monster(1);squirrel();monster(2);}else{monster();squirrel();}parts.forEach(p=>{x.globalAlpha=1-p.t/p.d;x.fillStyle=p.c;x.beginPath();x.ellipse(W/2+p.x,p.y-cam+H*.62,p.r*1.5,p.r,p.t*6,0,7);x.fill();});x.globalAlpha=1;floor();}
let last=0;function frame(t){const dt=Math.min(.04,(t-last)/1000||0);last=t;step(dt);draw();requestAnimationFrame(frame);}

/* ---------- controls ---------- */
for(const[id,s]of[['L',-1],['R',1]]){$(id).addEventListener('pointerdown',e=>{e.preventDefault();jump(s);});$(id).addEventListener('click',e=>{if(!e.detail)jump(s);});}   // click with no pointer: keyboard and VoiceOver
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowLeft')jump(-1);else if(e.key==='ArrowRight')jump(1);});
$('back').onclick=()=>{if(G&&G.phase!=='over'){save();record();menu();}else location.href='math.html?kid='+kid;};
addEventListener('pagehide',()=>{if(G&&G.phase!=='over'){save();record();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.at)save();});
window.STALK={decoy,speed,hide,state:()=>G&&{n:G.n,at:G.at,peak:G.peak,pts:G.pts,dbl:G.dbl,hero:{...hero},lag:lag(),speed:speed(G.at,G.n),here:row(G.at),spot:G.at?leafX(row(G.at).s):0,slips:G.slips,phase:G.phase,row:row(G.at+1)}};
size();menu();requestAnimationFrame(frame);
})();
