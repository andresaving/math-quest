/* OAK TREE Learn to Read: Soren's daily phonics lesson.
   Systematic synthetic phonics: one new sound a day in a fixed order (s a t i p n first, so blending starts on
   day 4), then sounding out real words made only of sounds he knows, tricky words by sight, and decodable
   sentences. Ten cards a day. The app never says the answer first: he reads, then may tap "Hear it" to check.
   A parent marks each card on the graded sheet; 80% moves to the next lesson, less repeats it.
   Progress: localStorage oakPhonics:<kid> {n, log}; each result goes to Dad's log as kind "phonics". */
(function(){
'use strict';
const U=window.SCHOOL_APP;if(!U)return;
const {h,clear,sheet,say,pwBtn,finished,app,KIDS}=U;
// [grapheme, keyword, where the sound is in the keyword]
const SEQ=[
 ['s','sun'],['a','ant'],['t','tent'],['i','insect'],['p','pan'],['n','net'],
 ['c','cat'],['k','kite'],['ck','duck','end'],['e','egg'],['h','hat'],['r','rat'],['m','map'],['d','dog'],
 ['g','goat'],['o','octopus'],['u','umbrella'],['l','leg'],['f','fish'],['b','bat'],
 ['ai','rain','middle'],['j','jam'],['oa','boat','middle'],['ie','pie','end'],['ee','tree','end'],['or','fork','middle'],
 ['z','zip'],['w','web'],['ng','ring','end'],['v','van'],['oo','moon','middle'],['oo','book','middle'],
 ['y','yes'],['x','box','end'],['ch','chip'],['sh','ship'],['th','this'],['th','thin'],
 ['qu','queen'],['ou','out'],['oi','coin','middle'],['ue','blue','end'],['er','her','end'],['ar','car','end']];
const TRICKY=[[10,'I'],[12,'the'],[14,'he'],[15,'she'],[16,'me'],[17,'we'],[18,'be'],[20,'was'],[21,'to'],[22,'do'],[23,'are'],[24,'all'],
 [25,'of'],[26,'you'],[27,'your'],[28,'come'],[29,'some'],[30,'said'],[31,'here'],[32,'there'],[33,'they'],[34,'go'],[35,'no'],[36,'so'],
 [37,'my'],[38,'one'],[39,'by'],[40,'only'],[41,'old'],[42,'like'],[43,'have']];
const WORDS=('sat at tap pat pin tip sit pit nap tin pan an in it ant snap tan nip sip spin '+
 'cat can cap kid kit kin back kick neck pick sick pet pen ten net tent hat him hit hip hen rat ran rip red rim man map mat met men dad did dip den sad mad pad had ram mend crab '+
 'got dog dot hot pot not on off up run sun cup bun hug mud pup log leg let lip lot fan fit fun fog bat bag big bed bud bin gum gas sock duck luck rock rug dug pond '+
 'rain tail mail pain sail aim jam jet jog jug job boat goat coat road soap toad toast pie tie lie tree feet see bee seed need green sleep fork corn sort horn torn '+
 'zip zap buzz web win wet wig wag swim ring sing king long song bang van vet vest moon food soon cool book look good foot wood '+
 'yes yet yum yell box fox six mix wax chip chin chop much rich lunch chick ship shop fish dish wish shell shed this that them then thin thick bath moth '+
 'quit quiz quack queen out loud shout cloud coin soil boil oil blue glue clue her fern hammer car park star farm jar dark pink still').split(' ');
const SENT=['I can tap it.','The cat sat on a mat.','Dad had a red hat.','The dog dug in the mud.','Sit on the rug.','Get the big red bag.',
 'God is good to us.','A fox is in a box.','The duck can swim.','We need a green tree.','She has a pink pig.','The goat is on the road.',
 'He can see the moon.','I like my red ship.','The king had a ring.','Look at the big book.','The queen has a coin.','Run to the car in the park.',
 'They sat on a log by the pond.','Come and see the fish.','Here is my jam and toast.','You and I can go to the farm.','Some of the cups are red.',
 'The chick is in the shed.','Do not get wet in the rain.','Be still and look at the star.'];
const MULTI=['ck','ai','oa','ie','ee','or','ng','oo','ch','sh','th','qu','ou','oi','ue','er','ar'];
const LESSONS=[[0,1,2],...SEQ.slice(3).map((_,i)=>[i+3])]; // lesson 1 teaches s, a, t so he can blend 'at' and 'sat' on day one
const KEY=k=>'oakPhonics:'+k;
const load=k=>{try{return JSON.parse(localStorage.getItem(KEY(k)))||{n:0,log:[]};}catch(e){return{n:0,log:[]};}};
const store=(k,v)=>{try{localStorage.setItem(KEY(k),JSON.stringify(v));}catch(e){}};
const lastIdx=n=>n<LESSONS.length?LESSONS[n][LESSONS[n].length-1]:SEQ.length-1;
// oo and th each have two sounds; words with the second one wait for that lesson
const SECOND={};SEQ.forEach((x,i)=>{if(SEQ.findIndex(y=>y[0]===x[0])<i)SECOND[x[0]]=i;});
const LATE={book:'oo',look:'oo',good:'oo',foot:'oo',wood:'oo',bath:'th',moth:'th',thick:'th',thin:'th'};
const wordOk=(w,known,li)=>decodable(w,known)&&!(LATE[w]&&li<SECOND[LATE[w]]);
const knownAt=n=>new Set(SEQ.slice(0,lastIdx(n)+1).map(x=>x[0]));
const trickyAt=n=>TRICKY.filter(t=>t[0]<=lastIdx(n)).map(t=>t[1].toLowerCase());
// can this word be sounded out with these graphemes? (double letters like ll, ss, ff, zz count as one sound)
function decodable(w,known){w=w.toLowerCase();let i=0;
  while(i<w.length){let hit=0;
    for(const g of MULTI)if(w.startsWith(g,i)){if(!known.has(g))return false;hit=g.length;break;}
    if(!hit&&w[i+1]===w[i]&&known.has(w[i]))hit=2;
    if(!hit&&known.has(w[i]))hit=1;
    if(!hit)return false;i+=hit;}
  return true;}
const readable=(sent,known,tricky)=>sent.replace(/[.,!?]/g,'').split(' ').every(t=>tricky.includes(t.toLowerCase())||t==='a'&&known.has('a')||t==='is'&&known.has('s')&&known.has('i')||t==='has'&&known.has('h')&&known.has('s')||decodable(t,known));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

function cardsFor(n){
  const known=knownAt(n),tricky=trickyAt(n),out=[];
  if(n<LESSONS.length){
    const L=LESSONS[n],li=lastIdx(n),g=SEQ[li][0],NGs=new Set(L.map(i=>SEQ[i][0])),past=[...new Map(shuffle(SEQ.slice(0,L[0]).map((x,i)=>[x[0],i]))).entries()].filter(([g])=>!NGs.has(g));
    const recentG=new Set(SEQ.slice(Math.max(0,li-4),li+1).map(x=>x[0]));
    const words=shuffle(WORDS.filter(w=>wordOk(w,known,li)));const NG=L.map(i=>SEQ[i][0]),rank=w=>(NG.some(r=>w.includes(r))?2:0)+([...recentG].some(r=>w.includes(r))?1:0);words.sort((a,b)=>rank(b)-rank(a));
    L.forEach(i=>out.push({t:'sound',x:SEQ[i][0],i}));
    words.slice(0,4).forEach(w=>out.push({t:'word',x:w}));
    const tw=TRICKY.filter(t=>t[0]<=li).map(t=>t[1]);const fresh=TRICKY.filter(t=>L.includes(t[0])).map(t=>t[1]);if(tw.length)out.push({t:'tricky',x:fresh.length?fresh[fresh.length-1]:tw[(n*5)%tw.length]});
    const sent=SENT.filter(s=>readable(s,known,tricky));if(sent.length&&li>=12)out.push({t:'sent',x:sent[n%sent.length]});
    L.forEach(i=>out.push({t:'sound',x:SEQ[i][0],i}));
    shuffle(past).forEach(([p,i])=>{if(out.length<10)out.push({t:'sound',x:p,i});});
    for(let j=0;out.length<10&&words.length;j++)out.push({t:'word',x:words[(4+j)%words.length]});
    for(let j=0;out.length<10;j++){const i=L[j%L.length];out.push({t:'sound',x:SEQ[i][0],i});}
    const first=out.shift();return [first,...shuffle(out)].slice(0,10);
  }
  // after all 44 sounds: reading practice
  const words=shuffle(WORDS.filter(w=>w.length>=4)).slice(0,5),tw=shuffle(TRICKY.map(t=>t[1])).slice(0,2),ss=shuffle(SENT).slice(0,3);
  return shuffle([...words.map(x=>({t:'word',x})),...tw.map(x=>({t:'tricky',x})),...ss.map(x=>({t:'sent',x}))]);
}
const LABEL={sound:'Say the sound',word:'Sound it out, then say the word',tricky:'Tricky word: say it',sent:'Read the sentence'};
const SPEAK={sound:'What sound does this make?',word:'Sound it out. Then say the word fast.',tricky:'This is a tricky word. Can you say it?',sent:'Read the sentence. Point to each word.'};
const hearIt=c=>{if(c.t!=='sound')return c.x;const s=SEQ[c.i]||SEQ.find(x=>x[0]===c.x),pos=s[2]||'start';return s[1]+'. You hear it '+(pos==='middle'?'in the middle':'at the '+pos)+' of '+s[1]+'.';};

function phonics(k){
  clear();app.append(sheet(k));app.querySelector('.top h1').textContent='Learn to Read';
  const st=load(k),n=st.n,cards=cardsFor(n),marks=[];let ci=0;
  const isNew=n<LESSONS.length,s=isNew?SEQ[lastIdx(n)]:null,NEW=isNew?LESSONS[n].map(i=>SEQ[i]):[];
  const body=h('div');app.append(body);
  const intro=()=>{body.innerHTML='';
    body.append(h('div',{class:'card ph-intro'},
      h('p',{class:'tag'},isNew?'Lesson '+(n+1)+' of '+LESSONS.length+(NEW.length>1?': three new sounds':': a new sound'):'Reading practice'),
      isNew?h('div',{class:'ph-big',translate:'no'},NEW.map(x=>x[0]).join(' ')):h('h2',{class:'les-title'},'You know all your sounds!'),
      isNew?h('p',{class:'q sm'},NEW.map(x=>x[0]+' as in '+x[1]).join(', ')+'.'):h('p',{class:'q sm'},'Now we read real words and sentences.'),
      isNew?h('p',{class:'hint'},'Mom or Dad: say the sound clearly and have him copy you. Trace it in the air, then on the table with one finger.'):null,
      ...(isNew?NEW.map(x=>h('button',{class:'listen',on:{click:()=>say(k,x[1]+'. '+x[1]+'. Listen for the sound.')}},'Hear '+x[1])):[]),
      h('button',{class:'big gold',on:{click:()=>OakMotion.soft(card,body)}},'Start'),
      isNew?pwBtn('He knows these already: skip ahead',()=>{store(k,{...st,n:n+1});phonics(k);},'ghost'):null));
    say(k,isNew?(NEW.length>1?'Three new sounds today. Listen. Sun. Ant. Tent.':'New sound today. You hear it in '+s[1]+'.'):'Reading practice. Let\'s read.');
  };
  const got=()=>marks.filter(Boolean).length,keep=(g,n2)=>store(k,{n:n2,log:[...(st.log||[]),{n,got:g,of:cards.length,d:new Date().toISOString().slice(0,10)}].slice(-60)});
  const passed=(g,hold)=>{log(g,true);keep(g,n+1);finished(k,'phonics',{pass:true,hold,pct:g/cards.length,back:{n}});};
  const again=g=>{log(g,false);keep(g,n);phonics(k);};
  const card=()=>{body.innerHTML='';
    if(ci>=cards.length){body.append(h('div',{class:'card'},h('p',{class:'tag'},'All done'),h('p',{class:'q sm'},got()+' of '+cards.length+' read right.'),
      ...(got()>=Math.ceil(cards.length*.8)?[h('button',{class:'big gold',on:{click:()=>passed(got(),1)}},'Finish')]:[h('button',{class:'big gold',on:{click:()=>again(got())}},'Read them again'),h('div',{style:'height:10px'}),pwBtn('Mom or Dad: change a mark',grade,'big ghost')])));say(k,'All done. '+got()+' of '+cards.length+' read right.');return;}
    const c=cards[ci];
    body.append(h('div',{class:'card ph-card'},
      h('p',{class:'tag'},(ci+1)+' of '+cards.length+'. '+LABEL[c.t]),
      h('div',{class:'ph-big ph-'+c.t,translate:'no'},c.x),
      h('div',{class:'ph-row'},
        h('button',{class:'big ghost',on:{click:()=>say(k,hearIt(c))}},'Hear it'),
        h('button',{class:'big ghost',on:{click:()=>{marks[ci]=false;ci++;OakMotion.soft(card,body);}}},'Needed help'),
        h('button',{class:'big gold',on:{click:()=>{marks[ci]=true;ci++;OakMotion.soft(card,body);}}},'Read it right'))));
    say(k,SPEAK[c.t]);
  };
  const grade=()=>{body.innerHTML='';
    body.append(U.gradeSheet({title:'Learn to Read, '+KIDS[k].name+(isNew?(NEW.length>1?', sounds ':', sound ')+NEW.map(x=>x[0]).join(' '):''),
      editable:'These are the marks you made as he read. Tap any card to change it.',
      rows:cards.map((c,i)=>({q:c.x,ok:!!marks[i],note:LABEL[c.t]})),
      onPass:rows=>passed(rows.filter(r=>r.ok).length),
      onRetry:rows=>again(rows.filter(r=>r.ok).length)}));
  };
  const log=(got,pass)=>{try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'phonics',kid:k,lesson:n,sound:isNew?NEW.map(x=>x[0]).join(' '):'practice',got,of:cards.length,pass,date:new Date().toISOString()}));
    fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}};
  intro();
}
U.phonics=phonics;U.PHONICS={LESSONS,SEQ,TRICKY,WORDS,SENT,cardsFor,decodable,load};
})();
