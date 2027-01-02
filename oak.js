/* Ortiz Academy: shared daily-rewards ledger (economy from Astra's spec, look from Gemini's).
   Subject apps call OAK.start(kid, subject) when work begins and OAK.finish(kid, subject, {pass, pct})
   each time an attempt ends.
   Per subject per day:  Complete +5 (any genuine finish) · Pass +3 (≥80% or grown-up approval, retries allowed)
                         · Prompt +2 (first attempt passed, between the floor and the target minutes;
                         reading and writing: the whole time on the clock).
   Day: All done +15 · 3rd day in a row +5 · 5th day in a row +10. Weekends never break a streak.
   Extra days: once every subject is done, a kid may start a second school day the same date; it pays
   double (all acorns ×2, all-done bonus ×2) and never touches the streak. Until the fire sale ends (Dec 31, 2026)
   a third day pays ×4 and a fourth ×8, and piano is excused on every day of it (Andres 2026-12-27).
   Each finished day is kept under 'YYYY-MM-DD~1', '~2', '~3'.
   Acorns are never taken away. Stored in localStorage 'oakSchool.v1'; Math Quest's own stats are untouched. */
(function(){
const KEY='oakSchool.v1';
const SUBJ={            // [floor, target] minutes per kid
  math:   {name:'Math',             t:{cady:[10,25],ada:[6,15],soren:[3,8]}},
  science:{name:'Science',          t:{cady:[5,15],ada:[4,12],soren:[3,8]}},
  reading:{name:'Reading',          t:{cady:[18,30],ada:[9,15],soren:[5,8]},timed:1},
  writing:{name:'Writing',          t:{cady:[12,20],ada:[9,15],soren:[6,10]},timed:1},
  history:{name:'History',          t:{cady:[5,15],ada:[4,12],soren:[3,8]}},
  worldview:{name:'Worldview',      t:{cady:[5,15],ada:[4,12],soren:[3,8]}},
  bible:  {name:'Bible & Catechism',t:{cady:[3,8],ada:[3,8],soren:[2,8],agatha:[2,6]}},
  piano:  {name:'Piano',            t:{cady:[8,20],ada:[5,15],soren:[3,10]}},
  phonics:{name:'Learn to Read',    t:{cady:[0,0],ada:[0,0],soren:[8,15]}},
  sprout: {name:'Little Lessons',   t:{agatha:[3,10]}}
};
const PAY={done:5,pass:3,prompt:2,allDone:15,streak3:5,streak5:10};
const STAGES=[[0,'Acorn'],[50,'Sprout'],[250,'Sapling'],[750,'Young Oak'],[1750,'Mighty Oak']];
const HEAD={cady:1000,ada:400,soren:120,agatha:60}; // tree head start (lifetime only, never spendable): Cady > Ada > Soren
function grown(k,K){return (K.acorns||0)+(HEAD[k]||0);}
const FRIENDS=[[150,'cardinal','Red Cardinal'],[500,'squirrel','Curious Squirrel'],[1000,'swing','Tire Swing'],[2500,'house','Treehouse'],[4000,'flies','Fireflies']];
const pad=n=>String(n).padStart(2,'0');
const dayNum=()=>{const n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);};
const day=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.kids)return s;}catch(e){}return{kids:{}};}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
function kidOf(s,k){return s.kids[k]=s.kids[k]||{acorns:0,streak:0,best:0,lastAll:'',days:{},plan:null};}
function today(k){return kidOf(load(),k).days[day()]||{};}
/* reading and writing are on a locked clock: a parent can set each child's minutes (For Mom & Dad), and stopping early opens at 60% of them */
function tgt(k,sub){const S=SUBJ[sub],t=(S&&S.t[k])||[3,15],m=S&&S.timed&&+((kidOf(load(),k).mins||{})[sub]);return m?{floor:Math.ceil(m*.6),target:m}:{floor:t[0],target:t[1]};}
// Soren is learning to read (Andres 12/20): his day centres on phonics; science, history and worldview wait until he reads.
const PLAN={soren:['phonics','math','writing','bible','piano'],agatha:['sprout','bible']}; // Agatha (pre-K, 12/21): tap-and-listen lessons plus catechism
function subjectsFor(k){return kidOf(load(),k).plan||PLAN[k]||Object.keys(SUBJ).filter(s=>s!=='phonics'&&s!=='sprout');}
/* the End of Year Acorn Fire Sale: on through December 31, then everything goes back to normal by itself */
const SALE_ENDS='2026-12-31',sale=()=>day()<=SALE_ENDS,times=r=>[1,1,2,4,8][r||1]||8,mult=k=>times(today(k)._round);
/* what the day needs to be complete: piano is excused on every day of the sale, the first one too (it still pays if she does it) */
function needs(k,D){const p=subjectsFor(k);return sale()?p.filter(s=>s!=='piano'):p;}
function start(k,sub){const s=load(),K=kidOf(s,k),D=K.days[day()]=K.days[day()]||{},r=D[sub]=D[sub]||{};
  if(!r.start||(!r.done&&Date.now()-r.start>3*3600e3))r.start=Date.now();save(s);}
/* previous school day (Mon→Fri, so weekends keep a streak) */
function prevSchoolDay(d=new Date()){const p=new Date(d);do{p.setDate(p.getDate()-1);}while(p.getDay()===0||p.getDay()===6);return day(p);}
function streak(k){const K=kidOf(load(),k);if(!K.lastAll)return 0;const n=new Date(),wd=n.getDay();
  if(wd===0||wd===6){const f=new Date(n);f.setDate(n.getDate()-(wd===6?1:2));if(K.lastAll===day(f)||K.lastAll===prevSchoolDay(f))return K.streak;return 0;}
  return(K.lastAll===day()||K.lastAll===prevSchoolDay())?K.streak:0;}
/* the day is complete: its bonus and its streak, once. Returns what is paid now (0 while lessons wait for a parent) */
function close(k,K,D,dk,out){
  const mult=times(D._round),req=needs(k,D);if(D._all||!req.length||!req.every(x=>D[x]&&D[x].done))return 0;
  D._all=1;D._pre=[K.streak||0,K.lastAll||'',K.best||0];let b=PAY.allDone;const wd=new Date().getDay();
  if(mult>1)b*=mult;
  else if(wd!==0&&wd!==6){K.streak=(K.lastAll===prevSchoolDay())?K.streak+1:1;K.lastAll=dk;K.best=Math.max(K.best||0,K.streak);   // weekend work earns the bonus but never touches the weekday streak
    const cyc=((K.streak-1)%5)+1;if(cyc===3)b+=PAY.streak3;if(cyc===5)b+=PAY.streak5;}
  D._allB=b;out.allDone=b;out.streak=K.streak;
  if(held(D)){D._hold=b;out.held=(out.held||0)+b;return 0;}
  D._bonus=(D._bonus||0)+b;return b;}
/* a day that became complete without a new lesson: piano was the only one left when the sale excused it */
function catchUp(k){const s=load(),K=kidOf(s,k),D=(K.days||{})[day()];if(!D||D._all)return false;K.acorns=(K.acorns||0)+close(k,K,D,day(),{});if(D._all)save(s);return !!D._all;}
function finish(k,sub,o={}){
  const s=load(),K=kidOf(s,k),dk=day(),D=K.days[dk]=K.days[dk]||{},r=D[sub]=D[sub]||{};
  const pass=o.pass!==false,now=Date.now(),before=K.acorns,mult=times(D._round);let got=0;const out={pass,mult};
  if(!r.start)r.start=now-tgt(k,sub).target*60e3-60e3;          // opened directly, not from the school: no prompt bonus
  const mins=(now-r.start)/6e4;
  r.tries=(r.tries||0)+1;
  if(!r.done){r.done=now;r.mins=Math.round(mins*10)/10;got+=PAY.done;out.done=1;}
  if(pass&&!o.old)r.fwd=now;   // the lesson she is really up to, not an old one done over
  if(pass&&!r.passed){r.passed=now;got+=PAY.pass;out.passed=1;
    const t=tgt(k,sub);if(r.tries===1&&(o.time?o.time.m>=o.time.g:mins>=t.floor&&mins<=t.target)&&o.prompt!==false){r.prompt=1;got+=PAY.prompt;out.prompt=1;}}
  if(o.pct!=null)r.pct=Math.max(r.pct||0,Math.round(o.pct*100));
  got*=mult;
  // a passed lesson moves the day on at once; its acorns wait here until a parent approves the day (Andres 2026-12-24)
  if(o.hold&&got){const h=r.hold={n:got+(o.bonus||0),at:now};if(out.done)h.d=1;if(o.bonus)h.b=o.bonus;if(o.pct!=null)h.pct=Math.round(o.pct*100);if(o.note)h.note=o.note;if(o.say)h.say=String(o.say).slice(0,1600);if(o.back)h.back=o.back;if(o.time&&o.time.why!=null)h.early=o.time;out.held=h.n;got=0;}
  r.acorns=(r.acorns||0)+got;
  got+=close(k,K,D,dk,out);
  K.acorns+=got;save(s);
  out.acorns=got;out.total=K.acorns;const h=HEAD[k]||0;out.grew=stage(K.acorns+h).i>stage(before+h).i?stage(K.acorns+h):null;
  out.friend=FRIENDS.find(f=>before+h<f[0]&&K.acorns+h>=f[0])||null;
  if(got||out.held)try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'subjectDone',kid:k,subject:sub,mins:r.mins,pass,prompt:!!out.prompt,acorns:got,waiting:out.held||0,total:K.acorns,pct:r.pct==null?null:r.pct,...(o.say?{said:String(o.say).slice(0,1600)}:{}),...(o.time?{timer:o.time.m,goal:o.time.g,...(o.time.why!=null?{early:1,why:o.time.why}:o.time.pin?{early:1,byParent:1}:{})}:{}),date:new Date().toISOString()}));
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}
  return out;
}
/* lessons waiting for a parent, oldest first; the all-done bonus comes with the last one of its day */
const isRec=r=>!!r&&typeof r==='object',held=D=>Object.values(D).some(r=>isRec(r)&&r.hold);
function waiting(k){const K=kidOf(load(),k),L=[];Object.keys(K.days||{}).sort().forEach(d=>{const D=K.days[d];
  Object.keys(D).filter(s=>SUBJ[s]&&D[s].hold).sort((a,b)=>D[a].hold.at-D[b].hold.at).forEach(s=>L.push({day:d,sub:s,...D[s].hold}));if(D._hold)L.push({day:d,all:1,n:D._hold,at:0});});return L;}
function release(k,d,sub,at){const s=load(),K=kidOf(s,k),D=(K.days||{})[d],r=D&&D[sub];if(!r||!r.hold||r.hold.at!==at)return 0;
  let n=r.hold.n;r.acorns=(r.acorns||0)+n;r.ok=Date.now();r.okN=n;if(r.hold.b)r.b=r.hold.b;delete r.hold;
  if(D._hold&&!held(D)){n+=D._hold;D._bonus=(D._bonus||0)+D._hold;D._allOk=Date.now();delete D._hold;}
  K.acorns=(K.acorns||0)+n;save(s);const c=((kidOf(load(),k).days||{})[d]||{})[sub];return c&&c.ok&&!c.hold?n:0;}
/* the day's bonus on its own: its lessons were approved on another device before the day was complete */
function settle(k,d){const s=load(),K=kidOf(s,k),D=(K.days||{})[d];if(!D||!D._hold||held(D))return 0;const n=D._hold;D._bonus=(D._bonus||0)+n;D._allOk=Date.now();delete D._hold;K.acorns=(K.acorns||0)+n;save(s);return n;}
/* a parent sends one back: it is not done, and the same lesson comes up again unless she has already moved past it */
function sendBack(k,d,sub,at){const s=load(),K=kidOf(s,k),D=(K.days||{})[d],r=D&&D[sub];if(!r||!r.hold||r.hold.at!==at)return false;
  const h=r.hold,b=h.back,p=K.prog||{};delete r.hold;delete r.passed;delete r.prompt;delete r.pct;if(h.d){delete r.done;delete r.mins;delete r.start;}
  if(D._hold){delete D._all;   // a bonus already paid stays paid, and is never paid again
    delete D._allB;delete D._hold;delete D._seen;
    if(d===day()&&D._pre&&(D._round||1)<2&&K.lastAll===d)[K.streak,K.lastAll,K.best]=D._pre;delete D._pre;}
  if(b){if(b.fin!=null){const q=p.reading;if(q&&q.log)q.log=q.log.filter(x=>!(x.fin&&x.b===b.fin));}
    else if(b.bk){const q=p[b.bk];if(q&&q.fin){delete q.fin[b.ch];if(q.ch)q.ch[b.ch]=b.pg||0;}else if(q&&q.ch===b.ch+1){q.ch=b.ch;q.pg=b.pg||0;}}   // a book chapter: the bookmark goes back too, she reads again, then its quiz
    else if(b.x){if(p.extraDone)delete p.extraDone[b.x];}
    else if(sub==='reading'){const q=p.reading;if(q&&q.b===b.to[0]&&q.c===b.to[1]){q.b=b.b;q.c=b.c;if(b.resume&&!q.resume)q.resume=b.resume;if(q.done&&b.t)q.done=q.done.filter(t=>t!==b.t);delete q.all;}
      else if(q&&q.resume&&q.resume.b===b.to[0]&&q.resume.c===b.to[1]){q.resume.b=b.b;q.resume.c=b.c;if(q.at&&b.t)q.at[b.t]=b.c;if(q.done&&b.t)q.done=q.done.filter(t=>t!==b.t);}}   // that book is waiting while she reads another
    else if(sub==='phonics'){try{const key='oakPhonics:'+k,q=JSON.parse(localStorage.getItem(key));if(q&&q.n===b.n+1){q.n=b.n;localStorage.setItem(key,JSON.stringify(q));}}catch(e){}}
    else if(p[sub]===b.n+1)p[sub]=b.n;}
  save(s);return true;}
/* extra school days: only after the whole day before is done; one a date, or three during the fire sale */
function round(k){return today(k)._round||1;}
function moreRounds(k){const D=today(k);return !!D._all&&(D._round||1)<(sale()?4:2);}
/* Cady's extra days open only once today's math lesson is really passed (Andres 2026-12-28: turn up the heat) */
const MATH_FIRST=['cady'];
function mathFirst(k){const m=today(k).math;return MATH_FIRST.includes(k)&&moreRounds(k)&&!(m&&m.fwd);}
function canNextRound(k){return moreRounds(k)&&!mathFirst(k);}
function nextRound(k){const s=load(),K=kidOf(s,k),dk=day(),D=K.days[dk],r=(D&&D._round)||1;if(!D||!D._all||r>=(sale()?4:2)||mathFirst(k))return false;
  K.days[dk+'~'+r]=D;K.days[dk]={_round:r+1,_seen:0};save(s);return true;}
/* acorn shop: spending never touches K.acorns (lifetime, drives the tree) */
const back=K=>(K.bought||[]).reduce((n,b)=>n+(b.back&&!b.used?+b.cost||0:0),0);  // app time a parent said no to: worked out from the receipt, so it can never be paid back twice
/* Presents from Professor Hoot to every child (Andres, Christmas 2026). Worked out here, never written into a child's record, so
   it can't be paid twice when devices sync. Like any gift it can be spent, and leaves the tree and the Family Grove alone. */
const PRESENTS=[{id:'christmas-2026',n:100}],presents=PRESENTS.reduce((n,p)=>n+p.n,0);
// only where the real acorns are: a device with no family code and no work yet would show the present alone, as if it were all she has
const here=K=>{if(K.acorns||K.spent||K.got||K.fines)return true;try{return !!localStorage.getItem('oakSync.code');}catch(e){return false;}};
function balance(K){const n=(K.acorns||0)+(K.got||0)-(K.spent||0)+back(K)+(here(K)?presents:0);return K.fines?n:Math.max(0,n);}  // only a parent's fine can take it below zero
  // got = gifts received (spendable, not tree)
function gift(from,to,n){n=Math.floor(+n||0);const s=load(),A=kidOf(s,from),B=kidOf(s,to);if(n<1||from===to||balance(A)<n)return false;
  A.spent=(A.spent||0)+n;B.got=(B.got||0)+n;const t={at:Date.now(),day:day(),from,to,n};(A.gifts=A.gifts||[]).push(t);(B.gifts=B.gifts||[]).push(t);save(s);return true;}
function awardedToday(k,why,on){const K=kidOf(load(),k),d=on||day();return (K.awards||[]).some(a=>a.why===why&&a.day===d);}
function award(k,n,why,on){const s=load(),K=kidOf(s,k),d=on||day();  // on: the day a job was done, when a parent approves it later
  if((K.awards||[]).some(a=>a.why===why&&a.day===d))return false;
  K.acorns=(K.acorns||0)+n;(K.awards=K.awards||[]).push({why,n,day:d,at:Date.now()});const D=K.days[d]=K.days[d]||{};D._bonus=(D._bonus||0)+n;save(s);return true;}
/* Games pay without a parent, because winning is the proof (Andres 2026-12-27): only the first try of the day counts, and only if it is won.
   After that a game is for fun, once every 4 hours (see rest). The try is used up by her first move, so leaving or reloading doesn't bring it back. */
/* the four arcade games take turns, one a day */
const ARCADE=[['munch','Berry Patch'],['stars','Star Catch'],['stack','Stack Up'],['river','River Run']],arcade=n=>{const a=ARCADE[(dayNum()+(n||0))%4];return{id:a[0],name:a[1]};};
// game pictures, shared by the Math menu and Agatha's page
const ART={munch:'<path d="M32 60C14 54 4 36 8 22c3-9 13-10 24-7 11-3 21-2 24 7 4 14-6 32-24 38z" fill="#d0423c"/><path d="M32 20c-7 2-14 0-18-7 7-2 12 0 15 2l1-11h5l0 11c3-2 8-4 15-2-4 7-11 9-18 7z" fill="#5a9d58"/><g fill="#ffd98f"><ellipse cx="19" cy="30" rx="2" ry="3"/><ellipse cx="32" cy="34" rx="2" ry="3"/><ellipse cx="45" cy="30" rx="2" ry="3"/><ellipse cx="25" cy="45" rx="2" ry="3"/><ellipse cx="39" cy="45" rx="2" ry="3"/></g>',
stars:'<path d="M6 54c8-6 14 4 22-1s14 4 30-2v9H6z" fill="#4a93b8"/><path d="M35 5l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#f2c14e"/><path d="M8 6l9 9M4 20l7 5" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>',
stack:'<rect x="7" y="38" width="22" height="20" rx="4" fill="#5a9d58"/><rect x="7" y="22" width="22" height="14" rx="4" fill="#e09a3a"/><rect x="35" y="46" width="22" height="12" rx="4" fill="#4a86b8"/><rect x="35" y="28" width="22" height="16" rx="4" fill="#c8604a"/><rect x="35" y="5" width="22" height="13" rx="4" fill="#8a6fc0"/><path d="M46 20v5" stroke="#8a6fc0" stroke-width="3" stroke-linecap="round"/>',
river:'<path d="M4 14c10-6 18 5 28 0s18 5 28 0v36c-10 6-18-5-28 0s-18-5-28 0z" fill="#4a93b8"/><rect x="8" y="24" width="36" height="16" rx="8" fill="#9a6a3c"/><ellipse cx="42" cy="32" rx="6" ry="8" fill="#e2b47c"/><ellipse cx="42" cy="32" rx="2.6" ry="3.8" fill="none" stroke="#9a6a3c" stroke-width="2"/><path d="M50 44h8M6 48h9" stroke="#b9dcea" stroke-width="3" stroke-linecap="round"/>'};
ART.newton='<path d="M17 24C12 20 9 15 9 8M14 30C8 28 4 24 2 18M47 24c5-4 8-9 8-16M50 30c6-2 10-6 12-12" fill="none" stroke="#e2805a" stroke-width="5.5" stroke-linecap="round"/><path d="M32 11c14 0 23 9 23 20 0 9-6 15-12 18l4 10H17l4-10C15 46 9 40 9 31c0-11 9-20 23-20z" fill="#4fa58c"/><path d="M13 39c7 5 31 5 38 0-3 6-8 9-12 10l3 10H22l3-10c-4-1-9-4-12-10z" fill="#f6d79a"/><circle cx="22" cy="28" r="7" fill="#fff"/><circle cx="42" cy="28" r="7" fill="#fff"/><circle cx="23" cy="29" r="4" fill="#1f2b26"/><circle cx="41" cy="29" r="4" fill="#1f2b26"/><path d="M27 42c3 3 7 3 10 0" fill="none" stroke="#1f2b26" stroke-width="2.6" stroke-linecap="round"/>';
const saved=key=>{try{return JSON.parse(localStorage.getItem(key))||{};}catch(e){return{seen:1};}};
const newArcade=k=>{const s=saved('oakArcade:'+k).seen;return s!==1&&!(s||{})[arcade().id]&&!rest(k,'arcade');},newNewton=k=>!saved('oakNewton:'+k).seen&&!nap(k);
/* Each game rests for 4 hours on its own clock, so playing one never closes another (Andres, Jan 2 2027). Beanstalk, Acorn Heist and the day's game rest from
   her first move, and the game under way may be finished. Newton Jr. can be left and come back to until his fifth wish, which starts his nap. Car Drill, Training Camp,
   Block Houses and Times Tiles are practice, so they stay open.
   rest: when this game (stalk, heist, arcade or newton) opens again, or null. A time more than 4 hours off means the clock was moved, so it does not count */
const NAP=4*36e5;
/* One step at a time (Andres, Dec 28 2026: "lock her down to a path until she learns to be focused"). On school days a child listed here can open only her next
   lesson; games, practice extras and the shop wait until the day's school is done. Lessons a parent still has to check count as done, so she is never stuck waiting.
   Mom or Dad turns it off in For Mom & Dad (free). focus: her next lesson, or null when nothing is locked */
const FOCUS={ada:1};
function focus(k){if(!FOCUS[k])return null;const K=kidOf(load(),k),D=(K.days||{})[day()]||{},w=new Date().getDay();if(K.free||w===0||w===6||(D._round||1)>1)return null;
  return needs(k,D).find(s=>!(D[s]&&D[s].done))||null;}
function rest(k,id){if(focus(k))return{t:Date.now()+6e4,at:'when school is done'};const n=Date.now(),K=kidOf(load(),k),p=K.gamePlay||{},ok=t=>t>n&&t<=n+NAP?+t:0;
  const t=id==='newton'?ok(saved('oakNewton:'+k).rest):Math.max(ok((K.gameRest||{})[id]),p.id===id?ok(p.till):0);   // gamePlay: the one shared clock used until Jan 2 2027
  if(!t)return null;const d=new Date(t);return{t,at:d.getDate()===new Date(n).getDate()?'at '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'tomorrow'};}
const gameName=id=>({stalk:'Beanstalk',heist:'Acorn Heist',newton:'Newton Jr.'})[id]||arcade().name;
const nap=k=>rest(k,'newton'),restLine=(k,id)=>{const z=rest(k,id);return z?'<p>'+gameName(id)+' is resting now. You can play it again '+z.at+'.</p>':'';};
function played(G,k,id){if(!G||G.on)return;G.on=1;if(id==='newton'||rest(k,id))return;const s=load(),K=kidOf(s,k);(K.gameRest=K.gameRest||{})[id]=Date.now()+NAP;save(s);}   // her first move in a game
const GAME={stalk:10,heist:10,blocks:10,car:5,arcade:10,newton:10,heroes:10},whyOf=id=>id==='car'?'car':'game:'+id;
function prize(k,id){const K=kidOf(load(),k);return (K.tries||{})[id]===dayNum()||awardedToday(k,whyOf(id))?0:GAME[id];}   // what a win would pay right now
function firstTry(k,id){if(!prize(k,id))return null;const t={k,id,day:day()},s=load(),K=kidOf(s,k);(K.tries=K.tries||{})[id]=dayNum();save(s);return prize(k,id)?null:t;}   // null: not the first try, or it couldn't be written down
function untry(t){if(!t||t.won||t.day!==day())return;const s=load(),K=kidOf(s,t.k);if((K.tries||{})[t.id]===dayNum()){delete K.tries[t.id];save(s);}t.won=1;}   // the iPad could not hear her: today's first try is still hers
function winGame(t,n){if(!t||t.won)return 0;t.won=1;const full=GAME[t.id],a=n==null?full:Math.max(0,Math.min(full,Math.floor(n)||0));return a&&award(t.k,a,whyOf(t.id),t.day)&&awardedToday(t.k,whyOf(t.id),t.day)?a:0;}   // n: what is left of the prize, when wrong answers wear it down
function spend(k,id,cost,name,cap,app){const s=load(),K=kidOf(s,k),d=day();if(balance(K)<cost)return null;
  if(cap&&(K.bought||[]).filter(b=>b.id===id&&b.day===d&&!b.back).length>=cap)return null;
  let at=Date.now();while((K.bought||[]).some(b=>b.at===at))at++;  // two tickets from one basket need their own time: it tells them apart
  const t={id,name,cost,at,day:d};if(app)t.no=receiptNo(s);K.spent=(K.spent||0)+cost;(K.bought=K.bought||[]).push(t);save(s);
  try{const chk=kidOf(load(),k);if(!(chk.bought||[]).some(b=>b.at===t.at&&b.id===id))return null;}catch(e){return null;}return t;}
function boughtToday(k,id){const K=kidOf(load(),k),d=day();return (K.bought||[]).filter(b=>b.id===id&&b.day===d&&!b.back).length;}
/* app time receipts: bought (no parent) -> sent -> a parent says yes (used) or gives the acorns back (back) */
function receiptNo(s){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',all=new Set(Object.values(s.kids).flatMap(K=>(K.bought||[]).map(b=>b.no)));let n;
  do n=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>A[x%A.length]).join('');while(all.has(n));return n;}
function receipt(k,no,what){const s=load(),K=kidOf(s,k),b=(K.bought||[]).find(x=>x.no===no);if(!b||b.used||b.back)return null;
  if(what==='send'){if(K.bought.some(x=>x!==b&&x.id===b.id&&!x.back&&(x.used?day(new Date(x.usedAt)):x.sent&&day(new Date(x.sent)))===day()))return null;b.sent=Date.now();}   // each app once a day
  else if(what==='yes'){if(K.bought.some(x=>x!==b&&x.id===b.id&&x.used&&day(new Date(x.usedAt))===day()))return null;b.used=true;b.usedAt=Date.now();}else if(what==='back')b.back=Date.now();else return null;
  save(s);return b;}
function requests(){const s=load();return Object.entries(s.kids).flatMap(([k,K])=>(K.bought||[]).filter(b=>b.no&&b.sent&&!b.used&&!b.back).map(b=>({k,b}))).sort((a,b)=>a.b.sent-b.b.sent);}
function stage(a){let i=0;STAGES.forEach((s,j)=>{if(a>=s[0])i=j;});const nx=STAGES[i+1];return{i,name:STAGES[i][1],from:STAGES[i][0],next:nx?nx[0]:null,nextName:nx?nx[1]:null};}
function friends(a){return FRIENDS.filter(f=>a>=f[0]).map(f=>f[1]);}
/* A citation also comes out of the Family Grove, in the week it was given (Andres 2026-12-24). */
const CITE={'fine-2026-12-23':{day:'2026-12-23',n:500}};
function weekAcorns(){const s=load(),d=new Date(),mon=new Date(d);mon.setDate(d.getDate()-((d.getDay()+6)%7));mon.setHours(0,0,0,0);let n=0;
  Object.values(s.kids).forEach(K=>Object.entries(K.days||{}).forEach(([dk,D])=>{const[y,m,dd]=dk.slice(0,10).split('-').map(Number);if(new Date(y,m-1,dd)>=mon)Object.entries(D).forEach(([x,r])=>{if(x==='_bonus')n+=r;else if(r&&r.acorns)n+=r.acorns;});}));
  Object.values(s.kids).forEach(K=>new Set((K.fines||[]).map(f=>f.id)).forEach(id=>{const c=CITE[id];if(!c)return;const[y,m,dd]=c.day.split('-').map(Number);if(new Date(y,m-1,dd)>=mon)n-=c.n;}));return n;}
window.OAK={FOCUS,focus,sale,catchUp,times,mult,needs,ART,arcade,ARCADE,newArcade,newNewton,NAP,nap,rest,restLine,gameName,played,prize,firstTry,untry,winGame,settle,waiting,release,sendBack,receipt,requests,round,mathFirst,canNextRound,nextRound,gift,award,awardedToday,balance,spend,boughtToday,HEAD,grown,dayNum,KEY,SUBJ,PAY,STAGES,FRIENDS,day,load,save,kidOf,today,tgt,start,finish,stage,friends,streak,subjectsFor,weekAcorns,prevSchoolDay};
/* a game or practice page opened some other way (left open overnight, say) goes back to her path */
const PLAY=/\/(stalk|newton|arcade|heist|blocks|tiles|car|train|piano|heroes)(\.html|\/|\/index\.html)?$/.exec(location.pathname);
function away(k){const f=focus(k),pi=!!PLAY&&PLAY[1]==='piano',mu=pi||!!PLAY&&PLAY[1]==='heroes';if(!f||mu&&(f==='piano'||(today(k).piano||{}).done))return false;location.replace((pi?'../':'./')+'?kid='+k);return true;}
OAK.away=away;
if(PLAY){const home=()=>{const g=PLAY[1],k=new URLSearchParams(location.search).get('kid')||(g==='blocks'?'ada':/car|train|piano|tiles|heroes/.test(g)?'':saved('cadyMathMap.v1').kid);if(k)away(k);};
  home();document.addEventListener('visibilitychange',()=>{if(!document.hidden)home();});addEventListener('pageshow',e=>{if(e.persisted)home();});}
})();
