/* OAK TREE acorn shop. Design + motion: ChatGPT (Astra) spec "astra_shop_motion.md", 2026-12-19.
   A grown-up approves each buy; approval prints a paper ticket; a grown-up punches it when it's used.
   Spending lowers "to spend" only. The tree grows from lifetime acorns and never reacts to spending.
   Rewards are Andres's picks. Grown-ups change prices / hide rewards in Settings. */
(function(){
'use strict';
const U=window.SCHOOL_APP,{h,clear,sheet,say,holdBtn,pwBtn,app,KIDS,ACORN,C,saveC}=U;
const ART={ // flat icons in the tree's palette, 64x64
 photobooth:'<rect x="6" y="18" width="52" height="36" rx="8" fill="#e9523f"/><path d="M22 18l4-7h12l4 7z" fill="#b93a2b"/><circle cx="32" cy="36" r="13" fill="#fff"/><circle cx="32" cy="36" r="8" fill="#2fb7e8"/><circle cx="29" cy="33" r="2.5" fill="#fff"/><circle cx="50" cy="26" r="3" fill="#ffd98a"/>',
 garageband:'<path d="M40 14L56 6l3 5-15 9z" fill="#995735"/><path d="M37 17l7 7-12 13-5-5z" fill="#995735"/><path d="M12 32c6-6 12-2 15 1s8 9 2 17-17 8-22 3-3-15 5-21z" fill="#ffb72b"/><circle cx="22" cy="43" r="5" fill="#5b331a"/>',
 freeform:'<rect x="6" y="10" width="52" height="44" rx="6" fill="#fff"/><rect x="12" y="17" width="16" height="14" rx="3" fill="#ffd98a"/><circle cx="44" cy="24" r="8" fill="#2fb7e8"/><path d="M12 45c6-10 11 6 18-2s12-4 20-1" stroke="#e9523f" stroke-width="4" fill="none" stroke-linecap="round"/>',
 swift:'<rect x="6" y="6" width="52" height="52" rx="13" fill="#ff6b4a"/><path d="M25 22L15 32l10 10M39 22l10 10-10 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 loft:'<path d="M6 58V26L32 8l26 18v32z" fill="#ffd98a"/><path d="M2 28L32 6l30 22" stroke="#995735" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="16" y="34" width="10" height="16" rx="1" fill="#2fb7e8"/><rect x="28" y="38" width="8" height="12" rx="1" fill="#e9523f"/><rect x="38" y="32" width="9" height="18" rx="1" fill="#61ae60"/><path d="M12 52h40" stroke="#995735" stroke-width="4" stroke-linecap="round"/>',
 bed:'<rect x="6" y="22" width="10" height="34" rx="3" fill="#995735"/><rect x="14" y="34" width="44" height="14" rx="4" fill="#2fb7e8"/><rect x="18" y="28" width="14" height="9" rx="4" fill="#fff"/><path d="M14 48h44v8" stroke="#995735" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M44 10l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffb72b"/>',
 sofa:'<rect x="10" y="20" width="44" height="20" rx="8" fill="#7c3aed"/><rect x="4" y="32" width="56" height="16" rx="6" fill="#9b67f2"/><rect x="2" y="28" width="12" height="20" rx="6" fill="#7c3aed"/><rect x="50" y="28" width="12" height="20" rx="6" fill="#7c3aed"/><path d="M10 48v6M54 48v6" stroke="#5b331a" stroke-width="4" stroke-linecap="round"/>',
 table:'<rect x="4" y="24" width="56" height="7" rx="3" fill="#bc7642"/><path d="M10 31v24M54 31v24" stroke="#995735" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="18" r="6" fill="#fff" stroke="#e3d3ad" stroke-width="2"/><circle cx="42" cy="18" r="6" fill="#fff" stroke="#e3d3ad" stroke-width="2"/><path d="M32 8v14" stroke="#ffb72b" stroke-width="3" stroke-linecap="round"/><path d="M32 4q3 3 0 5q-3-2 0-5" fill="#ff6b4a"/>',
 vacuum:'<path d="M40 6l-8 38" stroke="#14204a" stroke-width="5" stroke-linecap="round"/><rect x="34" y="4" width="14" height="8" rx="4" fill="#e9523f"/><rect x="20" y="36" width="22" height="16" rx="6" fill="#e9523f"/><rect x="10" y="50" width="30" height="7" rx="3" fill="#14204a"/><path d="M50 52h4M48 46h6M50 40h4" stroke="#c9b8a0" stroke-width="3" stroke-linecap="round"/>',
 broom:'<path d="M46 4L28 36" stroke="#995735" stroke-width="5" stroke-linecap="round"/><path d="M22 32l14 8-6 18-22-12z" fill="#ffb72b"/><path d="M14 46l12 7M18 40l12 7" stroke="#c98a1a" stroke-width="2.5"/><circle cx="48" cy="54" r="2.5" fill="#c9b8a0"/><circle cx="56" cy="48" r="2" fill="#c9b8a0"/>',
 laundry:'<path d="M8 26h48l-6 30H14z" fill="#bc7642"/><path d="M10 34h44M12 44h40" stroke="#995735" stroke-width="2"/><path d="M14 26c2-10 8-14 14-12 2-6 12-6 14 0 6-2 10 4 8 12" fill="#cdeefe"/><path d="M24 20h10" stroke="#2fb7e8" stroke-width="3" stroke-linecap="round"/>',
 tub:'<path d="M14 30V14a6 6 0 0 1 12 0" stroke="#9aa4b8" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="4" y="30" width="56" height="7" rx="3" fill="#dfe6f2"/><path d="M8 37h48l-4 14a6 6 0 0 1-6 4H18a6 6 0 0 1-6-4z" fill="#fff" stroke="#c9d3e3" stroke-width="2"/><circle cx="40" cy="22" r="4" fill="#bfe3f7"/><circle cx="48" cy="16" r="3" fill="#bfe3f7"/><circle cx="34" cy="14" r="2.5" fill="#bfe3f7"/><path d="M18 55l-3 5M46 55l3 5" stroke="#9aa4b8" stroke-width="3" stroke-linecap="round"/>',
 drawers:'<rect x="8" y="8" width="48" height="50" rx="5" fill="#bc7642"/><rect x="13" y="13" width="38" height="12" rx="3" fill="#df9b58"/><rect x="13" y="28" width="38" height="12" rx="3" fill="#df9b58"/><rect x="13" y="43" width="38" height="11" rx="3" fill="#df9b58"/><circle cx="32" cy="19" r="2.5" fill="#5b331a"/><circle cx="32" cy="34" r="2.5" fill="#5b331a"/><circle cx="32" cy="48.5" r="2.5" fill="#5b331a"/><path d="M18 13c2-6 8-6 10 0" fill="#ff9fbf"/>',
 earn:'<circle cx="32" cy="32" r="26" fill="#61ae60"/><g transform="translate(32 34) scale(1.3)"><ellipse cx="0" cy="3" rx="8" ry="10" fill="#d9822b"/><path d="M-10-2Q0-13 10-2Q10 2 0 2Q-10 2-10-2z" fill="#57331a"/></g><path d="M48 12v12M42 18h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
 late:'<circle cx="30" cy="34" r="22" fill="#14204a"/><circle cx="30" cy="34" r="17" fill="#fff6e3"/><path d="M30 34V22M30 34l8 5" stroke="#14204a" stroke-width="4" stroke-linecap="round"/><path d="M48 6a9 9 0 1 0 10 11 7 7 0 0 1-10-11z" fill="#ffd25a"/><circle cx="12" cy="10" r="2" fill="#ffd25a"/>',
 game:'<rect x="6" y="20" width="26" height="26" rx="6" fill="#fff" stroke="#ff6b4a" stroke-width="3" transform="rotate(-12 19 33)"/><circle cx="14" cy="28" r="2.6" fill="#ff6b4a"/><circle cx="24" cy="36" r="2.6" fill="#ff6b4a"/><circle cx="19" cy="32" r="2.6" fill="#ff6b4a"/><rect x="34" y="14" width="22" height="32" rx="4" fill="#2fb7e8"/><rect x="38" y="18" width="14" height="24" rx="2" fill="#fff"/><path d="M45 23l4 7-4 7-4-7z" fill="#e9523f"/>',
 car:'<path d="M8 40l6-14h36l6 14v8H8z" fill="#e9523f"/><path d="M18 28h28l4 10H14z" fill="#cdeefe"/><circle cx="19" cy="48" r="6" fill="#14204a"/><circle cx="45" cy="48" r="6" fill="#14204a"/><path d="M40 6v14a4 4 0 1 1-2-3V9l12-3v11a4 4 0 1 1-2-3V6z" fill="#7c3aed"/>',
 dinner:'<circle cx="32" cy="36" r="22" fill="#fff" stroke="#e3d3ad" stroke-width="3"/><circle cx="32" cy="36" r="14" fill="#ffd98a"/><circle cx="27" cy="33" r="5" fill="#fff"/><circle cx="27" cy="33" r="2.5" fill="#ffb72b"/><path d="M33 40c3-6 8-6 10-2" stroke="#e9523f" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M6 12v14M3 12v8a3 3 0 0 0 6 0v-8M58 12c-4 2-4 10 0 12v14" stroke="#995735" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
 bake:'<path d="M12 30h40l-4 24H16z" fill="#bc7642"/><path d="M12 30h40" stroke="#7a4325" stroke-width="3"/><path d="M14 30c0-12 8-16 18-16s18 4 18 16" fill="#df9b58"/><circle cx="24" cy="22" r="2.5" fill="#5b331a"/><circle cx="34" cy="19" r="2.5" fill="#5b331a"/><circle cx="41" cy="25" r="2.5" fill="#5b331a"/><path d="M26 4q4 4 0 8M36 4q4 4 0 8" stroke="#c9b8a0" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
 fort:'<path d="M4 56L32 12l28 44z" fill="#7c3aed"/><path d="M32 12L18 56h28z" fill="#9b67f2"/><path d="M24 56q8-14 16 0" fill="#14204a"/><path d="M12 44l8-3M44 41l8 3M18 32l6-2" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="10" r="3" fill="#ffd25a"/>',
 bike:'<circle cx="16" cy="42" r="11" fill="none" stroke="#14204a" stroke-width="4"/><circle cx="48" cy="42" r="11" fill="none" stroke="#14204a" stroke-width="4"/><path d="M16 42l10-18h16l6 18M26 24l8 18 8-18M38 18h8" stroke="#2fb7e8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M22 18h8" stroke="#14204a" stroke-width="4" stroke-linecap="round"/>',
 stars:'<rect x="2" y="2" width="60" height="60" rx="14" fill="#14204a"/><path d="M20 12l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd25a"/><circle cx="44" cy="16" r="2" fill="#fff"/><circle cx="52" cy="30" r="1.6" fill="#fff"/><circle cx="36" cy="28" r="1.4" fill="#fff"/><path d="M8 52l14-10 10 6 10-12 14 16z" fill="#39845c"/><path d="M40 46l8-4 2 4-8 4z" fill="#995735"/>',
 donut:'<circle cx="32" cy="34" r="22" fill="#df9b58"/><circle cx="32" cy="32" r="19" fill="#ff9fbf"/><circle cx="32" cy="32" r="7" fill="#fff6e3"/><path d="M20 22l3 2M40 20l-2 3M45 34l-3 1M22 40l2-3M34 46l-1-3M28 18l1 3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M42 26l2 2M18 30l3 0" stroke="#2fb7e8" stroke-width="2.5" stroke-linecap="round"/>',
 camp:'<rect x="2" y="44" width="60" height="16" rx="4" fill="#61ae60"/><path d="M8 48L28 14l20 34z" fill="#ff6b4a"/><path d="M28 14l-6 34h12z" fill="#c84f40"/><path d="M50 48l4-8 4 8" fill="#ffb72b"/><path d="M52 44l2-4 2 4" fill="#ffe08a"/><circle cx="50" cy="10" r="5" fill="#ffd25a"/>',
 give:'<path d="M32 54C14 42 6 32 6 22a12 12 0 0 1 26-6 12 12 0 0 1 26 6c0 10-8 20-26 32z" fill="#ff6b4a"/><g transform="translate(32 30) scale(.9)"><ellipse cx="0" cy="3" rx="8" ry="10" fill="#d9822b"/><path d="M-10-2Q0-13 10-2Q10 2 0 2Q-10 2-10-2z" fill="#57331a"/></g>',
 teach:'<rect x="6" y="8" width="52" height="34" rx="4" fill="#39845c" stroke="#995735" stroke-width="4"/><path d="M14 20h18M14 28h26" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M42 18l4 4 7-8" stroke="#ffd25a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 42l-6 16M44 42l6 16" stroke="#995735" stroke-width="4" stroke-linecap="round"/>',
 switch:'<rect x="6" y="18" width="52" height="30" rx="10" fill="#14204a"/><rect x="6" y="18" width="13" height="30" rx="6" fill="#2fb7e8"/><rect x="45" y="18" width="13" height="30" rx="6" fill="#ff6b4a"/><rect x="21" y="22" width="22" height="22" rx="3" fill="#cdeefe"/><circle cx="12.5" cy="27" r="2.5" fill="#14204a"/><circle cx="51.5" cy="38" r="2.5" fill="#14204a"/><path d="M28 30l7 3-7 3z" fill="#14204a"/>',
 backyard:'<rect x="4" y="44" width="56" height="14" rx="4" fill="#61ae60"/><circle cx="48" cy="14" r="7" fill="#ffd25a"/><path d="M22 44V30" stroke="#995735" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="22" r="13" fill="#39845c"/><circle cx="16" cy="18" r="6" fill="#61ae60"/><circle cx="44" cy="41" r="7" fill="#ff6b4a"/><path d="M38 41h12M44 35v12" stroke="#fff" stroke-width="1.6" opacity=".7"/>',
 nochores:'<rect x="14" y="40" width="30" height="16" rx="5" fill="#2fb7e8"/><path d="M24 40l6-30" stroke="#bc7642" stroke-width="4" stroke-linecap="round"/><path d="M14 46h30" stroke="#fff" stroke-width="2" opacity=".5"/><circle cx="46" cy="18" r="13" fill="#fff" stroke="#ff6b4a" stroke-width="4"/><path d="M37 27l18-18" stroke="#ff6b4a" stroke-width="4"/>',
 friday:'<rect x="8" y="16" width="48" height="34" rx="6" fill="#14204a"/><rect x="13" y="21" width="38" height="24" rx="3" fill="#7c3aed"/><path d="M28 27l10 6-10 6z" fill="#ffd25a"/><path d="M20 56h24" stroke="#14204a" stroke-width="4" stroke-linecap="round"/><path d="M8 16l8-8h8l-8 8M24 16l8-8h8l-8 8M40 16l8-8h8" fill="#ffd25a"/>',
 movie:'<path d="M14 26h36l-5 32H19z" fill="#fff"/><path d="M14 26h36l-5 32H19z" fill="none" stroke="#ff6b4a" stroke-width="3"/><path d="M23 26l2 32M32 26v32M41 26l-2 32" stroke="#ff6b4a" stroke-width="4"/><circle cx="20" cy="22" r="7" fill="#fff6e3"/><circle cx="31" cy="18" r="8" fill="#fff6e3"/><circle cx="42" cy="21" r="7" fill="#fff6e3"/><circle cx="26" cy="13" r="5" fill="#ffe08a"/><circle cx="37" cy="12" r="5" fill="#fff6e3"/>',
 icecream:'<path d="M20 30h24l-12 28z" fill="#df9b58"/><path d="M24 34l14 8M40 34l-14 10" stroke="#bc7642" stroke-width="1.6"/><circle cx="25" cy="24" r="9" fill="#ff9fbf"/><circle cx="39" cy="24" r="9" fill="#fff6e3"/><circle cx="32" cy="15" r="9" fill="#8a5a3c"/><circle cx="32" cy="6" r="3.5" fill="#ff3b4a"/><path d="M22 20l2 1M38 19l2 2M29 13l2 1" stroke="#ffd25a" stroke-width="2" stroke-linecap="round"/>',
 froyo:'<path d="M16 34h32l-4 24H20z" fill="#2fb7e8"/><path d="M16 34h32" stroke="#14204a" stroke-width="2"/><path d="M18 34c0-8 6-10 10-10 0-6 4-10 8-10 1 4 6 5 6 11 4 0 6 4 5 9z" fill="#fff"/><path d="M20 34c2-4 8-5 12-4" stroke="#e6e1f5" stroke-width="2" fill="none"/><circle cx="26" cy="27" r="2.5" fill="#ff3b4a"/><circle cx="38" cy="25" r="2.5" fill="#61ae60"/><circle cx="33" cy="20" r="2.5" fill="#ffb72b"/><path d="M30 44h4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 offering:'<path d="M12 28L32 10l20 18v28H12z" fill="#fff6e3"/><path d="M12 28L32 10l20 18" fill="none" stroke="#b45309" stroke-width="4" stroke-linejoin="round"/><path d="M32 2v12M27 6h10" stroke="#b45309" stroke-width="3" stroke-linecap="round"/><path d="M27 56V44a5 5 0 0 1 10 0v12" fill="#b45309"/><rect x="18" y="32" width="6" height="8" rx="3" fill="#2fb7e8"/><rect x="40" y="32" width="6" height="8" rx="3" fill="#2fb7e8"/>'
};
const art=(id,cls='')=>h('span',{class:'r-art '+cls,html:`<svg viewBox="0 0 64 64" aria-hidden="true">${ART[id]||ART.backyard}</svg>`});
const REWARDS=[ // Andres's picks, 2026-12-19 (KEEP list; car music = maybe, starts hidden)
 // 2026-12-24 Andres: 15 minutes of an app. Bought without a parent; the receipt is what a parent checks before saying yes to the iPad's request. Hidden until a parent turns each on, once the iPads allow the app.
 {id:'photobooth',app:1,g:0,n:'Photo Booth',d:'15 minutes, once a day',p:325,cap:1,maybe:1},
 {id:'garageband',app:1,g:0,n:'GarageBand',d:'15 minutes, once a day',p:325,cap:1,maybe:1},
 {id:'freeform',app:1,g:0,n:'Freeform',d:'15 minutes, once a day',p:325,cap:1,maybe:1},
 {id:'swift',app:1,g:0,n:'Swift Playgrounds',d:'15 minutes, once a day',p:325,cap:1,maybe:1},
 {id:'switch',g:1,n:'Nintendo Switch',d:'15 minutes',p:325,cap:4},
 {id:'backyard',g:1,n:'Backyard playtime',d:'30 minutes outside',p:300},
 {id:'late',g:1,n:'Stay up 15 minutes late',d:'Once a night',p:350,cap:1},
 {id:'game',g:1,n:'Pick the family game',d:'Tonight\'s board or card game',p:350},
 {id:'car',g:1,n:'Pick the car music',d:'DJ for the next drive',p:250,maybe:1},
 {id:'nochores',g:2,n:'No chores today',d:'A day off from your chores',p:800,cap:1},
 {id:'friday',g:2,n:'Pick the Friday movie',d:'From the grown-up list',p:950},
 {id:'dinner',g:2,n:'Pick dinner',d:'Or breakfast for dinner!',p:800},
 {id:'bake',g:2,n:'Bake with Mom',d:'Cookies, muffins, you pick',p:700},
 {id:'fort',g:2,n:'Blanket fort night',d:'Build it and sleep in it',p:950},
 {id:'bike',g:2,n:'Bike ride or park with Dad',d:'Just you and Dad',p:800},
 {id:'movie',g:3,n:'Movie night',d:'Extra movie night, with popcorn',p:1450},
 {id:'icecream',g:3,n:'Ice cream station date',d:'Toppings bar with Mom or Dad',p:1700},
 {id:'stars',g:3,n:'Stargazing with Dad',d:'Up late under the stars',p:1700},
 {id:'donut',g:3,n:'Donut or breakfast date',d:'Out with Mom or Dad',p:1700},
 {id:'camp',g:3,n:'Backyard campout',d:'Tent, flashlights, sleep outside',p:1950},
 {id:'froyo',g:3,n:'Frozen yogurt date',d:'Out for froyo, the fancy date',p:2450}
];
// 2026-12-20 Andres: prices x5. Grown-up overrides saved before then scale once too.
if(!C.shopX5){if(C.shop)for(const id in C.shop)C.shop[id]=Math.round(C.shop[id]*5);C.shopX5=1;saveC();}
// 2026-12-23 Andres: every shop price +200. Grown-up overrides go up once too; what jobs pay is unchanged.
if(!C.shopP200){if(C.shop)for(const id in C.shop)C.shop[id]=(+C.shop[id]||0)+200;C.shopP200=1;saveC();}
const GROUPS={0:'App time on your iPad',1:'Today',2:'This week',3:'Big dates'};
const price=r=>{const o=(C.shop||{})[r.id];return o!=null&&o>=0?o:r.p;};
const hidden=r=>{const o=(C.shopOff||{})[r.id];return o==null?!!r.maybe:!!o;};
const live=()=>REWARDS.filter(r=>!hidden(r));
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const kidK=k=>OAK.kidOf(OAK.load(),k);
const unused=K=>(K.bought||[]).filter(b=>!b.used&&!b.back);
const liveFor=k=>live().filter(r=>!r.app||!KIDS[k].pre);   // app time is for the big girls' own iPads
const tone=(...a)=>{try{U.tone&&U.tone(...a);}catch(e){}};
const acornN=n=>h('span',{class:'r-p'+(n<0?' owed':'')},h('span',{html:ACORN}),String(n));

/* The basket (Andres 2026-12-24): finished jobs and rewards wait here, on this device, so one parent PIN covers all of them.
   Nothing is earned or spent until a parent approves. A job keeps the day it was done. */
const BK='oakSchool.basket';
const bAll=()=>{try{return JSON.parse(localStorage.getItem(BK))||{};}catch(e){return {};}};
const bSave=(k,L)=>{const a=bAll();a[k]=L;try{localStorage.setItem(BK,JSON.stringify(a));return true;}catch(e){return false;}};
/* what is in it, with today's names and prices; anything already approved elsewhere drops out */
function local(k){const L=bAll()[k],jobs=[],buys=[];(Array.isArray(L)?L:[]).forEach(x=>{
    if(x.job){const j=JOBS.find(j=>j.id===x.job);if(j&&!jOff(j)&&!jDone(k,j,x.day))jobs.push({x,n:j.n,art:j.art||j.id,v:jPrice(j)});}
    else{const r=REWARDS.find(r=>r.id===x.buy);if(r&&!r.app&&!hidden(r))buys.push({x,r,n:r.n,art:r.id,v:-price(r)});}});return [...jobs,...buys];}
/* lessons she has passed wait in her school record, so any synced device can approve them */
const subArt=s=>h('span',{class:'r-art sub'},U.SUBART[s]?h('img',{src:'art/sub_'+s+'.'+U.SUBART[s],alt:'',width:'44',height:'44'}):h('span',{html:'<svg viewBox="0 0 48 48" aria-hidden="true">'+(U.ICON[s]||'')+'</svg>'}));
const LOOK={phonics:'Ask to hear a few words',writing:'Look at the worksheet',bible:'Hear the verse and catechism',reading:'Ask about the chapter'};
const ofDay=(t,d)=>d.slice(0,10)===OAK.day()?t:t+' · '+new Date(d.slice(0,10)+'T12:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const lessons=k=>OAK.waiting(k).map(w=>w.all?{x:{all:1,day:w.day,at:0},n:'Finished every subject',sub:ofDay('Bonus',w.day),v:w.n}
  :{x:{les:w.sub,day:w.day,at:w.at},n:OAK.SUBJ[w.sub].name,sub:ofDay([w.pct!=null?w.pct+'%':'Not scored. '+(LOOK[w.sub]||'Ask to see it'),w.note==='book'?'says the whole book is finished':w.note==='told'?KIDS[k].pre||w.say?'':'self-marked':w.note==='app'?'read in the app, no book':'',w.sub==='bible'&&w.pct!=null?'hear them say it':''].filter(Boolean).join(', '),w.day),say:w.say,early:w.early,v:w.n});
const basket=k=>[...lessons(k),...local(k)];
const same=(x,y)=>y.at===x.at&&y.job===x.job&&y.buy===x.buy&&y.les===x.les&&y.all===x.all&&(!x.at||y.at)&&(x.day===y.day||!(x.les||x.all));
const count=B=>B.filter(i=>!i.x.all).length||(B.length?1:0);
const bPut=(k,x)=>bSave(k,[...local(k).map(i=>i.x),Object.assign({day:OAK.day(),at:Date.now()},x)]);
const bDrop=(k,xs)=>bSave(k,local(k).map(i=>i.x).filter(x=>!xs.some(y=>same(x,y))));
const bSum=L=>L.reduce((n,i)=>n+i.v,0);

function header(k,K){
  return h('div',{class:'shop-bal'},
    h('div',{class:'bal-spend'},h('span',{class:'lbl'},'To spend'),h('b',{class:'shop-balance'+(OAK.balance(K)<0?' owed':'')},h('span',{html:ACORN}),(()=>{const n=OAK.balance(K),el=h('span',{},String(n));queueMicrotask(()=>{if(el.isConnected)OakMotion.counter(k,n,el);});return el;})())),
    h('div',{class:'bal-life'},h('span',{class:'lbl'},'Your tree'),h('b',{},OAK.stage(OAK.grown(k,K)).name)));
}
function tabs(k,on){
  const n=unused(kidK(k)).length,b=count(basket(k));
  return h('div',{class:'shop-tabs',role:'tablist'},
    h('button',{class:on==='shop'?'on':'',role:'tab','aria-selected':String(on==='shop'),on:{click:()=>shop(k)}},'Shop'),
    h('button',{class:on==='earn'?'on':'',role:'tab','aria-selected':String(on==='earn'),on:{click:()=>jobs(k)}},'Earn'),
    h('button',{class:on==='basket'?'on':'',role:'tab','aria-selected':String(on==='basket'),on:{click:()=>basketPage(k)}},'Basket',b?h('span',{class:'tix-n'},String(b)):null),
    h('button',{class:on==='tix'?'on':'',role:'tab','aria-selected':String(on==='tix'),on:{click:()=>tickets(k)}},'Tickets',n?h('span',{class:'tix-n'},String(n)):null));
}
function frame(k,title){clear();const top=sheet(k);top.querySelector('h1').textContent=title;app.classList.add('shop');app.append(top);return top;}

function shopBtn(k){
  const K=kidK(k),bal=OAK.balance(K),cheap=Math.min(...liveFor(k).map(price)),n=unused(K).length,w=count(basket(k));
  return h('button',{class:'shop-btn',on:{click:()=>shop(k)}},
    h('span',{class:'shop-ic',html:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 20h36l-3 22H9z" fill="#bc7642"/><path d="M4 12h40l-2 8H6z" fill="#ff6b4a"/><path d="M4 12h8l-1 8H6zM20 12h8v8h-8zM36 12h8l-2 8h-5z" fill="#fff6e3"/><rect x="19" y="27" width="10" height="15" rx="2" fill="#7a4325"/><rect x="11" y="26" width="6" height="6" rx="1.5" fill="#cdeefe"/><rect x="31" y="26" width="6" height="6" rx="1.5" fill="#cdeefe"/></svg>'}),
    h('span',{class:'tx'},h('b',{},'Acorn Shop'),h('span',{class:'blurb'},w?w+' waiting for Mom or Dad':n?n+' ticket'+(n>1?'s':'')+' to use':bal>=cheap?'You can get a reward!':'Save up for a reward')),
    acornN(bal));
}

function shop(k){
  if(OAK.focus(k))return U.school(k);   // her path: the shop waits for school
  const K=kidK(k),bal=OAK.balance(K);frame(k,'Acorn Shop');
  const wrap=h('div'),top=h('div');
  const draw=()=>{const B=basket(k),free=bal+bSum(B);let grid=null,lastG=-1;wrap.textContent='';top.replaceChildren(tabs(k,'shop'));
    liveFor(k).forEach((r,i)=>{if(r.g!==lastG){lastG=r.g;wrap.append(h('p',{class:'shop-h'},GROUPS[r.g]));grid=h('div',{class:'shop-grid'});wrap.append(grid);}
      const p=price(r),have=r.app?bal:free,inB=B.filter(x=>x.r===r).length,used=(r.cap?OAK.boughtToday(k,r.id):0)+inB,capped=r.cap&&used>=r.cap,can=have>=p&&!capped,put=inB&&!(r.cap>1&&can);
      const tap=()=>{if(put)return basketPage(k);if(!can){say(k,capped?'All used up today. More tomorrow!':'Keep saving! '+(p-have)+' more acorns.');return tone(330,0,.12,'sine',.05);}
        if(r.app)return review(k,r,p);if(!bPut(k,{buy:r.id}))return say(k,'That did not save. Tell Mom or Dad.');tone(523,0,.15,'triangle',.08);tone(659,.08,.2,'triangle',.08);say(k,r.n+' is in your basket.');
        draw();wrap.classList.add('still');const b=wrap.querySelector('[data-id="'+r.id+'"]');if(b)b.focus({preventScroll:true});};
      const card=h('div',{class:'reward'+(can||inB?'':capped?' capped':' saving'),style:'--i:'+i},art(r.id),
        h('div',{class:'r-tx'},h('b',{},r.n),h('span',{},r.d)),
        r.cap>1?h('div',{class:'blocks','aria-label':(r.cap-used)+' of '+r.cap+' left today'},...Array.from({length:r.cap},(_,j)=>h('i',{class:j<used?'got':''}))):null,
        !can&&!capped&&!inB?h('div',{class:'jar'},h('i',{style:'width:'+Math.max(0,Math.round(have/p*100))+'%'})):null,
        h('div',{class:'r-foot'},acornN(p),
          h('button',{class:'get'+(put?' in':can?'':' off'),'data-id':r.id,'aria-disabled':can||put?null:'true',on:{click:tap}},
            put?'In basket':capped?'Done today':can?(inB?'Add another':'Get it'):(p-have)+' to go')));
      grid.append(card);});};
  draw();app.append(header(k,K),top,h('div',{class:'shop-extra one'},giveCard(k,bal)),wrap,h('p',{class:'note'},'Spending acorns never shrinks your tree.'));
  say(k,bal<0?'Acorn shop! You owe '+(-bal)+' acorns. Earn them back first.':'Acorn shop! You have '+bal+' acorns to spend.');
}
/* One look, one PIN: a parent takes out what isn't so, then approves the rest. */
function basketPage(k){
  const bal=OAK.balance(kidK(k)),B=basket(k),les=bSum(B.filter(i=>i.x.les||i.x.all)),earn=bSum(B.filter(i=>i.x.job)),cost=-bSum(B.filter(i=>i.x.buy)),after=bal+les+earn-cost,short=cost&&after<0,N=count(B);frame(k,'Acorn Shop');
  const back=i=>U.parentGate(()=>{OAK.sendBack(k,i.x.day,i.x.les,i.x.at);basketPage(k);},'Send '+i.n+' back');
  const row=i=>h('div',{class:'bk-row'},i.art?art(i.art):i.x.les?subArt(i.x.les):h('span',{class:'r-art sub',html:ACORN}),h('span',{class:'bk-n'},h('b',{},i.n),i.sub?h('span',{},i.sub,i.early?h('span',{class:'bk-early'},h('b',{},'Finished early: '+Math.floor(i.early.m)+' of '+i.early.g+' minutes'),i.early.why?h('q',{class:'bk-say'},i.early.why):null):null,i.say?h('q',{class:'bk-say'},i.say):null):i.x.job?h('span',{},i.x.day===OAK.day()?'Job':'Job, '+new Date(i.x.day+'T12:00').toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})):h('span',{},i.r.d)),
    h('span',{class:'bk-v'+(i.v>0?' up':'')},(i.v>0?'+':'−')+Math.abs(i.v)),
    i.x.all?h('span',{class:'bk-x none'}):i.x.les?h('button',{class:'bk-x','aria-label':'Send back '+i.n,on:{click:()=>back(i)}},'×'):h('button',{class:'bk-x','aria-label':'Take out '+i.n,on:{click:()=>{bDrop(k,[i.x]);basketPage(k);}}},'×'));
  app.append(header(k,kidK(k)),OAK.focus(k)?'':tabs(k,'basket'));
  if(!N){app.append(h('div',{class:'card',style:'text-align:center'},h('p',{class:'hint'},'Your basket is empty. Passed lessons, finished jobs and rewards you pick wait here for Mom or Dad.')));return say(k,'Your basket is empty.');}
  app.append(h('div',{class:'card bk'},...B.map(row),
    h('div',{class:'math'},h('span',{},'You have'),acornN(bal),les?h('span',{},'Lessons'):null,les?h('span',{class:'bk-v up'},'+'+les):null,earn?h('span',{},'Jobs'):null,earn?h('span',{class:'bk-v up'},'+'+earn):null,cost?h('span',{},'Rewards'):null,cost?h('span',{class:'bk-v'},'−'+cost):null,h('span',{},'You\'ll have'),acornN(after)),
    short?h('p',{class:'hint',role:'status'},'You are '+(-after)+' acorns short. Take a reward out, or do another job.'):pwBtn('Parent PIN: approve '+(N>1?'all '+N:B[0].n),()=>approveAll(k,B))));
  if(les)app.append(h('p',{class:'note'},'Mom or Dad: × sends a lesson back to be done again.'+(B.some(i=>i.early)?' If the time was too long, change the minutes in For Mom & Dad.':'')));
  say(k,short?'You need '+(-after)+' more acorns. Take something out.':'You have '+N+(N>1?' things':' thing')+' in your basket. Ask Mom or Dad to look.');
}
function approveAll(k,B){
  let up=0;const tix=[],miss=[];
  const now=basket(k);B=B.filter(i=>now.some(n=>same(n.x,i.x)));  // still waiting, in case another tab approved it
  const st=()=>OAK.stage(OAK.grown(k,kidK(k))),was=st().i;
  B.forEach(i=>{if(i.x.all){up+=OAK.settle(k,i.x.day);return;}if(i.x.les){const n=OAK.release(k,i.x.day,i.x.les,i.x.at);if(n)up+=n;else miss.push(i.n);}
    else if(i.x.job){if(OAK.award(k,i.v,'job:'+i.x.job,i.x.day)&&jDone(k,{id:i.x.job},i.x.day)){up+=i.v;bDrop(k,[i.x]);}else miss.push(i.n);}
    else{const t=OAK.spend(k,i.r.id,-i.v,i.n,i.r.cap);if(t){tix.push(t);bDrop(k,[i.x]);}else miss.push(i.n);}});
  if(up||tix.length){tone(523,0,.15,'triangle',.08);tone(659,.08,.15,'triangle',.08);tone(784,.16,.3,'triangle',.08);}approved(k,up,tix,miss,st().i>was?st().name:'');
}
function approved(k,up,tix,miss,grew){
  if(tix.length===1&&!up&&!miss.length)return printed(k,null,tix[0]);
  frame(k,'Approved');app.append(header(k,kidK(k)),h('div',{class:'card',style:'text-align:center'},h('p',{class:'q'},(up||tix.length?'Well done, '+KIDS[k].name+'!':'Nothing was approved')),
    up?h('p',{class:'gain'},h('span',{html:ACORN}),'+'+up):null,grew?h('p',{class:'hint'},'Your tree grew into a '+grew+'!'):null,tix.length?h('p',{class:'hint'},(tix.length>1?'Your tickets are':'Your ticket is')+' saved in Tickets. Show '+(tix.length>1?'them':'it')+' when it\'s time.'):null,
    miss.length?h('p',{class:'hint'},'Not today: '+miss.join(', ')+'. Still in your basket.'):null),
    h('div',{class:'tix',style:'margin-top:16px'},...tix.map(t=>ticketEl(k,t))),
    h('button',{class:'big',style:'margin-top:16px',on:{click:()=>shop(k)}},'Back to the shop'));
  say(k,(up?'Great work! Plus '+up+' acorns. ':'')+(tix.length?'Your tickets are ready.':''));
}

/* app time: bought without a parent */
function review(k,r,p){
  const K=kidK(k),bal=OAK.balance(K);frame(k,'Acorn Shop');
  const big=art(r.id,'r-big');
  const buy=()=>{
    const K2=kidK(k);if(OAK.balance(K2)<p)return shop(k);
    const t=OAK.spend(k,r.id,p,r.n,r.cap,r.app);if(!t)return shop(k);
    fly(big,Math.min(3,Math.ceil(p/100)));tone(523,0,.15,'triangle',.08);tone(659,.08,.15,'triangle',.08);tone(784,.16,.3,'triangle',.08);
    setTimeout(()=>printed(k,r,t),reduce()?0:560);
  };
  const ok=h('button',{class:'big gold',on:{click:e=>{e.currentTarget.disabled=true;buy();}}},'Buy it for '+p+' acorns');
  app.append(h('div',{class:'card buy'},big,h('p',{class:'q'},r.n),h('p',{class:'hint'},r.d),
    h('div',{class:'math'},h('span',{},'You have'),acornN(bal),h('span',{},'It costs'),acornN(p),h('span',{},'You\'ll have'),acornN(bal-p)),
    h('p',{class:'hint'},'You get a receipt. Send it to Mom and Dad when you want to play.'),ok,
    h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>shop(k)}},'Not now')));
  say(k,r.n+'. It costs '+p+' acorns. '+'You get a receipt to send to Mom and Dad.');
}
function fly(target,n){
  if(reduce())return;const from=document.querySelector('.top')||document.body,a=from.getBoundingClientRect(),b=target.getBoundingClientRect();
  const fx=h('div',{class:'shop-fx'});document.body.append(fx);
  for(let i=0;i<n;i++){const e=h('span',{class:'shop-flying-acorn',html:ACORN});const sx=a.right-40,sy=a.top+a.height/2,dx=b.left+b.width/2-sx,dy=b.top+b.height/2-sy;
    e.style.cssText=`left:${sx}px;top:${sy}px;--mx:${dx*.4}px;--my:${dy*.4-60}px;--dx:${dx}px;--dy:${dy}px;--delay:${i*60}ms`;fx.append(e);}
  setTimeout(()=>fx.remove(),800);
}
function ticketEl(k,t,{printing=false,punched=false}={}){
  const d=new Date(t.at);
  return h('div',{class:'ticket-slot'+(printing?' printing':'')},
    h('div',{class:'ticket'+(t.used||t.back?' used':'')+(printing&&!reduce()?' is-printing':'')},
      h('div',{class:'t-left'},art(t.id)),
      h('div',{class:'t-mid'},h('span',{class:'t-k'},(t.no?'RECEIPT '+t.no:'ADMIT ONE')+' · '+KIDS[k].name.toUpperCase()),h('b',{},t.name),
        h('span',{class:'t-s'},t.back&&!t.used?'Not today. '+t.cost+' acorns came back':t.used?(t.no?'Yes on ':'Used ')+new Date(t.usedAt).toLocaleDateString():t.no?t.cost+' acorns, 15 minutes. '+(t.sent?'Asked '+new Date(t.sent).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'Not sent yet'):'Approved '+d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}))),
      t.used?h('span',{class:'hole'+(punched?' is-new':'')}):null));
}
function printed(k,r,t){if(t.no)return receipt(k,t.no,true);
  frame(k,'Your ticket');
  app.append(h('div',{class:'printer'},h('div',{class:'slot-wood'}),ticketEl(k,t,{printing:true})),
    h('p',{class:'q',style:'text-align:center;margin-top:18px'},'Enjoy it, '+KIDS[k].name+'!'),
    h('p',{class:'hint',style:'text-align:center'},'Your ticket is saved in My tickets. Show it when it\'s time.'),
    h('button',{class:'big',style:'margin-top:16px',on:{click:()=>tickets(k)}},'My tickets'),
    h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>OakMotion.run(()=>shop(k),true)}},'Back to the shop'));
  if(!reduce()){tone(1400,.2,.03,'square',.03);tone(1400,.32,.03,'square',.03);}
  say(k,'Here is your ticket. Enjoy it, '+KIDS[k].name+'!');
}
/* One app-time receipt: send it, then follow the parent's answer. */
async function receipt(k,no,printing){
  const t=(kidK(k).bought||[]).find(b=>b.no===no);if(!t)return tickets(k);
  frame(k,'Your receipt');const name=KIDS[k].name,line=x=>h('p',{class:'hint',style:'text-align:center;margin-top:14px',role:'status'},x),msg=line(''),body=h('div',{class:'tix'});
  app.append(printing?h('div',{class:'printer'},h('div',{class:'slot-wood'}),ticketEl(k,t,{printing:true})):ticketEl(k,t),msg,body);
  const yes=()=>{msg.textContent='Mom or Dad said yes! Open '+t.name+' and tap Ask for More Time. They will give you 15 minutes.';},no_=()=>{msg.textContent='Not today. Your '+t.cost+' acorns are back.';};
  const here=()=>pwBtn('Parent PIN: say yes here',()=>{if(!OAK.receipt(k,no,'yes')){msg.textContent=name+' already had '+t.name+' today.';return;}receipt(k,no);},'big ghost');
  const check=async()=>{msg.textContent='Checking…';const ok=window.OAKSYNC&&await OAKSYNC.fresh();if(!msg.isConnected)return;const n=(kidK(k).bought||[]).find(b=>b.no===no);
    if(n&&(n.used||n.back))return receipt(k,no);msg.textContent=ok?'Mom and Dad have it. No answer yet.':'Could not reach them. Show this to Mom or Dad.';};
  if(t.used)yes();else if(t.back)no_();
  else if(t.sent){msg.textContent=window.OAKSYNC&&OAKSYNC.on()&&!OAKSYNC._.dirty(k)?'Sent to Mom and Dad.':'Not sent yet. It goes by itself when the iPad is online. You can show this to Mom or Dad.';body.append(h('button',{class:'big',on:{click:check}},'Is there an answer?'),here());}
  else{msg.textContent='Send it when you want your 15 minutes.';
    body.append(h('button',{class:'big gold',on:{click:async e=>{e.currentTarget.disabled=true;if(!OAK.receipt(k,no,'send')){msg.textContent='You already asked for '+t.name+' today. Save this receipt for another day.';return;}
      msg.textContent='Sending…';const ok=window.OAKSYNC&&await OAKSYNC.fresh();if(!msg.isConnected)return;await receipt(k,no);
      const m=document.querySelector('#app [role=status]');if(m&&!ok)m.textContent='This iPad could not send it. Show this to Mom or Dad.';say(k,ok?'Sent to Mom and Dad!':'Show this to Mom or Dad.');}}},'Send to Mom and Dad'),here());}
  body.append(h('button',{class:'big ghost',on:{click:()=>tickets(k)}},'My tickets'));
}
/* For Mom & Dad: every receipt that was sent. A receipt is real only if it is in this list. */
function requestsCard(){
  const box=h('div',{class:'card',id:'reqcard'}),q=x=>h('p',{class:'hint'},x);
  const draw=note=>{const R=OAK.requests();box.replaceChildren(h('h3',{},'App time receipts'),q(note||(R.length?'These are real and paid for. Say yes here, then choose 15 minutes when the iPad\'s request reaches your phone.':'No receipts waiting. If a child shows you one that is not here, tap Check now.')),
    ...R.map(({k,b})=>{const act=w=>async()=>{const ok=OAK.receipt(k,b.no,w);draw('Saving…');const sent=window.OAKSYNC&&await OAKSYNC.fresh();
        draw(!ok?(w==='yes'?'Already answered, or '+KIDS[k].name+' already had '+b.name+' today.':'That receipt was already answered.'):(w==='yes'?'Yes to ':'Acorns back for ')+KIDS[k].name+', '+b.name+'.'+(sent?'':' It will reach the iPad when this device is online.'));};
      return h('div',{class:'tix-item',style:'margin-top:14px'},ticketEl(k,b),h('div',{class:'req-row'},h('button',{class:'big gold',on:{click:act('yes')}},'Yes, 15 minutes'),h('button',{class:'big ghost',on:{click:act('back')}},'No, give acorns back')));}),
    window.OAKSYNC&&OAKSYNC.on()?h('button',{class:'big ghost',style:'margin-top:12px',on:{click:async()=>{draw('Checking…');const ok=await OAKSYNC.fresh();draw(ok?'':'Could not reach the family Sheet. Try again.');}}},'Check now'):'');};
  draw();return box;}
function tickets(k){
  if(OAK.focus(k))return U.school(k);
  const K=kidK(k),open=unused(K).slice().reverse(),past=(K.bought||[]).filter(b=>b.used||b.back).slice(-6).reverse();frame(k,'Acorn Shop');
  const list=h('div',{class:'tix'});
  if(!open.length)list.append(h('div',{class:'card',style:'text-align:center'},h('p',{class:'hint'},'No tickets yet. Get a reward in the shop!')));
  open.forEach(t=>{const box=h('div',{class:'tix-item'},ticketEl(k,t),t.no?h('button',{class:'big',on:{click:()=>receipt(k,t.no)}},t.sent?'Is there an answer?':'Use this receipt'):
    pwBtn('Parent PIN: use this ticket',()=>{const s=OAK.load(),KK=OAK.kidOf(s,k),b=(KK.bought||[]).find(x=>x.at===t.at&&x.id===t.id);if(!b||b.used)return tickets(k);b.used=true;b.usedAt=Date.now();OAK.save(s);
      box.replaceChildren(h('div',{class:'punch-wrap'},ticketEl(k,Object.assign({},t,{used:true,usedAt:Date.now()}),{punched:true}),reduce()?null:h('span',{class:'shop-punch-tool'})));
      tone(140,.11,.12,'triangle',.12);setTimeout(()=>tickets(k),1200);},'big ghost'));list.append(box);});
  app.append(header(k,K),tabs(k,'tix'),list);if(past.length)app.append(h('p',{class:'tag',style:'margin:20px 4px 8px;color:var(--soft)'},'USED'),...past.map(t=>ticketEl(k,t)));
  say(k,open.length?'You have '+open.length+' ticket'+(open.length>1?'s':'')+'.':'No tickets yet.');
}
/* Earn acorns: jobs a grown-up approves. Each once a day. Earned acorns grow the tree. Prices editable in Settings. */
const JOBS=[ // Andres's list 2026-12-19 (amounts are starting guesses, set in For Mom & Dad)
 {id:'teach',n:'Be the teacher',d:'Teach a brother or sister',p:50},
 {id:'loft',n:'Clean the school loft',d:'Books away, desks clear',p:25},
 {id:'bedroom',n:'Clean your bedroom',d:'Floor, bed and toys',p:15,art:'bed'},
 {id:'living',n:'Clean the living room',d:'Pillows, toys, tidy',p:20,art:'sofa'},
 {id:'dining',n:'Clean the dining room',d:'Table wiped, chairs in',p:15,art:'table'},
 {id:'vacdown',n:'Vacuum downstairs',d:'Every room downstairs',p:20,art:'vacuum'},
 {id:'vacup',n:'Vacuum upstairs',d:'Every room upstairs',p:20,art:'vacuum'},
 {id:'sweep',n:'Sweep downstairs',d:'Kitchen and hard floors',p:15,art:'broom'},
 {id:'fold',n:'Fold laundry',d:'One basket, neatly folded',p:15,art:'laundry'},
 {id:'putaway',n:'Put away laundry',d:'Into the right drawers',p:10,art:'drawers'},
 {id:'bathup',n:'Clean the upstairs bathroom',d:'Sink, mirror, toilet, floor',p:25,art:'tub'},
 {id:'bathdown',n:'Clean the downstairs bathroom',d:'Sink, mirror, toilet, floor',p:25,art:'tub'}];
const jPrice=j=>{const o=(C.jobs||{})[j.id];return o!=null&&o>=0?o:j.p;};
const jOff=j=>!!((C.jobsOff||{})[j.id]);
const jDone=(k,j,d)=>OAK.awardedToday(k,'job:'+j.id,d)||(j.id==='teach'&&OAK.awardedToday(k,'teach',d));
function teachCard(k){const live=JOBS.filter(j=>!jOff(j)),done=live.filter(j=>jDone(k,j)).length;
  return h('button',{class:'extra teach',on:{click:()=>jobs(k)}},art('earn'),
    h('span',{class:'tx'},h('b',{},'Earn acorns'),h('span',{},done?done+' done today':'Jobs and helping')),h('span',{class:'earn'},'+'));}
function jobs(k){if(OAK.focus(k))return U.school(k);const K=kidK(k);frame(k,'Earn acorns');
  const grid=h('div',{class:'shop-grid'}),top=h('div');
  const draw=()=>{const d=OAK.day(),B=basket(k);top.replaceChildren(tabs(k,'earn'));grid.textContent='';
    JOBS.filter(j=>!jOff(j)).forEach((j,i)=>{const done=jDone(k,j),p=jPrice(j),inB=B.some(b=>b.x.job===j.id&&b.x.day===d),pre=KIDS[k].pre;
      const tap=()=>{if(done)return say(k,'Done today. Thank you!');if(inB)return basketPage(k);if(!bPut(k,{job:j.id}))return say(k,'That did not save. Tell Mom or Dad.');tone(659,0,.15,'triangle',.08);say(k,j.n+' is in your basket.');
        draw();grid.classList.add('still');const b=grid.querySelector('[data-id="'+j.id+'"]');if(b)b.focus({preventScroll:true});};
      grid.append(h('div',{class:'reward job'+(done?' capped':''),style:'--i:'+i},art(j.art||j.id),h('div',{class:'r-tx'},h('b',{},j.n),h('span',{},j.id==='teach'&&!pre?'Teach a brother or sister something from today':j.d)),
        h('div',{class:'r-foot'},h('span',{class:'gain-s'},'+'+p),h('button',{class:'get'+(done?' off':inB?' in':''),'data-id':j.id,on:{click:tap}},done?'Done today':inB?'In basket':'I did it'))));});};
  draw();app.append(header(k,K),top,h('p',{class:'hint',style:'margin:4px 4px 10px'},'Tap a job when it is really done. It waits in your basket until Mom or Dad checks it. Each job once a day.'),grid,h('p',{class:'note'},'Acorns you earn here grow your tree too.'));
  say(k,'Earn acorns! Do a job, then tap I did it.');}
/* Give acorns to a sibling: any amount, from spendable only; the receiver can spend it, but it never grows their tree. */
function giveCard(k,bal){return h('button',{class:'extra give',on:{click:()=>give(k)}},art('give'),
    h('span',{class:'tx'},h('b',{},'Give acorns'),h('span',{},'To a brother or sister')),h('span',{class:'earn'},'♥'));}
function give(k){if(OAK.focus(k))return U.school(k);const bal=OAK.balance(kidK(k));frame(k,'Give acorns');let to=null,n=Math.max(0,Math.min(10,bal));
  const sibs=Object.keys(KIDS).filter(x=>x!==k),num=h('b',{class:'give-n'},String(n));
  const pick=h('div',{class:'give-to'},...sibs.map(x=>h('button',{class:'sib',on:{click:e=>{to=x;pick.querySelectorAll('.sib').forEach(b=>b.classList.remove('on'));e.currentTarget.classList.add('on');}}},KIDS[x].name)));
  const step=d=>{if(bal<1)return;n=Math.max(1,Math.min(bal,n+d));num.textContent=String(n);};
  app.append(h('div',{class:'card buy'},art('give','r-big'),h('p',{class:'q'},'Who gets your acorns?'),pick,
    bal<1?null:h('div',{class:'give-amt'},h('button',{class:'stp','aria-label':'Less',on:{click:()=>step(-1)}},'−'),h('span',{html:ACORN}),num,h('button',{class:'stp','aria-label':'More',on:{click:()=>step(1)}},'+')),
    h('p',{class:'hint'},bal<0?'You owe '+(-bal)+' acorns.':'You have '+bal+'. Mom or Dad sends them for you.'),
    bal<1?h('p',{class:'hint'},'Earn some acorns first!'):pwBtn('Parent PIN: send them',()=>{if(!to){say(k,'Pick who gets them first.');return give(k);}
      if(OAK.gift(k,to,n)){tone(784,0,.15,'triangle',.08);tone(1047,.1,.3,'triangle',.08);say(k,'You gave '+n+' acorns to '+KIDS[to].name+'. That was kind!');}shop(k);},'big gold'),
    h('button',{class:'big ghost',style:'margin-top:10px',on:{click:()=>shop(k)}},'Not now')));
  say(k,'Who gets your acorns?');}
/* grown-up prices: Settings calls this */
function shopSettings(){
  const box=h('div',{class:'card'},h('h3',{},'Acorn Shop prices'));
  REWARDS.forEach(r=>{const inp=h('input',{type:'number',min:'0',step:'25',value:String(price(r)),style:'width:90px','aria-label':r.n+' price'});
    const chk=h('input',{type:'checkbox','aria-label':'Show '+r.n});chk.checked=!hidden(r);
    inp.addEventListener('change',()=>{C.shop=C.shop||{};C.shop[r.id]=Math.max(0,Math.round(+inp.value||0));saveC();});
    chk.addEventListener('change',()=>{C.shopOff=C.shopOff||{};C.shopOff[r.id]=!chk.checked;saveC();});
    box.append(h('label',{class:'shop-row'},chk,h('span',{},r.n),inp));});
  box.append(h('h3',{style:'margin-top:16px'},'Earn acorns (jobs)'));
  JOBS.forEach(j=>{const inp=h('input',{type:'number',min:'0',step:'25',value:String(jPrice(j)),style:'width:90px','aria-label':j.n+' acorns'});
    const chk=h('input',{type:'checkbox','aria-label':'Show '+j.n});chk.checked=!jOff(j);
    inp.addEventListener('change',()=>{C.jobs=C.jobs||{};C.jobs[j.id]=Math.max(0,Math.round(+inp.value||0));saveC();});
    chk.addEventListener('change',()=>{C.jobsOff=C.jobsOff||{};C.jobsOff[j.id]=!chk.checked;saveC();});
    box.append(h('label',{class:'shop-row'},chk,h('span',{},j.n),inp));});
  return box;
}
shop=OakMotion.wrap(shop);review=OakMotion.wrap(review);printed=OakMotion.wrap(printed);tickets=OakMotion.wrap(tickets);jobs=OakMotion.wrap(jobs);basketPage=OakMotion.wrap(basketPage);approved=OakMotion.wrap(approved);give=OakMotion.wrap(give);
U.basketPage=basketPage;U.requestsCard=requestsCard;U.shopBtn=shopBtn;U.shop=shop;U.shopSettings=shopSettings;U.REWARDS=REWARDS;
})();
