/* Ortiz Academy: shared daily-rewards ledger (economy from Astra's spec, look from Gemini's).
   Subject apps call OAK.start(kid, subject) when work begins and OAK.finish(kid, subject, {pass, pct})
   each time an attempt ends.
   Per subject per day:  Complete +5 (any genuine finish) · Pass +3 (≥80% or grown-up approval, retries allowed)
                         · Prompt +2 (first attempt passed, between the floor and the target minutes).
   Day: All done +15 · 3rd day in a row +5 · 5th day in a row +10. Weekends never break a streak.
   Second day: once every subject is done, a kid may start a second school day the same date; it pays
   double (all acorns ×2, all-done bonus ×2) and never touches the streak. Day 1 is kept under 'YYYY-MM-DD~1'.
   Acorns are never taken away. Stored in localStorage 'oakSchool.v1'; Math Quest's own stats are untouched. */
(function(){
const KEY='oakSchool.v1';
const SUBJ={            // [floor, target] minutes per kid
  math:   {name:'Math',             t:{cady:[10,25],ada:[6,15],soren:[3,8]}},
  science:{name:'Science',          t:{cady:[5,15],ada:[4,12],soren:[3,8]}},
  reading:{name:'Reading',          t:{cady:[8,20],ada:[5,15],soren:[3,8]}},
  writing:{name:'Writing',          t:{cady:[8,20],ada:[5,15],soren:[3,10]}},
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
function tgt(k,sub){const t=(SUBJ[sub]&&SUBJ[sub].t[k])||[3,15];return{floor:t[0],target:t[1]};}
// Soren is learning to read (Andres 12/20): his day centres on phonics; science, history and worldview wait until he reads.
const PLAN={soren:['phonics','math','writing','bible','piano'],agatha:['sprout','bible']}; // Agatha (pre-K, 12/21): tap-and-listen lessons plus catechism
function subjectsFor(k){return kidOf(load(),k).plan||PLAN[k]||Object.keys(SUBJ).filter(s=>s!=='phonics'&&s!=='sprout');}
function start(k,sub){const s=load(),K=kidOf(s,k),D=K.days[day()]=K.days[day()]||{},r=D[sub]=D[sub]||{};
  if(!r.start||(!r.done&&Date.now()-r.start>3*3600e3))r.start=Date.now();save(s);}
/* previous school day (Mon→Fri, so weekends keep a streak) */
function prevSchoolDay(d=new Date()){const p=new Date(d);do{p.setDate(p.getDate()-1);}while(p.getDay()===0||p.getDay()===6);return day(p);}
function streak(k){const K=kidOf(load(),k);if(!K.lastAll)return 0;const n=new Date(),wd=n.getDay();
  if(wd===0||wd===6){const f=new Date(n);f.setDate(n.getDate()-(wd===6?1:2));if(K.lastAll===day(f)||K.lastAll===prevSchoolDay(f))return K.streak;return 0;}
  return(K.lastAll===day()||K.lastAll===prevSchoolDay())?K.streak:0;}
function finish(k,sub,o={}){
  const s=load(),K=kidOf(s,k),dk=day(),D=K.days[dk]=K.days[dk]||{},r=D[sub]=D[sub]||{};
  const pass=o.pass!==false,now=Date.now(),before=K.acorns,mult=(D._round||1)>1?2:1;let got=0;const out={pass,mult};
  if(!r.start)r.start=now-tgt(k,sub).target*60e3-60e3;          // opened directly, not from the school: no prompt bonus
  const mins=(now-r.start)/6e4;
  r.tries=(r.tries||0)+1;
  if(!r.done){r.done=now;r.mins=Math.round(mins*10)/10;got+=PAY.done;out.done=1;}
  if(pass&&!r.passed){r.passed=now;got+=PAY.pass;out.passed=1;
    const t=tgt(k,sub);if(r.tries===1&&mins>=t.floor&&mins<=t.target&&o.prompt!==false){r.prompt=1;got+=PAY.prompt;out.prompt=1;}}
  if(o.pct!=null)r.pct=Math.max(r.pct||0,Math.round(o.pct*100));
  got*=mult;r.acorns=(r.acorns||0)+got;
  const plan=subjectsFor(k);
  if(!D._all&&plan.every(x=>D[x]&&D[x].done)){
    D._all=1;let b=PAY.allDone;const wd=new Date().getDay();
    if(mult>1)b*=mult;
    else if(wd!==0&&wd!==6){K.streak=(K.lastAll===prevSchoolDay())?K.streak+1:1;K.lastAll=dk;K.best=Math.max(K.best||0,K.streak);   // weekend work earns the bonus but never touches the weekday streak
      const cyc=((K.streak-1)%5)+1;if(cyc===3)b+=PAY.streak3;if(cyc===5)b+=PAY.streak5;}
    D._bonus=(D._bonus||0)+b;D._allB=b;got+=b;out.allDone=b;out.streak=K.streak;}
  K.acorns+=got;save(s);
  out.acorns=got;out.total=K.acorns;const h=HEAD[k]||0;out.grew=stage(K.acorns+h).i>stage(before+h).i?stage(K.acorns+h):null;
  out.friend=FRIENDS.find(f=>before+h<f[0]&&K.acorns+h>=f[0])||null;
  if(got)try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'subjectDone',kid:k,subject:sub,mins:r.mins,pass,prompt:!!out.prompt,acorns:got,total:K.acorns,pct:r.pct==null?null:r.pct,date:new Date().toISOString()}));
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}
  return out;
}
/* second school day: only after the whole first day is done; one extra day per date */
function round(k){return today(k)._round||1;}
function canNextRound(k){const D=today(k);return !!D._all&&(D._round||1)<2;}
function nextRound(k){const s=load(),K=kidOf(s,k),dk=day(),D=K.days[dk];if(!D||!D._all||(D._round||1)>=2)return false;
  K.days[dk+'~1']=D;K.days[dk]={_round:2,_seen:0};save(s);return true;}
/* acorn shop: spending never touches K.acorns (lifetime, drives the tree) */
const back=K=>(K.bought||[]).reduce((n,b)=>n+(b.back&&!b.used?+b.cost||0:0),0);  // app time a parent said no to: worked out from the receipt, so it can never be paid back twice
function balance(K){const n=(K.acorns||0)+(K.got||0)-(K.spent||0)+back(K);return K.fines?n:Math.max(0,n);}  // only a parent's fine can take it below zero
  // got = gifts received (spendable, not tree)
function gift(from,to,n){n=Math.floor(+n||0);const s=load(),A=kidOf(s,from),B=kidOf(s,to);if(n<1||from===to||balance(A)<n)return false;
  A.spent=(A.spent||0)+n;B.got=(B.got||0)+n;const t={at:Date.now(),day:day(),from,to,n};(A.gifts=A.gifts||[]).push(t);(B.gifts=B.gifts||[]).push(t);save(s);return true;}
function awardedToday(k,why,on){const K=kidOf(load(),k),d=on||day();return (K.awards||[]).some(a=>a.why===why&&a.day===d);}
function award(k,n,why,on){const s=load(),K=kidOf(s,k),d=on||day();  // on: the day a job was done, when a parent approves it later
  if((K.awards||[]).some(a=>a.why===why&&a.day===d))return false;
  K.acorns=(K.acorns||0)+n;(K.awards=K.awards||[]).push({why,n,day:d,at:Date.now()});const D=K.days[d]=K.days[d]||{};D._bonus=(D._bonus||0)+n;save(s);return true;}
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
window.OAK={receipt,requests,round,canNextRound,nextRound,gift,award,awardedToday,balance,spend,boughtToday,HEAD,grown,dayNum,KEY,SUBJ,PAY,STAGES,FRIENDS,day,load,save,kidOf,today,tgt,start,finish,stage,friends,streak,subjectsFor,weekAcorns,prevSchoolDay};
})();
