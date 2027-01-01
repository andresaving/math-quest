/* Psalter Piano: draws music with VexFlow.
   draw(el, m) where m = {grand?, clef:'treble'|'bass', ks, ts, pk (pickup, in 16ths... we use quarter*4 units),
   parts:[{notes:[[o,d,midi,finger?]], clef, stem:1|-1|0, hand:'R'|'L'}], cur:{p,i}, marks:{'p.i':'ok'|'bad'|'oct'},
   labels:bool, width} — offsets/durations are in quarter-notes*4 (sixteenths). */
(function(){
const VF=Vex.Flow;
const SHARP='C C# D D# E F F# G G# A A# B'.split(' '), FLAT='C Db D Eb E F Gb G Ab A Bb B'.split(' ');
const KEYS={0:'C',1:'G',2:'D',3:'A',4:'E',5:'B',6:'F#',7:'C#','-1':'F','-2':'Bb','-3':'Eb','-4':'Ab','-5':'Db','-6':'Gb','-7':'Cb'};
const LET='CDEFGAB';
function spell(m,ks){ // -> {letter, acc, oct}
  // spell inside the key: prefer the key's own accidentals
  const pc=((m%12)+12)%12, oct=Math.floor(m/12)-1;
  let n=(ks<0?FLAT:SHARP)[pc];
  if(ks>=6&&pc===5)return{letter:'E',acc:'#',oct};
  if(ks<=-6&&pc===11)return{letter:'C',acc:'b',oct:oct+1};
  return{letter:n[0],acc:n.slice(1),oct};
}
function vkey(m,ks){const s=spell(m,ks);return s.letter.toLowerCase()+(s.acc||'')+'/'+s.oct;}
function name(m,ks){const s=spell(m,ks);return s.letter+(s.acc==='#'?'♯':s.acc==='b'?'♭':'');}
// diatonic step number (for intervals and fingering)
function dnum(m,ks){const s=spell(m,ks);return s.oct*7+LET.indexOf(s.letter);}
const DUR={16:'w',24:'wd',12:'hd',8:'h',6:'qd',4:'q',3:'8d',2:'8',1:'16',32:'w',28:'hdd'};
function split(d){ // a duration in 16ths -> list of drawable pieces
  if(DUR[d]&&d!==32&&d!==28)return[d];
  const out=[];for(const p of[24,16,12,8,6,4,3,2,1]){while(d>=p&&!(p===24&&d<24)){out.push(p);d-=p;}}return out;
}
function measLen(ts){const[n,d]=ts.split('/').map(Number);return n*16/d;}

function draw(el,m){
  el.innerHTML='';
  const W=m.width||el.clientWidth||360, ml=measLen(m.ts||'4/4');
  const pk=((m.pk||0)%ml+ml)%ml;
  const parts=m.parts;
  if(ml>24)m.showTime=false; // unmetered hymn lines are stored as one long bar
  // measure index for an offset; measures start where (o - pk) % ml == 0
  const start=Math.min(...parts.map(p=>p.notes.length?p.notes[0][0]:0));
  const mIdx=o=>Math.floor((o-pk+ml*1000)/ml)-Math.floor((start-pk+ml*1000)/ml);
  const mStart=k=>Math.floor((start-pk+ml*1000)/ml)*ml-ml*1000+pk+k*ml;
  const nM=Math.max(1,...parts.map(p=>p.notes.length?Math.max(...p.notes.map(n=>mIdx(n[0]+n[1]-1)))+1:1),m.end!=null?mIdx(m.end-1)+1:1);
  // a line cut out of a longer tune can stop or start inside a bar: no bar line where the bar goes on, and no rest that is not in the music
  const last=Math.max(...parts.map(p=>p.notes.length?Math.max(...p.notes.map(n=>n[0]+n[1])):0)),open=!!m.more&&last<mStart(nM);
  // layout: measures per row by width
  const first=70+Math.abs(m.ks||0)*10+(m.showTime===false?0:22);
  const per=Math.max(1,Math.min(nM,Math.floor((W-first)/(m.mw||150))||1));
  const rows=Math.ceil(nM/per), grand=!!m.grand, rowH=grand?(m.labels?250:230):(m.labels?150:130);
  const r=new VF.Renderer(el,VF.Renderer.Backends.SVG);r.resize(W,rows*rowH+10);
  const ctx=r.getContext();ctx.setFont('Nunito',11);
  const noteRefs=[], carry={};
  // in a line cut out of a tune, a pickup or a short last bar takes only the room its notes need
  const tie=o=>{const t=new VF.StaveTie(o);t.render_options.cp1=13;t.render_options.cp2=17;return t;};   // an arc you can see
  const wide=k=>{if(!m.cut)return 1;const a=Math.max(mStart(k),start),b=Math.min(mStart(k)+ml,last);return Math.max(.3,Math.min(1,(b-a)/ml));};
  for(let row=0;row<rows;row++){
    const m0=row*per, m1=Math.min(nM,m0+per), y=row*rowH+(m.labels?18:8);
    const head=(row===0?first:58+Math.abs(m.ks||0)*10), each=(W-head-6)/Array.from({length:m1-m0},(_,j)=>wide(m0+j)).reduce((a,b)=>a+b,0);let at=head;
    for(let k=m0;k<m1;k++){
      const bw=each*wide(k),x=k===m0?4:at,w=k===m0?head+bw-4:bw;at+=bw;
      const staves=[];const clefs=grand?['treble','bass']:[m.clef||parts[0].clef||'treble'];
      clefs.forEach((c,ci)=>{const s=new VF.Stave(x,y+ci*95,w);
        if(k===m0){s.addClef(c);if(m.ks)s.addKeySignature(KEYS[m.ks]);if(row===0&&m.showTime!==false)s.addTimeSignature(m.ts||'4/4');}
        if(k===nM-1&&!m.more)s.setEndBarType(m.part?VF.Barline.type.DOUBLE:VF.Barline.type.END);if(k===nM-1&&open)s.setEndBarType(VF.Barline.type.NONE);
        s.setContext(ctx).draw();staves.push(s);});
      if(grand&&k===m0){new VF.StaveConnector(staves[0],staves[1]).setType('brace').setContext(ctx).draw();new VF.StaveConnector(staves[0],staves[1]).setType('singleLeft').setContext(ctx).draw();}
      if(grand&&k>m0)new VF.StaveConnector(staves[0],staves[1]).setType('singleLeft').setContext(ctx).draw();
      if(grand&&k===m1-1&&k<nM-1)new VF.StaveConnector(staves[0],staves[1]).setType('singleRight').setContext(ctx).draw();
      if(grand&&k===nM-1&&!open){new VF.StaveConnector(staves[0],staves[1]).setType(m.more?'singleRight':m.part?'thinDouble':'boldDoubleRight').setContext(ctx).draw();}
      const voices=[];const staveOf=[];
      parts.forEach((p,pi)=>{
        const si=grand?(p.clef==='bass'?1:0):0, clef=grand?(si?'bass':'treble'):(m.clef||p.clef||'treble');
        const ms=mStart(k), me=ms+ml, tick=[];let t=m.cut&&k===0?Math.max(ms,start):ms;
        p.notes.forEach((n,ni)=>{
          const[o,d,mi,fg]=n;const no=Math.max(o,ms), ne=Math.min(o+d,me);if(ne<=no)return;
          if(no>t){split(no-t).forEach(q=>tick.push({rest:true,d:q}));}
          split(ne-no).forEach((q,qi,arr)=>tick.push({d:q,mi,ni,fg:no===o&&qi===0?fg:null,tieIn:no>o||qi>0,tieOut:ne<o+d||qi<arr.length-1}));
          t=ne;});
        if(!tick.length)return;
        if(t<me&&(k<nM-1||m.fill))split(me-t).forEach(q=>tick.push({rest:true,d:q}));
        const sn=tick.map(e=>{
          const dur=DUR[e.d]||'q';
          if(e.rest){return new VF.StaveNote({clef,keys:[clef==='bass'?'d/3':'b/4'],duration:dur.replace('d','')+(dur.includes('d')?'dr':'r'),dots:dur.includes('d')?1:0});}
          const opts={clef,keys:[vkey(e.mi,m.ks||0)],duration:dur.replace(/d/g,''),dots:(dur.match(/d/g)||[]).length};
          if(p.stem)opts.stem_direction=p.stem;else opts.auto_stem=true;
          const s=new VF.StaveNote(opts);
          for(let i=0;i<opts.dots;i++)VF.Dot.buildAndAttach([s],{all:true});
          const key=pi+'.'+e.ni, mk=m.marks&&m.marks[key], cur=m.cur&&m.cur.p===pi&&m.cur.i===e.ni;
          const col=mk==='ok'?'#17a34a':mk==='bad'?'#e0412b':mk==='oct'?'#d99a00':cur?'#2563eb':null;
          if(col)s.setStyle({fillStyle:col,strokeStyle:col});
          if(e.fg&&m.fingers!==false){const a=new VF.Annotation(String(e.fg)).setFont('Nunito',13,'bold').setVerticalJustification(p.hand==='L'?VF.Annotation.VerticalJustify.BOTTOM:VF.Annotation.VerticalJustify.TOP);s.addModifier(a,0);}
          if(m.labels&&!e.tieIn){const a=new VF.Annotation(name(e.mi,m.ks||0)).setFont('Nunito',12,'bold').setVerticalJustification(p.hand==='L'?VF.Annotation.VerticalJustify.TOP:VF.Annotation.VerticalJustify.BOTTOM);s.addModifier(a,0);}
          e.sn=s;noteRefs.push({p:pi,i:e.ni,sn:s});return s;});
        const v=new VF.Voice({num_beats:ml,beat_value:16}).setMode(VF.Voice.Mode.SOFT).addTickables(sn);
        VF.Accidental.applyAccidentals([v],KEYS[m.ks||0]);
        voices.push({v,tick,si,pi});});
      if(!voices.length)continue;
      // format per stave, voices on the same stave together
      const groups={};voices.forEach(o=>(groups[o.si]=groups[o.si]||[]).push(o.v));
      const fmt=new VF.Formatter();Object.values(groups).forEach(g=>fmt.joinVoices(g));
      const avail=Math.max(40,w-(k===m0?head-4+12:24));
      fmt.format(voices.map(o=>o.v),avail);
      // beams are made before the notes are drawn, or every eighth note keeps its flag as well
      voices.forEach(o=>{let beams=[];try{beams=VF.Beam.generateBeams(o.v.getTickables(),{maintain_stem_directions:!!parts[o.pi].stem});}catch(e){}
        o.v.draw(ctx,staves[o.si]);
        const f0=o.tick[0];if(f0&&f0.tieIn&&!f0.rest&&carry[o.pi]){try{tie({first_note:carry[o.pi],last_note:f0.sn,first_indices:[0],last_indices:[0]}).setContext(ctx).draw();}catch(e){}}
        const fl=o.tick[o.tick.length-1];carry[o.pi]=fl&&fl.tieOut&&!fl.rest?fl.sn:null;
        for(let i=0;i<o.tick.length-1;i++){const a=o.tick[i],b=o.tick[i+1];if(a.tieOut&&!a.rest&&!b.rest&&b.tieIn)tie({first_note:a.sn,last_note:b.sn,first_indices:[0],last_indices:[0]}).setContext(ctx).draw();}
        beams.forEach(b=>b.setContext(ctx).draw());
      });
    }
  }
  const svg=el.querySelector('svg');if(svg){svg.setAttribute('role','img');svg.setAttribute('aria-label',m.aria||'Music');}
  return noteRefs;
}
// fingering for one melody line (Astra's rules, simplified): five-finger positions, look ahead, shift at need
function finger(notes,ks,hand){
  const dn=notes.map(n=>dnum(n[2],ks));const out=new Array(notes.length);let base=null;
  const fits=(b,i)=>dn[i]-b>=0&&dn[i]-b<=4;
  const pick=i=>{let best=null,bc=-1;for(let b=dn[i]-4;b<=dn[i];b++){let c=0;for(let j=i;j<Math.min(notes.length,i+8);j++){if(fits(b,j))c++;else break;}if(c>bc||(c===bc&&best!==null&&Math.abs(b-dn[i]+2)<Math.abs(best-dn[i]+2))){bc=c;best=b;}}return best;};
  for(let i=0;i<notes.length;i++){if(base===null||!fits(base,i))base=pick(i);const st=dn[i]-base;out[i]=hand==='L'?5-st:st+1;}
  // only print where it helps: first note, shifts, and every note when asked
  return out;
}
window.PPStaff={draw,spell,vkey,name,dnum,finger,measLen,KEYS};
})();
