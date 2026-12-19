/* Psalter Piano: the ear. Listens through the mic and reports piano notes.
   A key strike shows up as NEW energy across the spectrum (spectral flux), even while earlier
   notes still ring. At each strike we compare the spectrum just after with the one just before,
   and find which pitch's harmonics grew: that is the note just played. For two to four notes at
   once, check() asks whether each expected pitch grew at the last strike. */
(function(){
const A4=440, ln2=Math.log(2);
const f2m=f=>69+12*Math.log(f/A4)/ln2, m2f=m=>A4*Math.pow(2,(m-69)/12);
const LO=33, HI=96;           // A1 .. C7

class Ear{
  constructor(){this.on=false;this.cbs=[];this.strikes=[];this.level=0;this.floor=0.003;this.last=null;this.lastOn=0;this.flux=[];this.pf=0;this.ppf=0;this.lastDelta=null;}
  onStrike(cb){this.strikes.push(cb);return()=>{this.strikes=this.strikes.filter(x=>x!==cb);};}
  onNote(cb){this.cbs.push(cb);return()=>{this.cbs=this.cbs.filter(x=>x!==cb);};}
  start(){if(this.on)return Promise.resolve(true);if(!this._p)this._p=this._start().finally(()=>{this._p=null;});return this._p;}
  async _start(){
    if(this.on)return true;
    const AC=window.AudioContext||window.webkitAudioContext;
    this.ac=this.ac||new AC();
    if(this.ac.state==='suspended')await this.ac.resume();
    this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const src=this.ac.createMediaStreamSource(this.stream);
    this.sm=this.ac.createAnalyser();this.sm.fftSize=2048;this.sm.smoothingTimeConstant=0;
    this.bg=this.ac.createAnalyser();this.bg.fftSize=8192;this.bg.smoothingTimeConstant=0;
    src.connect(this.sm);src.connect(this.bg);
    this.td=new Float32Array(this.sm.fftSize);
    this.sdb=new Float32Array(this.sm.frequencyBinCount);this.sprev=new Float32Array(this.sm.frequencyBinCount);
    this.bdb=new Float32Array(this.bg.frequencyBinCount);this.ring=[];
    this.on=true;this.pending=0;
    const tick=()=>{if(!this.on)return;try{this.step();}catch(e){console.error(e);}this.timer=setTimeout(tick,11);};tick();
    return true;
  }
  stop(){this.on=false;clearTimeout(this.timer);if(this.stream)this.stream.getTracks().forEach(t=>t.stop());this.stream=null;}
  lin(db){const o=new Float32Array(db.length);for(let i=0;i<db.length;i++)o[i]=Math.pow(10,db[i]/20);return o;}
  step(){
    const now=performance.now(), sr=this.ac.sampleRate;
    this.sm.getFloatTimeDomainData(this.td);
    let s=0;for(let i=0;i<this.td.length;i++)s+=this.td[i]*this.td[i];
    const rms=Math.sqrt(s/this.td.length);this.level=rms;
    if(rms<this.floor*2.5)this.floor=Math.max(0.0005,this.floor*0.995+rms*0.005);
    // spectral flux, 60 Hz .. 5 kHz
    this.sm.getFloatFrequencyData(this.sdb);
    const sb=sr/this.sm.fftSize, b0=Math.ceil(60/sb), b1=Math.floor(5000/sb);
    let fl=0;for(let k=b0;k<=b1;k++){const a=Math.pow(10,this.sdb[k]/20),p=Math.pow(10,this.sprev[k]/20);if(a>p)fl+=a-p;}
    this.sprev.set(this.sdb);
    const hist=this.flux.slice().sort((a,b)=>a-b), med=hist.length?hist[Math.floor(hist.length/2)]:0;
    this.flux.push(fl);if(this.flux.length>40)this.flux.shift();
    // big spectrum history (for before/after comparison)
    this.bg.getFloatFrequencyData(this.bdb);
    this.ring.push({t:now,s:this.lin(this.bdb)});while(this.ring.length&&now-this.ring[0].t>400)this.ring.shift();
    const pk=this.pf, wasPeak=pk>fl&&pk>=this.ppf;this.ppf=this.pf;this.pf=fl;
    const onset=wasPeak&&pk>Math.max(med*2.5,0.02)&&rms>Math.max(this.floor*3,0.003)&&now-this.lastOn>220;
    if(onset&&!this.pending){
      this.pending=now-11;this.prevOn=this.lastOn;this.lastOn=now;
      const pre=this.ring.filter(r=>now-r.t>=45&&now-r.t<=120);this.before=(pre[0]||this.ring[0]).s;
    }
    if(this.pending&&now-this.pending>=70){
      this.pending=0;
      const after=this.ring[this.ring.length-1].s, bin=sr/this.bg.fftSize, n=after.length;
      const d=new Float32Array(n);for(let k=0;k<n;k++){const x=after[k]-this.before[k];d[k]=x>0?x:0;}
      this.lastDelta={d,bin,t:now};
      const sc=this.scores(d,bin);
      let best=-1,bv=0;for(let m=LO;m<=HI;m++)if(sc[m]>bv){bv=sc[m];best=m;}
      // prefer the lower octave when it explains nearly as much (piano fundamentals are weak down low)
      if(best-12>=LO&&sc[best-12]>0.8*bv){best-=12;bv=sc[best];}
      // confidence against the best rival that is not an octave/twelfth relative
      const rel=new Set([best,best-12,best+12,best-24,best+24,best+19,best-19]);
      let second=0;for(let m=LO;m<=HI;m++)if(!rel.has(m)&&sc[m]>second)second=sc[m];
      const conf=second?bv/second:9;
      if(conf<1.12)this.lastOn=this.prevOn;   // a weak strike must not block the next real one
      this.recent=(this.recent||[]).filter(r=>now-r.t<1500);
      const echo=this.recent.some(r=>[12,19,24,28,31].includes(best-r.m));
      this.strikes.slice().forEach(cb=>cb({t:now,rms,best,conf,sc,top:bv,echo}));
      if(conf>=1.2)this.recent.push({m:best,t:now});
      const dup=this.last&&this.last.midi===best&&now-this.last.t<300;
      if(best>0&&bv>0&&conf>=1.2&&!dup){
        const ev={midi:best,score:bv,conf,rms,t:now};
        this.last=ev;this.cbs.slice().forEach(cb=>cb(ev));
      }
    }
  }
  peak(d,bin,f){const i=f/bin, lo=Math.max(1,Math.floor(i*Math.pow(2,-1/30))), hi=Math.min(d.length-1,Math.ceil(i*Math.pow(2,1/30)));let m=0;for(let k=lo;k<=hi;k++)if(d[k]>m)m=d[k];return m;}
  scores(d,bin){
    const sc=new Float32Array(HI+13);
    for(let m=LO;m<=HI;m++){const f=m2f(m);let s=0,miss=0;
      let p12=0,pup=0;for(let h=1;h<=6;h++){const fh=f*h;if(fh>bin*d.length*0.95)break;const p=this.peak(d,bin,fh);s+=p/Math.sqrt(h);if(h<=2){p12+=p;if(p<1e-6)miss++;}else pup=Math.max(pup,p);}
      sc[m]=miss>=2?0:s*Math.min(1,p12/(pup+1e-9));}
    return sc;
  }
  /* For grading: did this expected note sound at a strike? (octave slips count, flagged) */
  heard(st,midi){const top=st.top||1e-9,v=k=>(st.sc[k]||0)/top;
    if(st.best===midi&&st.conf>=1.03)return 'yes';
    if(!st.echo&&(st.best===midi-12||st.best===midi+12)&&st.conf>=1.03)return 'oct';
    if(st.conf>=1.2&&v(midi)>=0.85)return 'yes';
    if(st.conf>=1.8&&!st.echo)return 'no';
    return 'unclear';}
  /* Did these pitches all start at the latest strike? For two to four notes at once. */
  check(midis,maxAge=600){
    const L=this.lastDelta;if(!L||performance.now()-L.t>maxAge)return{ok:false,each:midis.map(()=>false)};
    const sc=this.scores(L.d,L.bin);let top=0;for(let m=LO;m<=HI;m++)if(sc[m]>top)top=sc[m];
    const each=midis.map(m=>{const v=sc[m]||0;const nb=Math.max(sc[m-1]||0,sc[m+1]||0);return v>top*0.12&&v>nb*1.15;});
    return{ok:each.every(Boolean),each};
  }
}
window.Ear=Ear;window.ppPitch={f2m,m2f};
})();
