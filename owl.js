/* OAK TREE — Professor Hoot, the study owl.
   Floating owl on every kid page. Kids ask about the lesson they are on; the relay (Google Apps Script,
   which holds the Gemini key) answers in 1-3 sentences and steers off-topic chatter back to the question.
   A per-kid daily cap keeps it a study helper, not a toy. */
(function(){
'use strict';
const RELAY='https://script.google.com/macros/s/AKfycbwSovQt6RnW3McRQortqLXmyAqi48dOBlS5Zeye4PlDHuZSC62kp8-JkulTzVlmHZiq/exec';
const NAMES={cady:'Cady',ada:'Ada',soren:'Soren'},PRE={soren:1};
const CAP=15; // questions per kid per day
const kid=()=>{const k=new URLSearchParams(location.search).get('kid');return k&&Object.prototype.hasOwnProperty.call(NAMES,k)?k:null;};
const dayKey=k=>'oak_owl_'+k+'_'+new Date().toLocaleDateString('en-CA');
const used=k=>+(localStorage.getItem(dayKey(k))||0);
const bump=k=>localStorage.setItem(dayKey(k),used(k)+1);

function topic(){
  const sel=['.lesson-quiz .q','#pdisp','.qtext','.lesson .pre-read p','.lesson .read p','.lesson h2','.lesson h1','.card h1','.card h2'];
  let t='';for(const s of sel){for(const el of document.querySelectorAll(s)){if(el.offsetParent!==null&&el.textContent.trim()){t=el.textContent.trim();break;}}if(t)break;}
  const home=document.querySelector('.kids,.subjects,.today-list')&&!t;
  if(home||(!t&&/School$/.test(document.title)))return 'The school home page. No lesson is open yet, so any question about today\'s schoolwork is fine.';
  return (document.title+(t?': '+t:'')).replace(/\s+/g,' ').slice(0,300);
}
function speak(t){if(window.OAKVOICE&&OAKVOICE.speak)OAKVOICE.speak(String(t).replace(/\bAda\b/g,'Aid uh'));}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}

let root,panel,log,input,send,face,hist=[],lastTopic='',busy=false,session=0;

function build(k){
  const css=el('style');css.textContent=`
.owl-fab{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;width:68px;height:68px;border-radius:50%;border:1px solid rgba(38,59,52,.12);background:#fffaf0;box-shadow:0 4px 14px rgba(38,59,52,.16);padding:4px;cursor:pointer;transition:transform .15s ease}
body:has(.pager) .owl-fab,body:has(#next:not([hidden])) .owl-fab{bottom:calc(92px + env(safe-area-inset-bottom))}
body.owl-on{padding-bottom:calc(96px + env(safe-area-inset-bottom))}
.owl-fab:active{transform:scale(.94)}.owl-fab img{width:100%;height:100%;display:block}
.owl-fab:focus-visible,.owl-panel button:focus-visible,.owl-panel input:focus-visible{outline:3px solid #397653;outline-offset:2px}
.owl-panel{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:61;width:min(520px,calc(100vw - 20px));max-height:min(78vh,640px);display:none;flex-direction:column;background:#fffdf8;border:1px solid rgba(38,59,52,.12);border-radius:20px;box-shadow:0 12px 40px rgba(38,59,52,.22);overflow:hidden;font:16px/1.45 Figtree,system-ui,sans-serif;color:#263b34}
.owl-panel.on{display:flex;animation:owlIn .18s ease-out}
@keyframes owlIn{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){.owl-panel.on{animation:none}.owl-fab{transition:none}}
.owl-head{display:flex;align-items:center;gap:12px;padding:12px 12px 8px 14px}
.owl-head img{width:64px;height:64px;flex:none}
.owl-head b{display:block;font:600 19px/1.2 var(--book,Georgia,serif)}
.owl-head span{font-size:14px;color:#5b6b64}
.owl-x{margin-left:auto;width:44px;height:44px;border-radius:12px;border:0;background:#f1efe8;font-size:22px;line-height:1;color:#263b34;cursor:pointer}
.owl-log{flex:1;overflow-y:auto;padding:4px 14px 10px;display:flex;flex-direction:column;gap:8px;min-height:90px}
.owl-msg{max-width:86%;padding:10px 13px;border-radius:16px;font-size:17px}
.owl-msg.owl{background:#eef4ee;border-bottom-left-radius:6px;align-self:flex-start}
.owl-msg.kid{background:#f6ead2;border-bottom-right-radius:6px;align-self:flex-end}
.owl-msg.wait{color:#5b6b64}
.owl-form{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid rgba(38,59,52,.08)}
.owl-form input{flex:1;min-width:0;height:48px;border-radius:14px;border:1px solid rgba(38,59,52,.18);padding:0 14px;font:inherit;font-size:17px;background:#fff;color:#263b34}
.owl-form button{height:48px;padding:0 18px;border-radius:14px;border:0;background:#397653;color:#fff;font:600 16px Figtree,system-ui,sans-serif;cursor:pointer}
.owl-form button:disabled{opacity:.5}
.owl-hear{border:0;background:none;color:#397653;font:600 14px Figtree,system-ui,sans-serif;padding:4px 0 0;cursor:pointer;min-height:32px}`;
  if(!document.getElementById('owlcss')){css.id='owlcss';document.head.append(css);}
  root=el('button','owl-fab');root.type='button';root.setAttribute('aria-label','Ask Professor Hoot');
  const img=el('img');img.src='art/owl.svg';img.alt='';root.append(img);
  panel=el('div','owl-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Ask Professor Hoot');
  const head=el('div','owl-head');face=el('img');face.src='art/owl.svg';face.alt='';
  const t=el('div');t.append(el('b',null,'Professor Hoot'),el('span',null,PRE[k]?'Mom or Dad can type your question':'Ask me about your lesson'));
  const x=el('button','owl-x','×');x.type='button';x.setAttribute('aria-label','Close');x.onclick=close;
  head.append(face,t,x);
  log=el('div','owl-log');log.setAttribute('aria-live','polite');
  const f=el('form','owl-form');input=el('input');input.type='text';input.maxLength=300;input.autocomplete='off';
  input.placeholder=PRE[k]?'Type Soren’s question':'Type your question';input.setAttribute('aria-label','Your question');
  send=el('button',null,'Ask');send.type='submit';
  f.append(input,send);f.onsubmit=e=>{e.preventDefault();ask(k);};
  panel.append(head,log,f);
  root.onclick=()=>openP(k);
  document.body.append(root,panel);document.body.classList.add('owl-on');
}
function add(who,text,k){
  const m=el('div','owl-msg '+who,text);log.append(m);
  if(who==='owl'&&!PRE[k]){const b=el('button','owl-hear','Hear it');b.type='button';b.onclick=()=>speak(text);m.append(el('br'),b);}
  log.scrollTop=log.scrollHeight;return m;
}
function talk(on){face.src=on?'art/owl_talk.svg':'art/owl.svg';}
function openP(k){
  const tp=topic();
  if(tp!==lastTopic){session++;busy=false;send.disabled=false;hist=[];log.textContent='';lastTopic=tp;
    const hi=PRE[k]?'Hoo! Hello, Soren. What do you want to know about this lesson?':'Hoo! Hello, '+NAMES[k]+'. Stuck on something? Ask me about this lesson.';
    add('owl',hi,k);if(PRE[k]){talk(true);speak(hi);setTimeout(()=>talk(false),2500);}}
  panel.classList.add('on');root.style.display='none';
  if(!PRE[k]||matchMedia('(pointer:fine)').matches)setTimeout(()=>input.focus(),50);
}
function close(){if(!root||!panel)return;panel.classList.remove('on');root.style.display='';if(window.speechSynthesis)speechSynthesis.cancel();talk(false);root.focus();}
async function ask(k){
  const q=input.value.trim();if(!q||busy)return;
  if(used(k)>=CAP){add('kid',q,k);input.value='';const a='Hoo, that is lots of great questions for one day! Let us keep working, and you can ask Mom or Dad.';add('owl',a,k);if(PRE[k])speak(a);return;}
  add('kid',q,k);input.value='';busy=true;send.disabled=true;const my=session;
  const w=add('wait','Hmm, let me think…',k);talk(true);
  let a='';
  try{
    const r=await fetch(RELAY,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({kid:k,topic:lastTopic,q,history:hist.slice(-8)})});
    const j=await r.json();a=j.a||'';
  }catch(e){a='';}
  if(my!==session)return;
  w.remove();busy=false;send.disabled=false;
  if(!a){a='Hoo, my feathers are ruffled and I could not hear. Try again in a little bit, or ask Mom or Dad.';add('owl',a,k);talk(false);if(PRE[k])speak(a);return;}
  bump(k);hist.push({r:'kid',t:q},{r:'owl',t:a});
  add('owl',a,k);
  if(PRE[k]){speak(a);setTimeout(()=>talk(false),Math.min(9000,1200+a.length*55));}else talk(false);
}
let built=null;
function boot(){if(!document.body)return;const k=kid();if(k===built)return;
  if(root){root.remove();panel.remove();root=null;panel=null;hist=[];lastTopic='';busy=false;session++;if(window.speechSynthesis)speechSynthesis.cancel();document.body.classList.remove('owl-on');}
  if(k)build(k);built=k;}
setInterval(boot,800);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&panel.classList.contains('on'))close();});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.OAKOWL={boot};
})();
