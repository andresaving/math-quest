/* The End of Year Acorn Fire Sale (Andres 2026-12-27). Until December 31 every screen wears the bunting, the home screens
   get Hoot's flyer, and his TV ad plays loud when the app opens. All of it takes itself down on January 1.
   The prices themselves (2x, 4x, 8x) live in oak.js; this file is only the signs. Loads after oak.js. */
(function(){
'use strict';
const O=window.OAK;if(!O||!O.sale)return;
/* The ad is put away (Andres, Dec 28 2026: the kids kept asking to play it again). true brings it back, video and all. */
const SHOW_AD=false;
const root=document.documentElement,AD='ad/fire-sale.mp4?v=5',POSTER='ad/fire-sale.jpg',KEY='oakAd',AWAY=20*60e3;
const el=(t,c,html)=>{const e=document.createElement(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;return e;};
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- bunting, on every page ---------- */
const FLAGS=['#e3131b','#ffd400','#1450c8','#1f9a4a'];
const flags=el('div','sale-flags');flags.setAttribute('aria-hidden','true');
flags.innerHTML='<svg width="100%" height="26"><defs><pattern id="saleFlags" width="144" height="26" patternUnits="userSpaceOnUse">'+FLAGS.map((c,i)=>`<path d="M${i*36+3} 3h30l-15 21z" fill="${c}"/>`).join('')+'<path d="M0 3h144" stroke="#1a1207" stroke-width="3"/></pattern></defs><rect width="100%" height="26" fill="url(#saleFlags)"/></svg>';
function dress(){const on=O.sale();root.classList.toggle('sale',on);if(on&&!flags.isConnected&&document.body)document.body.prepend(flags);if(!on){flags.remove();document.querySelectorAll('.sale-board').forEach(b=>b.remove());if(shut)shut();}return on;}

/* an inflatable tube man: four stacked pieces, each swinging on the one below it */
const tube=(c,d)=>`<svg class="tube ${d}" viewBox="0 0 90 190" aria-hidden="true"><path d="M28 176h34l6 12H22z" fill="#2a2a2a"/><g class="t1"><path d="M32 178c-3-20-3-36 0-54h26c3 18 3 34 0 54z" fill="${c}"/><g class="t2"><path d="M32 130c-2-18-2-32 0-46h26c2 14 2 28 0 46z" fill="${c}"/>
<g class="arm a"><path d="M35 92C18 84 12 66 6 48c-2-6 5-9 8-3 6 14 14 26 27 31z" fill="${c}"/><path d="M8 48L0 36M10 46L6 32M13 45l1-13" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/></g>
<g class="arm b"><path d="M55 92c17-8 23-26 29-44 2-6-5-9-8-3-6 14-14 26-27 31z" fill="${c}"/><path d="M82 48l8-12M80 46l4-14M77 45l-1-13" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/></g>
<g class="t3"><path d="M32 90c-3-22-3-40 1-56 2-8 22-8 24 0 4 16 4 34 1 56z" fill="${c}"/><path d="M34 32L28 14M40 28L37 8M46 27V6M52 28l4-20M56 32l7-17" stroke="#ffd400" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="46" r="5.5" fill="#fff"/><circle cx="52" cy="46" r="5.5" fill="#fff"/><circle cx="40" cy="47" r="2.5" fill="#1a1207"/><circle cx="51" cy="47" r="2.5" fill="#1a1207"/><path d="M36 58q9.5 13 19 0z" fill="#1a1207"/></g></g></g></svg>`;

/* a price burst: 14 points */
const BURST=(()=>{let d='';for(let i=0;i<28;i++){const a=i*Math.PI/14-Math.PI/2,r=i%2?40:50;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1);}return d+'z';})();
const DAY=['','1st','2nd','3rd','4th'];
/* the flyer: on the picker (no k) and on each child's home */
function board(k){
  if(!dress())return null;
  const r=k?O.round(k):0,all=k?!!O.today(k)._all:false,hasPiano=!k||O.subjectsFor(k).includes('piano');
  const b=el('section','sale-board'+(k?' small':''));b.setAttribute('aria-label','Acorn Fire Sale');
  const price=n=>{const x=O.times(n),state=r>n||(r===n&&all)?'sold':r===n?'now':r+1===n&&all?'next':'';
    return `<li class="${state}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${BURST}"/></svg><b>${x}X</b><span>${DAY[n]} day${state==='now'?'<em>Now</em>':state==='sold'?'<em>Done</em>':state==='next'&&!OAK.mathFirst(k)?'<em>Open</em>':''}</span></li>`;};
  b.innerHTML=tube('#e3131b','l')+`<div class="sale-tx"><p class="sale-top">Professor Hoot\u2019s end of year</p><h2>Acorn Fire Sale</h2><p class="sale-must">All acorns must go!</p>
<ul class="sale-prices">${[2,3,4].map(price).join('')}</ul><p class="sale-fine">Finish ${hasPiano?'everything but piano':'today\u2019s school'}${k==='cady'?' and pass math':''} to open the next day, right away! Up to 4 days in one. Ends December\u00a031.</p></div>`+tube('#1450c8','r');
  if(SHOW_AD){const tv=el('button','sale-tv',`<img src="${POSTER}" alt="" width="320" height="240"><span>Watch the ad</span>`);tv.addEventListener('click',()=>play(true));
  b.querySelector('.sale-tx').after(tv);
  setTimeout(home,500);}
  return b;}

/* ---------- the TV ad ---------- */
let tv=null,wait=0,shut=null;
const seen=()=>{try{return !!sessionStorage.getItem(KEY);}catch(e){return true;}},mark=v=>{try{v?sessionStorage.setItem(KEY,'1'):sessionStorage.removeItem(KEY);}catch(e){}};
const widgetTap=()=>{try{return !!sessionStorage.getItem('oakWidget.go');}catch(e){return false;}};
const atHome=()=>!!document.querySelector('#app .sale-board');
/* once each time the app is opened, from a home screen with nothing on top; a tapped widget goes first */
function home(){clearTimeout(wait);if(!SHOW_AD)return;if(window.OAK_RELOADING){wait=setTimeout(home,300);return;}if(tv||seen()||!O.sale()||!atHome()||document.hidden)return;
  if(widgetTap()||[...document.querySelectorAll('[role=dialog],[role=alertdialog],dialog[open]')].some(d=>d.getClientRects().length)){wait=setTimeout(home,600);return;}
  play(false);}
function play(tapped){
  if(!SHOW_AD||tv||!O.sale())return;mark(true);
  try{window.OAKVOICE&&OAKVOICE.stop();}catch(e){}
  const back=document.activeElement,app=document.getElementById('app');
  tv=el('div','sale-ad');tv.setAttribute('role','dialog');tv.setAttribute('aria-modal','true');tv.setAttribute('aria-label','Professor Hoot\u2019s Acorn Fire Sale ad');
  const v=document.createElement('video');v.src=AD;v.poster=POSTER;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.volume=1;v.disablePictureInPicture=true;
  const skip=el('button','sale-skip','Skip'),loud=el('button','sale-loud','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>Tap to hear Professor Hoot!');loud.hidden=true;
  tv.append(v,loud,skip);document.body.append(tv);if(app)app.inert=true;skip.focus({preventScroll:true});
  const close=shut=()=>{if(!tv)return;shut=null;clearInterval(watch);document.removeEventListener('visibilitychange',vis);document.removeEventListener('keydown',esc);v.pause();v.removeAttribute('src');v.load();tv.remove();tv=null;if(app)app.inert=false;if(back&&back.isConnected&&back.focus)back.focus({preventScroll:true});};
  /* it never plays silent: if the browser blocks sound it waits, picture still, for one tap */
  const gate=on=>{loud.hidden=!on;skip.hidden=on;(on?loud:skip).focus({preventScroll:true});},hush=e=>{if(!tv||e.name==='AbortError')return;if(e.name==='NotAllowedError')gate(true);else close();};
  const vis=()=>{if(document.hidden)v.pause();else if(tv&&loud.hidden)v.play().catch(hush);},esc=e=>{if(e.key==='Escape')close();};
  const watch=setInterval(()=>{if(widgetTap()||!atHome()){close();if(!tapped)mark(false);}},300);
  document.addEventListener('visibilitychange',vis);document.addEventListener('keydown',esc);
  v.addEventListener('ended',close);v.addEventListener('error',()=>{if(v.getAttribute('src'))close();});
  skip.addEventListener('click',e=>{e.stopPropagation();close();});
  v.addEventListener('volumechange',()=>{if(v.muted)v.muted=false;if(v.volume<1)v.volume=1;});
  tv.addEventListener('click',()=>{if(!loud.hidden){gate(false);v.play().catch(e=>{if(e.name!=='AbortError')close();});}});
  v.muted=false;const p=v.play();if(p)p.catch(hush);}

let left=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){left=Date.now();return;}dress();if(left&&Date.now()-left>AWAY){mark(false);home();}});
dress();if(!flags.isConnected)addEventListener('DOMContentLoaded',dress);
window.SALE={board,play:()=>play(true)};
})();
