'use strict';
/* Hymnal Heroes, the rules (Andres, Jan 1 2027). No screen in here, so every rule can be tested on its own.
   A song is a row of targets; a target is every note that starts at the same moment. Strikes come from the microphone or the cable and are judged by when
   the key was pressed. Two ways to play: practice waits at each target for the right keys; a scored run moves on, and 80% passes. */
(function(){
const PASS=.8,LAG=520;   // LAG: how late the microphone's answer can be
const meas=ts=>{const[n,d]=String(ts||'4/4').split('/').map(Number);return n*16/d;};
/* the hymn's own lines. Every line starts at the same place in the bar as the tune does, so no line stops in the middle of a bar that the next one finishes */
function phrases(notes,ts){const ml=meas(ts),o0=notes[0][0],beat=16/String(ts||'4/4').split('/')[1],out=[];let cur=[];
  notes.forEach((n,i)=>{cur.push(i);const next=notes[i+1];if(!next||notes.length-i-1<4||cur.length<5||(next[0]-o0)%ml)return;
    const from=notes[cur[0]][0],bars=(next[0]-from)/ml,held=next[0]-n[0]>=beat*2;if(held&&bars>=2||cur.length>=12||bars>=4){out.push(cur);cur=[];}});
  if(cur.length)out.push(cur);return out;}
/* song -> {lines:[{o0,o1,parts}],targets} for one part: S tune, B bass, SB both */
function build(song,part,nLines){const ph=phrases(song.S,song.ts),L=ph.map(ix=>[song.S[ix[0]][0],0]);const end=Math.max(...song.S.concat(song.B||[]).map(n=>n[0]+n[1]));
  L[0][0]=0;L.forEach((l,i)=>{l[1]=i+1<L.length?L[i+1][0]:end;});
  const P=[];if(part!=='B')P.push({notes:song.S,clef:'treble',hand:'R'});if(part!=='S')P.push({notes:song.B,clef:'bass',hand:'L'});
  const lines=L.slice(0,nLines||L.length).map(([o0,o1])=>({o0,o1,parts:P.map(p=>Object.assign({},p,{notes:p.notes.filter(n=>n[0]>=o0&&n[0]<o1)}))}));
  const T=[];lines.forEach((ln,li)=>ln.parts.forEach((p,pi)=>p.notes.forEach((n,ni)=>{let t=T.find(x=>x.o===n[0]);if(!t)T.push(t={o:n[0],line:li,need:[]});
    const same=t.need.find(x=>x.m===n[2]);if(same){same.also={p:pi,i:ni};return;}t.need.push({m:n[2],d:n[1],p:pi,i:ni,hand:p.hand,got:false});})));
  T.sort((a,b)=>a.o-b.o);return{lines,targets:T,end:lines[lines.length-1].o1,lo:Math.min(...T.flatMap(t=>t.need.map(n=>n.m))),hi:Math.max(...T.flatMap(t=>t.need.map(n=>n.m)))};}

/* what one strike says about a target's notes: got = the ones it played; says = 'yes' | 'no' | 'oct' | 'unclear' */
function read(st,t,ear){const open=t.need.filter(n=>!n.got),ms=t.need.map(n=>n.m);if(!open.length)return{got:[],says:'unclear'};
  const v=open.map(n=>ear.heard(st,n.m));let got=open.filter((n,i)=>v[i]==='yes');
  if(ms.length>1&&!st.virtual){const c=ear.chord(st,ms);open.forEach(n=>{if(c.each[ms.indexOf(n.m)]&&!got.includes(n))got.push(n);});}
  if(got.length)return{got,says:'yes'};
  if(t.need.some(n=>n.got&&(st.best===n.m||Math.abs(st.best-n.m)===12)))return{got,says:'unclear'};            // the other hand's note again
  return{got,says:v.every(x=>x==='no')?'no':v.includes('oct')?'oct':'unclear'};}

class Run{
  /* o: {wait, ms: one sixteenth in ms, win: how far off still counts, ear:{heard,chord,sure}, on:{hit,wrong,oct,miss,end}} */
  constructor(song,o){Object.assign(this,o);this.song=song;this.T=song.targets.map(t=>({o:t.o,line:t.line,need:t.need.map(n=>Object.assign({},n,{got:false})),state:'',wrong:0,hear:0}));this.i=0;this.t0=null;this.shift=0;this.off=[];this.heard=0;this.loose=0;this.run=0;this.best=0;this.done=false;this.last=-1e9;this.pos=-Infinity;}
  say(k,...a){if(this.on&&this.on[k])this.on[k](...a);}
  /* t0: when sixteenth 0 sounds (performance.now time) */
  begin(t0,line){this.t0=t0;this.pos=-Infinity;if(line){this.i=Math.max(0,this.T.findIndex(x=>x.line>=line));for(let k=0;k<this.i;k++)this.T[k].state='past';this.from=this.i;}}
  at(t){return this.t0+t.o*this.ms;}
  /* ---- scored ---- */
  strike(st){if(this.done||this.t0===null||!st.virtual&&this.ear.ring&&this.ear.ring(st))return;return this.wait?this.waitStrike(st):this.liveStrike(st);}
  liveStrike(st){const t=st.t-this.shift,W=this.win,near=this.T.filter(x=>x.state===''&&Math.abs(t-this.at(x))<=W);
    if(t<this.at(this.T[0])-W||t>this.at(this.T[this.T.length-1])+W)return;
    this.heard++;
    const R=near.map(x=>({x,r:read(st,x,this.ear)})),yes=R.find(y=>y.r.says==='yes');
    if(yes)return this.take(yes.x,yes.r.got,t);
    const oct=R.find(y=>y.r.says==='oct');if(oct){oct.x.oct=true;oct.x.hear++;this.say('oct',oct.x,st);return;}
    if(!this.ear.sure(st)||R.some(y=>y.r.says==='unclear')){R.forEach(y=>y.x.hear++);return;}
    // a clear wrong key. If it is only the note just played, it is that note still ringing or held: let it go
    const done=this.T.filter(x=>x.state==='ok'&&Math.abs(t-this.at(x))<1600);if(!near.length&&done.some(x=>x.need.some(n=>n.m===st.best||Math.abs(n.m-st.best)===12)))return;
    const x=near.sort((a,b)=>Math.abs(t-this.at(a))-Math.abs(t-this.at(b)))[0];if(x)x.wrong++;else this.loose++;this.streak(0);this.say('wrong',x||null,st);}
  take(x,got,t){const d=t-this.at(x);got.forEach(n=>{n.got=true;n.dt=d;});
    this.off.push(d);if(this.off.length>12)this.off.shift();if(this.off.length>=4){const s=[...this.off].sort((a,b)=>a-b),m=s[s.length>>1];this.shift=Math.max(-140,Math.min(140,this.shift+m*.35));this.off=this.off.map(v=>v-m*.35);}   // everyone's iPad and ears are a little early or late
    const full=x.need.every(n=>n.got);if(full){x.state='ok';this.streak(1);}this.say('hit',x,got,d,full);if(full)this.finish();}
  streak(up){this.run=up?this.run+1:0;this.best=Math.max(this.best,this.run);}
  tick(now){if(this.done||this.t0===null)return;if(this.wait)return this.waitTick(now);this.pos=(now-this.t0)/this.ms;
    for(const x of this.T)if(x.state===''&&now-this.shift>this.at(x)+this.win+(this.ear.cable&&this.ear.cable()?40:LAG)){const some=x.need.some(n=>n.got);
      // the microphone heard a key but could not read it: that note is left out of the score, never counted against her
      x.need.forEach(n=>{if(!n.got)n.skip=!this.cabled()&&!x.wrong&&!x.oct&&(x.hear>0||some);});
      x.state=x.need.every(n=>n.got||n.skip)?'skip':'miss';if(x.state==='miss')this.streak(0);this.say('miss',x);this.finish();}}
  cabled(){return!!(this.ear.cable&&this.ear.cable());}
  finish(){if(!this.done&&this.T.every(x=>x.state!=='')){this.done=true;this.say('end',this.score());}}
  firsts(){const P=this.T.slice(this.from||0);return{right:P.filter(x=>x.state==='ok'&&!x.wrong&&!x.oct&&!x.soft).length,of:P.length};}
  /* the line with the most trouble, or -1 */
  rough(){const c={};this.T.forEach(x=>{if(x.state==='miss'||x.wrong||this.wait&&x.oct)c[x.line]=(c[x.line]||0)+1;});const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return k===undefined?-1:+k;}
  score(){const all=this.T.flatMap(x=>x.need),right=all.filter(n=>n.got).length,skip=all.filter(n=>!n.got&&n.skip).length,
      extra=this.loose+this.T.reduce((a,x)=>a+Math.max(0,x.wrong-(x.state==='miss'?1:0)),0),of=all.length-skip+extra,pct=of?right/of:0,deaf=skip>all.length*.25;
    return{right,of,extra,skip,notes:all.length,pct,deaf,pass:!deaf&&pct>=PASS,streak:this.wait||this.loose?Math.min(this.best,this.longest()):this.longest(),late:Math.round(this.shift)};}
  /* the microphone can report a miss after the next note was already heard, so the longest run is counted again in the tune's own order */
  longest(){let b=0,c=0;this.T.forEach(x=>{if(x.state==='miss'||x.wrong)c=0;if(x.state==='ok')b=Math.max(b,++c);});return b;}
  /* leaving early: is the try still hers? yes if she could not be heard, or was passing so far */
  fair(){const P=this.T.filter(x=>x.state),all=P.flatMap(x=>x.need),right=all.filter(n=>n.got).length,skip=all.filter(n=>!n.got&&n.skip).length,
      extra=this.loose+this.T.reduce((a,x)=>a+Math.max(0,x.wrong-(x.state==='miss'?1:0)),0),of=all.length-skip+extra;
    return !this.heard||!this.cabled()&&this.heard<all.length*.15||!of||right/of>=PASS;}
  /* ---- practice: time stops at each target until its keys are played ---- */
  waitStrike(st){const x=this.T[this.i];if(!x||st.t<this.last+70)return;const r=read(st,x,this.ear);
    if(r.says==='yes'){r.got.forEach(n=>n.got=true);const full=x.need.every(n=>n.got);if(!full){x.half=st.t;x.more=0;}this.say('hit',x,r.got,0,full);if(full)this.step(st.t);return;}
    if(r.says==='oct'){x.oct=true;this.say('oct',x,st);return;}
    if(r.says==='no'&&this.ear.sure(st)){x.wrong++;this.streak(0);this.say('wrong',x,st);return;}
    if(this.cabled())return;
    if(++x.hear>=3||x.need.some(n=>n.got)&&++x.more>=2){x.soft=true;x.need.forEach(n=>n.got=true);this.say('hit',x,x.need,0,true);this.step(st.t);}}      // never let a hard-to-hear note trap her
  step(t){const x=this.T[this.i];if(!x||this.done)return;x.state=x.state||'ok';if(x.state==='ok'&&!x.wrong&&!x.soft)this.streak(1);this.last=t;this.i++;this.since=performance.now();if(this.i>=this.T.length){this.done=true;this.say('end',this.score());}}
  skip(){const x=this.T[this.i];if(!this.wait||!x)return;x.state='miss';this.say('miss',x);this.step(performance.now());}
  waitTick(now){const x=this.T[this.i],p=this.pos===-Infinity?(now-this.t0)/this.ms:this.pos,dt=Math.min(100,now-(this.was||now))/this.ms;this.was=now;if(!x)return;
    const prev=this.i?this.T[this.i-1].o:-Infinity;this.pos=Math.min(x.o,p+dt*(p<prev?4:1));if(this.pos>=x.o&&!x.reached){x.reached=now;}
    x.stuck=x.reached?now-x.reached:0;}
}
window.HHCore={PASS,LAG,build,phrases,read,Run,meas};
})();
