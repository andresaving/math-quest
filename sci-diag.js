/* OAK TREE science check-up: a one-time adaptive diagnostic, taken the first time a kid opens Science.
   Five strands, grades K (0) to 6. Each strand starts near the kid's level, steps up after a right answer and
   down after a miss or "I don't know yet". No right/wrong feedback for the kid: it only finds where to start.
   Result is kept per device (localStorage oakSciDiag:<kid>) and sent to Dad's log as kind "sciDiag". */
(function(){
'use strict';
const U=window.SCHOOL_APP;if(!U)return;
const {h,clear,sheet,say,pwBtn,finished,app,KIDS}=U;
const STRANDS={life:'Living things',earth:'Earth and space',phys:'Forces and energy',matter:'Matter',inq:'Doing science'};
// [grade, question, right answer, wrong, wrong]
const BANK={
life:[
 [0,'Which of these is a living thing?','A mushroom','A seashell','A cloud'],
 [0,'What do all animals need to live?','Food, water and air','Food and sunlight only','Water and soil'],
 [1,'What do a plant\'s roots do?','Take in water from the soil','Make the plant\'s food','Make seeds'],
 [1,'A baby frog is called a…','Tadpole','Cub','Chick'],
 [2,'What do plants need to make their own food?','Sunlight, water and carbon dioxide','Soil, water and oxygen','Sunlight and soil only'],
 [2,'Which animal is a mammal?','A whale','A shark','A penguin'],
 [3,'Which is a butterfly\'s life cycle in order?','Egg, caterpillar, chrysalis, butterfly','Caterpillar, egg, butterfly, chrysalis','Egg, chrysalis, butterfly, caterpillar'],
 [3,'In grass → rabbit → fox, what happens to the foxes if the grass dies off?','There are fewer foxes, because rabbits go hungry','There are more foxes','Nothing, foxes don\'t eat grass'],
 [4,'Which blood vessels carry blood away from the heart?','Arteries','Veins','Nerves'],
 [4,'An animal that eats only plants is a…','Herbivore','Carnivore','Decomposer'],
 [5,'Which part of a plant cell uses light to make food?','Chloroplast','Nucleus','Cell wall'],
 [5,'Fungi and bacteria that break down dead things are…','Decomposers','Producers','Predators'],
 [6,'What carries the instructions that make you look like your parents?','DNA','Proteins in your blood','Your cells\' energy'],
 [6,'In photosynthesis, plants take in carbon dioxide and give off…','Oxygen','Nitrogen','Carbon monoxide']],
earth:[
 [0,'What did God make on the fourth day to give light to the earth?','The sun, moon and stars','Light and darkness','The sky and seas'],
 [0,'Clouds are made of…','Tiny drops of water','Smoke','Cotton-like gas from the sun'],
 [1,'Why do we have day and night?','The earth spins around once a day','The sun goes around the earth each day','The earth goes around the sun each day'],
 [1,'Which season is usually the coldest?','Winter','Summer','Spring'],
 [2,'What is the closest star to Earth?','The sun','The North Star','The moon'],
 [2,'Rain, snow and hail are all called…','Precipitation','Evaporation','Erosion'],
 [3,'How long does Earth take to go around the sun once?','About one year','One day','One month'],
 [3,'Wind and water carrying away bits of rock and soil is called…','Erosion','Melting','Freezing'],
 [4,'Why does the moon seem to change shape?','We see different amounts of its sunlit side','Earth\'s shadow covers it every night','The moon grows and shrinks'],
 [4,'Rock that forms when lava cools is…','Igneous','Sedimentary','Metamorphic'],
 [5,'Why is it warmer in summer?','Earth\'s tilt makes sunlight hit us more directly','Earth is much closer to the sun','The sun burns hotter in summer'],
 [5,'Which layer of Earth do we live on?','The crust','The mantle','The core'],
 [6,'What keeps the planets moving around the sun?','Gravity','Wind','Magnetism'],
 [6,'Fossils are found most often in which kind of rock?','Sedimentary','Igneous','Metamorphic']],
phys:[
 [0,'What makes a ball start to roll?','A push or a pull','Its weight alone','The air around it'],
 [0,'Which one will a magnet pick up?','A steel paper clip','A wooden spoon','A plastic cup'],
 [1,'Sound is made when something…','Vibrates (shakes back and forth)','Gets hot','Is pressed flat'],
 [1,'What pulls things down to the ground?','Gravity','Air pressure','Magnetism'],
 [2,'Which lets light pass through?','Clear glass','Wood','A brick'],
 [2,'Rubbing your hands together warms them. That is because of…','Friction','Magnetism','Gravity'],
 [3,'Which is a good conductor of electricity?','Copper wire','Rubber','Glass'],
 [3,'A light bulb changes electrical energy into…','Light and heat','Light only','Light and sound'],
 [4,'Light bouncing off a mirror is called…','Reflection','Refraction','Absorption'],
 [4,'What does a lever help you do?','Lift something heavy with less force','Make something lighter','Lift with no force at all'],
 [5,'Which needs more force to get moving?','A full wagon','An empty wagon','They need the same'],
 [5,'A straw looks bent in a glass of water because light…','Bends as it goes from water to air','Bounces back off the water','Stops inside the water'],
 [6,'Newton\'s first law says a moving object…','Keeps moving unless a force acts on it','Always slows down by itself','Speeds up forever'],
 [6,'Energy stored in a stretched rubber band is…','Potential energy','Kinetic energy','Sound energy']],
matter:[
 [0,'Ice, water and steam are…','The same stuff in different forms','Three different substances','Only found in winter'],
 [0,'Which one is a liquid?','Honey','Sand','Butter from the fridge'],
 [1,'What happens to ice cream left in the sun?','It melts','It evaporates right away','It gets heavier'],
 [1,'Which one floats in water?','A cork','A rock','A coin'],
 [2,'The three common states of matter are…','Solid, liquid and gas','Solid, liquid and powder','Hard, soft and runny'],
 [2,'When water boils, it turns into…','Steam, a gas','Ice','Salt'],
 [3,'Water drops forming on the outside of a cold glass is…','Condensation','Evaporation','Melting'],
 [3,'Salt stirred into water until you can\'t see it makes a…','Solution','Solid','Gas'],
 [4,'Everything around us is made of tiny particles called…','Atoms','Cells','Molecules of air'],
 [4,'Which is a chemical change?','Burning wood','Cutting paper','Melting ice'],
 [5,'Mass means…','How much matter something has','How big it looks','How hot it is'],
 [5,'H₂O is the chemical formula for…','Water','Salt','Air'],
 [6,'Which is a sign that a chemical reaction happened?','A new substance forms, like gas bubbles','It changed shape','It was cut in half'],
 [6,'An element is…','A pure substance made of one kind of atom','A mixture of many things','A kind of rock']],
inq:[
 [0,'Which sense do you use to tell if bread is fresh by its smell?','Smell','Touch','Hearing'],
 [0,'Best way to know how tall a plant grew?','Measure it each week','Look at it once','Ask someone to guess'],
 [1,'Looking carefully and writing down what you see is called…','Observing','Predicting','Concluding'],
 [1,'Which tool tells how hot or cold something is?','A thermometer','A ruler','A scale'],
 [2,'Which tool tells how heavy something is?','A scale','A thermometer','A magnifying glass'],
 [2,'A guess you can test with an experiment is a…','Hypothesis','Conclusion','Recipe'],
 [3,'Why do scientists repeat an experiment?','To check they get the same result','To get a different answer','Because one try is never written down'],
 [3,'We can study nature because God made the world…','Orderly, and He upholds it so it acts the same way','By chance, so it just happens to be regular','To change its rules from day to day'],
 [4,'In a fair test you change…','Only one thing at a time','Two things, to save time','Everything except the result'],
 [4,'Which tool lets you see tiny cells?','A microscope','A telescope','A periscope'],
 [5,'The thing you change on purpose in an experiment is the…','Independent variable','Control','Conclusion'],
 [5,'The plants that get no fertilizer, so you can compare, are the…','Control group','Hypothesis','Results'],
 [6,'When your data shows a clear pattern, you can…','Draw a conclusion','Stop recording','Throw out results that don\'t fit'],
 [6,'One kilogram is how many grams?','1,000','100','10']]
};
const START={small:0,mid:2,big:4},PER={small:3,mid:4,big:4};
const KEY=k=>'oakSciDiag:'+k;
const result=k=>{try{return JSON.parse(localStorage.getItem(KEY(k)));}catch(e){return null;}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const GR=g=>g===0?'K':String(g);

function diag(k){
  clear();app.append(sheet(k));app.querySelector('.top h1').textContent='Science check-up';
  const age=KIDS[k].age||'mid',pre=KIDS[k].pre,per=PER[age],order=Object.keys(STRANDS);
  const used=new Set(),ans=[],cur={};order.forEach(s=>cur[s]=START[age]);
  const plan=[];for(let r=0;r<per;r++)order.forEach(s=>plan.push(s));   // rotate strands so no one area drags
  const total=plan.length;let n=0;
  const pickQ=s=>{const g0=cur[s];for(let d=0;d<=6;d++)for(const g of [g0-d,g0+d]){const q=BANK[s].find((x,i)=>x[0]===g&&!used.has(s+i));if(q){used.add(s+BANK[s].indexOf(q));return q;}}return null;};
  const body=h('div');
  const intro=h('div',{class:'card diag-intro'},
    h('p',{class:'tag'},'Before science lessons start'),
    h('h2',{class:'les-title'},'Let\'s see what you know'),
    h('p',{class:'q sm'},'God made a world full of order and wonder, and science is how we study it. These questions help us find the right place to start.'),
    h('div',{class:'diag-ok'},
      h('p',{},h('b',{},'It\'s okay to get stuck.')),
      h('p',{},'Some questions are meant to be too hard. Nobody gets them all. If you don\'t know, tap "I don\'t know yet". That helps us just as much as a right answer.'),
      h('p',{},'No acorns are lost, and there is no passing or failing.')),
    h('p',{class:'hint'},total+' questions, about '+Math.round(total*0.4)+' minutes.'),
    h('button',{class:'big gold',on:{click:()=>{intro.remove();body.style.display='';next();}}},pre?'Start, with Mom or Dad':'Start'));
  body.style.display='none';app.append(intro,body);
  say(k,'Science check-up. Some questions are meant to be too hard. If you don\'t know, tap I don\'t know yet. That is okay.');
  function next(){
    if(n>=total)return done();
    const s=plan[n],q=pickQ(s);if(!q){n++;return next();}
    const [g,text,right,...wrong]=q,opts=shuffle([right,...wrong]);
    const pick=(a)=>{const ok=a===right;ans.push({s,g,q:text,a:a||null,right,ok});cur[s]=Math.max(0,Math.min(6,cur[s]+(ok?1:-1)));n++;OakMotion.soft(next,body);};
    body.innerHTML='';
    body.append(h('div',{class:'card qa diag-q'},
      h('p',{class:'tag'},'Question '+(n+1)+' of '+total+', '+STRANDS[s]),
      h('div',{class:'diag-bar','aria-hidden':'true'},h('i',{style:'width:'+Math.round(n/total*100)+'%'})),
      h('p',{class:'q sm'},text),
      pre?h('button',{class:'listen',on:{click:()=>say(k,text+' '+opts.join('. '))}},'Read it to me'):null,
      h('div',{class:'opts'},...opts.map(o=>h('button',{class:'opt',on:{click:()=>pick(o)}},h('span',{class:'opt-label'},o)))),
      h('button',{class:'big ghost diag-idk',on:{click:()=>pick(null)}},'I don\'t know yet'),
      n>=Math.floor(total/2)&&n<Math.floor(total/2)+1?h('p',{class:'hint'},'Halfway. You\'re doing great just by trying.'):null));
    say(k,text+' '+opts.join('. '));body.scrollIntoView({block:'start'});
  }
  function done(){
    const lv={};order.forEach(s=>{const a=ans.filter(x=>x.s===s),hi=a.filter(x=>x.ok).map(x=>x.g);lv[s]=hi.length?Math.max(...hi):-1;});
    const rec={date:new Date().toISOString(),levels:lv,answers:ans};
    try{localStorage.setItem(KEY(k),JSON.stringify(rec));}catch(e){}
    try{const b=new URLSearchParams();b.set('entry.139038487',JSON.stringify({v:1,app:'school',kind:'sciDiag',kid:k,levels:lv,right:ans.filter(x=>x.ok).length,of:ans.length,idk:ans.filter(x=>!x.a).length,answers:ans.map(x=>[x.s,x.g,x.ok?1:x.a?0:-1]),date:rec.date}));
      fetch('https://docs.google.com/forms/d/e/1FAIpQLSfnTJwUcO3ejDZ9ABLv23JRaMsECuYFQmzXw_-VUBu-rpN4cw/formResponse',{method:'POST',mode:'no-cors',body:b}).catch(()=>{});}catch(e){}
    body.innerHTML='';
    body.append(h('div',{class:'card diag-done'},
      h('h2',{class:'les-title'},'All done. Thank you!'),
      h('p',{class:'q sm'},'You tried every question, and that was the whole job. Now we know where your science lessons should start.'),
      pwBtn('Parent PIN: see the results',()=>parentView(k,rec))));
    say(k,'All done. Thank you for trying every question.');
  }
}
function parentView(k,rec){
  clear();app.append(sheet(k));app.querySelector('.top h1').textContent='Science check-up';
  const order=Object.keys(STRANDS);
  const lvTxt=g=>g<0?'Start at the beginning (K)':'Solid through grade '+GR(g);
  app.append(h('div',{class:'card grade diag-res'},
    h('p',{class:'tag'},'Results for '+KIDS[k].name),
    h('p',{class:'g-verdict'},rec.answers.filter(x=>x.ok).length+' of '+rec.answers.length+' right, '+rec.answers.filter(x=>!x.a).length+' "don\'t know yet". The questions got harder after each right answer, so misses are expected.'),
    h('ul',{class:'diag-levels'},...order.map(s=>h('li',{},h('b',{},STRANDS[s]),h('span',{},lvTxt(rec.levels[s]))))),
    h('ol',{class:'g-list'},...rec.answers.map(x=>h('li',{class:x.ok?'ok':'no'},h('span',{class:'g-mark','aria-label':x.ok?'right':'missed'},x.ok?'✓':x.a?'✗':'?'),
      h('span',{class:'g-q'},x.q,h('small',{},STRANDS[x.s]+', grade '+GR(x.g)+(x.ok?'':'. Answer: '+x.right+(x.a?'. Picked: '+x.a:'. Said: don\'t know yet'))))))),
    h('button',{class:'big gold',on:{click:()=>finished(k,'science',{pass:true})}},'Finish')));
}
const orig=U.lesson;
if(orig)U.lesson=function(k,s){if(s==='science'&&!result(k))return diag(k);return orig.apply(this,arguments);};
U.sciDiag={diag,result,parentView,BANK,STRANDS};
})();
