'use strict';
/* The daily arcade (Andres, Dec 27 2026: "Build all 4 but they need to alternate every day"). One classic a day, in turn, with the numbers as the moves:
   munch  Berry Patch  a grid; eat only what fits the rule, mind the sleepy hedgehog
   stars  Star Catch   sums fall over a pond; catch the one that makes the number
   stack  Stack Up     blocks drop; fill each post to exactly 10 (one whole for Cady)
   river  River Run    hop log to log on the right answers before the log sinks
   Three misses end a game. Reaching the goal on the first try of the day pays acorns. Soft on purpose: Ada is easily scared. */
(function(){
const K=KIT,{$,R,pick,clamp,mix,shuffle,kid,YOUNG,day,calm,tone,talk,x,V,lab,fit,noise,puff,spoken}=K;
const ORDER=OAK.ARCADE.map(a=>a[0]),n0=window.OAK?OAK.dayNum():0,q=new URLSearchParams(location.search).get('game');
const today=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&ORDER.includes(q)?q:ORDER[n0%4],soon=ORDER[(ORDER.indexOf(today)+1)%4];
const KEY='oakArcade:'+kid;{const s=K.rd(KEY,{});s.seen=s.seen||{};if(!s.seen[today]){s.seen[today]=1;K.wr(KEY,s);}}
const best=()=>(K.rd(KEY,{}).best||{})[today]||0;
const pace=(c,a,y)=>kid==='cady'?c:kid==='ada'?a:y;
let G=null;
const later=(ms,f)=>{const g=G;setTimeout(()=>{if(G===g&&g.phase!=='over')f();},ms);};
const top=()=>V.W<700?136:88,wide=()=>V.W>V.H*.95;

/* ---------- the shell ---------- */
let said='';
function rule(show,say){$('rule').hidden=!show;$('rule').innerHTML=show?K.html(show)+(YOUNG?K.EAR:''):'';said=say||'';if(YOUNG&&say)talk(say);}
function hud(){$('count').hidden=!G;K.tries(G?Math.max(0,3-G.slips):null);if(G)$('count').textContent=A.count(G.n);}
function start(){if(rests())return menu();G={pz:K.prize('arcade'),paid:0,n:0,slips:0,right:0,missed:[],phase:'play',t0:Date.now(),was:best()};K.uncard();K.untell();A.start();hud();}
const use=()=>K.used(G,'arcade');
function scored(){G.n++;hud();if(G.n===A.goal){G.crown=1;K.pay(G);keep();K.win();const t=G.paid?`You did it on your first try! You won ${G.paid} acorns.`:'You did it! Keep going for fun.';K.tell(t,3400);talk(t);}}
/* say why, let her read it, then go on */
function miss(text,note,go,ms=2300){use();G.slips++;if(note)G.missed.push(note);G.phase='read';K.oops();hud();K.tell(text,0);talk(spoken(text)+'.');later(ms,()=>{K.untell();if(G.slips>=3)return over();G.phase='play';if(go)go();});}
function keep(){const s=K.rd(KEY,{}),b=s.best=s.best||{};if(G.n>(b[today]||0)){b[today]=G.n;K.wr(KEY,s);}}
function record(){if(!G||G.logged||!(G.right||G.slips))return;G.logged=1;K.log({kind:'arcadeDone',game:today,n:G.n,goal:A.goal,right:G.right,slips:G.slips,acorns:G.paid,missed:G.missed,secs:Math.round((Date.now()-G.t0)/1000)});}
function over(){keep();record();G.phase='over';rule('');hud();K.untell();const m=[...new Set(G.missed)].slice(-4);
  K.card(`<h1>${G.crown?`You did it, ${K.NAMES[kid]}`:G.n&&G.n>G.was?'Your best yet':'Good try'}</h1><div class="fig">${G.n}</div><p>${A.unit(G.n)}${G.was>G.n?`. Your best is ${G.was}`:''}</p>${G.paid?`<p class="prize">You won ${G.paid} acorns</p>`:G.try?'<p>No acorns this time. A new game tomorrow.</p>':''}${m.length?`<ul class="miss" aria-label="To remember">${m.map(t=>`<li>${K.html(t)}</li>`).join('')}</ul>`:''}${window.OAK?OAK.restLine(kid,'arcade'):''}<button class="go wide" id="again">Done</button>`);$('again').onclick=leave;
  if(YOUNG)talk((G.paid?`Good job! You won ${G.paid} acorns.`:'Good try!')+` ${A.name} is resting now.`);}
/* the game in one picture, for the two who do not read yet */
const HAND='<svg class="hand" viewBox="0 0 40 48" aria-hidden="true"><path d="M13 24V8a4 4 0 0 1 8 0v12l10 2.500c3 .800 5 3 4.500 6.500l-1.500 9c-.700 4-3.500 7-8 7h-6c-3 0-5-1.200-7-3.500L4 32c-3-4 1.500-7.500 5-4.500z" fill="#fff6e6" stroke="#3b2a1c" stroke-width="2.500" stroke-linejoin="round"/></svg>';
function demo(){const ag=kid==='agatha',q=ag?':3':'5',a=ag?':3':'2 + 3',no=ag?':2':'4 + 2',tag=t=>`<span class="tag">${K.html(t)}</span>`,thing=(t,c,h='')=>`<span class="thing ${c}">${K.html(t)}${h}</span>`;
  if(today==='stack')return`<div class="demo" aria-hidden="true"><span class="post">${thing(ag?'2':'4','blk b2')}${thing(ag?'3':'6','blk b1')}</span><svg class="arr" viewBox="0 0 40 24"><path d="M3 12h30M24 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>${tag(ag?'5':'10')}</div>`;
  const c={munch:'bry',stars:'str',river:'log'}[today],asks=today==='river'?a:q,right=today==='river'?(ag?'3':'5'):a,wrong=today==='river'?(ag?'2':'6'):no;return`<div class="demo" aria-hidden="true">${tag(asks)}<svg class="arr" viewBox="0 0 40 24"><path d="M3 12h30M24 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>${thing(right,c,HAND)}${thing(wrong,c+' dim')}</div>`;}
const rests=()=>window.OAK?OAK.rest(kid,'arcade'):null,leave=()=>{location.href=K.menu;};let wake=0;
function menu(){G=null;rule('');hud();K.untell();A.idle&&A.idle();const pz=K.prize('arcade'),z=rests();clearTimeout(wake);
  if(z){K.card(`<h1>${A.name} is resting</h1><p>You can play it again ${z.at}.</p>${YOUNG?`<div class="acts"><button class="go ear" id="ear" aria-label="Hear it again">${K.EAR}</button><button class="go" id="again">Back</button></div>`:'<button class="go wide" id="again">Back</button>'}`,'low start');$('again').onclick=leave;wake=setTimeout(menu,z.t-Date.now()+500);if(YOUNG){const t=A.name+' is resting. Come back later.';talk(t);$('ear').onclick=()=>talk(t);}return;}
  K.card(`<p class="kick">Today’s game</p><h1>${A.name}</h1>${YOUNG?demo():`<p class="how">${A.how}</p>`}<p class="prize">${pz?`${A.win} on your first try and win ${pz} acorns`:'Today’s first try is done. Play for fun!'}</p>${K.goBtn('Play')}<p class="soon">Tomorrow: ${GAMES[soon].name}</p>`,'low start');$('again').onclick=start;if(YOUNG){const t=A.how+' Tap the green button to play.';talk(t);$('ear').onclick=()=>talk(t);}}
const FROM=pace(0,0,0);

/* ---------- shared art ---------- */
const grad=(a,b,y0=0,y1=V.H)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
function tuft(px,py,s,c){x.strokeStyle=c;x.lineWidth=2.5*s;x.lineCap='round';for(const a of[-.5,0,.5]){x.beginPath();x.moveTo(px+a*6*s,py);x.quadraticCurveTo(px+a*8*s,py-7*s,px+a*20*s,py-(13-Math.abs(a)*6)*s);x.stroke();}}

/* ================= Berry Patch ================= */
const munch={name:'Berry Patch',how:YOUNG?'Tap the berries that match. Stay away from the hedgehog.':'Tap the berries that fit the rule. Leave the rest, and keep away from the sleepy hedgehog.',win:'Clear 3 patches',goal:3,count:n=>n<3?`Patch ${n+1} of 3`:`Patch ${n+1}`,unit:n=>n===1?'patch cleared':'patches cleared',
  rules(n){const of=(show,say,yes,no,bad)=>({show,say,yes,no,bad});
    if(kid==='agatha'){const v=[3,4,2,5][n%4];return of(`Eat the ${v}s`,`Eat the berries with ${v} dots.`,[':'+v],[1,2,3,4,5,6].filter(k=>k!==v).map(k=>':'+k),t=>`That is ${t.slice(1)}, not ${v}`);}
    if(kid==='soren'){const v=[5,10,8,7,9][n%5],mk=s=>{const o=[];for(let a=1;a<s;a++)o.push(`${a} + ${s-a}`);return o;};return of(`Eat what makes ${v}`,`Eat the berries that make ${v}.`,mk(v),[v-1,v+1,v-2,v+2].filter(s=>s>2&&s<12).flatMap(mk),t=>{const[a,b]=t.split(' + ');return`${t} is ${+a+ +b}, not ${v}`;});}
    const tbl=(t,m)=>of(`Eat the multiples of ${t}`,`Eat the multiples of ${t}.`,Array.from({length:m},(_,i)=>String(t*(i+1))),Array.from({length:t*m},(_,i)=>i+1).filter(v=>v%t&&v>2).map(String),v=>`${v} is not a multiple of ${t}. ${t*Math.floor(v/t)?t*Math.floor(v/t)+' and ':''}${t*Math.ceil(v/t)} ${v<t?'is':'are'}`);
    if(kid==='ada'){if(n%3===1){const v=pick([20,30,40]),mk=(s,o=[])=>{for(let a=5;a<s;a+=pick([3,5,2]))o.push(`${a} + ${s-a}`);return o;};return of(`Eat what makes ${v}`,'',mk(v),[v-1,v+1,v+10,v-10,v-2].flatMap(s=>mk(s)),t=>{const[a,b]=t.split(' + ');return`${t} is ${+a+ +b}, not ${v}`;});}return tbl(n%3?3:5,n%3?8:10);}
    if(n%2===0){const v=['1/2','1/3','3/4','1/4','2/3'][(n/2)%5];return of(`Eat what equals ${v}`,'',K.HALF[v].map(K.f2),K.NOT[v],t=>`${t} does not equal ${v}. ${K.f2(K.HALF[v][0])} does`);}
    return tbl(pick([6,7,8,9]),10);},
  start(){this.patch();},
  idle(){const l={c:4,r:3};this.C=null;},
  dims(){return wide()?(V.H<520?(YOUNG?[6,3]:[8,3]):YOUNG?[5,4]:[6,5]):(YOUNG?[4,5]:[5,6]);},
  box(){const[c,r]=this.C?[this.C.cols,this.C.rows]:this.dims(),s=Math.min((V.W-28)/c,(V.H-top()-22)/r,YOUNG?190:164);return{s,x0:V.W/2-s*c/2,y0:top()+(V.H-top()-16-s*r)/2};},
  patch(){const[cols,rows]=this.dims(),u=this.rules(G.n),N=cols*rows,good=YOUNG?6:9,cells=shuffle([...Array(good)].map((_,i)=>({t:u.yes.length>=good?shuffle(u.yes)[0]:pick(u.yes),ok:1})).concat([...Array(N-good)].map(()=>({t:pick(u.no)}))));
    // no two alike side by side where the table is big enough
    if(u.yes.length>=good){const y=shuffle(u.yes);let i=0;cells.forEach(c=>{if(c.ok)c.t=y[i++];});}
    cells.forEach((c,i)=>{c.grow=V.now+noise(i)*.35;});
    this.C={cols,rows,cells,u};this.h={c:0,r:rows-1,path:[],x:0,y:rows-1,air:0,face:1};{const i=(rows-1)*cols,c=cells[i];if(c.ok){const j=cells.findIndex(k=>!k.ok);cells[i]=cells[j];cells[j]=c;}cells[i].gone=-9;}   // she starts on a bare spot, so nothing hides behind her
    const hogs=YOUNG?(G.n>3?2:1):Math.min(3,1+Math.floor(G.n/2));this.hogs=[...Array(hogs)].map((_,i)=>({c:cols-1-i,r:0,x:cols-1-i,y:0,face:-1,wait:2.5+i,t:1}));this.safe=V.now+1;
    rule(u.show,u.say);},
  tap(px,py){const b=this.box(),c=Math.floor((px-b.x0)/b.s),r=Math.floor((py-b.y0)/b.s);if(c<0||r<0||c>=this.C.cols||r>=this.C.rows)return;this.go(c,r,1);},
  go(c,r,eat){const h=this.h,p=[];let a=h.to?h.to[0]:h.c,b=h.to?h.to[1]:h.r;while(a!==c){a+=Math.sign(c-a);p.push([a,b]);}while(b!==r){b+=Math.sign(r-b);p.push([a,b]);}h.path=p;h.eat=eat;if(eat&&!p.length&&!h.to)this.bite();},
  key(k){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k],h=this.h;if(d){const c=clamp(h.c+d[0],0,this.C.cols-1),r=clamp(h.r+d[1],0,this.C.rows-1);if(!h.to)this.go(c,r,0);}else if(k===' '||k==='Enter')this.bite();},
  at(c,r){return this.C.cells[r*this.C.cols+c];},
  bite(){const h=this.h,c=this.at(h.c,h.r),b=this.box();h.eat=0;if(!c||c.gone)return;use();c.gone=V.now;const px=b.x0+(h.c+.5)*b.s,py=b.y0+(h.r+.5)*b.s;
    if(c.ok){G.right++;h.sy=.8;K.good(G.right%10);puff(px,py,10,['#d6483f','#f08a7a','#86c766']);if(!this.C.cells.some(k=>k.ok&&!k.gone)){G.phase='clear';scored();later(G.n===3?3000:1100,()=>{K.untell();G.phase='play';this.patch();});}}
    else{puff(px,py,6,'#8fae5a');const t=this.C.u.bad(c.t);miss(t,t,()=>{this.safe=V.now+1.5;});}},
  step(dt){const h=this.h,C=this.C;if(!C||!G||G.phase!=='play')return;
    if(!h.to&&h.path.length){h.to=h.path.shift();h.k=0;h.from=[h.c,h.r];if(h.to[0]!==h.c)h.face=Math.sign(h.to[0]-h.c);}
    if(h.to){h.k=Math.min(1,h.k+dt/.15);h.x=mix(h.from[0],h.to[0],h.k);h.y=mix(h.from[1],h.to[1],h.k);h.air=Math.sin(h.k*Math.PI);if(h.k===1){[h.c,h.r]=h.to;h.to=null;h.air=0;tone(200,.05,260,.04);if(!h.path.length&&h.eat)this.bite();}}
    if(G.phase!=='play')return;const every=Math.max(.55,pace(1.2,1.6,2)-G.n*.1);
    for(const o of this.hogs){if(o.to){o.k=Math.min(1,o.k+dt/.5);o.x=mix(o.from[0],o.to[0],o.k);o.y=mix(o.from[1],o.to[1],o.k);if(o.k===1){[o.c,o.r]=o.to;o.to=null;o.wait=every;}}
      else if((o.wait-=dt)<=0){const dx=h.c-o.c,dy=h.r-o.r,chase=Math.random()<pace(.55,.45,.35);let d=chase&&(dx||dy)?(Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]):pick([[1,0],[-1,0],[0,1],[0,-1]]);const c=o.c+d[0],r=o.r+d[1];
        if(c<0||r<0||c>=C.cols||r>=C.rows||this.hogs.some(p=>p!==o&&(p.to?p.to[0]===c&&p.to[1]===r:p.c===c&&p.r===r)))o.wait=.15;else{o.from=[o.c,o.r];o.to=[c,r];o.k=0;if(d[0])o.face=d[0];}}
      if(V.now>this.safe&&Math.hypot(o.x-h.x,o.y-h.y)<.55){h.to=null;h.path=[];const far=[[0,0],[C.cols-1,0],[0,C.rows-1],[C.cols-1,C.rows-1]].sort((a,b)=>Math.min(...this.hogs.map(g=>Math.abs(g.c-b[0])+Math.abs(g.r-b[1])))-Math.min(...this.hogs.map(g=>Math.abs(g.c-a[0])+Math.abs(g.r-a[1]))))[0];
        /* only wrong math costs an acorn: a bump makes her drop a berry, and it grows back */const e=C.cells.filter((k,i)=>k.ok&&k.gone&&i!==far[1]*C.cols+far[0]),t=e.length?'Bump! You dropped a berry':'Bump! Watch out for the hedgehog';if(e.length){const k=pick(e);k.gone=0;k.grow=V.now;}G.phase='read';K.oops();K.tell(t,0);talk(t+'.');later(1400,()=>{K.untell();G.phase='play';h.c=h.x=far[0];h.r=h.y=far[1];h.air=0;this.safe=V.now+2;});return;}}},
  draw(){const c=day?['#a9d47e','#7db35c']:['#25422f','#1a3024'];x.fillStyle=grad(c[0],c[1]);x.fillRect(0,0,V.W,V.H);for(let i=0;i<70;i++)tuft(noise(i)*V.W,noise(i+99)*V.H,.7+noise(i+7)*.5,day?'#8cc068':'#2f5439');
    const C=this.C||this.demo(),b=this.box(),s=b.s,pad=s*.16;this.jars(b,s,C);
    x.fillStyle=day?'#8a5f3c':'#3a2a20';rr(b.x0-pad,b.y0-pad,s*C.cols+2*pad,s*C.rows+2*pad,s*.3);x.fill();
    for(let r=0;r<C.rows;r++){x.fillStyle=day?'#9b6d46':'#453327';rr(b.x0-pad*.3,b.y0+s*(r+.08),s*C.cols+pad*.6,s*.84,s*.24);x.fill();}
    C.cells.forEach((k,i)=>{const cx=b.x0+(i%C.cols+.5)*s,cy=b.y0+(Math.floor(i/C.cols)+.5)*s,g=k.gone?1-clamp((V.now-k.gone)/.18,0,1):calm?1:clamp((V.now-(k.grow||0))/.25,0,1);if(g>0)this.berry(cx,cy,s*g,k.t,i);});
    if(this.C&&G){const h=this.h;h.sy=mix(h.sy||1,1,.15);for(const o of this.hogs)this.hog(b.x0+(o.x+.99)*s,b.y0+(o.y+1.04)*s,s/176,o);C.cells.forEach((k,i)=>{const c=i%C.cols,r=Math.floor(i/C.cols);if(!k.gone&&this.hogs.some(o=>Math.abs(o.x-c)<.95&&Math.abs(o.y-r)<.95))this.tag(b.x0+(c+.5)*s,b.y0+(r+.5)*s,s,k.t);});const inv=V.now<this.safe&&G.phase==='play'&&!calm;x.globalAlpha=inv?.55+.4*Math.sin(V.now*16):1;K.squirrel(b.x0+(h.x+.32)*s,b.y0+(h.y+.9)*s-h.air*s*.28,s/128,{face:h.face,air:h.air*.6,sy:h.sy,oops:G.phase==='read'});x.globalAlpha=1;}},
  demo(){if(!this.D){const[cols,rows]=this.dims(),u=this.rules(0);this.D={cols,rows,u,cells:[...Array(cols*rows)].map((_,i)=>({t:i%3?u.no[i%u.no.length]:u.yes[i%u.yes.length]}))};}const[c,r]=this.dims();if(c!==this.D.cols){this.D=null;return this.demo();}return this.D;},
  /* three jam jars beside the patch: each one fills as she eats the right berries */
  jars(b,s,C){const side=b.x0-s*.16,w=Math.min(104,side*.52);if(side<92||V.H<560)return;const h=w*1.12,gap=h*1.5,cx=side/2,y1=b.y0+s*C.rows/2+gap+h*.5,ok=C.cells.filter(k=>k.ok),now=G&&G.phase!=='clear'&&ok.length?ok.filter(k=>k.gone).length/ok.length:0;
    for(let i=0;i<3;i++){const base=y1-i*gap,l=cx-w/2,t=base-h,want=!G?0:i<G.n?1:i===G.n?now:0;this.lv=this.lv||[0,0,0];this.lv[i]=calm?want:mix(this.lv[i],want,.08);
      x.fillStyle=day?'#8a6240':'#5b4230';rr(cx-w*.82,base+2,w*1.64,12,5);x.fill();x.fillStyle=day?'rgba(255,255,255,.5)':'rgba(255,255,255,.13)';rr(l,t,w,h,w*.2);x.fill();
      x.save();rr(l+5,t+5,w-10,h-10,w*.15);x.clip();const top0=base-5-(h*.84)*this.lv[i];x.fillStyle='#b52f3a';x.fillRect(l,top0,w,h);x.fillStyle='#d6525a';if(this.lv[i]>.02)x.fillRect(l,top0,w,5);x.restore();
      x.fillStyle='rgba(255,255,255,.35)';rr(l+w*.13,t+h*.2,w*.08,h*.55,4);x.fill();x.fillStyle=i<(G?G.n:0)?'#f2c14e':day?'#c9a57c':'#8d7358';rr(l+w*.06,t-w*.12,w*.88,w*.2,5);x.fill();}},
  berry(cx,cy,s,t,i){const r=s*.41;x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.ellipse(cx,cy+r*.98,r*.8,r*.15,0,0,7);x.fill();
    const g=x.createLinearGradient(0,cy-r,0,cy+r);g.addColorStop(0,'#d9473e');g.addColorStop(1,'#a92c30');x.fillStyle=g;x.beginPath();x.moveTo(cx,cy+r);x.bezierCurveTo(cx-r*.75,cy+r*.86,cx-r*1.22,cy-r*.05,cx-r*.92,cy-r*.55);x.bezierCurveTo(cx-r*.6,cy-r*.95,cx+r*.6,cy-r*.95,cx+r*.92,cy-r*.55);x.bezierCurveTo(cx+r*1.22,cy-r*.05,cx+r*.75,cy+r*.86,cx,cy+r);x.fill();
    x.fillStyle='rgba(255,214,150,.5)';for(const[a,b]of[[-.72,-.2],[.74,-.16],[-.5,.42],[.5,.44],[0,.8]]){x.beginPath();x.ellipse(cx+a*r,cy+b*r,r*.045,r*.075,0,0,7);x.fill();}
    x.fillStyle='#5a9d58';x.beginPath();for(let k=-2;k<=2;k++){const a=k*.52-1.57;x.moveTo(cx,cy-r*.66);x.quadraticCurveTo(cx+Math.cos(a-.35)*r*.42,cy-r*.66+Math.sin(a-.35)*r*.34,cx+Math.cos(a)*r*.62,cy-r*.62+Math.sin(a)*r*.3+Math.abs(k)*r*.1);x.quadraticCurveTo(cx+Math.cos(a+.35)*r*.42,cy-r*.6+Math.sin(a+.35)*r*.2,cx,cy-r*.66);}x.fill();
    this.tag(cx,cy,s,t);},
  tag(cx,cy,s,t){const r=s*.41;lab(t,cx,cy+r*.1,fit(t,r*1.6,t.includes('/')?r*.92:r*.95),'#fff','#7d1c23');},
  hog(px,py,s,o){x.save();x.translate(px,py);x.scale(o.face*s,s);const w=calm||!o.to?0:Math.sin(V.now*14)*3;
    x.fillStyle='#5b4334';x.beginPath();for(let i=0;i<=11;i++){const a=Math.PI*(1.02+i/11*.98),n=a+Math.PI/22;x.lineTo(-4+Math.cos(a)*30,-9+Math.sin(a)*31);x.lineTo(-4+Math.cos(n)*37,-9+Math.sin(n)*39);}x.lineTo(28,-6);x.lineTo(-34,-4);x.fill();
    x.fillStyle='#e8c9a0';x.beginPath();x.moveTo(6,-34);x.quadraticCurveTo(30,-32,40,-13);x.quadraticCurveTo(38,-4,22,-3);x.lineTo(-22,-3);x.quadraticCurveTo(2,-12,6,-34);x.fill();
    x.fillStyle='#c79a6c';for(const f of[-16+w,14-w]){x.beginPath();x.ellipse(f,-1,8,4,0,0,7);x.fill();}
    x.fillStyle='#33200f';x.beginPath();x.arc(40,-14,3.6,0,7);x.fill();x.strokeStyle='#33200f';x.lineWidth=2;x.lineCap='round';x.beginPath();x.arc(24,-21,4,.2,2.9);x.stroke();x.beginPath();x.arc(31,-9,4,.3,1.8);x.stroke();
    x.fillStyle='rgba(224,122,95,.45)';x.beginPath();x.arc(20,-12,4,0,7);x.fill();x.restore();}};

/* ================= Star Catch ================= */
const ACORN=[[.08,-1.12],[-.94,-.28],[-.8,-.66],[-.42,-.88],[0,-.94],[.42,-.88],[.8,-.66],[.94,-.28],[.68,-.2],[.62,.3],[.36,.72],[0,1.02],[-.36,.72],[-.62,.3],[-.68,-.2]],LINKS=[[0,4],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,1],[8,14]];
const stars={name:'Star Catch',how:YOUNG?'Look at the number. Tap the star that matches before it falls in the pond.':'Tap the star that makes the number before it falls in the pond.',win:'Catch 15 stars',goal:15,count:n=>n<15?`${n} of 15`:`${n} stars`,unit:n=>n===1?'star caught':'stars caught',
  start(){this.S=[];this.beam=null;this.wait=0;this.aim=null;for(let i=0;i<3;i++)this.add(-.05-.2*i+.42);this.next();},
  idle(){this.S=null;},rad(){return clamp(Math.min(V.W,V.H)*.085,44,66);},
  lanes(){return Math.max(3,Math.min(6,Math.floor(V.W/(this.rad()*2.5))));},
  add(y=-.08){const n=this.lanes(),up=this.S.filter(s=>!s.gone),room=this.rad()*3/(V.H*.8-top()-this.rad()*1.5),all=[...Array(n).keys()];let free=all.filter(l=>!up.some(s=>s.lane===l));if(!free.length)free=all.filter(l=>!up.some(s=>s.lane===l&&Math.abs(s.y-y)<room));if(!free.length)return;const lv=Math.floor(G.n/5),live=this.S.filter(s=>!s.gone),taken=f=>live.some(s=>s.f.v===f.v),like=this.aim||live[live.length-1];let f;for(let t=0;t<60;t++){f=K.fact(lv);if(!taken(f))break;}
    // most stars land close to the one she needs, so she has to work it out and cannot spot it by size
    if(like&&!YOUNG&&Math.random()<.75){let bd=1e9;for(let t=0;t<90;t++){const g=K.fact(Math.max(1,lv));if(taken(g)||!g.frac!==!like.f.frac)continue;const d=g.frac?0:Math.abs(g.v-like.f.v);if(d<bd){bd=d;f=g;}if(!bd||bd<=2)break;}}
    if(taken(f))return;
    const lane=pick(free);this.S.push({f,lane,y,p:Math.random()*6,born:V.now,sp:Math.min(.88+Math.random()*.24,...up.filter(s=>s.lane===lane).map(s=>s.sp))});},
  next(){const up=this.S.filter(s=>!s.gone&&s.y<.5);let s=pick(up.length?up:this.S.filter(s=>!s.gone&&s.y<.7));if(!s){this.add();s=this.S.filter(k=>!k.gone).sort((a,b)=>a.y-b.y)[0];}if(!s)return;this.aim=s;rule(`Catch ${s.f.v}`,`Catch ${s.f.v}.`);},
  pos(s){const n=this.lanes(),w=V.W/n;return[(s.lane+.5)*w+(calm?0:Math.sin(V.now*.8+s.p)*w*.06),mix(top()+this.rad()*1.5,V.H*.8,s.y)];},
  tap(px,py){let b=null,bd=this.rad()*1.35;for(const s of this.S)if(!s.gone){const[a,c]=this.pos(s),d=Math.hypot(a-px,c-py);if(d<bd){bd=d;b=s;}}if(b)this.take(b);},
  key(k){const i=+k-1,a=this.S.filter(s=>!s.gone).sort((p,q)=>this.pos(p)[0]-this.pos(q)[0]);if(a[i])this.take(a[i]);},
  take(s){if(!this.aim)return;use();const[a,b]=this.pos(s);s.gone=V.now;this.beam={x:a,y:b,t:V.now,ok:s===this.aim};
    if(s===this.aim){G.right++;K.good(G.right%10);puff(a,b,14,['#ffe08a','#f2c14e','#fff6da'],1);this.aim=null;scored();if(G.n===15){G.phase='clear';later(3000,()=>{K.untell();G.phase='play';this.next();});}else later(140,()=>this.next());}
    else{const t=`${K.why(s.f)}, not ${this.aim.f.v}`;miss(t,K.why(s.f));}},
  step(dt){if(!this.S||!G||G.phase!=='play')return;const secs=Math.max(pace(6.5,10,14),pace(13,18,22)-G.n*pace(.3,.32,.3));for(const s of this.S)if(!s.gone){s.y+=dt/secs*s.sp;
      if(s.y>=1){s.gone=V.now;s.wet=1;const[a,b]=this.pos(s);puff(a,b+20,8,'#cfe3ea');if(s===this.aim){this.aim=null;return miss(`Splash! ${K.why(s.f)}`,K.why(s.f),()=>this.next());}}}
    this.S=this.S.filter(s=>!s.gone||V.now-s.gone<.5);this.wait-=dt;const live=this.S.filter(s=>!s.gone).length;if(this.wait<=0&&live<Math.min(this.lanes(),YOUNG?3:4+(G.n>8?1:0))){this.add();this.wait=secs/6;}if(!this.aim&&G.phase==='play'&&!this.S.some(s=>s.gone))this.next();},
  star(a,b,r,rot,al=1){x.save();x.translate(a,b);x.rotate(rot);x.globalAlpha=al;const p=()=>{x.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,k=i%2?r*.74:r*1.22;x.lineTo(Math.cos(q)*k,Math.sin(q)*k);}x.closePath();};x.lineJoin='round';p();x.strokeStyle='#d99f2e';x.lineWidth=r*.3;x.stroke();const g=x.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#f2c14e');x.fillStyle=g;x.strokeStyle=g;x.lineWidth=r*.18;x.fill();x.stroke();x.restore();},
  draw(){const s=day?['#6a7fc0','#f0b9a0']:['#0d1433','#34406f'];x.fillStyle=grad(s[0],s[1],0,V.H*.8);x.fillRect(0,0,V.W,V.H);
    for(let i=0;i<80;i++){x.globalAlpha=(day?.45:.75)*(calm?.7:.5+.5*Math.sin(V.now*1.2+i*2));x.fillStyle='#fff6da';x.beginPath();x.arc(noise(i)*V.W,noise(i+200)*V.H*.6,.7+noise(i+400)*1.3,0,7);x.fill();}x.globalAlpha=1;
    // every star she catches takes its place in the sky; fifteen of them draw an acorn
    {const t0=top()+(V.H<520?6:V.W<700?72:44),cr=Math.min(V.W*.34,(V.H*.7-t0)*.44),cx=V.W/2,cy=t0+cr*1.14,P=i=>[cx+ACORN[i][0]*cr,cy+ACORN[i][1]*cr],n=G?Math.min(15,G.n):15,ink=day?'#fffaf0':'#ffe9a8',fly=this.beam&&this.beam.ok&&G&&G.n<=15?clamp((V.now-this.beam.t)/.7,0,1):1;if(n===15&&fly===1)for(const[c,q]of[['#e0a24a',[14,8,9,10,11,12,13]],['#a8693a',[1,2,3,4,5,6,7,8,14]]]){x.globalAlpha=.55;x.fillStyle=c;x.beginPath();for(const i of q)x.lineTo(...P(i));x.fill();}x.strokeStyle=ink;x.lineWidth=3;x.lineCap='round';x.globalAlpha=n===15?.85:.4;x.beginPath();for(const[a,b]of LINKS)if(a<n&&b<n&&(fly===1||(a!==n-1&&b!==n-1))){x.moveTo(...P(a));x.lineTo(...P(b));}x.stroke();
      for(let i=0;i<15;i++){let[a,b]=P(i);const on=i<n;if(i===n-1&&fly<1){const e=fly*fly*(3-2*fly);a=mix(this.beam.x,a,e);b=mix(this.beam.y,b,e);}x.globalAlpha=on?.95:.3;x.fillStyle=ink;if(on)this.star(a,b,i===n-1&&fly<1?mix(16,7,fly):7,0,x.globalAlpha);else{x.beginPath();x.arc(a,b,3,0,7);x.fill();}}x.globalAlpha=1;}
    const w=V.H*.8;x.fillStyle=day?'#5d7a83':'#1c2a45';x.beginPath();x.moveTo(0,w);for(let i=0;i<=12;i++)x.quadraticCurveTo((i-.5)*V.W/12,w-V.H*(.1+noise(i+30)*.1),i*V.W/12,w-V.H*(.05+noise(i+50)*.05));x.lineTo(V.W,w);x.fill();
    x.fillStyle=grad(day?'#7ba9bd':'#27406a',day?'#3f7288':'#121f3d',w);x.fillRect(0,w,V.W,V.H-w);
    x.strokeStyle=day?'rgba(255,255,255,.35)':'rgba(190,210,255,.16)';x.lineWidth=2;x.lineCap='round';for(let i=0;i<26;i++){const px=noise(i+5)*V.W+(calm?0:Math.sin(V.now*.5+i)*12),py=w+8+noise(i+70)*(V.H-w-12),l=14+noise(i+9)*40;x.beginPath();x.moveTo(px-l/2,py);x.lineTo(px+l/2,py);x.stroke();}
    // the dock she stands on
    const dx=V.W/2,dy=V.H*.9;x.fillStyle='#4b3423';for(const k of[-70,64])x.fillRect(dx+k,dy,10,V.H);x.fillStyle='#8a6240';rr(dx-96,dy-4,192,16,5);x.fill();x.fillStyle='#a67a52';rr(dx-96,dy-4,192,7,4);x.fill();
    const r=this.rad();
    if(this.beam&&V.now-this.beam.t<.35){const b=this.beam,t=(V.now-b.t)/.35;x.globalAlpha=1-t;x.strokeStyle=b.ok?'#ffe9a8':'#c9b8b0';x.lineWidth=7*(1-t)+1;x.lineCap='round';x.beginPath();x.moveTo(dx+12,dy-66);x.quadraticCurveTo(mix(dx,b.x,.3),mix(dy,b.y,.8),b.x,b.y);x.stroke();x.globalAlpha=1;}
    K.squirrel(dx-4,dy-2,V.H<560?.62:1,{up:this.beam&&V.now-this.beam.t<.35?1:.15,oops:G&&G.phase==='read',face:this.beam&&this.beam.x<dx?-1:1});
    if(this.S)for(const s of this.S){const[a,b]=this.pos(s),k=s.gone?1-clamp((V.now-s.gone)/.3,0,1):calm?1:clamp((V.now-s.born)/.35,.01,1);if(k<=0)continue;if(!s.gone){const e=Math.max(top()-6,b-r*3.1),h0=b-r*.2;if(e<h0){const g=x.createLinearGradient(0,h0,0,e);g.addColorStop(0,'rgba(255,214,120,.5)');g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.beginPath();x.moveTo(a-r*.62,h0);x.quadraticCurveTo(a-r*.16,mix(h0,e,.55),a,e);x.quadraticCurveTo(a+r*.16,mix(h0,e,.55),a+r*.62,h0);x.fill();x.fillStyle='#ffe9a8';for(let i=0;i<3;i++){const t=calm?.3+i*.2:(V.now*.5+i/3+s.p)%1,py=mix(b-r*1.1,e,t);if(py<top())continue;x.globalAlpha=.8*(1-t);x.beginPath();x.arc(a+(i-1)*r*.26,py,2.6,0,7);x.fill();}x.globalAlpha=1;}}this.star(a,b,r*k,calm?0:Math.sin(V.now+s.p)*.07,s.wet?k*.6:1);if(!s.gone)lab(s.f.frac||s.f.q[0]===':'?s.f.q:s.f.q.replace(/ /g,''),a,b+r*.06,fit(s.f.q.replace(/ /g,''),r*1.55,r*(s.f.frac?.78:.74)),'#3b2a08');}
    else for(let i=0;i<4;i++)this.star(V.W*(.14+.24*i),V.H*(.2+.12*(i%2)),r*.8,.1*i-.15);}};

/* ================= Stack Up ================= */
const stack={name:'Stack Up',win:'Fill 8 posts',goal:8,count:n=>n<8?`${n} of 8`:`${n} posts`,unit:n=>n===1?'post filled':'posts filled',
  get how(){return kid==='cady'?'Tap a post to drop the block there. Fill each post to exactly 1 whole, never over.':`Tap a post to drop the block there. Fill each post to exactly ${this.cap||10}, never over.`;},
  kinds(){return kid==='cady'?pick([8,8,10]):kid==='ada'?pick([20,100]):kid==='soren'?10:5;},
  name1(v){if(kid!=='cady')return String(v);const o=[[v,this.cap]];for(let k=2;k<=v;k++)if(v%k===0&&this.cap%k===0)o.push([v/k,this.cap/k]);return K.f2(pick(o.length>1&&Math.random()<.65?o.slice(1):o));},
  idle(){this.cap=this.cap||this.kinds();this.P=null;},
  start(){this.cap=this.nextCap||this.cap||this.kinds();this.P=[[],[],[],[]];this.unit1=this.cap===100?5:1;this.nx=null;this.put=0;this.make();rule(kid==='cady'?'Make 1 whole':`Make ${this.cap}`,`Make ${this.cap}.`);},
  sum(c){return this.P[c].reduce((s,b)=>s+b.v,0);},
  gen(){const u=this.unit1,need=[0,1,2,3].map(c=>this.cap-this.sum(c)).filter(v=>v>0),max=Math.max(...need),open=need.filter(v=>v<this.cap);
    const lo=this.cap===20?2:this.cap===100?10:1;let v=open.length&&Math.random()<.5?pick(open):u*R(lo/u,Math.floor(this.cap*(YOUNG?.8:.7)/u));v=clamp(v,u,Math.min(max,this.cap-u));return{v,t:this.name1(v)};},
  make(){let b=this.nx||this.gen();const max=Math.max(...[0,1,2,3].map(c=>this.cap-this.sum(c)));if(b.v>max)b=this.gen();const room=[0,1,2,3].filter(c=>this.cap-this.sum(c)>=b.v);this.B={...b,c:pick(room),y:0,born:V.now};this.nx=null;this.nx=this.gen();},
  side(){return V.W>V.H||V.W>=880;},
  box(){const w=Math.min(150,(V.W-(this.side()?300:24))/4),base=V.H-(this.side()?(V.H<560?34:74):122),h=base-top()-(V.H<560?52:104);return{w,x0:V.W/2-w*2,base,h,u:h/this.cap};},
  tap(px){const b=this.box(),c=Math.floor((px-b.x0)/b.w);if(this.B&&!this.B.drop&&c>=0&&c<4){use();this.B.c=c;this.B.drop=1;tone(330,.08,250,.05);}},
  key(k){const B=this.B;if(!B||B.drop)return;if(/Arrow[LR]/.test(k)){use();B.hand=1;}if(k==='ArrowLeft')B.c=Math.max(0,B.c-1);else if(k==='ArrowRight')B.c=Math.min(3,B.c+1);else if(k==='ArrowDown'||k===' '||k==='Enter'){use();B.drop=1;}else if(+k>=1&&+k<=4){use();B.c=k-1;B.drop=1;}},
  say(c,b){const s=this.sum(c),tot=s+b.v;return kid==='cady'?`${s}/${this.cap} + ${b.t} is ${tot}/${this.cap}. That is over 1 whole`:`${s} + ${b.v} is ${tot}. That is over ${this.cap}`;},
  step(dt){const B=this.B;if(!this.P||!G||!B)return;if(B.spill){B.k+=dt;return;}if(G.phase!=='play')return;const b=this.box(),secs=Math.max(pace(4.5,8,11),pace(10,15,18)-G.n*.55),fly=b.base-b.h-top()+b.h;const wait=B.held=!B.drop&&(kid==='agatha'||!this.put),land=fly-Math.min(this.cap,this.sum(B.c)+B.v)*b.u;/* the first block waits for her, and Agatha's always do */B.y+=B.drop?dt*V.H*2.4:wait?0:dt*Math.max(land,fly*.3)/secs;B.sx=mix(B.sx==null?B.c:B.sx,B.c,Math.min(1,dt*24));
    const over=this.sum(B.c)+B.v>this.cap;let floor=fly-this.sum(B.c)*b.u-B.v*b.u;if(over&&!B.drop)floor=Math.max(floor,fly*.5);if(B.y>=floor){B.y=floor;use();
      if(!B.drop&&!B.hand){B.spill=1;B.k=0;miss('That one got away. Tap a post before it lands','',()=>this.make(),2200);return;}const c=B.c,s=this.sum(c)+B.v;
      if(s>this.cap){B.spill=1;B.k=0;miss(this.say(c,B),this.say(c,B),()=>this.make(),2900);}
      else{this.put++;this.P[c].push({v:B.v,t:B.t});puff(b.x0+(c+.5)*b.w,b.base-this.sum(c)*b.u+B.v*b.u,5,'#d9b98c');tone(150,.09,90,.09,'triangle');
        if(s===this.cap){G.right++;K.good(G.right%10);const col=this.P[c];this.P[c]=[];this.flash={c,col,t:V.now};for(let i=0;i<4;i++)puff(b.x0+(c+.5)*b.w,b.base-b.h*(i+.5)/4,7,['#f2c14e','#ffe9a8','#86c766'],1);scored();if(G.n===8){G.phase='clear';this.B=null;later(3000,()=>{K.untell();G.phase='play';this.make();});return;}}
        this.make();}}},
  COL:['#5b8fb0','#6aa37a','#d9a03c','#c8694f','#8d78b5','#4f9a9a','#b98352'],
  col(v){const k=this.cap===100?v/5-1:v-1;return this.COL[k%7];},
  block(px,y,w,h,b,al=1){x.globalAlpha=al;const c=this.col(b.v);x.fillStyle='rgba(0,0,0,.18)';rr(px+3,y+3,w,h-2,9);x.fill();x.fillStyle=c;rr(px,y+1,w,h-2,9);x.fill();x.fillStyle='rgba(255,255,255,.2)';rr(px+4,y+4,w-8,Math.min(7,h*.16),4);x.fill();const fr=b.t.includes('/'),low=fr&&h<44,t=low?b.t.replace('/','\u2044'):b.t,f=Math.min(low?h*.72:fr?h*.44:h*.74,w*.34);lab(t,px+w/2,y+h/2,Math.max(low?13:15,fit(t,w*.8,f)),'#fff','rgba(25,20,15,.62)');x.globalAlpha=1;},
  draw(){const s=day?['#f3c98b','#f7e2bf']:['#2a2140','#6a4552'];x.fillStyle=grad(s[0],s[1],0,V.H*.85);x.fillRect(0,0,V.W,V.H);
    x.fillStyle=day?'#fff1cf':'#e8a56b';x.beginPath();x.arc(V.W*.8,V.H*.52,V.H*.1,0,7);x.fill();
    const hill=(y,a,c,k)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,V.H);for(let i=0;i<=40;i++)x.lineTo(i*V.W/40,y+Math.sin(i*.28+k)*a+Math.sin(i*.11+k*2)*a);x.lineTo(V.W,V.H);x.fill();};hill(V.H*.6,V.H*.035,day?'#e0a868':'#4a3350',1);
    for(let i=0;i<14;i++){const px=(i+.2+noise(i+3)*.6)/14*V.W,py=V.H*(.635+noise(i+8)*.03),t=16+noise(i)*16;if(Math.abs(px-V.W*.8)<V.H*.1+t*1.2)continue;x.fillStyle=day?'#8a5f3c':'#38243a';x.fillRect(px-t*.1,py-t*.9,t*.2,t*1.5);x.fillStyle=day?['#d0793f','#c8944a','#b5603a'][i%3]:['#5f394b','#704149','#54405c'][i%3];x.beginPath();if(i%3===1){x.moveTo(px,py-t*2.9);x.quadraticCurveTo(px+t*.95,py-t*1.1,px+t*.7,py-t*.5);x.lineTo(px-t*.7,py-t*.5);x.quadraticCurveTo(px-t*.95,py-t*1.1,px,py-t*2.9);}else for(const[a,b,q]of[[-.45,-1.1,.62],[.48,-1.05,.6],[0,-1.65,.72]]){x.moveTo(px+(a+q)*t,py+b*t);x.arc(px+a*t,py+b*t,q*t,0,7);}x.fill();}hill(V.H*.68,V.H*.025,day?'#c98d4f':'#382841',3);hill(V.H*.86,V.H*.012,day?'#8f6a3c':'#241b2c',5);
    if(!this.cap)this.cap=this.kinds();const b=this.box(),P=this.P||[[],[],[],[]],goalY=b.base-b.h;
    // the bench and four posts
    for(let c=0;c<4;c++){const cx=b.x0+(c+.5)*b.w;x.fillStyle=day?'rgba(255,244,222,.72)':'rgba(44,32,58,.82)';rr(b.x0+c*b.w+5,goalY,b.w-10,b.h,10);x.fill();x.fillStyle=day?'#a9794c':'#a87d58';rr(cx-5,goalY-14,10,b.h+14,5);x.fill();}
    x.fillStyle='#6e4a2d';rr(b.x0-10,b.base,b.w*4+20,18,7);x.fill();x.fillStyle='#8f6440';rr(b.x0-10,b.base,b.w*4+20,8,6);x.fill();x.fillStyle='#5a3b24';for(const c of[.4,3.5])x.fillRect(b.x0+c*b.w,b.base+18,14,80);
    if(YOUNG||kid==='ada'){const n=this.cap===100?10:this.cap===20?4:this.cap;x.strokeStyle=day?'rgba(94,60,30,.6)':'rgba(255,240,220,.6)';x.lineWidth=2;for(let c=0;c<4;c++)for(let i=1;i<n;i++){const y=b.base-b.h*i/n,big=n<6||i===n/2||n===4;x.beginPath();x.moveTo(b.x0+c*b.w+8,y);x.lineTo(b.x0+c*b.w+(big?22:16),y);x.stroke();if(big)lab(String(this.cap*i/n),b.x0+c*b.w+(this.cap>9?35:32),y,16,day?'#6b431f':'#f6e6cf');}}
    x.strokeStyle=day?'#a34a2a':'#f2c14e';x.lineWidth=3;x.setLineDash([9,8]);x.beginPath();x.moveTo(b.x0-6,goalY);x.lineTo(b.x0+b.w*4+6,goalY);x.stroke();x.setLineDash([]);{const t=kid==='cady'?'1':String(this.cap),w=this.cap===100?50:40,off=b.x0>w+14,l=off?b.x0-w-8:b.x0+b.w*4-w;x.fillStyle=day?'#a34a2a':'#f2c14e';rr(l,goalY-(off?15:32),w,30,8);x.fill();lab(t,l+w/2,goalY-(off?0:17),20,day?'#fff':'#3b2a08');}
    P.forEach((col,c)=>{let y=b.base;for(const k of col){const h=k.v*b.u;y-=h;this.block(b.x0+c*b.w+7,y,b.w-14,h,k);}});
    if(this.flash&&V.now-this.flash.t<.5){const f=this.flash,a=1-(V.now-f.t)/.5;let y=b.base;for(const k of f.col){const h=k.v*b.u;y-=h;this.block(b.x0+f.c*b.w+7,y-(1-a)*30,b.w-14,h,k,a);}}
    if(this.P&&this.B&&G){const B=this.B,h=B.v*b.u,ww=b.w-14;let px=b.x0+(B.sx==null?B.c:B.sx)*b.w+7,y=top()+B.y;if(B.spill){x.save();const t=Math.min(B.k,.9);x.translate(px+ww/2+t*70,y+h/2-60*t+520*t*t);x.rotate(t*1.4);this.block(-ww/2,-h/2,ww,h,B,1-t/.9);x.restore();}
      else{x.fillStyle=day?'rgba(255,255,255,.28)':'rgba(255,255,255,.07)';rr(b.x0+B.c*b.w+5,goalY,b.w-10,b.h,10);x.fill();{const room=goalY-top()-(V.H<560?10:16);B.gh=B.held&&!B.drop?Math.min(h,room):mix(B.gh==null?h:B.gh,h,calm?1:.25);this.block(px,y,ww,B.gh,B);}}
      const nx=this.nx;if(nx&&!this.side()){x.fillStyle=day?'#fff1dc':'#d8cbe0';x.font='600 17px Figtree,system-ui,sans-serif';x.textAlign='right';x.textBaseline='middle';x.fillText('Next',V.W/2+50,b.base+58);this.block(V.W/2+62,b.base+34,92,48,nx);}else if(nx){x.fillStyle=day?'#5e3c1e':'#d8cbe0';x.font='600 17px Figtree,system-ui,sans-serif';x.textAlign='center';x.fillText('Next',b.x0+b.w*4+74,goalY+4);this.block(b.x0+b.w*4+24,goalY+18,100,58,nx);}}
    K.squirrel(this.side()?b.x0-70:V.W/2-62,this.side()?V.H*(V.H<560?.93:.875):b.base+96,this.side()&&V.H>=560?1.15:.82,{oops:G&&G.phase==='read',up:this.flash&&V.now-this.flash.t<.7?1:0});}};

/* ================= River Run ================= */
const river={name:'River Run',how:YOUNG?'Take the ducklings to their mother! Tap the log with the right answer, before your log sinks.':'Lead the ducklings to their mother. Every right answer brings one more. Don’t wait too long, your log is sinking!',win:'Cross 3 rivers',goal:3,count:n=>n<3?`River ${n+1} of 3`:`River ${n+1}`,unit:n=>n===1?'river crossed':'rivers crossed',
  gap(){return clamp((V.H-top())*.2,78,138);},bank:i=>i%5===0,
  start(){this.wet=0;this.on=null;this.rows=[];this.at=0;this.cam=0;this.h={x:0,air:0};this.hop=null;this.sink=0;this.ducks=[];for(let i=0;i<7;i++)this.row(i);this.ask();},
  idle(){this.rows=null;this.cam=0;},
  row(i){const o=this.rows[i];if(o)return o;const r={i,p:noise(i*7+3)*6,sp:.35+noise(i+2)*.3};if(!this.bank(i)){let f=K.fact(Math.floor(i/5));while(kid==='agatha'&&f.v==='0')f=K.fact(0);r.f=f;const a=f.frac?f.q:f.v,w=K.wrongs(f,2);r.show=f.frac?`${f.v} = ?`:f.q[0]===':'?f.q:`${f.q} = ?`;r.logs=shuffle([{t:a,ok:1},...w.map(t=>({t}))]);}return this.rows[i]=r;},
  redo(i){this.rows[i]=null;this.row(i);},
  geo(){const cw=Math.min(V.W,980),lw=Math.min(cw*.275,230);return{cw,lw,gap:cw*.02};},
  lx(r,k){const g=this.geo(),full=g.lw*3+g.gap*2,amp=(g.cw-full)/2-4;return V.W/2+(k-1)*(g.lw+g.gap)+(calm?0:Math.sin(V.now*r.sp+r.p)*amp);},
  y(i){return V.H*(V.H<560?.8:.8)-(i-this.cam)*this.gap();},
  ask(){const r=this.row(this.at+1);rule(r.show,r.f.frac?'':r.f.q[0]===':'?'How many dots?':`What is ${spoken(r.f.q)}?`);},
  tap(px,py){if(this.hop)return;const r=this.row(this.at+1),y=this.y(this.at+1);if(!r.logs||Math.abs(py-y)>this.gap()*.62)return;let b=0,bd=1e9;r.logs.forEach((l,k)=>{const d=Math.abs(this.lx(r,k)-px);if(d<bd){bd=d;b=k;}});if(bd<this.geo().lw*.62)this.jump(b);},
  key(k){if(this.hop)return;const n={ArrowLeft:0,ArrowUp:1,ArrowRight:2,1:0,2:1,3:2}[k];if(n!=null&&this.row(this.at+1).logs)this.jump(n);},
  hx(){if(this.on==null||this.bank(this.at))return this.h.bx||V.W/2;return this.lx(this.row(this.at),this.on);},
  jump(k){use();this.hop={k,t:0,x0:this.hx(),i:this.at+1};tone(250,.14,420,.06);},
  /* where duckling j belongs: behind her log in a line, or on the bank beside its mother */
  home(j){const s=Math.min(this.gap()*.4,(V.W/2-this.gap()*.8)/4.2);return V.W/2-this.gap()*.8-j*s;},
  flock(dt){const D=this.ducks,ash=this.bank(this.at),n=ash?(this.at?4:0):this.at%5,g=this.gap();if(n<D.length)D.length=0;while(D.length<n)D.push({x:this.hx()+(noise(D.length+this.at)-.5)*g*3,y:this.at-1.5});D.forEach((d,j)=>{const tx=ash?this.home(j):this.hx()+(j-(n-1)/2)*g*.46,ty=ash?this.at-.06:this.at-.66-(j%2)*.1,k=calm?1:Math.min(1,dt*(4.2-j*.5));d.f=tx>d.x+3?1:tx<d.x-3?-1:d.f||1;d.x=mix(d.x,tx,k);d.y=mix(d.y,ty,k);});},
  duck(a,b,s,f,big,wet,i){x.save();x.translate(a,b+(calm?0:Math.sin(V.now*3+i*1.7)*1.6));x.scale(s*f,s);if(wet){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(0,13,30,7,0,0,7);x.fill();}else{x.strokeStyle='#e08a3a';x.lineWidth=4;x.lineCap='round';for(const l of[-5,7]){x.beginPath();x.moveTo(l,10);x.lineTo(l,20);x.lineTo(l+6,20);x.stroke();}}
    x.fillStyle=big?'#fbf6ea':'#f6cf5a';x.beginPath();x.moveTo(-26,-8);x.quadraticCurveTo(-18,-2,-8,-6);x.quadraticCurveTo(6,-10,20,-4);x.quadraticCurveTo(24,14,0,15);x.quadraticCurveTo(-22,14,-26,-8);x.fill();x.beginPath();x.arc(14,-15,13,0,7);x.fill();x.fillStyle=big?'#e3dac6':'#e0b13c';x.beginPath();x.ellipse(-4,3,11,6,.15,0,7);x.fill();x.fillStyle='#e08a3a';x.beginPath();x.moveTo(25,-18);x.quadraticCurveTo(38,-14,25,-9);x.fill();x.fillStyle='#2b2019';x.beginPath();x.arc(18,-18,2.6,0,7);x.fill();x.restore();},
  step(dt){if(!this.rows||!G)return;this.flock(dt);const p=this.hop;
    if(p){p.t+=dt/.3;const t=Math.min(1,p.t);this.h.air=Math.sin(t*Math.PI);if(t===1){this.hop=null;this.h.air=0;this.land(p);}}
    else if(G.phase==='play'&&this.on!=null&&!this.bank(this.at)){this.sink+=dt/Math.max(pace(5,8,12),pace(9,14,18)-G.n*.9);if(this.sink>=1){const f=this.row(this.at+1).f;splash(this.hx(),this.y(this.at));this.wet=1;miss(f?`Too slow! ${K.why(f)}`:'Too slow!',f&&K.why(f),()=>{this.wet=0;this.sink=0;if(f){this.redo(this.at+1);this.ask();}});}}
    this.cam+=((this.at)-this.cam)*(calm?1:Math.min(1,dt*6));for(let i=0;i<this.at+7;i++)this.row(i);},
  land(p){if(p.bank){this.at=p.i;this.on=null;this.h.bx=V.W/2;scored();this.sink=0;if(G.n===3){G.phase='clear';later(3000,()=>{K.untell();G.phase='play';this.ask();});}else this.ask();return;}
    const r=this.row(p.i),l=r.logs[p.k];if(!l.ok){splash(this.lx(r,p.k),this.y(p.i));l.gone=1;this.wet=1;const w=r.f.frac?`${l.t} does not equal ${r.f.v}. ${r.f.q} does`:K.why(r.f)+(r.f.q[0]===':'?'':`, not ${l.t}`);miss(w,K.why(r.f),()=>{this.wet=0;this.sink=0;this.redo(p.i);this.ask();});return;}
    G.right++;K.good(G.right%10);this.at=p.i;this.on=p.k;this.sink=0;r.dip=V.now;
    if(this.bank(p.i+1)){G.phase='clear';rule('');later(260,()=>{G.phase='play';this.hop={bank:1,t:0,x0:this.hx(),i:p.i+1};});}else this.ask();},
  log(px,y,w,h,l,o){const s=o.sink||0,al=l.gone?0:1-Math.max(0,s-.55)*1.5;if(al<=0)return;x.globalAlpha=al;y+=s*h*.42;x.fillStyle=day?'rgba(20,60,80,.25)':'rgba(0,0,0,.28)';rr(px-w/2-3,y-h/2+7,w+6,h,h/2);x.fill();const g=x.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,'#a8754a');g.addColorStop(1,'#6f4527');x.fillStyle=g;rr(px-w/2,y-h/2,w,h,h/2);x.fill();
    x.strokeStyle='rgba(60,34,16,.45)';x.lineWidth=2;x.lineCap='round';for(const[a,b,c]of[[-.36,-.24,.3],[.05,-.3,.3],[-.1,.32,.34]]){x.beginPath();x.moveTo(px+a*w,y+b*h);x.lineTo(px+(a+c)*w,y+b*h);x.stroke();}
    x.fillStyle='#e3bd8b';x.beginPath();x.ellipse(px+w/2-h*.24,y,h*.2,h*.4,0,0,7);x.fill();x.strokeStyle='#b98352';x.lineWidth=2;x.beginPath();x.ellipse(px+w/2-h*.24,y,h*.11,h*.23,0,0,7);x.stroke();
    if(o.label)lab(l.t,px-h*.12,y,fit(l.t,w*.6,l.t.includes('/')?h*.62:h*.74),'#fff','#3a2212');x.globalAlpha=1;if(s>.25){x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2.5;const q=calm?0:Math.sin(V.now*5)*3;x.beginPath();x.ellipse(px,y+2,w*.54+q,h*.6+q*.4,0,0,7);x.stroke();}},
  shore(y,h){x.fillStyle=day?'#e2c78f':'#4c4433';x.beginPath();x.moveTo(0,y-h*.62);for(let i=0;i<=16;i++)x.lineTo(i*V.W/16,y-h*.56+Math.sin(i*1.3)*h*.05);x.lineTo(V.W,y+h*.6);for(let i=16;i>=0;i--)x.lineTo(i*V.W/16,y+h*.56+Math.sin(i*1.7)*h*.05);x.fill();x.fillStyle=day?'#8cc068':'#2f5a3c';x.beginPath();x.moveTo(0,y-h*.42);for(let i=0;i<=16;i++)x.lineTo(i*V.W/16,y-h*.42+Math.sin(i*1.1+1)*h*.05);for(let i=16;i>=0;i--)x.lineTo(i*V.W/16,y+h*.4+Math.sin(i*1.5)*h*.05);x.fill();
    const j=Math.round(y);for(let i=0;i<22;i++){const px=noise(i+31)*V.W,py=y+(noise(i+61)-.5)*h*.6;if(Math.abs(px-V.W/2)<h*1.35)continue;if(i%4){tuft(px,py,1,day?'#6aa84a':'#437a50');}else{x.fillStyle=['#f2c14e','#e6a4a0','#f5efe0'][i%3];for(let k=0;k<5;k++){x.beginPath();x.arc(px+Math.cos(k*1.257)*4.5,py+Math.sin(k*1.257)*4.5,3.4,0,7);x.fill();}x.fillStyle='#b97a2a';x.beginPath();x.arc(px,py,2.8,0,7);x.fill();}}},
  draw(){x.fillStyle=grad(day?'#5fb0cc':'#1c4a63',day?'#3f8fb3':'#143549');x.fillRect(0,0,V.W,V.H);const g=this.gap(),rows=this.rows||[...Array(6)].map((_,i)=>({i,p:i*2,sp:.4,logs:this.bank(i)?null:[{t:''},{t:''},{t:''}]})),off=this.cam*g;
    x.strokeStyle=day?'rgba(255,255,255,.32)':'rgba(170,215,230,.16)';x.lineWidth=2.5;x.lineCap='round';for(let i=0;i<46;i++){const px=((noise(i)*V.W+(calm?0:V.now*(14+noise(i+3)*16)))%(V.W+80))-40,py=(noise(i+40)*(V.H+60)+off)%(V.H+60)-30,l=16+noise(i+9)*26;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+l/2,py-5,px+l,py);x.stroke();}
    for(let i=0;i<rows.length;i++){if(this.bank(i)||i<this.cam-2)continue;const y=this.y(i)+g*.5,d=i%2?-1:1,px=V.W/2+d*(this.geo().cw*.36+noise(i+11)*V.W*.1),q=g*.15;if(y<-g||y>V.H+g||this.bank(i-1))continue;for(const[a,b,k]of[[0,0,1],[d*1.9,.35,.68]]){const cx=px+a*q,cy=y+b*q;x.fillStyle='rgba(10,40,55,.25)';x.beginPath();x.ellipse(cx,cy+4,q*1.25*k,q*.62*k,0,0,7);x.fill();x.fillStyle=day?'#6fae52':'#3f7d55';x.beginPath();x.moveTo(cx,cy);x.ellipse(cx,cy,q*1.25*k,q*.62*k,0,.35,5.95);x.fill();}if(i%3!==1){x.fillStyle='#f3c1c6';for(let k=0;k<5;k++){x.beginPath();x.ellipse(px+Math.cos(k*1.257-1.57)*q*.24,y-q*.15+Math.sin(k*1.257-1.57)*q*.2,q*.2,q*.16,0,0,7);x.fill();}x.fillStyle='#f2c14e';x.beginPath();x.arc(px,y-q*.13,q*.12,0,7);x.fill();}}
    for(let i=Math.max(0,Math.floor(this.cam)-1);i<rows.length;i++){const r=rows[i],y=this.y(i);if(y<-g||y>V.H+g)continue;if(this.bank(i)){this.shore(y,g*1.05);if(i){this.duck(V.W/2+Math.min(g*1.05,V.W*.3),y-g*.08,g/104,-1,1,0,i);if(i<this.at)for(let j=3;j>=0;j--)this.duck(this.home(j),y+g*.06,g/190,1,0,0,j);}continue;}
      const q=this.geo(),next=G&&i===this.at+1;r.logs.forEach((l,k)=>{const mine=G&&this.rows&&i===this.at&&k===this.on;if(G&&this.rows&&i<=this.at&&!mine)return;const d=mine?Math.sin(clamp((V.now-(r.dip||0))*9,0,3.14))*8:0;this.log(this.lx(r,k),y+d,q.lw,g*.62,l,{label:next&&this.rows,sink:mine?this.sink:0});});}
    if(this.rows&&this.ducks)for(let j=this.ducks.length-1;j>=0;j--){const d=this.ducks[j];this.duck(d.x,this.y(d.y),g/190,d.f||1,0,!this.bank(this.at)||Math.abs(d.y-this.at)>.3,j);}
    // far water fades out below the question, so nothing sits half under it
    {const t=top(),k=day?'95,176,204':'28,74,99',m=x.createLinearGradient(0,0,0,t+g*.45);m.addColorStop(0,`rgba(${k},1)`);m.addColorStop(clamp(t/(t+g*.45)-.05,0,1),`rgba(${k},.96)`);m.addColorStop(1,`rgba(${k},0)`);x.fillStyle=m;x.fillRect(0,0,V.W,t+g*.45);}
    const p=this.hop,s=g/128;let hx,hy;if(this.rows&&!this.wet){hx=this.hx();hy=this.y(this.at)+(this.bank(this.at)?0:this.sink*g*.2);if(p){const t=Math.min(1,p.t);hx=mix(p.x0,p.bank?V.W/2:this.lx(this.row(p.i),p.k),t);hy=mix(this.y(p.i-1),this.y(p.i),t)-Math.sin(t*Math.PI)*g*.45;}K.squirrel(hx-(this.bank(this.at)?0:this.geo().lw*.0),hy+g*.12,s,{air:this.h.air,oops:this.sink>.6});}
    else if(!this.rows)K.squirrel(V.W/2,this.y(0)+g*.12,s);else if(this.wet)K.squirrel(this.hx(),this.y(this.at)+g*.12,s,{oops:1,bare:1});}};
const splash=(a,b)=>{puff(a,b,22,['#cfe9f2','#ffffff','#8fd0e4'],1);tone(500,.25,160,.07,'triangle');};

const GAMES={munch,stars,stack,river},A=GAMES[today];
document.title=A.name+' · Math Quest';
K.cv.addEventListener('pointerdown',e=>{if(G&&G.phase==='play'){e.preventDefault();A.tap(e.clientX,e.clientY);}});
addEventListener('keydown',e=>{if(e.repeat||!G||G.phase!=='play'||e.target.closest('button'))return;if(/^(Arrow|[1-6 ]$|Enter)/.test(e.key)){e.preventDefault();A.key(e.key);}});
$('rule').onclick=()=>{if(YOUNG&&said)talk(said);};
$('back').onclick=()=>{if(G&&G.phase!=='over'){keep();record();menu();}else location.href=K.menu;};
addEventListener('pagehide',()=>{if(G&&G.phase!=='over'){keep();record();}});
window.ARCADE={game:today,A,GAMES,G:()=>G,over};
K.run(dt=>A.step(dt),()=>A.draw());menu();
})();
