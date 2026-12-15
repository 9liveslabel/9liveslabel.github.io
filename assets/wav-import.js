export async function importWav(file,official=false){
  if(file.size>200*1024*1024)throw Error('Choose a WAV up to 200 MB.');
  const bytes=await file.arrayBuffer();
  const tag=i=>String.fromCharCode(...new Uint8Array(bytes,i,4));
  if(bytes.byteLength<44||tag(0)!=='RIFF'||tag(8)!=='WAVE')throw Error('Choose a valid WAV file.');
  const ctx=new OfflineAudioContext(2,1,44100);
  const audio=await ctx.decodeAudioData(bytes).catch(()=>{throw Error('Could not decode WAV. Try a PCM WAV.');});
  if(audio.duration<8||(!official&&audio.duration>240))throw Error('Choose at least 8 seconds of audio'+(official?'.':' and at most 4 minutes.'));
  if(audio.numberOfChannels>2)throw Error('Choose a mono or stereo WAV.');
  // Leave space for MP3 encoder delay within the four-minute chart limit.
  const channels=Array.from({length:audio.numberOfChannels},(_,i)=>audio.getChannelData(i).slice(0,44100*240-2304));
  const worker=new Worker(new URL('./wav-encode.js',import.meta.url));
  try{
    const blob=await new Promise((resolve,reject)=>{
      worker.onmessage=e=>resolve(e.data);
      worker.onerror=()=>reject(Error('WAV conversion failed. Please retry.'));
      worker.postMessage(channels,channels.map(c=>c.buffer));
    });
    if(!blob.size||blob.size>6291456)throw Error('Converted audio exceeds 6 MB.');
    return new File([blob],file.name.replace(/\.wav$/i,'.mp3'),{type:'audio/mpeg'});
  }finally{worker.terminate();}
}
