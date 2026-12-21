// OAK TREE paper day: builds one printable packet per kid from the app's own lesson data.
// usage: node ws_build.mjs <repo dir> <out dir> <plan.json>
import {chromium} from 'playwright';
import fs from 'fs';
import vm from 'vm';
const [M,OUT,PLANF]=process.argv.slice(2);
const PLAN=JSON.parse(fs.readFileSync(PLANF,'utf8'));
const src=f=>fs.readFileSync(M+'/'+f,'utf8');

// pull a JS literal (array/object) out of a source file, respecting strings
function lit(s,name){let i=s.indexOf('const '+name+'=');if(i<0)throw Error('no '+name);i=s.indexOf('=',i)+1;
  const st=i;let d=0,q=null;for(;i<s.length;i++){const c=s[i];
    if(q){if(c==='\\'){i++;continue;}if(c===q)q=null;continue;}
    if(c==='"'||c==="'"||c==='`'){q=c;continue;}
    if(c==='['||c==='{')d++;else if(c===']'||c==='}'){d--;if(d===0){i++;break;}}}
  return vm.runInNewContext('('+s.slice(st,i)+')');}
const SCHOOL=src('school.js'),CURR=src('curriculum.js');
const WSC=lit(SCHOOL,'WSC'),PROMPTS=lit(SCHOOL,'PROMPTS'),NARRATE=lit(CURR,'NARRATE'),READING=lit(CURR,'READING');
const win={};vm.runInNewContext(src('lessons_extra.js')+';'+src('lessons_moh.js'),{window:win});
const EXTRA=win.LESSONS_EXTRA;
const LESSONS={science:JSON.parse(src('data/science.json')),worldview:JSON.parse(src('data/worldview.json'))};
// phonics cards straight from the app
const pw={SCHOOL_APP:{h(){},clear(){},sheet(){},say(){},pwBtn(){},finished(){},app:{},KIDS:{}}};
vm.runInNewContext(src('phonics.js').replace('function phonics(k){','window.__cards=cardsFor;function phonics(k){'),{window:pw,localStorage:{getItem(){return null},setItem(){}},Math,JSON,Set,Map,Array,String,Object,Date});
const cardsFor=pw.__cards;

const [Y,Mo,D]=PLAN.date.split('-').map(Number);
const dayN=Math.floor(Date.UTC(Y,Mo-1,D)/864e5);
const DATE=new Date(Y,Mo-1,D).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const paperize=t=>String(t??'').replace(/\bType\b/g,'Write').replace(/\btype\b/g,'write').replace(/\bTap\b/g,'Circle').replace(/\btap\b/g,'circle');
const esc=t=>paperize(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// deterministic option order, so the answer key can be rebuilt from the sheet alone
const hash=t=>{let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const order=(q,opts)=>opts.map(o=>[hash(q+'|'+o),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const L='ABCD';
const KEY={};   // answer key per kid, saved beside the PDF for grading the scans
const key=(kid,code,n,a)=>{(KEY[kid]=KEY[kid]||{})[code]=(KEY[kid][code]||{});KEY[kid][code][n]=a;};

const box=(n,w='')=>`<span class="ab ${w}"><i>${n}</i></span>`;
const lines=(n,cls='')=>`<div class="ln ${cls}">${'<div></div>'.repeat(n)}</div>`;
const picTag=p=>p?`<div class="pic" data-pic='${esc(JSON.stringify(p)).replace(/'/g,'&#39;')}'></div>`:'';
const head=(kid,subj,title,code,sub='')=>`<section class="sheet"><header><div><p class="sub">${esc(subj)}</p><h2>${esc(title)}</h2>${sub?`<p class="lede">${sub}</p>`:''}</div><div class="code">${esc(code)}</div></header>`;

// ---------- math ----------
function mathDay(kid,day){
  const J=JSON.parse(src(`data/math-${kid}.json`)).days[String(day)],code='MATH D'+day,pre=kid==='soren';
  const qs=(arr,part,start,opt={})=>arr.map((x,i)=>{const n=start+i;key(kid,code,part+(i+1),x.a);if(/yes or no/i.test(x.q)&&x.pic&&x.pic.op==='eq')x={...x,pic:null};
    const showDiff=x.show&&x.show!=='?'&&!x.q.includes(x.show.replace(/ = \?$/,''));
    return `<div class="mq ${opt.cls||''}"><span class="num">${n}</span><div class="mt"><p class="qq">${esc(x.q)}</p>${showDiff?`<p class="show">${esc(x.show)}</p>`:''}${picTag(x.pic)}${opt.hint&&x.hint?`<p class="hint">Hint: ${esc(x.hint)}</p>`:''}${opt.work?'<div class="work">Show your work</div>':''}</div>${box(n,opt.wide?'wide':'')}</div>`;}).join('');
  let n=1,h='';
  h+=head(kid,'Math · Day '+day,J.title,code,esc(J.goal));
  if(pre)h+=`<p class="parent">For Mom or Dad: read each question to Soren and point at the picture. He says or writes the answer in the box. Write what he says if he can't write it yet.</p>`;
  h+=`<div class="learn"><h3>Learn it</h3><p>${esc(J.explain.script)}</p>${(J.explain.steps||[]).map(s=>`<div class="step">${picTag(s.pic)}<div><p>${esc(s.say)}</p>${s.show?`<p class="show">${esc(s.show)}</p>`:''}</div></div>`).join('')}</div>`;
  if(J.examples&&J.examples.length)h+=`<div class="learn ex"><h3>Worked examples</h3>${J.examples.map(e=>`<div class="step">${picTag(e.pic)}<div><p><b>${esc(e.problem)}</b></p>${(e.steps||[]).map(s=>`<p>${esc(s.say)}</p>`).join('')}<p class="show">Answer: ${esc(e.answer)}</p></div></div>`).join('')}</div>`;
  if(J.memoryTricks&&J.memoryTricks.length)h+=`<div class="learn tr"><h3>Remember</h3>${J.memoryTricks.map(t=>`<p><b>${esc(t.fact)}</b> ${esc(t.trick)}</p>`).join('')}</div>`;
  h+=`<h3 class="part">Warm-up</h3>`+qs(J.warmup,'W',n);n+=J.warmup.length;
  h+=`<h3 class="part">Try it together <small>use the hints</small></h3>`+qs(J.guided,'G',n,{hint:1});n+=J.guided.length;
  h+=`<h3 class="part">${pre?'Practice':'Practice on your own'}</h3>`+qs(J.practice,'P',n);n+=J.practice.length;
  h+=`<h3 class="part">Word problems</h3>`+J.wordProblems.map((w,i)=>{const m=n+i;key(kid,code,'S'+(i+1),w.a);return `<div class="mq"><span class="num">${m}</span><div class="mt"><p class="qq">${esc(w.story)}</p>${picTag(w.pic)}<div class="work">Show your work</div></div>${box(m,'wide')}</div>`;}).join('');n+=J.wordProblems.length;
  h+=`<h3 class="part">Exit ticket <small>${pre?'read it to him, no hints':'no hints, no help'}</small></h3>`+qs(J.exitTicket,'E',n);n+=J.exitTicket.length;
  h+=`<p class="done">Done with Day ${day}. Check it off on your front page.</p></section>`;
  return {html:h,title:'Math, Day '+day+': '+J.title};
}

// ---------- multiple-choice lessons (science, worldview, history) ----------
function mcLesson(kid,subj,les,tier,code,opt={}){
  const lv=les[tier]||les.mid,other=les[tier==='big'?'mid':'big']||{};
  const seen=new Set(),items=[];
  const ans=new Set();for(const x of [...lv.q,...(lv.ch||[]),...(opt.noTop?[]:[...(other.q||[]),...(other.ch||[])])]){if(items.length>=10)break;const a=String(x.a[0]).toLowerCase();if(!seen.has(x.q)&&!ans.has(a)){seen.add(x.q);ans.add(a);items.push(x);}}
  let h=head(kid,opt.subj,les.title,code,opt.sub||'');
  if(opt.assign)h+=`<div class="assign"><b>Read first</b><p>${esc(opt.assign)}</p></div>`;
  if(les.verse)h+=`<p class="verse">${esc(les.verse)}</p>`;
  if(opt.read!==false)h+=`<div class="reading">${String(lv.read).split(/(?<=[.!?]["”’)]?)\s+/).reduce((a,s,i)=>{if(i%4===0)a.push([]);a[a.length-1].push(s);return a;},[]).map(p=>`<p>${esc(p.join(' '))}</p>`).join('')}</div>`;
  h+=`<h3 class="part">${opt.qhead||'Questions'} <small>circle the letter</small></h3><ol class="mc">`;
  items.forEach((x,i)=>{const o=order(x.q,x.a);key(kid,code,i+1,L[o.indexOf(x.a[0])]);
    h+=`<li><p class="qq"><span class="num">${i+1}</span>${esc(x.q)}</p><div class="opts">${o.map((a,j)=>`<span class="op"><b>${L[j]}</b>${esc(a)}</span>`).join('')}</div></li>`;});
  h+=`</ol>`;
  if(lv.tell)h+=`<h3 class="part">Write it</h3><p class="prompt">${esc(lv.tell)}</p>${lines(kid==='ada'?5:7)}`;
  if(lv.do)h+=`<h3 class="part">Try it <small>if you have time</small></h3><p class="prompt">${esc(lv.do)}</p>`;
  return h+`</section>`;
}

// ---------- reading, writing, bible ----------
function readingSheet(kid){
  const bk=READING[kid].books[PLAN.kids[kid].readingBook||0],pr=NARRATE[kid==='cady'?'big':'mid'];
  let qs=[...Array(10).keys()].map(i=>pr[(dayN*3+i)%pr.length]).filter((v,i,a)=>a.indexOf(v)===i).slice(0,kid==='cady'?4:3);
  qs=[(kid==='cady'?'Before today: what happened in the last chapter you read?':'What happened in the last chapter?'),...qs];
  const how=kid==='cady'?'Read the next chapter on your own, about 20 minutes. Then answer in full sentences.':'Mom reads the next chapter with you, and you read a page too. Then write your answers. Short sentences are fine.';
  let h=head(kid,'Reading',bk.t,'READING',`${esc(bk.a)}. ${how}`);
  h+=`<div class="row"><span class="fill">Chapter number <span class="ab"><i></i></span></span><span class="fill">Started reading at <span class="ab wide"><i></i></span></span><span class="fill">Finished at <span class="ab wide"><i></i></span></span></div>`;
  qs.forEach((q,i)=>{h+=`<p class="prompt"><span class="num">${i+1}</span>${esc(q)}</p>${lines(3)}`;});
  return h+`</section>`;
}
function learnedN(kid){const p=PLAN.kids[kid].wsc;return p;}
function writingSheet(kid){
  const V=PLAN.verse,n=learnedN(kid),qa=WSC[n-1],letter='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[dayN%26],prompt=PROMPTS[dayN%PROMPTS.length];
  const w=V.text.split(/\s+/),vShort=V.text;
  let h=head(kid,'Writing','Writing sheet','WRITING');
  if(kid==='soren')h+=`<h3 class="part">Trace your name</h3><div class="trace big">Soren</div><div class="trace big">Soren</div>${lines(1,'tall')}
    <h3 class="part">Letter of the day: ${letter} ${letter.toLowerCase()}</h3><div class="trace big">${(letter+' ').repeat(5)} ${(letter.toLowerCase()+' ').repeat(5)}</div>${lines(1,'tall')}
    <h3 class="part">Draw something that starts with ${letter}</h3><div class="draw"></div>`;
  else if(kid==='ada')h+=`<h3 class="part">Copy the verse <small>${esc(V.ref)}</small></h3><div class="trace">${esc(vShort)}</div>${lines(2,'mid')}
    <h3 class="part">Catechism ${n}: copy the answer</h3><p class="src">${esc(qa[1])}</p>${lines(3,'mid')}
    <h3 class="part">Write one sentence about your day</h3>${lines(2,'mid')}`;
  else h+=`<h3 class="part">Copywork <small>${esc(V.ref)}</small></h3><p class="src">${esc(V.text)}</p>${lines(3)}
    <h3 class="part">Catechism ${n}</h3><p class="src">${esc(qa[0]+' '+qa[1])}</p>${lines(3)}
    <h3 class="part">Write 3 to 5 sentences</h3><p class="prompt">${esc(prompt)}</p>${lines(9)}`;
  return h+`</section>`;
}
function bibleSheet(kid){
  const V=PLAN.verse,n=learnedN(kid),newest=n-1;
  // review spread evenly through what they've learned, newest first (the app picks at random; paper picks a spread)
  const picks=[newest];const want=kid==='soren'?Math.min(3,n):9;
  for(let j=0;picks.length<want&&j<n;j++){const i=Math.floor((j+1)*(n-1)/(want)+dayN)%Math.max(1,newest);if(!picks.includes(i))picks.push(i);}
  for(let i=0;picks.length<want&&i<n;i++)if(!picks.includes(i))picks.push(i);
  let h=head(kid,'Bible & Catechism','Verse and catechism','BIBLE');
  const words=V.text.split(/\s+/);
  if(kid==='soren'){
    h+=`<p class="parent">For Mom or Dad: say each one with Soren, then let him try alone. Tick the box only if he said it on his own.</p>`;
    h+=`<div class="say"><span class="tick"></span><div><b>Memory verse, ${esc(V.ref)}</b><p>${esc(V.text)}</p></div></div>`;
    picks.sort((a,b)=>a-b).forEach(i=>{h+=`<div class="say"><span class="tick"></span><div><b>Q${i+1}. ${esc(WSC[i][0])}</b><p>${esc(WSC[i][1])}</p></div></div>`;});
    return h+`</section>`;}
  const blanks=[...words.keys()].filter(i=>words[i].replace(/\W/g,'').length>3).sort((a,b)=>hash(words[a]+a)-hash(words[b]+b)).slice(0,kid==='cady'?4:3).sort((a,b)=>a-b);
  blanks.forEach((b,j)=>key(kid,'BIBLE','V'+(j+1),words[b].replace(/[^\w']/g,'')));
  h+=`<h3 class="part">Fill in the verse <small>${esc(V.ref)}</small></h3><p class="verse fillv">${words.map((w,i)=>blanks.includes(i)?`<span class="blank"><i>${blanks.indexOf(i)+1}</i></span>${w.replace(/[\w']+/,'')}`:esc(w)).join(' ')}</p>`;
  const write=kid==='cady'?picks.slice(0,5):picks.slice(0,1),say=picks.filter(i=>!write.includes(i));
  h+=`<h3 class="part">Write the answer from memory <small>no peeking</small></h3>`;
  write.forEach(i=>{h+=`<p class="prompt"><span class="num">Q${i+1}</span>${esc(WSC[i][0])}</p>${lines(Math.min(4,Math.ceil(WSC[i][1].length/80)+1))}`;});
  h+=`<h3 class="part">Say these to Mom <small>Mom ticks the box if it was right</small></h3>`;
  say.forEach(i=>{h+=`<div class="say"><span class="tick"></span><div><b>Q${i+1}. ${esc(WSC[i][0])}</b></div></div>`;});
  h+=`<div class="say"><span class="tick"></span><div><b>The whole verse, ${esc(V.ref)}</b></div></div>`;
  return h+`</section>`;
}
function phonicsSheet(kid){
  const n=PLAN.kids[kid].phonics,c0=cardsFor(n),c=[...c0.filter(x=>x.t==='sound'),...c0.filter(x=>x.t!=='sound')],LAB={sound:'Say the sound',word:'Sound it out, then say the word',tricky:'Tricky word: say it',sent:'Read the sentence'};
  let h=head(kid,'Learn to Read','Lesson '+(n+1)+' sounds','PHONICS '+(n+1),'Ten cards. Point at each one. Soren reads it first; you only say it after he tries.');
  h+=`<p class="parent">For Mom or Dad: tick the box when he gets it on his own. 8 of 10 moves him to the next lesson.</p><div class="cards">`;
  c.forEach((x,i)=>{key(kid,'PHONICS '+(n+1),i+1,x.x);h+=`<div class="pc"><span class="num">${i+1}</span><span class="pl">${LAB[x.t]}</span><span class="px ${x.t}">${esc(x.x)}</span><span class="tick"></span></div>`;});
  return h+`</div></section>`;
}
function cover(kid,list){
  const nm=kid[0].toUpperCase()+kid.slice(1);
  let h=`<section class="sheet cover"><header><div><p class="sub">OAK TREE · paper school day</p><h1>${nm}</h1><p class="lede">${DATE}</p></div><img src="art/owl.svg" alt="" class="owl"></header>`;
  h+=kid==='soren'?`<p class="intro">Mom or Dad helps with every page today. Do them in this order and tick each one when it's done.</p>`:`<p class="intro">${nm}, the iPad is with Dad today, so school is on paper. Do the pages in this order, in pencil. Tick each one off when it's done and write the times. Keep every page in the stack, even the messy ones. Dad scans them tonight and your acorns go on your tree.</p>`;
  h+=`<table class="list"><thead><tr><th></th><th>Subject</th><th>Started</th><th>Finished</th><th>Mom</th></tr></thead><tbody>${list.map(t=>`<tr><td><span class="tick"></span></td><td>${esc(t)}</td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`;
  h+=kid==='soren'?`<p class="foot">For Mom: tick the boxes on the reading cards and Bible page when Soren says it on his own. On math, write down what he says; don't mark it right or wrong. Initial each subject when it's done.</p></section>`:`<p class="foot">For Mom: please don't mark the answers. Just initial each subject when it's done. Dad's computer grades the scans the same way the iPad would.</p></section>`;
  return h;
}

const CSS=fs.readFileSync(new URL('./ws_print.css',import.meta.url),'utf8');
const browser=await chromium.launch();
for(const kid of PLAN.order){
  const P=PLAN.kids[kid],parts=[],list=[];
  for(const s of P.subjects){
    if(s.t==='math'){for(const d of s.days){const m=mathDay(kid,d);parts.push(m.html);list.push(m.title);}}
    else if(s.t==='science'){const les=LESSONS.science[s.i];parts.push(mcLesson(kid,'science',les,P.tier,'SCIENCE '+(s.i+1),{subj:'Science · Lesson '+(s.i+1),sub:esc(les.book||'')}));list.push('Science: '+les.title);}
    else if(s.t==='worldview'){const les=s.extra?EXTRA.worldview.find(x=>x.id===s.extra):LESSONS.worldview[s.i];parts.push(mcLesson(kid,'worldview',les,P.tier,s.extra?'WORLDVIEW '+s.extra:'WORLDVIEW '+(s.i+1),{subj:'Worldview'+(s.extra?'':' · Lesson '+(s.i+1)),assign:kid==='ada'&&les.assign?les.assign.replace('and read them.','and read them with Mom.'):les.assign}));list.push('Worldview: '+les.title);}
    else if(s.t==='history'){const les=EXTRA.history.find(x=>x.n===s.n);parts.push(mcLesson(kid,'history',les,P.tier,'HISTORY MOH '+s.n,{subj:'History · Mystery of History, lesson '+s.n,read:false,qhead:'Hunt for these answers, book open',noTop:1,assign:`Find Lesson ${s.n} in The Mystery of History, Volume I. It starts on page ${les.page}. Read the whole lesson${kid==='ada'?' with Mom':''}, then answer with the book open.`}));list.push('History: Mystery of History '+s.n+', '+les.title);}
    else if(s.t==='reading'){parts.push(readingSheet(kid));list.push('Reading: '+READING[kid].books[P.readingBook||0].t);}
    else if(s.t==='writing'){parts.push(writingSheet(kid));list.push('Writing');}
    else if(s.t==='bible'){parts.push(bibleSheet(kid));list.push('Bible & Catechism');}
    else if(s.t==='phonics'){parts.push(phonicsSheet(kid));list.push('Learn to Read: lesson '+(P.phonics+1));}
  }
  const page=await browser.newPage();
  await page.goto('http://127.0.0.1:8766/math.html?kid='+kid,{waitUntil:'load'});await page.waitForTimeout(800);
  await page.evaluate(({html,css})=>{document.querySelectorAll('script').forEach(s=>s.remove());
    const st=document.createElement('style');st.textContent=css;document.head.append(st);
    const l=document.createElement('link');l.rel='stylesheet';l.href='fonts.css';document.head.append(l);
    document.body.className='paper';document.body.innerHTML=html;
    document.querySelectorAll('.pic').forEach(d=>{try{d.innerHTML=pic(JSON.parse(d.dataset.pic));}catch(e){d.textContent='';}if(!d.innerHTML.trim())d.remove();});
  },{html:cover(kid,list)+parts.join(''),css:CSS});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);
  const nm=kid.toUpperCase();
  await page.pdf({path:`${OUT}/${PLAN.date}_${kid}.pdf`,format:'Letter',printBackground:true,margin:{top:'0.45in',bottom:'0.55in',left:'0.5in',right:'0.5in'},displayHeaderFooter:true,headerTemplate:'<span></span>',
    footerTemplate:`<div style="font:9px Helvetica,Arial;width:100%;padding:0 0.5in;display:flex;justify-content:space-between;color:#555"><span>${nm} · ${DATE}</span><span>page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`});
  await page.screenshot({path:`${OUT}/${kid}_preview.png`,fullPage:true});
  await page.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/${PLAN.date}_answer_key.json`,JSON.stringify({date:PLAN.date,plan:PLAN,key:KEY},null,1));
console.log('ok',Object.keys(KEY).map(k=>k+':'+Object.keys(KEY[k]).length).join(' '));
