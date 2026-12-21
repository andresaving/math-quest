/* OAK TREE inbox: voicemails from Professor Hoot (Andres 12/21: "their assessments should come as voicemails
   from Professor Hoot"). Messages live in data/inbox.json: {id, kid, date, title, file, secs, text}.
   Listened-to state is per device: localStorage oakInbox:heard. */
(function(){
'use strict';
const U=window.SCHOOL_APP;if(!U)return;
const {h,clear,sheet,app,KIDS}=U;
let ALL=null;
const base=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,'');
const get=()=>ALL?Promise.resolve(ALL):fetch(base+'data/inbox.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(j=>(ALL=Array.isArray(j)?j:[])).catch(()=>[]);
const heard=()=>{try{return JSON.parse(localStorage.getItem('oakInbox:heard')||'{}');}catch(e){return{};}};
const mark=id=>{const x=heard();if(x[id])return;x[id]=1;try{localStorage.setItem('oakInbox:heard',JSON.stringify(x));}catch(e){}const m=(ALL||[]).find(x=>x.id===id);if(fabN&&m&&m.kid===fabK){fabN--;if(!fabN)fabK=null;paint();}};
const mine=k=>get().then(a=>a.filter(m=>m.kid===k).sort((a,b)=>b.date.localeCompare(a.date)));
const fmt=s=>{const n=Math.round(s||0);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
const when=d=>{const t=new Date(d+'T12:00:00'),n=new Date(),diff=Math.round((new Date(n.toDateString())-new Date(t.toDateString()))/864e5);
  return diff===0?'Today':diff===1?'Yesterday':t.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});};
const PLAY='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
let cur=null;
function stopAll(){if(cur){try{cur.pause();}catch(e){}cur=null;}}
U.onClean&&U.onClean(stopAll);
function row(m,open){const a=new Audio();a.preload='none';a.src=base+m.file;
  const isNew=!heard()[m.id];
  const btn=h('button',{class:'vm-play','aria-label':'Play voicemail',html:PLAY});
  const fill=h('i'),bar=h('div',{class:'vm-bar',role:'slider',tabindex:'0','aria-label':'Seek','aria-valuemin':'0','aria-valuemax':String(m.secs||0),'aria-valuenow':'0','aria-valuetext':'0:00'},fill),time=h('span',{class:'vm-t'},fmt(m.secs||0));
  const txt=h('div',{class:'vm-text',hidden:!open},...String(m.text).split(/\n\n+/).map(p=>h('p',{},p)));
  const readBtn=h('button',{class:'vm-read','aria-expanded':String(!!open)},open?'Hide words':'Read along');
  readBtn.addEventListener('click',()=>{txt.hidden=!txt.hidden;readBtn.textContent=txt.hidden?'Read along':'Hide words';readBtn.setAttribute('aria-expanded',String(!txt.hidden));});
  const dot=isNew?h('span',{class:'vm-new'},'New'):h('span',{hidden:true});
  btn.addEventListener('click',()=>{if(window.OAKVOICE)OAKVOICE.stop();
    if(cur&&cur!==a){cur.pause();}
    if(a.paused){cur=a;a.play().catch(()=>{});}else a.pause();});
  a.addEventListener('play',()=>{btn.innerHTML=PAUSE;btn.setAttribute('aria-label','Pause');mark(m.id);dot.remove();});
  a.addEventListener('pause',()=>{btn.innerHTML=PLAY;btn.setAttribute('aria-label','Play voicemail');});
  a.addEventListener('timeupdate',()=>{const d=a.duration||m.secs||1;fill.style.width=(100*a.currentTime/d)+'%';time.textContent=fmt(a.currentTime)+' / '+fmt(d);bar.setAttribute('aria-valuemax',String(Math.round(d)));bar.setAttribute('aria-valuenow',String(Math.round(a.currentTime)));bar.setAttribute('aria-valuetext',fmt(a.currentTime));});
  a.addEventListener('ended',()=>{fill.style.width='100%';});
  bar.addEventListener('keydown',e=>{const d=a.duration||m.secs;if(!d)return;const st={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(e.key==='Home'||e.key==='End'||st){e.preventDefault();a.currentTime=e.key==='Home'?0:e.key==='End'?d:Math.max(0,Math.min(d,a.currentTime+st));}});
  bar.addEventListener('click',e=>{const r=bar.getBoundingClientRect(),d=a.duration||m.secs;if(!d)return;a.currentTime=d*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));});
  return h('article',{class:'card vm'},
    h('div',{class:'vm-head'},h('img',{class:'vm-owl',src:base+'art/owl.svg',alt:''}),
      h('div',{class:'vm-who'},h('b',{},'Professor Hoot'),h('span',{},m.title)),h('span',{class:'vm-when'},when(m.date)),dot),
    h('div',{class:'vm-player'},btn,bar,time),readBtn,txt);}
function inbox(k){stopAll();clear();app.append(sheet(k));app.querySelector('.top h1').textContent='Voicemail';
  const list=h('div',{class:'vm-list'},h('p',{class:'hint'},'Loading...'));app.append(list);
  mine(k).then(ms=>{list.innerHTML='';
    if(!ms.length){list.append(h('div',{class:'card'},h('p',{class:'q sm'},'No messages yet'),h('p',{class:'hint'},'When Professor Hoot looks over your work, he leaves you a voicemail here.')));return;}
    ms.forEach((m,i)=>list.append(row(m,false)));});}
// the card on the kid's home page
function card(k){const slot=h('div',{class:'vm-slot'});badge(null,0);
  mine(k).then(ms=>{if(!ms.length){badge(k,0);return;}const H=heard(),n=ms.filter(m=>!H[m.id]).length;
    slot.append(h('button',{class:'card vm-card'+(n?' has-new':''),on:{click:()=>inbox(k)}},
      h('img',{class:'vm-owl',src:base+'art/owl.svg',alt:''}),
      h('span',{class:'vm-who'},h('b',{},n?(n===1?'New voicemail':n+' new voicemails'):'Voicemail'),h('span',{},n?(n===1?'Professor Hoot left you a message':'Professor Hoot left you messages'):'Hear Professor Hoot\'s messages again')),
      n?h('span',{class:'vm-count','aria-hidden':'true'},String(n)):null));if(document.body.contains(slot))badge(k,n);});
  return slot;}
// red badge on Hoot's own owl button while this kid has an unheard voicemail; tapping it opens the voicemail (Andres 12/21)
let fabK=null,fabN=0;
function paint(){const f=document.querySelector('.owl-fab');if(!f)return;let b=f.querySelector('.owl-badge');
  if(f.dataset.lbl==null)f.dataset.lbl=f.getAttribute('aria-label')||'Professor Hoot';
  if(!fabN){if(b)b.remove();f.setAttribute('aria-label',f.dataset.lbl);return;}
  if(!b){b=document.createElement('span');b.className='owl-badge';b.setAttribute('aria-hidden','true');f.append(b);}
  if(b.textContent!==String(fabN))b.textContent=String(fabN);f.setAttribute('aria-label','Professor Hoot, '+fabN+' new voicemail'+(fabN>1?'s':''));
}
// owl.js asks this before opening Hoot's chat: with a voicemail waiting, the tap plays the voicemail instead
window.oakFabTap=()=>{if(fabK&&fabN&&!document.querySelector('.vm-list')){inbox(fabK);return true;}return false;};
function badge(k,n){fabK=n?k:null;fabN=n;paint();}
new MutationObserver(()=>{const f=document.querySelector('.owl-fab');if(f&&!!f.querySelector('.owl-badge')!==!!fabN)paint();}).observe(document.body,{childList:true,subtree:true});
U.inbox=inbox;U.inboxCard=card;
})();
