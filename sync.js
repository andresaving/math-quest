/* OAK TREE progress sync: each child's progress lives in the family's private Google Sheet (progress-relay.gs), so any
   connected device picks up where she left off. Works offline: this device's copy is always complete, and saves go up later.
   Every page loads this file to send saves. Only the home screens take newer progress in, because lesson pages hold theirs in memory. */
(function(){
const URL_=window.OAK_SYNC_URL||'https://script.google.com/macros/s/AKfycbxxy8qx5vX4pCfbYnLOHEdZp1AvjvaHy9pIWyMdUFHjVzX8NAyfS_IUbKy4BKuDcL1NBA/exec';
const KIDS=['cady','ada','soren','agatha'],UNITS=[...KIDS,'family'],P='oakSync.';
const LS=window.localStorage,rawSet=Storage.prototype.setItem;
const rd=(k,d)=>{try{const v=JSON.parse(LS.getItem(k));return v==null?d:v;}catch(e){return d;}};
const wr=(k,v)=>rawSet.call(LS,k,JSON.stringify(v===undefined?null:v));
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),eq=(a,b)=>canon(a)===canon(b);
function canon(x){return x===undefined?'u':Array.isArray(x)?'['+x.map(canon).join()+']':obj(x)?'{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join()+'}':JSON.stringify(x);}
const isHome=()=>!!document.querySelector('script[src*="school.js"]');

/* ---------- this device's progress, one bundle per child ---------- */
const SOLO={train:k=>'trainCamp.v1.'+k,phonics:k=>'oakPhonics:'+k,sprout:k=>'oakSprout:'+k,diag:k=>'oakSciDiag:'+k,stalk:k=>'oakStalk:'+k,heist:k=>'oakHeist:'+k,arcade:k=>'oakArcade:'+k,newton:k=>'oakNewton:'+k,tiles:k=>'oakTiles:'+k,heroes:k=>'oakHeroes:'+k};
const MKID=['lessons','lpos','game'],MLOCAL=['kid','device','mute','tries',...MKID];
function pack(u){const oak=rd('oakSchool.v1',{}),cfg=rd('oakSchool.cfg',{}),m=rd('cadyMathMap.v1',null),o={};
  if(u==='family'){['verse','grove'].forEach(k=>{if(cfg[k])o[k]=cfg[k];});if(m){o.math={};Object.keys(m).forEach(k=>{if(!MLOCAL.includes(k))o.math[k]=m[k];});}return o;}
  const pp=rd('pp1',{}),put=(k,v)=>{if(v!=null)o[k]=v;};
  put('oak',(oak.kids||{})[u]);put('cfg',(cfg.kids||{})[u]);put('piano',(pp.kids||{})[u]);
  Object.entries(SOLO).forEach(([n,f])=>put(n,rd(f(u),null)));
  if(m){const x={cv:m.cv||1};MKID.forEach(k=>{if((m[k]||{})[u])x[k]=m[k][u];});const t={};Object.entries(m.tries||{}).forEach(([k,v])=>{if(k.startsWith(u+'|'))t[k.slice(u.length+1)]=v;});
    if(Object.keys(t).length)x.tries=t;if(Object.keys(x).length>1)o.math=x;}
  return o;}
function unpack(u,d){const cfg=rd('oakSchool.cfg',{}),m=rd('cadyMathMap.v1',{});
  if(u==='family'){['verse','grove'].forEach(k=>{if(d[k])cfg[k]=d[k];});wr('oakSchool.cfg',cfg);
    if(d.math){Object.keys(m).forEach(k=>{if(!MLOCAL.includes(k))delete m[k];});Object.assign(m,d.math);wr('cadyMathMap.v1',m);}return;}
  const oak=rd('oakSchool.v1',{kids:{}}),pp=rd('pp1',{});
  const into=(o,k,v)=>{o.kids=o.kids||{};if(v==null)delete o.kids[u];else o.kids[u]=v;wr(k,o);};
  into(oak,'oakSchool.v1',d.oak);into(cfg,'oakSchool.cfg',d.cfg);into(pp,'pp1',d.piano);
  Object.entries(SOLO).forEach(([n,f])=>{if(d[n]==null)LS.removeItem(f(u));else wr(f(u),d[n]);});
  const x=d.math||{};MKID.forEach(k=>{m[k]=m[k]||{};if(x[k])m[k][u]=x[k];else delete m[k][u];});
  m.tries=m.tries||{};Object.keys(m.tries).forEach(k=>{if(k.startsWith(u+'|'))delete m.tries[k];});Object.entries(x.tries||{}).forEach(([k,v])=>{m.tries[u+'|'+k]=v;});
  if(x.cv)m.cv=Math.max(m.cv||0,x.cv);   // without this, math.html would file her lessons away as an old edition
  wr('cadyMathMap.v1',m);}
const has=o=>o&&Object.keys(o).length>0;
/* real work, not the blanks a page writes just by opening */
function worked(d){const o=d.oak||{},m=d.math||{};return !!(o.acorns||has(o.days)||has(m.lessons)||has(m.lpos)||has((d.piano||{}).done)||has((d.train||{}).missions)||((d.phonics||{}).log||[]).length||((d.sprout||{}).log||[]).length||has((d.stalk||{}).best)||has((d.heist||{}).best)||(d.tiles||{}).best>0||has((d.heroes||{}).best)||d.diag);}
const real=(u,d)=>u==='family'?!!(d.math&&(has(d.math.results)||has(d.math.lessonsOld)))||!!d.grove:worked(d);

/* ---------- combining two devices' work (base = what both started from) ---------- */
const SUM=['acorns','spent','got','stars'],WHOLE=['lpos'];
const list=a=>Array.isArray(a)?a:[],paidFor=a=>a&&a.why+'|'+a.day;
/* One device has moved on to her next school day of the date and the other has not: the earlier one is filed as '~1', '~2' or '~3',
   the way the first device filed it, so two different school days are never mixed together. */
function sameDay(...all){const n=D=>obj(D)?D._round||1:0,A=all.map(d=>obj(d)?{...d}:{});
  Object.keys(A[2]).filter(d=>!d.includes('~')&&n(A[1][d])).forEach(d=>{const top=Math.max(n(A[1][d]),n(A[2][d]));A.forEach(x=>{const m=n(x[d]);if(m&&m<top){if(!x[d+'~'+m])x[d+'~'+m]=x[d];delete x[d];}});});return A;}
function merge(b,r,l,key){
  if(eq(l,r)&&!(SUM.includes(key)&&typeof l==='number'))return l;
  if(eq(l,b))return r;if(eq(r,b))return l;
  if(key==='days'&&obj(l)&&obj(r))[b,r,l]=sameDay(b,r,l);
  if(l===undefined)return r;if(r===undefined)return l;
  if(obj(l)&&obj(r)&&!WHOLE.includes(key)){const o={},B=obj(b)?b:{};
    new Set([...Object.keys(r),...Object.keys(l)]).forEach(k=>{const v=merge(B[k],r[k],l[k],k);if(v!==undefined)o[k]=v;});
    // the same fine or cancelled approval applied on two devices counts once
    const pen=x=>[...(x.fines||[]).map(f=>f.id),...Object.keys(x.voided||{})].sort().join();
    const sameP='acorns' in o&&typeof l.acorns==='number'&&typeof r.acorns==='number'&&pen(l)!==pen(B)&&pen(l)===pen(r);
    if(sameP)o.acorns=Math.min(l.acorns,r.acorns);
    // the same mistaken payment taken back on two devices is taken back once
    if(typeof o.acorns==='number'&&!sameP&&obj(l.fixes)&&obj(r.fixes))Object.keys(l.fixes).forEach(id=>{if(id in r.fixes&&!(obj(B.fixes)&&id in B.fixes))o.acorns+=+l.fixes[id]||0;});
    // the same lesson approved on two devices is paid once
    const twice=(a,c,d)=>a&&c&&!d;
    if(twice(l.ok,r.ok,B.ok)&&'acorns' in o)o.acorns=Math.max(l.acorns||0,r.acorns||0);
    // sameDay first: one device may have filed the day away as '~1' already (12/28: five lessons were paid three times)
    if(obj(l.days)&&obj(r.days)&&typeof o.acorns==='number'){let dup=0;const[bd,rd_,ld]=sameDay(obj(B.days)?B.days:{},r.days,l.days);Object.keys(ld).forEach(d=>{const x=ld[d],y=rd_[d],z=bd[d]||{};if(!obj(x)||!obj(y))return;
      if(twice(x._allOk,y._allOk,z._allOk))dup+=x._allB||0;Object.keys(x).forEach(s=>{if(obj(x[s])&&obj(y[s])&&twice(x[s].ok,y[s].ok,(z[s]||{}).ok))dup+=x[s].okN||0;});});o.acorns-=dup;}
    // the same game, drill or job paid on two devices on one day is paid once; different ones all count, in the day's bonus too (the Family Grove adds it up)
    if(!sameP&&typeof o.acorns==='number'&&typeof l.acorns==='number'&&typeof r.acorns==='number'){const had=new Set(list(B.awards).map(paidFor)),mine=new Map(list(l.awards).map(a=>[paidFor(a),a])),dup={};
      list(r.awards).forEach(a=>{const x=paidFor(a),m=mine.get(x);if(m&&!had.has(x)){had.add(x);const n=Math.min(+a.n||0,+m.n||0);o.acorns-=n;dup[a.day]=(dup[a.day]||0)+n;}});
      if(obj(o.days)&&obj(l.days)&&obj(r.days)){const all=D=>D._all&&!D._hold;o.days={...o.days};
        Object.keys(o.days).forEach(d=>{const x=l.days[d],y=r.days[d],z=(obj(B.days)&&B.days[d])||{};if(!obj(x)||!obj(y)||(x._round||1)!==(y._round||1)||(z._round||1)!==(x._round||1)||!(x._bonus||y._bonus))return;
          o.days[d]={...o.days[d],_bonus:Math.max(0,(x._bonus||0)+(y._bonus||0)-(z._bonus||0)-(dup[d]||0)-(all(x)&&all(y)&&!all(z)?x._allB||0:0))};});}}
    return o;}
  if(key==='bought'&&Array.isArray(l)&&Array.isArray(r)){const id=t=>t.id+'|'+t.at,at=a=>new Map((Array.isArray(a)?a:[]).map(t=>[id(t),t])),L=at(l),B=at(b),R=at(r);   // one ticket stays one ticket when it is used on another device
    return r.filter(t=>L.has(id(t))||!B.has(id(t))).map(t=>L.has(id(t))?merge(B.get(id(t)),t,L.get(id(t))):t).concat(l.filter(t=>!R.has(id(t))&&!B.has(id(t))));}
  if(key==='awards'&&Array.isArray(l)&&Array.isArray(r)){const has=new Set(r.map(paidFor)),was=new Set(list(b).map(paidFor));l=l.filter(a=>!has.has(paidFor(a))||was.has(paidFor(a)));}
  if(Array.isArray(l)&&Array.isArray(r)){const seen=new Set(r.map(canon)),old=new Set((Array.isArray(b)?b:[]).map(canon));return r.concat(l.filter(x=>!seen.has(canon(x))&&!old.has(canon(x))));}
  if(typeof l==='number'&&typeof r==='number')return SUM.includes(key)?r+l-(typeof b==='number'?b:0):Math.max(l,r);
  return l;}

/* ---------- talking to the Sheet ---------- */
const code=()=>{try{return LS.getItem(P+'code')||'';}catch(e){return'';}},on=()=>!!(URL_&&code());
const st=u=>rd(P+'u.'+u,{rev:0,base:{}}),setSt=(u,s)=>wr(P+'u.'+u,s);
const dirty=u=>{const s=st(u);if(s.sent)return true;const d=pack(u);return !eq(d,s.base)&&(s.rev>0||real(u,d));};
/* Any kind of progress that vanished here (storage cleared) though this device had it: put it back, never send the blank up.
   A new edition of the math course does empty its lessons on purpose. */
const PART={oak:d=>has(d.days)||!!d.acorns,math:d=>has(d.lessons)||has(d.lpos),piano:d=>has(d.done),train:d=>has(d.missions),phonics:d=>(d.log||[]).length>0,sprout:d=>(d.log||[]).length>0,diag:d=>!!d,stalk:d=>has(d.best),heist:d=>has(d.best),tiles:d=>d.best>0||d.tut>0,heroes:d=>has(d.best)};
const last=s=>s.sent?s.sent.data:s.base;   // the newest copy this device is known to have had
const lost=u=>{const s=st(u);if(!s.rev&&!s.sent)return[];const m=pack(u),b=last(s);
  // Cady's check-ups are only gone by accident if this device's math id is gone too ("Erase all" keeps it)
  if(u==='family')return b.math&&(has(b.math.results)||has(b.math.lessonsOld))&&!(m.math&&(has(m.math.results)||has(m.math.lessonsOld)))&&rd('cadyMathMap.v1',{}).device!=rd(P+'dev',null)?['math']:[];
  return Object.keys(PART).filter(n=>b[n]&&PART[n](b[n])&&!(m[n]&&PART[n](m[n]))&&!(n==='math'&&m.math&&m.math.cv>b.math.cv));};
function rescue(){let c=false;UNITS.forEach(u=>{const L=lost(u);if(!L.length)return;const b=last(st(u)),d=pack(u);L.forEach(n=>{d[n]=b[n];});unpack(u,d);c=true;});return c;}
const rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(9))).map(x=>x.toString(36).padStart(2,'0')).join('');
async function call(body,ms,c){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms||25000);
  try{const s=JSON.stringify(Object.assign({code:c||code(),device:rd('cadyMathMap.v1',{}).device||''},body));
    const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:s,signal:a.signal,keepalive:s.length<60000});
    const j=await r.json();if(j.error)throw new Error(j.error);return j;}finally{clearTimeout(t);}}
const me=()=>{let d=LS.getItem(P+'me');if(!d)rawSet.call(LS,P+'me',d=rnd());return d;};   // the Sheet keeps each device's newest receipt
const solo=f=>navigator.locks?navigator.locks.request('oakSync',f):f();   // one tab at a time
let busy=null,again=false,waiting={};
const note=(ok,why)=>{wr(P+'status',{ok,why:why||'',at:ok?Date.now():rd(P+'status',{}).at||0});chip();};
function outgoing(){const put={};UNITS.forEach(u=>{const s=st(u);
    if(!s.sent){if(waiting[u]||!dirty(u))return;s.sent={id:me()+'.'+rnd(),data:pack(u)};setSt(u,s);}   // kept until answered, then resent as is
    put[u]={base:s.rev,id:s.sent.id,data:s.sent.data};});return put;}
/* canTake: only at a home screen. Returns true if this device's copy changed. */
async function sync(canTake,ms){
  if(!on())return false;if(busy){again=true;return busy;}
  busy=solo(async()=>{let changed=false;
    try{if(canTake())changed=rescue();
      else if(UNITS.some(u=>lost(u).length))return false;   // a home screen will mend it
      for(let n=0;n<4;n++){again=false;const put=outgoing(),have={};UNITS.forEach(u=>{have[u]=st(u).rev;});
        const j=await call({have,put},ms);let more=false;
        UNITS.forEach(u=>{const s=st(u);
          if(put[u]&&j.ok&&j.ok[u]!=null&&s.sent&&s.sent.id===put[u].id){s.base=s.sent.data;s.rev=put[u].base+1;delete s.sent;setSt(u,s);}
          const nw=j.newer&&j.newer[u];if(!nw)return;
          if(s.sent){delete s.sent;setSt(u,s);}       // refused: made from an older copy
          if(!canTake()){waiting[u]=1;return;}
          delete waiting[u];const mine=pack(u),d=s.rev?merge(s.base,nw.data,mine):real(u,mine)?merge({},nw.data,mine):nw.data;
          if(!eq(d,mine)){unpack(u,d);changed=true;}
          setSt(u,{rev:nw.rev,base:nw.data});if(!eq(pack(u),nw.data))more=true;});
        if(!more&&!again&&!UNITS.some(u=>!waiting[u]&&dirty(u)))break;}
      wr(P+'dev',rd('cadyMathMap.v1',{}).device);note(true);}catch(e){note(false,e.message);}finally{busy=null;}
    if(on()&&UNITS.some(u=>!waiting[u]&&dirty(u)))later(20e3);
    return changed;});
  return busy;}

/* ---------- when to save and load ---------- */
let timer=0;const later=ms=>{if(!on())return;clearTimeout(timer);timer=setTimeout(run,ms);};
const WATCH=/^(oakSchool\.(v1|cfg)|cadyMathMap\.v1|pp1|trainCamp\.v1\.|oakPhonics:|oakSprout:|oakSciDiag:|oakStalk:|oakHeist:|oakArcade:|oakNewton:|oakTiles:)/;
Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===LS&&WATCH.test(k))later(2500);};
const atHome=()=>isHome()&&!!document.querySelector('#app .hero-scene,#app .kid')&&![...document.querySelectorAll('[role=dialog]')].some(e=>e.getClientRects().length);
async function run(){if(!on())return;const c=await sync(atHome);if(c)location.reload();}
function chip(){const s=rd(P+'status',{}),bad=on()&&!s.ok&&s.why&&Date.now()-(s.at||0)>10*60e3;let e=document.getElementById('oaksync');
  if(!bad||!isHome()){if(e)e.remove();return;}
  if(!e&&document.body){e=document.createElement('div');e.id='oaksync';e.setAttribute('role','status');e.style.cssText='position:fixed;left:12px;bottom:12px;z-index:50;padding:8px 12px;border-radius:10px;background:#5b3a12;color:#fff;font:600 14px/1.3 system-ui,sans-serif';document.body.append(e);}
  if(e)e.textContent=s.why==='code'?'Not saving online: a parent needs to enter the family code':'Not saved online yet. It will try again by itself.';}
/* opening the school fresh: wait a moment for the latest work, so nobody starts yesterday's lesson twice */
async function opening(){
  const seen=+sessionStorage.getItem(P+'seen')||0;sessionStorage.setItem(P+'seen',Date.now());
  if(seen){later(300);return;}
  const v=document.createElement('div');v.setAttribute('role','status');v.style.cssText='position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:var(--paper,#131614);color:var(--t1,#e3e6e1);font:600 20px/1.4 system-ui,sans-serif;text-align:center;padding:24px';
  v.textContent='Getting your latest work…';document.body.append(v);let shown=true;
  const gone=()=>{shown=false;v.remove();},t=setTimeout(gone,8000);
  const c=await sync(()=>shown||atHome());clearTimeout(t);if(c)location.reload();else gone();}
let left=0;
const start=()=>{if(!on())return;if(isHome())opening();else later(1500);chip();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){left=Date.now();if(on()&&UNITS.some(dirty)){clearTimeout(timer);sync(()=>false);}}else if(Date.now()-left>20e3)run();});
addEventListener('online',()=>later(500));setInterval(()=>{if(!document.hidden)run();},5*60e3);
addEventListener('pageshow',e=>{if(e.persisted&&on())location.reload();});   // a page brought back from memory would hold old progress
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();

/* ---------- always the newest version ----------
   Nobody should ever have to close the app (Andres 2026-12-28). Every time it is opened again it reloads from a resting screen: the
   picker, a child's day or the math home. In the middle of a lesson or a game it waits, so no work is lost, and a newer version
   loads as soon as she is back at a resting screen. It fetches the page first, so without Wi-Fi the open page simply stays. */
const resting=()=>!!document.querySelector('#app .hero-scene,#app .kid,#app .hello,#app .phome')&&!/train\.html/.test(location.pathname)&&![...document.querySelectorAll('[role=dialog],[role=alertdialog],dialog[open]')].some(e=>e.getClientRects().length);
let stale=false,checking=false,want=false;   // stale: a newer version is out. want: the app was just opened again
const reload=()=>{window.OAK_RELOADING=true;const u=new URL(location.href);u.searchParams.set('u',Date.now());location.replace(u);};
async function newest(opened){
  if(!navigator.onLine)return;
  if(opened===true)want=window.OAK_RELOADING=true;   // the ad and a tapped widget wait for the new page
  if(checking)return;checking=true;
  let going=false;const a=new AbortController(),t=setTimeout(()=>a.abort(),5000);
  try{const r=await fetch(location.pathname+'?u='+Date.now(),{cache:'no-store',signal:a.signal});if(!r.ok)throw 0;const x=await r.text();
    const have=new Set([...document.querySelectorAll('script[src],link[href]')].map(e=>e.getAttribute('src')||e.getAttribute('href')));
    const miss=[...x.matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g)].map(m=>m[1]).filter(f=>!have.has(f)).join();
    if(miss&&sessionStorage.getItem('oakUpd')!==miss){sessionStorage.setItem('oakUpd',miss);stale=true;}
    if((want||stale)&&!document.hidden&&resting()){going=true;reload();}}catch(e){}
  clearTimeout(t);checking=want=false;if(!going)window.OAK_RELOADING=false;}
const settleIn=()=>{if(stale&&!document.hidden&&resting())newest();};
let away=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else newest(away>0&&Date.now()-away>2000&&resting());});
setTimeout(newest,1200);   // a fresh open can still get a 10-minute-old saved page
setInterval(newest,3e5);setInterval(settleIn,3000);window.OAK_CHECK=newest;

/* ---------- the card in For Mom & Dad ---------- */
const NAME={cady:'Cady',ada:'Ada',soren:'Soren',agatha:'Agatha'};
/* ask the Sheet now, from a screen that redraws itself; true if saved and up to date */
async function fresh(){if(!on())return null;await sync(()=>true);const s=rd(P+'status',{}),c=rd('oakSchool.cfg',{}),C=window.SCHOOL_APP&&SCHOOL_APP.C;
  if(C){Object.keys(C).forEach(k=>delete C[k]);Object.assign(C,c);}return !!s.ok;}
const tell=d=>{const o=d.oak||{},days=Object.keys(o.days||{}).map(x=>x.slice(0,10)).sort();return OAK.balance(o)+' acorns, '+Object.keys((d.math||{}).lessons||{}).length+' math lessons, '+(days.length?'last school day '+days.pop():'no school days yet');};
function card(){const {h}=window.SCHOOL_APP,box=h('div',{class:'card',id:'synccard'});
  const btn=(t,f,c)=>h('button',{class:c||'big gold',style:'margin-top:12px',on:{click:f}},t),p=t=>h('p',{class:'hint'},t);
  const show=(...x)=>{box.textContent='';box.append(h('h3',{},'Progress on every device'),...x.filter(Boolean));};
  const main=()=>{if(!URL_)return show(p('Not set up yet.'));
    if(!on()){const note=h('p',{class:'hint',role:'status'}),i=h('input',{placeholder:'XXXX-XXXX-XXXX',autocapitalize:'characters',autocomplete:'off',spellcheck:'false'});
      return show(p('Copy the family code from a connected device, or type it once. After that, this device always picks up where each child left off.'),h('label',{class:'fld'},h('span',{},'Family code'),i),btn('Paste and connect',async()=>{let t='';try{t=await navigator.clipboard.readText();}catch(e){note.textContent='This device did not allow the paste. Tap again and choose Paste, or press and hold in the box above.';return;}
        if(t.replace(/[^A-Za-z0-9]/g,'').length===12)connect(t);else{note.textContent='No code to paste. On a connected device, open For Mom & Dad and tap Copy the family code first.';}}),btn('Connect with the typed code',()=>connect(i.value),'big ghost'),note);}
    const s=rd(P+'status',{});show(p(s.at?'Connected. Last saved to the family Sheet: '+new Date(s.at).toLocaleString():'Connected.'),!s.ok&&s.why?p(s.why==='code'?'The family code was refused. Disconnect, then type it again.':'The last try did not go through. It keeps trying by itself.'):null,
      btn('Save and check now',async()=>{show(p('Checking…'));const c=await sync(()=>true);if(c)location.reload();else main();}),
      btn('Copy the family code',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(LS.getItem(P+'code'));b.textContent='Copied. Now paste it in the new app';}catch(x){b.textContent='Could not copy. Tap to try again';}},'big ghost'),
      btn('Disconnect this device',()=>{if(confirm('Stop saving this device\'s progress online? Nothing is erased.')){[...UNITS.map(u=>'u.'+u),'code','status','me','dev'].forEach(k=>LS.removeItem(P+k));waiting={};main();}},'big ghost'));};
  async function connect(c){c=c.toUpperCase().replace(/[^A-Z0-9]/g,'');show(p('Checking the code…'));let j;
    try{j=await call({have:{},put:{}},25000,c);}catch(e){show(p(e.message==='code'?'That is not the family code.':'Could not reach the family Sheet. Check the Wi-Fi and try again.'),btn('Try again',main));return;}
    const on_=j.newer||{},pick={},rows=[];
    KIDS.forEach(u=>{const mine=pack(u),w=worked(mine),r=on_[u];pick[u]=r?'sheet':'device';
      if(!w&&!r)return;const box2=h('div',{style:'margin-top:14px'},h('b',{},NAME[u]));
      if(r&&w&&!eq(r.data,mine)){[['sheet','Saved online: '+tell(r.data)],['device','On this device: '+tell(mine)]].forEach(([v,t])=>{const i=h('input',{type:'radio',name:'sy-'+u,value:v});i.checked=v===pick[u];i.addEventListener('change',()=>{pick[u]=v;});box2.append(h('label',{class:'fld row'},i,h('span',{},t)));});}
      else box2.append(p(r?'Saved online: '+tell(r.data):'Only on this device: '+tell(mine)+'. It will be saved online.'));
      rows.push(box2);});
    pick.family=on_.family?'sheet':'device';
    show(p(rows.length?(Object.keys(on_).length?'Check that this is right for each child.':'Nothing is saved online yet. Connect the iPad with the children\'s real progress first. If that is this one, go on.'):'There is no progress here or online yet. Connect the iPad with the children\'s real progress first.'),...rows,
      rows.length?btn('Connect this device',async()=>{
        const keep={};UNITS.forEach(u=>{keep[u]=pack(u);});wr(P+'before',{at:Date.now(),keep});   // this device's old copy, in case a choice was wrong
        UNITS.forEach(u=>{const r=on_[u];if(!r)return setSt(u,{rev:0,base:{}});if(pick[u]==='sheet')unpack(u,r.data);setSt(u,{rev:r.rev,base:r.data});});
        rawSet.call(LS,P+'code',c);show(p('Saving…'));await sync(()=>true);location.reload();}):null,btn('Not now',main,'big ghost'));}
  main();return box;}
window.OAKSYNC={card,sync,fresh,on,_:{pack,unpack,merge,worked,st,dirty}};
})();
