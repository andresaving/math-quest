/* OAK TREE home-screen widgets: inside the OAK TREE iPad app (~/oaktree-app) this hands the app each child's day and her
   drawn oak, and opens the subject she taps on a widget. In a browser it does nothing. Loads after sync.js. */
(function(){
const MH=window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.oak;if(!MH)return;
const KIDS=['cady','ada','soren','agatha'],rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const light=()=>localStorage.getItem('oakSchool.theme')==='light';
function kid(k){const O=window.OAK,K=O.kidOf(O.load(),k),D=O.today(k),plan=O.subjectsFor(k),got=D=>D?plan.reduce((a,s)=>a+((D[s]&&D[s].acorns)||0),0)+(D._bonus||0):0,g=O.grown(k,K),st=O.stage(g);
  const need=O.needs(k,D);return{plan:need.filter(s=>O.SUBJ[s]).map(s=>({id:s,name:O.SUBJ[s].name,min:O.tgt(k,s).target})),done:need.filter(s=>D[s]&&D[s].done),
    round:D._round||1,today:['','~1','~2','~3'].reduce((n,x)=>n+got((K.days||{})[O.day()+x]),0),
    balance:O.balance(K),grown:g,stage:st.name,from:st.from,next:st.next,nextName:st.nextName,streak:O.streak(k),lastAll:K.lastAll||''};}
function send(){if(!window.OAK)return;const cfg=rd('oakSchool.cfg',{}),v=cfg.verse&&cfg.verse.text?cfg.verse:{ref:'Psalm 119:105',text:'Thy word is a lamp unto my feet, and a light unto my path.'};
  const kids={};KIDS.forEach(k=>{try{kids[k]=kid(k);}catch(e){}});
  try{MH.postMessage({type:'data',json:JSON.stringify({day:OAK.day(),light:light(),verse:{ref:v.ref||'',text:v.text},kids})});}catch(e){}
  if(window.SCHOOL_APP&&SCHOOL_APP.scene)trees(kids);}

/* her oak as a picture, twice: with today's acorns, and with none for the next morning */
let drawn={},chain=Promise.resolve();
function trees(kids){KIDS.forEach(k=>{const d=kids[k];if(d)[['now',d.done.length],['fresh',0]].forEach(([which,n])=>{
  const key=[d.grown,n,d.plan.length,new Date().getMonth(),light()].join();if(drawn[k+which]===key)return;drawn[k+which]=key;
  chain=chain.then(()=>draw(k,d.grown,n,d.plan.length)).then(t=>MH.postMessage(Object.assign({type:'tree',kid:k,which},t))).catch(()=>{delete drawn[k+which];});});});}
const hex=d=>'#'+[d[0],d[1],d[2]].map(x=>x.toString(16).padStart(2,'0')).join('');
async function draw(k,grown,n,total){const box=SCHOOL_APP.scene(k,grown,n,{total});box.style.cssText='position:absolute;left:-9999px;top:0;width:280px';box.setAttribute('aria-hidden','true');document.body.append(box);
  const svg=box.querySelector('svg');let s;try{svg.querySelectorAll('[fill],[stroke]').forEach(e=>{const c=getComputedStyle(e);e.setAttribute('data-f',c.fill);e.setAttribute('data-s',c.stroke);});
    svg.querySelectorAll('[data-f]').forEach(e=>{if(e.hasAttribute('fill')&&e.getAttribute('data-f')[0]==='r')e.setAttribute('fill',e.getAttribute('data-f'));if(e.hasAttribute('stroke')&&e.getAttribute('data-s')[0]==='r')e.setAttribute('stroke',e.getAttribute('data-s'));e.removeAttribute('data-f');e.removeAttribute('data-s');});
    svg.setAttribute('width',1120);svg.setAttribute('height',880);svg.removeAttribute('style');s=new XMLSerializer().serializeToString(svg);}finally{box.remove();}
  const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);});
  const c=document.createElement('canvas');c.width=1120;c.height=880;const x=c.getContext('2d');x.drawImage(im,0,0,1120,880);
  return{sky:hex(x.getImageData(560,8,1,1).data),ground:hex(x.getImageData(560,872,1,1).data),png:c.toDataURL('image/png').split(',')[1]};}

let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(send,500);};
const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&/^oakSchool\./.test(k))soon();};
addEventListener('pagehide',send);document.addEventListener('visibilitychange',()=>{if(document.hidden)send();else{soon();go();}});
if(document.readyState==='complete')soon();else addEventListener('load',soon);

/* a widget tap: open that child's subject, but only from a home screen with nothing on top, so no lesson is ever lost */
const free=()=>{const a=document.getElementById('app'),e=document.elementFromPoint(innerWidth/2,innerHeight/2);
  return !!window.SCHOOL_APP&&!!a&&!!a.querySelector('.hero-scene,.kid')&&!!e&&(a.contains(e)||e===document.body||e===document.documentElement)&&![...document.querySelectorAll('[role=dialog]')].some(d=>d.getClientRects().length);};
let w=0;function go(){clearTimeout(w);const p=JSON.parse(sessionStorage.getItem('oakWidget.go')||'null');if(!p)return;
  if(Date.now()-p.at>30e3){sessionStorage.removeItem('oakWidget.go');return;}
  if(window.OAK_RELOADING||!free()){w=setTimeout(go,400);return;}
  sessionStorage.removeItem('oakWidget.go');
  if(p.s&&OAK.subjectsFor(p.k).includes(p.s))SCHOOL_APP.open(p.k,p.s);else SCHOOL_APP.school(p.k);}
window.OAK_WIDGET_GO=(k,s)=>{if(!KIDS.includes(k))return;sessionStorage.setItem('oakWidget.go',JSON.stringify({k,s:s||'',at:Date.now()}));go();};
if(document.readyState==='complete')go();else addEventListener('load',()=>setTimeout(go,300));
})();
