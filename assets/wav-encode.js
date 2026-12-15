// Encode in a worker so the editor stays responsive. See lame-LICENSE.txt.
importScripts('./lame-1.2.1.min.js');
self.onmessage=({data:channels})=>{
  const encoder=new lamejs.Mp3Encoder(channels.length,44100,192);
  const parts=[];
  for(let i=0;i<channels[0].length;i+=1152){
    const pcm=channels.map(ch=>Int16Array.from(ch.subarray(i,i+1152),v=>Math.round(Math.max(-1,Math.min(1,v))*32767)));
    parts.push(encoder.encodeBuffer(...pcm));
  }
  parts.push(encoder.flush());
  postMessage(new Blob(parts,{type:'audio/mpeg'}));
};
