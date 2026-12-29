/* OAK TREE — Professor Hoot, the study owl.
   A small owl the child can drag to either side of the screen.
   Tap once: speech bubbles pop up beside him. Each new bubble pushes the older ones up and blurs them.
   Tap twice (or "Past chats"): a box with every conversation from the last 14 days.
   Questions go to the relay (Google Apps Script holds the Gemini key), which answers in 1-3 sentences
   and steers off-topic chatter back to the lesson. A per-kid daily cap keeps it a study helper. */
(function(){
'use strict';
const RELAY='https://script.google.com/macros/s/AKfycbwSovQt6RnW3McRQortqLXmyAqi48dOBlS5Zeye4PlDHuZSC62kp8-JkulTzVlmHZiq/exec';
const NAMES={cady:'Cady',ada:'Ada',soren:'Soren',agatha:'Agatha'},PRE={soren:1,agatha:1};
const CAP=40, KEEP_DAYS=14, SHOW=3, FAB=64;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const kid=()=>{const k=new URLSearchParams(location.search).get('kid');return k&&own(NAMES,k)?k:null;};
const today=()=>new Date().toLocaleDateString('en-CA');
const dayKey=k=>'oak_owl_'+k+'_'+today();
const used=k=>{try{return +(localStorage.getItem(dayKey(k))||0);}catch(e){return 0;}};
const bump=k=>{try{localStorage.setItem(dayKey(k),used(k)+1);}catch(e){}};
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- 14-day conversation log, per kid ---- */
const logKey=k=>'oak_owl_log_'+k;
function readLog(k){
  let a=[];try{a=JSON.parse(localStorage.getItem(logKey(k))||'[]');}catch(e){a=[];}
  const cut=Date.now()-KEEP_DAYS*864e5;
  return Array.isArray(a)?a.filter(m=>m&&m.ts>=cut&&typeof m.t==='string'):[];
}
function saveLog(k,m){
  const a=readLog(k);a.push(m);
  try{localStorage.setItem(logKey(k),JSON.stringify(a.slice(-500)));}catch(e){}
}

/* what is on the screen right now: the page says it itself (math.html, curriculum.js), with the right answer so Hoot can coach
   toward it. The answer goes only to the helper, and leaks() keeps it out of what the child reads. */
const work=()=>{try{const w=window.OAKWORK&&window.OAKWORK();return w&&w.q?w:null;}catch(e){return null;}};
const N1='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),N10='twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const NW=new RegExp('\\b(?:'+[...N10,...N1.slice().reverse(),'hundred','thousand'].join('|')+')(?:[ -]+(?:and +)?(?:'+[...N10,...N1.slice().reverse(),'hundred','thousand'].join('|')+'))*\\b','g');
const wordNum=s=>{if(s==='one')return s;let t=0,c=0;s.split(/[ -]+/).forEach(w=>{const a=N1.indexOf(w),b=N10.indexOf(w);if(a>=0)c+=a;else if(b>=0)c+=(b+2)*10;else if(w==='hundred')c=(c||1)*100;else if(w==='thousand'){t+=(c||1)*1000;c=0;}});return String(t+c);};
const flat=t=>' '+String(t==null?'':t).toLowerCase().replace(/(\d)\s*\/\s*(\d)/g,'$1/$2').replace(NW,wordNum).replace(/(\d),(?=\d{3})/g,'$1').replace(/[^a-z0-9./]+/g,' ').replace(/[./]+(?= |$)/g,'').trim()+' ';
function leaks(a,w,said){if(!w||!w.a)return false;
  // "write 64 in words": the words are the answer
  const sp=x=>' '+String(x).toLowerCase().replace(/[^a-z]+/g,' ').trim()+' ';if(/^[a-z -]+$/i.test(w.a)&&/\d/.test(flat(w.a)))return !sp(w.q).includes(sp(w.a))&&!sp(said).includes(sp(w.a))&&sp(a).includes(sp(w.a));
  const r=flat(w.a);if(r.trim().length<1||flat(w.q).includes(r)||flat(said).includes(r))return false;
  // multiple choice: naming the choices is fine when he names more than one
  if(w.choices&&!new RegExp('(answer|right one|correct one|correct choice)( is|:| must be)? *'+r.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(flat(a))&&w.choices.filter(c=>flat(a).includes(flat(c))).length>1)return false;if(flat(a).includes(r))return true;
  const n=r.match(/\d[\d./]*/g);return !w.choices&&!!n&&n.length===1&&![w.q,said].some(x=>flat(x).includes(' '+n[0]+' '))&&flat(a).includes(' '+n[0]+' ');}
function topic(){
  const w=work();if(w)return ((w.subject?w.subject+': ':'')+w.q).replace(/\s+/g,' ').slice(0,300);
  const sel=['.lesson-quiz .q','#pdisp','.qtext','.lesson .pre-read p','.lesson .read p','.lesson h2','.lesson h1','.card h1','.card h2'];
  let t='';for(const s of sel){for(const e of document.querySelectorAll(s)){if(e.offsetParent!==null&&e.textContent.trim()){t=e.textContent.trim();break;}}if(t)break;}
  const home=document.querySelector('.kids,.subjects,.today-list')&&!t;
  if(home||(!t&&/School$/.test(document.title)))return 'The school home page. No lesson is open yet, so any question about today\'s schoolwork is fine.';
  return (document.title+(t?': '+t:'')).replace(/\s+/g,' ').slice(0,300);
}
const shortTopic=tp=>/^The school home page/.test(tp)?'School home':tp.replace(/\s*[—|-]\s*OAK TREE.*?:/,':').slice(0,70);
function speak(t){if(window.OAKVOICE&&OAKVOICE.speak)OAKVOICE.speak(String(t).replace(/\bAda\b/g,'Aid uh'));}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
const SPK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>';

const CLK='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4"/><path d="M12 7.5V12l3 2"/></svg>';
const CSS=`
.owl-fab{position:fixed;z-index:62;width:${FAB}px;height:${FAB}px;border-radius:50%;border:1px solid rgba(38,59,52,.12);background:#fffaf0;box-shadow:0 4px 14px rgba(38,59,52,.18);padding:3px;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .15s ease,left .22s ease,right .22s ease,translate .25s ease,opacity .25s ease}
.owl-fab.nudge{animation:owlCall 1.9s ease-in-out infinite;opacity:1;translate:none}
@keyframes owlCall{0%,100%{box-shadow:0 4px 14px rgba(38,59,52,.18),0 0 0 0 rgba(237,185,83,0)}45%{box-shadow:0 4px 14px rgba(38,59,52,.18),0 0 0 9px rgba(237,185,83,.6)}}
.owl-fab.tuck{opacity:.55;translate:calc(var(--tx,1) * 62%) 0}.owl-fab.tuck.l{--tx:-1}
.owl-fab.drag{cursor:grabbing;transition:none;transform:scale(1.06);box-shadow:0 10px 24px rgba(38,59,52,.24)}
.owl-fab:active:not(.drag){transform:scale(.94)}
.owl-fab img{width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}
.owl-fab:focus-visible,.owl-stage button:focus-visible,.owl-dlg button:focus-visible{outline:3px solid #397653;outline-offset:2px}
.owl-stage{position:fixed;z-index:63;left:0;right:0;bottom:0;margin:0 auto;width:min(560px,100vw);max-height:min(72vh,600px);display:none;flex-direction:column;background:#fffdf8;border-radius:22px 22px 0 0;box-shadow:0 -8px 40px rgba(38,59,52,.22);padding:0 0 calc(12px + env(safe-area-inset-bottom));font:17px/1.45 Figtree,system-ui,sans-serif;color:#263b34;animation:owlUp .24s cubic-bezier(.2,.7,.2,1)}
.owl-stage.on{display:flex}
@media (min-width:700px){.owl-stage{bottom:16px;border-radius:22px}}
body.owl-open .owl-fab{opacity:0;pointer-events:none;transform:scale(.8);visibility:hidden}
.owl-stack{display:flex;flex-direction:column;gap:10px;flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 16px}.owl-stack>:first-child{margin-top:auto}.owl-stage .owl-b{flex-shrink:0}
.owl-stage .owl-sh{flex:none}
.owl-stage .owl-ask{margin:0 12px;width:auto}
.owl-b{position:relative;max-width:92%;overflow-wrap:anywhere;padding:11px 14px;border-radius:18px;box-shadow:0 4px 16px rgba(38,59,52,.14);transition:filter .3s ease,opacity .3s ease,transform .3s ease,translate .3s ease;transform-origin:bottom}
.owl-b.owl{background:#fffdf8;border:1px solid rgba(38,59,52,.1)}
.owl-b.kid{background:#f6ead2;border:1px solid rgba(120,90,40,.12)}
.owl-b{box-shadow:none}.owl-b.owl{align-self:flex-start;background:#eef4ee;border:0;border-bottom-left-radius:6px}.owl-b.kid{align-self:flex-end;border:0;border-bottom-right-radius:6px}
.owl-b.age1{max-height:5.6em;overflow:hidden}
.owl-b.age1{transform:scale(.97)}
.owl-b.age2{display:none}
.owl-b.age1 .owl-hear,.owl-b.age2 .owl-hear{display:none}
.owl-b.gone{display:none}
.owl-b.new{animation:owlPop .26s ease-out}
@keyframes owlPop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
.owl-hear{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:#397653;font:600 14px Figtree,system-ui,sans-serif;padding:6px 0 0;cursor:pointer;min-height:32px}
.owl-dots{display:inline-flex;gap:5px;padding:4px 2px}
.owl-dots i{width:8px;height:8px;border-radius:50%;background:#8aa596;animation:owlDot 1s infinite ease-in-out}
.owl-dots i:nth-child(2){animation-delay:.15s}.owl-dots i:nth-child(3){animation-delay:.3s}
@keyframes owlDot{0%,80%,100%{opacity:.3;transform:none}40%{opacity:1;transform:translateY(-3px)}}
.owl-ask{flex:none;display:flex;align-items:center;gap:4px;width:100%;padding:6px;background:#fff;border:1px solid rgba(38,59,52,.14);border-radius:26px;box-shadow:0 6px 20px rgba(38,59,52,.16)}
.owl-ask input{flex:1;min-width:0;height:44px;border:0;background:none;padding:0 12px;font:inherit;color:#263b34}
.owl-stage .owl-ask input,.owl-stage .owl-ask input:focus,.owl-stage .owl-ask input:focus-visible{border:0!important;outline:none!important;box-shadow:none!important;background:transparent!important}
.owl-ask:focus-within{border-color:#397653;box-shadow:0 0 0 3px rgba(57,118,83,.25),0 6px 20px rgba(38,59,52,.16)}
.owl-ask button{height:44px;padding:0 18px;border-radius:22px;border:0;background:#397653;color:#fff;font:600 16px Figtree,system-ui,sans-serif;cursor:pointer}
.owl-ask button:disabled{opacity:.5}
.owl-stage .owl-past{flex:none;padding:0;box-shadow:none;width:44px;height:44px;border:0;border-radius:22px;background:none;color:#5b6b64;display:grid;place-items:center;cursor:pointer}.owl-stage .owl-past:hover{background:#f1efe8}
.owl-dlg{position:fixed;inset:0;z-index:70;display:none;align-items:flex-end;justify-content:center;background:rgba(38,59,52,.32);font:16px/1.45 Figtree,system-ui,sans-serif;color:#263b34}
.owl-dlg.on{display:flex}
.owl-sheet{width:min(560px,100vw);max-height:min(86vh,760px);display:flex;flex-direction:column;background:#fffdf8;border-radius:22px 22px 0 0;box-shadow:0 -8px 40px rgba(38,59,52,.22);padding-bottom:env(safe-area-inset-bottom);animation:owlUp .22s ease-out}
@media (min-width:700px){.owl-dlg{align-items:center}.owl-sheet{border-radius:22px}}
@keyframes owlUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.owl-sh{display:flex;align-items:center;gap:12px;padding:14px 14px 10px 16px;border-bottom:1px solid rgba(38,59,52,.08)}
.owl-sh img{width:52px;height:52px}
.owl-sh b{display:block;font:600 19px/1.2 var(--book,Georgia,serif)}
.owl-sh span{font-size:14px;color:#5b6b64}
.owl-x{margin-left:auto;width:44px;height:44px;border-radius:12px;border:0;background:#f1efe8;font-size:22px;line-height:1;color:#263b34;cursor:pointer}
.owl-hist{overflow-y:auto;padding:6px 16px 20px}
.owl-day{font:600 14px Figtree,system-ui,sans-serif;color:#5b6b64;margin:18px 0 8px}
.owl-tp{font-size:13px;color:#7a8781;margin:12px 0 6px}
.owl-row{display:flex;margin:6px 0}.owl-row.kid{justify-content:flex-end}
.owl-row div{max-width:84%;overflow-wrap:anywhere;padding:9px 13px;border-radius:16px}
.owl-row.owl div{background:#eef4ee;border-bottom-left-radius:6px}
.owl-row.kid div{background:#f6ead2;border-bottom-right-radius:6px}
.owl-empty{color:#5b6b64;padding:28px 4px;text-align:center}
@media (hover:hover) and (pointer:fine){.owl-fab:not(.drag):hover{transform:translateY(-3px) rotate(-4deg);box-shadow:0 10px 22px rgba(30,35,32,.22)}}
@media (prefers-reduced-motion:reduce){.owl-fab.nudge{animation:none;box-shadow:0 0 0 6px rgba(237,185,83,.7)}.owl-fab,.owl-b{transition:none}.owl-fab.tuck{translate:none}.owl-b.new,.owl-sheet,.owl-stage{animation:none}.owl-dots i{animation:none;opacity:.7}}`;

let ac=null,focusT=0,fab,img,stage,stack,input,send,dlg,histBox,K=null,hist=[],lastTopic='',busy=false,session=0,pos=null;

/* ---- position: side + distance from the bottom, saved per kid ---- */
const posKey=k=>'oak_owl_pos_'+k;
const minBottom=()=>(document.querySelector('.pager')||document.querySelector('#next:not([hidden])'))?92:14;
function loadPos(k){let p=null;try{p=JSON.parse(localStorage.getItem(posKey(k)));}catch(e){}return p&&(p.side==='l'||p.side==='r')&&isFinite(p.b)?p:{side:'r',b:14};}
function place(){
  if(!fab)return;
  const maxB=Math.max(14,innerHeight-FAB-14), b=Math.min(maxB,Math.max(minBottom(),pos.b));
  const edge='max(12px, env(safe-area-inset-'+(pos.side==='r'?'right':'left')+'))';
  fab.style.top='';fab.style.bottom='max('+b+'px, calc(14px + env(safe-area-inset-bottom)))';
  fab.style.left=pos.side==='l'?edge:'';fab.style.right=pos.side==='r'?edge:'';fab.classList.toggle('l',pos.side==='l');
  const vv=window.visualViewport, kb=vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0;
  stage.style.bottom=kb>0?kb+'px':'';stage.style.maxHeight=kb>0?Math.max(220,(vv.height-16))+'px':'';
}

function build(k){
  K=k;
  if(!document.getElementById('owlcss')){const s=el('style');s.id='owlcss';s.textContent=CSS;document.head.insertBefore(s,document.getElementById('dark'));}
  pos=loadPos(k);
  fab=el('button','owl-fab');fab.type='button';
  fab.setAttribute('aria-label','Professor Hoot. Tap to ask a question, tap twice for past chats. Drag to move.');
  img=el('img');img.src='art/owl.svg';img.alt='';img.draggable=false;fab.append(img);
  stage=el('div','owl-stage');stage.setAttribute('role','dialog');stage.setAttribute('aria-label','Ask Professor Hoot');
  const past=el('button','owl-past');past.type='button';past.title='Past chats';past.setAttribute('aria-label','Past chats');past.innerHTML=CLK;past.onclick=()=>{hideStage();openHist();};
  stack=el('div','owl-stack');stack.setAttribute('aria-live','polite');
  const f=el('form','owl-ask');input=el('input');input.type='text';input.maxLength=300;input.autocomplete='off';
  input.placeholder=PRE[k]?'Type Soren’s question':'Ask about your lesson';input.setAttribute('aria-label','Your question');
  send=el('button',null,'Ask');send.type='submit';f.append(past,input,send);
  f.onsubmit=e=>{e.preventDefault();ask(k);};
  const sh2=el('div','owl-sh'),si=el('img');si.src='art/owl.svg';si.alt='';const st2=el('div');st2.append(el('b',null,'Professor Hoot'),el('span',null,'Ask about this lesson'));const x2=el('button','owl-x','×');x2.type='button';x2.setAttribute('aria-label','Close');x2.onclick=()=>{hideStage();fab.focus();};sh2.append(si,st2,x2);stage.append(sh2,stack,f);
  dlg=el('div','owl-dlg');dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Past chats with Professor Hoot');
  const sh=el('div','owl-sheet'),hd=el('div','owl-sh'),fi=el('img');fi.src='art/owl.svg';fi.alt='';
  const tt=el('div');tt.append(el('b',null,'Past chats'),el('span',null,'Your questions from the last two weeks'));
  const x=el('button','owl-x','×');x.type='button';x.setAttribute('aria-label','Close');x.onclick=closeHist;
  hd.append(fi,tt,x);histBox=el('div','owl-hist');sh.append(hd,histBox);dlg.append(sh);
  dlg.addEventListener('click',e=>{if(e.target===dlg)closeHist();});
  document.body.append(stage,fab,dlg);document.body.classList.add('owl-on');
  wire();place();
}

/* ---- tap / double tap / drag on the owl ---- */
function wire(){
  let down=null,drag=false,timer=0;
  ac=new AbortController();const sig={signal:ac.signal};
  // owl lane: tuck to the edge while the page scrolls so he never sits on a row being read
  let tuckT=0;const untuck=()=>{clearTimeout(tuckT);if(fab)fab.classList.remove('tuck');};ac.signal.addEventListener('abort',()=>clearTimeout(tuckT));fab.addEventListener('pointerdown',untuck,sig);addEventListener('scroll',()=>{if(!fab||fab.classList.contains('drag')||(stage&&stage.classList.contains('on')))return;fab.classList.add('tuck');clearTimeout(tuckT);tuckT=setTimeout(()=>fab&&fab.classList.remove('tuck'),900);},{passive:true,signal:ac.signal});
  fab.addEventListener('pointerdown',e=>{if(e.button||down)return;down={x:e.clientX,y:e.clientY,id:e.pointerId};drag=false;fab.setPointerCapture(e.pointerId);});
  fab.addEventListener('pointermove',e=>{
    if(!down||e.pointerId!==down.id)return;
    if(!drag&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){drag=true;clearTimeout(timer);timer=0;fab.classList.add('drag');hideStage();}
    if(drag){
      const x=Math.min(innerWidth-FAB-4,Math.max(4,e.clientX-FAB/2)),y=Math.min(innerHeight-FAB-4,Math.max(4,e.clientY-FAB/2));
      fab.style.right='';fab.style.bottom='';fab.style.left=x+'px';fab.style.top=y+'px';
    }
  });
  const up=e=>{
    if(!down||e.pointerId!==down.id)return;down=null;
    if(drag){
      drag=false;fab.classList.remove('drag');
      const r=fab.getBoundingClientRect();
      pos={side:r.left+FAB/2<innerWidth/2?'l':'r',b:Math.round(innerHeight-r.bottom)};
      try{localStorage.setItem(posKey(K),JSON.stringify(pos));}catch(err){}
      place();return;
    }
    if(e.type==='pointercancel')return;
    if(timer){clearTimeout(timer);timer=0;hideStage();openHist();return;}   // second tap inside the window
    timer=setTimeout(()=>{timer=0;if(calling){calm();if(!stage.classList.contains('on'))showStage();return;}if(window.oakFabTap&&!stage.classList.contains('on')&&window.oakFabTap())return;stage.classList.contains('on')?hideStage():showStage();},300);
  };
  fab.addEventListener('pointerup',up);fab.addEventListener('pointercancel',up);
  fab.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(calling){calm();showStage();return;}if(window.oakFabTap&&!stage.classList.contains('on')&&window.oakFabTap())return;stage.classList.contains('on')?hideStage():showStage();}});
  fab.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerdown',e=>{if(stage&&stage.classList.contains('on')&&!stage.contains(e.target)&&!fab.contains(e.target))hideStage();},sig);
  addEventListener('resize',place,sig);
  if(window.visualViewport){visualViewport.addEventListener('resize',place,sig);visualViewport.addEventListener('scroll',place,sig);}
}

/* ---- bubbles ---- */
function ageBubbles(){
  const bs=[...stack.children].reverse();
  bs.forEach((b,i)=>{b.classList.toggle('age1',i===1);b.classList.toggle('age2',i===2);b.classList.toggle('gone',i>=2);});
  while(stack.children.length>8)stack.firstChild.remove();
}
function bubble(who,text,k){
  // FLIP: the older bubbles glide up instead of jumping
  const before=new Map([...stack.children].map(b=>[b,b.getBoundingClientRect().top]));
  const b=el('div','owl-b new '+who);
  if(who==='wait'){b.className='owl-b new owl';const d=el('span','owl-dots');d.append(el('i'),el('i'),el('i'));d.setAttribute('aria-label','Professor Hoot is thinking');b.append(d);}
  else{b.append(document.createTextNode(text));
    if(who==='owl'&&!PRE[k]){const h=el('button','owl-hear');h.type='button';h.innerHTML=SPK+'<span>Hear it</span>';h.onclick=()=>speak(text);b.append(el('br'),h);}}
  stack.append(b);ageBubbles();
  if(!reduce())before.forEach((top,n)=>{const dy=top-n.getBoundingClientRect().top;if(dy){n.style.transition='none';n.style.translate='0 '+dy+'px';
    requestAnimationFrame(()=>{n.style.transition='';n.style.translate='0 0';});}});
  setTimeout(()=>b.classList.remove('new'),300);
  return b;
}
function talk(on){if(img)img.src=on?'art/owl_talk.svg':'art/owl.svg';}
/* the child is struggling: Hoot blinks to say "ask me" (Andres 2026-12-28). Quiet: no sound, no box, 20 seconds, at most once every 40. */
let calling=0,callT=0,eyeT=0,lastCall=0;
function calm(){if(!calling)return;calling=0;clearTimeout(callT);clearInterval(eyeT);if(fab){fab.classList.remove('nudge');fab.setAttribute('aria-label',fab.dataset.was||'Professor Hoot');}if(img)img.src='art/owl.svg';}
function nudge(){if(!fab||!K||PRE[K]||calling||stage.classList.contains('on')||Date.now()-lastCall<40e3)return false;
  calling=1;lastCall=Date.now();fab.dataset.was=fab.getAttribute('aria-label')||'';fab.setAttribute('aria-label','Need help? Ask Professor Hoot');fab.classList.remove('tuck');fab.classList.add('nudge');
  const eye=()=>{if(!calling||!img)return;img.src='art/owl_blink.svg';setTimeout(()=>{if(img&&calling)img.src='art/owl.svg';},190);};if(!reduce()){eye();eyeT=setInterval(eye,1900);}
  callT=setTimeout(calm,20e3);return true;}
/* sitting on one question for a long time counts as struggling too */
let idleQ='',idleAt=0;
function idle(){const w=!PRE[K]&&work(),busyNow=document.visibilityState!=='visible';if(!w||busyNow){idleQ='';return;}
  if(w.q!==idleQ){idleQ=w.q;idleAt=Date.now();return;}if(Date.now()-idleAt>(w.idle||75e3)){idleAt=Date.now()+6e4;nudge();}}
/* "I'm stuck": Hoot opens and starts coaching at once */
function help(){if(!fab||PRE[K])return false;calm();showStage();if(busy)return true;input.value='I am stuck. How do I start?';ask(K);return true;}
function showStage(){
  const k=K,tp=topic();calm();
  if(tp!==lastTopic){session++;busy=false;send.disabled=false;hist=[];stack.textContent='';lastTopic=tp;
    const hi=PRE[k]?'Hoo! Hello, Soren. What do you want to know about this lesson?':'Hoo! Hello, '+NAMES[k]+'. '+(work()?'Tell me what you tried, and we will work it out together.':'Stuck on something? Ask me about this lesson.');
    fab.classList.remove('tuck');stage.classList.add('on');document.body.classList.add('owl-open');place();bubble('owl',hi,k);
    if(PRE[k]){talk(true);speak(hi);setTimeout(()=>talk(false),2500);}}
  else{fab.classList.remove('tuck');stage.classList.add('on');document.body.classList.add('owl-open');place();}
  if(!PRE[k]||matchMedia('(pointer:fine)').matches){clearTimeout(focusT);focusT=setTimeout(()=>{if(stage&&stage.classList.contains('on'))input.focus();},50);}
}
function hideStage(){clearTimeout(focusT);if(!stage||!stage.classList.contains('on'))return;stage.classList.remove('on');document.body.classList.remove('owl-open');if(window.speechSynthesis)speechSynthesis.cancel();talk(false);}

/* ---- history box ---- */
function dayLabel(ts){
  const d=new Date(ts),t=new Date();t.setHours(0,0,0,0);const dd=new Date(d);dd.setHours(0,0,0,0);
  const n=Math.round((t-dd)/864e5);
  return n===0?'Today':n===1?'Yesterday':d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
}
function openHist(){
  const a=readLog(K);histBox.textContent='';
  if(!a.length)histBox.append(el('p','owl-empty','No chats yet. Tap Hoot once to ask about your lesson.'));
  let day='',tp='';
  a.forEach(m=>{
    const dl=dayLabel(m.ts);if(dl!==day){day=dl;tp='';histBox.append(el('div','owl-day',dl));}
    if(m.tp&&m.tp!==tp){tp=m.tp;histBox.append(el('div','owl-tp',m.tp));}
    const r=el('div','owl-row '+(m.r==='owl'?'owl':'kid'));r.append(el('div',null,m.t));histBox.append(r);
  });
  dlg.classList.add('on');histBox.scrollTop=histBox.scrollHeight;
  setTimeout(()=>dlg.querySelector('.owl-x').focus(),30);
}
function closeHist(){if(dlg&&dlg.classList.contains('on')){dlg.classList.remove('on');fab.focus();}}

async function ask(k){
  const q=input.value.trim();if(!q||busy)return;
  const tp=shortTopic(lastTopic),my=session;
  bubble('kid',q,k);input.value='';saveLog(k,{ts:Date.now(),tp,r:'kid',t:q});
  if(used(k)>=CAP){const a='Hoo, that is lots of great questions for one day! Let us keep working, and you can ask Mom or Dad.';bubble('owl',a,k);if(PRE[k])speak(a);return;}
  busy=true;send.disabled=true;
  const w=bubble('wait','',k);talk(true);
  let a='';
  const w0=work(),cut=(t,n)=>String(t==null?'':t).slice(0,n);
  const info=w0?{subject:cut(w0.subject,80),q:cut(w0.q,600),a:cut(w0.a,200),steps:cut(w0.sol,700),hint:cut(w0.hint,300),tried:cut(w0.tried,100),choices:(w0.choices||[]).slice(0,6).map(c=>cut(c,160)),about:cut(w0.about,1500)}:null;
  let held=false;
  const call=async(more='')=>{held=false;const body=JSON.stringify({kid:k,topic:lastTopic,work:info,q:q+more,history:hist.slice(-8)});const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
    try{const r=await fetch(RELAY,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body,signal:c.signal});const j=await r.json();held=!!j.held;return j.a||'';}
    catch(e){return '';}finally{clearTimeout(t);}};
  a=await call();
  if(!a&&my===session)a=await call();   // the model sometimes stalls; one quiet retry
  // Google's safety filter now and then holds back a reply to plain schoolwork; the same words pass on another try. Something truly unsafe is held every time.
  for(let i=0;i<2&&a&&held&&w0&&my===session;i++){const b=await call();if(b)a=b;else{held=true;break;}}
  const parent=held&&!!w0;if(parent)a='';
  // he may never hand over the answer: ask again for a hint only, then fall back to the lesson's own hint
  if(a&&leaks(a,w0,q)&&my===session){a=await call(' (Give me only a hint or the first step. Do not say the answer.)');if(held||leaks(a,w0,q))a='';}
  if(!a&&w0)a=w0.hint&&!leaks(w0.hint,w0,q)?'Here is a hint. '+String(w0.hint).replace(/<[^>]+>/g,''):w0.choices?'Read the question again slowly. Cross out the choices you know are wrong. What is left?':'Read the problem again slowly. What do you know, and what are you trying to find? Write that much on your paper first.';
  if(parent)a='Hoo, that is a great one to ask Mom or Dad. '+a;
  if(my!==session||!stack)return;
  w.remove();busy=false;send.disabled=false;
  if(!a){a='Hoo, my feathers are ruffled and I could not hear. Try again in a little bit, or ask Mom or Dad.';bubble('owl',a,k);talk(false);if(PRE[k])speak(a);return;}
  bump(k);hist.push({r:'kid',t:q},{r:'owl',t:a});saveLog(k,{ts:Date.now(),tp,r:'owl',t:a});
  bubble('owl',a,k);
  if(PRE[k]){speak(a);setTimeout(()=>talk(false),Math.min(9000,1200+a.length*55));}else talk(false);
}

let built=null,lastMin=null;
function boot(){
  if(!document.body)return;
  const k=kid();
  if(k!==built){
    if(fab){if(ac)ac.abort();fab.remove();stage.remove();dlg.remove();fab=stage=dlg=stack=null;hist=[];lastTopic='';busy=false;session++;
      if(window.speechSynthesis)speechSynthesis.cancel();document.body.classList.remove('owl-on','owl-open');}
    if(k)build(k);built=k;lastMin=null;
  }
  if(fab){idle();const m=minBottom();if(m!==lastMin){lastMin=m;place();}}   // lift above the lesson pager when one appears
}
setInterval(boot,800);
document.addEventListener('keydown',e=>{if(e.key==='Tab'&&dlg&&dlg.classList.contains('on')){e.preventDefault();dlg.querySelector('.owl-x').focus();return;}if(e.key!=='Escape')return;if(dlg&&dlg.classList.contains('on'))closeHist();else if(stage&&stage.classList.contains('on')){hideStage();fab.focus();}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.OAKOWL={boot,nudge,help,leaks};
})();
