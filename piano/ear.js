/* Psalter Piano: the ear. Listens through the mic and reports piano notes.
   Listen is the maths (plain samples in, key strikes out, no browser needed, so it is tested on recordings).
   Ear is the iPad side: microphone, one audio context, and getting going again when iOS pauses the sound.
   Nothing in here is an absolute loudness: every test is against the room's own noise and the piano's own level.
   (Until Jan 2027 a fixed loudness gate threw away every note played at normal volume.) */
(function(){
const A4=440,f2m=f=>69+12*Math.log2(f/A4),m2f=m=>A4*Math.pow(2,(m-69)/12);
const LO=28,HI=100;                        // E1 .. E7
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(let l=2;l<=n;l<<=1){const h=l>>1,T=tw(l),C=T.c,S=T.s;for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const u=i+k,v=u+h,xr=re[v]*C[k]-im[v]*S[k],xi=re[v]*S[k]+im[v]*C[k];re[v]=re[u]-xr;im[v]=im[u]-xi;re[u]+=xr;im[u]+=xi;}}}
const TW={};function tw(l){if(TW[l])return TW[l];const h=l>>1,c=new Float64Array(h),s=new Float64Array(h);for(let k=0;k<h;k++){c[k]=Math.cos(2*Math.PI*k/l);s[k]=-Math.sin(2*Math.PI*k/l);}return TW[l]={c,s};}
const HN={};const hann=n=>{if(!HN[n]){const w=HN[n]=new Float64Array(n);for(let i=0;i<n;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/n);}return HN[n];};

class Listen{
  constructor(sr,cb){this.sr=sr;this.cb=cb||(()=>{});this.k=sr>70000?2:1;this.hop=512*this.k;this.N=2048*this.k;this.W=5120*this.k;this.Z=16384*this.k;
    this.buf=new Float32Array(1<<(16+this.k));this.n=0;this.next=this.N;this.level=0;this.noise=0;
    // bands two semitones wide, 80 Hz to 7 kHz
    this.bands=[];const bw=sr/this.N;for(let f=80;f<7000;f*=Math.pow(2,1/6)){const a=Math.max(1,Math.round(f/bw)),b=Math.max(a+1,Math.round(f*Math.pow(2,1/6)/bw));const l=this.bands[this.bands.length-1];if(!l||l[0]!==a)this.bands.push([a,b]);}
    this.floor=null;this.hist=[];this.fl=[];this.wait=[];this.last=-1e9;this.peak=0;this.frames=0;this.recent=[];}
  get(end,len,out){const M=this.buf.length-1;for(let i=0;i<len;i++){const p=end-len+i;out[i]=p<0||p<this.n-M?0:this.buf[p&M];}return out;}
  push(x){const M=this.buf.length-1;for(let i=0;i<x.length;i++){this.buf[this.n&M]=x[i];this.n++;if(this.n>=this.next){this.frame(this.next);this.next+=this.hop;}}}
  frame(end){const N=this.N,re=this.get(end,N,new Float64Array(N)),im=new Float64Array(N),w=hann(N);let s=0;for(let i=0;i<N;i++){s+=re[i]*re[i];re[i]*=w[i];}this.level=Math.sqrt(s/N);fft(re,im);
    const E=this.bands.map(([a,b])=>{let e=0;for(let k=a;k<b;k++)e+=re[k]*re[k]+im[k]*im[k];return Math.sqrt(e/(b-a))/N;});
    // the room: each band's quiet level. Falls fast, rises slowly, so a ringing piano is not taken for noise.
    if(!this.floor)this.floor=E.map(e=>e+1e-9);else E.forEach((e,i)=>{const f=this.floor[i];this.floor[i]=e<f?f+(e-f)*.12:f*(this.frames<40?1.03:1.002)+1e-10;});
    this.frames++;this.noise=Math.sqrt(this.floor.reduce((a,f)=>a+f*f,0)/this.floor.length);
    const L=E.map((e,i)=>Math.log2(1+e/(this.floor[i]*3)));this.hist.push(L);if(this.hist.length>4)this.hist.shift();
    let f=0;const P=this.hist[Math.max(0,this.hist.length-3)];if(this.hist.length>1)for(let i=0;i<L.length;i++)f+=Math.max(0,L[i]-P[i]);f/=L.length;
    this.fl.push(f);if(this.fl.length>60)this.fl.shift();
    const q=this.fl.slice().sort((a,b)=>a-b),med=q[q.length>>1],F=this.fl,n=F.length,pk=F[n-2],t=end-this.hop-N*.35;
    // a strike: a sharp rise over many bands at once, well over what this room has been doing
    if(n>6&&this.frames>12&&pk>=F[n-3]&&pk>f&&pk>Math.max(.09,med*1.35+.035,this.peak*.08)){
      const w=this.wait[this.wait.length-1];if(w&&t-w.t<.05*this.sr){if(pk>w.pk*1.5){w.t=t;w.pk=pk;}}else this.wait.push({t,pk});}
    this.peak=Math.max(pk||0,this.peak*.9985);
    while(this.wait.length&&end>=this.wait[0].t+this.W+.012*this.sr){const o=this.wait.shift();if(o.t-this.last>.1*this.sr||this.weak)this.judge(o);}
  }
  spec(end,len){const Z=this.Z,re=new Float64Array(Z),im=new Float64Array(Z),w=hann(len),x=this.get(Math.round(end),len,new Float64Array(len));for(let i=0;i<len;i++)re[i]=x[i]*w[i];fft(re,im);const o=new Float64Array(Z/2);for(let k=0;k<o.length;k++)o[k]=Math.hypot(re[k],im[k])*2/len;return o;}
  judge(o){const W=this.W,a=this.spec(o.t+.012*this.sr+W,W),b=this.spec(o.t-.004*this.sr,W),n=a.length,bin=this.sr/this.Z;
    // what is new since just before the strike; a little of the whole sound keeps repeated notes alive
    const d=new Float64Array(n),hi=Math.min(n,Math.ceil(6000/bin));let mx=0;for(let k=1;k<hi;k++){const v=Math.max(0,a[k]-b[k])+.12*a[k];d[k]=v;if(v>mx)mx=v;}
    if(!mx)return;
    // compare with the local background so hiss and echo do not count as partials, then compress
    const g=new Float64Array(n),R=Math.round(45/bin);let run=0;for(let k=0;k<hi+R;k++){run+=d[k]||0;if(k>2*R)run-=d[k-2*R-1]||0;const c=k-R;if(c>0&&c<hi)g[c]=Math.sqrt(Math.max(0,d[c]-1.15*run/(2*R+1))/mx);}
    const sc=this.scores(g,bin);let best=LO,top=0;for(let m=LO;m<=HI;m++)if(sc[m]>top){top=sc[m];best=m;}
    let second=0;for(let m=LO;m<=HI;m++)if(Math.abs(m-best)>0&&sc[m]>second&&![12,19,24,28].includes(Math.abs(m-best)))second=sc[m];
    const conf=second?top/second:9,t=o.t/this.sr;
    if(top<.5)return this.why&&this.why(o,"nopitch",top);                       // a knock, a clap, a chair: no pitch in it
    // a piano string holds its pitch; a voice slides. Measure the strongest partials early and late in the note.
    const slide=this.slide(o.t,best,g,bin);if(slide>18)return this.why&&this.why(o,"slide",slide);
    // and a strike adds sound. Echo and a ringing string wobble, but they do not add.
    const rise=this.rise(a,b,best,bin);if(rise<1.35&&o.pk<.34||rise<.7)return this.why&&this.why(o,"ring",rise);
    this.last=o.t;this.weak=conf<1.35||slide>10;this.recent=this.recent.filter(r=>t-r.t<1.5);
    const s={at:t,best,conf,sc,top,slide,rise,flux:o.pk,echo:false};this.recent.push({m:best,t});this.lastStrike=s;this.cb(s);}
  rise(a,b,m,bin){const f=m2f(m);let x=0,y=0;for(let h=1;h<=8;h++){const c=f*h*Math.sqrt(1+.0003*h*h)/bin;if(c*bin>5800)break;for(let k=Math.floor(c*.985);k<=Math.ceil(c*1.015);k++){x+=a[k]*a[k];y+=b[k]*b[k];}}return Math.sqrt(x/(y+1e-20));}
  slide(t,m,g,bin){const w=Math.round(this.W*.6),A=this.spec(t+.012*this.sr+w,w),B=this.spec(t+.012*this.sr+this.W,w),f=m2f(m),c=[];
    for(let h=1;h<=8;h++){const fh=f*h*Math.sqrt(1+.0003*h*h);if(fh<230||fh>4500)continue;const at=S=>{let b=0,v=-1;for(let k=Math.floor(fh*.965/bin);k<=Math.ceil(fh*1.035/bin);k++)if(S[k]>v){v=S[k];b=k;}const y0=Math.log(S[b-1]+1e-12),y1=Math.log(S[b]+1e-12),y2=Math.log(S[b+1]+1e-12),q=y0-2*y1+y2;return[(b+(q?(y0-y2)/(2*q):0))*bin,v];};
      const a=at(A),b=at(B);c.push([g[Math.round(fh/bin)]||0,1200*Math.abs(Math.log2(a[0]/b[0])),1200*Math.abs(Math.log2(b[0]/fh))]);}
    if(!c.length)return 0;c.sort((x,y)=>y[0]-x[0]);const d=c.slice(0,4).map(x=>Math.max(x[1],x[2]-12)).sort((x,y)=>x-y);return d[Math.min(1,d.length-1)];}
  scores(g,bin){const sc=new Float64Array(HI+14),amp=f=>{const c=f/bin,lo=Math.max(1,Math.floor(c*.9905)),hi=Math.min(g.length-2,Math.ceil(c*1.0095));let v=0;for(let k=lo;k<=hi;k++)if(g[k]>v&&g[k]>=g[k-1]&&g[k]>=g[k+1])v=g[k];return v;};
    for(let m=LO;m<=HI;m++){const f=m2f(m),H=m<48?10:m<60?8:m<72?6:4;let s=0,wt=0,odd=0,even=0,between=0;
      for(let h=1;h<=H;h++){const fh=f*h*Math.sqrt(1+.0003*h*h);if(fh>5800)break;const v=amp(fh);let w=1/Math.pow(h,.6);if(fh<150)w*=.35;s+=w*v;wt+=w;if(h%2)odd+=v;else even+=v;if(h<=4)between=Math.max(between,0,Math.min(v,amp(f*(h+.5)*Math.sqrt(1+.0003*h*h))));}
      // an octave too low: only the even partials are there. an octave too high: strong sound half way between partials
      const miss=even>0?Math.min(1,.2+(f<150?2.4:1.5)*odd/even):1;sc[m]=s/Math.sqrt(wt)*miss-.5*between;if(sc[m]<0)sc[m]=0;}
    return sc;}
  /* For grading: did this expected note sound at the strike? 'yes', 'oct' (right letter, other octave), 'no', or 'unclear' (never held against a child) */
  static heard(st,m){if(st.virtual)return st.best===m?'yes':Math.abs(st.best-m)===12?'oct':'no';
    const v=(st.sc[m]||0)/(st.top||1),up=st.best-m;if(Listen.ring(st)||st.echo&&up&&up!==12)return 'unclear';
    if(!up||v>=.9&&Math.abs(up)!==12)return 'yes';
    if(up===12&&v>=.5||up===19&&v>=.75||up===24&&v>=.7)return 'yes';   // small speakers lose the low partials, so the ear slips UP; a note really played an octave up scores under .4 here
    if(Math.abs(up)===12)return st.conf>=1.35&&!st.echo?'oct':'unclear';
    return Listen.sure(st)&&v<.7?'no':'unclear';}
  /* sure enough to call a mistake: one clear pitch that does not slide (people talk near pianos) and is not the last note still ringing */
  static sure(st){return !!st.virtual||st.conf>=1.35&&st.slide<7&&st.rise>=2.4&&!st.echo;}
  /* For two to four notes at once: each must stand out from its neighbours. */
  /* the last note still ringing, not a new press: it must never answer for the next note of the same name */
  static ring(st){return !!st.echo&&st.rise<2.4;}
  static chord(st,ms){if(Listen.ring(st))return{ok:false,each:ms.map(()=>false)};const each=ms.map(m=>{const v=st.sc[m]||0;return v>st.top*.38&&v>Math.max(st.sc[m-1]||0,st.sc[m+1]||0)*1.1;});return{ok:each.every(Boolean),each};}
}

/* ---------- the iPad side ---------- */
class Ear{
  constructor(){this.on=false;this.state='off';this.strikes=[];this.states=[];this.lastStrike=null;this.level=0;this.count=0;this.wired=false;Ear.all.push(this);
    const wake=()=>{if(this.ac&&this.ac.state!=='running'&&this.ac.state!=='closed')this.ac.resume().catch(()=>{});};
    ['pointerdown','touchend','click','keydown'].forEach(e=>document.addEventListener(e,wake,{capture:true,passive:true}));
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();if(this.on)setTimeout(()=>this.check(true),600);else if(/silent|failed/.test(this.state)){this.tries=0;this.again();}}});
    addEventListener('pagehide',()=>this.stop());}
  /* one sound system for hearing and playing: two of them fight over the iPad's microphone */
  ctx(){if(!this.ac||this.ac.state==='closed')this.ac=new(window.AudioContext||window.webkitAudioContext)();if(this.ac.state!=='running')this.ac.resume().catch(()=>{});return this.ac;}
  onStrike(cb){this.strikes.push(cb);return()=>{this.strikes=this.strikes.filter(x=>x!==cb);};}
  onState(cb){this.states.push(cb);return()=>{this.states=this.states.filter(x=>x!==cb);};}
  set(s){if(s===this.state)return;this.state=s;this.states.slice().forEach(f=>f(s));}
  start(){if(this.on)return Promise.resolve(true);if(Ear.cable.on){this.wired=true;this.set('on');return Promise.resolve(true);}if(!this.p){const p=this.p=this.open().finally(()=>{if(this.p===p)this.p=null;});}return this.p;}
  async open(){let st=null;const gen=this.gen=(this.gen||0)+1;this.set('starting');const ac=this.ctx();             // inside the tap, before anything is awaited
    try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Object.assign(new Error('no microphone here'),{name:'NotSupportedError'});
      try{if(navigator.audioSession)navigator.audioSession.type='play-and-record';}catch(e){}
      st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
      const late=()=>gen!==this.gen&&(st.getTracks().forEach(t=>t.stop()),true);if(late())return false;           // stopped or started again while the iPad was asking
      if(ac.state!=='running')await Promise.race([ac.resume().catch(()=>{}),new Promise(r=>setTimeout(r,800))]);
            const feed=x=>{if(gen!==this.gen)return;const now=performance.now();this.seen+=x.length;this.got=now;
        // the clock: when sample 0 happened. The least delayed batch is the truest, and it may drift a little.
        const o=now-this.seen/ac.sampleRate*1000;this.off=this.off===null||o<this.off||now-this.offAt>8000?(this.offAt=now,o):this.off;
        for(let i=0;i<x.length;i+=16)if(x[i]){this.sound=now;this.tries=0;this.real=true;break;}
        this.L.push(x);this.level=this.L.level;};
      let node=null;if(ac.audioWorklet&&window.AudioWorkletNode)try{if(!ac.earMod)await Promise.race([ac.earMod=ac.audioWorklet.addModule(this.worklet||'ear-worklet.js'),new Promise((r,x)=>setTimeout(()=>x(new Error('slow')),4000))]);node=new AudioWorkletNode(ac,'ear-feed',{numberOfInputs:1,numberOfOutputs:1});node.port.onmessage=e=>feed(e.data);}catch(e){ac.earMod=null;node=null;}
      if(!node){node=ac.createScriptProcessor(1024,1,1);node.onaudioprocess=e=>feed(new Float32Array(e.inputBuffer.getChannelData(0)));}
      if(late()){try{node.disconnect();}catch(e){}return false;}
      // nothing waits from here on, so an older start can never write over a newer one
      this.stream=st;const tr=st.getAudioTracks()[0];if(tr){this.mic=tr.label;tr.onended=()=>this.check(true);}
      this.src=ac.createMediaStreamSource(st);this.zero=ac.createGain();this.zero.gain.value=0;this.zero.connect(ac.destination);
      this.L=new Listen(ac.sampleRate,s=>this.hit(s));this.past=[];this.off=null;this.seen=0;this.got=performance.now();this.sound=performance.now();this.real=false;
      this.node=node;this.src.connect(node);node.connect(this.zero);this.on=true;this.set(ac.state==='running'?'on':'asleep');
      clearInterval(this.dog);this.dog=setInterval(()=>this.check(),500);return true;
    }catch(e){if(st)st.getTracks().forEach(t=>t.stop());if(gen===this.gen){this.why=e.name||String(e);this.shut();this.free();this.set(/NotAllowed|Security/.test(this.why)?'blocked':/NotSupported|NotFound/.test(this.why)?'none':'failed');}throw e;}}
  /* iOS stops the sound when the iPad sleeps, a call comes, or the app is left. Notice, and start again. */
  check(hard){if(!this.on)return;const now=performance.now(),ac=this.ac,tr=this.stream&&this.stream.getAudioTracks()[0];
    if(ac.state==='closed')return this.again();
    if(ac.state!=='running'){this.set('asleep');ac.resume().catch(()=>{});this.got=now;return;}
    if(!tr||tr.readyState==='ended'||now-this.got>1500)return this.again();
    if(now-this.sound>4000)return this.tries>1||this.state==='silent'?this.set('silent'):this.again();       // a live microphone is never perfectly silent
    if(this.real&&now-this.sound<1000)this.set('on');}
  again(){if(this.p||document.hidden)return;this.tries=(this.tries||0)+1;if(this.tries>4){this.shut();this.free();return this.set('silent');}this.set('starting');this.shut();this.start().catch(()=>{});}
  shut(){this.on=false;clearInterval(this.dog);if(this.held){clearTimeout(this.held.id);this.held=null;}try{if(this.node){this.node.disconnect();if(this.node.port)this.node.port.onmessage=null;this.node.onaudioprocess=null;}if(this.src)this.src.disconnect();if(this.zero)this.zero.disconnect();}catch(e){}
    if(this.stream)this.stream.getTracks().forEach(t=>{t.onended=null;t.stop();});this.stream=this.node=this.src=this.zero=null;this.level=0;}
  stop(){this.wired=false;this.gen=(this.gen||0)+1;this.p=null;this.shut();this.tries=0;this.free();this.set('off');}
  free(){try{if(navigator.audioSession)navigator.audioSession.type='auto';}catch(e){}}
  /* the Listen again button: a sound system that will not wake is thrown away for a new one */
  renew(){const stuck=this.ac&&this.ac.state!=='running',old=this.ac;this.stop();if(stuck){this.ac=null;try{old.close().catch(()=>{});}catch(e){}}return this.start();}
  hit(s){s.t=this.off+s.at*1000;const KIN=[0,12,19,24,28,31,34,36],weak=s.conf<1.35||s.slide>10;
    const w=this.held;if(w){clearTimeout(w.id);this.held=null;const gap=s.t-w.s.t,kin=KIN.includes(Math.abs(s.best-w.s.best))||(w.s.sc[s.best]||0)>w.s.top*.6;
      if(gap<190&&kin||gap<120&&!weak){if(weak&&s.conf<w.s.conf){s=w.s;return this.tell(s);}}                     // one press, heard twice: keep the clearer hearing
      else this.tell(w.s);}
    if((this.past||[]).some(l=>s.t-l.t<190&&l.bests.some(b=>KIN.includes(s.best-b)||s.best-b===-12)))return;
    if(weak)this.held={s,id:setTimeout(()=>{this.held=null;if(this.on)this.tell(s);},170)};else this.tell(s);}
  tell(s){// the last notes are still ringing: their octaves and overtones shimmer, and a shimmer adds little. A new key adds a lot.
    const old=this.past=(this.past||[]).filter(l=>s.t-l.t<3000);s.echo=old.some(l=>l.bests.some(b=>{const d=s.best-b;return (d===0||d===12||d===-12)&&s.rise<1.7||[19,24,28,31,34,36,38,40].includes(d)&&s.rise<9;}));
    if(!s.echo&&s.rise>=2.4)old.push({t:s.t,bests:Object.keys(s.sc).map(Number).filter(m=>s.sc[m]>=s.top*.6)});this.lastStrike=s;this.count++;this.strikes.slice().forEach(cb=>cb(s));}
  /* 0 to 1 for the little bar: how far the sound stands out of this room, not how loud it is */
  meter(){if(this.wired){const s=this.lastStrike;return s&&s.cable?Math.max(0,1-(performance.now()-s.t)/400):0;}if(!this.on||!this.L||!this.L.frames)return 0;const q=this.quiet=Math.min(this.level||1,(this.quiet||1)*1.01);return Math.max(0,Math.min(1,Math.log10((this.level+1e-9)/(q+1e-9))/2));}
  info(){return{state:this.state,why:this.why||'',rate:this.ac?this.ac.sampleRate:0,audio:this.ac?this.ac.state:'',db:this.level?Math.round(20*Math.log10(this.level)):null,quiet:this.quiet?Math.round(20*Math.log10(this.quiet)):null,heard:this.count};}
  /* the cable: the piano says exactly which key went down and when, so nothing has to be guessed */
  cable(){return!!this.wired;}
  key(m,ago){if(!this.wired)return;const sc={};sc[m]=1;const s={best:m,conf:9,sc,top:1,slide:0,rise:99,echo:false,virtual:true,cable:true,t:performance.now()-(ago||0)};this.lastStrike=s;this.count++;this.strikes.slice().forEach(cb=>cb(s));}
  plug(on){if(on){if(this.on||this.p||this.state&&this.state!=='off'){this.gen=(this.gen||0)+1;this.p=null;this.shut();this.free();this.wired=true;this.set('on');}}
    else if(this.wired){this.wired=false;this.set('starting');this.start().catch(()=>{});}}
  heard(st,m){return Listen.heard(st,m);}
  sure(st){return Listen.sure(st);}
  ring(st){return Listen.ring(st);}
  check4(st,ms){return Listen.chord(st,ms);}
}
/* what to tell a child, and what a grown-up can do about it */
Ear.words=s=>{const app=!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.oak);return({
  on:{t:'Listening',help:''},starting:{t:'Waking my ears…',help:'If the iPad asks to use the microphone, tap Allow.'},off:{t:'Not listening yet',help:'',fix:1},
  asleep:{t:'My ears fell asleep',help:'Tap anywhere on the screen to wake them.',fix:1},
  silent:{t:'I can’t hear anything',help:'Another app may be using the microphone, or a case may be covering it. Tap Listen again.',fix:1},
  blocked:{t:'The microphone is switched off',help:app?'A grown-up can turn it on: Settings, Privacy & Security, Microphone, then the switch beside OAK TREE.':'A grown-up can turn it on: Settings, Apps, Safari, Microphone, Allow.',fix:1},
  none:{t:'This screen can’t use a microphone',help:app?'A grown-up needs to update the OAK TREE app on this iPad.':'Open this page on the iPad.',fix:1},
  failed:{t:'The microphone didn’t start',help:'Tap Listen again.',fix:1}})[s]||{t:'',help:''};};
/* The OAK TREE app calls these two when a piano is plugged in with a cable: oakCable(true or false), oakKey(key, how hard, how many ms ago).
   A browser that can see the piano by itself (Chrome on the Mac) uses the same two. */
Ear.cable={on:false};Ear.all=[];
window.oakCable=on=>{on=!!on;if(Ear.cable.on===on)return;Ear.cable.on=on;Ear.all.forEach(e=>e.plug(on));};
window.oakKey=(m,vel,ago)=>{m=+m;if(!(m>=21&&m<=108)||!(+vel>0))return;if(!Ear.cable.on)window.oakCable(true);Ear.all.forEach(e=>e.key(m,Math.max(0,Math.min(500,+ago||0))));};
if(navigator.requestMIDIAccess&&navigator.permissions)navigator.permissions.query({name:'midi'}).then(p=>p.state==='granted'&&navigator.requestMIDIAccess()).then(a=>{if(!a)return;
  const wire=()=>{let n=0;a.inputs.forEach(i=>{if(i.state!=='connected')return;n++;i.onmidimessage=e=>{if((e.data[0]&0xf0)===0x90)window.oakKey(e.data[1],e.data[2],performance.now()-e.timeStamp);};});window.oakCable(n>0);};a.onstatechange=wire;wire();}).catch(()=>{});
window.Ear=Ear;
window.Listen=Listen;window.ppPitch={f2m,m2f};
})();
