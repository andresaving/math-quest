/* hands the microphone's samples to ear.js, about 47 times a second */
class EarFeed extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.i=0;}
  process(inputs){const x=inputs[0]&&inputs[0][0];if(x)for(let k=0;k<x.length;k++){this.b[this.i++]=x[k];if(this.i===1024){this.port.postMessage(this.b.slice());this.i=0;}}return true;}}
registerProcessor('ear-feed',EarFeed);
