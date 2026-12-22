// Make the public excerpt locally. Only this worker's MP3 blob goes to Storage.
const defaultTitle='THE ROOOOK FUNK (Slowed) · vxyn.';
const defaultUrl='https://p.scdn.co/mp3-preview/8fd513e1e26aa4ef04adc2bff6293c03773d4ab2';
const rate=44100, seconds=30;

export function tourEditor(root,stats,client){
 root.innerHTML=`
 <style>
 #root #tour-music [hidden]{display:none!important}
 #root #tour-music{max-width:800px;container-type:inline-size;color:#171326;text-align:left}
 #root #tour-music .tm-live{background:radial-gradient(ellipse 100% 140% at 95% 0%,#b694ff,#7642d2 47%,#301663);padding:24px;border-radius:20px;display:grid;gap:10px;margin-bottom:20px}
 #root #tour-music .tm-live strong{color:white;line-height:1.12;font-size:clamp(21px,4.6cqw,33px);letter-spacing:-.045em!important;overflow-wrap:anywhere;font-weight:540!important}
 #root #tour-music .tm-live span{color:#f2eaff;font-size:14px}
 #root #tour-music label{display:grid;min-width:0;gap:7px;color:#2a1f40;font-size:14px;font-weight:550;letter-spacing:-.025em!important;text-transform:none}
 #root #tour-music .tm-drop{position:relative;place-items:center;padding:26px 12px;background:#f8f5ff;border-radius:18px;border:1.5px dashed #b69de6;cursor:pointer;transition:background .22s;text-align:center;font-size:17px;color:#38147e}
 #root #tour-music .tm-drop:is(:focus-within,:hover,.over){background:#eae0ff;outline:2px solid #8e64df;outline-offset:2px}
 #root #tour-music .tm-drop input{display:block;position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
 #root #tour-music .tm-drop small,#root #tour-music p{font-size:14px;line-height:1.5;color:#655c76;margin:0;letter-spacing:-.015em!important;font-weight:430}
 #root #tour-music .tm-fields{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:14px}
 #root #tour-music .tm-fields input{display:block;width:100%;padding:13px;font-size:16px}
 #root #tour-music audio{display:block;max-width:100%;width:100%;height:42px;margin-top:5px}
 #root #tour-music .tm-form,#root #tour-music .tm-clip{display:grid;gap:15px}
 #root #tour-music .tm-actions{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
 #root #tour-music .btn{padding:12px 18px;min-height:44px}
 #root #tour-music .btn:disabled{opacity:.52;cursor:default}
 #root #tour-music p.error{color:#a31748}
 @container(max-width:440px){#root #tour-music .tm-fields{grid-template-columns:minmax(0,1fr)}#root #tour-music .tm-live{padding:18px}}
 </style>
 <div class="tm-live"><span>Now on the homepage tour</span><strong></strong><audio controls preload="none" aria-label="Published tour music"></audio></div>
 <div class="tm-form">
  <label class="tm-drop">
   <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21V4M9 11l7-7 7 7M5 20v4a4 4 0 004 4h14a4 4 0 004-4v-4"/></svg>
   Drop an MP3 here or choose a file
   <small>Up to 50 MB</small><input type="file" accept=".mp3,audio/mpeg,audio/mp3" aria-label="Choose tour MP3">
  </label>
  <p>Choose where the music starts. Only the selected clip (up to 30 seconds) and title go public when you publish.</p>
  <div class="tm-clip" hidden>
   <div class="tm-fields">
    <label>Track title<input type="text" maxlength="100" autocomplete="off" placeholder="9lives"></label>
    <label>Start (seconds)<input type="number" value="0" min="0" step="0.1" inputmode="decimal"></label>
   </div>
   <audio controls preload="metadata" aria-label="Preview selected clip" hidden></audio>
  </div>
  <p role="status" aria-live="polite"></p>
  <div class="tm-actions">
   <button type="button" class="btn light tm-publish" disabled>Publish tour music</button>
   <button type="button" class="btn tm-reset" hidden>Use default music</button>
  </div>
 </div>`;
 const find=s=>root.querySelector(s);
 const drop=find('.tm-drop'),file=find('[type=file]'),fields=find('.tm-clip'),title=find('[type=text]'),start=find('[type=number]');
 const live=find('.tm-live audio'),preview=find('.tm-clip audio'),status=find('[role=status]'),save=find('.tm-publish'),reset=find('.tm-reset');
 const bucket=client.storage.from('tour-music');
 let current=stats.tour_audio||null,buffer=null,clip=null,local='',job=null,timer=0,serial=0,saving=false,alive=true;
 function info(text,error=false){
  status.textContent=text;
  status.classList.toggle('error',error);
 }
 function updateLive(name){
  find('strong').textContent=current?(name||'9lives'):defaultTitle;
  live.src=current?bucket.getPublicUrl(current).data.publicUrl:defaultUrl;
  reset.hidden=!current;
 }
 function clearClip(){
  clearTimeout(timer);
  job?.terminate();job=null;
  preview.pause();preview.hidden=true;
  preview.removeAttribute('src');preview.load();
  if(local)URL.revokeObjectURL(local);
  local='';clip=null;save.disabled=true;
 }
 function encode(){
  clearClip();
  if(!buffer||saving)return;
  if(!start.value||!start.validity.valid){
   info('Enter a start time from 0 to '+start.max+' seconds, in tenths of a second.',true);
   return;
  }
  const from=Math.round(Number(start.value)*rate);
  info('Preparing your preview…');
  timer=setTimeout(()=>{
   const fail=()=>{
    clearClip();info('Could not prepare that clip. Try another MP3 or reload the page.',true);
   };
   try{
    const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i).slice(from,from+rate*seconds));
    const worker=job=new Worker(new URL('./wav-encode.js',import.meta.url));
    worker.onerror=()=>{if(worker===job)fail()};
    worker.onmessage=({data})=>{
     if(!alive||worker!==job)return;
     worker.terminate();job=null;
     if(!(data instanceof Blob)||!data.size||data.size>1048576)return fail();
     clip=data;local=URL.createObjectURL(clip);preview.src=local;
     save.disabled=false;preview.hidden=false;
     const length=Math.min(seconds,buffer.duration-from/rate);
     info('Preview ready · '+Number(start.value)+'s – '+Number((from/rate+length).toFixed(1))+'s. '+(length<25?'The clip will loop if the tour runs longer.':''));
    };
    worker.postMessage(channels,channels.map(c=>c.buffer));
   }catch{fail()}
  },240);
 }
 async function choose(source){
  if(!source||saving)return;
  const id=++serial;
  live.pause();clearClip();buffer=null;fields.hidden=true;file.value='';
  if(!/\.mp3$/i.test(source.name)||!source.size||source.size>50*1024*1024){
   info('Choose an MP3 file up to 50 MB.',true);return;
  }
  info('Reading your MP3 on this device…');
  try{
   const raw=await source.arrayBuffer();
   if(!alive||id!==serial)return;
   const header=new Uint8Array(raw,0,3);
   if(!(header[0]===73&&header[1]===68&&header[2]===51)&&!(header[0]===255&&(header[1]&224)===224))throw Error();
   const ctx=new OfflineAudioContext(2,1,rate);
   const decoded=await ctx.decodeAudioData(raw);
   if(!alive||id!==serial)return;
   if(decoded.duration<1||decoded.numberOfChannels>2)throw Error();
   buffer=decoded;title.value=source.name.replace(/\.mp3$/i,'').slice(0,100);
   start.value='0';start.max=String(Math.floor((buffer.duration-1)*10)/10);
   fields.hidden=false;encode();
  }catch{
   if(alive&&id===serial)info('This file could not be read. Choose a playable MP3 at least one second long.',true);
  }
 }
 function lock(value){
  saving=value;
  file.disabled=title.disabled=start.disabled=reset.disabled=value;
  save.disabled=value||!clip;
 }
 async function remove(path){
  try{return !(await bucket.remove([path])).error}catch{return false}
 }
 async function publish(useDefault){
  if(saving||(!useDefault&&!clip))return;
  if(useDefault&&!confirm('Replace the current tour clip with '+defaultTitle+'?'))return;
  if(useDefault){++serial;clearClip();fields.hidden=true;buffer=null}
  lock(true);preview.pause();live.pause();
  info('Publishing tour music…');
  const previous=current;
  let added=null;
  try{
   const path=useDefault?null:crypto.randomUUID()+'.mp3';
   const name=useDefault?null:title.value.trim()||'9lives';
   if(path){
    const {error}=await bucket.upload(path,clip,{contentType:'audio/mpeg',upsert:false,cacheControl:'3600'});
    if(error)throw error;
    added=path;
   }
   // An older admin tab cannot overwrite someone else's newer selection.
   let change=client.from('label_stats').update({tour_audio:path,tour_title:name}).eq('id',1);
   change=previous?change.eq('tour_audio',previous):change.is('tour_audio',null);
   const {data,error}=await change.select('id').single();
   if(error||data?.id!==1)throw error||Error();
   current=path;
   added=null;
   if(alive){
    updateLive(name);clearClip();fields.hidden=true;buffer=null;
    info(useDefault?'Default music restored.':'Published. Press Play tour on the homepage to hear it.');
   }
   if(previous&&!(await remove(previous))&&alive)info('Music updated. The previous clip could not be removed from storage.',true);
  }catch(error){
   // Storage also protects the published clip if the update response was lost.
   if(added)await remove(added);
   if(alive)info(error?.code==='PGRST116'?'The tour changed in another tab. Refresh before trying again.':'Could not confirm publication. Check your connection and admin sign-in, then refresh.',true);
  }finally{if(alive)lock(false)}
 }
 live.onplay=()=>preview.pause();preview.onplay=()=>live.pause();
 file.onchange=()=>choose(file.files[0]);
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');choose(e.dataTransfer.files[0])};
 start.oninput=encode;
 save.onclick=()=>publish(false);reset.onclick=()=>publish(true);
 updateLive(stats.tour_title);
 return ()=>{alive=false;++serial;live.pause();clearClip();root.replaceChildren()};
}
