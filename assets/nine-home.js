import {artistSlots} from './featured-artists.js';
const catalogue=[
 {
  "title": "AQUASONICO",
  "version": "Slowed",
  "artist": "vxyn., Local81",
  "url": "https://open.spotify.com/track/14QK0TbSh2JXmS3waMBv34",
  "date": "18 Dec 2026",
  "image": "https://nggaogyinlolrsnlsnvu.supabase.co/storage/v1/object/public/label-art/stats/ab2b110c-ca61-4d77-a0d6-0107d3854759.png",
  "clip": "https://p.scdn.co/mp3-preview/9c0fbc27f2123198df3b8f91d9b0fbf7624df3e5",
  "peaks": [
   15,
   20,
   20,
   15,
   21,
   14,
   25,
   18,
   19,
   21,
   14,
   24,
   16,
   18,
   19,
   18,
   21,
   12,
   25,
   18,
   16,
   22,
   16,
   26,
   15,
   22,
   17,
   14,
   24,
   13,
   24,
   17,
   17,
   20,
   14,
   25,
   15,
   25,
   17,
   16,
   19,
   12,
   27,
   17,
   17,
   18,
   16,
   8,
   7,
   5,
   6,
   6,
   6,
   5,
   6
  ]
 },
 {
  "title": "ILLUMINADO",
  "version": "Slowed",
  "artist": "DJ ALVXREZ, vxyn.",
  "url": "https://open.spotify.com/track/6B7NfxR9P4wSR4nW0dObGS",
  "date": "18 Dec 2026",
  "image": "https://nggaogyinlolrsnlsnvu.supabase.co/storage/v1/object/public/label-art/stats/ea78201c-7704-498a-a434-a6dc59ee09f1.png",
  "clip": "https://p.scdn.co/mp3-preview/2dac8a404bf1d20c94e2fec11e69d0abf2754145",
  "peaks": [
   12,
   5,
   26,
   23,
   10,
   13,
   17,
   15,
   18,
   17,
   23,
   10,
   13,
   11,
   14,
   15,
   15,
   15,
   10,
   19,
   14,
   19,
   10,
   22,
   11,
   14,
   13,
   16,
   17,
   8,
   12,
   11,
   13,
   21,
   13,
   27,
   18,
   11,
   9,
   18,
   15,
   14,
   16,
   20,
   24,
   6,
   17,
   19,
   17,
   15,
   18,
   23,
   9,
   15,
   13
  ]
 },
 {
  "title": "THE ROOOOK FUNK",
  "version": "Slowed",
  "artist": "vxyn.",
  "url": "https://open.spotify.com/track/2JN3ARMkQKWPzQZniwGi5g",
  "date": "20 Dec 2026",
  "image": "https://nggaogyinlolrsnlsnvu.supabase.co/storage/v1/object/public/label-art/stats/0ef6c52b-0381-408b-baaa-c9aaa445b22a.png",
  "clip": "https://p.scdn.co/mp3-preview/8fd513e1e26aa4ef04adc2bff6293c03773d4ab2",
  "peaks": [
   10,
   9,
   12,
   13,
   11,
   10,
   10,
   10,
   10,
   11,
   12,
   11,
   11,
   11,
   9,
   10,
   10,
   12,
   11,
   9,
   5,
   5,
   7,
   24,
   25,
   25,
   24,
   24,
   25,
   25,
   24,
   24,
   25,
   26,
   24,
   25,
   26,
   26,
   25,
   25,
   25,
   27,
   24,
   25,
   25,
   26,
   24,
   25,
   26,
   26,
   24,
   25,
   26,
   25,
   14
  ]
 }
];
const songs=catalogue.slice(),artists=artistSlots();

let loadNumber=0,checked=0;
function updateOnReturn(){
 if(Date.now()-checked>15000)updateFromStats();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateOnReturn()});
async function updateFromStats(){
 const version=++loadNumber;
 checked=Date.now();
 const config=window.SHATTER_CONFIG;
 if(!config?.url||!config?.key)return;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch(config.url+'/rest/v1/label_stats?select=songs,roster,tour_audio,tour_title&id=eq.1',{
   headers:{apikey:config.key,Authorization:'Bearer '+config.key},
   cache:'no-store',signal:controller.signal
  });
  if(!response.ok)return;
  const [stats]=await response.json();
  if(!stats||version!==loadNumber)return;
  readMusic(stats,config.url);
  if(Array.isArray(stats.roster)&&stats.roster.length){
   const next=artistSlots(stats.roster);
   if(JSON.stringify(artists)!==JSON.stringify(next)){
    artists.splice(0,artists.length,...next);
    renderArtists();
   }
  }
  if(!Array.isArray(stats.songs))return;
  const fresh=stats.songs.slice(0,12).flatMap(row=>{
    const id=/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([a-zA-Z0-9]{22})(?:[?#].*)?$/i.exec(row?.spotify||'')?.[1];
    if(!id||!/^https:\/\//i.test(row?.cover)||!row.title)return [];
    const url='https://open.spotify.com/track/'+id;
    const track=catalogue.find(song=>song.url===url)||{artist:'9lives',date:'',version:''};
    return [{...track,title:String(row.title),image:row.cover,url}];
  });
  if(fresh.length===songs.length&&fresh.every((s,i)=>s.title===songs[i].title&&s.url===songs[i].url&&s.image===songs[i].image))return;
  songs.splice(0,songs.length,...fresh);
  renderMusic();
  size();
 }catch{ /* The bundled release list keeps the page usable when the service is offline. */ }
 finally{clearTimeout(timer)}
}

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const make=(kind,cl,parent)=>{const e=document.createElement(kind);if(cl)e.className=cl;if(parent)parent.append(e);return e};
const out=(e,url)=>{e.href=url;e.target='_blank';e.rel='noopener noreferrer';return e};
const pic=(src,parent)=>{const im=make('img','',parent);im.alt='';im.src=src;im.draggable=false;return im};
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v)), mix=(a,b,p)=>a+(b-a)*p;
const ramp=(t,a,b)=>clamp((t-a)/(b-a)), smooth=p=>.5-.5*Math.cos(Math.PI*p),step=(t,a,b)=>smooth(ramp(t,a,b));
const px=v=>v.toFixed(3)+'px',deg=v=>v.toFixed(3)+'deg';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const stage=$('#experience'),intro=$('#intro'),copy=$('#introCopy'),box=$('#cubeBox'),cube=$('#cube'),marquee=$('#marquee'),ticker=$('#ticker');
const explore=$('#explore'),gate=$('#gateway'),gatePath=$('#gateway svg'),night=$('#night'),pulse=$('#pulse'),rings=$('#rings'),core=$('.core'),arcade=$('.arcadeCopy');
const rail=$('#rail'),releases=$('#releases'),dots=$('#dots'),faces=all('.face'),roster=$('#artists'),names=$('.names'),backdrop=$('#backdrop'),end=$('#end'),closeCopy=$('#closer'),metal=$('.metal');
const navAction=$('#navAction'),navArtists=$('#artistsNav'),navRecords=$('#releasesNav'),player=$('#sound'),wave=$('#wave'),floating=$('#floatingPlayer'),playBtn=$('#playButton'),seek=$('#seek input');
let W=0,H=0,unit=0,cubeW=0,startY=0,startScale=1,startX=0,tickerW=0,recordW=0,gap=0,closeW=0,closeH=0,small=false;
let speed=0,manual=false,tourPace=0;
let time=0,goal=null,running=false,hold=false,clock=0,raf=0,dirty=true,prevStamp=0,which=0,now=-1,playing=false,noticeTimer=0;
const finish=12.5;
const tourSound=$('#tourSound'),soundButton=$('#tourSoundButton');
const defaultMusic=catalogue.find(s=>s.url.endsWith('/2JN3ARMkQKWPzQZniwGi5g'));
let tourMusic=defaultMusic,activeMusic=null,playRequest=0;
function readMusic(stats,base){
 tourMusic=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.mp3$/.test(stats.tour_audio)
  ?{clip:base+'/storage/v1/object/public/tour-music/'+stats.tour_audio,title:stats.tour_title||'9lives'}
  :defaultMusic;
}
function soundLabel(){
 soundButton.setAttribute('aria-label',(tourSound.muted?'Unmute':'Mute')+' tour music');
 soundButton.title=soundButton.getAttribute('aria-label');
 soundButton.classList.toggle('muted',tourSound.muted);
 soundButton.querySelector('span').textContent=activeMusic.title;
}
soundButton.onclick=()=>{
 if(!activeMusic)return;
 tourSound.muted=!tourSound.muted;
 soundLabel();
};
function stopMusic(){
 ++playRequest;
 tourSound.pause();
 activeMusic=null;
 soundButton.hidden=true;
}
function startMusic(track,resume=false){
 const requestId=++playRequest;
 player.pause();
 if(!resume||activeMusic!==track){
  activeMusic=track;
  tourSound.src=track.clip;
  tourSound.volume=.58;
 }
 soundLabel();
 soundButton.hidden=false;
 tourSound.play().catch(error=>{
  if(requestId!==playRequest||!running||error.name==='AbortError')return;
  if(track!==defaultMusic&&error.name!=='NotAllowedError')return startMusic(defaultMusic);
  stopMusic();
  message('Tour music could not play. The tour will continue silently.');
 });
}

let points=[],previews=[];
const cards=[],bullets=[],people=[];
function renderMusic(){
 player.pause();player.removeAttribute("src");player.load();
 now=-1;cards.length=bullets.length=0;rail.replaceChildren();dots.replaceChildren();
 points=songs.map((_,i)=>5.55+1.44*i/Math.max(1,songs.length-1));
songs.forEach((s,i)=>{
 const dot=make('button','',dots);dot.setAttribute('aria-label','Show '+s.title);make('i','',dot);dot.onclick=()=>go(points[i]);bullets.push(dot);
 const item=make('article','record',rail);cards.push(item);item.setAttribute('aria-label',s.title+' by '+s.artist);pic(s.image,item);
 const meta=make('div','songMeta',item);make('span','',meta).textContent=[s.date,s.version].filter(Boolean).join('　·　');
 const spotify=out(make('a','',meta),s.url);spotify.innerHTML=icon('spotify')+' Spotify';spotify.setAttribute('aria-label','Open '+s.title+' on Spotify');
 const bottom=make('div','songEnd',item), text=make('div','',bottom);
 make('h3','',text).textContent=s.title;make('p','',text).textContent=s.artist;
 if(!s.clip){
  const link=out(make('a','disc',bottom),s.url);
  link.innerHTML=icon('spotify');
  link.setAttribute('aria-label','Listen to '+s.title);
  item.onclick=e=>{
   if(!e.target.closest('a,button')&&performance.now()>avoidClick){
    if(i===which){stopMotion();link.click()}else go(points[i]);
   }
  };
  return;
 }
 const play=make('button','disc',bottom);play.innerHTML=icon('play');play.setAttribute('aria-label','Play '+s.title+' preview');
 play.onclick=e=>{e.stopPropagation();stopMotion();if(which!==i)go(points[i]);toggle(i)};
 item.onclick=e=>{if(!e.composedPath().some(node=>node.tagName==='A'||node.tagName==='BUTTON')&&performance.now()>avoidClick){if(i===which){stopMotion();toggle(i)}else go(points[i])}};
});
$('.player').hidden=false;$('.galleryHead h2').textContent='Recent releases';
previews=songs.flatMap((s,i)=>s.clip?[i]:[]);
$('#nextButton').hidden=$('#skipFloat').hidden=previews.length<2;
if(previews.length)selectTrack(previews[0]);
else {
 $('.player').hidden=true;
 $('#sleeve').src=songs[0]?.image||'./mark.svg';
 $('#sleeveTitle').textContent=songs[0]?.title||'9lives';
}
$('.steps').hidden=cards.length<2;
if(!cards.length) $('.galleryHead h2').textContent='New releases coming soon';
}
const profile=$('#profile');
function openProfile(a) {
 stopMotion();manual=false;speed=0;
 if(unit)scrollTo(0,Math.round(time*unit));
 $('#profileHeading').textContent=a.name;
 $('.listeners').hidden=a.listeners==null;
 $('#profileCount').textContent=a.listeners==null?'':a.listeners.toLocaleString('en-US');
 $('#profileUnit').textContent=a.listeners===1?'monthly listener':'monthly listeners';
 const avatar=$('#profileImage');
 avatar.hidden=!a.photo;
 avatar.onerror=()=>avatar.hidden=true;
 if(a.photo)avatar.src=a.photo;else avatar.removeAttribute('src');
 $('#profileBio').textContent=a.bio;
 const link=$('#profileLink');
 link.hidden=!a.spotify;
 if(a.spotify)out(link,a.spotify);else link.removeAttribute('href');
 const tracks=$('#profileReleases');
 tracks.replaceChildren();
 const credits=songs.filter(s=>s.artist.split(', ').some(name=>name.toLowerCase()===a.name.toLowerCase()));
 if(credits.length){
   make('h3','',tracks).textContent='9lives releases';
   for(const song of credits){
     const item=out(make('a','credit',tracks),song.url);
     pic(song.image,item);
     make('span','',item).textContent=song.title;
     make('span','',item).textContent='↗';
   }
 }
 profile.showModal();
 profile.scrollTop=0;
}
for(const dialog of all('dialog')){
 dialog.querySelector('.dismiss').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
}
function renderArtists() {
 people.length=0;
 $('#people').replaceChildren();
 for(const a of artists.slice(0,4)){
  if(!a.name)continue;
  const name=make('button','',$('#people'));
  name.textContent=a.name;name.type='button';
  name.setAttribute('aria-label',a.name);name.setAttribute('aria-haspopup','dialog');
  name.setAttribute('aria-controls','profile');
  name.onclick=()=>openProfile(a);people.push(name);
 }
 $('#noArtists').hidden=!!people.length;
 fitNames();dirty=true;request();
}
function fitNames(){
 for(const node of people){
  node.style.removeProperty('font-size');
  const limit=window.innerWidth*.84;
  if(node.scrollWidth>limit){
   const natural=parseFloat(getComputedStyle(node).fontSize);
   node.style.fontSize=Math.max(19,Math.floor(natural*limit/node.scrollWidth))+'px';
  }
 }
}
renderArtists();

function message(txt){
 const node=$('#notice');node.textContent=txt;node.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>node.hidden=true,3800)
}
function syncSound(){
 playing=!player.paused&&!player.ended;
 if(!songs[now]){box.classList.remove('spinning');floating.hidden=true;return}
 box.classList.toggle('spinning',playing);
 playBtn.innerHTML=icon(playing?'pause':'play');playBtn.setAttribute('aria-label',(playing?'Pause ':'Play ')+songs[now].title+' preview');
 cards.forEach((card,i)=>{if(!songs[i].clip)return;const b=card.querySelector('.disc'),audible=playing&&i===now;b.innerHTML=icon(audible?'pause':'play');b.setAttribute('aria-label',(audible?'Pause ':'Play ')+songs[i].title+' preview')});
 $('#pauseFloat span').textContent=songs[now].title;floating.hidden=!playing||time<.55;request();
}
function updateSeek(){
 const position=player.duration?player.currentTime/player.duration:0;
 seek.value=position*100;seek.setAttribute('aria-valuetext',Math.round(position*100)+' percent');
 [...wave.children].forEach((c,i)=>c.classList.toggle('played',i<position*wave.children.length));
}
function selectTrack(i){
 const s=songs[i];now=i;player.src=s.clip;
 $('#sleeve').src=s.image;
 $('#sleeveTitle').textContent=s.title;
 $('#sleeveArtist').textContent=s.artist;
 $('#trackWave').replaceChildren();s.peaks.forEach(h=>make('i','',$('#trackWave')).style.height=(h*100/27)+'%');
 out($('#trackInfo'),s.url);$('#trackTitle').textContent=s.title;$('#trackArtist').textContent=s.artist;
 $('#trackInfo').setAttribute('aria-label',s.title+' — '+s.version+', '+s.artist+' on Spotify');
 wave.replaceChildren();s.peaks.forEach(h=>make('i','',wave).style.setProperty('--h',(h*100/27)+'%'));
 syncSound();updateSeek();
}
function toggle(i){
 if(running||hold)stopMotion();
 if(!songs[i]?.clip)return;
 if(now===i&&!player.paused){player.pause();return}
 if(i!==now)selectTrack(i);
 if(player.ended)player.currentTime=0;
 player.play().catch(e=>{if(e.name!=='AbortError')message('Audio unavailable here. Open the song on Spotify to listen.')});
}
player.volume=.68;player.onplay=player.onpause=player.onended=syncSound;player.ontimeupdate=updateSeek;
seek.oninput=()=>{if(player.duration)player.currentTime=player.duration*seek.value/100};
playBtn.onclick=()=>toggle(now);$('#nextButton').onclick=$('#skipFloat').onclick=()=>toggle(previews[(previews.indexOf(now)+1)%previews.length]);$('#pauseFloat').onclick=()=>player.pause();
renderMusic();
let avoidClick=0,swipe=null;
releases.addEventListener('pointerdown',e=>{
 if((running||goal)&&e.target.closest('.record,.steps'))stopMotion()
},{passive:true});
rail.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('a,button'))return;swipe={x:e.clientX,y:e.clientY}});
window.addEventListener('pointerup',e=>{
 if(!swipe)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){avoidClick=performance.now()+350;moveRelease(dx<0?1:-1)}
});
window.addEventListener('pointercancel',()=>swipe=null);
function moveRelease(step){if(points.length<2)return;const dest=goal?points.indexOf(goal.end):-1;go(points[((dest<0?which:dest)+step+points.length)%points.length])}
$('#prevRelease').onclick=()=>moveRelease(-1);$('#nextRelease').onclick=()=>moveRelease(1);
const ctx=rings.getContext('2d');
function size(){
 const prev=unit?time:0;
 const nativeOffset=unit?clamp(scrollY/unit,0,finish):0;
 W=stage.clientWidth;H=stage.clientHeight;
 small=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches && !(W>H && H<=540);
 document.body.style.height=Math.round(H*(1+finish*.72))+'px';unit=(document.documentElement.scrollHeight-innerHeight)/finish;
 if(unit<=0)unit=H*.72;
 cubeW=box.offsetWidth;tickerW=ticker.offsetWidth;
 startX=0;startY=0;startScale=1;
 if(small){
  const title=$('h1').offsetTop+$('h1').offsetHeight+intro.offsetTop,lead=$('.lead').offsetTop+intro.offsetTop;
  const room=Math.max(50,lead-title);
  startScale=Math.min(.81*W/(1.22*cubeW),(room-Math.min(36,room*.115))/(1.22*cubeW));
  startY=(lead+title)/2-H/2;
 }else{
  const rightEdge=Math.max($('.lead').offsetWidth,$('.row .btn:last-child').offsetLeft+$('.row .btn:last-child').offsetWidth)+intro.offsetLeft+$('.lead').offsetLeft;
  startX=clamp(rightEdge+24+.61*cubeW-W/2,0,W*.14);
  const fit=H-(intro.offsetTop+$('.lead').offsetHeight+$('.introFoot').offsetHeight+54);
  if(fit<$('h1').offsetHeight)intro.style.setProperty('--big',Math.max(26,fit/2)+'px');
  else if(intro.style.getPropertyValue('--big')&&fit>H*.245)intro.style.removeProperty('--big');
 }
 fitNames();recordW=cards[0]?.offsetWidth||0;gap=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft-recordW:0;
 closeW=end.offsetWidth;closeH=end.offsetHeight;
 const dpr=Math.min(window.devicePixelRatio,1.4,1800/Math.max(W,H));
 rings.width=Math.round(W*dpr);rings.height=Math.round(H*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);
 if(nativeOffset>0)window.scrollTo(0,nativeOffset*unit);
 time=prev;dirty=true;request()
}
function resetNav(){
 navAction.textContent=running?'Pause tour':hold?'Resume tour':'Send demo';
 navAction.setAttribute('aria-label',navAction.textContent);
}
function stopMotion(){
 if(!running&&!hold&&!goal)return;
 if(running||hold)stopMusic();
 running=false;hold=false;goal=null;resetNav()
}
function go(endTime){
 stopMotion();
 const start=time;
 speed=0;manual=false;
 if(motion.matches||Math.abs(start-endTime)<.012){
  time=endTime;scrollTo(0,Math.round(endTime*unit));dirty=true;request();return;
 }
 goal={start,end:endTime,at:performance.now(),duration:clamp(540+Math.abs(endTime-start)*185,610,2410)};request()
}
function playTour(){
 if(running)return;
 startMusic(hold&&activeMusic?activeMusic:tourMusic,hold);
 speed=0;manual=false;tourPace=0;goal=null;hold=false;running=true;clock=performance.now();resetNav();request()
}
$('#tour').onclick=playTour;
navAction.onclick=()=>{
 if(running){running=false;hold=true;++playRequest;tourSound.pause();resetNav()}
 else if(hold)playTour();
 else if(time>10.95)$('#end .btn').click();
 else go(finish);
};
all('[data-go]').forEach(el=>el.onclick=()=>go(Number(el.dataset.go)));
window.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.target.matches('input,textarea,select'))return;
 if(e.key==='Escape'){stopMotion();return}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:finish);return}
 if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&time>5.05&&time<7.5){e.preventDefault();moveRelease(e.key==='ArrowRight'?1:-1);return}
 if(e.key===' '&&e.target===document.body&&running){e.preventDefault();navAction.click();return}
 if(['PageDown','PageUp','ArrowDown','ArrowUp',' '].includes(e.key))stopMotion();
});
window.addEventListener('wheel',stopMotion,{passive:true});
window.addEventListener('touchstart',e=>{if(!e.target.closest('button,a,input'))stopMotion()},{passive:true});
// Let touch, wheel, scrollbars and keyboard move the native document. Only the
// fixed artwork follows a damped target. Links and form controls keep native input.
window.addEventListener('scroll',()=>{
 if(running||goal||hold||!unit||Math.abs(scrollY-time*unit)<1)return;
 if(!manual)clock=performance.now()-16;
 manual=true;request();
},{passive:true});
window.addEventListener('resize',size);
let backgroundAt=0;
document.addEventListener('visibilitychange',()=>{
 clock=performance.now();
 if(document.hidden){if(running)navAction.click();backgroundAt=clock;return}
 if(goal&&backgroundAt)goal.at+=clock-backgroundAt;
 backgroundAt=0;dirty=true;request();
});
window.addEventListener('pagehide',stopMotion);
window.addEventListener('pageshow',e=>{
 if(!unit)return;
 if(e.persisted){stopMotion();manual=false;speed=0;updateOnReturn()}
 time=clamp(scrollY/unit,0,finish);dirty=true;request();
});
function show(el,visible,interactive=visible){
 const value=visible?'visible':'hidden';
 if(el.style.visibility!==value)el.style.visibility=value;
 if(el.inert===interactive)el.inert=!interactive;
}
function fade(e,value){e.style.opacity=clamp(value).toFixed(3)}
function trans(e,value){e.style.transform=value}
function curve(t,keys){
 let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
 const a=keys[i-1],b=keys[i];return mix(a[1],b[1],step(t,a[0],b[0]))
}
function transformIntro(t,reduced){
 const spin=step(t,.04,1.68),p=step(t,.02,1.58),a=step(t,.3,1.47);
 show(intro,t<1.64,t<.78);
 show(marquee,t>.015&&t<3.95,false);
 show(box,t<3.85,false);show(explore,t>1.18&&t<3.26,t>1.5&&t<3.17);
 if(t>=3.95){for(const f of faces)f.style.visibility='hidden';return}
 faces[0].style.visibility=t<3.85?'visible':'hidden';
 const tilt=reduced?0:90*spin;
 const grow=small?Math.min(.635*W/cubeW,.59*H/box.offsetHeight):Math.min(.347*W/cubeW,.739*H/box.offsetHeight);
 const scale=mix(startScale,grow,p);
 faces[0].style.setProperty('--diameter',mix(122,91,step(t,.045,.97))+'%');
 const y=mix(startY,-.01*H,p);
 trans(intro,'rotate('+deg(tilt)+') scale('+mix(1,.57,a)+')');
 fade(copy,1-step(t,.18,1.02));fade(intro,1-step(t,1.05,1.61));
 trans(box,'translate(-50%,-50%) translate('+px(startX*(1-p))+','+px(y)+') rotate('+deg(reduced?0:tilt-90*step(t,1.02,1.66))+') scale('+scale+')');
 const angle=curve(t,[[0,0],[.28,0],[1.5,90],[1.65,90],[2.16,180],[2.28,180],[2.82,270],[3.8,270]]);
 const roll=reduced?0:-angle;
 trans(cube,'translateZ('+px(-.507*cubeW)+') rotateY('+deg(roll)+')');
 const inTurn=t>.25&&t<2.85&&!reduced;
 faces.forEach((f,i)=>{
  if(i!==0)f.style.visibility=(inTurn||(i===3&&t>=2.85&&!reduced))&&t<3.85?'visible':'hidden';
  f.style.setProperty('transform','rotateY('+deg(i*90)+') translateZ('+px(cubeW*(.507+.075*step(t,1,1.65)))+')');
 });
 ticker.style.filter='blur('+px(12*(1-step(t,1.06,1.75)))+')';
 trans(ticker,'translateX('+px(W*.5-tickerW*.5-(reduced?0:(t-1.9)*W*.29))+')');
 fade(explore,step(t,1.25,1.64)*(1-step(t,2.96,3.2)));
 if(reduced)fade(box,1-step(t,3.1,3.48));else fade(box,1-step(t,3.52,3.73));
}
// Decorative miniature of Arcade's four-lane downscroll. No game or player session.
const boardLights=$('#laneLights'),beatNotes=$('#beatNotes');
const lanePattern=[0,2,3,1,2,0,1,3,2,1,0,3];
const keys=Array.from({length:4},(_,i)=>{
 const x=40+80*i;
 boardLights.insertAdjacentHTML('beforeend','<rect x="'+(x-39)+'" y="30" width="78" height="198" opacity="0"/>');
 beatNotes.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="228" r="20" fill="none" stroke="#eadbff" stroke-width="2" opacity="0"/>');
 return {glow:boardLights.lastElementChild,ring:beatNotes.lastElementChild,target:$('#hitLine').children[i]};
});
const beats=lanePattern.map((lane,i)=>{
 const x=40+80*lane;
 const tail=i===3||i===7?68:0;
 beatNotes.insertAdjacentHTML('beforeend','<g fill="#fff">'+(tail?'<rect x="-12" y="-68" width="24" height="68" rx="12" fill="#c6a3ff"/>':'')+'<circle r="18" stroke="#110e1d" stroke-width="1.6"/></g>');
 return {node:beatNotes.lastElementChild,x,lane,tail};
});
let boardTime=.06;
function drawBoard(){
 const flashes=[0,0,0,0];
 beats.forEach(({node,x,lane,tail},i)=>{
  const lag=(i-boardTime+12)%12;
  const y=228-lag*49;
  const age=(12-lag)*49;
  const held=tail&&age<tail;
  node.style.display=y<-19&&!held?'none':'';
  if(y>=-19||held){
   node.setAttribute('transform','translate('+x+' '+(held?228:y)+')');
   if(tail)node.firstElementChild.setAttribute('transform','scale(1 '+(held?1-age/tail:1)+')');
  }
  flashes[lane]=Math.max(flashes[lane],clamp(1-Math.max(0,age-tail)/56));
 });
 keys.forEach(({glow,ring,target},i)=>{
  const flash=flashes[i];
  glow.setAttribute('opacity',flash*flash);
  ring.setAttribute('opacity',flash);
  ring.setAttribute('r',22+16*(1-flash));
  target.setAttribute('fill',flash>.52?'#fff':'#19132b');
 });
}
const pointsRandom=Array.from({length:48*280},(_,i)=>{const f=Math.sin((i+1)*94.171)*79833.71;return f-Math.floor(f)});
function drawRings(t,stamp){
 ctx.clearRect(0,0,W,H);
 const ph=stamp*.00055,burst=step(t,3.965,4.83);
 const radius=Math.min(W*.42,H*.34)*mix(.66,1.04,step(t,3.35,3.96))*(1+.97*burst);
 const count=W<620?145:212,layers=W<620?26:36,alpha=(1-step(t,4.26,4.92))*.75;
 if(alpha<.008)return;
 ctx.save();ctx.translate(W*.5,H*.5);ctx.globalCompositeOperation='lighter';
 for(let l=0;l<layers;l++){
  const z=l/layers,offset=z*6.2832+ph*.75;
  ctx.fillStyle='rgba('+Math.round(179+64*z)+','+Math.round(84+140*z)+',254,'+(alpha*(.28+.72*z))+')';
  for(let j=0;j<count;j++){
   const a=j/count*6.2832+.002*l+ph*.116;
   const noise=pointsRandom[j*layers+l],rand=pointsRandom[(l*count+j+27)%12456];
   const da=a+burst*.45*(rand-.5);
   const wave=.083*Math.sin(5*a+offset+ph)+.031*Math.sin(a*11+offset*1.3-ph)+.037*Math.cos(3*a-2*offset);
   const r=radius*(.78+.29*z+wave+burst*(noise-.5)*.94);
   const dot=(.70+1.24*z+noise*.65)*(1-burst*.4);
   ctx.fillRect(Math.cos(da)*r,Math.sin(da)*r,dot,dot)
  }
 }
 ctx.restore()
}
function transformPulse(t,reduced){
 show(gate,t>3.47&&t<=4.02,false);
 show(night,t>3.74&&t<11.45,false);
 if(t>3.74&&t<11.45)fade(night,step(t,3.74,4.02));
 show(pulse,t>3.54&&t<5.47,t>3.91&&t<5.25);
 if(t>3.47&&t<=4.02){
  const target=Math.hypot(W,H)*2.46;
  const d=target*step(t,3.47,3.96)**1.55;
  trans(gatePath,'scale('+(reduced?target/100:d/100)+')');
  fade(gate,reduced?step(t,3.47,3.8):1);
 }
 if(t>3.90&&t<11.45)night.style.setProperty('--spot',reduced?'16%':(15+21*Math.sin(t*1.61))+'%');
 if(t<=3.54||t>=5.47)return;
 const rise=step(t,4.56,5.5);
 trans(pulse,'translateY('+px(-rise*H*.8)+')');
 fade(core,step(t,3.55,3.78)*(1-step(t,4.63,5.13)));trans(core,'scale('+mix(1,.71,step(t,3.53,4.26))+')');
 fade(rings,step(t,3.63,3.88)*(1-step(t,4.48,4.92)));
 fade(arcade,step(t,3.87,4.16)*(1-step(t,5.06,5.35)));
}
function transformReleases(t,reduced){
 const open=t>4.64&&t<8.04;
 show(releases,open,t>5.07&&t<7.64);navRecords.classList.toggle('current',t>5&&t<7.62);
 if(!open)return;
 const arrive=step(t,4.57,5.55),exit=step(t,7.1,8.04);
 const index=points.slice(1).reduce((n,p,i)=>n+step(t,mix(points[i],p,.08),mix(points[i],p,.96)),0);
 const idx=Math.round(index);
 if(idx!==which||!bullets[idx]?.hasAttribute('aria-pressed'))cards.forEach((c,i)=>{bullets[i].classList.toggle('active',idx===i);bullets[i].setAttribute('aria-pressed',idx===i?'true':'false');
  c.querySelectorAll('a,button').forEach(b=>b.tabIndex=i===idx?0:-1);
 });
 which=idx;
 const x=(W-recordW)/2-index*(recordW+gap)-(1-arrive)*W*.18;
 trans(rail,'translate3d('+px(x)+',0,0)');
 trans(releases,'translate('+px(reduced?0:-W*1.07*exit)+','+px(reduced?0:H*1.04*(1-arrive))+') scale('+(1-.22*exit)+')');
 fade(releases,reduced?arrive*(1-exit):1-step(t,7.77,8.04));
}
function transformArtists(t,reduced){
 const open=t>7.1&&t<10.84;
 show(roster,open,t>7.86&&t<9.62);
 navArtists.classList.toggle('current',t>7.69&&t<9.6);
 if(!open)return;
 const fadeIn=step(t,7.55,8.23),fadeOut=step(t,8.96,9.52);
 people.forEach((node,i)=>{
   const front=step(t,7.48+i*.085,8.11+i*.085),away=step(t,8.94+i*.085,9.4+i*.085);
   trans(node,'translate3d('+px(reduced?0:(1-front)*W*.54-away*W*.5)+',0,0)');
   fade(node,front*(1-away));
 });
 fade(names,fadeIn*(1-fadeOut));trans(names,'scale('+(reduced?1:.84+fadeIn*.16+fadeOut*.15)+')');
}
function transformClose(t,reduced){
 const active=t>9.04;
 show(end,active,t>10.81);show(backdrop,t>10.34,false);
 if(!active)return;
 const arrive=step(t,9.05,9.79),expand=step(t,9.84,11.28),c=step(t,10.42,11.1);
 const s=reduced?1:mix(.424,1,expand);
 trans(end,'translate('+px((reduced?0:W*.21)*(1-arrive))+','+px((reduced?0:H*.39)*(1-arrive))+') scale('+s+')');
 fade(end,arrive);fade(backdrop,step(t,10.36,11.28));fade(closeCopy,c);
 trans(closeCopy,'translateY('+px(reduced?0:26*(1-c))+')');
 trans(metal,'translate(-50%,-50%) rotate('+deg(reduced?0:mix(-24,9,step(t,9.16,12.43)))+')');
}
function draw(t){
 const reduced=motion.matches;
 transformIntro(t,reduced);transformPulse(t,reduced);transformReleases(t,reduced);transformArtists(t,reduced);transformClose(t,reduced);
 floating.hidden=!playing||t<.55;
}
function request(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(stamp){
 raf=0;
 const dt=clamp(stamp-clock,0,48);clock=stamp;
 if(running){
  const pace=time<.32 ? .54 : (time>1.45&&time<2.8) ? .65 : (time>=2.8&&time<3.48) ? .33 : (time>5.46&&time<7.1) ? .45 : (time>7.9&&time<8.99) ? .55 : .88;
  tourPace+=(pace-tourPace)*(1-Math.exp(-dt/155));
  const next=clamp(time+.00092*dt*tourPace,0,finish);
  time=next;window.scrollTo(0,Math.round(unit*next));dirty=true;
  if(next>finish-.75&&activeMusic)tourSound.volume=.58*(1-step(next,finish-.75,finish));
  if(next>=finish){stopMusic();running=false;resetNav()}
 }else if(goal){
  const p=clamp((stamp-goal.at)/goal.duration);
  // Ease into a longer middle glide to avoid rushing through consecutive scenes.
  const eased=p-Math.sin(2*Math.PI*p)/(2*Math.PI);
  time=mix(goal.start,goal.end,mix(smooth(p),eased,.22));window.scrollTo(0,Math.round(unit*time));dirty=true;if(p>=1)goal=null;
 }else if(manual){
  const target=clamp(scrollY/unit,0,finish);
  const error=time-target;
  // Exact critically damped spring update. Settle at the same rate at 60 or 120 Hz.
  const omega=small?34:26,seconds=dt*.001,decay=Math.exp(-omega*seconds);
  const c=speed+omega*error;
  speed=(speed-omega*c*seconds)*decay;
  time=clamp(target+(error+c*seconds)*decay,0,finish);
  if(motion.matches||Math.abs(target-time)*unit<.18&&Math.abs(speed)<.02){
   speed=0;manual=false;time=target;
  }
  dirty=true;
 }
 const live=(!motion.matches||running)&&!hold;
 const boardActive=time>2.45&&time<3.74&&!motion.matches;
 if(boardActive){
  if(!hold)boardTime=(boardTime+dt*.00445)%12;
  drawBoard();
 }
 const ringActive=time>3.45&&time<4.92&&!!ctx;
 if(dirty){draw(time)}
 if(dirty||stamp-prevStamp>14){
  if(ringActive)drawRings(time,live?stamp:2000);
  prevStamp=stamp
 }
 dirty=false;
 if(running||goal||manual||live&&(ringActive||boardActive))request();
}
size();
document.fonts?.ready.then(size);
motion.addEventListener?.('change',()=>{dirty=true;request()});

// Pick up the published song before the first click, without blocking on a slow connection.
const tourButton=$('#tour');
tourButton.disabled=true;
const enableTour=()=>{tourButton.disabled=false};
const tourTimeout=setTimeout(enableTour,1800);
updateFromStats().finally(()=>{clearTimeout(tourTimeout);enableTour()});
