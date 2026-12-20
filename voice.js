/* OAK TREE voice: one natural voice for every page.
   Picks the best English voice the device has (Premium > Enhanced > Natural), never a novelty voice,
   and reads sentence by sentence with short pauses so it breathes instead of droning. */
(function(){
'use strict';
const SS=window.speechSynthesis;
const NOVELTY=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)\b/i;
const GOOD=['ava','zoe','samantha','allison','susan','nicky','evan','nathan','tom','joelle','noelle','google us english','microsoft aria','microsoft jenny'];
let best=null;
function score(v){
  if(!/^en[-_]/i.test(v.lang)||NOVELTY.test(v.name))return -1;
  const n=(v.name+' '+v.voiceURI).toLowerCase();let s=0;
  if(/premium/.test(n))s+=100;else if(/enhanced/.test(n))s+=60;else if(/natural|neural|online/.test(n))s+=50;
  const nm=v.name.toLowerCase(),g=GOOD.findIndex(x=>new RegExp('\\b'+x+'\\b').test(nm));if(g>=0)s+=30-g;
  if(/en[-_]us/i.test(v.lang))s+=8;
  if(v.localService)s+=2;
  return s;}
function pick(){if(!SS)return;const vs=SS.getVoices();best=null;let top=-1;for(const v of vs){const s=score(v);if(s>top){top=s;best=v;}}}
if(SS){pick();SS.addEventListener?SS.addEventListener('voiceschanged',pick):(SS.onvoiceschanged=pick);}
const ABBR=/\b(Mr|Mrs|Ms|Dr|St|Mt|vs|etc|e\.g|i\.e|No)\.$/i;
function chunks(t){const x=String(t).replace(/\s+/g,' ').trim();const raw=x.split(/(?<=[.!?;:]["”’)]*)\s+/);const out=[];for(const p of raw){if(out.length&&ABBR.test(out[out.length-1]))out[out.length-1]+=' '+p;else out.push(p);}return out.map(s=>s.trim()).filter(Boolean);}
let gen=0,active=null;
function speak(t,o={}){
  if(!SS||!t)return;if(!best)pick();const busy=SS.speaking||SS.pending;if(busy){try{SS.cancel();}catch(e){}}
  const my=++gen,parts=chunks(t);let i=0;
  const next=()=>{if(my!==gen||i>=parts.length)return;const s=parts[i++];
    const u=new SpeechSynthesisUtterance(s);active=u;
    if(best)u.voice=best;u.lang=best?best.lang:'en-US';
    u.rate=o.rate||(best&&/premium|enhanced/i.test(best.name+best.voiceURI)?1:.95);
    u.pitch=o.pitch||1;u.volume=1;
    u.onend=()=>{active=null;setTimeout(next,/[?!]["”’)]*$/.test(s)?260:/[.]["”’)]*$/.test(s)?200:110);};
    u.onerror=e=>{active=null;if(e&&(e.error==='canceled'||e.error==='interrupted'))return;setTimeout(next,50);};
    SS.speak(u);};
  busy?setTimeout(next,60):next();}
function stop(){gen++;active=null;try{SS&&SS.cancel();}catch(e){}}
function info(){if(!best)pick();const v=best;return v?{name:v.name,quality:/premium/i.test(v.name+v.voiceURI)?'premium':/enhanced/i.test(v.name+v.voiceURI)?'enhanced':/natural|neural|online/i.test(v.name+v.voiceURI)?'natural':'standard'}:{name:'none',quality:'none'};}
window.OAKVOICE={speak,stop,info,pick};
})();
