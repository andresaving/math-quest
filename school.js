/* Ortiz Academy hub: pick a child -> that child's school -> subjects. Rewards ledger in oak.js. */
(function(){
'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const KIDS={cady:{name:'Cady',color:'#17b3a1',pre:0,age:'big'},ada:{name:'Ada',color:'#ff6b4a',pre:0,age:'mid'},soren:{name:'Soren',color:'#2f6fb3',pre:1,age:'small'}};
const SCHOOL='Ortiz Academy of Knowledge', SCHOOL_MARK='OAK TREE';   // working name: rename here
const CFG_KEY='oakSchool.cfg';
let C;try{C=JSON.parse(localStorage.getItem(CFG_KEY))||{};}catch(e){C={};}
C.verse=C.verse||{ref:'Psalm 119:105',text:'Thy word is a lamp unto my feet, and a light unto my path.'};
C.kids=C.kids||{};C.grove=C.grove||{goal:300,prize:'Friday ice cream night'};
const saveC=()=>{try{localStorage.setItem(CFG_KEY,JSON.stringify(C));}catch(e){}};
const KC=k=>{const c=C.kids[k]=C.kids[k]||{learned:k==='soren'?3:k==='ada'?6:10,reading:'',science:'',box:{}};c.learned=Math.max(1,Math.min(WSC.length,Math.round(+c.learned)||1));c.box=c.box||{};return c;};

/* Westminster Shorter Catechism (public domain), questions 1–20. Parent sets how many each child has learned. */
const WSC=[
['What is the chief end of man?','Man\'s chief end is to glorify God, and to enjoy him for ever.'],
['What rule hath God given to direct us how we may glorify and enjoy him?','The Word of God, which is contained in the Scriptures of the Old and New Testaments, is the only rule to direct us how we may glorify and enjoy him.'],
['What do the Scriptures principally teach?','The Scriptures principally teach what man is to believe concerning God, and what duty God requires of man.'],
['What is God?','God is a Spirit, infinite, eternal, and unchangeable, in his being, wisdom, power, holiness, justice, goodness, and truth.'],
['Are there more Gods than one?','There is but one only, the living and true God.'],
['How many persons are there in the Godhead?','There are three persons in the Godhead; the Father, the Son, and the Holy Ghost; and these three are one God, the same in substance, equal in power and glory.'],
['What are the decrees of God?','The decrees of God are his eternal purpose, according to the counsel of his will, whereby, for his own glory, he hath foreordained whatsoever comes to pass.'],
['How doth God execute his decrees?','God executeth his decrees in the works of creation and providence.'],
['What is the work of creation?','The work of creation is God\'s making all things of nothing, by the word of his power, in the space of six days, and all very good.'],
['How did God create man?','God created man male and female, after his own image, in knowledge, righteousness, and holiness, with dominion over the creatures.'],
['What are God\'s works of providence?','God\'s works of providence are his most holy, wise, and powerful preserving and governing all his creatures, and all their actions.'],
['What special act of providence did God exercise toward man in the estate wherein he was created?','When God had created man, he entered into a covenant of life with him, upon condition of perfect obedience; forbidding him to eat of the tree of the knowledge of good and evil, upon the pain of death.'],
['Did our first parents continue in the estate wherein they were created?','Our first parents, being left to the freedom of their own will, fell from the estate wherein they were created, by sinning against God.'],
['What is sin?','Sin is any want of conformity unto, or transgression of, the law of God.'],
['What was the sin whereby our first parents fell from the estate wherein they were created?','The sin whereby our first parents fell from the estate wherein they were created was their eating the forbidden fruit.'],
['Did all mankind fall in Adam\'s first transgression?','The covenant being made with Adam, not only for himself, but for his posterity; all mankind, descending from him by ordinary generation, sinned in him, and fell with him, in his first transgression.'],
['Into what estate did the fall bring mankind?','The fall brought mankind into an estate of sin and misery.'],
['Wherein consists the sinfulness of that estate whereinto man fell?','The sinfulness of that estate whereinto man fell consists in the guilt of Adam\'s first sin, the want of original righteousness, and the corruption of his whole nature, which is commonly called original sin; together with all actual transgressions which proceed from it.'],
['What is the misery of that estate whereinto man fell?','All mankind by their fall lost communion with God, are under his wrath and curse, and so made liable to all miseries in this life, to death itself, and to the pains of hell for ever.'],
['Did God leave all mankind to perish in the estate of sin and misery?','God having, out of his mere good pleasure, from all eternity, elected some to everlasting life, did enter into a covenant of grace, to deliver them out of the estate of sin and misery, and to bring them into an estate of salvation by a Redeemer.']];

const PROMPTS=['Tell about your favorite animal and why God made it special.','Write about a time you helped someone in our family.','If you could visit any place in God\'s creation, where would you go and what would you see?','Describe your favorite meal. How does it look, smell and taste?','Write a thank-you note to someone who helped you this week.','What is something new you learned this week? Explain it like you are the teacher.','Tell about the best day you can remember.','Write about the season outside your window right now.','What would you build if you had a giant box of LEGO bricks?','Describe your best friend without saying their name.'];

/* ---------- tiny DOM helper ---------- */
function h(tag,a={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(a)){if(k==='on')Object.entries(v).forEach(([ev,fn])=>e.addEventListener(ev,fn));else if(k==='html')e.innerHTML=v;else if(v!==false&&v!=null)e.setAttribute(k,v);}kids.flat().forEach(c=>{if(c==null||c===false)return;e.append(typeof c==='string'?document.createTextNode(c):c);});return e;}
const svg=(w,hh,inner,cls='')=>h('span',{class:'svgw '+cls,html:`<svg viewBox="0 0 ${w} ${hh}" aria-hidden="true">${inner}</svg>`});
let GEN=0,cleanup=[];function clear(){GEN++;app.className='';cleanup.forEach(f=>{try{f();}catch(e){}});cleanup=[];app.innerHTML='';window.scrollTo(0,0);}
function say(k,t){if(!KIDS[k]||!KIDS[k].pre||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\bAda\b/g,'Aid uh'));u.rate=.92;speechSynthesis.speak(u);}catch(e){}}
function holdBtn(label,ms,fn,cls='big ghost'){ // press-and-hold (grown-up confirmations)
  const b=h('button',{class:cls+' hold'},h('i',{class:'fill'}),h('span',{},label));let t=null,st=0;
  const down=e=>{e.preventDefault();st=Date.now();b.classList.add('on');b.querySelector('.fill').style.transition=`width ${ms}ms linear`;b.querySelector('.fill').style.width='100%';t=setTimeout(()=>{up();fn();},ms);};
  const up=()=>{clearTimeout(t);b.classList.remove('on');const f=b.querySelector('.fill');f.style.transition='none';f.style.width='0';};
  b.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,up));return b;}

/* ---------- the oak (Gemini's 280×220 scene: sky, sun, hill, 5 stages, today's acorns, charm, friends, season) ---------- */
const SLOTS=[[[96,176],[118,190],[140,194],[162,190],[184,176],[140,160]],   // on the hill (acorn / sprout)
             [[112,96],[168,96],[140,70],[124,118],[156,118],[140,100]],      // sapling canopy
             [[96,98],[184,98],[140,58],[116,124],[164,124],[140,92]],        // young oak
             [[78,96],[202,96],[140,44],[108,120],[172,120],[140,82]]];       // mighty oak
function nut(x,y,c='#d9822b',r=1){return`<g transform="translate(${x} ${y}) scale(${r})"><ellipse cx="0" cy="3" rx="6" ry="7.5" fill="${c}"/><ellipse cx="-2" cy="1" rx="1.8" ry="3" fill="#ffcb69" opacity=".6"/><path d="M-7 -1.5 Q0 -9 7 -1.5 Q7 1 0 1 Q-7 1 -7 -1.5z" fill="#57331a"/><path d="M0 -7v-3" stroke="#57331a" stroke-width="2" stroke-linecap="round"/></g>`;}
function scene(k,acorns,doneToday=0,opt={}){
  const st=OAK.stage(acorns).i,fr=OAK.friends(acorns),m=new Date().getMonth(),id='s'+Math.random().toString(36).slice(2,7);
  const season=m===11||m<=1?'winter':m<=4?'spring':m<=7?'summer':'fall';
  const L=season==='fall'?['#c2671c','#e8942a','#f2b450']:['#1e6640','#2f8f5b','#4eb878'];
  let s=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${season==='winter'?'#e3eefb':'#eaf5ff'}"/><stop offset="1" stop-color="#fff6e3"/></linearGradient></defs>
  <rect width="280" height="220" rx="18" fill="url(#${id})"/>
  <g class="sun"><circle cx="236" cy="40" r="20" fill="#ffd970" opacity=".85"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return`<line x1="${236+Math.cos(r)*26}" y1="${40+Math.sin(r)*26}" x2="${236+Math.cos(r)*33}" y2="${40+Math.sin(r)*33}" stroke="#ffb72b" stroke-width="3" stroke-linecap="round"/>`;}).join('')}</g>`;
  if(fr.includes('flies'))s+=[[40,60],[70,40],[210,90],[250,120],[30,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#ffe27a" class="fly"/>`).join('');
  s+=`<path d="M0,188 Q140,162 280,188 L280,220 L0,220 Z" fill="${season==='winter'?'#a9d8b4':'#8fd19e'}"/><path d="M0,202 Q140,184 280,202 L280,220 L0,220 Z" fill="${season==='winter'?'#86c296':'#63b579'}"/>`;
  if(season==='winter')s+=`<path d="M0,188 Q140,162 280,188 L280,194 Q140,170 0,194Z" fill="#fff" opacity=".9"/>`;
  s+=`<ellipse cx="140" cy="184" rx="34" ry="8" fill="#7c4d2b" opacity=".28"/><g class="oak">`;
  if(st===0){s+=nut(140,170,'#d9822b',2.1)+`<path d="M136 186 q-6 4 -2 8" stroke="#7c4d2b" stroke-width="2" fill="none" stroke-linecap="round"/>`;}
  else if(st===1){s+=`<path d="M128 182 q12 -8 24 0" fill="#d9822b"/><path d="M140,180 Q137,150 140,128" stroke="#2f8f5b" stroke-width="6" stroke-linecap="round" fill="none"/>
    <ellipse cx="124" cy="134" rx="18" ry="10" fill="${L[2]}" transform="rotate(-28 124 134)"/><ellipse cx="156" cy="130" rx="18" ry="10" fill="${L[1]}" transform="rotate(28 156 130)"/><circle cx="140" cy="126" r="5" fill="#ffb72b"/>`;}
  else{
    const T=[0,0,[14,8,108,[[116,104,26,1],[164,104,26,0],[140,84,30,2]]],[26,14,96,[[100,108,32,0],[180,108,32,0],[118,80,34,1],[162,80,34,1],[140,62,36,2]]],[38,20,90,[[72,104,34,0],[208,104,34,0],[100,72,38,1],[180,72,38,1],[140,92,40,1],[120,46,34,2],[162,46,34,2]]]][st];
    const[b0,b1,top,blobs]=T;
    s+=`<path d="M${140-b0/2} 184 Q${140-b1/2} 150 ${140-b1/2} ${top} L${140+b1/2} ${top} Q${140+b1/2} 150 ${140+b0/2} 184Z" fill="#7c4d2b"/><path d="M${140-b0/2} 184 Q${140-b1/2} 150 ${140-b1/2} ${top} L${140-b1/2+4} ${top} Q${140-b1/2+4} 150 ${140-b0/2+5} 184Z" fill="#57331a" opacity=".7"/>`;
    if(st>=3)s+=`<path d="M140 ${top+40} L${st===4?92:108} ${top+4}" stroke="#7c4d2b" stroke-width="${st===4?9:7}" stroke-linecap="round"/><path d="M140 ${top+34} L${st===4?190:172} ${top}" stroke="#7c4d2b" stroke-width="${st===4?9:7}" stroke-linecap="round"/><ellipse cx="138" cy="150" rx="4" ry="6" fill="#3e2210"/>`;
    if(fr.includes('swing')&&st>=3)s+=`<path d="M${st===4?190:178} 110 V150 M${st===4?206:194} 110 V150" stroke="#57331a" stroke-width="1.6"/><ellipse cx="${st===4?198:186}" cy="154" rx="11" ry="5" fill="none" stroke="#3a3a3a" stroke-width="4"/>`;
    blobs.forEach(([x,y,r,c])=>{s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${L[c]}"/>`;});
    if(st===4)s+=`<circle cx="160" cy="36" r="10" fill="${season==='fall'?'#f7c97a':'#7ad48f'}" opacity=".8"/><circle cx="104" cy="62" r="8" fill="${season==='fall'?'#f7c97a':'#7ad48f'}" opacity=".7"/>`;
    if(season==='spring')blobs.forEach(([x,y,r],i)=>{s+=`<circle cx="${x+r*.4}" cy="${y-r*.3}" r="3" fill="#ffb3c6"/><circle cx="${x-r*.5}" cy="${y+r*.2}" r="2.6" fill="#ffd1dc"/>`;});
    if(season==='winter')blobs.forEach(([x,y,r])=>{s+=`<path d="M${x-r*.7} ${y-r*.6} Q${x} ${y-r*1.15} ${x+r*.7} ${y-r*.6} Q${x} ${y-r*.8} ${x-r*.7} ${y-r*.6}Z" fill="#fff" opacity=".9"/>`;});
    if(fr.includes('house')&&st>=3)s+=`<g transform="translate(${st===4?84:92} ${top+6})"><rect x="0" y="6" width="26" height="20" rx="2" fill="#a86a3c"/><path d="M-3 7 L13 -6 L29 7Z" fill="#7a3f22"/><rect x="9" y="12" width="8" height="8" fill="#ffe27a"/></g>`;
  }
  s+='</g>';
  // today's golden acorns
  const slots=SLOTS[Math.max(0,st-1)]||SLOTS[0];
  slots.forEach(([x,y],i)=>{s+=i<doneToday?`<g class="gold-ac" style="animation-delay:${i*90}ms">${nut(x,y,'#ffb72b',1.05)}</g>`:`<circle cx="${x}" cy="${y+3}" r="4" fill="#fff" opacity="${st<2?.55:.35}"/>`;});
  // friends
  if(fr.includes('cardinal'))s+=`<g transform="translate(${st>=3?206:214} ${st>=3?88:150})"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#d62f2f"/><circle cx="7" cy="-5" r="4.5" fill="#d62f2f"/><path d="M10 -5 l5 1.5 -5 1.5z" fill="#ffb72b"/><path d="M5 -10 l2 -5 2 5z" fill="#d62f2f"/><path d="M-8 0 l-7 -3 1 6z" fill="#a81f1f"/></g>`;
  if(fr.includes('squirrel'))s+=`<g transform="translate(230 182)"><path d="M-8 4 q-14 -6 -8 -24 q10 4 6 22z" fill="#b5652c"/><ellipse cx="0" cy="2" rx="7" ry="9" fill="#c77a3a"/><circle cx="3" cy="-9" r="5" fill="#c77a3a"/><circle cx="5" cy="-10" r="1.1" fill="#222"/>${nut(8,-1,'#d9822b',.45)}</g>`;
  // the child's own charm
  if(k==='cady')s+=`<g class="charm" transform="translate(40 40)"><path d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4Z" fill="#17b3a1"/><circle r="3" fill="#fff"/></g>`;
  if(k==='ada')s+=`<g class="charm" transform="translate(56 172)"><ellipse cx="0" cy="0" rx="9" ry="7" fill="#ff6b4a"/><circle cx="8" cy="-6" r="5" fill="#ff6b4a"/><circle cx="9.5" cy="-7" r="1.2" fill="#18213d"/><path d="M12.5 -6 l5 1.5 -5 1.5z" fill="#ffb72b"/><path d="M-3 -2 q-6 -8 -12 -2 q6 4 12 2z" fill="#e2502f"/></g>`;
  if(k==='soren')s+=`<g class="charm" transform="translate(52 170)"><path d="M-14 8 Q-16 -6 -2 -8 L6 -20 Q14 -22 16 -16 Q16 -10 9 -10 L8 -4 Q10 8 4 10Z" fill="#4c8fd6"/><circle cx="11" cy="-16" r="1.4" fill="#18213d"/><path d="M-6 -8 l2 -5 2 4 M0 -10 l2 -5 2 4" fill="#ffb72b"/><rect x="-8" y="8" width="4" height="6" rx="2" fill="#3a78bf"/><rect x="0" y="8" width="4" height="6" rx="2" fill="#3a78bf"/></g>`;
  return h('span',{class:'scene'+(opt.cls?' '+opt.cls:''),html:`<svg viewBox="0 0 280 220" role="img" aria-label="${KIDS[k].name}'s oak tree, ${OAK.stage(acorns).name}">${s}</svg>`});
}
const ACORN='<svg viewBox="0 0 24 24" aria-hidden="true" class="ac"><ellipse cx="12" cy="14.5" rx="6.5" ry="7.5" fill="#d9822b"/><ellipse cx="10" cy="13" rx="1.8" ry="3" fill="#ffcb69" opacity=".6"/><path d="M4.5 10 Q12 3 19.5 10 Q19.5 13 12 13 Q4.5 13 4.5 10z" fill="#57331a"/><path d="M12 5V2.5" stroke="#57331a" stroke-width="2" stroke-linecap="round"/></svg>';
const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true" class="ac"><path d="M12 2 C13 7 19 9 19 15 a7 7 0 0 1 -14 0 C5 11 8 9 9 6 C10 9 11 9 12 2z" fill="#ff6b4a"/><path d="M12 11 C13 14 16 15 16 17.5 a4 4 0 0 1 -8 0 C8 15.5 10 14.5 12 11z" fill="#ffb72b"/></svg>';
const acornPill=n=>h('span',{class:'pill acorns','aria-label':n+' acorns'},h('span',{html:ACORN}),h('b',{},n.toLocaleString()));
const streakPill=n=>h('span',{class:'pill streak','aria-label':n+' school days in a row'},h('span',{html:FLAME}),h('b',{},String(n)));

/* ---------- subject icons and colours (Gemini) ---------- */
const ICON={
 math:'<rect x="5" y="5" width="38" height="38" rx="10" fill="#fff" stroke="#2563eb" stroke-width="2.5"/><path d="M24 7v34M7 24h34" stroke="#cfdcf7" stroke-width="2"/><path d="M15.5 11v9M11 15.5h9M28 15.5h9M12 29l7 7M19 29l-7 7" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/><path d="M28 30h9M28 35h9" stroke="#ffb72b" stroke-width="2.8" stroke-linecap="round"/>',
 reading:'<path d="M5 13 Q14 9 24 14 V40 Q14 35 5 39Z" fill="#fff" stroke="#17b3a1" stroke-width="2.5" stroke-linejoin="round"/><path d="M43 13 Q34 9 24 14 V40 Q34 35 43 39Z" fill="#fff" stroke="#17b3a1" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 19q6-2 11 1M9 25q6-2 11 1M9 31q6-2 11 1M28 20q5-3 11-1M28 26q5-3 11-1" stroke="#17b3a1" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M33 9v10l2.5-2 2.5 2V8" fill="#ffb72b"/>',
 writing:'<rect x="7" y="8" width="28" height="34" rx="4" fill="#fff" stroke="#ecdfc2" stroke-width="2.5" transform="rotate(-6 21 25)"/><path d="M12 18h18M12 25h18M12 32h11" stroke="#ecdfc2" stroke-width="2" stroke-linecap="round" transform="rotate(-6 21 25)"/><g transform="rotate(40 33 26)"><rect x="29" y="6" width="8" height="28" rx="2" fill="#ff6b4a"/><rect x="29" y="6" width="8" height="5" fill="#ffb72b"/><path d="M29 34 L33 42 L37 34Z" fill="#f7d8b5"/><path d="M32 40 L33 42 L34 40Z" fill="#14204a"/></g>',
 bible:'<path d="M5 15 Q14 11 24 16 V40 Q14 36 5 40Z" fill="#7c3aed"/><path d="M43 15 Q34 11 24 16 V40 Q34 36 43 40Z" fill="#9b67f2"/><path d="M24 4v18M18 10h12" stroke="#ffb72b" stroke-width="3.4" stroke-linecap="round"/><path d="M14 6l2 3M34 6l-2 3" stroke="#ffb72b" stroke-width="2" stroke-linecap="round"/>',
 science:'<path d="M20 6 C10 10 8 20 11 30 C14 36 20 38 22 38 C30 34 34 24 30 14 C28 10 24 7 20 6Z" fill="#17a34a"/><path d="M21 9 V36" stroke="#4eb878" stroke-width="2.2" stroke-linecap="round"/><circle cx="31" cy="30" r="8" fill="#eaf5ff" stroke="#14204a" stroke-width="3"/><path d="M37 36 L43 42" stroke="#14204a" stroke-width="4" stroke-linecap="round"/>',
 piano:'<rect x="4" y="18" width="34" height="24" rx="4" fill="#fff" stroke="#14204a" stroke-width="2.5"/><path d="M12.5 18v24M21 18v24M29.5 18v24" stroke="#14204a" stroke-width="2"/><rect x="9.5" y="18" width="6" height="13" rx="1.5" fill="#14204a"/><rect x="26.5" y="18" width="6" height="13" rx="1.5" fill="#14204a"/><path d="M40 4 V16" stroke="#ffb72b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="37" cy="16.5" rx="4" ry="3" fill="#ffb72b"/><path d="M40 4 q5 2 4 7" stroke="#ffb72b" stroke-width="2.6" fill="none" stroke-linecap="round"/>'};
const SUBCOL={math:['#2563eb','#eaf2ff'],reading:['#17b3a1','#e6f9f6'],writing:['#ff6b4a','#fff0ec'],bible:['#7c3aed','#f3ecff'],science:['#17a34a','#e8f8ee'],piano:['#14204a','#eef1f8']};
const BLURB={math:'Math Quest',reading:'Read and tell back',writing:'Print your worksheet',bible:'Verse and catechism',science:'Explore God\'s world',piano:'Psalter Piano'};
const SAY={math:'Math! Tap to play.',reading:'Reading time!',writing:'Writing! Print your worksheet.',bible:'Bible and catechism!',science:'Science! Let\'s explore.',piano:'Piano! Let\'s play.'};

/* ---------- screens ---------- */
function greeting(){const h_=new Date().getHours();return h_<12?'Good morning':h_<17?'Good afternoon':'Good evening';}
function picker(){
  clear();history.replaceState(null,'',location.pathname);document.title=SCHOOL;
  const wk=OAK.weekAcorns(),g=C.grove,gp=Math.min(100,Math.round(wk/g.goal*100));
  app.append(
    h('header',{class:'brand'},h('span',{class:'badge',html:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#14204a"/><path d="M22 40 L23 28 L25 28 L26 40Z" fill="#c98a5a"/><circle cx="17" cy="22" r="8" fill="#2f8f5b"/><circle cx="31" cy="22" r="8" fill="#2f8f5b"/><circle cx="24" cy="15" r="9" fill="#4eb878"/>'+nut(24,30,'#ffb72b',.8)+'</svg>'}),
      h('div',{},h('h1',{},SCHOOL_MARK),h('p',{},SCHOOL))),
    h('p',{class:'who'},greeting()+'! Who\'s at school today?'),
    h('div',{class:'kids'},...Object.entries(KIDS).map(([k,v])=>{const K=OAK.kidOf(OAK.load(),k),st=OAK.stage(OAK.grown(k,K)),D=OAK.today(k),plan=OAK.subjectsFor(k),done=plan.filter(s=>D[s]&&D[s].done).length;
      return h('button',{class:'kid',style:'--kc:'+v.color,on:{click:()=>school(k)},'aria-label':v.name+', '+done+' of '+plan.length+' done today'},
        scene(k,OAK.grown(k,K),done),
        h('span',{class:'kname'},v.name),
        h('span',{class:'kmeta'},acornPill(K.acorns),streakPill(OAK.streak(k)),h('span',{class:'stage'},st.name)),
        h('span',{class:'seg'},...plan.map(s=>h('i',{class:D[s]&&D[s].done?'on':''}))));})),
    h('section',{class:'grove'},h('div',{class:'grove-top'},h('b',{},'Family Grove'),h('span',{},wk+' / '+g.goal+' acorns this week')),
      h('div',{class:'bar'},h('i',{style:'width:'+gp+'%'})),h('p',{},wk>=g.goal?'🎉 You did it together: '+g.prize+'!':'Together toward: '+g.prize)),
    h('p',{class:'verse-foot'},'"Oaks of righteousness, the planting of the LORD." Isaiah 61:3'),
    h('button',{class:'gear',on:{click:()=>parentGate(settings)}},'For Mom & Dad'));
}
let lastSeen={};try{lastSeen=JSON.parse(sessionStorage.getItem('oakSeen'))||{};}catch(e){}
function school(k){
  clear();history.replaceState(null,'','?kid='+k);
  const v=KIDS[k],K=OAK.kidOf(OAK.load(),k),st=OAK.stage(OAK.grown(k,K)),D=OAK.today(k),plan=OAK.subjectsFor(k);
  const done=plan.filter(s=>D[s]&&D[s].done).length,left=plan.length-done,todayA=plan.reduce((a,s)=>a+((D[s]&&D[s].acorns)||0),0)+(D._bonus||0);
  const pct=st.next?Math.round((OAK.grown(k,K)-st.from)/(st.next-st.from)*100):100;
  const next=plan.find(s=>!(D[s]&&D[s].done));
  document.title=v.name+'\'s School';
  const hello=left===0?'School\'s done, '+v.name+'!':done?'Keep going, '+v.name+'!':greeting()+', '+v.name+'!';
  const tr=scene(k,OAK.grown(k,K),done,{cls:'hero-scene'});
  tr.addEventListener('click',()=>{tr.classList.remove('shake');void tr.offsetWidth;tr.classList.add('shake');chirp(k);});
  app.className=v.pre?'pre-reader':'';
  app.append(
    h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Switch child',on:{click:picker}},'←'),h('h1',{},v.name+'\'s School'),acornPill(K.acorns),streakPill(OAK.streak(k))),
    h('section',{class:'hero',style:'--kc:'+v.color},tr,h('div',{class:'hero-tx'},
      h('p',{class:'hello'},hello),
      h('p',{class:'sub'},st.next?(st.next-OAK.grown(k,K))+' acorns until your tree becomes a '+st.nextName:'Your oak is fully grown!'),
      h('div',{class:'grow','aria-label':'Tree growth'},h('i',{style:'width:'+pct+'%'})),
      h('div',{class:'seg lg'},...plan.map(s=>h('i',{class:D[s]&&D[s].done?'on':''}))),
      h('p',{class:'today'},h('span',{},done+' of '+plan.length+' done'),h('span',{class:'dot'},'·'),h('span',{html:ACORN}),h('b',{},'+'+todayA+' today'),
        left===1?h('span',{class:'pill gold-soft'},'1 left for +'+OAK.PAY.allDone+'!'):null))),
    h('div',{class:'subjects'},...plan.map(s=>{const r=D[s]||{},fin=!!r.done,[col,tint]=SUBCOL[s],t=OAK.tgt(k,s);
      const tile=h('button',{class:'subj'+(fin?' done':'')+(s===next?' next':''),style:`--sc:${col};--st:${tint}`,on:{click:()=>open(k,s)}},
        s===next?h('span',{class:'nextup'},'NEXT UP'):null,
        h('span',{class:'ic',html:`<svg viewBox="0 0 48 48" aria-hidden="true">${ICON[s]}</svg>`},fin?h('span',{class:'check',html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#17a34a"/><path d="M6.5 12.5l3.5 3.5 7-8" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'}):null),
        h('span',{class:'tx'},h('b',{},OAK.SUBJ[s].name),h('span',{class:'blurb'},fin?(r.passed?'Done'+(r.prompt?' · right on time':''):'Done · try again for +'+OAK.PAY.pass):BLURB[s]+' · about '+t.target+' min')),
        h('span',{class:'pay'+(fin?' got':'')},fin?'✓ +'+(r.acorns||0):'+'+(OAK.PAY.done+OAK.PAY.pass+OAK.PAY.prompt)));
      if(v.pre){const sp=h('span',{class:'speak',role:'button','aria-label':'Hear '+OAK.SUBJ[s].name,html:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'});
        sp.addEventListener('click',e=>{e.stopPropagation();say(k,SAY[s]);});tile.append(sp);}
      return tile;})),
    h('p',{class:'note'},'Finish = +'+OAK.PAY.done+' · Done well = +'+OAK.PAY.pass+' · Right the first time, on time = +'+OAK.PAY.prompt+' · Everything = +'+OAK.PAY.allDone+'. Weekends never break a streak.'));
  // acorns earned since this screen was last shown (math and piano finish on their own pages)
  const prev=lastSeen[k];lastSeen[k]=K.acorns;try{sessionStorage.setItem('oakSeen',JSON.stringify(lastSeen));}catch(e){}
  if(prev!=null&&K.acorns>prev)setTimeout(()=>floatGain(K.acorns-prev),350);
  if(left===0&&!D._seen){const s=OAK.load(),dd=OAK.kidOf(s,k).days[OAK.day()];dd._seen=1;OAK.save(s);setTimeout(()=>celebrate(k),prev!=null&&K.acorns>prev?900:250);}
  say(k,hello+(next?' Next up: '+OAK.SUBJ[next].name+'.':''));
}
function floatGain(n){const p=$('.top .acorns');if(!p)return;p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop');
  const f=h('span',{class:'float'},'+'+n);p.append(f);setTimeout(()=>f.remove(),1400);}
let AC=null;function tone(f,t0,d=.18,type='sine',g=.12){if(S_MUTE())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(0,AC.currentTime+t0);v.gain.linearRampToValueAtTime(g,AC.currentTime+t0+.01);v.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+d);o.connect(v).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+d+.05);}catch(e){}}
const S_MUTE=()=>!!C.mute;
function chirp(k){if(k==='ada'){tone(2200,0,.08,'sine',.06);tone(2700,.1,.1,'sine',.06);}else if(k==='soren'){tone(180,0,.15,'triangle',.12);tone(140,.16,.2,'triangle',.12);}else{tone(1320,0,.12,'sine',.07);tone(1760,.12,.18,'sine',.07);}}
function marimba(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.12,.35,'triangle',.14));}
function celebrate(k){
  const v=KIDS[k],K=OAK.kidOf(OAK.load(),k),D=OAK.today(k),plan=OAK.subjectsFor(k);
  const rows=[['Subjects finished',plan.reduce((a,s)=>a+((D[s]&&D[s].done)?OAK.PAY.done:0),0)],['Done well',plan.reduce((a,s)=>a+((D[s]&&D[s].passed)?OAK.PAY.pass:0),0)],['Right on time',plan.reduce((a,s)=>a+((D[s]&&D[s].prompt)?OAK.PAY.prompt:0),0)],['All-done bonus',D._bonus||0]].filter(r=>r[1]);
  const total=rows.reduce((a,r)=>a+r[1],0);
  const shower=h('div',{class:'shower','aria-hidden':'true'},...Array.from({length:18},(_,i)=>h('span',{style:`left:${(i*53)%100}%;animation-delay:${(i%6)*.12}s;animation-duration:${2+(i%4)*.3}s`,html:i%3?ACORN:'<svg viewBox="0 0 24 24"><path d="M12 2c-5 3-7 9-4 15 2 3 5 4 6 5 2-6 4-13-2-20z" fill="#4eb878"/></svg>'})));
  const close=()=>{m.remove();};
  const m=h('div',{class:'modal',role:'dialog','aria-label':'School is done'},shower,h('div',{class:'cele'},
    scene(k,OAK.grown(k,K),plan.length,{cls:'halo'}),
    h('h2',{},'School\'s Done, '+v.name+'!'),h('p',{class:'sub'},'You stood tall like a mighty oak today.'),
    h('div',{class:'tally'},...rows.map(([a,b])=>h('div',{},h('span',{},a),h('b',{},'+'+b))),h('div',{class:'sum'},h('span',{},'Total today'),h('b',{},'+'+total+' acorns!'))),
    OAK.streak(k)>1?h('p',{class:'streakline',html:FLAME+' '+OAK.streak(k)+' school days in a row!'}):null,
    h('p',{class:'ribbon'},'"Oaks of righteousness, the planting of the LORD." Isaiah 61:3'),
    h('button',{class:'big gold',on:{click:close}},'Admire My Tree'),
    h('button',{class:'big ghost',on:{click:()=>{close();picker();}}},'Switch to Another Child')));
  document.body.append(m);marimba();say(k,'School is done, '+v.name+'! You earned '+total+' acorns today.');
}
function open(k,s){
  OAK.start(k,s);
  if(s==='math')return location.href='math.html?kid='+k;
  if(s==='piano')return location.href='piano/?kid='+k;
  ({bible,writing,reading:timed,science:timed})[s](k,s);
}
function sheet(k){return h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back to school',on:{click:()=>school(k)}},'←'),h('h1',{},''));}
function finished(k,s,o){
  const r=OAK.finish(k,s,o);clear();
  const plan=OAK.subjectsFor(k),D=OAK.today(k);
  const lines=[];if(r.done)lines.push('Finished +'+OAK.PAY.done);if(r.passed)lines.push('Done well +'+OAK.PAY.pass);if(r.prompt)lines.push('Right on time +'+OAK.PAY.prompt);
  app.append(h('div',{class:'card done-card'},h('div',{class:'stamp',html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#17a34a"/><path d="M6.5 12.5l3.5 3.5 7-8" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'}),
    h('h2',{},r.pass?'Great work!':'Good try! Practice and go again'),
    r.acorns?h('p',{class:'gain',html:ACORN+' +'+r.acorns+' acorns'}):h('p',{class:'sub'},'No new acorns this time. You already earned them today.'),
    lines.length?h('p',{class:'sub'},lines.join(' · ')):null,
    r.grew?h('p',{class:'grew'},'Your tree grew into a '+r.grew.name+'!'):null,
    r.friend?h('p',{class:'grew'},'A '+r.friend[2]+' moved into your tree!'):null,
    h('button',{class:'big gold',on:{click:()=>school(k)}},'Back to my school')));
  if(r.acorns){tone(880,0,.12,'triangle',.1);tone(1320,.1,.2,'triangle',.1);}
  say(k,r.pass?'Great work! You earned '+r.acorns+' acorns.':'Good try. Let\'s practice and go again.');
  try{lastSeen[k]=OAK.kidOf(OAK.load(),k).acorns;sessionStorage.setItem('oakSeen',JSON.stringify(lastSeen));}catch(e){}
}

/* ---------- Bible & Catechism review (5 minutes) ---------- */
function bible(k){
  clear();const kc=KC(k),n=Math.min(kc.learned,WSC.length);
  // spaced review: box 1 every day, box 2 every 2 days, box 3 every 4 days; newest learned question always included
  const dayN=OAK.dayNum(), box=kc.box;
  let due=[];for(let i=0;i<n;i++){const b=box[i]||1;if(dayN%[1,1,2,4][b]===0)due.push(i);}
  const newest=n-1;due=due.filter(i=>i!==newest).sort(()=>Math.random()-.5).slice(0,3);if(n)due.unshift(newest);
  const items=[{t:'verse'},...due.map(i=>({t:'q',i}))];
  let idx=0,knew=0;
  const body=h('div');app.append(sheet(k),body);app.querySelector('.top h1').textContent='Bible & Catechism';
  const step=()=>{body.innerHTML='';if(idx>=items.length){kc.box=box;saveC();return finished(k,'bible',{pass:knew>=Math.ceil(items.length*0.8)});}
    const it=items[idx];const prog=h('div',{class:'prog'},h('i',{style:'width:'+(idx/items.length*100)+'%'}));
    if(it.t==='verse'){
      const words=C.verse.text.split(/\s+/);
      if(KIDS[k].pre||!words.some(w=>w.replace(/\W/g,'').length>3)){body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'MEMORY VERSE · '+C.verse.ref),h('p',{class:'q'},'Say the verse with Mom or Dad.'),
          h('button',{class:'big ghost',on:{click:()=>say(k,C.verse.text+'. '+C.verse.ref)}},'🔊 Hear it'),
          h('div',{class:'row2'},h('button',{class:'big gold',on:{click:()=>{knew++;idx++;step();}}},'I said it!'),h('button',{class:'big ghost',on:{click:()=>{idx++;step();}}},'Practice more'))));
        say(k,'Memory verse. '+C.verse.text+'. '+C.verse.ref);return;}
      // readers: fill the missing words
      const blanks=[...words.keys()].filter(i=>words[i].replace(/\W/g,'').length>3).sort(()=>Math.random()-.5).slice(0,Math.min(k==='cady'?4:3,words.length));
      const filled={};let miss=0;
      const line=h('p',{class:'verse'}),chips=h('div',{class:'chips'});
      const draw=()=>{line.innerHTML='';words.forEach((w,i)=>{line.append(blanks.includes(i)?h('span',{class:'blank'+(filled[i]?' ok':'')},filled[i]?w:'____'):w,' ');});
        if(blanks.every(i=>filled[i]))setTimeout(()=>{if(!miss)knew++;idx++;step();},900);};
      blanks.slice().sort(()=>Math.random()-.5).forEach(i=>chips.append(h('button',{class:'chip',on:{click:e=>{const nx=blanks.filter(j=>!filled[j]).sort((a,b)=>a-b)[0];const norm=x=>words[x].replace(/[^\w']/g,'').toLowerCase();if(nx!=null&&norm(nx)===norm(i)){filled[nx]=1;e.target.disabled=true;e.target.classList.add('ok');draw();}else{miss++;e.target.classList.add('bad');setTimeout(()=>e.target.classList.remove('bad'),400);}}}},words[i].replace(/[^\w']/g,''))));
      body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'MEMORY VERSE · '+C.verse.ref),h('p',{class:'q'},'Tap the missing words in order.'),line,chips));draw();return;}
    const[q,a]=WSC[it.i];let shown=false;
    const ans=h('p',{class:'a hidden'},a);
    const btns=h('div',{class:'row2'});
    const reveal=h('button',{class:'big',on:{click:()=>{if(shown)return;shown=true;ans.classList.remove('hidden');reveal.remove();btns.append(
      h('button',{class:'big gold',on:{click:()=>{box[it.i]=Math.min(3,(box[it.i]||1)+1);knew++;idx++;step();}}},'I knew it'),
      h('button',{class:'big ghost',on:{click:()=>{box[it.i]=1;idx++;step();}}},'Practice more'));say(k,a);}}},KIDS[k].pre?'🔊 Hear the answer':'Show the answer');
    body.append(prog,h('div',{class:'card qa'},h('p',{class:'tag'},'CATECHISM · QUESTION '+(it.i+1)),h('p',{class:'q'},q),h('p',{class:'hint'},KIDS[k].pre?'Say the answer out loud first.':'Say the answer out loud, then check.'),ans,reveal,btns));
    say(k,'Question '+(it.i+1)+'. '+q);
  };step();
}

/* ---------- Writing: a printable sheet, then a grown-up checks it off ---------- */
function writing(k){
  clear();const kc=KC(k),n=Math.max(1,Math.min(kc.learned,WSC.length));
  const dayN=OAK.dayNum(), letter='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[dayN%26];
  const vWords=C.verse.text.split(/\s+/), vShort=vWords.slice(0,k==='ada'?8:vWords.length).join(' ')+(k==='ada'&&vWords.length>8?' …':'');
  const qa=WSC[n-1], prompt=PROMPTS[dayN%PROMPTS.length], name=KIDS[k].name;
  const lines=(nL,cls='')=>h('div',{class:'lines '+cls},...Array.from({length:nL},()=>h('div',{class:'hl'})));
  const trace=(t,cls='')=>h('div',{class:'trace '+cls},h('span',{},t),h('div',{class:'hl'}));
  const page=h('article',{class:'ws ws-'+k},
    h('header',{},h('b',{},SCHOOL+' · Writing'),h('span',{},'Name: '+name+'     Date: '+new Date().toLocaleDateString())),
    k==='soren'?[h('h3',{},'Trace your name'),trace(name),trace(name),lines(1,'tall'),
        h('h3',{},'Letter of the day: '+letter+' '+letter.toLowerCase()),trace((letter+' ').repeat(5)+'  '+(letter.toLowerCase()+' ').repeat(5)),lines(1,'tall'),
        h('h3',{},'Draw something that starts with '+letter),h('div',{class:'draw'})]
    :k==='ada'?[h('h3',{},'Copy the verse ('+C.verse.ref+')'),trace(vShort,'mid'),lines(2,'mid'),
        h('h3',{},'Catechism '+n+': copy the answer'),h('p',{class:'src'},qa[1]),lines(3,'mid'),
        h('h3',{},'Write one sentence about your day'),lines(2,'mid')]
    :[h('h3',{},'Copywork: '+C.verse.ref),h('p',{class:'src'},C.verse.text),lines(3),
        h('h3',{},'Catechism '+n),h('p',{class:'src'},qa[0]+' '+qa[1]),lines(3),
        h('h3',{},'Write 3 to 5 sentences'),h('p',{class:'src'},prompt),lines(8)]);
  app.append(sheet(k),h('div',{class:'card'},h('p',{class:'q'},KIDS[k].pre?'Ask Mom or Dad to print your sheet.':'Print your writing sheet, write on it, then show Mom or Dad.'),
      h('button',{class:'big gold',on:{click:()=>window.print()}},'🖨 Print my sheet'),
      h('div',{style:'height:10px'}),holdBtn('Grown-up: hold to mark it done',2000,()=>finished(k,'writing',{pass:true})),
      h('p',{class:'note'},'Neat and complete counts. If it needs redoing, don\'t mark it yet.')),
    h('div',{class:'preview'},page));
  app.querySelector('.top h1').textContent='Writing';say(k,'Ask Mom or Dad to print your writing sheet.');
}

/* ---------- Reading / Science: today's assignment with a timer, a grown-up checks it off ---------- */
function timed(k,s){
  clear();const kc=KC(k),tgt=OAK.tgt(k,s).target;
  const def={reading:{cady:'Read your chapter book for '+tgt+' minutes, then tell Mom or Dad what happened.',ada:'Read your reader out loud to Mom or Dad for '+tgt+' minutes.',soren:'Read a picture book with Mom or Dad. Point to the words as they read.'},
    science:{cady:'Today\'s science reading or experiment. Draw and label one thing you learned.',ada:'Science time: look closely at something God made. Draw it and say three things about it.',soren:'Science time with Mom or Dad: go outside and find 3 things God made.'}}[s][k];
  const task=kc[s]||def;
  const r=OAK.today(k)[s]||{};const t0=r.start||Date.now();
  const clock=h('div',{class:'clock'},'0:00'),bar=h('div',{class:'grow'},h('i'));
  const tick=()=>{const sec=Math.floor((Date.now()-t0)/1000);clock.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');bar.firstChild.style.width=Math.min(100,sec/60/tgt*100)+'%';};
  const iv=setInterval(tick,1000);cleanup.push(()=>clearInterval(iv));tick();
  app.append(sheet(k),h('div',{class:'card'},h('p',{class:'tag'},'TODAY\'S '+s.toUpperCase()),h('p',{class:'q'},task),clock,bar,h('p',{class:'note'},'Goal: about '+tgt+' minutes.'),
    holdBtn('Grown-up: hold when it\'s done',2000,()=>finished(k,s,{pass:true}))));
  app.querySelector('.top h1').textContent=OAK.SUBJ[s].name;say(k,task);
}

/* ---------- grown-ups ---------- */
function parentGate(fn){const a=6+Math.floor(Math.random()*7),b=6+Math.floor(Math.random()*7);const v=prompt('Grown-ups only: what is '+a+' × '+b+' + 17?');if(v!=null&&+v===a*b+17)fn();}
function settings(){
  clear();
  const f=(label,el)=>h('label',{class:'fld'},h('span',{},label),el);
  const gg=h('input',{type:'number',min:50,value:C.grove.goal}),gz=h('input',{value:C.grove.prize}),mu=h('input',{type:'checkbox'});mu.checked=!C.mute;
  const vr=h('input',{value:C.verse.ref}),vt=h('textarea',{rows:3},C.verse.text);
  const per=Object.entries(KIDS).map(([k,v])=>{const kc=KC(k);const ln=h('input',{type:'number',min:1,max:WSC.length,value:kc.learned}),rd=h('textarea',{rows:2,placeholder:'Leave blank for the default'},kc.reading),sc=h('textarea',{rows:2,placeholder:'Leave blank for the default'},kc.science);
    return{k,ln,rd,sc,el:h('div',{class:'card'},h('h3',{},v.name),f('Catechism learned through question #',ln),f('Today\'s reading assignment',rd),f('Today\'s science assignment',sc))};});
  app.append(h('div',{class:'top'},h('button',{class:'icon-btn','aria-label':'Back',on:{click:picker}},'←'),h('h1',{},'For Mom & Dad')),
    h('div',{class:'card'},h('h3',{},'Family Grove (weekly goal for all the kids together)'),f('Acorn goal',gg),f('Prize',gz),h('label',{class:'fld row'},mu,h('span',{},'Sounds on'))),
    h('div',{class:'card'},h('h3',{},'Memory verse this week'),f('Reference',vr),f('Text (any translation you like)',vt)),...per.map(p=>p.el),
    h('button',{class:'big gold',on:{click:()=>{C.verse={ref:vr.value.trim(),text:vt.value.trim()};C.grove={goal:Math.max(50,+gg.value||300),prize:gz.value.trim()||'a family treat'};C.mute=!mu.checked;per.forEach(p=>{const kc=KC(p.k);kc.learned=Math.max(1,Math.min(WSC.length,Math.round(+p.ln.value)||1));kc.reading=p.rd.value.trim();kc.science=p.sc.value.trim();});saveC();picker();}}},'Save'),
    h('p',{class:'note'},'Math Quest and Psalter Piano keep their own progress; this page only sets the school day.'));
}

window.SCHOOL_APP={picker,school,open,KIDS,WSC,C};
const qk=new URLSearchParams(location.search).get('kid');
if(qk&&KIDS[qk])school(qk);else picker();
window.addEventListener('pageshow',e=>{if(e.persisted){const k=new URLSearchParams(location.search).get('kid');if(k&&KIDS[k])school(k);}});
})();
