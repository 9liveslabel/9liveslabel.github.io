
(()=>{"use strict";
const releases=document.getElementById("records"), arcadeMount=document.getElementById("arcade-mount");
if((!arcadeMount&&!releases)||document.getElementById("nine-arcade"))return;
const levels=[
{title:"Soundcheck",tag:"One button · warm-up",bpm:100,bars:16,win:.17,pass:.80,accent:"#dcdcdc",hint:"Tap the lane when a note reaches the ring. Start with the kick.",song:"4iEgZ1P6TOgaduxIn8uWk7"},
{title:"Night Shift",tag:"Two buttons · switch",bpm:116,bars:20,win:.145,pass:.80,accent:"#cecece",hint:"Alternate between the two lanes with the groove.",song:"1oQ78IwONgrQuiVW15tAQD"},
{title:"Off the Grid",tag:"Syncopation · offbeats",bpm:132,bars:24,win:.125,pass:.80,accent:"#d6d6d6",hint:"Not every beat has a note. Follow the syncopated melody, not a steady tap.",song:"1A3E8aUZDE0HLP0utfDmnc"},
{title:"Double Vision",tag:"Chords · rapid switches",bpm:146,bars:24,win:.105,pass:.80,accent:"#cbcbcb",hint:"When two notes line up, press both keys together. Watch for quick reversals.",song:"3tq2xUCIz5mStB9YajS6SP"},
{title:"Afterburn",tag:"Triplets · bursts",bpm:160,bars:28,win:.085,pass:.80,accent:"#c7c7c7",hint:"Triplet rolls and sudden gaps. Press both keys for stacked notes.",song:"4uYfSgXwtyT6PG10LJm9sT"},
{title:"Ninth Life",tag:"Expert · rapid patterns",bpm:176,bars:32,win:.065,pass:.80,accent:"#d1d1d1",hint:"Sixteenth-note runs, double hits and deceptive rests. Practice the patterns; precision is everything.",song:"79inIXzOcyBzOqyVP0x1en"},
{title:"Encore",tag:"Bonus stage · custom track",bpm:176,bars:32,win:.065,pass:.80,accent:"#d9d9d9",hint:"Follow the notes and keep at least 80% final accuracy.",song:""}
];
const patterns=[
[[[0,0],[2,0]],[[0,0],[1,0],[3,0]],[[0,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[3,0]]],
[[[0,0],[1,1],[2,0],[3,1]],[[0,1],[1,0],[2.5,1],[3,0]],[[0,0],[.5,1],[2,0],[3,1]],[[0,1],[1.5,0],[2,1],[3.5,0]]],
[[[0,0],[.75,1],[1.5,0],[2,1],[3.25,0]],[[0,1],[1,0],[1.5,1],[2.75,0],[3.5,1]],[[0,0],[.5,0],[1.25,1],[2,0],[2.5,1],[3.5,0]],[[0,1],[1.25,0],[1.75,1],[2.5,0],[3,1],[3.75,0]]],
[[[0,2],[.5,0],[1,1],[1.5,0],[2,2],[3,1],[3.5,0]],[[0,1],[.5,0],[1.25,1],[1.75,0],[2.5,2],[3.25,1]],[[0,0],[.5,1],[1,2],[1.5,1],[2.25,0],[2.75,1],[3.5,2]],[[0,2],[1,0],[1.5,1],[2,0],[2.5,1],[3,2],[3.5,0]]],
[[[0,2],[.333,0],[.666,1],[1,0],[1.5,1],[2,2],[2.333,1],[2.666,0],[3,1],[3.5,0]],[[0,1],[.25,0],[.5,1],[.75,0],[1.5,2],[2,1],[2.333,0],[2.666,1],[3.25,0],[3.75,2]],[[0,0],[.5,1],[.75,0],[1,2],[1.333,1],[1.666,0],[2.5,1],[3,0],[3.333,1],[3.666,0]],[[0,2],[.5,0],[1,1],[1.25,0],[1.5,1],[1.75,0],[2,2],[3,1],[3.25,0],[3.5,1],[3.75,0]]],
[[[0,2],[.25,0],[.5,1],[.75,0],[1,1],[1.25,0],[1.5,2],[2,1],[2.25,0],[2.5,1],[2.75,0],[3,2],[3.5,1],[3.75,0]],[[0,0],[.333,1],[.666,0],[1,2],[1.25,1],[1.5,0],[1.75,1],[2.25,0],[2.5,2],[2.75,1],[3,0],[3.25,1],[3.5,0],[3.75,1]],[[0,2],[.5,1],[.75,0],[1,1],[1.25,0],[1.5,1],[1.75,0],[2,2],[2.333,0],[2.666,1],[3,0],[3.25,1],[3.5,2],[3.75,0]],[[0,1],[.25,0],[.5,2],[1,0],[1.25,1],[1.5,0],[1.75,1],[2,2],[2.25,0],[2.5,1],[2.75,0],[3,1],[3.25,0],[3.5,1],[3.75,2]]]
];
patterns.push([[[0,0],[.5,1],[1,2],[1.75,0],[2.25,1],[3,2],[3.5,0]],[[0,1],[.25,0],[.75,1],[1.5,0],[2,2],[2.75,1],[3.25,0]],[[0,2],[.5,0],[1.25,1],[1.75,0],[2.5,2],[3,1],[3.75,0]],[[0,0],[.75,1],[1.25,0],[2,2],[2.5,1],[3,0],[3.5,2]]]);
const baseCount=6;levels.length=baseCount;patterns.length=baseCount;levels.forEach((l,i)=>{l.rowId=i;l.keyCount=i===0?1:2;l.displayOrder=Number.MAX_SAFE_INTEGER;});
const defaultBindings=["KeyD","KeyF","KeyJ","KeyK"];
const bindable=c=>typeof c==="string"&&/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|Arrow(Left|Right|Up|Down)|Space|Semicolon|Quote|Comma|Period|Slash|Backslash|BracketLeft|BracketRight|Minus|Equal)$/.test(c);
function validBindings(v){if(!Array.isArray(v)||![3,4].includes(v.length)||!v.every(bindable)||new Set(v).size!==v.length)return defaultBindings.slice();if(v.length===4)return v.slice();const fourth=["KeyL","KeyD","KeyS","KeyH","KeyG",...defaultBindings].find(k=>!v.includes(k));return [...v,fourth];}
function keyName(c){return c.startsWith("Key")?c.slice(3):c.startsWith("Digit")?c.slice(5):c.startsWith("Numpad")?"Num "+c.slice(6):({ArrowLeft:"←",ArrowRight:"→",ArrowUp:"↑",ArrowDown:"↓",Space:"Space",Semicolon:";",Quote:"'",Comma:",",Period:".",Slash:"/",Backslash:"\\",BracketLeft:"[",BracketRight:"]",Minus:"-",Equal:"="}[c]||c);}
function bindingLane(c,b){const i=b.indexOf(c);if(i>=0)return i;const a=({ArrowLeft:0,Space:0,ArrowRight:1,ArrowDown:2})[c];return Number.isInteger(a)&&b[a]===defaultBindings[a]?a:-1;}
let keyLabels=defaultBindings.map(keyName);const difficultyColors={Easy:"#cccccc",Medium:"#c8c8c8",Hard:"#d1d1d1",Insane:"#c4c4c4",Brutal:"#bbbbbb",Nightmare:"#c7c7c7",Outrageous:"#c8c8c8",Impossible:"#b4b4b4"};
const defaultPalette={...difficultyColors};const difficultyNames=Object.keys(difficultyColors);
function showRating(el,rating,verified,extra){
 el.textContent=rating;
 if(verified){
  const badge=document.createElement("span");
  badge.textContent="Verified by: "+verified;
  badge.style.cssText="display:inline-flex;align-items:center;gap:3px;border-radius:20px;padding:2px 6px;font:750 10px/1.4 -apple-system,BlinkMacSystemFont,Arial,sans-serif;letter-spacing:0;text-transform:none;vertical-align:middle;white-space:normal;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box;background:#dddddd;color:#2c2c2c;margin:2px 0 2px 5px;";
  el.style.whiteSpace="normal";el.style.overflowWrap="anywhere";
  el.append(badge);
 }
 el.append(extra);
 return el;
}
function stageDifficulty(i){return levels[i].difficulty||difficultyNames[levels[i].rowId]||"Medium";}
const KEY="9lives-arcade-v1", clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), pad=n=>String(n).padStart(2,"0"), format=n=>Math.max(0,Math.round(n)).toLocaleString();
function read(){try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&p.version===1)return {version:1,unlocked:levels.length-1,best:p.best||{},resume:p.resume||null,selected:Math.max(0,+p.selected||0),selectedId:Number.isInteger(p.selectedId)||typeof p.selectedId==="string"&&p.selectedId.startsWith("community:")?p.selectedId:null,volume:clamp(Number(p.volume??.65),0,1),motion:p.motion!==false};}catch{}return {version:1,unlocked:levels.length-1,best:{},resume:null,selected:0,volume:.65,motion:!matchMedia("(prefers-reduced-motion: reduce)").matches};}
function normalizeNoteSize(value){return Number.isFinite(value)?Math.max(50,Math.min(200,Math.round(value/5)*5)):100;}
let syncOffset=0;try{syncOffset=clamp(Number(localStorage.getItem("9lives-sync-offset"))||0,-200,200);}catch{}let saved=read();try{const prefs=JSON.parse(localStorage.getItem("9lives-player-controls")||"{}");saved.bindings=validBindings(prefs.bindings);saved.scrollDirection=["left","right","up","down"].includes(prefs.scrollDirection)?prefs.scrollDirection:"down";saved.verticalPlacement=["left","center","right"].includes(prefs.verticalPlacement)?prefs.verticalPlacement:"center";saved.horizontalPlacement=["top","center","bottom"].includes(prefs.horizontalPlacement)?prefs.horizontalPlacement:"bottom";saved.noteShape=prefs.noteShape==="rectangle"?"rectangle":"circle";saved.noteSize=normalizeNoteSize(prefs.noteSize);}catch{saved.bindings=defaultBindings.slice();saved.scrollDirection="down";saved.verticalPlacement="center";saved.horizontalPlacement="bottom";saved.noteShape="circle";saved.noteSize=100;}keyLabels=saved.bindings.map(keyName);for(const b of Object.values(saved.best)){if(Number.isFinite(b.acc)){b.clear=b.acc>=.80;b.rank=rank(b.acc,b.clear);}}let chosen=Math.min(saved.selected,saved.unlocked),audio=null,output=null,source=null,clock=0,interval=0,raf=0,mode="home",run=null,published=new Map(),loading=false,fx=[],judgement={text:"",until:0,lane:0},lastDraw=0,disposed=false;
const section=document.createElement("section");section.id="nine-arcade";
section.innerHTML="<div class=\"na-heading\"><h2>9lives Arcade</h2><span class=\"na-save\" data-el=\"save\" role=\"status\"></span></div><div class=\"na-shell\"><div class=\"na-top\"><div class=\"na-brand\">9LIVES / ARCADE</div><div class=\"na-top-controls\"><button data-el=\"settingsTop\" type=\"button\">Settings</button><button data-el=\"account\" type=\"button\">Sign in / Register</button><button data-el=\"home\" type=\"button\">Main menu</button><button data-el=\"pause\" type=\"button\" hidden>Pause</button><button data-el=\"restart\" type=\"button\" hidden>Restart</button></div></div><div class=\"na-home\" data-el=\"homeScreen\"><div class=\"na-home-content\"><div class=\"na-kicker\">RHYTHM GAME</div><h3>9lives<span>Arcade</span></h3><div class=\"na-home-actions\"><button data-el=\"play\" class=\"na-primary\" type=\"button\">PLAY <span>→</span></button><button data-el=\"continueRun\" type=\"button\" hidden>Continue saved run</button><button data-el=\"community\" type=\"button\">COMMUNITY <span>→</span></button><button data-el=\"duelHome\" type=\"button\">BATTLE <span>→</span></button><button data-el=\"settings\" type=\"button\">Settings</button></div></div></div><div class=\"na-picker\" data-el=\"picker\" hidden><div class=\"na-picker-list\"><div class=\"na-side-head\"><span data-el=\"pickerTitle\">SELECT A STAGE</span><span data-el=\"cleared\"></span></div><div class=\"na-community-tools\" data-el=\"communityTools\" hidden><div style=\"display:grid;grid-template-columns:1fr 1fr;gap:6px\"><button data-el=\"createChart\" type=\"button\">+ Create a song</button><button data-el=\"editChart\" type=\"button\" hidden>Manage level</button></div><button data-el=\"myLevels\" type=\"button\" aria-pressed=\"false\">My levels</button><input data-el=\"communitySearch\" type=\"search\" placeholder=\"Search community songs\" aria-label=\"Search community songs\"><div class=\"na-community-filter-row\"><label>Sort by<select data-el=\"difficultySort\" aria-label=\"Sort community levels\"><option value=\"plays\">Most plays</option><option value=\"newest\">Newest first</option><option value=\"easy\">Easiest first</option><option value=\"hard\">Hardest first</option></select></label></div><div class=\"na-difficulty-filters\" data-el=\"difficultyFilters\" role=\"group\" aria-label=\"Filter community levels by difficulty\"></div></div><div class=\"na-levels\" data-el=\"levels\" aria-label=\"Stage list\"></div></div><div class=\"na-picker-detail\"><div data-el=\"detail\"></div><div class=\"na-track\"><p data-el=\"track\"></p><a data-el=\"spotify\" href=\"#\" target=\"_blank\" rel=\"noopener noreferrer\">Requested song ↗</a></div></div></div><div class=\"na-options na-community-editor\" data-el=\"editor\" hidden></div><div class=\"na-options\" data-el=\"options\" hidden><div class=\"na-kicker\">PERSONALIZE YOUR GAME</div><h3>Settings</h3><label class=\"na-settings\">Volume <input data-el=\"volume\" aria-label=\"Game volume\" type=\"range\" min=\"0\" max=\"1\" step=\".05\"></label><button data-el=\"motion\" type=\"button\">Shake on</button><button data-el=\"lowLag\" type=\"button\" aria-pressed=\"false\" aria-describedby=\"lowLagHint\">Low Lag</button><p id=\"lowLagHint\">Lowers game resolution and turns off shake and hit effects. Timing stays the same.</p><label class=\"na-settings\">Timing offset <input data-el=\"sync\" type=\"range\" min=\"-200\" max=\"200\" step=\"10\" aria-label=\"Timing offset in milliseconds\"><span data-el=\"syncValue\"></span></label><p>Positive = notes arrive later. Adjust for wireless audio if needed.</p><div class=\"na-control-settings\"><b>Scroll direction</b><div class=\"na-scroll-choice\" role=\"group\" aria-label=\"Scroll direction\"><button data-direction=\"left\" type=\"button\">← Left</button><button data-direction=\"right\" type=\"button\">Right →</button><button data-direction=\"up\" type=\"button\">↑ Up</button><button data-direction=\"down\" type=\"button\">↓ Down</button></div><b>Playfield position</b><div class=\"na-scroll-choice\" data-el=\"placement\" role=\"group\" aria-label=\"Playfield position\"></div><small>Choose the direction notes travel and where the lanes sit.</small><b>Note shape</b><div class=\"na-scroll-choice\" role=\"group\" aria-label=\"Note shape\"><button data-shape=\"rectangle\" type=\"button\">▰ Rectangle</button><button data-shape=\"circle\" type=\"button\">● Circle</button></div><small>Changes the notes and hit targets in every scroll direction.</small><div class=\"na-size-row\"><label for=\"na-note-size\"><b>Note size</b></label><output data-el=\"sizeValue\" for=\"na-note-size\">100%</output></div><input id=\"na-note-size\" data-el=\"noteSize\" type=\"range\" min=\"50\" max=\"200\" step=\"5\" value=\"100\" aria-label=\"Note size percentage\"><div class=\"na-size-preview\" aria-hidden=\"true\"><span data-el=\"sizePreview\"></span><span data-el=\"sizePreviewTarget\"></span></div><small>50–200% · Travel speed scales proportionally with note size, and lanes expand to prevent overlap. Hit windows and scoring never change.</small><button data-el=\"resetSize\" type=\"button\">Reset size</button><b>Keyboard bindings</b><div class=\"na-bindings\"><button data-bind=\"0\" type=\"button\">D</button><button data-bind=\"1\" type=\"button\">F</button><button data-bind=\"2\" type=\"button\">J</button><button data-bind=\"3\" type=\"button\">K</button></div><button data-el=\"resetBindings\" type=\"button\">Reset keys</button><small data-el=\"bindStatus\" role=\"status\">Select a lane, then press a key.</small></div><div class=\"na-rules\"><b>HOW TO PLAY</b><p>Press your assigned keys as notes reach their rings. Perfect = 100%, Great = 75%, Good = 50%. Misses score zero. Off-beat taps deduct half a note from your accuracy. Finish at 80% or higher to clear.</p></div><button data-el=\"backSettings\" type=\"button\">Back to main menu</button></div><div class=\"na-layout\" data-el=\"gameScreen\" hidden><div class=\"na-main\"><div class=\"na-stage\"><canvas data-el=\"canvas\" width=\"960\" height=\"520\" tabindex=\"0\" aria-label=\"Rhythm game. Press the assigned keys on the active note lanes.\"></canvas><div class=\"na-overlay\" data-el=\"overlay\"><div class=\"na-card\" data-el=\"card\"></div></div></div><div class=\"na-keys\"><button class=\"na-key\" data-lane=\"0\" type=\"button\"><kbd>D</kbd></button><button class=\"na-key\" data-lane=\"1\" type=\"button\"><kbd>F</kbd></button><button class=\"na-key\" data-lane=\"2\" type=\"button\" hidden><kbd>J</kbd></button><button class=\"na-key\" data-lane=\"3\" type=\"button\" hidden><kbd>K</kbd></button><button class=\"na-key na-chord\" data-el=\"chord\" type=\"button\" hidden aria-label=\"Press all active lanes together\"><kbd>ALL</kbd><small>D + F + J + K</small></button></div></div></div><div data-el=\"status\" class=\"na-status\" role=\"status\"></div></div>";
if(arcadeMount)arcadeMount.append(section);else{const anchor=releases.closest("section");if(anchor)anchor.after(section);else releases.after(section);}
const el={};section.querySelectorAll("[data-el]").forEach(n=>el[n.dataset.el]=n);const canvas=el.canvas,ctx=canvas.getContext("2d"),keys=[...section.querySelectorAll("[data-lane]")];if(!ctx)return;
const shell=section.querySelector(".na-shell");const topLevelsFooter=document.createElement("div");topLevelsFooter.style.cssText="text-align:center;padding:12px 16px 16px";const topLevelsLink=document.createElement("a");topLevelsLink.href=arcadeMount?"../top-levels/":"./top-levels/";topLevelsLink.textContent="Top Levels List ↗";topLevelsLink.style.cssText="color:inherit;font-size:13px;font-weight:650;text-decoration:underline;text-underline-offset:4px";topLevelsFooter.append(topLevelsLink);shell.append(topLevelsFooter);const touchQuery=matchMedia("(any-pointer: coarse)");const touchDevice=()=>touchQuery.matches&&navigator.maxTouchPoints>0;const pointerPads=new Map(),heldKeys=new Map();let captureLane=-1;const bindButtons=[...section.querySelectorAll("[data-bind]")];
function lanePitch(size){return Math.max(96,Math.ceil(76*size+12));}
const boardWidth=960;
let boardHeight=0;
let preview=null,editorGuard=null;
function playLevel(){return preview?.level||levels[chosen]}
function soloHeight(){
 const mobile=window.innerWidth<520;
 return ["up","down"].includes(saved.scrollDirection)?(mobile?790:720):(mobile?740:650)+Math.max(0,playLevel().keyCount-2)*96+Math.max(0,lanePitch(saved.noteSize/100)-96)*Math.max(1,playLevel().keyCount-1)+Math.max(0,saved.noteSize/100-1)*72;
}
function fitCanvas(){
 const H=duelLive?720:soloHeight();
 const scale=lowLag ? .75 : 1;
 if(boardHeight===H&&canvas.width===boardWidth*scale)return H;
 boardHeight=H;
 canvas.width=boardWidth*scale;
 canvas.height=Math.round(H*scale);
 shell.style.setProperty("--na-canvas-ratio",String(boardWidth/H));
 shell.style.setProperty("--na-canvas-h",String(H));
 canvas.style.aspectRatio=boardWidth+" / "+H;
 return H;
}
function beginFrame(){
 ctx.setTransform(canvas.width/boardWidth,0,0,canvas.height/boardHeight,0,0);
 // Let the shared CSS backdrop show through without rebuilding gradients on every beat.
 ctx.clearRect(0,0,boardWidth,boardHeight);
}
function fitOnScreen(){fitCanvas();const box=shell.getBoundingClientRect();if(box.top<8||box.bottom>window.innerHeight-8)shell.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});}
function updateTouchLayout(){const touch=touchDevice();shell.classList.toggle("na-touch",touch);shell.dataset.keys=String(playLevel().keyCount);el.chord.hidden=!touch||playLevel().keyCount<3||!!run?.chart.notes.some(n=>n.kind||n.events);fitCanvas();}

let lowLag=false;
try{lowLag=localStorage.getItem("9lives-low-lag")==="1";}catch{}
function showPerformance(){
 el.lowLag.setAttribute("aria-pressed",String(lowLag));
 el.lowLag.textContent="Low Lag "+(lowLag?"on":"off");
 el.motion.disabled=lowLag;
 el.motion.textContent="Shake "+(!lowLag&&saved.motion?"on":"off");
}
el.lowLag.onclick=()=>{
 lowLag=!lowLag;
 try{localStorage.setItem("9lives-low-lag",lowLag?"1":"0");}catch{}
 fx=[];showPerformance();fitCanvas();
};
el.sync.value=syncOffset;el.syncValue.textContent=syncOffset+" ms";el.sync.oninput=()=>{syncOffset=+el.sync.value;el.syncValue.textContent=syncOffset+" ms";try{localStorage.setItem("9lives-sync-offset",String(syncOffset));}catch{}};el.volume.value=saved.volume;showPerformance();
function savePrefs(){try{localStorage.setItem("9lives-player-controls",JSON.stringify({bindings:saved.bindings,scrollDirection:saved.scrollDirection,verticalPlacement:saved.verticalPlacement,horizontalPlacement:saved.horizontalPlacement,noteShape:saved.noteShape,noteSize:saved.noteSize}));}catch{}}
function updateSizeUI(){const scale=saved.noteSize/100;el.noteSize.value=String(saved.noteSize);el.sizeValue.textContent=saved.noteSize+"%";el.noteSize.setAttribute("aria-valuetext",saved.noteSize+" percent");for(const [node,target] of [[el.sizePreview,false],[el.sizePreviewTarget,true]]){node.style.width=(target?40:32)*scale+"px";node.style.height=(target?40:32)*scale+"px";node.style.borderRadius=saved.noteShape==="circle"?"50%":"6px";}}
function updateBindingUI(){updateSizeUI();keyLabels=saved.bindings.map(keyName);keys.forEach((b,i)=>{b.querySelector("kbd").textContent=keyLabels[i];b.setAttribute("aria-label","Lane "+(i+1)+": "+keyLabels[i]);});el.chord.querySelector("small").textContent=keyLabels.slice(0,playLevel().keyCount).join(" + ");el.chord.setAttribute("aria-label","Press all active lanes together");canvas.setAttribute("aria-label","Rhythm game. Active keys: "+keyLabels.slice(0,playLevel().keyCount).join(", "));bindButtons.forEach((b,i)=>{b.textContent=captureLane===i?"Press key…":keyLabels[i];b.setAttribute("aria-label","Lane "+(i+1)+" key: "+keyLabels[i]);b.setAttribute("aria-pressed",String(captureLane===i));});section.querySelectorAll("[data-shape]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.shape===saved.noteShape)));section.querySelectorAll("[data-direction]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.direction===saved.scrollDirection)));const vertical=["up","down"].includes(saved.scrollDirection),prop=vertical?"verticalPlacement":"horizontalPlacement",positions=vertical?["left","center","right"]:["top","center","bottom"];el.placement.replaceChildren();for(const pos of positions){const b=document.createElement("button");b.type="button";b.textContent=pos==="center"?"Center":pos[0].toUpperCase()+pos.slice(1);b.setAttribute("aria-pressed",String(saved[prop]===pos));b.onclick=()=>{saved[prop]=pos;updateBindingUI();savePrefs();};el.placement.append(b);}}
let battleOnline=null,battleQueued=null,battleQueue1=0,battleQueue2=0,battleQueue3=0,battleFormat=2,battleDraft=["","",""],battleSong="",battleSongSearch="",battlePickerContext="",battleNoticeKey="";
let duelMatch=null,duelPrepared=null,duelLive=null,duelBusy=false,duelClockOffset=0,duelLastPoll=0,duelDismissed="",duelLobbyKey="",duelError="",duelFinishState=null,duelLocalToken="",duelAccountId="",duelEpoch=0;
let arcadeAccount=null,cloudToken="",cloudTimer=0,cloudInFlight=null,cloudDirty=false,cloudResumeDirty=false,cloudResumeSignature="",accountBusy=false;
try{cloudToken=localStorage.getItem("9lives-account-session")||"";}catch{}
const accountApi=async(data,keepalive=false)=>{const cfg=window.SHATTER_CONFIG,r=await fetch(cfg.url+"/functions/v1/arcade-accounts",{method:"POST",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key,"Content-Type":"application/json"},body:JSON.stringify(data),signal:data.action==="battle"&&["progress","finish","poll"].includes(data.command)&&typeof AbortSignal.timeout==="function"?AbortSignal.timeout(4500):undefined,keepalive});const result=await r.json();if(!r.ok||result.error){const e=Error(result.error||"Account request failed.");e.status=r.status;throw e;}return result;};
const resumeSignature=()=>JSON.stringify(saved.resume||null);
function storeSession(token){cloudToken=token;try{if(token)localStorage.setItem("9lives-account-session",token);else localStorage.removeItem("9lives-account-session");}catch{}}
function mergeBest(a,b){const result={...a};for(const [k,v] of Object.entries(b||{})){if(!v||!Number.isFinite(v.acc)||!Number.isFinite(v.score))continue;const old=result[k];if(!old||v.acc>old.acc||v.acc===old.acc&&v.score>old.score)result[k]=v;}return result;}
function applyAccount(data,token,importLocal=false){const guest=importLocal?read():null;arcadeAccount={id:data.id,username:data.username};storeSession(token);saved.best=mergeBest(data.progress?.best||{},guest?.best||{});for(const b of Object.values(saved.best)){b.clear=b.acc>=.80;b.rank=rank(b.acc,b.clear);}saved.resume=data.progress?.resume||guest?.resume||null;cloudResumeSignature=resumeSignature();cloudDirty=!!guest;cloudResumeDirty=!!(guest?.resume&&!data.progress?.resume);if(cloudDirty)save();else el.save.textContent="";}
function save(){if(!arcadeAccount){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}el.save.textContent="";return;}const sig=resumeSignature();if(sig!==cloudResumeSignature){cloudResumeSignature=sig;cloudResumeDirty=true;}cloudDirty=true;el.save.textContent="";if(!cloudTimer&&!cloudInFlight)cloudTimer=setTimeout(()=>{cloudTimer=0;flushCloud();},3000);}
async function flushCloud(keepalive=false){if(cloudTimer){clearTimeout(cloudTimer);cloudTimer=0;}if(cloudInFlight){if(keepalive)return;await cloudInFlight;return cloudDirty?flushCloud():true;}if(!arcadeAccount||!cloudDirty)return true;const token=cloudToken,dirtyResume=cloudResumeDirty;const body={action:"save",token,best:saved.best,resume:saved.resume||null,resume_dirty:dirtyResume};cloudDirty=false;cloudResumeDirty=false;const task=(async()=>{try{await accountApi(body,keepalive);if(cloudToken===token)el.save.textContent="";return true;}catch(e){if(cloudToken===token){cloudDirty=true;cloudResumeDirty=cloudResumeDirty||dirtyResume;el.save.textContent="Cloud save failed — reconnect or sign in again";}return false;}})();cloudInFlight=task;const ok=await task;cloudInFlight=null;if(ok&&cloudDirty&&!cloudTimer)cloudTimer=setTimeout(()=>{cloudTimer=0;flushCloud();},3000);return ok;}
function accountRequired(){if(arcadeAccount)return true;openArcadeAccount();return false;}
let turnstileLoad=null;
function loadArcadeTurnstile(){
 if(window.turnstile?.render)return Promise.resolve(window.turnstile);
 if(turnstileLoad)return turnstileLoad;
 turnstileLoad=new Promise((resolve,reject)=>{let done=false;const finish=err=>{if(done)return;done=true;clearInterval(poll);clearTimeout(timeout);if(err){turnstileLoad=null;reject(err);}else resolve(window.turnstile);};const poll=setInterval(()=>{if(window.turnstile?.render)finish();},100),timeout=setTimeout(()=>finish(Error("Cloudflare did not load. Disable any blocker for this site and retry.")),12000);let script=document.querySelector('script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]');if(!script){script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;document.head.append(script);}script.addEventListener("error",()=>{script.remove();finish(Error("Cloudflare script failed to load."));},{once:true});});
 return turnstileLoad;
}
// Only playable objects occupy score slots. The first note carries the chart timeline.
function chartRules(input,keys,duration,draft=false){
 const round=v=>Math.round(v*1e6)/1e6;
 const fail=(msg,t)=>{throw Error(msg+(Number.isFinite(t)?" at "+round(t)+"s.":"."))};
 const lane=l=>Number.isInteger(l)&&l>=0&&l<keys;
 const time=t=>Number.isFinite(t)&&t>=0&&round(t)<duration;
 const events=[],notes=[],slots=[],fingers=[];
 let advanced=false,steps=0;
 if(!Array.isArray(input)||(!draft&&input.length<8)||input.length>3000)fail("Use 8–3000 notes");
 for(const a of input){
  if(!a||!time(a.t)||!lane(a.l))fail("Check note time and lane",a?.t);
  const t=round(a.t),n={t,l:a.l},kind=a.kind===undefined?"tap":a.kind;
  if(a.events!==undefined){
   if(!Array.isArray(a.events)||events.length+a.events.length>128)fail("Use up to 128 timeline events");
   for(const e of a.events){
    if(!e||!time(e.t)||!(e.type==="lanes"?Number.isInteger(e.value)&&e.value>=1&&e.value<=keys:e.type==="speed"&&Number.isFinite(e.value)&&e.value>=.75&&e.value<=2.5))fail("Check timeline time, lane count or speed",e?.t);
    events.push({t:round(e.t),type:e.type,value:e.value});
   }
  }
  if(!["tap","hidden","hold","slide","release","mine"].includes(kind))fail("Unknown note tool",t);
  if(kind!=="tap"){n.kind=kind;advanced=true}
  if(["hold","slide","release"].includes(kind)){
   if(!time(a.end)||round(a.end)-t<.12-1e-8)fail("Hold for at least 0.12s within the song",t);
   n.end=round(a.end);
   if(kind==="slide"){
    if(!Array.isArray(a.path)||!a.path.length||a.path.length>32)fail("Add 1–32 slide checkpoints",t);
    let prev=n;n.path=[];
    for(const p of a.path){
     if(!p||!lane(p.l)||Math.abs(p.l-prev.l)!==1||!time(p.t)||round(p.t)-prev.t<.12-1e-8||n.end-round(p.t)<.12-1e-8)fail("Slide to an adjacent lane with 0.12s between steps",t);
     prev={t:round(p.t),l:p.l};n.path.push(prev);
     if(++steps>3000)fail("Too many checkpoints");
    }
   }
  }else if(a.end!==undefined)fail("Only sustained notes have an end",t);
  if(kind!=="slide"&&a.path!==undefined)fail("Only slides have checkpoints",t);
  notes.push(n);
 }
 notes.sort((a,b)=>a.t-b.t||a.l-b.l);
 if(!advanced&&!events.length)return notes;
 if(!draft&&notes.filter(n=>n.kind!=="mine").length<8)fail("Include at least eight playable notes");
 events.sort((a,b)=>a.t-b.t||a.type.localeCompare(b.type));
 const last={speed:-1,lanes:-1};
 for(const e of events){
  if(e.t-last[e.type]<.5-1e-8)fail("Space changes of the same type by 0.5s",e.t);
  last[e.type]=e.t;
 }
 if(events.length)notes[0].events=events;
 for(const n of notes){
  const mine=n.kind==="mine",end=n.end??n.t;
  const points=[n,...(n.path||[])];
  for(let i=0;i<points.length;i++){
   const p=points[i],next=points[i+1];
   const start=p.t-(mine?.16:i?.055:.045),stop=(next?.t??end)+(mine?.16:next?.055:.045);
   slots.push({start,stop,l:p.l,t:p.t});
   if(!mine)fingers.push([round(start),1],[round(stop),-1]);
   let active=keys;
   for(const e of events){
    if(e.type!=="lanes")continue;
    if(e.t>stop+.12)break;
    if(e.t>0&&e.t>start-.12&&p.l>=Math.min(active,e.value))fail("Move note away from lane change",p.t);
    if(e.t<=Math.max(0,start))active=e.value;
   }
   if(p.l>=active)fail("Note uses an inactive lane",p.t);
  }
 }
 const free=[];
 for(const s of slots.sort((a,b)=>a.start-b.start)){
  if(s.start<free[s.l]-1e-8)fail("Conflicting inputs on lane "+(s.l+1),s.t);
  free[s.l]=s.stop;
 }
 let down=0;
 for(const [time,delta] of fingers.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){
  down+=delta;if(down>2)fail("Keep to two fingers, including slide transfers",time);
 }
 return notes;
}

function prepareMechanics(r){
 const ns=r.chart.notes;
 if(!ns.some(n=>n.kind||n.events))return;
 const events=ns[0]?.events||[],count=playLevel().keyCount,base=playLevel().scrollSpeed||1;
 const shifts=events.filter(e=>e.type==="lanes");
 const speeds=[{t:0,value:base,pos:0}];
 for(const e of events)if(e.type==="speed"){
  const p=speeds.at(-1);speeds.push({...e,pos:p.pos+(e.t-p.t)*p.value});
 }
 r.special={pending:new Map(),pressed:new Set(),events,
  lanes(t){return shifts.findLast(e=>e.t<=Math.max(t,0))?.value??count},
  distance(t){const p=speeds.findLast(e=>e.t<=t)||speeds[0];return (p.pos+(t-p.t)*p.value)/base}
 };
 // Re-enter unfinished holds from the head after a pause, skipping resolved objects.
 for(let i=r.head;i<ns.length&&ns[i].t<r.offset;i++){
  if(!r.done[i]&&ns[i].end)r.startOffset=r.offset=ns[i].t;
 }
}
function resolveSpecial(i,t,delta,lane){
 const win=(duelLive?.win??playLevel().win)+HIT_GRACE;
 run.special.pending.delete(i);
 if(delta>win+1e-9)miss(i,t);else award(i,t,delta,lane,win);
}
// Slides judge the attack once. Transfers are required but don't lower its grade.
const SLIDE_WINDOW=.18,SLIDE_TAIL=.20;
function advanceSpecial(t,win){
 const a=run.special,ns=run.chart.notes;
 for(const [i,h] of a.pending){
  const n=ns[i],p=n.path?.[h.step];
  if(p){
   if(t>p.t+SLIDE_WINDOW+1e-9)resolveSpecial(i,t,Infinity,h.l);
  }else if(n.kind==="release"){
   if(t>n.end+win)resolveSpecial(i,t,Infinity,h.l);
  }else if(t>=n.end)resolveSpecial(i,t,h.delta,h.l);
 }
 for(let i=run.head;i<ns.length&&ns[i].t<=t+win;i++){
  if(run.done[i]||a.pending.has(i))continue;
  const n=ns[i];
  if(n.kind==="mine"){
   if(a.pressed.has(n.l))resolveSpecial(i,t,Infinity,n.l);
   else if(t>n.t+win)resolveSpecial(i,t,0,n.l);
  }else if(t>n.t+win)miss(i,t);
 }
 while(run.done[run.head])run.head++;
}
function specialDown(lane,t,win){
 const a=run.special,ns=run.chart.notes;
 advanceSpecial(t,win);
 if(lane>=a.lanes(t)||a.pressed.has(lane))return;
 a.pressed.add(lane);
 let index=-1,d=Infinity;
 for(let i=run.head;i<ns.length&&ns[i].t<=t+win+1e-9;i++){
  const n=ns[i],err=Math.abs(n.t-t);
  if(n.l===lane&&!a.pending.has(i)&&!run.done[i]&&err<=win+1e-9&&err<d){index=i;d=err}
 }
 // A nearby ordinary note keeps its own hit window.
 if(index<0)for(const [i,h] of a.pending){
  const p=ns[i].path?.[h.step];
  if(p?.l!==lane||Math.abs(t-p.t)>SLIDE_WINDOW+1e-9)continue;
  h.l=lane;h.step++;h.lift=null;evidenceLog()?.heads.get(i)?.[3].push(t);
  judgement={text:"HOLD",until:t+.25,lane};return;
 }
 if(index<0){
  if(t>=run.startOffset){run.offbeat++;run.combo=0;judgement={text:"OFF BEAT",until:t+.45,lane}}
  return;
 }
 const n=ns[index];
 if(n.end){evidenceLog()?.heads.set(index,[index,t,0,[]]);a.pending.set(index,{l:lane,delta:d,step:0});judgement={text:n.kind==="release"?"LIFT AT ↑":"HOLD",until:t+.35,lane}}
 else resolveSpecial(index,t,n.kind==="mine"?Infinity:d,lane);
}
function liftLane(lane,t=now(),cancel=false){
 if(mode!=="playing"||!run?.special)return;
 const a=run.special,w=(duelLive?.win??playLevel().win)+HIT_GRACE;
 if(!a.pressed.has(lane))return;
 advanceSpecial(t,w);a.pressed.delete(lane);
 for(const [i,h] of a.pending){
  if(h.l!==lane)continue;
  const n=run.chart.notes[i],p=n.path?.[h.step];
  if(!cancel&&n.kind==="slide"){
   if(p&&t>=p.t-SLIDE_WINDOW-1e-9){h.lift=t;continue}
   if(!p&&t>=n.end-SLIDE_TAIL-1e-9){resolveSpecial(i,t,h.delta,lane);continue}
  }
  const err=cancel||p?Infinity:n.kind==="release"?Math.abs(n.end-t):Math.max(0,n.end-t);
  resolveSpecial(i,t,Math.max(err,h.delta),lane);
 }
}
function dragSlide(e){if(!trustedArcadeEvent(e))return;
 if(mode!=="playing"||!run?.special)return;
 const pad=pointerPads.get(e.pointerId);
 if(!pad||pad.lanes.length!==1)return;
 const old=pad.lanes[0],t=now();
 for(const [i,h] of run.special.pending){
  if(h.l!==old)continue;
  const p=run.chart.notes[i].path?.[h.step];
  if(!p||Math.abs(p.t-t)>SLIDE_WINDOW||run.special.pressed.has(p.l))return;
  const box=keys[p.l].getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
  hit(p.l,t);
  if(h.l!==p.l)return;
  pad.lanes=[p.l];syncTouchVisuals();
  if(!keys[old].classList.contains("na-pressed"))liftLane(old,t);
  return;
 }
}
function dropPointer(e){if(!trustedArcadeEvent(e))return;
 const pad=pointerPads.get(e.pointerId);if(!pad)return;
 pointerPads.delete(e.pointerId);syncTouchVisuals();
 for(const l of pad.lanes)if(!keys[l].classList.contains("na-pressed"))liftLane(l,now(),e.type!=="pointerup");
}
function drawSpecial(t,coords,done,vertical,across,depth,remote=false){
 const a=run.special,ns=run.chart.notes,origin=a.distance(t);
 const pos=(l,at)=>coords(l,a.distance(at)-origin);
 const scale=saved.noteSize/100,cap=Math.min(across,depth)*scale;
 const fullBand=saved.noteShape==="circle"?cap:across*scale;
 const badge=([x,y],label,invert=false)=>{
  noteGlyph(x,y,vertical?across:depth,vertical?depth:across,invert?"#080808":"#f8f8f8",invert?"white":"#080808");
  if(label)text(label,x,y,cap*.62,invert?"white":"black","center",900);
 };
 ctx.save();
 if(remote){
  let i=a.previewHead||0;
  while(i<ns.length&&(ns[i].end??ns[i].t)<t-.15)i++;
  a.previewHead=i;
 }
 for(let i=remote?a.previewHead:run.head;i<ns.length;i++){
  const n=ns[i],d=n.t-t;
  if(d>3.8)break;
  if(done?.[i]||(n.end??n.t)<t-.15)continue;
  const head=pos(n.l,n.t);
  if(n.end){
   const steps=[n,...(n.path||[])],last=steps.at(-1),held=!remote&&a.pending.get(i);

   ctx.save();
   // Keep diagonal battle ribbons proportional to the short side of the note.
   const battleSlide=duelLive&&steps.length>1;
   const band=battleSlide?cap:fullBand;
   // Work in lane/time coordinates so the same ribbon also fits sidescroll.
   if(!vertical)ctx.transform(0,1,1,0,0,0);
   const xy=(lane,time)=>{const p=pos(lane,time);return vertical?p:[p[1],p[0]]};
   const [sx,sy]=xy(n.l,n.t),[ex,ey]=xy(last.l,n.end);
   const lineY=xy(0,t)[1],sign=Math.sign(ey-sy)||1;
   ctx.save();
   if(held||remote&&d<0){
    ctx.beginPath();ctx.rect(-5000,lineY,10000,sign*10000);ctx.clip();
   }
   ctx.beginPath();ctx.moveTo(sx,sy);
   for(let j=1;j<steps.length;j++){
    const p=steps[j];
    const prev=steps[j-1],bend=Math.min(.36,(p.t-prev.t)*.8);
    ctx.lineTo(...xy(prev.l,p.t-bend));ctx.lineTo(...xy(p.l,p.t));
   }
   ctx.lineTo(ex,ey);ctx.lineJoin="bevel";ctx.lineCap="butt";
   ctx.lineWidth=band;ctx.strokeStyle=battleSlide?"#fff":held?"#fff":"#c8c8c8";ctx.stroke();
   ctx.lineWidth=band-(battleSlide?clamp(band*.16,3,6):Math.min(4,band*.1));ctx.strokeStyle=battleSlide?(held?"#666":"#303030"):held?"#999":"#555";ctx.stroke();
   ctx.restore();
   // Keep the transfer direction visible even before its target enters the field.
   for(let j=1;j<steps.length;j++){
    const p=steps[j],prev=steps[j-1],bend=Math.min(.36,(p.t-prev.t)*.8);
    if(p.t<=t)continue;
    const [ax,ay]=xy(prev.l,p.t-bend),[bx,by]=xy(p.l,p.t);
    const arrowSize=battleSlide?clamp(cap*.27,Math.min(7,cap*.32),14):cap*.19;
    if(Math.hypot(bx-ax,by-ay)<(battleSlide?cap+arrowSize*1.6:cap*1.65))continue;
    ctx.save();ctx.translate((ax+bx)/2,(ay+by)/2);ctx.rotate(Math.atan2(by-ay,bx-ax));
    const u=arrowSize;ctx.lineWidth=battleSlide?Math.max(2,u*.45):Math.max(2,cap*.09);ctx.strokeStyle="#fff";
    ctx.beginPath();ctx.moveTo(-u,-u);ctx.lineTo(0,0);ctx.lineTo(-u,u);
    if(battleSlide){
     ctx.save();ctx.lineJoin="round";ctx.lineWidth+=3;ctx.strokeStyle="#111";ctx.stroke();ctx.restore();
    }
    ctx.stroke();ctx.restore();
   }
   function plate(x,y,symbol){
    ctx.save();ctx.translate(x,y);
    noteGlyph(0,0,across,depth,"#f8f8f8","#080808");
    const u=cap*.23;
    ctx.strokeStyle="#080808";ctx.lineWidth=Math.max(1.5,cap*.115);ctx.lineJoin="miter";
    ctx.beginPath();
    if(symbol==="lift"){
     if(!vertical)ctx.transform(0,1,1,0,0,0);
     ctx.moveTo(0,u);ctx.lineTo(0,-u);ctx.moveTo(-u,0);ctx.lineTo(0,-u);ctx.lineTo(u,0);
    }else if(typeof symbol==="number"){
     ctx.scale(symbol,1);
     if(battleSlide){
      const r=cap*.27;
      ctx.lineWidth=Math.max(2,cap*.13);ctx.lineJoin="round";
      ctx.moveTo(-r*.6,-r);ctx.lineTo(r*.6,0);ctx.lineTo(-r*.6,r);
     }else for(const dx of [-.6,.6]){ctx.moveTo((dx-.52)*u,-u);ctx.lineTo((dx+.52)*u,0);ctx.lineTo((dx-.52)*u,u)}
    }
    ctx.stroke();ctx.restore();
   }
   plate(ex,ey,n.kind==="release"?"lift":"end");
   for(let j=1;j<steps.length;j++){
    const p=steps[j];
    if(held&&j<=held.step)continue;
    if(p.t>=t||held&&j===held.step+1)plate(...xy(p.l,Math.max(p.t,t)),Math.sign(p.l-steps[j-1].l));
   }
   const current=held?held.step:0;
   const mark=steps[current+1]?Math.sign(steps[current+1].l-steps[current].l):"hold";
   if(held)plate(xy(held.l,t)[0],lineY,mark);
   else if(d>-.15)plate(sx,sy,n.kind==="release"?"lift":mark);
   ctx.restore();
  }else if(n.kind==="mine")badge(head,"×",true);
  else{
   if(n.kind==="hidden")ctx.globalAlpha=clamp((d-.09)/.22,0,1);
   if(n.kind==="hidden")badge(head,"?");else badge(head,"");
   ctx.globalAlpha=1;
  }
 }
 ctx.restore();
}

// Build the arrangement in memory. A failed check never mutates the editor.
function arrangeDraft(source,markers,lanes,duration,from,to,style,spacing,baseSpeed,thin){
 const notes=structuredClone(source).sort((a,b)=>a.t-b.t||a.l-b.l);
 const events=structuredClone(markers).sort((a,b)=>a.t-b.t);
 for(const n of notes)delete n.events;
 const inRange=n=>n.t>=from&&n.t<to;
 const plain=n=>!n.kind||n.kind==="tap";
 const stats={};
 function add(k){stats[k]=(stats[k]||0)+1}
 if(thin){
  const occupied=[];
  for(const n of notes)if(!inRange(n)||!plain(n)){
   const path=[n,...(n.path||[])];
   path.forEach((p,i)=>occupied.push({l:p.l,s:p.t-(n.kind==="mine"?.16:i?.055:.045),f:(path[i+1]?.t??n.end??n.t)+(n.kind==="mine"?.16:path[i+1]?.055:.045),mine:n.kind==="mine"}));
  }
  const skip=new Set();
  for(const n of notes){
   if(!plain(n)||!inRange(n))continue;
   const nearby=occupied.filter(p=>p.s<n.t+.07-1e-8&&p.f>n.t-.07+1e-8);
   if(nearby.some(p=>p.l===n.l)||nearby.filter(p=>!p.mine).length>1){skip.add(n);add("taps removed")}
   else occupied.push({l:n.l,s:n.t-.07,f:n.t+.07});
  }
  for(let i=notes.length-1;i>=0;i--)if(skip.has(notes[i]))notes.splice(i,1);
 }
 const pack=()=>{
  const ordered=notes.slice().sort((a,b)=>a.t-b.t||a.l-b.l);
  if(!ordered.length)return [];
  if(events.length)ordered[0]={...ordered[0],events};
  return ordered;
 };
 const validate=()=>{
  const checked=chartRules(pack(),lanes,duration);
  if(typeof noteWarning==="function"){const reason=noteWarning(checked);if(reason)throw Error(reason)}
  return checked;
 };
 if(notes.length<8)throw Error("Record at least eight notes first.");
 const mix=style==="mix",cycle=lanes>1?["slide","hold","release","hidden","mine"]:["hold","release","hidden","mine"];
 const changes=[];
 let next=from,turn=0;
 const original=notes.slice();
 if(!["speed","lanes"].includes(style))for(let i=0;i<original.length;i++){
  const n=original[i];if(!plain(n)||!inRange(n)||n.t<next)continue;
  const gap=Math.min(to,original[i+1]?.t??duration)-n.t;
  const following=original.slice(i+1,i+9).find(p=>p.t>n.t+.18);
  const limit=Math.min(to-.01,following?following.t-.09:to-.01);
  const keys=events.filter(e=>e.type==="lanes"&&e.t<=n.t).at(-1)?.value??lanes;
  const choices=mix?cycle.slice(turn).concat(cycle.slice(0,turn)):[style];
  let edit;
  for(const k of choices){
   if(k==="mine"){
    if(gap<.48||notes.length+changes.length>=3000)continue;
    const obj={kind:k,t:n.t+Math.min(.6,gap/2),l:n.l};
    edit={k,on:()=>notes.push(obj),off:()=>notes.splice(notes.indexOf(obj),1)};
   }else{
    const value={kind:k};
    if(k==="slide"){
     if(keys<2)continue;
     // Find a free hand-off between beats, preferring the unused neighbour.
     const near=original.slice(Math.max(0,i-8),i+20).filter(p=>p!==n);
     const targets=[n.l-1,n.l+1].filter(l=>l>=0&&l<keys);
     for(const step of [.32,.26,.45,.55,.7,.18,.12]){
      const tail=Math.min(.27,step);
      if(n.t+step+tail>=to)continue;
      const transfer=n.t+step;
      if(near.some(p=>Math.abs(p.t-transfer)<.10||p.l===n.l&&p.t>=n.t&&p.t<transfer+.10))continue;
      const dest=targets.find(l=>!near.some(p=>p.l===l&&p.t>transfer-.10&&p.t<transfer+tail+.09));
      if(dest===undefined)continue;
      value.path=[{t:transfer,l:dest}];value.end=transfer+tail;
      if(gap>1.32&&step===.32){
       value.path.push({t:transfer+.38,l:n.l});value.end=transfer+.75;
      }
      break;
     }
     if(!value.path)continue;
    }else if(k!=="hidden"){
     value.end=Math.min(to-.01,n.t+1.6,limit);
     if(value.end-n.t<.12-1e-8)continue;
    }
    edit={k,on:()=>Object.assign(n,value),off:()=>{delete n.kind;delete n.end;delete n.path}};
   }
   if(mix)turn=(cycle.indexOf(k)+1)%cycle.length;
   break;
  }
  if(edit){changes.push(edit);next=n.t+spacing}
  if(changes.length>=160)break;
 }
 const eventPair=(type,start,end,value,restore)=>{
  const pair=[{t:start,type,value}];if(end<duration-.001)pair.push({t:end,type,value:restore});
  changes.push({k:type,on:()=>events.push(...pair),off:()=>{for(const p of pair)events.splice(events.indexOf(p),1)}});
 };
 const span=to-from;
 if((mix||style==="speed")&&span>=1&&!events.some(e=>e.type==="speed"&&e.t>=from&&e.t<=to)){
  const restore=events.filter(e=>e.type==="speed"&&e.t<from).at(-1)?.value??baseSpeed;
  const start=mix?from+span*.3:from,end=mix?from+span*.7:to;
  eventPair("speed",start,end,restore>=2?Math.max(.75,restore-.25):Math.min(2.5,Math.round(restore*120)/100),restore);
 }
 // Split conflicting batches so a single invalid suggestion won't discard the rest.
 let reason="",checks=0;
 function apply(batch){
  if(!batch.length||checks++>=80)return;
  batch.forEach(c=>c.on());
  try{validate();batch.forEach(c=>add(c.k));return}
  catch(e){reason=e.message;batch.slice().reverse().forEach(c=>c.off())}
  if(batch.length>1){const half=Math.floor(batch.length/2);apply(batch.slice(0,half));apply(batch.slice(half))}
 }
 if(!notes.some(n=>n.kind)&&!events.length){
  // Check advanced input constraints first, including dense legacy tap charts.
  const probe=pack();probe[0]={...probe[0],kind:"hidden"};
  try{chartRules(probe,lanes,duration)}catch(e){throw Error(e.message+" Try thinning conflicting taps.")}
 }
 apply(changes);changes.length=0;checks=0;
 if((mix||style==="lanes")&&lanes>1&&span>=1.2&&!events.some(e=>e.type==="lanes"&&e.t>=from&&e.t<=to)){
  const restore=events.filter(e=>e.type==="lanes"&&e.t<from).at(-1)?.value??lanes;
  let best=null;
  for(let start=from;start<to-1;start+=.5){
   const end=Math.min(start+8,to),section=notes.filter(n=>n.t<=end+.25&&(n.end??n.t)>=start-.25);
   const need=1+Math.max(-1,...section.flatMap(n=>[n.l,...(n.path||[]).map(p=>p.l)]));
   if(need>0&&need<restore&&(!best||section.length>best.size))best={start,end,need,size:section.length};
  }
  if(best)eventPair("lanes",best.start,best.end,best.need,restore);
 }
 apply(changes);
 if(!Object.keys(stats).some(k=>k!=="taps removed"))throw Error(reason||"No safe changes here. Try a wider section or another tool.");
 const checked=validate();
 return {notes:checked,summary:Object.entries(stats).map(([k,v])=>v+" "+({hidden:"hidden",speed:"speed change",lanes:"lane change"}[k]||k)+(v>1&&!["hidden","taps removed"].includes(k)?"s":"")).join(" · ")};
}
// Prefer the recorded slide path. Try trimming tails and tiny timing changes before removing a note.
function repairDraft(input,keys,duration){
 const events=input.flatMap(n=>n.events||[]);
 const round=t=>Math.round(t*1e6)/1e6;
 const priority=n=>n.kind==="slide"?0:n.end!=null?1:n.kind==="mine"?3:2;
 const kept=[],removed=[],changed=new Set();
 const tail=n=>n.path?.at(-1)||n;
 const order=(a,b)=>priority(a)-priority(b)||a.t-b.t||a.l-b.l;
 const work=input.map(({events,...n})=>n).sort(order);
 const pack=ns=>ns.map((n,i)=>i||!events.length?n:{...n,events});
 // Only repair timing collisions. Leave incomplete paths and timeline errors for manual edits.
 try{chartRules(input,keys,duration,true);return {notes:input,removed,changed:0}}
 catch(e){if(!/Conflicting inputs|Keep to two fingers/.test(e.message))throw e}
 function fits(n,near){
  try{chartRules(pack([n.kind?n:{...n,kind:"hidden"},...near]),keys,duration,true);return true}
  catch(e){return false}
 }
 function trim(n,before){
  if(n.end==null)return null;
  const end=round(before-.09);
  return end<n.end&&end>=round(tail(n).t+.12)?{...n,end}:null;
 }
 for(const n of work){
  const near=kept.filter(p=>(p.end??p.t)>=n.t-.45&&p.t<=(n.end??n.t)+.45);
  if(fits(n,near)){kept.push(n);continue}
  let fixed;
  for(const p of near){
   const cut=trim(p,n.t-(n.kind==="mine"?.115:0));
   if(cut&&fits(n,near.map(a=>a===p?cut:a))){
    p.end=cut.end;changed.add(p);fixed=n;break;
   }
  }
  if(!fixed&&n.end!=null){
   for(const p of near.slice().sort((a,b)=>b.t-a.t)){
    const cut=trim(n,p.t-(p.kind==="mine"?.115:0));
    if(cut&&fits(cut,near)){fixed=cut;break}
   }
  }
  if(!fixed){
   offsets:for(let ms=10;ms<=60;ms+=10)for(const dt of [ms/1000,-ms/1000]){
    const move=p=>({...p,t:round(p.t+dt)});
    const candidate=move(n);
    if(n.end!=null)candidate.end=round(n.end+dt);
    if(n.path)candidate.path=n.path.map(move);
    if(fits(candidate,near)){fixed=candidate;break offsets}
   }
  }
  if(!fixed)removed.push(n);
  else{kept.push(fixed);if(fixed!==n)changed.add(fixed)}
 }
 const notes=chartRules(pack(kept),keys,duration,true);
 const reason=noteWarning(notes.flatMap(n=>[n,...(n.path||[])]));
 if(reason)throw Error(reason);
 return {notes,removed,changed:changed.size};
}

function chartStudio(x,getNotes,count,refreshList,locked,initial=[]){
 const tools=document.createElement("section"),typeNames=["tap","hold","slide","release","mine","hidden"];
 const hints=["Press once on the beat.","Hold a key, then lift to set its length.","Hold one key, press the next before lifting the first. Release the final key to finish.","Hold and lift at the second ↑. Both ends are judged.","Place an × where players must avoid pressing.","Place a ? tap that fades before the hit line."];
 let recent=null,tool="tap",events=[],pending=new Map(),slide=null,index=0;
 const setEvents=ns=>{events=structuredClone(ns.find(n=>n.events)?.events||[])};
 setEvents(initial);
 tools.className="nl-studio";
 tools.innerHTML='<div class="nl-tools"></div><p role="status"></p><div class="nl-tools"><button type="button">+ Note here</button><button type="button">+ Speed</button><button type="button">+ Active lanes</button></div><div class="nl-events"></div>';
 x.audio.after(tools);
 const [buttons,hint,actions,timeline]=tools.children;
 if(!document.querySelector("#nl-studio-css")){
  const css=document.createElement("style");css.id="nl-studio-css";css.textContent=`
  #nine-arcade .nl-smart:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:10px 0 6px;padding:11px;border:1px solid #3c3c3c;border-radius:13px;background:#101010;color:#fff;font:14px/1.3 system-ui,sans-serif}
  #nine-arcade .nl-smart header{position:static;display:flex;align-items:center;justify-content:space-between;gap:6px;background:none;padding:0;border:0}
  #nine-arcade .nl-smart header span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;color:#ddd;letter-spacing:normal}
  #nine-arcade .nl-smart div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
  #nine-arcade .nl-smart button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:5px 2px!important;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;flex-wrap:wrap;border-radius:9px;font:600 13px/1.25 system-ui,sans-serif!important}
  #nine-arcade .nl-smart kbd{padding:2px 5px;border:1px solid currentColor;border-radius:5px;font:600 11px/1.1 system-ui,sans-serif;opacity:.78}
  #nine-arcade .nl-smart button[aria-pressed=true]{background:#fff!important;color:#080808!important;border-color:white}
  #nine-arcade .nl-smart small{font:400 13px/1.35 system-ui,sans-serif;color:#ccc;min-height:2.7em}
  @media(max-width:480px){#nine-arcade .nl-smart button{flex-direction:column;gap:3px;min-height:52px;font-size:12px!important}}
  @media(pointer:coarse) and (hover:none){#nine-arcade .nl-smart:not([data-keyboard]) kbd{display:none}}
  #nine-arcade .nl-smart[hidden]{display:none!important}
  #nine-arcade div.nl-pads{display:grid;gap:6px;scroll-margin-block:12px}
  #nine-arcade .nl-pads button[data-down]{width:100%;min-width:0;padding:5px!important;min-height:56px;font-size:19px!important;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
  #nine-arcade .nl-pads button[data-long]{font-size:clamp(11px,3vw,14px)!important;white-space:nowrap}
  #nine-arcade .nl-pads button[data-down=true]{background:white!important;color:black!important;border-color:white;transition:none}
  .nl-studio .nl-quick:not([hidden]){display:grid;gap:4px;margin:10px 0;padding:9px;border:1px solid #404040;border-radius:12px;background:#101010;color:#eee;font-size:14px}
  .nl-studio .nl-quick .nl-line{align-items:center;margin:1px 0}
  .nl-studio .nl-quick .nl-kinds button{flex:1 0 68px}
  .nl-studio .nl-quick b{flex:1;min-width:0;text-align:center;overflow-wrap:anywhere}
  .nl-studio .nl-quick button,.nl-studio .nl-history button{flex:1;min-width:39px;min-height:39px;font-size:13px!important;padding:6px 9px!important}
  .nl-studio .nl-quick .nl-line:first-child button{flex:none}
  .nl-studio .nl-quick button[aria-pressed=true]{background:white!important;color:black!important}
  .nl-studio .nl-history{display:flex;gap:6px;margin-top:6px}
  .nl-studio .nl-history select{max-width:90px;width:auto;font-size:14px!important}
  .nl-studio [data-auto],.nl-studio .nl-controls button{flex:1!important}
  .nl-studio [hidden]{display:none!important}
  .nl-studio summary,.nl-manual summary{cursor:pointer;font-size:14px;padding:8px 0;color:#ccc}
  .nl-editor-switch{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 16px}
  .nl-editor-switch>button[type=button]{box-sizing:border-box;flex:0 1 auto;width:auto!important;min-height:42px;padding:9px 16px!important;border-radius:24px!important;cursor:pointer;font:700 12px/1.2 system-ui,sans-serif!important;letter-spacing:.04em;white-space:nowrap;background:#151515!important;color:#fff!important;border:1px solid #555!important}
  .nl-editor-switch>button[type=button]:first-child{background:white!important;color:black!important;border:1px solid #999!important}
  .nl-editor-switch>button[type=button]:hover{opacity:.82}
  .nl-editor-switch>p{flex:1 0 100%;margin:3px 0 0;font:14px/1.5 system-ui,sans-serif}
  .nl-editor-switch>p[hidden]{display:none!important}
  @media(max-width:440px){.nl-editor-switch>button[type=button]{flex:1;padding:8px!important;font-size:11px!important}}
  dialog#nl-guide{position:fixed;inset:0;margin:auto;width:min(510px,92vw);max-width:92vw;max-height:86dvh;padding:0;overflow:hidden;border:1px solid #444;border-radius:19px;background:#090909;color:white;box-shadow:0 18px 72px #0009;text-align:left;font:15px/1.5 system-ui,sans-serif;letter-spacing:normal}
  #nl-guide[open]{display:flex;flex-direction:column}
  #nl-guide::backdrop{background:#000a;backdrop-filter:blur(6px)}
  #nl-guide header{display:flex;position:static;align-items:center;justify-content:space-between;gap:8px;padding:14px 20px;border-bottom:1px solid #333;font-size:18px}
  #nl-guide header button{border:1px solid #555;background:#191919;color:white;min-width:38px;min-height:38px;border-radius:50%;padding:0;font-size:21px!important;cursor:pointer}
  #nl-guide article{padding:18px 20px;overflow:auto;overscroll-behavior:contain;touch-action:pan-y}
  #nl-guide article h3,#nl-guide summary{font:700 16px/1.4 system-ui,sans-serif;margin:0;letter-spacing:normal;color:white}
  #nl-guide article details{border:0;border-top:1px solid #333;border-radius:0;padding:0;margin:0;background:none}
  #nl-guide summary{cursor:pointer;padding:14px 0}
  #nl-guide ol{padding-left:21px;margin:12px 0 18px;list-style:decimal}
  #nl-guide li,#nl-guide article p,#nl-guide dd{font:14px/1.55 system-ui,sans-serif;margin:0 0 10px;color:#ccc}
  #nl-guide b,#nl-guide dt{color:white;font-weight:650}
  #nl-guide dl{margin:0 0 15px}

  #nine-arcade .nl-assist{padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid #333}
  #nine-arcade .nl-summary,#nine-arcade .nl-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:space-between}
  #nine-arcade .nl-summary strong{font-size:15px}
  #nine-arcade .nl-summary span{font-size:12px;color:#bbb;font-variant-numeric:tabular-nums}
  #nine-arcade .nl-assist canvas{display:block;position:static;width:100%;height:76px;max-width:none;aspect-ratio:auto;cursor:crosshair;touch-action:pan-y;margin:9px 0;border:1px solid #333;border-radius:9px;background:#070707}
  #nine-arcade .nl-controls :is(button,select){min-height:39px;flex:1;padding:6px 10px;border-radius:22px;font-size:13px!important;white-space:nowrap;width:auto}
  #nine-arcade .nl-controls [data-auto]{background:white!important;color:black!important;flex:2}
  #nine-arcade .nl-controls select{max-width:108px}
  #nine-arcade .nl-assist summary{cursor:pointer;color:#ccc;margin-top:12px;font-size:13px}
  #nine-arcade .nl-opt{display:flex;align-items:center;gap:6px;font-size:13px;margin-top:9px}
  #nine-arcade .nl-opt input{width:17px;height:17px;min-height:0;accent-color:white}
  #nine-arcade .nl-assist p:empty{display:none}
  #nine-arcade .nl-studio{margin:12px 0;border-block:1px solid #333;padding:12px 0}
  #nine-arcade .nl-studio p{font-size:13px;margin:9px 0;color:#ccc;line-height:1.4}
  #nine-arcade .nl-tools{display:flex;flex-wrap:wrap;gap:5px}
  #nine-arcade .nl-tools button,#nine-arcade .nl-events button{padding:8px 11px;min-height:38px;font-size:13px!important}
  #nine-arcade .nl-tools button[aria-pressed=true]{background:white!important;color:black!important}
  #nine-arcade .nl-events{max-height:180px;overflow:auto}
  #nine-arcade .na-create-list.nl-list{max-height: min(42vh,410px);overscroll-behavior:auto}
  #nine-arcade .nl-entry{padding:9px;border-bottom:1px solid #393939}
  #nine-arcade .nl-line{display:flex;flex-wrap:wrap;align-items:end;gap:6px;margin:5px 0}
  #nine-arcade .nl-line label{font-size:11px;display:grid;gap:4px;color:#ccc;flex:1;min-width:78px}
  #nine-arcade .nl-line :is(input,select,button){min-width:0;min-height:38px;padding:6px;font-size:14px!important}
  #nine-arcade .nl-line :is(input,select){width:100%;font-size:16px!important}
  #nine-arcade .nl-line button{padding-inline:10px}
  #nine-arcade [data-e=pads] button,#nine-arcade [data-c=pads] button{touch-action:none;flex:1;min-height:48px}
  `;document.head.append(css);
 }
 x.list.classList.add("nl-list");
 const button=(parent,label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;parent.append(b);return b};
 // A tap arms just the next lane. A held shortcut applies until it is released.
 const laneFor=code=>bindingLane(code,saved.bindings);
 const specials=[
  ["release","↑ Release","Hold a lane for at least 0.12s. Lift on the beat."],
  ["mine","× Mine","Tap a lane to place a mine. Players must avoid it."],
  ["hidden","? Hidden","Tap a lane. The note fades before the hit line."]
 ];
 const smartBar=document.createElement("section");
 smartBar.className="nl-smart";
 smartBar.setAttribute("aria-label","Smart recording");
 smartBar.innerHTML='<header><strong>Smart</strong><span role="status"></span></header><div></div><small></small>';
 x.pads.before(smartBar);
 const readout=smartBar.querySelector("span"),tip=smartBar.querySelector("small");
 const shortcuts=new Map();
 const specialButtons=smartBar.querySelector("div");
 let armed=null,source=null,used=false,last="";
 function showSmart(){
  smartBar.hidden=legacy||tool!=="smart";
  if(smartBar.hidden)return;
  const item=specials.find(([kind])=>kind===armed);
  for(const b of specialButtons.children){
   const pressed=String(b.dataset.special===armed);
   if(b.getAttribute("aria-pressed")!==pressed)b.setAttribute("aria-pressed",pressed);
  }
  const message=item?(used?"Repeat · ":"Next · ")+item[1]:last;
  const how=item?item[2]:"Tap a type, then a lane. Hold the button or key to repeat.";
  if(readout.textContent!==message)readout.textContent=message;
  if(tip.textContent!==how)tip.textContent=how;
 }
 function clearSpecial(message=""){
  armed=source=null;used=false;last=message;showSmart();
 }
 function arm(kind,id){
  if(locked()||legacy||tool!=="smart")return;
  if(armed===kind){clearSpecial();return}
  armed=kind;source=id;used=false;last="";showSmart();
 }
 function finishSpecial(id,cancel=false){
  if(id!==source)return;
  source=null;
  if(cancel||used)clearSpecial(cancel?"":last);
 }
 function takeKind(){
  if(tool!=="smart"||!armed)return tool;
  const kind=armed;
  if(source===null)clearSpecial();
  else{used=true;showSmart()}
  return kind;
 }
 function reportSpecial(kind,l){
  last=specials.find(([k])=>k===kind)[1]+" · "+keyLabels[l];
  showSmart();
 }
 for(const [i,[kind,label,helpText]] of specials.entries()){
  // Keep the other two defaults stable when a player binds a shortcut to a lane.
  const letter=("QWE"[i]+"ZXCVB").split("").find(c=>laneFor("Key"+c)<0&&!shortcuts.has("Key"+c));
  shortcuts.set("Key"+letter,kind);
  const b=button(specialButtons,label,e=>{if(!e.detail&&!e.pointerType)arm(kind,null)});
  b.dataset.special=kind;b.title=helpText;
  b.setAttribute("aria-keyshortcuts",letter);
  const cap=document.createElement("kbd");cap.textContent=letter;cap.setAttribute("aria-hidden","true");b.append(cap);
  wirePointer(b,id=>arm(kind,id));
 }
 const choose=k=>{
  if(pending.size||slide||legacy&&k!=="tap")return;
  if(tool!==k)recent=null;
  tool=k;clearSpecial();
  hint.hidden=k==="smart";hint.textContent=k==="smart"?"":hints[typeNames.indexOf(k)]+"  ·  Keys 1–7 switch tools.";
  [...buttons.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(k===b.dataset.mode)));
 };
 typeNames.forEach(k=>button(buttons,k[0].toUpperCase()+k.slice(1),()=>choose(k)));
 const assist=document.createElement("div");
 assist.className="nl-assist";
 assist.innerHTML=`
 <div class="nl-summary"><strong>Chart assist</strong><span></span></div>
 <canvas height="160" aria-label="Song timeline. Click to seek."></canvas>
 <div class="nl-controls"><button type="button" data-fix title="Repair timing conflicts across the whole chart">Auto-fix</button><button type="button" data-auto>Auto arrange</button><button type="button" data-undo>Undo</button><button type="button" data-redo>Redo</button>
 <select aria-label="Practice playback speed"><option value="1">1×</option><option value=".85">0.85×</option><option value=".75">0.75×</option><option value=".5">0.5×</option></select></div>
 <details><summary>Customize arrangement</summary>
 <div class="nl-line"><label>Pattern<select data-style><option value="mix">Mixed</option><option value="hold">Holds</option><option value="slide">Slides</option><option value="release">Releases</option><option value="hidden">Hidden</option><option value="mine">Mines</option><option value="speed">Speed change</option><option value="lanes">Fit active lanes</option></select></label>
 <label>Frequency<select data-freq><option value="3">Light</option><option value="1.5" selected>Balanced</option><option value=".65">Frequent</option></select></label></div>
 <div class="nl-line"><label>From (s)<input type="number" min="0" step="any" placeholder="Start"></label><label>To (s)<input type="number" min="0" step="any" placeholder="End"></label>
 <button type="button" data-all>Whole track</button></div>
 <label class="nl-opt"><input type="checkbox"> Thin conflicting taps in this section</label>
 <p>Uses your tap timings. Existing special notes stay in place. Thinning can remove taps to fit two fingers. Review the draft before saving.</p>
 </details><p role="status" aria-live="polite"></p>`;
 tools.prepend(assist);
 const guide=document.createElement("dialog");
 guide.id="nl-guide";
 guide.setAttribute("aria-labelledby","nl-guide-title");
 guide.innerHTML=`
 <header><strong id="nl-guide-title">Level editor guide</strong><button type="button" aria-label="Close guide" autofocus>×</button></header>
 <article>
 <h3>Make your first level</h3>
 <p>For taps only, choose <b>Legacy editor</b>. Every press makes one tap, even when you hold a key. Choose <b>Modern editor</b> to return to all tools.</p>
 <ol>
 <li>Choose an MP3 or WAV you can share, 8–240 seconds long. Name the level and choose 1–4 keys.</li>
 <li>Press <b>Play &amp; record</b>. Tap for a beat. In the modern editor, hold for a long note, or switch to the next key just before lifting the first to make a slide.</li>
 <li>In <b>Smart</b>, tap a type above the pads or press its shortcut, then play a lane. Hold the button or shortcut to repeat. Tap the selected type again or press <b>Esc</b> to cancel it.</li>
 <li>Pause and tap a note on the timeline. Under <b>Slide to</b>, choose the key you want to end on. The editor adds the arrows and timing for you.</li>
 <li>${x.host?"Choose the difficulty and press <b>Save &amp; publish</b>.":x.save?"Press <b>Save changes</b>. Changing notes resets the rating and starts fresh scores.":"Confirm your audio rights, press <b>Publish community song</b> and complete verification."}</li>
 </ol>
 <h3>Special notes in Smart</h3>
 <dl>
 <dt>↑ Release</dt><dd>Hold a lane for at least 0.12s, then lift on the beat. Players must time both ends.</dd>
 <dt>× Mine</dt><dd>Tap the lane players must avoid on that beat.</dd>
 <dt>? Hidden</dt><dd>Tap on the beat. The note fades before the line, so players hit it from memory.</dd>
 </dl>
 <p>The lane press sets the time. Each note keeps its type until you let go. Use the shortcuts printed on the buttons. If Q, W or E is a lane key, Smart shows a free key in its place.</p>
 <p>Want to skip editing? Record eight notes, then choose <b>Add slides</b>. Use <b>Undo</b> to go back.</p>
 <details><summary>Notes &amp; controls</summary>
 <p>Open Recording tools or press 1–7 while recording. Your assigned lane keys take priority.</p>
 <dl>
 <dt>1 · Smart</dt><dd>Release before 0.12s for a tap. Keep pressing for at least 0.12s for a hold. To slide, hold the first key for 0.12s, then switch to its neighbor. A gap up to 85 ms or overlap up to 180 ms works. Hold the second for at least 0.12s. Choose Hold mode for separate holds. Pause and choose Auto-fix to repair conflicts across the song. You can undo changes and confirm any deletions. Pause and select a note to join nearby holds or split a new slide.</dd>
 <dt>2 · Tap</dt><dd>Press once when the note meets the line. This tool always records a single tap.</dd>
 <dt>3 · Hold</dt><dd>Press at the start of the ribbon and keep holding through its end. Let go to set its length.</dd>
 <dt>4 · Slide</dt><dd>Follow the arrows. Press the adjacent key before lifting the first. Repeat for more steps, then lift the last key to finish. Leave at least 0.12s per step, including the last one.</dd>
 <dt>5 · Release ↑</dt><dd>Hold from the first arrow and lift exactly on the second. Both timings count.</dd>
 <dt>6 · Mine ×</dt><dd>Tap to place a mine. Players must keep that lane clear as it crosses the line.</dd>
 <dt>7 · Hidden ?</dt><dd>Record a tap that fades before the line. Players hit it from memory on the beat.</dd>
 </dl></details>
 <details><summary>Timeline &amp; lane changes</summary>
 <p>Tap the timeline to seek. Pause and choose <b>+ Note here</b> to place the selected type. Adjust time, lane, length and slide checkpoints in the list below.</p>
 <p><b>+ Speed</b> changes how fast notes travel from that point, between 0.75× and 2.5×. The audio stays in sync. The playback menu next to Redo slows the recording session only.</p>
 <p><b>+ Active lanes</b> enables the first chosen number of lanes. For example, 2 keeps lanes 1 and 2 playable. Add another marker to restore all lanes.</p>
 <p>Pause to edit marker times and values. Space changes of the same type at least 0.5s apart.</p>
 </details>
 <details><summary>Auto arrange &amp; fixing conflicts</summary>
 <p>Start with taps. Open <b>Customize arrangement</b> to pick a pattern, frequency and time range. Leave both times blank for the whole song.</p>
 <p>Press <b>Auto arrange</b> and review the draft. Use <b>Undo</b> to try another pattern. Existing special notes stay in place.</p>
 <p>Advanced charts allow two fingers at once. A slide transfer uses both. Keep mines away from holds and finish notes before disabling their lanes. If a section is crowded, move notes or opt into <b>Thin conflicting taps</b> to remove some taps.</p>
 </details>
 </article>`;
 const toolbar=document.createElement("div");
 toolbar.className="nl-editor-switch";
 const help=button(toolbar,"Tutorial",()=>{});
 help.setAttribute("aria-haspopup","dialog");
 const toggle=button(toolbar,"Legacy editor",switchEditor);
 const modeNote=document.createElement("p");
 toolbar.append(modeNote,guide);
 (x.toolbar||x.audio.parentElement).prepend(toolbar);
 let legacy=x.modeRef?.current||false,previousTool="smart";
 function showMode(){
  toggle.textContent=legacy?"Modern editor":"Legacy editor";
  modeNote.hidden=!legacy;
  const mixed=events.length||getNotes().some(n=>n.kind&&n.kind!=="tap");
  modeNote.textContent=legacy?"Legacy editor · Every press records one tap."+(mixed?" Existing special notes and events are kept. Switch back to edit them.":""):"";
  for(const part of [assist,advanced,hint,notice])part.hidden=legacy||part===hint&&tool==="smart"||part===notice&&!notice.textContent;
  manual.querySelector("summary").textContent=legacy?"Recorded taps":"Edit exact times and keys";
  if(legacy)manual.open=true;
 }
 function switchEditor(){
  if(locked())return;
  if(!x.audio.paused)x.audio.pause();
  reset();feedback("");selected=null;index=0;
  if(!legacy)previousTool=tool;
  legacy=!legacy;
  if(x.modeRef)x.modeRef.current=legacy;
  choose(legacy?"tap":previousTool);
  x.audio.playbackRate=legacy?1:Number(rate.value);
  manual.open=legacy;
  render();
 }

 help.onclick=()=>{if(!x.audio.paused)x.audio.pause();guide.showModal();guide.querySelector("article").scrollTop=0};
 guide.querySelector("button").onclick=()=>guide.close();
 guide.onclick=e=>{if(e.target===guide)guide.close()};

 const find=s=>assist.querySelector(s),bar=find("canvas"),summary=find("span"),result=find('[role="status"]'),fix=find("[data-fix]"),auto=find("[data-auto]"),back=find("[data-undo]"),forward=find("[data-redo]"),rate=find("select");
 const [from,to]=assist.querySelectorAll("input[type=number]");
 const history=[],future=[];
 const length=()=>Number.isFinite(x.audio.duration)&&x.audio.duration>0?Math.min(240,x.audio.duration):x.chartDuration||Math.min(240,Math.max(1,...getNotes().map(n=>(n.end??n.t)+.6)));
 const snapshotDraft=()=>({notes:structuredClone(getNotes()),events:structuredClone(events)});
 function remember(){
  feedback("");history.push(snapshotDraft());if(history.length>16)history.shift();future.length=0;
  result.textContent="";
 }
 function restoreDraft(src,dst){
  if(!src.length||locked()||!x.audio.paused)return;
  feedback("");dst.push(snapshotDraft());
  const state=src.pop();getNotes().splice(0,getNotes().length,...state.notes);events=state.events;
  result.textContent=src===history?"Undone.":"Redone.";refreshList();
 }
 back.onclick=()=>restoreDraft(history,future);
 forward.onclick=()=>restoreDraft(future,history);
 const setRange=()=>{from.value=to.value="";paint()};
 find("[data-all]").onclick=setRange;
 rate.onchange=()=>{x.audio.playbackRate=Number(rate.value);rate.blur()};
 from.oninput=to.oninput=()=>paint();
 const clearHistory=()=>{clearSpecial();feedback("");history.length=future.length=0;result.textContent="";setRange()};
 function paint(){
  if(legacy)return;
  const width=Math.max(480,Math.round(bar.clientWidth*2));
  if(bar.width!==width)bar.width=width;
  const c=bar.getContext("2d"),len=length(),X=t=>t/len*width;
  const rows=count(),h=160/rows;
  c.fillStyle="#f5f3fb";c.fillRect(0,0,width,160);
  c.fillStyle="#dcd6ea";for(let i=1;i<rows;i++)c.fillRect(0,i*h,width,2);
  if(from.value||to.value){c.fillStyle="#7b55e424";c.fillRect(X(+from.value),0,X(to.value?+to.value:len)-X(+from.value),160)}
  for(const n of getNotes()){
   if(n.end){
    c.strokeStyle="#6841ba";c.lineWidth=7;c.beginPath();c.moveTo(X(n.t),(n.l+.5)*h);
    for(const p of n.path||[])c.lineTo(X(p.t),(p.l+.5)*h);
    c.lineTo(X(n.end),((n.path?.at(-1)?.l??n.l)+.5)*h);c.stroke();
   }
   c.fillStyle=n.kind?"#2d1e58":"#6841ba";c.fillRect(X(n.t),(n.l+.5)*h-10,n.kind?8:4,20);
  }
  c.fillStyle="#b34672";for(const e of events)c.fillRect(X(e.t),0,3,16);
  if(selected&&x.audio.paused){c.strokeStyle="#ab247a";c.lineWidth=3;c.strokeRect(X(selected.t)-8,(selected.l+.5)*h-15,20,30)}
  c.fillStyle="#241947";c.fillRect(X(x.audio.currentTime),0,3,160);
  summary.textContent=x.audio.currentTime.toFixed(1)+"s · "+getNotes().length+" notes";
 }
 // Default to recording the rhythm. Detailed controls stay available on demand.
 const advanced=document.createElement("details"),manual=document.createElement("details");
 advanced.innerHTML="<summary>Recording tools, speed &amp; active lanes</summary>";
 manual.innerHTML="<summary>Edit exact times and keys</summary>";
 advanced.append(buttons,actions,timeline);
 tools.append(hint,advanced);
 manual.className="nl-manual";x.list.before(manual);manual.append(x.list);
 const notice=document.createElement("p");
 notice.setAttribute("role","status");notice.hidden=true;tools.append(notice);
 function feedback(message){notice.textContent=message;notice.hidden=!message}
 function slideFeedback(n){
  const path=[n,...n.path].map(p=>keyLabels[p.l]).join(" → ");
  feedback("Slide recorded · "+path);
  // Keep the pads still while playing. Show the full path and split action on pause.
  if(tool==="smart"&&!x.audio.paused){notice.hidden=true;last="Slide · "+path;showSmart()}
 }
 const intro=document.createElement("p");
 intro.className="nl-intro";bar.before(intro);
 const quick=document.createElement("section");quick.className="nl-quick";bar.after(quick);
 const slides=button(auto.parentNode,"Add slides",()=>{
  if(count()<2){result.textContent="Slides need at least two keys. Choose a level with two or more keys.";return}
  const pattern=find("[data-style]"),prev=pattern.value;pattern.value="slide";
  try{auto.click()}finally{pattern.value=prev}
 });
 auto.after(slides);
 const mini=document.createElement("div");mini.className="nl-history";
 auto.parentNode.after(mini);mini.append(back,forward,rate);
 let selected=null;
 function selectNote(n){
  feedback("");selected=n;result.textContent="";
  if(n&&x.audio.readyState)x.audio.currentTime=n.t;
  render();if(!n)return;
  quick.scrollIntoView({block:"nearest"});
  const card=x.list.querySelectorAll(".nl-entry")[getNotes().slice().sort((a,b)=>a.t-b.t||a.l-b.l).indexOf(n)%30];
  if(card)x.list.scrollTop=card.offsetTop-card.parentNode.offsetTop;
 }
 function convert(n,k,target){
  if(locked()||!x.audio.paused||!getNotes().includes(n))return;
  const ns=pack(),item=ns.find(p=>p.t===Math.round(n.t*1e6)/1e6&&p.l===n.l);
  if(!item)return;
  delete item.kind;delete item.path;delete item.end;
  if(k!=="tap")item.kind=k;
  const timed=["slide","hold","release"].includes(k);
  const choices=timed?[.4,.3,.5,.25,.6,.75,.7,.28,.35,.45,.55,.65,.8,.18,.15,.12]:[0];
  let reason="";
  for(const [step,span] of choices.flatMap(step=>k==="slide"&&Math.abs(target-n.l)>1?[.28,.5,.38,.65,.18,.12].map(span=>[step,span]):[[step,.28]])){
   if(k==="slide"){
    const dir=Math.sign(target-n.l),hops=Math.abs(target-n.l);
    item.path=Array.from({length:hops},(_,i)=>({l:n.l+(i+1)*dir,t:item.t+step+i*span}));
    item.end=item.t+step+(hops-1)*span+Math.min(.25,step);
   }else if(timed)item.end=item.t+step;
   try{chartRules(ns,count(),length(),true)}
   catch(e){reason=e.message;continue}
   remember();delete n.kind;delete n.path;delete n.end;
   if(item.kind)n.kind=item.kind;
   if(item.end!=null)n.end=item.end;
   if(item.path)n.path=item.path;
   refreshList();return;
  }
  result.textContent=reason.includes("inactive")||reason.includes("lane change")?"That key is turned off here. Try another key.":"No room here. Try a note with more space around it.";
 }
 function joinControl(parent,first,second){
  button(parent,"Join as slide · "+keyLabels[lastPoint(first).l]+" → "+keyLabels[second.l],()=>{
   if(locked()||!x.audio.paused)return;
   const combined=link(first,second,true);
   if(combined){selected=combined;refreshList();slideFeedback(combined)}
  });
 }
 function quickEditor(playing){
  quick.replaceChildren();
  if(!getNotes().includes(selected))selected=null;
  const n=selected;
  const ready=getNotes().length>=8&&!playing;
  slides.hidden=auto.hidden=!ready;
  find("details").hidden=!ready;
  intro.textContent=playing?(tool==="smart"&&count()>1?"For a slide, hold "+keyLabels[0]+", press "+keyLabels[1]+", then quickly lift "+keyLabels[0]+". Hold each for at least 0.12s.":"Tap to the beat. Pause to edit."):!getNotes().length?"Press Play & record. Tap for a beat or hold for a long note. Add releases, mines and hidden notes above the pads.":ready?"Tap a note to change it or let Add slides pick the notes for you.":"Tap a note to change it. Record eight notes to unlock Auto arrange.";
  if(ready&&count()<2)intro.textContent="Tap a note to change it, or use Auto arrange to add variety.";
  slides.hidden=!ready||count()<2;
  quick.hidden=playing||!n;
  if(!quick.hidden&&count()>1)intro.textContent="Pick the key to slide to. The arrows and timing are automatic.";
  if(quick.hidden)return;
  const order=getNotes().slice().sort((a,b)=>a.t-b.t||a.l-b.l),i=order.indexOf(n);
  index=Math.floor(i/30);
  const nav=line(quick);
  button(nav,"‹",()=>selectNote(order[i-1])).disabled=i===0;
  const label=document.createElement("b");
  const path=[n,...(n.path||[])].map(p=>keyLabels[p.l]).join(" → ");
  label.textContent=n.t.toFixed(2)+"s · "+path+" · "+(n.kind||"tap");nav.append(label);
  button(nav,"›",()=>selectNote(order[i+1])).disabled=i===order.length-1;
  nav.firstChild.setAttribute("aria-label","Previous note");nav.lastChild.setAttribute("aria-label","Next note");
  if(count()>1){
   const targets=line(quick);
   targets.append("Slide to");
   for(let l=0;l<count();l++)if(l!==n.l){
    const b=button(targets,keyLabels[l],()=>convert(n,"slide",l));
    b.setAttribute("aria-label","Slide to "+keyLabels[l]);b.setAttribute("aria-pressed",String(n.path?.at(-1)?.l===l));
   }
  }
  const pair=canLink(n,order[i+1],true)?[n,order[i+1]]:canLink(order[i-1],n,true)?[order[i-1],n]:null;
  if(pair)joinControl(line(quick),...pair);
  if(originals.has(n))offerSplit(n,line(quick));
  const kinds=line(quick);kinds.classList.add("nl-kinds");
  for(const k of ["tap","hold","release","mine","hidden"]){
   const b=button(kinds,k[0].toUpperCase()+k.slice(1),()=>convert(n,k));
   b.setAttribute("aria-pressed",String((n.kind||"tap")===k));
  }
  const row=line(quick);
  button(row,"Remove",()=>{selected=null;remove(getNotes(),n)});
  button(row,"Done",()=>selectNote(null));
 }
 bar.onclick=e=>{
  if(locked())return;
  const time=length()*e.offsetX/bar.clientWidth,lane=Math.min(count()-1,Math.floor(count()*e.offsetY/bar.clientHeight));
  let best=null,distance=Infinity;
  if(x.audio.paused)for(const n of getNotes()){
   const dx=Math.abs(n.t-time)*bar.clientWidth/length();
   const score=dx+Math.abs(n.l-lane)*13;
   if(score<distance&&dx<24){best=n;distance=score}
  }
  selectNote(best);
  if(!best&&x.audio.readyState)x.audio.currentTime=time;
 };
 fix.onclick=()=>{
  if(locked()||!x.audio.paused)return;
  try{
   const {notes,removed,changed}=repairDraft(pack(),count(),length());
   if(!removed.length&&!changed){result.textContent="No input conflicts found.";return}
   const summary=changed+" adjusted · "+removed.length+" removed";
   const left=notes.filter(n=>n.kind!=="mine").length;
   const more=left<8?" Add "+(8-left)+" more playable notes before publishing.":"";
   if(removed.length&&!confirm("Auto-fix will adjust "+changed+" and delete "+removed.length+" conflicting note(s).\n"+removed.slice(0,6).map(n=>(n.kind||"tap")+" · "+keyLabels[n.l]+" at "+n.t.toFixed(3)+"s").join("\n")+(removed.length>6?"\n…":"")+"\nApply changes?"+more)){
    result.textContent="Cancelled. No notes changed.";return;
   }
   remember();selected=null;recent=null;
   getNotes().splice(0,getNotes().length,...notes);
   refreshList();feedback("");
   result.textContent="Auto-fix · "+summary+". Undo to restore."+more;
   if(x.status&&/Conflicting inputs|Keep to two fingers/.test(x.status.textContent))x.status.textContent=result.textContent;
  }catch(e){result.textContent="No changes. "+e.message}
 };
 auto.onclick=()=>{
  if(locked()||!x.audio.paused)return;
  const start=Number(from.value),end=to.value?Number(to.value):length();
  try{
   if(!(start>=0&&end>start&&end<=length()+.001))throw Error("Select a section inside the song.");
   const draft=arrangeDraft(getNotes(),events,count(),length(),start,end,find("[data-style]").value,Number(find("[data-freq]").value),Number(x.speed?.value)||1,find("input[type=checkbox]").checked);
   remember();events=structuredClone(draft.notes[0].events||[]);
   getNotes().splice(0,getNotes().length,...draft.notes);
   result.textContent="Draft · "+draft.summary+". Undo to try a different pattern.";
   index=Math.floor(getNotes().filter(n=>n.t<start).length/30);refreshList();
  }catch(e){result.textContent=e.message}
 };
 rate.value=String(x.audio.playbackRate);
 const smart=button(buttons,"Smart",()=>choose("smart"));
 buttons.prepend(smart);
 for(const [i,b] of [...buttons.children].entries())b.dataset.mode=["smart",...typeNames][i];
 choose(legacy?"tap":"smart");

 const at=()=>Math.round(x.audio.currentTime*1e6)/1e6;
 const editType=(n,k)=>{
  if(k==="slide"&&count()<2){hint.textContent="Select at least two keys for a slide.";return false}
  delete n.path;delete n.end;delete n.kind;
  if(k!=="tap")n.kind=k;
  if(["hold","slide","release"].includes(k))n.end=n.t+1;
  if(k==="slide")n.path=[{t:n.t+.5,l:n.l===0?1:n.l-1}];
  return true;
 };
 const active=()=>!locked()&&!document.hidden&&!x.audio.paused&&!x.audio.ended;
 let recorded=false;const append=n=>{
  if(getNotes().length>=3000){clearSpecial("3,000 note limit");return false}
  if(x.audio.paused)remember();else if(!recorded){remember();recorded=true}
  getNotes().push(n);refreshList();return true;
 };
 // Only link consecutive gestures in the same Smart recording pass.
 let sequence=0;
 const orderOf=new WeakMap(),ambiguous=new WeakSet(),originals=new WeakMap();
 const lastPoint=n=>n.path?.at(-1)||n;
 function canLink(a,b,manual=false){
  if(!a||!b||!["slide","hold"].includes(a.kind)||b.kind!=="hold"||(a.path?.length||0)>=32)return false;
  const p=lastPoint(a),gap=b.t-a.end;
  return Math.abs(p.l-b.l)===1&&a.end-p.t>=.12-1e-8&&b.t-p.t>=.12-1e-8&&b.end-b.t>=.12-1e-8&&
   gap>=-.18000001&&gap<=(manual?.20:.085)+1e-8;
 }
 function link(a,b,manual=false){
  const ns=getNotes();
  if(!canLink(a,b,manual)||!ns.includes(a)||!ns.includes(b))return null;
  const combined={t:a.t,l:a.l,kind:"slide",path:[...(a.path||[]),{t:b.t,l:b.l}],end:b.end};
  // Check the affected interval so unrelated unfinished edits don't block repairs.
  const local=ns.filter(p=>p!==a&&p!==b&&(p.end??p.t)>=a.t-.4&&p.t<=b.end+.4).map(({events,...p})=>p);
  try{chartRules([{...combined,events},...local],count(),length(),true)}
  catch(e){if(manual)result.textContent=e.message;return null}
  if(manual)remember();
  originals.set(combined,[a,b]);
  ns.splice(ns.indexOf(b),1);ns[ns.indexOf(a)]=combined;
  return combined;
 }
 function split(n){
  if(locked()||!x.audio.paused||!getNotes().includes(n))return;
  const pair=originals.get(n);if(!pair)return;
  remember();getNotes().splice(getNotes().indexOf(n),1,...pair);
  recent=null;selected=pair[0];refreshList();feedback("Restored the original notes.");
 }
 function offerSplit(n,parent){
  if(!originals.has(n))return;
  button(parent,"Split slide",()=>split(n));
 }
 // One input owns a lane until it lifts. Aliases and other fingers cannot cut it short.
 const owners=new Map();
 function claim(l,id){
  owners.set(l,id);
  x.pads.children[l]?.setAttribute("data-down","true");
 }
 function releaseInput(id,cancel=false){
  finishSpecial(id,cancel);
  for(const [l,owner] of owners){
   if(owner!==id)continue;
   owners.delete(l);
   x.pads.children[l]?.setAttribute("data-down","false");
   lift(l,cancel);
   return;
  }
 }
 function press(l,id){
  if(!active()||l<0||l>=count()||owners.has(l))return;
  const t=at();
  feedback("");
  if(tool==="slide"&&slide){
   const prev=slide.path.at(-1)||slide;
   if(Math.abs(prev.l-l)!==1||t-prev.t<.11999999){hint.textContent="Use the next lane, at least 0.12s later.";return}
   claim(l,id);slide.path.push({t,l});hint.textContent="Slide · "+slide.path.length+" transfers";return;
  }
  if(getNotes().length>=3000){clearSpecial("3,000 note limit");return}
  if(pending.has(l)||getNotes().some(n=>n.l===l&&Math.abs(n.t-t)<.035))return;
  if(tool==="slide"&&count()<2){hint.textContent="Select at least two keys.";return}
  claim(l,id);
  sequence++;
  const kind=takeKind(),n={t,l};
  if(kind!=="smart")recent=null;
  else if(last){last="";readout.textContent=""}
  if(kind==="slide")slide={t,l,kind,path:[]};
  else if(kind==="hold"||kind==="release"||kind==="smart"){
   n.kind=kind;orderOf.set(n,sequence);
   if(tool==="smart"&&kind==="release"){last="Lift "+keyLabels[l]+" on the beat";showSmart()}
   if(pending.size>=2){for(const p of pending.values())ambiguous.add(p);ambiguous.add(n)}
   pending.set(l,n);
  }
  else{
   if(kind!=="tap")n.kind=kind;
   if(append(n)&&tool==="smart")reportSpecial(kind,l);
  }
 }
 function lift(l,cancel=false){
  const n=slide&&(slide.path.at(-1)||slide).l===l?slide:pending.get(l);
  if(!n)return;
  if(n===slide)slide=null;else pending.delete(l);
  n.end=at();
  if(n.kind==="smart"){
   if(cancel||!active()){recent=null;return}
   const id=orderOf.get(n);
   if(n.end-n.t<.12-1e-8){
    recent=null;delete n.end;delete n.kind;
    if(append(n)){last="Tap · "+keyLabels[l];showSmart()}
    return;
   }
   n.kind="hold";
   const previous=recent;
   recent=null;
   const ns=getNotes();
   if(ns.length>=3000){clearSpecial("3,000 note limit");return}
   if(!recorded){remember();recorded=true}
   ns.push(n);
   const clean=!ambiguous.has(n)&&sequence<=id+1;
   const joined=clean&&previous?.id===id-1?link(previous.note,n):null;
   if(clean)recent={id,note:joined||n};
   refreshList();
   if(joined)slideFeedback(joined);
   else{last="Hold · "+keyLabels[l];showSmart()}
   return;
  }
  if(cancel||!active()||n.end-(n.path?.at(-1)||n).t<.11999999||n.path&&!n.path.length){
   if(tool==="smart"){last=cancel?"Cancelled":"Hold for at least 0.12s";showSmart()}
   else hint.textContent="Incomplete note discarded. Hold each step at least 0.12s.";
   return;
  }
  if(tool==="smart"){if(append(n))reportSpecial(n.kind,l);return}
  append(n);choose(tool);if(n.path)slideFeedback(n);
 }
 function reset(){
  clearSpecial();recent=null;recorded=false;
  for(const l of owners.keys())x.pads.children[l]?.setAttribute("data-down","false");
  owners.clear();
  if(pending.size||slide){
   feedback("Release the final key before pausing to finish recording.");
   hint.textContent="Unfinished notes discarded.";
  }
  pending.clear();slide=null;
 }
 const key=e=>{
  if(guide.open||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||e.target.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.code==="Escape"&&armed&&!locked()){e.preventDefault();clearSpecial();return}
  if(!active())return;
  const l=laneFor(e.code);
  // Even a binding outside this chart's lane count is reserved for the player.
  const action=l<0&&tool==="smart"&&shortcuts.get(e.code);
  const modeKey=l<0&&!legacy&&/^Digit[1-7]$/.test(e.code);
  if(!action&&!modeKey&&(l<0||l>=count()))return;
  e.preventDefault(); // A repeated Space or arrow must not scroll or toggle playback.
  if(e.repeat)return;
  if(!smartBar.hasAttribute("data-keyboard"))smartBar.setAttribute("data-keyboard","");
  if(action)arm(action,e.code);
  else if(modeKey)choose(buttons.children[Number(e.code.slice(-1))-1].dataset.mode);
  else press(l,e.code);
 };
 const up=e=>releaseInput(e.code);
 function endPointer(e){releaseInput(e.pointerId,e.type!=="pointerup")}
 function wirePointer(b,start){
  b.onpointerdown=e=>{
   if(e.button!==0||locked())return;
   e.preventDefault();
   try{b.setPointerCapture(e.pointerId)}catch{}
   start(e.pointerId);
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=endPointer;
  b.oncontextmenu=e=>e.preventDefault();
 }
 const visibility=()=>{if(document.hidden)reset()};
 let focusFrame=0;
 function revealPads(){
  if(focusFrame)cancelAnimationFrame(focusFrame);
  focusFrame=requestAnimationFrame(()=>{
   focusFrame=0;
   if(!active()||!x.pads.isConnected)return;
   x.pads.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
   if(!smartBar.hidden)smartBar.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
  });
 }
 // Window listeners also cover pointers released outside a pad if capture failed.
 const listeners=[
  [window,"keydown",key],[window,"keyup",up],[window,"blur",reset],
  [window,"pointerup",endPointer],[window,"pointercancel",endPointer],
  [document,"visibilitychange",visibility],[x.audio,"play",revealPads],
  [x.audio,"pause",reset],[x.audio,"seeking",reset],[x.audio,"ended",reset],
  [x.audio,"timeupdate",paint],[x.audio,"loadedmetadata",paint]
 ];
 for(const [target,name,fn] of listeners)target.addEventListener(name,fn);
 function pads(){
  // Refreshing another lane must not detach a pad holding pointer capture.
  if(x.pads.childElementCount===count())return;
  x.pads.classList.add("nl-pads");
  x.pads.style.gridTemplateColumns="repeat("+count()+",minmax(0,1fr))";
  x.pads.replaceChildren();
  for(let i=0;i<count();i++){
   const b=button(x.pads,keyLabels[i],()=>{});
   if(keyLabels[i].length>2)b.setAttribute("data-long","");
   b.setAttribute("data-down","false");
   wirePointer(b,id=>press(i,id));
  }
 }
 actions.children[0].onclick=()=>{
  if(locked()||!x.audio.paused)return;
  const kind=takeKind(),n={t:at(),l:0};if(!editType(n,kind==="smart"?"tap":kind))return;
  const order=getNotes().filter(a=>a.t<n.t||a.t===n.t&&a.l===0).length,page=Math.floor(order/30);
  manual.open=true;append(n);index=page;refreshList();x.list.querySelectorAll(".nl-entry")[order%30]?.scrollIntoView({block:"nearest"});
 };
 ["speed","lanes"].forEach((type,i)=>actions.children[i+1].onclick=()=>{
  if(locked()||events.length>=128)return;
  const t=at(),label=type==="lanes"?"Lane count":"Speed";
  remember();events.push({type,t,value:type==="lanes"?count():1});
  if(tool==="smart"){last=label+" marker · "+t.toFixed(2)+"s";showSmart()}
  else hint.textContent=label+" marker added at "+t+"s. Pause to edit.";
  refreshList();
 });
 function line(parent){const row=document.createElement("section");row.className="nl-line";parent.append(row);return row}
 function field(parent,title,value,change,options){
  const label=document.createElement("label"),el=document.createElement(options?"select":"input");
  label.textContent=title;
  if(options)options.forEach(([v,name])=>el.add(new Option(name,String(v))));
  else{el.type="number";el.step="any";el.min="0"}
  el.value=options?String(value):String(Math.round(value*1e6)/1e6);
  el.onchange=()=>{if(el.value!==""){remember();change(options?el.value:Number(el.value))}refreshList()};
  label.append(el);parent.append(label);
 }
 const laneOpts=()=>Array.from({length:count()},(_,i)=>[i,keyLabels[i]]);
 const remove=(arr,item)=>{remember();arr.splice(arr.indexOf(item),1);refreshList()};
 // Save every input immediately. Coalesce visual work during fast chords.
 let viewTool=null,paintFrame=0;
 function queuePaint(){
  if(!paintFrame&&!legacy)paintFrame=requestAnimationFrame(()=>{paintFrame=0;paint()});
 }
 function render(){
  const playing=!x.audio.paused;
  if(playing&&viewTool===tool){queuePaint();return}
  viewTool=playing?tool:null;
  if(paintFrame){cancelAnimationFrame(paintFrame);paintFrame=0}
  const scroll=x.list.scrollTop;
  showMode();
  if(!legacy)quickEditor(playing);
  auto.disabled=playing||locked();fix.disabled=auto.disabled||!getNotes().length;back.disabled=auto.disabled||!history.length;forward.disabled=auto.disabled||!future.length;if(!legacy)paint();
  actions.children[0].disabled=playing||locked();
  const latest=getNotes().findLast(n=>originals.has(n));
  const oldSplit=tools.querySelector("[data-recent-split]");if(oldSplit)oldSplit.remove();
  if(!playing&&latest&&notice.textContent.startsWith("Slide recorded")){
   const action=button(notice,"Split slide",()=>split(latest));action.dataset.recentSplit="";action.style.marginLeft="8px";
  }
  if(playing){
   if(tool==="smart"&&notice.textContent.startsWith("Slide recorded"))notice.hidden=true;
   x.list.replaceChildren();timeline.replaceChildren();return;
  }
  timeline.replaceChildren();x.list.replaceChildren();
  if(!legacy)for(const e of events.slice().sort((a,b)=>a.t-b.t)){
   const row=line(timeline);
   field(row,"Time (s)",e.t,v=>e.t=v);
   field(row,e.type==="speed"?"Speed ×":"Active lanes",e.value,v=>e.value=Number(v),e.type==="lanes"?laneOpts().map(([i])=>[i+1,i+1]):null);
   button(row,"Remove",()=>remove(events,e));
  }
  const ordered=getNotes().filter(n=>!legacy||!n.kind||n.kind==="tap").sort((a,b)=>a.t-b.t||a.l-b.l),pages=Math.ceil(ordered.length/30);
  index=Math.max(0,Math.min(index,pages-1));
  if(pages>1){
   const bar=line(x.list);
   button(bar,"Previous",()=>{index--;refreshList();x.list.scrollTop=0}).disabled=index===0;
   bar.append(" "+(index+1)+" / "+pages+" ");
   button(bar,"Next",()=>{index++;refreshList();x.list.scrollTop=0}).disabled=index===pages-1;
  }
  for(const n of ordered.slice(index*30,index*30+30)){
   const card=document.createElement("section");card.className="nl-entry";x.list.append(card);
   const row=line(card);
   if(!legacy)field(row,"Type",n.kind||"tap",k=>editType(n,k),typeNames.map(k=>[k,k]));
   field(row,"Time (s)",n.t,v=>{const diff=v-n.t;n.t=v;if(n.end!=null)n.end+=diff;n.path?.forEach(p=>p.t+=diff)});
   field(row,"Lane",n.l,v=>n.l=Number(v),laneOpts());
   if(n.end!=null)field(row,"Length (s)",n.end-n.t,v=>n.end=n.t+v);
   button(row,"Seek",()=>{if(x.audio.readyState)x.audio.currentTime=Math.max(0,n.t-.7)});
   button(row,"Remove",()=>remove(getNotes(),n));
   const following=ordered[ordered.indexOf(n)+1];
   if(canLink(n,following,true))joinControl(row,n,following);
   offerSplit(n,row);
   if(n.path){
    n.path.forEach((p,i)=>{
     const sub=line(card);
     field(sub,"Step "+(i+1)+" at (s)",p.t,v=>p.t=v);
     field(sub,"Target",p.l,v=>p.l=Number(v),laneOpts());
     button(sub,"− Step",()=>remove(n.path,p));
    });
    button(card,"+ Checkpoint",()=>{remember();const p=n.path.at(-1)||n;n.path.push({t:p.t+.3,l:p.l===0?1:p.l-1});n.end=Math.max(n.end,p.t+.6);refreshList()});
   }
  }
  x.list.scrollTop=scroll;
 }
 function pack(){
  const ns=structuredClone(getNotes()).sort((a,b)=>a.t-b.t||a.l-b.l);
  for(const n of ns){delete n.events;n.t=Math.round(n.t*1e6)/1e6}
  if(ns.length&&events.length)ns[0].events=structuredClone(events);
  return ns;
 }
 function warning(duration){
  try{const ns=chartRules(pack(),count(),duration);return noteWarning(ns)}
  catch(e){return e.message}
 }
 return {render,pads,pack,warning,setEvents,getEvents:()=>structuredClone(events),clearHistory,remember,dispose(){
  reset();toolbar.remove();
  if(paintFrame)cancelAnimationFrame(paintFrame);
  if(focusFrame)cancelAnimationFrame(focusFrame);
  for(const [target,name,fn] of listeners)target.removeEventListener(name,fn);
 }};
}

function noteWarning(notes){
 const times=[], lanes=[[],[],[],[]];
 for(const n of [...notes].sort((a,b)=>a.t-b.t)){
  const t=Math.round(n.t*1e6), lane=lanes[n.l];
  if(t-lane[lane.length-1]<35000)return "Keep notes on one lane at least 35 ms apart near "+n.t.toFixed(2)+"s.";
  if(t-lane[lane.length-18]<1000000||t-times[times.length-36]<1000000)return "Too many notes near "+n.t.toFixed(2)+"s. Limit each second to 36 notes total and 18 per lane.";
  if(t-times[times.length-120]<5000000||t-times[times.length-220]<10000000||t-lane[lane.length-70]<5000000)return "Sustained spam near "+n.t.toFixed(2)+"s. Allow up to 120 notes in 5 seconds, 70 per lane, and 220 total in 10 seconds.";
  lane.push(t);times.push(t);
 }
 return "";
}
function submissionCaptcha(container,status,action){
 let widget=null,closed=false,visible=false,api=null,mounting=null,token="",issued=0,spent=false,waiting=null,problem="",generation=0;
 const note=document.createElement("p");note.style.cssText="font-size:12px;color:#dcdcdc;margin:6px 0";note.textContent="Loading Cloudflare verification…";
 const host=document.createElement("div");container.replaceChildren(note,host);
 function finish(error,value){const w=waiting;waiting=null;if(!w)return;clearTimeout(w.timer);if(error)w.reject(Error(error));else w.resolve(value);}
 function accept(value){if(typeof value!=="string"||!value||spent)return;token=value;issued=Date.now();problem="";note.textContent="Verified — ready to submit.";if(waiting){spent=true;finish(null,token);}}
 function fail(message){token="";problem=message;note.textContent=message;finish(message);}
 async function mount(){
  if(closed)return;visible=true;if(widget!==null)return;if(mounting)return mounting;
  container.hidden=false;note.textContent="Loading Cloudflare verification…";
  mounting=(async()=>{try{api=await loadArcadeTurnstile();if(closed||!visible)return;const gen=++generation;widget=api.render(host,{...(action?{action}:{}),sitekey:window.SHATTER_CONFIG.captcha,theme:"dark",appearance:"always",execution:"render",size:"normal",retry:"never","refresh-expired":"manual",callback:v=>{if(gen===generation)accept(v);},"expired-callback":()=>{if(gen===generation)fail("Verification expired. Submit again to refresh.");},"error-callback":code=>{if(gen===generation)fail("Cloudflare verification failed ("+String(code||"unknown") +"). Submit again to retry.");return true;},"timeout-callback":()=>{if(gen===generation)fail("Verification timed out. Submit again to retry.");}});if(!token&&!problem)note.textContent="Complete the Cloudflare check below.";}catch(e){fail(e.message||"Could not display Cloudflare verification.");}finally{mounting=null;}})();
  return mounting;
 }
 function remove(){generation++;if(widget!==null&&api)try{api.remove(widget);}catch{}widget=null;token="";issued=0;spent=false;problem="";host.replaceChildren();}
 function hide(){visible=false;container.hidden=true;remove();}
 async function verify(){
  if(closed)throw Error("Form closed.");
  if(spent||problem||(issued&&Date.now()-issued>270000))remove();
  await mount();if(closed)throw Error("Form closed.");if(widget===null||problem)throw Error(problem||"Cloudflare did not load. Try again.");
  if(!token&&!spent&&typeof api.getResponse==="function")try{const response=api.getResponse(widget);if(response)accept(response);}catch{}
  if(token&&!spent){spent=true;return token;}
  if(waiting)throw Error("Verification already running.");
  status("Complete the visible Cloudflare check to continue.");
  container.scrollIntoView({block:"nearest",behavior:"auto"});
  return new Promise((resolve,reject)=>{waiting={resolve,reject,timer:setTimeout(()=>fail("Verification timed out. Submit again to retry."),60000)};});
 }
 return {mount,hide,verify,dispose(){closed=true;finish("Form closed.");remove();}};
}
function openArcadeAccount(){if(preview||loading||accountBusy||duelLive||duelMatch&&["ready","playing"].includes(duelMatch.status))return;if(editorGuard&&!editorGuard())return;if(mode==="playing")pause();if(editorCleanup){editorCleanup();editorCleanup=null;}mode="account";const root=el.editor;let dead=false,signup=false;root.innerHTML='<div class="na-kicker">9LIVES / PLAYER ACCOUNT</div><h3 data-a="title"></h3><p data-a="intro"></p><div data-a="fields"><div class="na-create-fields"><label>Public username<input data-a="username" maxlength="120" autocomplete="section-arcade username" autocapitalize="none" spellcheck="false" placeholder="e.g. vxyn" aria-describedby="na-username-hint"><small id="na-username-hint" data-a="usernameHint">3–20 letters, numbers or underscores. Do not enter your email.</small></label><label>Password<input data-a="password" type="password" autocomplete="section-arcade current-password" maxlength="120" placeholder="At least 8 characters" aria-describedby="na-password-hint"><small id="na-password-hint" data-a="passwordHint">At least 8 characters; maximum 72 bytes.</small></label></div><label><input data-a="import" type="checkbox"> Import existing progress from this device</label><div data-a="captcha" hidden></div></div><p data-a="status" role="status"></p><div class="na-create-actions"><button data-a="submit" class="na-primary" type="button"></button><button data-a="switch" type="button"></button><button data-a="back" type="button">Back to arcade</button></div>';const x={};root.querySelectorAll("[data-a]").forEach(n=>x[n.dataset.a]=n);const message=t=>{x.status.textContent=t;if(t&&!dead)x.status.scrollIntoView({block:"nearest",behavior:"auto"});};
 const verification=submissionCaptcha(x.captcha,message);
 const show=()=>{x.title.textContent=arcadeAccount?"@"+arcadeAccount.username:signup?"Create your account":"Sign in";x.intro.textContent=arcadeAccount?"Your scores, saved runs and community levels are tied to this account.":signup?"Create a username and password. No email required. Keep your password safe; there is no automatic password recovery.":"Sign in to restore your progress on any device.";x.fields.hidden=!!arcadeAccount;x.submit.textContent=arcadeAccount?"Sign out":signup?"Create account":"Sign in";x.switch.hidden=!!arcadeAccount;x.switch.textContent=signup?"Already have an account? Sign in":"Create an account";x.captcha.hidden=!signup;x.password.autocomplete=signup?"section-arcade new-password":"section-arcade current-password";x.import.checked=signup;if(signup)void verification.mount();else verification.hide();};
 editorCleanup=()=>{dead=true;verification.dispose();root.replaceChildren();};x.back.onclick=()=>{if(!accountBusy)home();};x.switch.onclick=()=>{signup=!signup;message("");show();};
 x.submit.onclick=async()=>{if(accountBusy)return;accountBusy=true;for(const b of root.querySelectorAll("button,input"))if(!x.captcha.contains(b))b.disabled=true;try{if(arcadeAccount){const ok=await flushCloud();if(!ok&&!confirm("Cloud progress could not sync. Sign out anyway?"))return;await accountApi({action:"logout",token:cloudToken});arcadeAccount=null;storeSession("");cloudDirty=cloudResumeDirty=false;saved.best={};saved.resume=null;const guest=read();saved.best=guest.best;saved.resume=guest.resume;message("Signed out.");show();refresh();return;}
 const username=x.username.value.trim().toLowerCase(),password=x.password.value;const invalid=(field,hint,reason)=>{field.setAttribute("aria-invalid","true");hint.textContent=reason;hint.style.color="#b7b7b7";message(reason);field.disabled=false;field.focus();throw Error(reason);};if(username.includes("@"))invalid(x.username,x.usernameHint,"Enter a public username, not an email address. Example: vxyn");if(!/^[a-z0-9_]{3,20}$/.test(username))invalid(x.username,x.usernameHint,"Choose a username with 3–20 letters, numbers or underscores.");if(new TextEncoder().encode(password).length<8||new TextEncoder().encode(password).length>72)invalid(x.password,x.passwordHint,"Choose a password of at least 8 characters and no more than 72 bytes.");const proof=signup?await verification.verify():"";message(signup?"Creating your account…":"Signing in…");const data=await accountApi({action:signup?"signup":"login",username,password,captcha:proof});applyAccount(data,data.token,x.import.checked);x.password.value="";if(cloudDirty)await flushCloud();home();
 }catch(e){message(e.message||"Account request failed.");}finally{accountBusy=false;if(!dead)for(const b of root.querySelectorAll("button,input"))b.disabled=false;refresh();}};
 x.username.oninput=()=>{x.username.removeAttribute("aria-invalid");x.usernameHint.style.color="";x.usernameHint.textContent="3–20 letters, numbers or underscores. Do not enter your email.";if(x.status.textContent.includes("username"))message("");};x.password.oninput=()=>{x.password.removeAttribute("aria-invalid");x.passwordHint.style.color="";x.passwordHint.textContent="At least 8 characters; maximum 72 bytes.";};x.password.onkeydown=x.username.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();x.submit.click();}};show();refresh();fitOnScreen();}
async function restoreArcadeAccount(){if(!cloudToken)return;try{const data=await accountApi({action:"session",token:cloudToken});applyAccount(data,cloudToken);}catch(e){if(e.status===401)storeSession("");el.save.textContent=e.status===401?"Session expired — sign in again":"Cloud unavailable — sign in again";}}
el.account.onclick=openArcadeAccount;
function makeChart(index){const l=levels[index],i=l.rowId,beat=60/l.bpm,notes=[],kicks=[],music=[];for(let bar=0;bar<l.bars;bar++){let phase=Math.floor(bar/4),p=patterns[i][(bar+phase)%patterns[i].length];if(i===0&&bar<4)p=[[0,0],[2,0]];if(bar%8===7&&i<4)p=p.filter((n,k)=>k<p.length-1||k===0);for(const [pos,lane] of p){let t=(bar*4+pos)*beat;if(lane===2){notes.push({t,l:0},{t,l:1});}else notes.push({t,l:lane});}for(let b=0;b<4;b++){let t=(bar*4+b)*beat;if(b===0||b===2||i>=2||bar%4===3){kicks.push(t);music.push({t,type:"kick"});}if(b%2===1)music.push({t,type:"clap"});for(let k=0;k<(i>=4?4:2);k++)music.push({t:t+k*beat/(i>=4?4:2),type:"hat",soft:k%2===1});const root=[38,41,36,43][Math.floor(bar/2)%4];if(b===0||b===2)music.push({t,type:"bass",m:root+(b===2&&bar%2?12:0),dur:beat*.8});} }
for(const n of notes)music.push({t:n.t,type:"lead",m:[62,65,67,69,72,74][(Math.floor(n.t/beat)+n.l*2+i)%6],lane:n.l});
return {notes:notes.sort((a,b)=>a.t-b.t||a.l-b.l),kicks:kicks.sort((a,b)=>a-b),music:music.sort((a,b)=>a.t-b.t),duration:l.bars*4*beat,beat,id:"original-"+i,source:"original"};}
function chart(i){return published.get(i)?.chart||makeChart(i);}
function stageTitle(i){return published.get(i)?.name||levels[i].title;}
function playCountText(l){const n=Math.max(0,Number(l.playCount)||0);return n.toLocaleString()+" "+(n===1?"play":"plays");}
function stateKey(i,c){return (levels[i]?.rowId??i)+":"+c.id;}
function rank(acc,cleared){return !cleared?"TRY":acc>=.98?"S":acc>=.93?"A":acc>=.85?"B":"C";}
let collection="official",editorCleanup=null,myLevelsOnly=false,difficultyFilter="",difficultySort="plays";
const ownsLevel=l=>!!(arcadeAccount&&l?.community&&l.playerId===arcadeAccount.id&&!l.removed);
let communityRatingOrder=difficultyNames.slice();
const ratingOrder=name=>name==="N/A"?Number.MAX_SAFE_INTEGER:communityRatingOrder.includes(name)?communityRatingOrder.indexOf(name):communityRatingOrder.length;
const compareRating=(a,b)=>ratingOrder(a)-ratingOrder(b)||a.localeCompare(b);
function existingCommunityRatings(rows){return [...new Set(rows.filter(l=>l.community&&!l.removed).map(l=>l.difficulty||"N/A"))].sort(compareRating);}
function selectCommunityIndices(rows,filter,sort,mine,owns,search){const q=search.trim().toLowerCase();const list=rows.map((l,i)=>({l,i})).filter(({l})=>l.community&&!l.removed&&(!mine||owns(l))&&(!filter||(l.difficulty||"N/A")===filter)&&(!q||(l.title+" "+l.creator+" "+(l.difficulty||"N/A")).toLowerCase().includes(q)));
 list.sort((a,b)=>{const aa=a.l.difficulty||"N/A",bb=b.l.difficulty||"N/A";if(sort==="plays"){
   const difference=(Number(b.l.playCount)||0)-(Number(a.l.playCount)||0);
   if(difference)return difference;
 }else if(sort!=="newest"){if(aa==="N/A"&&bb!=="N/A")return 1;if(bb==="N/A"&&aa!=="N/A")return -1;const diff=compareRating(aa,bb);if(diff)return sort==="hard"?-diff:diff;}return String(b.l.createdAt||"").localeCompare(String(a.l.createdAt||""))||b.i-a.i;});return list.map(({i})=>i);}
function normalizeCommunityFilter(){if(difficultyFilter&&!existingCommunityRatings(levels).includes(difficultyFilter))difficultyFilter="";}
const collectionIndices=()=>{if(collection!=="community")return levels.map((l,i)=>({l,i})).filter(({l})=>!l.removed&&!l.community).map(({i})=>i);normalizeCommunityFilter();return selectCommunityIndices(levels,difficultyFilter,difficultySort,myLevelsOnly,ownsLevel,el.communitySearch.value);};
const pickerList=el.levels.parentElement, pickerDetail=el.detail.parentElement;
const compactPicker=matchMedia("(max-width:700px),(max-height:520px) and (pointer:coarse)");
const backList=document.createElement("button");
backList.type="button";backList.className="na-back-list";backList.textContent="← Back to levels";
pickerDetail.prepend(backList);
let listOffset=0;
function showList(reset=false){
 el.picker.classList.remove("show-song");
 if(reset){listOffset=0;el.levels.scrollTop=0;}
 pickerList.scrollTop=listOffset;
}
function showSong(){
 if(!compactPicker.matches)return;
 listOffset=pickerList.scrollTop;
 el.picker.classList.add("show-song");
 pickerDetail.scrollTop=0;fitSongTitle();
 backList.focus({preventScroll:true});
}
backList.onclick=()=>{
 showList();
 el.levels.querySelector('[aria-current="true"]')?.focus({preventScroll:true});
};
compactPicker.addEventListener("change",()=>showList(true));
// The manual button and minute timer share one request. Keep the picker usable while it loads.
const refreshLevels=document.createElement("button");
refreshLevels.type="button";
refreshLevels.className="na-refresh-levels";
refreshLevels.innerHTML='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5v6h-6M4 19v-6h6M4.8 8a8 8 0 0 1 14.8 1.4L20 11M4 13l.4 1.6A8 8 0 0 0 19.2 16"/></svg><span>Refresh</span>';
const refreshLabel=refreshLevels.querySelector("span");
const refreshNotice=document.createElement("span");
refreshNotice.className="na-refresh-notice";
refreshNotice.setAttribute("role","status");
el.cleared.after(refreshLevels,refreshNotice);
let pendingLevels=null,refreshFeedbackTimer=0;
function refreshFeedback(state="idle"){
 clearTimeout(refreshFeedbackTimer);
 const busy=state==="busy",failed=state==="failed",done=state==="done";
 refreshLevels.dataset.state=state;
 refreshLevels.disabled=busy||loading;
 refreshLevels.setAttribute("aria-busy",String(busy));
 refreshLevels.title=failed?"Refresh failed. Click to retry.":"Refresh community levels and ratings";
 refreshLabel.textContent=busy?"Updating…":failed?"Retry":done?"Updated":"Refresh";
 refreshNotice.textContent=busy?"Refreshing community levels and ratings.":failed?"Could not refresh. Your list is unchanged. Try again.":done?"Community levels and ratings updated.":"";
 if(done)refreshFeedbackTimer=setTimeout(()=>refreshFeedback(),1800);
}
function syncRefreshButton(){
 const visible=collection==="community"&&mode==="menu";
 refreshLevels.hidden=!visible;
 if(!visible||loading){
  pendingLevels?.controller.abort();
  pendingLevels=null;
  refreshFeedback();
 }else refreshLevels.disabled=!!pendingLevels?.manual;
}
async function refreshCommunityLevels(manual){
 if(loading||mode!=="menu"||collection!=="community"||dialog.open)return;
 if(pendingLevels){
  if(manual&&!pendingLevels.manual){pendingLevels.manual=true;refreshFeedback("busy")}
  return;
 }
 const request={controller:new AbortController(),manual};
 pendingLevels=request;
 if(manual)refreshFeedback("busy");
 const timeout=setTimeout(()=>request.controller.abort(),15000);
 try{
  await loadCommunity(request.controller.signal);
  if(el.status.textContent===listWarning)el.status.textContent="";
  if(pendingLevels!==request)return;
  const left=el.difficultyFilters.scrollLeft,top=pickerDetail.scrollTop;
  menu();
  el.difficultyFilters.scrollLeft=left;
  pickerDetail.scrollTop=top;
  if(request.manual)refreshFeedback("done");
  else if(refreshLevels.dataset.state==="failed")refreshFeedback();
 }catch{
  if(pendingLevels===request&&request.manual)refreshFeedback("failed");
 }finally{
  clearTimeout(timeout);
  if(pendingLevels===request)pendingLevels=null;
 }
}
refreshLevels.onclick=()=>refreshCommunityLevels(true);
refreshFeedback();
function renderDifficultyFilters(){if(collection!=="community")return;normalizeCommunityFilter();const ratings=existingCommunityRatings(levels);el.difficultySort.value=difficultySort;el.difficultyFilters.replaceChildren();for(const name of ["",...ratings]){const b=document.createElement("button");b.type="button";b.textContent=name||"All";b.setAttribute("aria-pressed",String(name===difficultyFilter));b.disabled=loading;if(name&&Object.hasOwn(difficultyColors,name))b.style.setProperty("--rating-color",difficultyColors[name]);b.onclick=()=>{difficultyFilter=name;if(!name)difficultySort="plays";showList(true);menu();};el.difficultyFilters.append(b);}}function refresh(){syncRefreshButton();renderIcon();el.home.textContent=preview?"Back to editor":"Main menu";el.myDrafts.disabled=loading;const c=preview?.chart||chart(chosen),l=playLevel(),indices=collectionIndices();const cleared=indices.filter(i=>saved.best[stateKey(i,chart(i))]?.clear).length;el.cleared.textContent=cleared+" / "+indices.length;el.pickerTitle.textContent=collection==="community"?"COMMUNITY SONGS":"SELECT A STAGE";el.communityTools.hidden=collection!=="community";renderDifficultyFilters();el.difficultySort.disabled=loading;el.editor.hidden=mode!=="creator"&&mode!=="account"&&mode!=="duelLobby";el.settingsTop.hidden=!!preview||!!duelLive||["settings","account","creator","duelLobby"].includes(mode);el.settingsTop.disabled=loading||accountBusy;el.duelHome.disabled=loading;el.account.textContent=arcadeAccount?"@"+arcadeAccount.username:"Sign in / Register";el.account.hidden=!!preview||mode==="playing";el.account.disabled=loading||accountBusy||!!duelLive||!!(duelMatch&&["ready","playing"].includes(duelMatch.status));const listY=pickerList.scrollTop,scroll=el.levels.scrollTop;el.levels.replaceChildren();indices.forEach((i,index)=>{const lv=levels[i];let b=document.createElement("button");b.type="button";b.className="na-level";b.disabled=i>saved.unlocked||mode==="playing"||loading;b.setAttribute("aria-current",String(i===chosen));let best=saved.best[stateKey(i,chart(i))];b.innerHTML='<span class="na-num">'+pad(index+1)+'</span><span><b>'+''+'</b><small class="na-difficulty"></small></span><span class="na-rank">'+(i>saved.unlocked?"LOCK":best?.rank||"—")+'</span>';b.querySelector("b").textContent=stageTitle(i);b.querySelector("b").title=stageTitle(i);const d=b.querySelector(".na-difficulty");showRating(d,stageDifficulty(i),lv.verified_by,lv.community?" · "+lv.creator:"");if(lv.community){const plays=document.createElement("small");plays.className="na-play-count";plays.textContent=playCountText(lv);b.querySelector("b").parentElement.append(plays);}d.style.setProperty("color",Object.hasOwn(difficultyColors,stageDifficulty(i))?difficultyColors[stageDifficulty(i)]:lv.accent,"important");d.style.fontWeight="750";d.style.letterSpacing=".02em";b.onclick=()=>{if(mode==="playing")return;chosen=i;saved.selected=i;saved.selectedId=levels[i].rowId??i;run=null;mode="menu";save();menu();showSong();};el.levels.append(b);});el.levels.scrollTop=scroll;pickerList.scrollTop=listY;el.spotify.href="https://open.spotify.com/track/"+l.song;const emptyList=collection==="community"&&!indices.length;
el.spotify.hidden=emptyList||c.source==="published"||!l.song;
el.track.hidden=emptyList||l.community;
el.track.parentElement.hidden=el.track.hidden&&el.spotify.hidden;
el.track.textContent=el.track.hidden?"":c.source==="published"?"Official chart • "+published.get(chosen).name:"Original arcade mix • "+l.bpm+" BPM";
keys.forEach((b,i)=>{b.style.opacity="";b.style.outline="";b.hidden=i>=l.keyCount;b.disabled=i>=l.keyCount;b.classList.remove("na-pressed");});el.homeScreen.hidden=mode!=="home";el.picker.hidden=mode!=="menu";el.options.hidden=mode!=="settings";el.gameScreen.hidden=!["playing","paused","result"].includes(mode);el.home.hidden=mode==="home";el.home.disabled=loading;el.play.disabled=loading;el.settings.disabled=loading;el.community.disabled=loading;el.createChart.disabled=loading;el.editChart.disabled=loading||!ownsLevel(l);el.editChart.hidden=!indices.length||!ownsLevel(l);el.myLevels.textContent=myLevelsOnly?"All community levels":"My levels";el.myLevels.setAttribute("aria-pressed",String(myLevelsOnly));el.myLevels.disabled=loading;el.continueRun.hidden=!levels.some((_,i)=>resumeFor(i));el.continueRun.disabled=loading;el.pause.hidden=mode!=="playing"||!!duelLive;el.restart.hidden=mode!=="playing"||!!duelLive;el.pause.disabled=mode!=="playing";el.restart.disabled=mode!=="playing"||loading;el.sync.disabled=mode==="playing";el.pause.textContent="Pause";showPerformance();pointerPads.clear();heldKeys.clear();el.chord.classList.remove("na-pressed");updateBindingUI();updateTouchLayout();}
// Fit the longest word to the actual picker width, preserving the normal size for short titles.
function fitSongTitle(){
 const h=el.detail.querySelector(".na-card h3");
 if(!h||!h.clientWidth)return;
 h.style.removeProperty("font-size");
 h.style.overflowWrap="normal";
 h.style.textWrap="balance";
 const size=parseFloat(getComputedStyle(h).fontSize);
 if(h.scrollWidth>h.clientWidth){
  let px=Math.max(14,Math.floor(size*(h.clientWidth-2)/h.scrollWidth));
  h.style.fontSize=px+"px";
  while(px>14&&h.scrollWidth>h.clientWidth)h.style.fontSize=(--px)+"px";
  // Balance exceptionally long, unbroken names at a readable minimum.
  if(h.scrollWidth>h.clientWidth)h.style.overflowWrap="anywhere";
 }
}
let pickerWidth=0;
const titleObserver=new ResizeObserver(([entry])=>{
 if(entry.contentRect.width===pickerWidth)return;
 pickerWidth=entry.contentRect.width;
 fitSongTitle();
});
titleObserver.observe(el.detail);
document.fonts.ready.then(fitSongTitle);
document.fonts.addEventListener("loadingdone",fitSongTitle);
function setCard(k,title,desc,buttons,stats){if(mode==="menu")requestAnimationFrame(fitSongTitle);el.overlay.hidden=false;const target=mode==="menu"?el.detail:el.overlay;if(el.card.parentElement!==target)target.append(el.card);el.card.replaceChildren();let a=document.createElement("div");a.className="na-kicker";a.textContent=k;let h=document.createElement("h3");h.textContent=title;let p=document.createElement("p");p.textContent=desc;if(k)el.card.append(a);el.card.append(h);if(desc)el.card.append(p);if(stats){let d=document.createElement("div");d.className="na-stats";for(const [name,v,ink] of stats){let item=document.createElement("div"),b=document.createElement("b"),s=document.createElement("small");b.textContent=v;if(ink)b.style.color=ink;s.textContent=name;item.append(b,s);d.append(item);}el.card.append(d);}let d=document.createElement("div");d.className="na-actions";for(const [label,fn,primary] of buttons){let b=document.createElement("button");b.type="button";if(primary)b.className="na-primary";b.disabled=loading;b.textContent=label;b.onclick=playerAction(fn);d.append(b);}el.card.append(d);}
function resumeFor(i){if(levels[i]?.removed)return false;const r=saved.resume,c=chart(i);return !!(r&&(r.levelId===undefined?r.level===i:r.levelId===levels[i].rowId)&&r.chartId===c.id&&r.offset<c.duration);}
function home(){if(loading)return;if(preview)return returnToEditor();if(editorGuard&&!editorGuard())return;if(duelLive&&mode==="playing"){void duelForfeit();return;}if(duelLive){duelError="Please keep this match open until both results are ready.";renderDuelLobby(true);return;}if(editorCleanup){editorCleanup();editorCleanup=null;}captureLane=-1;if(mode==="playing")pause();mode="home";run=null;refresh();}
const sharedCommunityParam=new URLSearchParams(location.search).get("level");
const validCommunityId=id=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const sharedCommunityId=validCommunityId(sharedCommunityParam)?sharedCommunityParam.toLowerCase():null;
async function reportChart(l){
 if(!accountRequired())return;
 const reason=prompt("What should we review on "+l.title+"? (200 characters max)")?.trim();
 if(!reason)return;
 if(reason.length>200){alert("Please use 200 characters or fewer.");return;}
 try{
  await accountApi({action:"battle",token:cloudToken,command:"poll",data:{report:l.rowId.slice(10),reason}});
  alert("Report sent for admin review.");
 }catch(e){alert(e.message||"Unable to send report. Please retry.");}
}
async function shareCommunityLevel(i,event){
 const level=levels[i];if(!level?.community||level.removed)return;
 const id=level.rowId.slice(10);if(!validCommunityId(id))return;
 const url=new URL(arcadeMount?location.pathname.replace(/\/?(?:index\.html)?$/,"/"):"./arcade/",location.href);
 url.search="";url.hash="";url.searchParams.set("level",id);
 const button=event?.currentTarget;
 try{await navigator.clipboard.writeText(url.href);if(button?.isConnected){button.textContent="Link copied!";setTimeout(()=>{if(button.isConnected)button.textContent="Share level";},1800);}}
 catch{window.prompt("Copy this level link:",url.href);}
}
function menu(){mode="menu";const indices=collectionIndices();if(!indices.length){showList(true);setCard("COMMUNITY",difficultyFilter||el.communitySearch.value.trim()?"No matching levels.":myLevelsOnly?"No levels yet.":"Be the first to create a song.",difficultyFilter||el.communitySearch.value.trim()?"Try another difficulty or search term.":"Upload your own licensed audio and record a chart. New songs begin unrated (N/A).",[["Create a song",openCreator,true],...(difficultyFilter||el.communitySearch.value.trim()?[["Clear filters",()=>{difficultyFilter="";difficultySort="plays";el.levels.scrollTop=0;el.communitySearch.value="";menu();},false]]:[]),...(myLevelsOnly?[["All community levels",()=>{myLevelsOnly=false;menu();},false]]:[])],null);refresh();return;}if(!indices.includes(chosen))chosen=indices[0];const c=chart(chosen),l=levels[chosen],canResume=resumeFor(chosen),best=saved.best[stateKey(chosen,c)];setCard(l.verified_by?"Verified by: "+l.verified_by:"",stageTitle(chosen),"",[...(canResume?[["Resume saved run",()=>start(true),true]]:[]),[canResume?"Restart stage":"Play stage",()=>start(false),!canResume],...(c.source==="published"?[["Challenge a player",()=>openDuelLobby(chosen),false]]:[]),...(l.community?[["Leaderboard",()=>openSocial({level:l.rowId.slice(10)}),false],["Comments",()=>openSocial({level:l.rowId.slice(10)},"comments"),false],["Share level",event=>shareCommunityLevel(chosen,event),false],...(!ownsLevel(l)?[["Report level",()=>reportChart(l),false]]:[])]:[]),...(ownsLevel(l)?[["Manage level",()=>openCommunitySpeedEditor(chosen),false]]:l.community&&!l.playerId&&arcadeAccount?[["Link older level",()=>claimOlderLevel(chosen),false]]:[])],best?[["Best accuracy",accuracyText(best.acc),accuracyInk(best.acc)],["Rank",best.rank],["Status",best.clear?"Cleared":"Not cleared"]]:null);refresh();}
const draftLinks=document.createElement("div");
draftLinks.className="na-draft-links";
el.myDrafts=document.createElement("button");el.myDrafts.type="button";
el.myDrafts.textContent="My drafts";el.myDrafts.onclick=openDraftList;
el.myLevels.before(draftLinks);draftLinks.append(el.myLevels,el.myDrafts);
el.home.onclick=()=>{if(!accountBusy)home();};el.play.onclick=e=>{if(!trustedArcadeEvent(e))return;el.status.textContent=officialWarning;collection="official";run=null;showList(true);menu();const current=el.levels.querySelector('[aria-current="true"]');if(current&&!compactPicker.matches){const a=current.getBoundingClientRect(),b=el.levels.getBoundingClientRect();if(a.top<b.top)el.levels.scrollTop+=a.top-b.top;else if(a.bottom>b.bottom)el.levels.scrollTop+=a.bottom-b.bottom;}fitOnScreen();};el.community.onclick=async e=>{if(!trustedArcadeEvent(e))return;el.status.textContent="";collection="community";difficultySort="plays";showList(true);myLevelsOnly=false;difficultyFilter="";el.communitySearch.value="";run=null;loading=true;refresh();try{await loadCommunity();}catch(e){el.status.textContent=listWarning;}finally{loading=false;menu();fitOnScreen();}};el.communitySearch.oninput=()=>{showList(true);menu();};el.difficultySort.onchange=()=>{difficultySort=el.difficultySort.value;showList(true);menu();};el.createChart.onclick=openCreator;el.editChart.onclick=()=>openCommunitySpeedEditor(chosen);el.myLevels.onclick=()=>{if(!accountRequired())return;myLevelsOnly=!myLevelsOnly;showList(true);menu();};el.settings.onclick=el.settingsTop.onclick=()=>{
 if(loading||duelLive||accountBusy)return;
 if(mode==="playing")pause();
 const previous=mode;
 el.backSettings.textContent=previous==="menu"?"Back to stages":previous==="paused"?"Back to pause screen":previous==="result"?"Back to results":"Back to main menu";
 el.backSettings.onclick=()=>{
  captureLane=-1;
  if(previous==="menu")menu();
  else if(run&&(previous==="paused"||previous==="result")){
   mode=previous;refresh();draw(previous==="paused"?run.offset:run.chart.duration);
  }else home();
 };
 mode="settings";captureLane=-1;el.bindStatus.textContent="Select a lane, then press a key.";refresh();el.options.scrollTop=0;};el.continueRun.onclick=()=>{const i=levels.findIndex((_,i)=>resumeFor(i));if(i<0)return;chosen=i;myLevelsOnly=false;difficultyFilter="";el.communitySearch.value="";collection=levels[i].community?"community":"official";saved.selected=i;saved.selectedId=levels[i].rowId;menu();start(true);};
function ensureAudio(){if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio is not supported in this browser.");audio=new AC();}return audio.resume();}
let noiseBuffer=null;
function noise(){if(noiseBuffer)return noiseBuffer;noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.24),audio.sampleRate);const d=noiseBuffer.getChannelData(0);let seed=73;for(let i=0;i<d.length;i++){seed=(seed*16807)%2147483647;d[i]=seed/1073741823-1;}return noiseBuffer;}
function tone(time,freq,end,duration,vol,wave="sine",attack=.003){if(!output)return;const o=audio.createOscillator(),g=audio.createGain();o.type=wave;o.frequency.setValueAtTime(freq,time);if(end!==freq)o.frequency.exponentialRampToValueAtTime(Math.max(1,end),time+duration*.7);g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),time+attack);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(g);g.connect(output);o.start(time);o.stop(time+duration+.015);}
function percussion(time,kind,soft){let n=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();n.buffer=noise();filter.type="highpass";filter.frequency.value=kind==="hat"?7000:1100;let dur=kind==="hat"?.045:.13;g.gain.setValueAtTime(soft?.025:kind==="hat"?.055:.115,time);g.gain.exponentialRampToValueAtTime(.0001,time+dur);n.connect(filter);filter.connect(g);g.connect(output);n.start(time);n.stop(time+dur);}
function sound(event,time){if(!output||time<audio.currentTime-.05)return;time=Math.max(time,audio.currentTime+.002);switch(event.type){case "kick":tone(time,145,42,.23,.55);tone(time,68,38,.14,.15,"triangle");break;case "clap":percussion(time,"clap");break;case "hat":percussion(time,"hat",event.soft);break;case "bass":{const f=440*2**((event.m-69)/12);tone(time,f,f,event.dur,.18,"triangle");tone(time,f/2,f/2,event.dur,.13);break;}case "lead":{const f=440*2**((event.m-69)/12);tone(time,f,f,.105,.075,event.lane?"square":"triangle");break;}}}
function stopAudio(){clearInterval(interval);interval=0;if(source){try{source.stop();}catch{}source=null;}if(output){try{output.gain.setTargetAtTime(.0001,audio.currentTime,.01);let old=output;setTimeout(()=>{try{old.disconnect();}catch{}},100);}catch{}output=null;}}
function now(){if(!audio)return 0;let audible=audio.currentTime-(audio.baseLatency||0)-(audio.outputLatency||0);if(audio.getOutputTimestamp){const stamp=audio.getOutputTimestamp();if(stamp.contextTime>0&&stamp.performanceTime>0){audible=Math.min(audio.currentTime,stamp.contextTime+(performance.now()-stamp.performanceTime)/1000);}}return audible-clock-syncOffset/1000;}
function setupAudio(offset,delay=2){stopAudio();output=audio.createGain();output.gain.value=saved.volume*.7;const compressor=audio.createDynamicsCompressor();if(run.chart.source!=="original"){output.connect(audio.destination);}else{output.connect(compressor);compressor.connect(audio.destination);}clock=audio.currentTime+delay-offset;const c=run.chart;
if(c.source!=="original"){source=audio.createBufferSource();source.buffer=preview?.buffer||published.get(chosen).buffer;source.connect(output);source.start(clock+offset,offset,Math.max(.001,c.duration-offset));}else{let idx=c.music.findIndex(n=>n.t>=offset-.001);if(idx<0)idx=c.music.length;const schedule=()=>{const until=audio.currentTime-clock+.19;while(idx<c.music.length&&c.music[idx].t<=until){const n=c.music[idx++];sound(n,clock+n.t);}};schedule();interval=setInterval(schedule,35);}
for(let k=0;k<3;k++){let at=audio.currentTime+delay-1.8+k*.55;if(at>audio.currentTime+.02)tone(at,k===2?880:440,k===2?880:440,.09,.07,"sine");}}
function snapshot(){if(preview||!run||duelLive)return;const offset=mode==="playing"?clamp(now(),run.startOffset,run.chart.duration):run.offset;run.offset=offset;if(run.record){const {id,key,events}=run.record;try{localStorage.setItem(key,JSON.stringify({id,events,pace:run.pace}))}catch{}}saved.resume={receipt:run.record?.id,level:chosen,levelId:levels[chosen].rowId,chartId:run.chart.id,offset,done:run.done,score:run.score,combo:run.combo,bestCombo:run.bestCombo,offbeat:run.offbeat,points:run.points,resolved:run.resolved,perfect:run.perfect,miss:run.miss};save();}
async function recordCommunityPlay(level,token,runId){
 const body={action:"record_play",token,level_id:level.rowId.slice(10),run_id:runId};
 for(let attempt=0;attempt<2;attempt++){try{const result=await accountApi(body,true);if(Number.isFinite(result.play_count)){level.playCount=Math.max(level.playCount||0,result.play_count);if(mode==="menu"&&levels[chosen]===level)menu();}return;}catch(e){if(e.status&&e.status<500)return;}}
}
async function start(resume){if(preview||loading||mode==="playing"||duelLive)return;if(duelMatch&&["ready","playing"].includes(duelMatch.status)){openDuelLobby();return;}if(!accountRequired())return;try{await ensureAudio();const c=chart(chosen);if(c.source==="published"&&!published.get(chosen).buffer){loading=true;refresh();el.status.textContent="Loading audio…";try{const track=published.get(chosen);const blob=await getArcadeAudio(track.url,track.community);const buffer=await audio.decodeAudioData(await blob.arrayBuffer());if(buffer.duration+.05<c.duration)throw Error("Official audio duration mismatch.");published.get(chosen).buffer=buffer;}finally{loading=false;refresh();}}const old=resume?saved.resume:null;const valid=old&&(old.levelId===undefined||old.levelId===levels[chosen].rowId)&&old.chartId===c.id&&Array.isArray(old.done)&&old.done.length===c.notes.length;
startChartRun(c,old,valid);}catch(e){el.status.textContent=e.message;mode="menu";menu();}}
function startChartRun(c,old,valid){
 run={chart:c,done:valid?old.done.slice():Array(c.notes.length).fill(0),offset:valid?clamp(old.offset,0,c.duration-.001):0,score:valid?old.score:0,combo:valid?old.combo:0,bestCombo:valid?old.bestCombo:0,offbeat:valid?Math.max(0,Number(old.offbeat)||0):0,points:valid?old.points:0,resolved:valid?old.resolved:0,perfect:valid?old.perfect:0,miss:valid?old.miss:0,head:0,lastSave:0,startOffset:0};run.startOffset=run.offset;while(run.head<run.done.length&&run.done[run.head])run.head++;fx=[];judgement={text:"",until:0,lane:0};mode="playing";if(el.card.parentElement!==el.overlay)el.overlay.append(el.card);el.overlay.hidden=true;el.status.textContent="";refresh();fitOnScreen();prepareMechanics(run);setupAudio(run.offset);if(!preview)recordRun(levels[chosen],valid,old);lastDraw=0;draw(now());canvas.focus({preventScroll:true});snapshot();}
const HIT_GRACE=.008; // Eight milliseconds of extra timing tolerance on either side.
function inputWindowOpen(t,startOffset,win){return t>=startOffset-win-1e-9;}
function hit(lane,t=now()){if(mode!=="playing"||!run||!output||!Number.isFinite(t))return;if(!Number.isInteger(lane)||lane<0||lane>=playLevel().keyCount)return;const win=(duelLive?.win??playLevel().win)+HIT_GRACE,ns=run.chart.notes;if(!inputWindowOpen(t,run.startOffset,win))return;if(run.special)return specialDown(lane,t,win);let closest=-1,delta=Infinity;for(let i=run.head;i<ns.length&&ns[i].t<=t+win+1e-9;i++){if(run.done[i]||ns[i].l!==lane)continue;const d=Math.abs(ns[i].t-t);if(d<delta){closest=i;delta=d;}}if(closest<0||delta>win+1e-9){if(t<run.startOffset)return;run.combo=0;run.offbeat++;judgement={text:"OFF BEAT",until:t+.45,lane};return;}award(closest,t,delta,lane,win)}
function award(closest,t,delta,lane,win){
 const log=evidenceLog();if(log){
  const evidence=log.heads.get(closest)||[closest,t,t];
  evidence[2]=t;log.events.push(evidence);log.heads.delete(closest);
 }
 let perfect=delta<=win*.40,good=delta<=win*.72,weight=perfect?1:good?.75:.5;run.done[closest]=1;run.resolved++;run.points+=weight;run.combo++;run.bestCombo=Math.max(run.combo,run.bestCombo);run.score+=Math.round(1000*weight*(1+Math.min(2,Math.floor(run.combo/10)*.15)));if(perfect)run.perfect++;judgement={text:perfect?"PERFECT":good?"GREAT":"GOOD",until:t+.55,lane};if(!lowLag)fx.push({t,lane,perfect});while(run.head<run.done.length&&run.done[run.head])run.head++;}
function miss(i,t){const log=evidenceLog();if(log){log.events.push([i]);log.heads.delete(i);}run.done[i]=2;run.resolved++;run.miss++;run.combo=0;judgement={text:"MISS",until:t+.55,lane:run.chart.notes[i].l};}
function pause(){if(mode!=="playing"||!run)return;if(duelLive){void duelForfeit();return;}const t=clamp(now(),run.startOffset,run.chart.duration);run.offset=t;if(preview)return previewCard(false);snapshot();stopAudio();mode="paused";refresh();setCard("Stage "+pad(chosen+1),"Paused","Your run is saved. Resume with a short count-in.",[["Resume",()=>start(true),true],["Restart",()=>start(false),false],["Stage select",()=>{run=null;menu();showList();},false]]);draw(t);}
function end(){if(mode!=="playing"||!run)return;if(preview)return previewCard(true);if(duelLive){duelEnd();return;}stopAudio();submitRecord(levels[chosen],run);const indices=collectionIndices(),next=indices[indices.indexOf(chosen)+1],c=run.chart,acc=accuracy(run,c.notes.length),clear=passesRound(run,levels[chosen].pass),grade=rank(acc,clear),key=stateKey(chosen,c),best=saved.best[key];if(!best||clear&&!best.clear||clear===best.clear&&(acc>best.acc||acc===best.acc&&run.score>best.score))saved.best[key]={score:run.score,acc,rank:grade,clear,combo:run.bestCombo};saved.resume=null;save();mode="result";refresh();setCard(clear?"Stage cleared · rank "+grade:"Stage failed",clear?"Level complete.":"Run it back.",clear?"":"Song finished. You need at least 80% final accuracy to clear. Retry whenever you like.",[...(clear&&next!==undefined?[["Next stage",()=>{chosen=next;saved.selected=chosen;saved.selectedId=levels[chosen].rowId??chosen;save();run=null;menu();},true]]:[]),["Retry",()=>start(false),!clear],...(levels[chosen].community?[["Leaderboard",()=>openSocial({level:levels[chosen].rowId.slice(10)}),false]]:[]),["Stage select",()=>{run=null;menu();showList();},false]],[["Accuracy",accuracyText(acc),accuracyInk(acc)],["Perfect",run.perfect+" / "+c.notes.length],["Off-beat",run.offbeat]]);draw(c.duration);}
const uiFont='"NineInter", Inter, system-ui, sans-serif';
function text(s,x,y,size=15,color="#fff",align="left",weight=500){
 ctx.font=Math.min(weight,655)+" "+size+"px "+uiFont;
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="middle";
 ctx.fillText(String(s),x,y);
}
function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function pulseAt(kicks,t){let lo=0,hi=kicks.length;while(lo<hi){const m=(lo+hi)>>1;if(kicks[m]<=t)lo=m+1;else hi=m;}return lo?{delta:t-kicks[lo-1],i:lo-1}:{delta:99,i:0};}
function accuracy(r,total){return clamp((r.points-(r.offbeat||0)*.5)/Math.max(1,total),0,1);}
const warningRed="#ff4545";
function accuracyInk(acc){return acc<.80?warningRed:"#fff";}
function passesRound(r,pass=.80){return accuracy(r,r.chart.notes.length)>=pass;}
function accuracyText(acc){return Math.floor(acc*100+1e-9)+"%";}
function noteGlyph(x,y,w,h,fill,stroke,shape=saved.noteShape){const scale=saved.noteSize/100;w*=scale;h*=scale;if(shape==="circle"){ctx.beginPath();ctx.arc(x,y,Math.min(w,h)/2,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}else{rr(x-w/2,y-h/2,w,h,Math.min(10,h/4),fill,stroke);}}
function arcadeGeometry(W,H,count,size,vertical,placement){
 const pad=18,gap=14,box=(x,y,w,h)=>({x,y,w,h}),innerW=W-2*pad,innerH=H-2*pad;
 const center=placement==="center";
 if(vertical){
  const panel=center?Math.min(188,(innerW-count*(52*size+10))/2-gap):Math.min(264,innerW-count*(76*size+10)-gap);
  const fieldW=innerW-(panel+gap)*(center?2:1);
  const fieldX=placement==="left"?pad:pad+panel+gap;
  const hud=box(placement==="left"?pad+fieldW+gap:pad,pad,panel,innerH);
  if(center)hud.right=pad+fieldW+2*gap+panel;
  return {field:box(fieldX,pad,fieldW,innerH),hud,laneW:fieldW/count};
 }
 const band=center?104:144;
 const fieldH=innerH-(band+gap)*(center?2:1);
 const y=placement==="top"?pad:pad+band+gap;
 const hud=box(pad,placement==="top"?pad+fieldH+gap:pad,innerW,band);
 if(center)hud.bottom=y+fieldH+gap;
 return {field:box(pad,y,innerW,fieldH),hud,laneH:fieldH/count};
}
// Measure only when the track, typeface or available HUD space changes.
// Keep glyph proportions at all widths. No horizontal canvas scaling.
let hudTitleCache;
function layoutHudTitle(title,width,shape){
 const key=[title,width,shape,document.fonts?.status].join("|");
 if(hudTitleCache?.key===key)return hudTitleCache;
 const [max,min,count,height]=shape==="tall"?[25,18,7,217]:
  shape==="side"?[25,17,3,89]:[28,18,2,59];
 const words=title.trim().split(/\s+/u);
 let lines=[],font,step;
 for(let px=max;px>=min;px--){
  font="610 "+px+"px "+uiFont;
  ctx.font=font;
  step=Math.round(px*1.18);
  let line="",oversize=false;
  lines=[];
  const fit=s=>ctx.measureText(s).width<=width-1;
  for(const word of words){
   const next=line?line+" "+word:word;
   if(fit(next)){line=next;continue}
   if(line)lines.push(line);
   if(fit(word)){line=word;continue}
   oversize=true;line="";
   for(const ch of word){
    if(line&&!fit(line+ch)){lines.push(line);line=""}
    line+=ch;
   }
  }
  if(line)lines.push(line);
  const limit=Math.min(count,Math.floor(height/step));
  if(lines.length<=limit&&!oversize)break;
  if(px===min&&lines.length>limit){
   lines.length=limit;
   const end=Array.from(lines[limit-1]);
   while(end.length&&!fit(end.join("")+"…"))end.pop();
   lines[limit-1]=end.join("").trimEnd()+"…";
  }
 }
 return hudTitleCache={key,lines,font,step};
}

function drawArcadeHud(g,l,c,t,acc,progress){
 const {x,y,w,h,right,bottom}=g, pad=16, ink=accuracyInk(acc);
 const title=String(preview?.level.title??stageTitle(chosen)),elapsed=Math.floor(Math.max(t,0))+"s / "+Math.round(c.duration)+"s";
 const label=(s,x,y)=>text(s,x,y,14,"#faf7ff","left",510);
 const target="TARGET "+Math.round(l.pass*100)+"%";
 const bar=(x,y,width)=>{
  rr(x,y,width,5,2,"#e4ddff40");
  if(progress>0)rr(x,y,width*progress,5,2,"#f5ecff");
 };
 const song=(x,y,width)=>{
  label(preview?"PLAYTEST":"STAGE "+padNumber(chosen+1),x,y);
  ctx.save();
  const layout=layoutHudTitle(title,width,right?"tall":w>400?"band":"side");
  ctx.font=layout.font;ctx.textBaseline="middle";ctx.textAlign="left";ctx.fillStyle="#fbfaff";
  const y0=y+(w>400?28:32);
  for(let i=0;i<layout.lines.length;i++)ctx.fillText(layout.lines[i],x,y0+i*layout.step);
  ctx.restore();
 };
 if(w>400){
  song(x+24,y+28,w*.48);
  label("ACCURACY",x+w*.54,y+28);
  text(accuracyText(acc),x+w*.54,y+65,40,ink,"left",800);
  label(target,x+w-155,y+28);
  text("OFF-BEAT "+(run?.offbeat||0),x+w-155,y+64,16,"#fff");
  if(bottom){
   label(elapsed,x+24,bottom+28);
   text("BEST COMBO  "+(run?.bestCombo||0),x+w-24,bottom+28,16,"#fff","right");
   bar(x+24,bottom+63,w-48);
  }else{
   bar(x+24,y+h-31,w-48);
   text(elapsed,x+24,y+h-12,13,"#f0eaff");
  }
  return;
 }
 const rx=(right||x)+pad, width=w-2*pad;
 song(x+pad,y+37,width);
 label("ACCURACY",rx,y+(right?37:154));
 text(accuracyText(acc),rx,y+(right?82:201),Math.min(50,width/4.2),ink,"left",800);
 label(target,rx,y+(right?126:248));
 label("BEST COMBO",rx,y+h-171);
 text(String(run?.bestCombo||0),rx,y+h-134,35,"#fff","left",800);
 label("OFF-BEAT  "+(run?.offbeat||0),rx,y+h-80);
 label(elapsed,x+pad,y+h-47);
 bar(x+pad,y+h-23,width);
}
function padNumber(n){return String(n).padStart(2,"0");}
// Blend only the lettering with the notes already painted in the lane.
function drawStreak(x,y,width,height,t,combo){
 const recent=judgement.until>t;
 const label=recent?judgement.text:"COMBO";
 const failed=label==="MISS"||label==="OFF BEAT";
 const size=Math.min(70,width*.19,height*.22);
 ctx.save();
 ctx.translate(x,y);
 ctx.textAlign="center";
 ctx.textBaseline="middle";
 ctx.font="650 "+size+"px "+uiFont;
 if(lowLag){
  ctx.strokeStyle="#030303";ctx.lineWidth=3;ctx.strokeText(String(combo),0,0,width*.78);
 }else ctx.globalCompositeOperation="difference";
 ctx.fillStyle="#f8f8f8";
 ctx.fillText(String(combo),0,0,width*.78);
 const span=Math.min(width*.68,size*3.5);
 let blend=failed?"#bbb":"#fff";
 if(!lowLag&&failed){
 blend=ctx.createLinearGradient(-span/2,0,span/2,0);
 blend.addColorStop(0,"#929292");
 blend.addColorStop(1,"#cfcfcf");}
 if(label==="MISS")ctx.globalCompositeOperation="source-over";
 ctx.fillStyle=label==="MISS"?warningRed:blend;
 ctx.font="600 "+(size*.42)+"px "+uiFont;
 if(lowLag)ctx.strokeText(label,0,size*.68,span);
 ctx.fillText(label,0,size*.68,span);
 ctx.restore();
}
function travelTime(l){
 const id=l.sourceRow??l.rowId;
 return (id<2?1.9:id<4?1.65:1.45)/(l.scrollSpeed||1);
}
function applyBeat(c,t,active){
 const kick=lowLag?null:pulseAt(c.kicks,t),p=active&&kick?Math.exp(-Math.max(0,kick.delta)*12):0,shake=active&&kick&&saved.motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches?p*Math.sin(kick.delta*24):0;
 if(kick){ctx.translate(shake*5*(kick.i%2?1:-1),shake*4);ctx.scale(1+p*.003,1+p*.003);}
}
function drawField(t,l,c,g,active,remote=false,done=run?.done,firstVisible=0){
 const f=g.field,vertical=["up","down"].includes(saved.scrollDirection),up=saved.scrollDirection==="up",right=saved.scrollDirection==="right";
 const size=saved.noteSize/100,look=travelTime(l);
 rr(f.x-3,f.y-3,f.w+6,f.h+6,12,"#0904207a","#e1d5ff63");
 ctx.save();ctx.beginPath();ctx.rect(f.x,f.y,f.w,f.h);ctx.clip();
 const inset=vertical?Math.max(58,26*size+20):Math.max(112,30*size+76),hit=vertical?(up?f.y+inset:f.y+f.h-inset):(right?f.x+f.w-inset:f.x+inset);
 const hitColor="#ffffff";
 const laneCenter=i=>vertical?f.x+g.laneW*(i+.5):f.y+g.laneH*(i+.5);
 const distance=vertical?f.h-inset:f.w-inset,speed=distance*size/look;
 const coords=(lane,delta)=>vertical?[laneCenter(lane),hit+(up?1:-1)*delta*speed]:[hit+(right?-1:1)*delta*speed,laneCenter(lane)];
 for(let lane=0;lane<l.keyCount;lane++){
  const center=laneCenter(lane),pressed=!remote&&keys[lane].classList.contains("na-pressed"),x=vertical?f.x+g.laneW*lane:f.x,y=vertical?f.y:f.y+g.laneH*lane,w=vertical?g.laneW:f.w,h=vertical?f.h:g.laneH;
  const inactive=run?.special&&lane>=run.special.lanes(t);
  if(inactive||pressed){
   ctx.fillStyle=inactive?"#554976a8":l.accent+"24";ctx.fillRect(x,y,w,h);
  }
  ctx.strokeStyle="#e4dbff38";ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  ctx.fillStyle=hitColor;
  if(vertical)ctx.fillRect(x,hit-1.5,w,3);
  else ctx.fillRect(hit-1.5,y,3,h);
  const across=vertical?Math.min(136,(w-10)/size):Math.min(68,(h-10)/size);
  const [tx,ty]=coords(lane,0);
  noteGlyph(tx,ty,vertical?across:50,vertical?50:across,pressed?hitColor:l.accent+"15",hitColor);
 }
 if(run){
  const ns=c.notes;
  const across=vertical?Math.min(128,(g.laneW-16)/size):Math.min(62,(g.laneH-16)/size),depth=42;
  if(run.special)drawSpecial(t,coords,done,vertical,across,depth,remote);else for(let i=remote?firstVisible:Math.max(0,run.head-4);i<ns.length;i++){
   const n=ns[i],delta=n.t-t;
   if(delta>look/size+.15)break;
   if(done?.[i]||delta<-.25)continue;
   const [x,y]=coords(n.l,delta);

   const ink=Math.abs(delta)<.045?hitColor:"#f8f8f8";
   noteGlyph(x,y,vertical?across:depth,vertical?depth:across,ink,"#080808");
   if(!vertical&&!remote)text(keyLabels[n.l],x,y,(keyLabels[n.l].length>3?11:15)*size,"#101010","center",900);
  }
 }
 if(remote){ctx.restore();return;}
 fx=fx.filter(a=>t-a.t<.5);for(const e of fx){const q=clamp((t-e.t)/.5,0,1),[x,y]=coords(e.lane,0);ctx.globalAlpha=(1-q)*.85;ctx.strokeStyle=e.perfect?"#fff":l.accent;ctx.lineWidth=2;ctx.beginPath();const rad=(24+q*24)*size;if(saved.noteShape==="circle")ctx.arc(x,y,rad,0,Math.PI*2);else ctx.roundRect(x-rad,y-rad,rad*2,rad*2,8);ctx.stroke();
  if(saved.motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
   ctx.fillStyle=l.accent;
   for(let k=0;k<10;k++){
    const a=k*2.4,d=rad+q*(26+k*4);
    ctx.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,5-k%3,5-k%3);
   }
  }
  ctx.globalAlpha=1;}
 for(let i=0;i<l.keyCount;i++){const center=laneCenter(i),label=run?.special&&i>=run.special.lanes(t)?"–":keyLabels[i];if(vertical){const yy=up?f.y+18:f.y+f.h-18;rr(center-27,yy-13,54,26,7,"#160c37cc");text(label,center,yy,label.length>3?12:17,"#fff","center",800);}else{const xx=right?f.x+f.w-39:f.x+39;rr(xx-27,center-22,54,44,10,"#f8f8f8");text(label,xx,center,label.length>3?12:21,"#151515","center",900);}}
 if(run?.special){
 const next=run.special.events.filter(e=>e.t>t&&e.t<=t+1.2);
 if(next.length)text(next.map(e=>e.value+(e.type==="speed"?"×":" lanes")).join(" · "),f.x+f.w/2,up?f.y+f.h-22:f.y+20,14,"#fff","center",800);
 }
 if(active&&t>=run.startOffset){
  const sx=f.x+f.w*(vertical ? .5 : right ? .24 : .76);
  const sy=f.y+f.h*(vertical ? (up ? .78 : .17) : .45);
  drawStreak(sx,sy,vertical?f.w:f.w*.41,f.h,t,run.combo);
 }
 ctx.restore();
}
function draw(t){
 if(run?.special){
  const n=run.special.lanes(t);
  let nextLane=-1;
  if(mode==="playing")for(const [i,h] of run.special.pending){
   const p=run.chart.notes[i].path?.[h.step];
   if(p&&Math.abs(p.t-t)<=SLIDE_WINDOW){nextLane=p.l;break}
  }
  keys.forEach((b,i)=>{b.style.opacity=i<n?"1":".22";b.style.outline=i===nextLane?"3px solid white":""});
 }
 if(duelLive&&run){drawDuel(t);return;}
 const l={...playLevel(),accent:"#ffffff"},c=run?.chart||chart(chosen),active=mode==="playing",H=fitCanvas(),W=boardWidth;
 const size=saved.noteSize/100,vertical=["up","down"].includes(saved.scrollDirection),placement=vertical?saved.verticalPlacement:saved.horizontalPlacement,g=arcadeGeometry(W,H,l.keyCount,size,vertical,placement),f=g.field;
 beginFrame();
 ctx.save();applyBeat(c,t,active);
 const acc=run&&(run.resolved||run.offbeat)?accuracy(run,run.resolved):1,progress=clamp(t/c.duration,0,1);
 drawArcadeHud(g.hud,l,c,t,acc,progress);
 drawField(t,l,c,g,active);
 if(active&&t<run.startOffset-.55){const n=Math.max(1,Math.ceil(run.startOffset-t));text(n===1?"READY":"GET READY",f.x+f.w/2,f.y+f.h/2,36,"#fff","center",800);}
 ctx.restore();
}
function tick(ts){if(disposed)return;raf=requestAnimationFrame(tick);if(!section.isConnected){disposed=true;stopAudio();cancelAnimationFrame(raf);return;}if(mode!=="playing"||!run)return;const t=now();samplePace(t);if(t>=run.startOffset){const ns=run.chart.notes,w=(duelLive?.win??playLevel().win)+HIT_GRACE;if(run.special)advanceSpecial(t,w);else while(run.head<ns.length&&ns[run.head].t<t-w){if(!run.done[run.head])miss(run.head,t);run.head++;}if(t>=run.chart.duration+.25){end();return;}if(t-run.lastSave>=.9){run.lastSave=t;snapshot();}}if(ts-lastDraw>12){lastDraw=ts;draw(t);}}
// Only accept events delivered by the browser to the input handler.
// This is a UI safeguard. The server grades every ranked replay independently.
function trustedArcadeEvent(e){
 return e instanceof Event && e.isTrusted===true;
}
function playerAction(fn){
 return function(e){if(trustedArcadeEvent(e))return fn.call(this,e)};
}
// Compare sustained, uninterrupted playback against elapsed real time.
// Pauses, count-in, hidden tabs and stalled frames never count as slow play.
function newPace(previous){
 const ms=v=>Number.isSafeInteger(v)&&v>=0&&v<1e8?v:0;
 return {wall:ms(previous?.wall),slow:ms(previous?.slow),loss:ms(previous?.loss)};
}
function samplePace(t){
 if(!run.pace)return;
 const wall=performance.now(),m=run.intervalSample;
 if(!audio||audio.state!=="running"||document.hidden||t<run.startOffset||!Number.isFinite(t)){
  run.intervalSample=null;return;
 }
 const rate=source?.playbackRate?.value??1;
 if(!m||wall-m.last>400||wall<m.last||t<m.song){
  run.intervalSample={at:wall,last:wall,song:t,rate};return;
 }
 m.last=wall;
 if(wall-m.at<2400)return;
 const ms=Math.round(wall-m.at),played=1000*(t-m.song);
 // A short scheduling hiccup cannot qualify as a sustained slowdown.
 const ratio=Math.min(played/ms,m.rate===rate?rate:1);
 if(Number.isFinite(ratio)&&ratio>=0&&ratio<=1.2){
  run.pace.wall+=ms;
  if(ratio<.84){run.pace.slow+=ms;run.pace.loss+=Math.round(ms*(1-ratio))}
 }
 run.intervalSample={at:wall,last:wall,song:t,rate};
}

function keydown(e){if(!trustedArcadeEvent(e))return;if(dialog.open)return;if(mode==="settings"&&captureLane>=0){if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==="Tab"){captureLane=-1;updateBindingUI();return;}e.preventDefault();e.stopPropagation();if(e.code==="Escape"){captureLane=-1;el.bindStatus.textContent="Key assignment cancelled.";updateBindingUI();return;}if(!bindable(e.code)){el.bindStatus.textContent="Choose a letter, number, arrow or punctuation key.";return;}const other=saved.bindings.indexOf(e.code);if(other!==-1&&other!==captureLane){el.bindStatus.textContent="That key is already assigned to lane "+(other+1)+".";return;}saved.bindings[captureLane]=e.code;captureLane=-1;el.bindStatus.textContent="Keybind saved.";updateBindingUI();savePrefs();return;}if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||mode!=="playing")return;const target=e.target;if(target&&/INPUT|TEXTAREA|SELECT/.test(target.tagName))return;if(e.code==="Escape"){e.preventDefault();pause();return;}const lane=bindingLane(e.code,saved.bindings);if(lane<0||lane>=playLevel().keyCount)return;e.preventDefault();if(heldKeys.has(e.code))return;heldKeys.set(e.code,lane);syncTouchVisuals();hit(lane);}
function keyup(e){if(!trustedArcadeEvent(e))return;const lane=heldKeys.get(e.code);if(heldKeys.delete(e.code)){syncTouchVisuals();if(!keys[lane].classList.contains("na-pressed"))liftLane(lane)}}
bindButtons.forEach((b,i)=>{b.onclick=()=>{captureLane=i;el.bindStatus.textContent="Press a key for lane "+(i+1)+". Esc to cancel.";updateBindingUI();};});el.resetBindings.onclick=()=>{saved.bindings=defaultBindings.slice();captureLane=-1;el.bindStatus.textContent="Default keys restored.";updateBindingUI();savePrefs();};el.noteSize.oninput=()=>{saved.noteSize=normalizeNoteSize(Number(el.noteSize.value));updateSizeUI();savePrefs();};el.resetSize.onclick=()=>{saved.noteSize=100;updateSizeUI();savePrefs();};section.querySelectorAll("[data-shape]").forEach(b=>b.onclick=()=>{saved.noteShape=b.dataset.shape;updateBindingUI();savePrefs();});section.querySelectorAll("[data-direction]").forEach(b=>b.onclick=()=>{saved.scrollDirection=b.dataset.direction;updateBindingUI();fitCanvas();savePrefs();});
window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);
const controls=[...keys,el.chord],lastPointerTap=new WeakMap();
function syncTouchVisuals(){for(const [i,b] of keys.entries())b.classList.toggle("na-pressed",[...heldKeys.values()].includes(i)||[...pointerPads.values()].some(v=>v.lanes.includes(i)));el.chord.classList.toggle("na-pressed",[...pointerPads.values()].some(v=>v.button===el.chord));}
function firePad(lanes){const t=now();for(const lane of lanes)hit(lane,t);}
for(const [i,b] of controls.entries()){const activeLanes=()=>b===el.chord?Array.from({length:playLevel().keyCount},(_,lane)=>lane):[i];b.addEventListener("pointermove",dragSlide);b.addEventListener("pointerdown",e=>{if(!trustedArcadeEvent(e)||mode!=="playing"||b.hidden||e.button!==0||pointerPads.has(e.pointerId))return;e.preventDefault();lastPointerTap.set(b,performance.now());const lanes=activeLanes();pointerPads.set(e.pointerId,{button:b,lanes});try{b.setPointerCapture(e.pointerId);}catch{}syncTouchVisuals();firePad(lanes);});for(const name of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(name,dropPointer);b.addEventListener("click",e=>{if(trustedArcadeEvent(e)&&e.detail===0&&!e.pointerType&&mode==="playing"&&!b.hidden&&performance.now()-(lastPointerTap.get(b)??-Infinity)>500)firePad(activeLanes());});b.addEventListener("contextmenu",e=>e.preventDefault());}
window.addEventListener("pointerup",dropPointer);window.addEventListener("pointercancel",dropPointer);
el.pause.onclick=playerAction(pause);el.restart.onclick=e=>{if(!trustedArcadeEvent(e)||mode!=="playing"||!run||duelLive)return;if(preview)return playtestRun(false);stopAudio();mode="menu";start(false);};el.volume.oninput=()=>{saved.volume=+el.volume.value;if(output)output.gain.setTargetAtTime(saved.volume*.7,audio.currentTime,.04);save();};el.motion.onclick=()=>{saved.motion=!saved.motion;showPerformance();save();};window.addEventListener("pagehide",()=>{if(mode==="playing")snapshot();if(arcadeAccount)flushCloud(true);});window.addEventListener("online",()=>{if(arcadeAccount&&cloudDirty)flushCloud();});document.addEventListener("visibilitychange",()=>{if(document.hidden&&mode==="playing"&&!duelLive)pause();});
window.addEventListener("blur",()=>{if(duelLive&&run?.special)for(const l of run.special.pressed)liftLane(l,now(),true);pointerPads.clear();heldKeys.clear();syncTouchVisuals();if(mode==="playing"&&!duelLive)pause();});window.addEventListener("resize",()=>{updateTouchLayout();if(mode!=="playing"&&run)draw(run.offset||0);});touchQuery.addEventListener?.("change",updateTouchLayout);


/* Persistent, bounded audio cache. Only currently selected published arcade tracks
   use this helper. No session tokens, scores or other account data are stored. */
const AUDIO_CACHE="9lives-arcade-audio-v1", AUDIO_CACHE_LIMIT=128*1024*1024;
const audioDownloads=new Map();
let audioCacheQueue=Promise.resolve();
async function storeArcadeAudio(cache,key,blob){
 if(!blob.size||blob.size>AUDIO_CACHE_LIMIT)return;
 const entries=[];
 for(const request of await cache.keys()){
  if(request.url===key)continue;
  const hit=await cache.match(request);if(!hit)continue;
  const size=Number(hit.headers.get("x-arcade-size")),time=Number(hit.headers.get("x-arcade-saved"));
  if(!size||!time||Date.now()-time>30*86400000){await cache.delete(request);continue;}
  entries.push({request,size,time});
 }
 entries.sort((a,b)=>a.time-b.time);
 let total=entries.reduce((sum,x)=>sum+x.size,0);
 while(total+blob.size>AUDIO_CACHE_LIMIT&&entries.length){const old=entries.shift();await cache.delete(old.request);total-=old.size;}
 await cache.put(key,new Response(blob,{headers:{"Content-Type":blob.type||"audio/mpeg","x-arcade-size":String(blob.size),"x-arcade-saved":String(Date.now())}}));
}
async function getArcadeAudio(url,community){
 const key=new URL(url,location.href).href;
 if(audioDownloads.has(key))return audioDownloads.get(key);
 const task=(async()=>{
  let cache=null;
  try{
   if("caches" in window){
    cache=await caches.open(AUDIO_CACHE);
    const hit=await cache.match(key);
    if(hit){
     const age=Date.now()-Number(hit.headers.get("x-arcade-saved"));
     if(age>=0&&age<(community?7:30)*86400000){const blob=await hit.blob();if(blob.size&&blob.size===Number(hit.headers.get("x-arcade-size")))return blob;}
     await cache.delete(key);
    }
   }
  }catch{cache=null;}
  const cfg=window.SHATTER_CONFIG;
  const response=await fetch(url,community?{headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key}}:undefined);
  if(!response.ok)throw Error("Audio unavailable.");
  const blob=await response.blob();
  if(!blob.size)throw Error("Audio unavailable.");
  if(cache){
   const write=()=>storeArcadeAudio(cache,key,blob);
   audioCacheQueue=audioCacheQueue.then(write,write).catch(()=>{});
   // Cache failures (private browsing, quota, etc.) must never block gameplay.
  }
  return blob;
 })();
 audioDownloads.set(key,task);
 try{return await task;}finally{audioDownloads.delete(key);}
}

function evidenceLog(){return duelLive?.graded?duelLive:run?.record}
function recordRun(level,valid,old){
 if(!level.community||!arcadeAccount)return;
 const id=valid?old.receipt:crypto.randomUUID();
 if(!id)return;
 const key="9lives-evidence-"+arcadeAccount.id;
 let events=[];
 if(valid){
  try{const previous=JSON.parse(localStorage.getItem(key));if(previous?.id===id){events=previous.events.slice(0,old.resolved);run.pace=newPace(previous.pace)}}catch{}
  if(events.length!==old.resolved)return;
 }
 run.pace??=newPace();
 run.record={id,key,events,heads:new Map(),receipt:valid?Promise.resolve():recordCommunityPlay(level,cloudToken,id)};
}
function submitRecord(l,r){
 if(!r.record)return;
 const {events,receipt,id,key}=r.record,token=cloudToken;
 for(let i=0;i<r.done.length;i++)if(!r.done[i])events.push([i]);
 const arg={run:id,level:l.rowId.slice(10),revision:l.revision,events,offbeat:r.offbeat,pace:r.pace};
 try{localStorage.removeItem(key)}catch{}
 r.submitting=receipt.then(()=>social("score",arg,token)).catch(async err=>{
  if(err.message.includes("already processed"))return;
  await new Promise(resolve=>setTimeout(resolve,1100));
  try{return await social("score",arg,token)}catch(e){
   if(e.message.includes("already processed"))return;
   if(run===r&&mode==="result")el.card.append(makeNode("small","Leaderboard sync failed. Your personal best is saved separately."));
  }
 }).then(data=>{
  if(!data?.under_review)return;
  if(run===r&&mode==="result"){
   const notice=makeNode("small","This score is pending leaderboard review. Your personal progress is saved.","na-pending");
   notice.setAttribute("role","status");el.card.append(notice);
  }
 });
}

// Community views fetch one page at a time. No profile blobs in feed responses.
async function social(op,arg={},token=cloudToken){
 const {url,key}=window.SHATTER_CONFIG;
 const response=await fetch(url+"/functions/v1/arcade-social",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({op,arg,token})});
 const data=await response.json();
 if(!response.ok||data.error)throw Error(data.error||"Please try again.");
 return data;
}
const socialStyle=document.createElement("style");
socialStyle.textContent=`
#nine-arcade .na-shell .na-home .na-home-content{padding-block:10px}
@media(max-width:650px) and (orientation:portrait){#nine-arcade .na-shell .na-home{min-height:550px}}
#nine-arcade .na-shell .na-home{--avatar:clamp(60px,8vw,82px);--inset:clamp(14px,2vw,24px);padding-bottom:calc(var(--avatar) + var(--inset) + 6px)}
#nine-arcade .na-shell .na-home button.na-avatar{position:absolute;z-index:4;left:var(--inset);bottom:var(--inset);width:var(--avatar)!important;height:var(--avatar)!important;min-height:0!important;padding:0!important;border-radius:50%!important;background:#222!important;border:1px solid #555!important;color:#fff!important;overflow:hidden;display:grid;place-items:center;transition:transform .16s,border-color .16s}
#nine-arcade .na-shell .na-home button.na-avatar[hidden]{display:none!important}
#nine-arcade .na-shell .na-home button.na-avatar:is(:hover,:focus-visible){transform:scale(1.04);border-color:white!important}
.na-avatar svg,#ns .ns-pic svg{width:67%;height:67%;display:block;fill:currentColor}
#ns img.ns-dev{display:inline-block;width:21px;height:21px;vertical-align:middle;padding:1px;margin-left:6px;background:white;border-radius:50%;filter:none!important}
#ns button.ns-vote{display:inline-flex;align-items:center;gap:7px;min-height:40px;font-variant-numeric:tabular-nums}
#ns .ns-vote svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
#ns .ns-vote.on svg{fill:currentColor}
@media(max-height:480px){#nine-arcade .na-shell .na-home{--avatar:50px;--inset:10px;padding-top:8px}}
.na-avatar img,.ns-pic img{width:100%;height:100%;display:block;object-fit:cover;filter:none!important}
#ns{color-scheme:dark;position:fixed;inset:0;margin:auto;padding:0;width:min(550px,94vw);max-height:88dvh;overflow:auto;overscroll-behavior:contain;background:#090909;color:#f7f7f7;border:1px solid #353535;border-radius:22px;font:15px/1.45 Arial,sans-serif;text-align:left;box-shadow:0 20px 80px #0009}
#ns::backdrop{background:#000b;backdrop-filter:blur(7px)}
#ns *{box-sizing:border-box;overflow-wrap:anywhere;letter-spacing:normal;text-transform:none}
#ns .ns-bar,#ns .ns-row,#ns .ns-actions{display:flex;align-items:center;gap:9px}
#ns .ns-bar{position:sticky;top:0;background:#090909;z-index:1;padding:13px 18px;border-bottom:1px solid #262626}
#ns .ns-bar strong,#ns .grow{flex:1;min-width:0}
#ns .ns-body{padding:18px}
#ns .ns-actions{flex-wrap:wrap;margin:10px 0}
#ns .ns-row{padding:12px 0;border-bottom:1px solid #252525}
#ns h3{font:800 clamp(17px,4vw,24px)/1.2 Syne,Arial,sans-serif;margin:6px 0 16px;color:inherit}
#ns h4{font:700 17px Arial,sans-serif;margin:20px 0 5px;color:inherit}
#ns small,#ns time{font:13px Arial,sans-serif;color:#aaa}
#ns p{white-space:pre-wrap;margin:9px 0;font:15px/1.5 Arial,sans-serif;color:inherit}
#ns button{cursor:pointer;font:600 13px Arial,sans-serif;min-height:36px;padding:8px 13px;border-radius:50px;color:#eee;background:#1b1b1b;border:1px solid #363636}
#ns button:hover,#ns button.on{background:white;color:black}
#ns button.link{padding:0;color:inherit;border:none;background:none;text-align:left;font-size:15px;min-width:0}
#ns button.link:hover{text-decoration:underline}
#ns .ns-pic{width:74px;height:74px;flex:none;border-radius:50%;overflow:hidden;background:#222;display:grid;place-items:center;font-size:30px}
#ns .ns-stat{flex:1;background:#181818;padding:10px;border-radius:10px}
#ns .ns-stat b{display:block;font-size:20px}
#ns textarea{font:16px/1.4 Arial,sans-serif;width:100%;background:#161616;border-radius:12px;border:1px solid #383838;color:white;resize:vertical;padding:12px;min-height:74px}
#ns .ns-post{border-top:1px solid #2b2b2b;padding:12px 0 4px}
#ns .ns-num{font-variant-numeric:tabular-nums;font-size:17px}
#ns .ns-rank{color:#aaa;width:30px}
#ns button:disabled{opacity:.55}
`;
document.head.append(socialStyle);
const makeNode=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const makeBtn=(txt,action,cls)=>{const b=makeNode("button",txt,cls);b.type="button";b.onclick=action;return b};
const box=(cls,...children)=>{const n=makeNode("div",null,cls);n.append(...children);return n};
const pct=a=>(Math.floor(Number(a)*10000+1e-7)/100).toFixed(2)+"%";
const profileBtn=makeBtn("",()=>arcadeAccount?openSocial({user:arcadeAccount.username}):openArcadeAccount(),"na-avatar");
profileBtn.setAttribute("aria-label","My profile");profileBtn.title="My profile";profileBtn.append(glyph(true));el.homeScreen.append(profileBtn);
const dialog=makeNode("dialog");dialog.id="ns";dialog.setAttribute("aria-label","Arcade community");document.body.append(dialog);
dialog.addEventListener("keydown",e=>e.stopPropagation());
dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==0){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function glyph(person,down=false){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
 const path=document.createElementNS(svg.namespaceURI,"path");
 path.setAttribute("d",person?"M12 2a5 5 0 1 1 0 10 5 5 0 1 1 0-10 M2.5 21c0-4.6 4.1-7 9.5-7s9.5 2.4 9.5 7a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1Z":"M2 10h4v11H2z M6 10c3-2 4.5-5 5-8 3 0 4 1.8 3.4 4.5L14 9h5.7a2.3 2.3 0 0 1 2.2 2.8l-1.8 7.4A2.4 2.4 0 0 1 17.8 21H6Z");
 if(down)path.setAttribute("transform","rotate(180 12 12)");
 svg.append(path);return svg;
}
function badged(node,developer){
 if(developer===true){
  const mark=makeNode("img",null,"ns-dev");mark.src="/mark.svg";mark.alt="Developer";mark.title="9lives developer";node.append(mark);
 }
 return node;
}
function portrait(node,pic,user){
 node.replaceChildren(glyph(true));
 if(pic){const img=new Image();img.alt="";img.src="data:image/"+(pic.startsWith("/9j/")?"jpeg":"webp")+";base64,"+pic;node.replaceChildren(img)}
}
let iconUser=null,socialPage=0;
function setIcon(user,pic){
 if(user!==arcadeAccount?.username)return;
 portrait(profileBtn,pic,user);
 try{localStorage.setItem("9lives-icon",JSON.stringify({user,pic,time:Date.now()}))}catch{}
}
function renderIcon(){
 profileBtn.hidden=mode!=="home";profileBtn.disabled=loading||accountBusy;
 if(profileBtn.hidden||loading)return;
 const user=arcadeAccount?.username;
 if(iconUser===user)return;iconUser=user;portrait(profileBtn,null,user);
 if(!user)return;
 try{const cache=JSON.parse(localStorage.getItem("9lives-icon"));if(cache?.user===user&&Date.now()-cache.time<86400000){portrait(profileBtn,cache.pic,user);return}}catch{}
 social("icon").then(r=>setIcon(user,r.pic)).catch(()=>{iconUser=null});
}
async function smallPic(file){
 if(!file||file.size>12000000||!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error("Choose a JPG, PNG or WebP under 12 MB.");
 const img=new Image(),url=URL.createObjectURL(file);
 try{img.src=url;await img.decode();
 const c=document.createElement("canvas");c.width=c.height=96;
 const ctx=c.getContext("2d",{alpha:false}),side=Math.min(img.width,img.height);
 ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,96,96);
 for(const q of [.84,.68,.5,.32]){const data=c.toDataURL("image/jpeg",q).split(",")[1];if(data?.startsWith("/9j/")&&data.length<=8192)return data}
 throw Error("Try a simpler picture.");
 }finally{URL.revokeObjectURL(url)}
}

async function openSocial(scope,tab=scope.user?"profile":"leaders",back=null){
 const seq=++socialPage,user=scope.user,mine=user&&user===arcadeAccount?.username;
 const current=()=>dialog.open&&seq===socialPage;
 const close=makeBtn("Close",()=>dialog.close(),"ns-close");
 const bar=box("ns-bar",makeNode("strong",user?"Player profile":"Community level"),close);
 if(back)bar.prepend(makeBtn("← Back",back));
 const body=box("ns-body");dialog.replaceChildren(bar,body);
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 const playerLink=r=>badged(makeBtn("@"+r.username,()=>openSocial({user:r.username},"profile",()=>openSocial(scope,tab,back)),"link grow"),r.developer);
 const note=t=>makeNode("small",t);
 const status=note("Loading…");
 body.append(status);
 const retry=()=>openSocial(scope,tab,back);
 const go=name=>()=>openSocial(scope,name,back);
 try{
 if(user){
  const data=await social("profile",scope);if(!current())return;
  const pic=box("ns-pic");portrait(pic,data.pic,user);if(mine)setIcon(user,data.pic);
  const copy=makeBtn("Copy profile link",async()=>{
   const url=new URL(location.pathname,location.origin);url.searchParams.set("profile",user);
   try{await navigator.clipboard.writeText(url.href);copy.textContent="Copied ✓"}catch{prompt("Copy profile link",url.href)}
  });
  const actions=box("ns-actions",copy);
  if(mine){
   const file=makeNode("input");file.type="file";file.hidden=true;file.accept="image/jpeg,image/png,image/webp";
   const change=makeBtn("Change photo",()=>file.click());
   const savePic=async image=>{await social("avatar",{image});setIcon(user,image);if(current())retry()};
   file.onchange=async()=>{if(!file.files.length)return;change.disabled=true;try{await savePic(await smallPic(file.files[0]))}catch(e){alert(e.message)}finally{change.disabled=false;file.value=""}};
   actions.append(change,file);
   if(data.pic)actions.append(makeBtn("Remove photo",()=>savePic("").catch(e=>alert(e.message))));
  }
  const stat=(n,label)=>box("ns-stat",makeNode("b",n),note(label));
  body.replaceChildren(box("ns-row",pic,box("grow",badged(makeNode("h3","@"+user),data.developer),actions)),makeNode("h4","Community stats"),box("ns-actions",stat(data.levels,"Played"),stat(data.clears,"Cleared"),stat(data.levels?pct(data.average):"—","Avg. best")),makeNode("h4","Hardest clears"));
  if(!data.hardest.length)body.append(note("No rated clears yet."));
  for(const row of data.hardest){
   const tag=note(row.difficulty);if(Object.hasOwn(difficultyColors,row.difficulty)){tag.className="ns-rating";tag.style.setProperty("--rating",difficultyColors[row.difficulty])}
   const link=makeBtn(row.title,()=>{const url=new URL(location.pathname,location.origin);url.searchParams.set("level",row.id);location.assign(url.href)},"link");
   body.append(box("ns-row",box("grow",link,makeNode("br"),tag),makeNode("b",pct(row.accuracy),"ns-num")));
  }
  body.append(makeNode("h4","Posts"));
 }else{
  const l=levels.find(l=>l.rowId==="community:"+scope.level);
  body.replaceChildren(makeNode("h3",l?.title||"Community"),box("ns-actions ns-tabs",makeBtn("Leaderboard",go("leaders"),tab==="leaders"?"on":""),makeBtn("Comments",go("comments"),tab==="comments"?"on":"")));
  if(tab==="leaders"){
   body.append(status);
   if(run?.submitting)await run.submitting;const data=await social("leaders",scope);if(!current())return;
   status.textContent=data.rows.length?"Top 10 · Best accuracy per player":"No scores yet. Play to set the first one.";
   data.rows.forEach((r,i)=>{const n=makeNode("b",pct(r.accuracy)+(r.historical?" *":""),"ns-num");
    body.append(box("ns-row ns-score",makeNode("b",String(i+1).padStart(2,"0"),"ns-rank"),playerLink(r),n))});
   if(data.rows.some(r=>r.historical))body.append(note("* Saved before timing checks were added."));
   return;
  }
 }
 let sort="recent",page=0,request=0;
 const feed=box("ns-feed"),controls=box("ns-actions");
 if(!user||mine){
  if(arcadeAccount){
   const input=makeNode("textarea");input.maxLength=360;input.rows=2;input.placeholder=user?"Share an update…":"Add a comment…";input.setAttribute("aria-label",input.placeholder);
   const send=makeBtn(user?"Post update":"Post comment",async()=>{
    const msg=input.value.trim();if(!msg)return input.focus();send.disabled=true;
    try{await social("post",{...scope,body:msg});input.value="";sort="recent";page=0;await list()}catch(e){alert(e.message)}finally{send.disabled=false}
   },"on");
   body.append(box("ns-post",input,box("ns-actions",send,note("360 characters max"))));
  }else body.append(makeBtn("Sign in to comment",()=>{dialog.close();openArcadeAccount()}));
 }
 const choose=value=>()=>{sort=value;page=0;list()};
 const recent=makeBtn("Recent",choose("recent")),top=makeBtn("Most upvoted",choose("top"));
 controls.append(recent,top);body.append(controls,feed);
 async function list(){
  const id=++request;
  recent.classList.toggle("on",sort==="recent");top.classList.toggle("on",sort==="top");
  feed.replaceChildren(note("Loading…"));
  try{
   const {rows}=await social("comments",{...scope,page,sort});if(!current()||id!==request)return;
   if(!rows.length&&page){page--;return list()}
   feed.replaceChildren();
   if(!rows.length)feed.append(note(user?"No posts yet.":"No comments yet."));
   for(const r of rows.slice(0,10)){
    const date=makeNode("time",new Date(r.created).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}));
    const up=makeBtn("",()=>vote(1)),down=makeBtn("",()=>vote(-1));
    function counts(){
     for(const [b,num,v] of [[up,r.ups,1],[down,r.downs,-1]]){
      b.classList.add("ns-vote");b.replaceChildren(glyph(false,v===-1),String(num));b.setAttribute("aria-label",(v===1?"Upvote ":"Downvote ")+num);
      b.classList.toggle("on",r.vote===v);b.setAttribute("aria-pressed",String(r.vote===v));
     }
    }
    async function vote(v){
     if(!arcadeAccount){dialog.close();openArcadeAccount();return}
     up.disabled=down.disabled=true;
     try{Object.assign(r,await social("vote",{...scope,id:r.id,vote:r.vote===v?0:v}));counts()}
     catch(e){alert(e.message)}finally{up.disabled=down.disabled=false}
    }
    counts();const actions=box("ns-actions",up,down);
    if(arcadeAccount?.username===r.username)actions.append(makeBtn("Delete",async()=>{
     if(!confirm("Delete your post?"))return;
     try{await social("delete",{...scope,id:r.id});await list()}catch(e){alert(e.message)}
    }));
    feed.append(box("ns-post",box("ns-actions",user?badged(makeNode("b","@"+r.username,"grow"),r.developer):playerLink(r),date),makeNode("p",r.body),actions));
   }
   const nav=box("ns-actions");
   for(const dir of [-1,1])if(dir===1?rows.length>10:page>0)nav.append(makeBtn(dir===1?"Next →":"← Previous",()=>{page+=dir;list();controls.scrollIntoView({block:"center"})}));
   feed.append(nav);
  }catch(e){feed.replaceChildren(note(e.message),makeBtn("Retry",list))}
 }
 await list();
 }catch(e){if(current())body.replaceChildren(note(e.message),makeBtn("Retry",retry))}
}

let haveCommunity=false;
let officialWarning="";
const listWarning="Community songs could not load. Use Refresh to retry.";
async function loadCommunity(signal){
 const cfg=window.SHATTER_CONFIG;
 const get=path=>fetch(cfg.url+"/rest/v1/"+path,{signal,cache:"no-store",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key}});
 let order=null;
 try{
  const response=await get("arcade_rating_order?select=ratings,colors&id=eq.1");
  if(response.ok)order=(await response.json())[0]||{};
 }catch(e){if(signal?.aborted)throw e;console.warn("Rating order unavailable",e)}
 const fields=haveCommunity?"id,chart_revision,title,difficulty,verified_top_level,verified_by,key_count,duration,scroll_speed,creator,player_id,created_at,play_count,object_path":"*";
 const r=await get("arcade_community?select="+fields+"&published=eq.true&order=created_at.desc&limit=60");
 if(!r.ok)throw Error("Community songs could not load.");
 const rows=await r.json();
 if(!Array.isArray(rows))throw Error("Invalid community list.");
if(sharedCommunityId&&!rows.some(row=>row.id===sharedCommunityId)){
 try{
  const shared=await get("arcade_community?select=*&published=eq.true&id=eq."+encodeURIComponent(sharedCommunityId)+"&limit=1");
  if(!shared.ok)throw Error("Shared level could not load.");
  const extra=await shared.json();if(Array.isArray(extra))rows.push(...extra.filter(row=>row.id===sharedCommunityId));
 }catch(e){if(signal)throw e;console.warn("Shared community level unavailable",e);}
}
if(haveCommunity){
 const changed=[];
 for(const row of rows){
  if(row.notes)continue;
  const i=levels.findIndex(l=>l.rowId==="community:"+row.id&&l.revision===row.chart_revision);
  const cached=published.get(i)?.chart;
  if(cached){row.notes=cached.notes;row.kicks=cached.kicks}else changed.push(row.id);
 }
 if(changed.length){
  const update=await get("arcade_community?select=*&published=eq.true&id=in.("+changed.join(",")+")");
  if(!update.ok)throw Error("Could not refresh changed charts.");
  for(const newer of await update.json())Object.assign(rows.find(r=>r.id===newer.id),newer);
 }
}
// Apply the palette and level changes together, only if this view is still current.
if(signal?.aborted)throw Error("Refresh cancelled.");
if(order){
 if(Array.isArray(order.ratings))communityRatingOrder=order.ratings;
 for(const key of Object.keys(difficultyColors))delete difficultyColors[key];
 Object.assign(difficultyColors,defaultPalette);
 for(const [name,color] of Object.entries(order.colors||{}))if(/^#[0-9a-f]{6}$/i.test(color))difficultyColors[name]=color;
}
haveCommunity=true;
const visible=new Set(rows.map(row=>"community:"+row.id));for(const l of levels)if(l.community)l.removed=!visible.has(l.rowId);for(const row of rows){const id="community:"+row.id;if(!/^[0-9a-f-]{36}$/i.test(row.id)||row.object_path!==row.id+".mp3"||![1,2,3,4].includes(row.key_count)||!Number.isFinite(row.duration)||row.duration<8||row.duration>240||!Array.isArray(row.notes)||row.notes.length<8||row.notes.length>3000||!Array.isArray(row.kicks)||!row.kicks.length||row.notes.some(n=>!Number.isFinite(n.t)||n.t<0||n.t>=row.duration||!Number.isInteger(n.l)||n.l<0||n.l>=row.key_count)||row.kicks.some(t=>!Number.isFinite(t)||t<0||t>=row.duration))continue;const existing=levels.findIndex(l=>l.rowId===id);const speed=Number.isFinite(row.scroll_speed)?clamp(row.scroll_speed,.75,2.5):1,revision=Number.isInteger(row.chart_revision)?row.chart_revision:1,chartId=revision===1?id:id+":r"+revision;if(existing>=0){levels[existing].removed=false;levels[existing].createdAt=row.created_at;levels[existing].title=row.title;published.get(existing).name=row.title;levels[existing].verified_by=row.verified_top_level?row.verified_by:"";levels[existing].difficulty=row.difficulty||"N/A";levels[existing].scrollSpeed=speed;levels[existing].revision=revision;levels[existing].creator=row.creator||"Anonymous";levels[existing].playerId=row.player_id||null;levels[existing].playCount=Math.max(levels[existing].playCount||0,Number(row.play_count)||0);const track=published.get(existing);if(track.chart.id!==chartId)track.chart={...track.chart,id:chartId,notes:row.notes.slice().sort((a,b)=>a.t-b.t||a.l-b.l),kicks:row.kicks.slice().sort((a,b)=>a-b)};continue;}const i=levels.length;levels.push({rowId:id,verified_by:row.verified_top_level?row.verified_by:"",community:true,createdAt:row.created_at,creator:row.creator||"Anonymous",playerId:row.player_id||null,playCount:Math.max(0,Number(row.play_count)||0),title:row.title,difficulty:row.difficulty||"N/A",keyCount:row.key_count,scrollSpeed:speed,revision,bpm:176,bars:32,win:.065,pass:.80,accent:"#dcdcdc",song:""});published.set(i,{community:true,name:row.title,url:cfg.url+"/storage/v1/object/authenticated/arcade-community/"+row.object_path,chart:{source:"published",id:chartId,notes:row.notes.slice().sort((a,b)=>a.t-b.t||a.l-b.l),kicks:row.kicks.slice().sort((a,b)=>a-b),duration:row.duration,beat:.5,music:[]}});}saved.unlocked=levels.length-1;}
function wireSpeedSlider(input,output,reset){const update=()=>{output.textContent=Number(input.value).toFixed(2)+"×";input.setAttribute("aria-valuetext",output.textContent);};input.oninput=update;reset.onclick=()=>{input.value="1";update();};update();}
function getCommunityEditCode(id){try{return localStorage.getItem("9lives-community-edit:"+id)||"";}catch{return "";}}
function rememberCommunityEditCode(id,code){try{localStorage.setItem("9lives-community-edit:"+id,code);return true;}catch{return false;}}
async function communityManage(data){const cfg=window.SHATTER_CONFIG,r=await fetch(cfg.url+"/functions/v1/arcade-community-upload",{method:"POST",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key,"Content-Type":"application/json"},body:JSON.stringify({...data,player_token:cloudToken})});const result=await r.json();if(!r.ok||result.error)throw Error(result.error||"Could not manage level.");return result;}
async function claimOlderLevel(i){if(loading||!accountRequired())return;const l=levels[i];if(!l?.community||l.playerId||l.removed)return;const code=prompt("Link this older level to @"+arcadeAccount.username+". Enter the private recovery code.",getCommunityEditCode(l.rowId));if(code===null)return;if(!/^[0-9a-f]{64}$/.test(code.trim().toLowerCase())){alert("A valid recovery code is required. Ask an admin if you need one.");return;}loading=true;refresh();try{const result=await communityManage({action:"claim",id:l.rowId.slice(10),edit_code:code.trim().toLowerCase()});if(result.player_id!==arcadeAccount.id)throw Error("Ownership could not be verified.");l.playerId=result.player_id;l.creator=result.creator;}catch(e){alert(e.message);}finally{loading=false;menu();}}
function openCommunitySpeedEditor(i){
 if(loading||!accountRequired()||!ownsLevel(levels[i]))return;
 if(editorCleanup)editorCleanup();
 const l=levels[i],root=el.editor;mode="creator";run=null;
 root.innerHTML='<div class="na-kicker">COMMUNITY / EDIT LEVEL</div><h3 data-e="title"></h3><p>Changing notes resets the rating for review.</p><div class="na-create-fields"><label>Level name<input data-e="name" maxlength="100" required></label><label>Note scroll speed — <output data-e="speedValue">1.00×</output><input data-e="speed" type="range" min="0.75" max="2.5" step="0.05" value="1"></label><button data-e="reset" type="button">Reset speed to 1×</button></div><details data-e="recovery"><summary>Recovery / transfer to another device</summary><label>Creator recovery code<input data-e="code" type="password" autocomplete="off" spellcheck="false" maxlength="64" placeholder="Paste your recovery code"></label><div class="na-create-actions"><button data-e="copy" type="button">Copy recovery code</button><button data-e="show" type="button">Show code</button></div></details><h4>Chart editor</h4><audio data-e="audio" controls preload="metadata"></audio><div class="na-create-actions"><button data-e="record" type="button">Play &amp; record</button><button data-e="pause" type="button">Pause</button><button data-e="clear" type="button">Clear notes</button><button data-e="restore" type="button">Restore saved notes</button></div><div data-e="pads" class="na-create-actions"></div><p data-e="count"></p><div class="na-create-actions"><button data-e="prev" type="button">Previous notes</button><button data-e="next" type="button">Next notes</button></div><div data-e="list" class="na-create-list"></div><div data-e="captcha" hidden></div><p data-e="status" role="status"></p><div class="na-create-actions"><button data-e="save" class="na-primary" type="button">Save changes</button><button data-e="back" type="button">Back to community</button><button data-e="delete" class="na-delete-level" type="button">Delete level</button></div>';
 const x={};root.querySelectorAll("[data-e]").forEach(n=>x[n.dataset.e]=n);
 x.title.textContent=stageTitle(i);x.name.value=stageTitle(i);x.speed.value=String(l.scrollSpeed||1);x.code.value=getCommunityEditCode(l.rowId);wireSpeedSlider(x.speed,x.speedValue,x.reset);x.recovery.open=!l.playerId&&!x.code.value;x.recovery.hidden=!!l.playerId;let busy=false,dead=false,recording=false,audioUrl="",page=0;let base=structuredClone(chart(i).notes),notes=structuredClone(base);const duration=chart(i).duration;const sorted=()=>studio.pack();const changed=()=>JSON.stringify(sorted())!==JSON.stringify(base);
 x.status.textContent=l.playerId===arcadeAccount.id?"Signed in as the creator. Edit freely.":l.playerId?"Only @"+l.creator+" can edit this level.":x.code.value?"Your creator access is saved on this device. Just move the slider and save.":"This device does not have creator access. Paste your recovery code below, or ask an admin to restore access for an older level.";
 x.show.onclick=()=>{x.code.type=x.code.type==="password"?"text":"password";x.show.textContent=x.code.type==="password"?"Show code":"Hide code";};
 x.copy.onclick=async()=>{if(!x.code.value)return;try{await navigator.clipboard.writeText(x.code.value);x.status.textContent="Private edit code copied.";}catch{x.code.type="text";x.code.select();x.status.textContent="Copy the selected code manually."; }};
 const renderNotes=()=>{x.count.textContent=notes.length+" / 3000 notes"+(recording?" · Recording":changed()?" · Unsaved chart changes":"");studio.render()};
 x.chartDuration=duration;const studio=chartStudio(x,()=>notes,()=>l.keyCount,renderNotes,()=>busy||dead,base);
 x.prev.hidden=x.next.hidden=true;studio.pads();
 const pause=()=>{recording=false;x.audio.pause();renderNotes();};
 x.clear.onclick=()=>{if(!busy&&confirm("Clear all notes in this draft?")){pause();studio.remember();notes=[];studio.setEvents([]);page=0;renderNotes();}};x.restore.onclick=()=>{if(!busy){pause();studio.remember();notes=structuredClone(base);studio.setEvents(base);page=0;renderNotes();}};
 x.audio.onplay=()=>{recording=true;renderNotes()};x.audio.onpause=()=>{recording=false;if(!dead)renderNotes();};x.audio.onended=x.audio.onpause;
 const audioReady=(async()=>{try{const track=published.get(i),blob=await getArcadeAudio(track.url,true);if(dead)return false;audioUrl=URL.createObjectURL(blob);x.audio.src=audioUrl;return true;}catch{if(!dead)x.status.textContent="Audio could not load. You can still edit note times manually.";return false;}})();
 x.record.onclick=async()=>{if(busy||!await audioReady||dead)return;try{if(x.audio.ended)x.audio.currentTime=0;await x.audio.play();recording=true;renderNotes();}catch{x.status.textContent="Audio playback failed.";}};x.pause.onclick=pause;
 const check=submissionCaptcha(x.captcha,msg=>x.status.textContent=msg,"chart_edit");
 editorCleanup=()=>{dead=true;check.dispose();recording=false;x.audio.pause();studio.dispose();if(audioUrl)URL.revokeObjectURL(audioUrl);root.replaceChildren();};renderNotes();
 x.back.onclick=()=>{if(busy)return;if((changed()||x.name.value.trim()!==stageTitle(i)||Number(x.speed.value)!==(l.scrollSpeed||1))&&!confirm("Discard unsaved changes?"))return;editorCleanup();editorCleanup=null;menu();};
 x.save.onclick=async()=>{if(busy)return;const speed=Number(x.speed.value),code=x.code.value.trim().toLowerCase(),title=x.name.value.trim();if(!title||title.length>100){x.status.textContent="Enter a level name of 1–100 characters.";return;}if(!x.speed.value||!Number.isFinite(speed)||speed<.75||speed>2.5||(!l.playerId&&!/^[0-9a-f]{64}$/.test(code))){x.status.textContent="Creator access is required. Open Recovery and paste your code; no level ID is needed.";return;}
 pause();const edited=changed();if(edited&&(notes.length<8||notes.length>3000)){x.status.textContent="Keep 8–3000 notes.";return;}if(edited){const warning=studio.warning(duration);if(warning){x.status.textContent=warning;return;}}if(edited&&!confirm("Save the new chart? Its difficulty will return to N/A and previous scores will no longer apply."))return;busy=true;loading=true;refresh();for(const b of root.querySelectorAll("button,input,select"))b.disabled=true;
 try{const captcha=edited?await check.verify():undefined;if(dead)return;const cfg=window.SHATTER_CONFIG,r=await fetch(cfg.url+"/functions/v1/arcade-community-upload",{method:"POST",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key,"Content-Type":"application/json"},body:JSON.stringify({captcha,id:l.rowId.slice(10),edit_code:code,player_token:cloudToken,title,scroll_speed:speed,...(edited?{notes:sorted(),chart_revision:l.revision||1}:{})})});const result=await r.json();if(!r.ok||result.id!==l.rowId.slice(10)||result.scroll_speed!==speed)throw Error(result.error||"Speed could not be saved.");l.scrollSpeed=speed;l.title=result.title||title;published.get(i).name=l.title;x.title.textContent=l.title;x.name.value=l.title;l.playerId=result.player_id||l.playerId;l.creator=result.creator||l.creator;x.recovery.hidden=!!l.playerId;if(edited||result.chart_revision!==l.revision){if(!Number.isInteger(result.chart_revision)||!Array.isArray(result.notes)||!Array.isArray(result.kicks))throw Error("Chart save could not be verified. Reopen the editor.");l.revision=result.chart_revision;l.verified_by="";l.difficulty=result.difficulty;const track=published.get(i);track.chart={...track.chart,id:l.revision===1?l.rowId:l.rowId+":r"+l.revision,notes:result.notes,kicks:result.kicks};base=structuredClone(result.notes);notes=structuredClone(base);studio.setEvents(base);if(saved.resume?.levelId===l.rowId&&saved.resume.chartId!==track.chart.id){saved.resume=null;save();}}const stored=!!l.playerId||rememberCommunityEditCode(l.rowId,code);x.recovery.open=!stored;x.status.textContent=(edited?"Chart saved! Difficulty: "+l.difficulty+" — awaiting admin re-rating. ":"Saved! Everyone will play at "+speed.toFixed(2)+"×. ")+(stored?"":"Copy your recovery code; browser storage is unavailable.");}
 catch(e){x.status.textContent=e.message||"Could not save changes.";}finally{busy=false;loading=false;for(const b of root.querySelectorAll("button,input,select"))b.disabled=false;renderNotes();refresh();}};
 x.delete.onclick=async()=>{if(busy||!ownsLevel(l))return;if(!confirm("Permanently delete "+stageTitle(i)+" and its audio? This cannot be undone."))return;pause();busy=true;loading=true;for(const b of root.querySelectorAll("button,input,select"))b.disabled=true;try{const result=await communityManage({action:"delete",id:l.rowId.slice(10)});if(!result.deleted||result.id!==l.rowId.slice(10))throw Error("Delete could not be verified.");l.removed=true;if(saved.resume?.levelId===l.rowId){saved.resume=null;save();}editorCleanup();editorCleanup=null;chosen=collectionIndices()[0]??0;loading=false;menu();showList();}catch(e){x.status.textContent=e.message||"Delete failed."; }finally{busy=false;loading=false;if(!dead){for(const b of root.querySelectorAll("button,input,select"))b.disabled=false;renderNotes();refresh();}}};
 refresh();fitOnScreen();
}
async function draftRequest(action,draft=null,chart=null,file=null){
 const cfg=window.SHATTER_CONFIG,token=cloudToken,form=new FormData();
 form.append("action",action);form.append("player_token",token);
 if(draft){form.append("id",draft.id);form.append("revision",String(draft.revision))}
 if(chart)form.append("chart",JSON.stringify(chart));
 if(file)form.append("audio",file,"draft.mp3");
 const r=await fetch(cfg.url+"/functions/v1/arcade-drafts",{method:"POST",cache:"no-store",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key},body:form});
 if(token!==cloudToken)throw Error("Account changed. Reopen My drafts.");
 if(r.ok&&action==="open"){
  const payload=await r.formData(),audio=payload.get("audio"),draft=JSON.parse(payload.get("draft"));
  if(!draft||!audio?.size||audio.size!==draft.audio_bytes)throw Error("Could not download the song. Try again.");
  return {audio,draft};
 }
 const result=await r.json().catch(()=>({error:"Could not reach My drafts. Try again."}));
 if(!r.ok||result.error)throw Error(result.error||"Could not access My drafts.");
 return result;
}
function openDraftList(){
 if(loading||preview||!accountRequired())return;
 if(editorCleanup)editorCleanup();
 mode="creator";run=null;
 const root=el.editor;
 let dead=false,working=false;
 root.innerHTML='<div class="na-kicker">CHART STUDIO / PRIVATE</div><h3>My drafts</h3><p>Only you can open and playtest these levels. Publish from the editor when you’re ready.</p><div class="na-create-actions"><button type="button" class="na-primary" data-new>New draft</button><button type="button" data-back>Back to community</button></div><p role="status" data-notice></p><div class="na-draft-list"></div>';
 const list=root.querySelector(".na-draft-list"),notice=root.querySelector("[data-notice]");
 editorCleanup=()=>{dead=true;root.replaceChildren()};
 root.querySelector("[data-new]").onclick=()=>openCreator();
 root.querySelector("[data-back]").onclick=()=>{editorCleanup();editorCleanup=null;menu()};
 refresh();fitOnScreen();root.scrollTop=0;
 async function operate(label,task){
  if(working||dead)return;
  working=true;list.inert=true;notice.textContent=label;
  try{await task()}catch(e){if(!dead)notice.textContent=e.message||"Try reopening My drafts."}
  finally{working=false;list.inert=false}
 }
 async function loadList(){
  const {drafts}=await draftRequest("list");
  if(dead)return;
  notice.textContent=drafts.length?drafts.length+" of 10 drafts · Most recent first":"No drafts yet. Choose New draft, add your audio and press Save draft.";
  list.replaceChildren();
  for(const d of drafts){
   const row=makeNode("section",null,"na-draft-row"),info=makeNode("div");
   const open=makeNode("button","Open draft","na-primary"),remove=makeNode("button","Delete");
   open.type=remove.type="button";
   info.append(makeNode("strong",d.title),makeNode("small",d.key_count+(d.key_count===1?" key":" keys")+" · "+d.scroll_speed+"× · "+new Date(d.updated_at).toLocaleString()));
   open.onclick=()=>operate("Opening draft…",async()=>{const item=await draftRequest("open",d);if(!dead)openCreator(item)});
   remove.onclick=()=>{if(confirm("Delete “"+d.title+"” and its private audio? This cannot be undone."))return operate("Deleting…",async()=>{await draftRequest("delete",d);if(!dead)await loadList()})};
   row.append(info,open,remove);list.append(row);
  }
 }
 return operate("Loading private drafts…",loadList);
}
function returnToEditor(){
 if(!preview)return;
 const {scroll,redraw}=preview;
 stopAudio();preview=null;run=null;mode="creator";fx=[];
 el.overlay.hidden=true;refresh();redraw();fitOnScreen();el.editor.scrollTop=scroll;
}
async function playtestRun(resume){
 const item=preview;
 if(!item||loading)return;
 try{
  if(audio.state!=="running")await ensureAudio();
  if(preview!==item)return;
  startChartRun(item.chart,resume?run:null,resume);
 }catch(e){returnToEditor();item.status(e.message||"Playtest could not start.")}
}
function previewCard(finished){
 const value=accuracyText(accuracy(run,run.chart.notes.length));
 stopAudio();mode=finished?"result":"paused";refresh();
 setCard("Private playtest",finished?"Playtest complete":"Paused","Only you can see this run. Scores won’t be saved.",
  [...(finished?[]:[["Resume",()=>playtestRun(true),true]]),["Back to editor",returnToEditor,finished],[finished?"Retry":"Restart",()=>playtestRun(false)]],
  finished?[["Accuracy",value],["Perfect",run.perfect],["Miss",run.miss]]:null);
 draw(finished?run.chart.duration:run.offset);
}
function openCreator(initial=null){if(loading||preview)return;if(!accountRequired())return;if(editorCleanup)editorCleanup();mode="creator";run=null;const root=el.editor;root.innerHTML='<div class="na-kicker">Chart studio</div><h3 data-c="heading">Create your song</h3><p>Add audio, record the notes and playtest privately before publishing.</p><div class="na-create-fields"><label>Song title<input data-c="title" maxlength="100" placeholder="Track name"></label><label>Creator<input data-c="creator" readonly></label><label>Number of keys<select data-c="count"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label><div class="nst-speed"><label for="chart-speed">Scroll speed</label><output data-c="speedValue" for="chart-speed">1.00×</output><input id="chart-speed" data-c="speed" type="range" min="0.75" max="2.5" step="0.05" value="1"><button data-c="resetSpeed" type="button" aria-label="Reset speed to 1×">Reset</button></div><label class="nst-file"><span>Audio file</span><small>MP3 up to 6 MB or WAV up to 200 MB · 8–240 seconds</small><input data-c="file" type="file" accept=".mp3,.wav,audio/mpeg,audio/wav,audio/x-wav"></label></div><audio data-c="audio" controls preload="metadata"></audio><div class="na-create-actions"><button data-c="record" type="button">Play &amp; record</button><button data-c="pause" type="button">Pause</button><button data-c="undo" type="button">Undo last note</button><button data-c="clear" type="button">Clear chart</button></div><div data-c="pads" class="na-create-actions"></div><div class="na-private-controls"><div class="na-create-actions"><button class="na-primary" data-c="saveDraft" type="button">Save draft</button><button data-c="test" type="button">Playtest</button></div><p data-c="privateInfo"></p></div><p data-c="status" role="status"></p><p data-c="stats">0 notes</p><div data-c="list" class="na-create-list"></div><details data-c="publishPanel" class="na-publish"><summary>Publish to Community</summary><p>Everyone will be able to see and play your song.</p><label class="na-create-rights"><input data-c="rights" type="checkbox"> I own this audio or have permission to publish it publicly.</label><div data-c="captcha"></div><div class="na-create-actions"><button class="na-primary" data-c="upload" type="button">Publish publicly</button></div></details><div class="na-create-actions"><button data-c="back" type="button">Back to community</button></div>';const x={};root.querySelectorAll("[data-c]").forEach(n=>x[n.dataset.c]=n);x.creator.value=arcadeAccount.username;wireSpeedSlider(x.speed,x.speedValue,x.resetSpeed);let file=null,url="",notes=[],recording=false,busy=false,dead=false;const status=t=>{x.status.textContent=t;if(t&&!dead)x.status.scrollIntoView({block:"nearest",behavior:"auto"});};const count=()=>Number(x.count.value);const drawNotes=()=>{x.stats.textContent=notes.length+" / 3000 notes · "+(Number.isFinite(x.audio.duration)?x.audio.duration.toFixed(1)+" seconds":"Choose audio");studio.render()};
 const studio=chartStudio(x,()=>notes,count,drawNotes,()=>busy||dead||!!preview);
 const pads=studio.pads,pause=()=>{recording=false;x.audio.pause();x.count.disabled=busy;drawNotes()};
 x.file.onchange=async()=>{
 const input=x.file.files[0];if(!input||busy||dead||current||converting)return;
 if(file&&!confirm("Replace the audio and clear this chart?")){x.file.value="";return}
 buffer=null;
 pause();if(url)URL.revokeObjectURL(url);
 file=null;notes=[];studio.setEvents([]);studio.clearHistory();x.audio.removeAttribute("src");x.audio.load();
 if(/\.wav$/i.test(input.name)){
   converting=true;x.file.disabled=true;status("Converting WAV to MP3…");
   try{const converted=await (await import("/assets/wav-import.js")).importWav(input);if(dead)return;file=converted;}
   catch(e){status(e.message);return;}finally{converting=false;x.file.disabled=false;x.file.value="";}
 }else if(/\.mp3$/i.test(input.name)&&input.size<=6291456)file=input;
 else return status("Choose an MP3 up to 6 MB or WAV up to 200 MB.");
 url=URL.createObjectURL(file);x.audio.src=url;if(!x.title.value)x.title.value=file.name.replace(/\.mp3$/i,"").slice(0,100);x.status.textContent="Ready to record.";drawNotes();x.record.scrollIntoView({block:"nearest",inline:"nearest"});};
 x.audio.onloadedmetadata=drawNotes;
 x.audio.onended=pause;
 x.audio.onpause=()=>{
  recording=false;x.count.disabled=busy;
  if(dead)return;
  if(x.status.textContent.startsWith("Recording —"))x.status.textContent="Paused.";
  drawNotes();
 };
 x.audio.onplay=()=>{
  if(busy||dead||preview){x.audio.pause();return}
  recording=true;x.count.disabled=true;
  x.status.textContent="Recording — use your assigned keys or tap the pads.";
  drawNotes();
 };
 x.count.onchange=()=>{if(notes.some(n=>n.l>=count()||n.path?.some(p=>p.l>=count()))){x.count.value=String(Math.max(...notes.flatMap(n=>[n.l,...(n.path||[]).map(p=>p.l)]))+1);status("Move notes and checkpoints before removing their lanes.");}pads();drawNotes();};
 x.record.onclick=async()=>{
  if(!file)return status("Select audio first.");
  if(busy||dead||!x.audio.paused)return;
  try{if(x.audio.ended)x.audio.currentTime=0;await x.audio.play()}
  catch{if(!dead)status("Audio playback failed.")}
 };
 x.pause.onclick=pause;
 x.undo.onclick=()=>{if(!recording&&!busy){studio.remember();notes.pop();drawNotes();}};x.clear.onclick=()=>{if(!recording&&!busy&&confirm("Clear this chart?")){studio.remember();notes=[];studio.setEvents([]);drawNotes();}};const verification=submissionCaptcha(x.captcha,status,"chart_upload");
 let current=initial?.draft||null,baseline="",buffer=null,converting=false;
 const data=()=>{
  const ns=studio.pack();
  if(ns.length)delete ns[0].events;
  return {title:x.title.value.trim()||"Untitled",key_count:count(),scroll_speed:Number(x.speed.value),notes:ns,events:studio.getEvents()};
 };
 const stamp=()=>JSON.stringify(data());
 const changed=()=>!!file&&(!current||baseline!==stamp());
 const preventLoss=e=>{if(!dead&&changed()){e.preventDefault();e.returnValue=""}};
 window.addEventListener("beforeunload",preventLoss);
 editorGuard=()=>!busy&&(!changed()||confirm("Leave without saving your latest changes?"));
 const showDraft=()=>{
  x.heading.textContent=current?"Edit private draft":"Create your song";x.file.parentElement.hidden=!!current;
  x.privateInfo.textContent=current?"Private draft · Only you can playtest it. Publishing moves it to Community.":"Only you can open saved drafts. Playtest your current edits anytime.";
 };
 if(current){
  file=initial.audio;url=URL.createObjectURL(file);
  x.title.value=current.title;x.count.value=String(current.key_count);
  x.speed.value=String(current.scroll_speed);x.speed.oninput();
  notes=structuredClone(current.chart.notes);studio.setEvents([{events:current.chart.events}]);studio.clearHistory();
  x.audio.src=url;baseline=stamp();
 }
 showDraft();
 const perform=async(test)=>{
  if(busy||dead||preview)return;
  if(converting)return status("Wait for the WAV conversion to finish.");
  pause();
  const duration=x.audio.duration;
  if(!file||!Number.isFinite(duration)||duration<=0||duration>240)return status("Choose audio up to 240 seconds and wait for it to load.");
  const payload=data();
  if(!Number.isFinite(payload.scroll_speed)||payload.scroll_speed<.75||payload.scroll_speed>2.5)return status("Choose a valid scroll speed.");
  const scroll=root.scrollTop;
  busy=loading=true;root.inert=true;refresh();
  try{
   if(test){
    if(!notes.some(n=>n.kind!=="mine"))return status("Record at least one playable note to playtest.");
    const ns=chartRules(studio.pack(),count(),duration,true);
    const warning=noteWarning(ns);if(warning)return status(warning);
    status("Preparing playtest…");
    await ensureAudio();
    if(!buffer)buffer=await audio.decodeAudioData(await file.arrayBuffer());
    if(dead)return;
    const kicks=[];
    for(const n of ns)if(!kicks.length||n.t-kicks[kicks.length-1]>=.055)kicks.push(n.t);
    preview={scroll,buffer,status,redraw:drawNotes,level:{title:payload.title,keyCount:count(),scrollSpeed:payload.scroll_speed,win:.065,pass:.80,accent:"#fff",song:"",community:true},
     chart:{id:"draft",source:"draft",duration,notes:ns,kicks,beat:.5,music:[]}};
    x.status.textContent=changed()?"Save draft to keep your edits.":"Your private draft is up to date.";
   }else{
    status("Saving privately…");
    const result=await draftRequest(current?"save":"create",current,{...payload,duration},current?null:file);
    if(dead)return;
    current=result.draft;x.title.value=current.title;baseline=stamp();showDraft();
    status("Draft saved privately. Find it in Community → My drafts.");
   }
  }catch(e){if(!dead)status(e.message||"Unable to finish. Your changes are still in the editor.")}
  finally{
   busy=loading=false;root.inert=false;
   if(!dead){x.count.disabled=false;refresh();if(preview)await playtestRun(false);else drawNotes()}
  }
 };
 x.saveDraft.onclick=()=>perform(false);
 x.test.onclick=()=>perform(true);
 x.publishPanel.ontoggle=()=>{if(x.publishPanel.open&&!dead)void verification.mount()};

 editorCleanup=()=>{dead=true;editorGuard=null;window.removeEventListener("beforeunload",preventLoss);buffer=null;pause();studio.dispose();verification.dispose();if(url)URL.revokeObjectURL(url);root.replaceChildren();};x.back.onclick=()=>{if(!editorGuard())return;editorCleanup();editorCleanup=null;menu();};x.upload.onclick=async()=>{if(busy||dead||preview||converting)return;pause();const duration=x.audio.duration,title=x.title.value.trim(),speed=Number(x.speed.value);if(!x.speed.value||!Number.isFinite(speed)||speed<.75||speed>2.5)return status("Choose a scroll speed between 0.75 and 2.50.");if(!title)return status("Enter a song title.");if(!file||!Number.isFinite(duration)||duration<8||duration>240)return status("Choose an MP3 or WAV between 8 and 240 seconds.");if(notes.length<8)return status("Record at least 8 notes.");if(!x.rights.checked)return status("Confirm you have permission to share the audio.");busy=true;loading=true;refresh();for(const b of root.querySelectorAll("button,input,select"))if(!x.captcha.contains(b))b.disabled=true;try{const warning=studio.warning(duration);if(warning)return status(warning);const proof=await verification.verify();status("Publishing your song…");const form=new FormData();form.append("audio",file);form.append("captcha",proof);form.append("rights","yes");form.append("player_token",cloudToken);form.append("chart",JSON.stringify({title,creator:x.creator.value.trim(),key_count:count(),duration,notes:studio.pack(),scroll_speed:speed}));const cfg=window.SHATTER_CONFIG,r=await fetch(cfg.url+"/functions/v1/arcade-community-upload",{method:"POST",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key},body:form});const result=await r.json();if(!r.ok||!result.id){if(r.status===401){throw Error("Your sign-in expired. Return to the account screen and sign in again before publishing.");}throw Error(result.error||"Upload failed.");}if(/^[0-9a-f]{64}$/.test(result.edit_code||"")){const stored=rememberCommunityEditCode("community:"+result.id,result.edit_code);if(!stored)window.prompt("Browser storage is unavailable. Copy your private recovery code.",result.edit_code);}let kept=false;
 if(current){try{await draftRequest("delete",current)}catch{kept=true}}
 let reloadFailed=false;
 try{await loadCommunity()}catch{reloadFailed=true}
 if(kept||reloadFailed)alert("Published."+(kept?" A private draft remains. Check My drafts before deleting it.":"")+(reloadFailed?" Refresh the page to see your song.":""));const i=levels.findIndex(l=>l.rowId==="community:"+result.id);if(i>=0)chosen=i;editorCleanup();editorCleanup=null;collection="community";difficultyFilter="";el.communitySearch.value="";loading=false;if(i>=0){openCommunitySpeedEditor(i);const message=root.querySelector("[data-e=status]");if(message)message.textContent="Published under @"+arcadeAccount.username+"! You can edit your level from any device.";}else menu();}catch(e){status(e.message||"Upload failed.");}finally{busy=false;loading=false;if(!dead){for(const b of root.querySelectorAll("button,input,select"))b.disabled=false;drawNotes();refresh();}}};pads();drawNotes();refresh();root.scrollTop=0;fitOnScreen();}

(async()=>{loading=true;refresh();try{const cfg=window.SHATTER_CONFIG;try{const loadTracks=()=>fetch(cfg.url+"/rest/v1/arcade_tracks?select=*",{cache:"no-store",headers:{apikey:cfg.key,Authorization:"Bearer "+cfg.key}});
 const res=await loadTracks().catch(async err=>{if(!navigator.onLine)throw err;await new Promise(done=>setTimeout(done,450));return loadTracks()});if(!res.ok)throw Error("Official charts unavailable ("+res.status+")");if(res.ok){for(const row of (await res.json()).sort((a,b)=>a.level-b.level)){const id=row.level;if(!Number.isSafeInteger(id)||id<0||!Array.isArray(row.notes)||!Array.isArray(row.kicks)||!Number.isFinite(row.duration)||row.duration<8||row.duration>240||!(/^[0-9]+\/[a-zA-Z0-9-]+\.mp3$/.test(row.object_path))||row.object_path.split("/")[0]!==String(id))continue;const i=id<baseCount?id:levels.length,keyCount=[1,2,3,4].includes(row.key_count)?row.key_count:(id===0?1:2);const notes=row.notes.filter(n=>Number.isFinite(n.t)&&n.t>=0&&n.t<row.duration&&Number.isInteger(n.l)&&n.l>=0&&n.l<keyCount).sort((a,b)=>a.t-b.t||a.l-b.l),kicks=row.kicks.filter(t=>Number.isFinite(t)&&t>=0&&t<row.duration).sort((a,b)=>a-b);if(notes.length<8||notes.length!==row.notes.length||!kicks.length)continue;if(id>=baseCount){levels.push({title:row.title,tag:"Custom stage",bpm:176,bars:32,win:.065,pass:.80,accent:["#d9d9d9","#cbcbcb","#cecece","#d1d1d1"][id%4],hint:"Follow the notes and keep at least 80% final accuracy.",song:"",rowId:id});}levels[i].keyCount=keyCount;levels[i].scrollSpeed=Number.isFinite(row.scroll_speed)?clamp(row.scroll_speed,.75,2.5):1;levels[i].displayOrder=Number.isSafeInteger(row.display_order)?row.display_order:Number.MAX_SAFE_INTEGER;levels[i].verified_by=row.verified_top_level?row.verified_by:"";levels[i].difficulty=typeof row.difficulty==="string"&&row.difficulty.trim()?row.difficulty.trim().slice(0,32):(id<baseCount?difficultyNames[id]:"Medium");published.set(i,{name:row.title,url:cfg.url+"/storage/v1/object/public/arcade-audio/"+row.object_path,chart:{notes,kicks,music:[],duration:row.duration,beat:.5,id:"official-"+row.updated_at,source:"published"}});}}}catch(e){officialWarning="Official tracks could not load. Reload to retry."; }}catch{}finally{const entries=levels.map((l,i)=>({l,track:published.get(i)})).sort((a,b)=>(a.l.displayOrder??Number.MAX_SAFE_INTEGER)-(b.l.displayOrder??Number.MAX_SAFE_INTEGER)||a.l.rowId-b.l.rowId);levels.splice(0,levels.length,...entries.map(e=>e.l));published.clear();entries.forEach((e,i)=>{if(e.track)published.set(i,e.track);});try{await loadCommunity();}catch(e){el.status.textContent=listWarning;}await restoreArcadeAccount();saved.unlocked=levels.length-1;const restored=saved.selectedId===null||saved.selectedId===undefined?-1:levels.findIndex((l,i)=>(l.rowId??i)===saved.selectedId);chosen=restored>=0?restored:Math.max(0,levels.findIndex(l=>l.rowId===saved.selected));collection=levels[chosen].community?"community":"official";loading=false;
const sharedPlayer=new URLSearchParams(location.search).get("profile")?.toLowerCase();
if(sharedPlayer&&/^[a-z0-9_]{3,20}$/.test(sharedPlayer))openSocial({user:sharedPlayer});
if(sharedCommunityParam!==null){
 const linked=sharedCommunityId?levels.findIndex(l=>l.community&&!l.removed&&l.rowId==="community:"+sharedCommunityId):-1;
 collection="community";myLevelsOnly=false;difficultyFilter="";el.communitySearch.value="";run=null;
 if(linked>=0){chosen=linked;menu();showSong();el.levels.querySelector('[aria-current="true"]')?.scrollIntoView({block:"nearest"});fitOnScreen();}
 else{menu();el.status.textContent="This shared level is unavailable. It may have been removed, or could not load. Browse other community levels below.";}
}else if(mode==="menu")menu();else refresh();}})();

// Multiplayer matches use the same audio and immutable chart snapshot on both devices.
const duelActive=m=>m&&["pending","lobby","ready","playing"].includes(m.status);
const duelKey=i=>levels[i].community?levels[i].rowId:"official:"+levels[i].rowId;
const duelOptions=()=>levels.map((l,i)=>({l,i})).filter(({l,i})=>!l.removed&&published.has(i));
const duelAccuracy=a=>Number.isFinite(Number(a))&&a!==null&&a!==undefined?(100*Number(a)).toFixed(2)+"%":"—";
async function duelRequest(command,data={}){
 const start=Date.now(),token=cloudToken;
 const result=await accountApi({action:"battle",token,command,data:{...data,protocol:2}});
 if(token!==cloudToken)throw Error("Account changed.");
 battleOnline=Number.isFinite(result.online)?result.online:null;battleQueued=result.queued??null;battleQueue1=result.queue1||0;battleQueue2=result.queue2||0;battleQueue3=result.queue3||0;if(battleQueued)battleFormat=battleQueued;
 if(battleQueued&&!duelActive(result.match))result.match=null;
 updateBattleCounts();
 if(result.server_now){const ms=Date.parse(result.server_now);if(Number.isFinite(ms))duelClockOffset=ms-(start+Date.now())/2;}
 return result;
}
const battleFormatLabel=n=>n===4?"2v2":n===3?"1v1v1":"1v1";
function updateBattleCounts(){
 const node=el.editor.querySelector("[data-battle-online]");if(node)node.textContent=battleOnline===null?"Checking online players…":battleOnline+" player"+(battleOnline===1?"":"s")+" online";
 const q=el.editor.querySelector("[data-battle-queue]");if(q)q.textContent=battleQueued?(battleQueued===2?battleQueue1:battleQueued===3?battleQueue3:battleQueue2)+" / "+battleQueued+" players searching":"1v1: "+battleQueue1+" · 1v1v1: "+battleQueue3+" · 2v2: "+battleQueue2+" searching";
}
function duelNotice(){
 if(preview){shell.querySelector(".na-duel-toast")?.remove();return}
 const m=duelMatch,invited=m?.status==="pending"&&m.incoming,ready=m?.status==="ready"&&!m.my_ready;
 el.duelHome.classList.toggle("na-duel-alert",!!(invited||ready));
 el.duelHome.innerHTML="BATTLE <span>"+(invited?"Invitation →":ready?"Match ready →":battleQueued?"Searching…":battleOnline===null?"→":battleOnline+" online →")+"</span>";
 const key=invited?m.id+":invite":ready?m.id+":ready":"";
 if(key&&key!==battleNoticeKey&&mode!=="duelLobby"){
  battleNoticeKey=key;const banner=document.createElement("div");banner.className="na-duel-toast";banner.setAttribute("role","status");
  const label=document.createElement("span");label.textContent=invited?"You have a "+battleFormatLabel(m.format)+" invitation":"Battle found! Load the song and ready up.";
  const b=document.createElement("button");b.type="button";b.textContent="Open battle";b.onclick=playerAction(()=>{banner.remove();openDuelLobby();});banner.append(label,b);shell.querySelector(".na-duel-toast")?.remove();shell.append(banner);setTimeout(()=>banner.remove(),18000);
 }
 if(!key)shell.querySelector(".na-duel-toast")?.remove();updateBattleCounts();
}
function openDuelLobby(preselect=chosen){
 if(preview||loading||accountBusy||!accountRequired()||(editorGuard&&!editorGuard()))return;
 if(mode==="playing"&&!duelLive)pause();
 if(duelLive&&mode==="playing")return;
 if(editorCleanup){editorCleanup();editorCleanup=null;}
 mode="duelLobby";duelLobbyKey="";duelError="";refresh();renderDuelLobby(true,preselect);fitOnScreen();void pollDuel(true);
}
function renderDuelLobby(force=false,preselect=chosen){
 if(mode!=="duelLobby")return;
 const m=duelMatch&&duelMatch.id!==duelDismissed?duelMatch:null,root=el.editor;
 const signature=JSON.stringify([m?.id,m?.status,m?.players?.map(p=>[p.username,p.accepted,p.ready,p.final]),m?.result,m?.reason,duelError,duelBusy,!!duelPrepared,battleQueued,battleFormat]);
 updateBattleCounts();if(!force&&duelLobbyKey===signature)return;duelLobbyKey=signature;
 root.replaceChildren();
 const make=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x;};
 const top=make("div",undefined,"na-battle-head"),kicker=make("div","9LIVES / BATTLE","na-kicker"),online=make("span",undefined,"na-battle-online");online.dataset.battleOnline="";top.append(kicker,online);root.append(top);
 const h=make("h3"),p=make("p"),actions=make("div",undefined,"na-create-actions");root.append(h,p);
 const button=(label,fn,primary=false,parent=actions)=>{const x=make("button",label,primary?"na-primary":"");x.type="button";x.disabled=duelBusy;x.onclick=playerAction(fn);parent.append(x);return x;};
 const message=make("p",duelError,"na-duel-message");message.setAttribute("role","status");
 const songSelect=(preferred)=>{
  const context=m?m.id+":"+m.status:"new";
  const songs=duelOptions().map(({l,i})=>({key:duelKey(i),verified_by:l.verified_by,title:stageTitle(i),difficulty:stageDifficulty(i),keys:l.keyCount,community:!!l.community,creator:l.creator||""}));
  if(battlePickerContext!==context){battlePickerContext=context;battleSongSearch="";battleSong=songs.some(s=>s.key===preferred)?preferred:(songs[0]?.key||"");}
  if(!songs.some(s=>s.key===battleSong))battleSong=songs.some(s=>s.key===preferred)?preferred:(songs[0]?.key||"");
  const lab=make("div",undefined,"na-battle-song-picker"),head=make("div",undefined,"na-battle-song-head"),label=make("label","Battle song"),count=make("small"),search=make("input"),list=make("div",undefined,"na-battle-song-list"),current=make("div",undefined,"na-battle-song-current");
  search.type="search";search.id="na-battle-song-search";label.htmlFor=search.id;search.placeholder="Search songs…";search.autocomplete="off";search.spellcheck=false;search.value=battleSongSearch;search.disabled=duelBusy;
  list.setAttribute("role","group");list.setAttribute("aria-label","Available battle songs");count.setAttribute("aria-live","polite");head.append(label,count);lab.append(head,search,list,current);
  const select={get value(){return battleSong;}};
  const updateSelected=()=>{const chosenSong=songs.find(s=>s.key===battleSong);current.textContent=chosenSong?"Selected: "+chosenSong.title:"No song selected";list.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.songKey===battleSong)));};
  const filter=()=>{const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);battleSongSearch=search.value;const matching=songs.filter(s=>{const hay=(s.title+" "+s.difficulty+" "+s.keys+"K "+(s.community?"community "+s.creator:"official")).toLowerCase();return terms.every(t=>hay.includes(t));});
   count.textContent=matching.length+" / "+songs.length+" songs";list.replaceChildren();
   if(!matching.length){list.append(make("p",songs.length?"No matching songs. Try another search.":"No published songs available.","na-battle-song-empty"));}
   for(const song of matching){const row=make("button",undefined,"na-battle-song-row");row.type="button";row.dataset.songKey=song.key;row.disabled=duelBusy;const info=make("span",undefined,"na-battle-song-info");info.append(make("b",song.title),showRating(make("small"),song.difficulty,song.verified_by," · "+song.keys+"K · "+(song.community?"Community":"Official")));row.append(info,make("span","✓","na-battle-song-check"));row.onclick=()=>{battleSong=song.key;updateSelected();};list.append(row);}
   updateSelected();
  };
  search.addEventListener("input",filter);search.addEventListener("keydown",e=>{if(e.key==="Escape"&&search.value){e.preventDefault();e.stopPropagation();search.value="";filter();}});
  filter();return {lab,select};
 };
 const roster=()=>{const row=make("div",undefined,"na-battle-roster"+(m.format===3?" na-battle-ffa":""));for(const team of (m.format===3?[1,2,3]:[1,2])){const panel=make("div",undefined,"na-battle-team");panel.append(make("small",m.format===3?(team===m.my_team?"YOU":"OPPONENT"):team===m.my_team?"YOUR TEAM":"RIVAL TEAM"));for(const player of m.players||[]){if(player.team!==team)continue;const line=make("div",undefined,"na-battle-player");line.append(make("b","@"+player.username+(player.me?" (you)":"")));let status=m.status==="finished"?player.state?.forfeited?"Forfeited":duelAccuracy(player.final):m.status==="pending"?player.accepted?"Accepted":"Invited":m.status==="lobby"?"In party":player.final!=null?duelAccuracy(player.final):player.ready?"Ready":"Not ready";const value=make("span",status);if(status.endsWith("%"))value.style.color=player.final<.80?'#b91c49':'#241735';line.append(value);panel.append(line);}
 if(m.status==="finished"&&m.format!==3){const teamPlayers=(m.players||[]).filter(x=>x.team===team);if(teamPlayers.length&&teamPlayers.every(x=>x.final!=null)){const average=teamPlayers.reduce((a,x)=>a+Number(x.final),0)/teamPlayers.length,total=make("strong",duelAccuracy(average),"na-battle-final");total.style.color=average<.80?'#b91c49':'#241735';panel.append(total);}}
 row.append(panel);}root.append(row);};
 if(!m){
  h.textContent="Battle";p.textContent="Challenge friends, create a reusable party, or find opponents online.";
  const modes=make("div",undefined,"na-battle-modes");for(const n of [2,3,4]){const x=button(battleFormatLabel(n),()=>{battleFormat=n;renderDuelLobby(true);},false,modes);x.setAttribute("aria-pressed",String(battleFormat===n));x.disabled=duelBusy||!!battleQueued;}root.append(modes);
  const queue=make("div",undefined,"na-battle-queue"),queueText=make("div");queueText.dataset.battleQueue="";queue.append(make("b",battleQueued?"Searching for a battle…":"Matchmaking"),queueText);
  if(battleQueued){button("Cancel matchmaking",()=>duelCommand("unqueue",{}),false,queue);}else button("Find "+battleFormatLabel(battleFormat)+" match",()=>duelCommand("queue",{format:battleFormat}),true,queue);
  root.append(queue,make("small","Search widens after 8 seconds. Leaving two public matches within 15 minutes pauses matchmaking for 2 minutes."));
  if(!battleQueued){
   const fields=make("div",undefined,"na-create-fields na-battle-fields");
   for(let i=0;i<battleFormat-1;i++){const title=battleFormat===2?"Opponent username":battleFormat===3?"Opponent "+(i+1)+" username":i===0?"Teammate username":"Opponent "+i+" username",lab=make("label",title),input=make("input");input.type="text";input.placeholder="username";input.maxLength=21;input.autocomplete="off";input.spellcheck=false;input.value=battleDraft[i]||"";input.oninput=()=>battleDraft[i]=input.value;lab.append(input);fields.append(lab);}
   const selected=songSelect(battleSong||duelKey(preselect));fields.append(selected.lab);root.append(fields);
   const send=(kind)=>{const names=battleDraft.slice(0,battleFormat-1).map(x=>x.trim().toLowerCase().replace(/^@/,""));if(names.some(x=>!(/^[a-z0-9_]{3,20}$/).test(x))||new Set(names).size!==names.length||!selected.select.value){duelError="Enter distinct valid usernames and choose a song.";renderDuelLobby(true);return;}void duelCommand(kind,{format:battleFormat,usernames:names,level_key:selected.select.value});};
   button("Send challenge",()=>send("challenge"),true);button("Create party",()=>send("party"));
  }
  button("Back to arcade",home);
 }else if(m.status==="pending"){
  h.textContent=m.incoming?"Battle invitation":"Waiting for players";p.textContent=battleFormatLabel(m.format)+" · "+m.title+" · Invitations expire after two minutes.";roster();
  if(m.incoming){button("Accept",()=>duelCommand("accept",{id:m.id}),true);button("Decline",()=>duelCommand("decline",{id:m.id}));}else button("Cancel",()=>duelCommand("cancel",{id:m.id}));
 }else if(m.status==="lobby"){
  h.textContent="Party ready";p.textContent="Your group stays together between rounds. "+(m.leader?"Choose a song to start.":"Waiting for the party leader.");roster();
  if(m.leader){const selected=songSelect(battleSong||m.level_key);const fields=make("div",undefined,"na-create-fields");fields.append(selected.lab);root.append(fields);button("Start battle",()=>duelCommand("rematch",{id:m.id,level_key:selected.select.value}),true);}
  button("Leave party",()=>duelCommand("cancel",{id:m.id}));
 }else if(m.status==="ready"||m.status==="playing"){
  h.textContent=m.my_final!=null?"Waiting for results":m.status==="ready"?"Match found · Ready up":"Battle in progress";
  p.textContent=battleFormatLabel(m.format)+" · "+m.title+" · "+(m.format===4?"Highest average team accuracy wins.":"Highest accuracy wins.");roster();
  if(m.my_final!=null){const value=make("span",duelAccuracy(m.my_final));value.style.color=m.my_final<.80?'#b91c49':'#241735';p.replaceChildren("Your final accuracy: ",value,". Waiting for the remaining players.");}
  else if(duelFinishState){p.textContent="Submitting final accuracy…";button("Retry result submission",()=>pollDuel(true));}
  else if(m.status==="ready"&&(!m.my_ready||!duelPrepared))button("Load song & ready",()=>duelReady(m),true);
  else if(m.status==="playing"&&!duelPrepared&&!duelLive)button("Forfeit missed start",()=>duelCommand("forfeit",{id:m.id}));
  else if(m.status==="ready")p.textContent+=" · Waiting for everyone to ready up.";
  if(m.status==="ready")button("Leave battle",()=>duelCommand("cancel",{id:m.id}));else if(m.my_final===null&&!duelFinishState&&!duelLive)button("Forfeit",()=>duelCommand("forfeit",{id:m.id}));
 }else{
  h.textContent=m.status==="finished"?m.result==="win"?"YOU WIN":m.result==="loss"?"YOU LOSE":"DRAW":m.status==="declined"?"Invitation declined":m.status==="expired"?"Invitation expired":"Battle closed";
  p.textContent=m.title+(m.reason?" · "+m.reason:"");
  if(m.status==="finished"){roster();if(m.leader){const selected=songSelect(m.level_key);const fields=make("div",undefined,"na-create-fields");fields.append(selected.lab);root.append(fields);button("Play again with party",()=>duelCommand("rematch",{id:m.id,level_key:selected.select.value}),true);}else p.textContent+=" · The party leader can start another round.";
   button("Leave party",()=>duelCommand("cancel",{id:m.id}));}
  else button("New battle",()=>{duelDismissed=m.id;duelMatch=null;duelError="";renderDuelLobby(true);},true);
  button("Back to arcade",()=>{if(m.status!=="finished")duelDismissed=m.id;home();});
 }
 root.append(message,actions);updateBattleCounts();
}
async function duelCommand(command,data){
 if(duelBusy)return;duelEpoch++;duelBusy=true;duelError="";renderDuelLobby(true);
 try{const result=await duelRequest(command,data);if(command==="forfeit"&&result.match?.format===3&&duelLive){clearDuelRuntime();mode="duelLobby";refresh();}await handleDuel(result.match);}catch(e){duelError=e.message||"Could not complete the action.";}finally{duelBusy=false;renderDuelLobby(true);duelNotice();}
}
async function duelReady(m){
 if(duelBusy)return;duelEpoch++;duelBusy=true;duelError="Loading battle audio…";renderDuelLobby(true);
 try{
 await ensureAudio();const result=await duelRequest("prepare",{id:m.id}),c=result.chart;
 if(!c||!Array.isArray(c.notes)||!Array.isArray(c.kicks)||c.keys<1||c.keys>4||!Number.isFinite(c.duration))throw Error("Battle chart unavailable.");
 const cfg=window.SHATTER_CONFIG,url=cfg.url+(c.community?"/storage/v1/object/authenticated/arcade-community/":"/storage/v1/object/public/arcade-audio/")+c.object_path;
 const blob=await getArcadeAudio(url,c.community);
 const buffer=await audio.decodeAudioData(await blob.arrayBuffer());if(buffer.duration+.05<c.duration)throw Error("Audio duration mismatch.");
 duelPrepared={id:m.id,chart:{id:"duel:"+m.id,source:"published",notes:c.notes.slice().sort((a,b)=>a.t-b.t||a.l-b.l),kicks:c.kicks,duration:c.duration,beat:.5,music:[]},buffer,keys:c.keys,speed:Number.isFinite(Number(c.speed))&&Number(c.speed)>0?clamp(Number(c.speed),.75,2.5):1,community:c.community,levelKey:m.level_key,title:m.title};
 const ready=await duelRequest("ready",{id:m.id,protocol:2});duelError="";await handleDuel(ready.match);
 }catch(e){duelPrepared=null;duelError=e.message||"Could not prepare the battle.";}finally{duelBusy=false;renderDuelLobby(true);}
}
function clearDuelRuntime(){
 if(!duelLive)return;stopAudio();const i=duelLive.index,previous=duelLive.previous;published.delete(i);if(i===levels.length-1)levels.pop();else if(levels[i])levels[i].removed=true;chosen=levels[previous]?previous:0;duelLive=null;duelPrepared=null;duelFinishState=null;run=null;shell.classList.remove("na-duel-live");saved.unlocked=levels.length-1;
}
async function handleDuel(m){
 if(!m){if(!duelLive){duelMatch=null;duelPrepared=null;}duelNotice();renderDuelLobby();return;}
 if(m.id===duelDismissed&&!duelActive(m))return;
 if(duelMatch&&duelMatch.id!==m.id&&!duelActive(m))return;
 duelMatch=m;duelNotice();
 if(m.status==="playing"&&m.my_final==null&&duelPrepared?.id===m.id&&!duelLive&&mode==="duelLobby"){await launchDuel(m);}
 if(!duelActive(m)){if(duelLive){clearDuelRuntime();mode="duelLobby";refresh();}duelPrepared=null;duelFinishState=null;}
 renderDuelLobby();
}
async function launchDuel(m){
 const prepared=duelPrepared;if(!prepared||duelLive)return;
 const delay=(Date.parse(m.start_at)-(Date.now()+duelClockOffset))/1000;
 if(delay<-.9||!Number.isFinite(delay)){duelError="The shared start was missed. Forfeit and challenge again.";duelPrepared=null;renderDuelLobby(true);return;}
 if(!audio||audio.state!=="running"){duelError="Audio is suspended. Reopen the match and try again.";duelPrepared=null;renderDuelLobby(true);return;}
 const previous=chosen,index=levels.length;
 levels.push({rowId:"duel:"+m.id,sourceRow:prepared.levelKey?.startsWith("official:")?Number(prepared.levelKey.slice(9)):prepared.levelKey,removed:true,community:false,title:prepared.title,keyCount:prepared.keys,scrollSpeed:prepared.speed,win:.065,pass:.8,accent:"#dcdcdc",song:""});
 published.set(index,{name:prepared.title,buffer:prepared.buffer,chart:prepared.chart});
 chosen=index;duelLive={id:m.id,index,previous,win:.065,lastOk:Date.now(),graded:!!m.graded,events:[],acked:0,heads:new Map()};shell.classList.add("na-duel-live");const c=prepared.chart;
 run={chart:c,done:Array(c.notes.length).fill(0),offset:0,score:0,combo:0,bestCombo:0,offbeat:0,points:0,resolved:0,perfect:0,miss:0,head:0,lastSave:0,startOffset:0};fx=[];judgement={text:"",until:0,lane:0};mode="playing";el.overlay.hidden=true;refresh();fitOnScreen();
 const latency=(audio.baseLatency||0)+(audio.outputLatency||0),lead=Math.max(.08,delay-latency),offset=Math.max(0,lead+latency-delay);
 run.pace=newPace();prepareMechanics(run);setupAudio(offset,lead);lastDraw=0;draw(now());canvas.focus({preventScroll:true});
 if(prepared.community){const lv=levels.find(l=>l.rowId===prepared.levelKey);if(lv)void recordCommunityPlay(lv,cloudToken,crypto.randomUUID());}
}
function duelState(){
 if(duelLive?.graded){
  const {acked,events}=duelLive;
  return {base:acked,events:events.slice(acked,acked+64),offbeat:run.offbeat,pace:duelFinishState?run.pace:undefined};
 }
 return {resolved:run.resolved,points:run.points,offbeat:run.offbeat,done:run.done.slice()};}
function duelEnd(){if(!duelLive||!run)return;stopAudio();
 if(duelLive.graded)for(let i=0;i<run.done.length;i++)if(!run.done[i])miss(i,run.chart.duration);
 duelFinishState=true;mode="duelLobby";duelError="";refresh();renderDuelLobby(true);void pollDuel(true);}
async function duelForfeit(){if(!duelLive||!duelMatch||duelBusy)return;if(!confirm(duelMatch.format===3?"Leave this battle? Your score will be zero; the other players can continue.":"Leave this battle? The rival team will win."))return;await duelCommand("forfeit",{id:duelLive.id});}
let duelPollBusy=false;
async function pollDuel(force=false){
 if(!arcadeAccount||!cloudToken||duelBusy||duelPollBusy||disposed)return;
 const interval=duelLive?(duelLive.syncError?1250:duelFinishState?250:duelLive.events.length>duelLive.acked?500:1250):duelActive(duelMatch)||battleQueued?1400:document.hidden?30000:mode==="duelLobby"?5000:15000;if(!force&&Date.now()-duelLastPoll<interval)return;
 duelPollBusy=true;duelLastPoll=Date.now();const epoch=duelEpoch;try{
 const live=duelLive;
 const finishing=live&&duelFinishState&&(!live.graded||live.events.length-live.acked<=64);
 const command=finishing?"finish":live&&(mode==="playing"||duelFinishState)?"progress":"poll";
 const data=command==="poll"?{}:{id:live.id,state:duelState()};
 const result=await duelRequest(command,data);if(duelBusy||duelEpoch!==epoch)return;if(live&&live===duelLive&&result.match?.id===live.id){
   live.lastOk=Date.now();live.syncError=false;
   const ack=result.match.players?.find(p=>p.me)?.state?.resolved;
   if(live.graded&&Number.isInteger(ack)&&ack>=live.acked&&ack<=live.events.length)live.acked=ack;
  }
  if(command==="finish"&&result.match?.my_final!=null)duelFinishState=null;duelError="";await handleDuel(result.match);
 }catch(e){if(duelLive)duelLive.syncError=true;if(mode==="duelLobby"){duelError=e.message||"Match connection lost. Retrying…";renderDuelLobby();}}finally{duelPollBusy=false;}
}
el.duelHome.onclick=playerAction(()=>openDuelLobby());document.addEventListener("visibilitychange",()=>{if(!document.hidden&&arcadeAccount)void pollDuel(true);});
const duelTimer=setInterval(()=>{if(!section.isConnected){clearInterval(duelTimer);return;}if(!arcadeAccount){duelMatch=null;duelPrepared=null;duelAccountId="";battleOnline=null;battleQueued=null;battleNoticeKey="";duelNotice();return;}if(duelAccountId!==arcadeAccount.id){duelAccountId=arcadeAccount.id;battleOnline=null;battleQueued=null;battleNoticeKey="";duelMatch=null;duelPrepared=null;duelDismissed="";duelLocalToken="";duelLastPoll=0;}void pollDuel();},250);
window.addEventListener("online",()=>{if(duelLive)void pollDuel(true)});
function drawDuel(t){
 const H=fitCanvas(),W=boardWidth,c=run.chart,l=levels[chosen],m=duelMatch;
 beginFrame();

 const teamMode=m?.format>=3,count=teamMode?m.format:2,gap=12,pad=12;
 const vertical=["up","down"].includes(saved.scrollDirection);
 const mobile=window.innerWidth<680,rail=174;
 const fieldW=mobile?W-24:W-2*(rail+24),top=mobile?166:100,fieldH=H-top-38,x=(W-fieldW)/2;
 // Scale the entire time axis together, including hit targets and ribbons.
 const zoom=vertical?fieldH/(soloHeight()-36):fieldW/(W-36);
 const field={x:0,y:0,w:fieldW/zoom,h:fieldH/zoom};
 const geometry={field,laneW:field.w/l.keyCount,laneH:field.h/l.keyCount};
 const localAcc=run.resolved||run.offbeat?accuracy(run,run.resolved):1,other=m?.other_state||{},otherAcc=other.resolved===0&&Number(other.accuracy)===0?1:Number(other.accuracy??1),progress=clamp(t/c.duration,0,1);
 let firstVisible=0,limit=c.notes.length;
 while(firstVisible<limit){
  const mid=(firstVisible+limit)>>>1;
  if(c.notes[mid].t-t<-.18)firstVisible=mid+1;else limit=mid;
 }
 const fitName=(name,x,y,max,size,color)=>{
  ctx.font="650 "+size+"px "+uiFont;
  let n=name.length;
  while(n>1&&ctx.measureText(name.slice(0,n)+(n<name.length?"…":"")).width>max)n--;
  text(name.slice(0,n)+(n<name.length?"…":""),x,y,size,color,"left",800);
 };
 const board=(remote,done,color)=>{
  ctx.save();
  ctx.translate(x,top);ctx.scale(zoom,zoom);
  if(!remote)applyBeat(c,t,true);
  drawField(t,{...l,accent:color},c,geometry,!remote,remote,done,firstVisible);
  ctx.restore();
 };
 // The same full-size camera is used for all previews. Only their output is scaled.
 const players=m?.players?.length?m.players:[{me:true,username:arcadeAccount?.username,team:1},{username:m?.opponent,team:2,state:other}];
 const peers=players.filter(p=>!p.me);
 const mine=players.find(p=>p.me);
 const reconnect=duelLive.syncError||Date.now()-duelLive.lastOk>3500;
 rr(x,10,fieldW,80,10,"#12093094","#d7d3ff40");
 fitName("@"+(mine?.username||arcadeAccount?.username||"you"),x+16,34,fieldW*.31,mobile?26:20,"#fff");
 text(reconnect?"RECONNECTING…":"YOU",x+16,66,mobile?20:15,"#ddd","left",800);
 ctx.save();ctx.font="630 "+(mobile?40:32)+"px "+uiFont;
 ctx.fillStyle=accuracyInk(localAcc);ctx.textAlign="right";ctx.textBaseline="middle";
 ctx.fillText((100*localAcc).toFixed(2)+"%",x+fieldW-16,50,fieldW*.32);ctx.restore();
 if(t>=0)text(Math.floor(t)+" / "+Math.round(c.duration)+"s",W/2,50,mobile?25:18,"#bbb","center",800);
 board(false,run.done,"#ffffff");
 peers.forEach((player,i)=>{
  const state=player.state||{},acc=Number(player.final??(state.resolved?state.accuracy:state.forfeited?0:1)??1);
  const ally=player.team===(m?.my_team??mine?.team);
  const w=mobile?(W-24-(peers.length-1)*gap)/peers.length:rail;
  const left=mobile?pad+i*(w+gap):i%2?W-rail-pad:pad;
  const y=mobile?96:10+Math.floor(i/2)*300;
  rr(left,y,w,mobile?62:82,9,"#120930aa","#d7d3ff40");
  fitName("@"+player.username,left+10,y+(mobile?20:21),w-20,mobile?21:16,"#bbb");
  text((acc*100).toFixed(1)+"%",left+w-9,y+(mobile?46:56),mobile?23:20,accuracyInk(acc),"right",800);
  text(ally?"ALLY":"RIVAL",left+10,y+(mobile?46:56),mobile?18:13,"#aaa","left",800);
  if(mobile)return;
  ctx.save();
  ctx.translate(left,y+90);ctx.scale(w/fieldW,w/fieldW);ctx.translate(-x,-top);
  board(true,state.done,ally?"#dddddd":"#cccccc");
  ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(x,top,fieldW,fieldH);
  ctx.restore();
 });
 if(!mobile&&!teamMode){
  const cx=W-pad-rail/2;
  text("VS",cx,H/2-34,26,"#bbb","center",800);
  text(localAcc>otherAcc?"YOU LEAD":localAcc<otherAcc?"RIVAL LEADS":"TIED",cx,H/2+2,16,"#fff","center",800);

 }
 rr(pad,H-22,W-pad*2,7,3,"#e4ddff40");rr(pad,H-22,(W-pad*2)*progress,7,3,"#ffffff");
 if(t<-.55){rr(W/2-72,H/2-36,144,72,12,"#160c37dc","#ffffff42");text(Math.max(1,Math.ceil(-t)),W/2,H/2,44,"#fff","center",800);}
}
const communityRefreshTimer=setInterval(()=>{
 if(!section.isConnected){clearInterval(communityRefreshTimer);pendingLevels?.controller.abort();return}
 if(!document.hidden)void refreshCommunityLevels(false);
},60000);

refresh();raf=requestAnimationFrame(tick);
})();
