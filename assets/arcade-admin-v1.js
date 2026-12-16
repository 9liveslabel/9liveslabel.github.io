// Only playable objects occupy score slots. The first note carries the chart timeline.
function chartRules(input,keys,duration){
 const round=v=>Math.round(v*1e6)/1e6;
 const fail=(msg,t)=>{throw Error(msg+(Number.isFinite(t)?" at "+round(t)+"s.":"."))};
 const lane=l=>Number.isInteger(l)&&l>=0&&l<keys;
 const time=t=>Number.isFinite(t)&&t>=0&&round(t)<duration;
 const events=[],notes=[],slots=[],fingers=[];
 let advanced=false,steps=0;
 if(!Array.isArray(input)||input.length<8||input.length>3000)fail("Use 8–3000 notes");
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
   if(!time(a.end)||round(a.end)-t<.24-1e-8)fail("Hold for at least 0.24s within the song",t);
   n.end=round(a.end);
   if(kind==="slide"){
    if(!Array.isArray(a.path)||!a.path.length||a.path.length>32)fail("Add 1–32 slide checkpoints",t);
    let prev=n;n.path=[];
    for(const p of a.path){
     if(!p||!lane(p.l)||Math.abs(p.l-prev.l)!==1||!time(p.t)||round(p.t)-prev.t<.24-1e-8||n.end-round(p.t)<.24-1e-8)fail("Slide to an adjacent lane with 0.24s between steps",t);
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
 if(notes.filter(n=>n.kind!=="mine").length<8)fail("Include at least eight playable notes");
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
   const start=p.t-(mine?.16:i?.10:.07),stop=(next?.t??end)+(mine?.16:next?.10:.07);
   slots.push({start,stop,l:p.l,t:p.t});
   if(!mine)fingers.push([start,1],[stop,-1]);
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
export function makeArcadeAdmin(React,getClient){
const keyLabels=["F","J","K","L"];const difficulties=["Easy","Medium","Hard","Insane","Brutal","Nightmare","Outrageous","Impossible"];const h=React.createElement, names=["Soundcheck","Night Shift","Off the Grid","Double Vision","Afterburn","Ninth Life"];


const verifierSaved=(key,name)=>window.dispatchEvent(new CustomEvent("nine-verifier",{detail:{key,name}}));
function useVerifierSync(fn){React.useEffect(()=>{const listener=e=>fn(e.detail);window.addEventListener("nine-verifier",listener);return ()=>window.removeEventListener("nine-verifier",listener)},[fn]);}
function verifierInput(value,change,disabled){
 return h("label",{style:{display:"inline-flex",alignItems:"center",gap:6,fontSize:12,fontWeight:700,color:"#075941",background:"#ddf8eb",padding:"7px 10px",borderRadius:10,maxWidth:"100%",boxSizing:"border-box",flexWrap:"wrap"}},"Verified by:",h("input",{type:"text",list:"arcade-verifiers",maxLength:120,value,disabled,placeholder:"Player name (optional)",onChange:e=>change(e.target.value),style:{minWidth:0,width:172,maxWidth:"100%",boxSizing:"border-box",color:"#111",background:"#fff",border:"1px solid #9bcbb6",borderRadius:6,padding:7}}));
}
function PlayerNames(){
 const [players,setPlayers]=React.useState([]);
 React.useEffect(()=>{let active=true;getClient().from("arcade_players").select("username").order("username").then(({data})=>{if(active&&data)setPlayers(data)}).catch(()=>{});return ()=>{active=false}},[]);
 return h("datalist",{id:"arcade-verifiers"},players.map(p=>h("option",{key:p.username,value:p.username})));
}
function TopLevelsAdmin(){
 const [verifierDrafts,setVerifierDrafts]=React.useState({});
 const [catalog,setCatalog]=React.useState([]),[keys,setKeys]=React.useState([]),[savedKeys,setSavedKeys]=React.useState([]),[details,setDetails]=React.useState({}),[savedDetails,setSavedDetails]=React.useState({}),[query,setQuery]=React.useState(""),[busy,setBusy]=React.useState(true),[ready,setReady]=React.useState(false),[status,setStatus]=React.useState("");
 const drag=React.useRef(null);
 const reload=async()=>{setBusy(true);setStatus("");try{const client=getClient();const [list,community,official]=await Promise.all([client.from("arcade_top_levels").select("level_keys,level_details").eq("id",1).single(),client.from("arcade_community").select("id,title,creator,difficulty,published,verified_by,chart_revision").order("title"),client.from("arcade_tracks").select("level,title,difficulty,verified_by").order("title")]);for(const r of [list,community,official])if(r.error)throw r.error;setCatalog([...(community.data||[]).map(r=>({key:"community:"+r.id,title:r.title,creator:r.creator||"Anonymous",difficulty:r.difficulty||"N/A",verifier:r.verified_by,revision:r.chart_revision,available:r.published})),...(official.data||[]).map(r=>({key:"official:"+r.level,title:r.title,creator:"9lives",difficulty:r.difficulty||"N/A",verifier:r.verified_by,available:true}))]);const next=list.data.level_keys||[];setKeys(next);setSavedKeys(next);setDetails(list.data.level_details||{});setSavedDetails(list.data.level_details||{});setVerifierDrafts({});setReady(true);}catch(e){setStatus(e.message||"Could not load Top Levels List.");}finally{setBusy(false);}};
 React.useEffect(()=>{void reload();},[]);
 useVerifierSync(({key,name})=>setCatalog(old=>old.map(r=>r.key===key?{...r,verifier:name}:r)));
 const lookup=new Map(catalog.map(r=>[r.key,r]));
 const dirty=Object.keys(verifierDrafts).length>0||JSON.stringify(keys)!==JSON.stringify(savedKeys)||JSON.stringify(details)!==JSON.stringify(savedDetails);
 const fields=[["title","Title"],["creator","Creator"],["difficulty","Difficulty"],["verifier","Verified by:"],["first_victor","First Victor"]];
 const edit=(key,field,value)=>setDetails(old=>({...old,[key]:{...old[key],[field]:value}}));
 const addManual=()=>{if(keys.length>=200)return;const key="manual:"+crypto.randomUUID();setKeys(old=>[...old,key]);setDetails(old=>({...old,[key]:{title:"",creator:"",difficulty:"",verifier:"",first_victor:""}}));};
 const fieldInput=(key,r,field,label)=>h("label",{key:field,style:{display:"grid",gap:3,fontSize:12,fontWeight:650,minWidth:0}},label,h("input",{type:"text",list:field==="verifier"?"arcade-verifiers":undefined,disabled:busy,maxLength:120,value:field==="verifier"&&r?(verifierDrafts[key]??r.verifier??""):details[key]?.[field]??r?.[field]??"",onDragStart:e=>e.stopPropagation(),onChange:e=>{const val=e.target.value;if(field==="verifier"&&r)setVerifierDrafts(prev=>({...prev,[key]:val}));else edit(key,field,val)},placeholder:field==="first_victor"?"Not yet":field==="verifier"?"Who verified it?":label,style:{width:"100%",minWidth:0,boxSizing:"border-box",padding:8,border:"1px solid #ccc",borderRadius:6,background:"#fff",color:"#111"}}));
 const move=(from,to)=>{if(busy||from===to)return;setKeys(old=>{const a=old.indexOf(from),b=old.indexOf(to);if(a<0||b<0)return old;const next=old.slice();next.splice(a,1);next.splice(b,0,from);return next;});};
 const save=async()=>{setBusy(true);setStatus("");try{const payload=Object.fromEntries(keys.map(key=>[key,Object.fromEntries(fields.map(([f])=>[f,String(details[key]?.[f]??lookup.get(key)?.[f]??"").trim()]))]));for(const key of keys){if(lookup.has(key))payload[key].verifier=(verifierDrafts[key]??lookup.get(key).verifier??"").trim();if(key.startsWith("manual:"))payload[key].verified_top_level=!!payload[key].verifier;if(!payload[key].title||!payload[key].creator)throw Error("Every level needs a title and creator.");}for(const key of keys){
 if(!lookup.has(key)||!(key in verifierDrafts))continue;
 const name=payload[key].verifier, [kind,id]=key.split(":"), community=kind==="community";
 let q=getClient().from(community?"arcade_community":"arcade_tracks").update({verified_by:name,verified_top_level:!!name}).eq(community?"id":"level",id);
 if(community)q=q.eq("chart_revision",lookup.get(key).revision);
 const result=await q.select("verified_by").single();
 if(result.error||result.data?.verified_by!==name)throw Error("Could not update verifier. Refresh and check the level.");
 verifierSaved(key,name);
 }
 const {data,error}=await getClient().from("arcade_top_levels").update({level_keys:keys,level_details:payload}).eq("id",1).select("level_keys,level_details").single();if(error)throw error;if(JSON.stringify(data?.level_keys)!==JSON.stringify(keys))throw Error("Saved order could not be verified.");for(const key of keys)for(const [f] of fields)if(data?.level_details?.[key]?.[f]!==payload[key][f])throw Error("Saved details could not be verified.");setVerifierDrafts({});setSavedKeys(keys.slice());setDetails(payload);setSavedDetails(payload);setStatus("Top Levels List published.");}catch(e){setStatus(e.message||"Save failed.");}finally{setBusy(false);}};
 const button=(label,fn,disabled=false)=>h("button",{type:"button",onClick:fn,disabled:busy||disabled,style:{background:"#fff",color:"#171717",border:"1px solid #ccc",borderRadius:7,padding:"7px 11px",cursor:"pointer"}},label);
 const matches=catalog.filter(r=>r.available&&!keys.includes(r.key)&&(r.title+" "+r.creator+" "+r.difficulty).toLowerCase().includes(query.toLowerCase().trim()));
 return h("section",{style:{margin:"18px 0",padding:16,border:"1px solid #ddd",borderRadius:12,background:"#fafafa"}},h("h3",{style:{margin:"0 0 6px"}},"Top Levels List"),h("p",{style:{fontSize:13,color:"#555"}},"Choose published levels or add a manual entry. Edit the credits, drag into rank order, then save to publish."),h("a",{href:"/top-levels/",target:"_blank",rel:"noopener",style:{color:"#111",fontSize:13}},"Open public list ↗"),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap",margin:"12px 0"}},button("Save list",save,!ready||!dirty),button("Discard changes",()=>{setKeys(savedKeys.slice());setDetails(savedDetails);},!dirty),button("Refresh",reload,dirty)),h("p",{role:"status",style:{fontSize:13}},busy?"Loading / saving…":status|| (dirty?"Unsaved changes":"")),h("div",{style:{display:"grid",gap:6}},keys.length?keys.map((key,i)=>{const r=lookup.get(key);return h("div",{key,draggable:!busy,onDragStart:e=>{drag.current=key;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",key);},onDragOver:e=>{if(!busy)e.preventDefault();},onDrop:e=>{e.preventDefault();if(drag.current)move(drag.current,key);drag.current=null;},onDragEnd:()=>{drag.current=null;},style:{display:"flex",alignItems:"center",gap:8,padding:9,border:"1px solid #ddd",borderRadius:8,background:"#fff",cursor:"grab",flexWrap:"wrap"}},h("span",null,"⠿ #"+(i+1)),h("div",{style:{flex:1,minWidth:100}},h("strong",null,details[key]?.title||r?.title||"New level"),h("div",{style:{fontSize:12,color:"#666"}},key.startsWith("manual:")?"Manual entry":r?r.creator+" · "+r.difficulty+(r.available?"":" · Hidden"):"Unavailable in arcade")),button("↑",()=>move(key,keys[i-1]),i===0),button("↓",()=>move(key,keys[i+1]),i===keys.length-1),button("Remove",()=>setKeys(old=>old.filter(k=>k!==key))),h("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",gap:8,width:"100%",cursor:"default"},onMouseDown:e=>e.stopPropagation()},fields.map(([f,l])=>fieldInput(key,r,f,l))));}):h("p",{style:{color:"#777",fontSize:13}},"No levels added yet.")),h("h4",{style:{margin:"16px 0 6px"}},"Add levels"),button("Add manual entry",addManual,!ready||keys.length>=200),h("input",{type:"search",value:query,onChange:e=>setQuery(e.target.value),placeholder:"Search by name, creator or difficulty",style:{width:"100%",boxSizing:"border-box",padding:9,border:"1px solid #ccc",borderRadius:7,background:"#fff",color:"#111"}}),h("div",{style:{maxHeight:250,overflow:"auto",display:"grid",gap:5,marginTop:8}},matches.length?matches.map(r=>h("div",{key:r.key,style:{display:"flex",alignItems:"center",gap:8,padding:8,borderBottom:"1px solid #ddd"}},h("div",{style:{flex:1}},h("strong",null,r.title),h("div",{style:{fontSize:12,color:"#666"}},r.creator+" · "+r.difficulty)),button("Add",()=>setKeys(old=>old.includes(r.key)?old:[...old,r.key]),!ready||keys.length>=200))):h("p",{style:{fontSize:13,color:"#777"}},"No matching levels available.")));
}

function CommunityAdmin(){
const [editing,setEditing]=React.useState(null);
function titleRow(r){
 const style={display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"};
 if(editing?.id!==r.id)return h("div",{style},
  h("strong",{style:{flex:"1 1 130px",overflowWrap:"anywhere"}},r.title),
  button("Edit title",()=>{setStatus("");setEditing({id:r.id,original:r.title,revision:r.chart_revision,value:r.title});},!!editing));
 const title=editing.value.trim(),invalid=!title||title===editing.original;
 const cancel=()=>{setEditing(null);setStatus("");};
 async function saveTitle(){
  if(invalid||busy)return;
  setBusy(true);setStatus("");
  try{
   const {data,error}=await getClient().from("arcade_community").update({title})
    .eq("id",r.id).eq("chart_revision",editing.revision).eq("title",editing.original).select("id,title").maybeSingle();
   if(error)throw error;
   if(!data||data.title!==title)throw Error("Chart changed. Refresh the list and try again.");
   setRows(list=>list.map(row=>row.id===r.id?{...row,title}:row));
   setEditing(null);setStatus("Title saved as “"+title+"”.");
  }catch(e){setStatus(e.message||"Could not save title.");}
  finally{setBusy(false);}
 }
 return h("div",{style},
  h("input",{autoFocus:true,"aria-label":"Community level title",value:editing.value,maxLength:100,disabled:busy,
   style:{flex:"1 1 160px",minWidth:0,padding:9,fontWeight:600},
   onChange:e=>setEditing({...editing,value:e.target.value}),
   onKeyDown:e=>{if(e.nativeEvent.isComposing)return;if(e.key==="Enter"){e.preventDefault();saveTitle();}else if(e.key==="Escape"){e.preventDefault();cancel();}}}),
  button("Save title",saveTitle,invalid),button("Cancel",cancel));
}

const [rows,setRows]=React.useState([]),[tagDrafts,setTagDrafts]=React.useState({}),[drafts,setDrafts]=React.useState({}),[busy,setBusy]=React.useState(false),[status,setStatus]=React.useState(""),[search,setSearch]=React.useState(""),[filter,setFilter]=React.useState("unrated"),[preview,setPreview]=React.useState(null);
const [ratingOrder,setRatingOrder]=React.useState(difficulties),dragRating=React.useRef(null);
const orderedRatings=[...new Set([...ratingOrder,...rows.map(r=>r.difficulty).filter(d=>d&&d!=="N/A").sort((a,b)=>a.localeCompare(b))])];
const moveRating=async(from,to)=>{if(busy||from===to||!orderedRatings.includes(from)||!orderedRatings.includes(to))return;const next=[...orderedRatings];next.splice(next.indexOf(from),1);next.splice(orderedRatings.indexOf(to),0,from);setBusy(true);try{const {data,error}=await getClient().from("arcade_rating_order").update({ratings:next}).eq("id",1).select("ratings").single();if(error)throw error;if(JSON.stringify(data?.ratings)!==JSON.stringify(next))throw Error("Order not saved.");setRatingOrder(next);setStatus("Rating order saved.");}catch(e){setStatus(e.message||"Could not save rating order.");}finally{setBusy(false);}};
const reload=async()=>{const order=await getClient().from("arcade_rating_order").select("ratings").eq("id",1).single();if(order.error)throw order.error;setRatingOrder(order.data.ratings);const {data,error}=await getClient().from("arcade_community").select("id,title,creator,difficulty,published,key_count,duration,object_path,created_at,chart_revision,verified_top_level,verified_by").order("created_at",{ascending:false});if(error)throw error;setRows(data||[]);setEditing(null);setTagDrafts({});setDrafts(Object.fromEntries((data||[]).map(r=>[r.id,r.difficulty])));};
React.useEffect(()=>{reload().catch(e=>setStatus(e.message||"Could not load community songs."));},[]);
const action=async(fn)=>{setBusy(true);setStatus("");try{await fn();await reload();}catch(e){setStatus(e.message||"Action failed.");}finally{setBusy(false);}};
useVerifierSync(({key,name})=>{if(key.startsWith("community:"))setRows(old=>old.map(r=>key==="community:"+r.id?{...r,verified_by:name,verified_top_level:!!name}:r))});
const rate=r=>action(async()=>{const verifier=(tagDrafts[r.id]??r.verified_by??"").trim();const difficulty=(drafts[r.id]||"").trim();if(!difficulty||difficulty.length>32)throw Error("Enter a difficulty of 1–32 characters.");const {data,error}=await getClient().from("arcade_community").update({difficulty,verified_top_level:!!verifier,verified_by:verifier}).eq("id",r.id).eq("chart_revision",r.chart_revision).select("id,difficulty,verified_top_level,verified_by").maybeSingle();if(error)throw error;if(data?.difficulty!==difficulty||data.verified_by!==verifier||data.verified_top_level!==!!verifier)throw Error("Chart changed since you opened it. Refresh and review the new version before rating.");verifierSaved("community:"+r.id,verifier);setStatus("Rated "+r.title+" as "+difficulty+".");});
const visibility=r=>action(async()=>{const {data,error}=await getClient().from("arcade_community").update({published:!r.published}).eq("id",r.id).select("id,published").single();if(error)throw error;if(data?.published!==!r.published)throw Error("Visibility update could not be verified.");setStatus(r.published?"Song hidden from community.":"Song visible in community.");});
const remove=r=>{if(!confirm("Permanently remove "+r.title+" and its audio?"))return;action(async()=>{const client=getClient();const hidden=await client.from("arcade_community").update({published:false}).eq("id",r.id).select("id").single();if(hidden.error)throw hidden.error;const storage=await client.storage.from("arcade-community").remove([r.object_path]);if(storage.error)throw storage.error;const deleted=await client.from("arcade_community").delete().eq("id",r.id).select("id").single();if(deleted.error)throw deleted.error;if(deleted.data?.id!==r.id)throw Error("Deletion not verified.");if(preview?.id===r.id)setPreview(null);setStatus("Removed community song and audio.");});};
const issueCode=r=>{if(!confirm("Restore creator access for "+r.title+"? Verify the recipient is the original creator first. This replaces any previous recovery code."))return;action(async()=>{const code=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,"0")).join("");const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code)))).map(b=>b.toString(16).padStart(2,"0")).join("");const {error}=await getClient().from("arcade_community_edit_keys").upsert({level_id:r.id,token_hash:hash},{onConflict:"level_id"}).select("level_id").single();if(error)throw error;window.prompt("Send this recovery code only to the verified creator. They paste it under Recovery in Edit level. No level ID is needed.",code);setStatus("Creator access restored for "+r.title+".");});};
const listen=async r=>{try{const {data,error}=await getClient().storage.from("arcade-community").createSignedUrl(r.object_path,600);if(error)throw error;setPreview({id:r.id,url:data.signedUrl});}catch(e){setStatus(e.message||"Audio preview unavailable.");}};
const button=(label,fn,disabled=false)=>h("button",{type:"button",disabled:busy||disabled,onClick:fn,style:{padding:"8px 12px",border:"1px solid #ccc",borderRadius:7,background:"#fff",color:"#161616",cursor:"pointer"}},label);
const visible=rows.filter(r=>editing?.id===r.id||(filter==="all"||filter==="unrated"&&r.difficulty==="N/A"||filter==="rated"&&r.difficulty!=="N/A"||filter==="hidden"&&!r.published)&&((r.title+" "+r.creator+" "+r.difficulty).toLowerCase().includes(search.toLowerCase())));
return h("section",{style:{margin:"18px 0",padding:16,border:"1px solid #ddd",borderRadius:12,background:"#fafafa"}},h("h3",{style:{margin:"0 0 5px"}},"Community charts"),h("details",{open:true,style:{margin:"12px 0",padding:10,border:"1px solid #ddd",borderRadius:8}},h("summary",null,"Rating order"),h("p",{style:{fontSize:12,color:"#555"}},"Drag ratings from easiest to hardest. Changes save automatically for everyone. N/A always stays last."),h("div",{style:{display:"grid",gap:5}},orderedRatings.map((name,i)=>h("div",{key:name,draggable:!busy,onDragStart:e=>{dragRating.current=name;e.dataTransfer.setData("text/plain",name);e.dataTransfer.effectAllowed="move";},onDragOver:e=>{if(!busy)e.preventDefault();},onDrop:e=>{e.preventDefault();const from=dragRating.current;dragRating.current=null;if(from)moveRating(from,name);},onDragEnd:()=>{dragRating.current=null;},style:{display:"flex",alignItems:"center",gap:10,padding:"6px 10px",border:"1px solid #ddd",borderRadius:6,background:"#fff",cursor:busy?"default":"grab"}},h("span",{"aria-hidden":true},"⠿"),h("span",{style:{flex:1}},name),button("↑",()=>moveRating(name,orderedRatings[i-1]),i===0),button("↓",()=>moveRating(name,orderedRatings[i+1]),i===orderedRatings.length-1))))),h("p",{style:{fontSize:13,color:"#555"}},"New songs are public with N/A difficulty. Rate, listen, hide, remove or restore creator access for older songs here. "+rows.filter(r=>r.difficulty==="N/A").length+" unrated / "+rows.length+" total."),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}},h("input",{type:"search",placeholder:"Search songs or creators",value:search,onChange:e=>setSearch(e.target.value),style:{padding:8,minWidth:150,flex:1,color:"#111",background:"#fff",border:"1px solid #bbb",borderRadius:6}}),h("select",{value:filter,onChange:e=>setFilter(e.target.value)},[["unrated","N/A — unrated"],["all","All songs"],["rated","Rated"],["hidden","Hidden"]].map(([v,label])=>h("option",{key:v,value:v},label))),button("Refresh",()=>action(async()=>{}))),h("datalist",{id:"community-difficulties"},["N/A",...orderedRatings].map(d=>h("option",{key:d,value:d}))),preview?h("audio",{src:preview.url,controls:true,autoPlay:true,style:{width:"100%"}}):null,h("p",{role:"status",style:{fontSize:13,color:"#333"}},busy?"Saving…":status),h("div",{style:{maxHeight:480,overflow:"auto",display:"grid",gap:9}},visible.length?visible.map(r=>h("article",{key:r.id,style:{padding:12,border:"1px solid #ddd",borderRadius:8,background:"#fff"}},titleRow(r),h("p",{style:{margin:"5px 0",fontSize:12,color:"#555"}},r.creator+" · "+r.key_count+"K · "+Math.round(r.duration)+"s · "+r.difficulty+(r.chart_revision>1?" · Chart v"+r.chart_revision:"")+(r.published?" · Public":" · Hidden")),h("div",{style:{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}},h("input",{list:"community-difficulties",value:drafts[r.id]??r.difficulty,maxLength:32,disabled:busy,onChange:e=>setDrafts(old=>({...old,[r.id]:e.target.value})),style:{minWidth:100,flex:1,color:"#111",background:"#fff",border:"1px solid #bbb",borderRadius:6,padding:8},"aria-label":"Difficulty for "+r.title}),verifierInput(tagDrafts[r.id]??r.verified_by??"",v=>setTagDrafts(old=>({...old,[r.id]:v})),busy),button("Save rating",()=>rate(r),(drafts[r.id]??r.difficulty)===r.difficulty&&(tagDrafts[r.id]??r.verified_by??"").trim()===(r.verified_by||"")),button("Listen",()=>listen(r)),button("Restore creator access",()=>issueCode(r)),button(r.published?"Hide":"Show",()=>visibility(r)),button("Remove",()=>remove(r))))):h("p",{style:{fontSize:13,color:"#777"}},"No songs match this filter.")));
}

return function ArcadeAdmin(){
const [level,setLevel]=React.useState(0),[title,setTitle]=React.useState(""),[tagged,setTagged]=React.useState(""),[difficulty,setDifficulty]=React.useState("Medium"),[keyCount,setKeyCount]=React.useState(1),[scrollSpeed,setScrollSpeed]=React.useState(1),[file,setFile]=React.useState(null),[url,setUrl]=React.useState(""),[notes,setNotes]=React.useState([]),[kicks,setKicks]=React.useState([]),[rows,setRows]=React.useState([]),[status,setStatus]=React.useState(""),[busy,setBusy]=React.useState(false),[recording,setRecording]=React.useState(false),[offset,setOffset]=React.useState(0),[shift,setShift]=React.useState(0),[position,setPosition]=React.useState(0);
const player=React.useRef(null), recordRef=React.useRef(false), [ready,setReady]=React.useState(false);
const [orderDraft,setOrderDraft]=React.useState(null),[dragged,setDragged]=React.useState(null);
const orderedRows=rows.slice().sort((a,b)=>(a.display_order??Number.MAX_SAFE_INTEGER)-(b.display_order??Number.MAX_SAFE_INTEGER)||a.level-b.level);
const publishedIds=orderedRows.map(r=>r.level),orderIds=orderDraft||publishedIds;
const stageIds=[...new Set([...orderIds,...names.map((_,i)=>i),level])];
const moveOrder=(from,to)=>{if(busy||recording||from===to)return;const ids=orderIds.slice(),a=ids.indexOf(from),b=ids.indexOf(to);if(a<0||b<0)return;ids.splice(a,1);ids.splice(b,0,from);setOrderDraft(ids);};
const saveOrder=async()=>{if(!orderDraft||busy||recording)return;const ids=orderDraft.slice(),client=getClient();setBusy(true);setStatus("Saving public track order…");try{const {data:current,error:readError}=await client.from("arcade_tracks").select("level,display_order");if(readError)throw readError;if(!current||current.length!==ids.length||ids.some(id=>!current.some(r=>r.level===id)))throw Error("Track list changed. Cancel and reload before saving.");let result;try{result=await client.rpc("reorder_arcade_tracks",{ordered_ids:ids});}catch(e){result={error:{message:e.message,code:"CLIENT_RPC"}};}if(result.error){const e=result.error;if(!["PGRST202","PGRST204","42883","CLIENT_RPC"].includes(e.code)&&!/schema cache|could not find the function/i.test(e.message||""))throw e;for(let pos=0;pos<ids.length;pos++){const {data,error}=await client.from("arcade_tracks").update({display_order:pos}).eq("level",ids[pos]).select("level,display_order").single();if(error)throw error;if(data?.level!==ids[pos]||data.display_order!==pos)throw Error("Could not save position "+(pos+1));}}const next=await refresh();const actual=next.slice().sort((a,b)=>(a.display_order??Number.MAX_SAFE_INTEGER)-(b.display_order??Number.MAX_SAFE_INTEGER)||a.level-b.level).map(r=>r.level);if(actual.join(",")!==ids.join(","))throw Error("Saved order did not match. Retry Save order.");setOrderDraft(null);setStatus("Track order saved and verified. Public arcade updated.");}catch(e){setStatus("Order not saved: "+(e.message||String(e))+(e.code?" ("+e.code+")":""));}finally{setBusy(false);}};
const addLevel=()=>{if(busy||recording||orderDraft)return;if((file||notes.length)&&!confirm("Switch to a new level? Any unpublished changes in the current editor will be lost."))return;const next=Math.max(names.length-1,...rows.map(r=>r.level),level)+1;setLevel(next);setStatus("New level selected. Upload an MP3 or WAV, record the chart, then Save & publish.");};
const refresh=async()=>{const {data,error}=await getClient().from("arcade_tracks").select("*").order("level");if(error)throw error;setRows(data||[]);return data||[]};
React.useEffect(()=>{refresh().catch(e=>setStatus(e.message));},[]);
React.useEffect(()=>{const a=player.current; if(a){a.pause();}recordRef.current=false;setRecording(false);setReady(false);setFile(null);setOffset(0);setShift(0);const row=rows.find(r=>r.level===level);setTitle(row?.title||"");setTagged(row?.verified_by||"");setDifficulty(row?.difficulty||difficulties[level]||"Medium");setKeyCount(row?.key_count??(level===0?1:2));setScrollSpeed(row?.scroll_speed??1);setNotes(row?.notes||[]);setKicks(row?.kicks||[]);setUrl(row?getClient().storage.from("arcade-audio").getPublicUrl(row.object_path).data.publicUrl:"");},[level,rows.find(r=>r.level===level)?.updated_at]);
React.useEffect(()=>()=>{if(url.startsWith("blob:"))URL.revokeObjectURL(url)},[url]);
const adminLane=code=>[["KeyF","KeyA","ArrowLeft","Space"],["KeyJ","KeyD","ArrowRight"],["KeyK","ArrowDown"],["KeyL","ArrowUp"]].findIndex(a=>a.includes(code));
function chartStudio(x,getNotes,count,refreshList,locked,initial=[]){
 const tools=document.createElement("section"),typeNames=["tap","hold","slide","release","mine","hidden"];
 const hints=["Press once on the beat.","Hold a key, then lift to set its length.","Hold one key, press the next before lifting the first. Release the final key to finish.","Hold and lift exactly on the beat. Both ends are judged.","Place an × where players must avoid pressing.","Place a ? tap that fades before the hit line."];
 let tool="tap",events=[],pending=new Map(),slide=null,index=0;
 const setEvents=ns=>{events=structuredClone(ns.find(n=>n.events)?.events||[])};
 setEvents(initial);
 tools.className="nl-studio";
 tools.innerHTML='<div class="nl-tools"></div><p role="status"></p><div class="nl-tools"><button type="button">+ Note here</button><button type="button">+ Speed</button><button type="button">+ Active lanes</button></div><div class="nl-events"></div>';
 x.host.prepend(tools);
 const [buttons,hint,actions,timeline]=tools.children;
 if(!document.querySelector("#nl-admin-css")){
  const css=document.createElement("style");css.id="nl-admin-css";css.textContent=`
 #nl-admin{padding:12px;background:#080808;color:white;border-radius:12px}
 #nl-admin button,#nl-admin input,#nl-admin select{border-radius:8px;color:white;background:#181818;border:1px solid #555;cursor:pointer;padding:9px;min-height:40px;touch-action:none}
 #nl-admin .nl-list{overflow:auto}
 
  #nl-admin .nl-studio{margin:12px 0;border-block:1px solid #333;padding:12px 0}
  #nl-admin .nl-studio p{font-size:13px;margin:9px 0;color:#ccc;line-height:1.4}
  #nl-admin .nl-tools{display:flex;flex-wrap:wrap;gap:5px}
  #nl-admin .nl-tools button,#nl-admin .nl-events button{padding:8px 11px;min-height:38px;font-size:13px!important}
  #nl-admin .nl-tools button[aria-pressed=true]{background:white!important;color:black!important}
  #nl-admin .nl-events{max-height:180px;overflow:auto}
  #nl-admin .na-create-list.nl-list{max-height: min(42vh,410px);overscroll-behavior:auto}
  #nl-admin .nl-entry{padding:9px;border-bottom:1px solid #393939}
  #nl-admin .nl-line{display:flex;flex-wrap:wrap;align-items:end;gap:6px;margin:5px 0}
  #nl-admin .nl-line label{font-size:11px;display:grid;gap:4px;color:#ccc;flex:1;min-width:78px}
  #nl-admin .nl-line :is(input,select,button){min-width:0;min-height:38px;padding:6px;font-size:14px!important}
  #nl-admin .nl-line :is(input,select){width:100%;font-size:16px!important}
  #nl-admin .nl-line button{padding-inline:10px}
  #nl-admin [data-e=pads] button,#nl-admin [data-c=pads] button{touch-action:none;flex:1;min-height:48px}
  `;document.head.append(css);
 }
 x.list.classList.add("nl-list");
 const button=(parent,label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;parent.append(b);return b};
 const choose=k=>{
  if(pending.size||slide)return;
  tool=k;hint.textContent=hints[typeNames.indexOf(k)];
  [...buttons.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(k===typeNames[i])));
 };
 typeNames.forEach(k=>button(buttons,k[0].toUpperCase()+k.slice(1),()=>choose(k)));choose(tool);
 const at=()=>Math.round(Math.max(0,x.audio.currentTime+props.current.offset/1000)*1e6)/1e6;
 const editType=(n,k)=>{
  if(k==="slide"&&count()<2){hint.textContent="Select at least two keys for a slide.";return false}
  delete n.path;delete n.end;delete n.kind;
  if(k!=="tap")n.kind=k;
  if(["hold","slide","release"].includes(k))n.end=n.t+1;
  if(k==="slide")n.path=[{t:n.t+.5,l:n.l===0?1:n.l-1}];
  return true;
 };
 const active=()=>!locked()&&!x.audio.paused&&!x.audio.ended;
 const append=n=>{
  if(getNotes().length>=3000)return;
  getNotes().push(n);refreshList();
 };
 function press(l){
  if(!active()||l<0||l>=count())return;
  const t=at();
  if(tool==="slide"&&slide){
   const prev=slide.path.at(-1)||slide;
   if(Math.abs(prev.l-l)!==1||t-prev.t<.239999){hint.textContent="Use the next lane, at least 0.24s later.";return}
   slide.path.push({t,l});hint.textContent="Slide · "+slide.path.length+" transfers";return;
  }
  if(getNotes().some(n=>n.l===l&&Math.abs(n.t-t)<.035))return;
  const n={t,l};
  if(tool==="slide"){if(count()<2){hint.textContent="Select at least two keys.";return}slide={t,l,kind:tool,path:[]}}
  else if(tool==="hold"||tool==="release")pending.set(l,{...n,kind:tool});
  else{if(tool!=="tap")n.kind=tool;append(n)}
 }
 function lift(l,cancel=false){
  const n=slide&&(slide.path.at(-1)||slide).l===l?slide:pending.get(l);
  if(!n)return;
  if(n===slide)slide=null;else pending.delete(l);
  n.end=at();
  if(cancel||!active()||n.end-(n.path?.at(-1)||n).t<.239999||n.path&&!n.path.length){hint.textContent="Incomplete note discarded. Hold each step at least 0.24s.";return}
  append(n);choose(tool);
 }
 const reset=()=>{if(pending.size||slide)hint.textContent="Unfinished notes discarded.";pending.clear();slide=null};
 const key=e=>{
  if(!active()||e.repeat||e.metaKey||e.altKey||e.ctrlKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const l=adminLane(e.code);if(l>=0&&l<count()){e.preventDefault();press(l)}
 };
 const up=e=>lift(adminLane(e.code));
 window.addEventListener("keydown",key);window.addEventListener("keyup",up);window.addEventListener("blur",reset);
 x.audio.addEventListener("pause",reset);x.audio.addEventListener("seeking",reset);
 function pads(){
  x.pads.replaceChildren();
  for(let i=0;i<count();i++){
   const b=button(x.pads,keyLabels[i],()=>{});
   b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}press(i)};
   b.onpointerup=()=>lift(i);b.onpointercancel=()=>lift(i,true);
  }
 }
 actions.children[0].onclick=()=>{
  if(locked()||!x.audio.paused)return;
  const n={t:at(),l:0};if(!editType(n,tool))return;
  const order=getNotes().filter(a=>a.t<n.t||a.t===n.t&&a.l===0).length,page=Math.floor(order/30);
  append(n);index=page;refreshList();x.list.querySelectorAll(".nl-entry")[order%30]?.scrollIntoView({block:"nearest"});
 };
 ["speed","lanes"].forEach((type,i)=>actions.children[i+1].onclick=()=>{
  if(locked()||events.length>=128)return;
  events.push({type,t:at(),value:type==="lanes"?count():1});hint.textContent=(type==="lanes"?"Lane count":"Speed")+" marker added at "+at()+"s. Pause to edit.";refreshList();
 });
 function line(parent){const row=document.createElement("section");row.className="nl-line";parent.append(row);return row}
 function field(parent,title,value,change,options){
  const label=document.createElement("label"),el=document.createElement(options?"select":"input");
  label.textContent=title;
  if(options)options.forEach(([v,name])=>el.add(new Option(name,String(v))));
  else{el.type="number";el.step="any";el.min="0"}
  el.value=options?String(value):String(Math.round(value*1e6)/1e6);
  el.onchange=()=>{if(el.value!=="")change(options?el.value:Number(el.value));refreshList()};
  label.append(el);parent.append(label);
 }
 const laneOpts=()=>Array.from({length:count()},(_,i)=>[i,keyLabels[i]]);
 const remove=(arr,item)=>{arr.splice(arr.indexOf(item),1);refreshList()};
 function render(){
  const scroll=x.list.scrollTop;
  const playing=!x.audio.paused;
  actions.children[0].disabled=playing||locked();
  if(playing){x.list.replaceChildren();timeline.replaceChildren();return}
  timeline.replaceChildren();x.list.replaceChildren();
  for(const e of events.slice().sort((a,b)=>a.t-b.t)){
   const row=line(timeline);
   field(row,"Time (s)",e.t,v=>e.t=v);
   field(row,e.type==="speed"?"Speed ×":"Active lanes",e.value,v=>e.value=Number(v),e.type==="lanes"?laneOpts().map(([i])=>[i+1,i+1]):null);
   button(row,"Remove",()=>remove(events,e));
  }
  const ordered=getNotes().slice().sort((a,b)=>a.t-b.t||a.l-b.l),pages=Math.ceil(ordered.length/30);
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
   field(row,"Type",n.kind||"tap",k=>editType(n,k),typeNames.map(k=>[k,k]));
   field(row,"Time (s)",n.t,v=>{const diff=v-n.t;n.t=v;if(n.end!=null)n.end+=diff;n.path?.forEach(p=>p.t+=diff)});
   field(row,"Lane",n.l,v=>n.l=Number(v),laneOpts());
   if(n.end!=null)field(row,"Length (s)",n.end-n.t,v=>n.end=n.t+v);
   button(row,"Seek",()=>{if(x.audio.readyState)x.audio.currentTime=Math.max(0,n.t-.7)});
   button(row,"Remove",()=>remove(getNotes(),n));
   if(n.path){
    n.path.forEach((p,i)=>{
     const sub=line(card);
     field(sub,"Step "+(i+1)+" at (s)",p.t,v=>p.t=v);
     field(sub,"Target",p.l,v=>p.l=Number(v),laneOpts());
     button(sub,"− Step",()=>remove(n.path,p));
    });
    button(card,"+ Checkpoint",()=>{const p=n.path.at(-1)||n;n.path.push({t:p.t+.3,l:p.l===0?1:p.l-1});n.end=Math.max(n.end,p.t+.6);refreshList()});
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
 return {render,pads,pack,warning,setEvents,dispose(){reset();x.audio.removeEventListener("pause",reset);x.audio.removeEventListener("seeking",reset);window.removeEventListener("keydown",key);window.removeEventListener("keyup",up);window.removeEventListener("blur",reset)}};
}

const mount=React.useRef(null),editor=React.useRef(null),props=React.useRef(null);
props.current={keyCount,busy,offset};
React.useLayoutEffect(()=>{
 const el=mount.current;
 if(!el||!player.current)return;
 const pads=document.createElement("div"),list=document.createElement("div");
 pads.className="nl-tools";list.className="na-create-list";el.replaceChildren(pads,list);
 const x={audio:player.current,pads,list,host:el};
 const state={draft:structuredClone(notes),last:notes};
 const sync=()=>{
  const next=state.api.pack();
  if(next.length||state.draft.length!==state.last.length){
   state.last=next;setNotes(next);
   const beats=[];for(const n of next)if(!beats.length||n.t-beats.at(-1)>=.055)beats.push(n.t);
   setKicks(beats);
  }
  state.api.render();
 };
 state.api=chartStudio(x,()=>state.draft,()=>props.current.keyCount,sync,()=>props.current.busy,notes);
 editor.current=state;
 return ()=>{state.api.dispose();el.replaceChildren();editor.current=null};
},[level,url]);
React.useLayoutEffect(()=>{
 const state=editor.current;if(!state)return;
 if(notes!==state.last){state.last=notes;state.draft=structuredClone(notes);state.api.setEvents(notes)}
 state.api.pads();state.api.render();mount.current.inert=busy;
},[notes,keyCount,recording,busy,url,level]);
const choose=async f=>{if(!f)return;
if(/\.wav$/i.test(f.name)){
 setBusy(true);setStatus("Converting WAV to MP3…");
 try{f=await (await import("/assets/wav-import.js")).importWav(f,true);}
 catch(e){setStatus(e.message);return;}finally{setBusy(false);}
}
if(f.size>6291456||!(/\.mp3$/i.test(f.name))){setStatus("Choose an MP3 or WAV under 6 MB (encode at 128–192 kbps if needed).");return;}setReady(false);recordRef.current=false;setFile(f);setUrl(URL.createObjectURL(f));setTitle(f.name.replace(/\.mp3$/i,"").slice(0,150));setNotes([]);setKicks([]);setRecording(false);setStatus("Ready to record. Play the track and tap "+keyLabels.slice(0,keyCount).join(" / ")+" on the beat.");};
const start=async()=>{try{const a=player.current;if(!a||!url)throw Error("Choose a song first.");if(a.ended)a.currentTime=0;recordRef.current=true;setRecording(true);setStatus("Recording notes. "+keyLabels.slice(0,keyCount).join(" / ")+" — pause to edit.");await a.play();}catch(e){recordRef.current=false;setRecording(false);setStatus("Cannot play audio: "+e.message);}};
const stop=()=>{recordRef.current=false;player.current?.pause();setRecording(false)};
const applyShift=()=>{const duration=Math.min(240,player.current?.duration||0),delta=shift/1000;if(!notes.length||!Number.isFinite(duration)||duration<8||!delta)return;const slideTime=t=>Math.round((t+delta)*1e6)/1e6,moved=structuredClone(notes).map(n=>{n.t=slideTime(n.t);if(n.end!=null)n.end=slideTime(n.end);for(const p of [...(n.path||[]),...(n.events||[])])p.t=slideTime(p.t);return n}),beats=kicks.map(t=>Math.round((t+delta)*1000000)/1000000);if(moved.some(n=>n.t<0||n.t>=duration||n.end>=duration||n.events?.some(e=>e.t<0||e.t>=duration))||beats.some(t=>t<0||t>=duration)){setStatus("Timing shift would move notes outside the song. Delete those notes first, or choose a smaller shift.");return;}setNotes(moved);setKicks(beats);setShift(0);setStatus("Shifted all "+moved.length+" notes by "+(delta*1000).toFixed(0)+" ms. Press Save & publish to make the change live.");};
const publish=async()=>{if(orderDraft){setStatus("Save or cancel the track order first.");return;}stop();setBusy(true);let uploaded=null,committed=false;const client=getClient(),old=rows.find(r=>r.level===level);try{const duration=Math.min(240,player.current?.duration||0);if(!title.trim()||duration<8||!Number.isFinite(duration)||notes.length<8||notes.length>3000||kicks.length<1||kicks.length>3000)throw Error("Add a title, a song at least 8 seconds long and 8–3000 notes.");if(notes.some(n=>n.t<0||n.t>=duration||!Number.isInteger(n.l)||n.l<0||n.l>=keyCount)||kicks.some(t=>t<0||t>=duration))throw Error("Check note times and reassign or delete notes on disabled lanes before publishing.");const validated=chartRules(notes,keyCount,duration);let path=old?.object_path;if(file){path=level+"/"+crypto.randomUUID()+".mp3";const {error}=await client.storage.from("arcade-audio").upload(path,file,{contentType:"audio/mpeg",upsert:false});if(error)throw error;uploaded=path;}if(!path)throw Error("Choose an MP3 or WAV.");if(!difficulty.trim())throw Error("Enter a difficulty name.");const payload={level,verified_top_level:!!tagged.trim(),verified_by:tagged.trim(),key_count:keyCount,scroll_speed:scrollSpeed,difficulty:difficulty.trim(),title:title.trim(),object_path:path,duration,notes:validated,kicks,updated_at:new Date().toISOString()};const write=level>=names.length&&!old?client.from("arcade_tracks").insert(payload):client.from("arcade_tracks").upsert(payload,{onConflict:"level"});const {data:written,error}=await write.select("level,title,difficulty,verified_top_level,verified_by,key_count,scroll_speed,object_path,duration,notes,kicks,updated_at").single();if(error)throw error;committed=true;verifierSaved("official:"+level,tagged.trim());if(!written||written.title!==payload.title||written.verified_by!==tagged.trim()||written.verified_top_level!==!!tagged.trim()||written.difficulty!==payload.difficulty||written.key_count!==keyCount||written.scroll_speed!==scrollSpeed||written.object_path!==path||written.notes.length!==notes.length||written.kicks.length!==kicks.length||!validated.every((n,i)=>written.notes[i].t===n.t&&written.notes[i].l===n.l)||!kicks.every((t,i)=>written.kicks[i]===t))throw Error("Database saved the chart, but verification did not match. Reload before editing again.");if(uploaded&&old?.object_path&&old.object_path!==uploaded)await client.storage.from("arcade-audio").remove([old.object_path]);await refresh();setStatus("Saved & verified: "+written.title+" · "+written.notes.length+" notes · "+new Date(written.updated_at).toLocaleTimeString()+". Players will receive this exact chart.");}catch(e){if(uploaded&&!committed)await client.storage.from("arcade-audio").remove([uploaded]);setStatus(e.message||"Publish failed.");}finally{setBusy(false)}};
useVerifierSync(({key,name})=>{if(key.startsWith("official:")){if(key==="official:"+level)setTagged(name);setRows(old=>old.map(r=>key==="official:"+r.level?{...r,verified_by:name,verified_top_level:!!name}:r))}});
const saveDifficulty=async()=>{if(busy||recording||!rows.some(r=>r.level===level))return;const name=difficulty.trim();if(!name){setStatus("Enter a difficulty name.");return;}setBusy(true);try{const {data,error}=await getClient().from("arcade_tracks").update({difficulty:name,verified_top_level:!!tagged.trim(),verified_by:tagged.trim()}).eq("level",level).select("level,difficulty,verified_top_level,verified_by").single();if(error)throw error;if(data?.difficulty!==name||data.verified_by!==tagged.trim()||data.verified_top_level!==!!tagged.trim())throw Error("Difficulty verification failed.");setDifficulty(name);setRows(old=>old.map(r=>r.level===level?{...r,difficulty:name,verified_top_level:!!tagged.trim(),verified_by:tagged.trim()}:r));verifierSaved("official:"+level,tagged.trim());setStatus("Rating and verifier saved.");}catch(e){setStatus(e.message||"Could not save difficulty.");}finally{setBusy(false);}};
const saveKeyCount=async()=>{if(busy||recording)return;const old=rows.find(r=>r.level===level);if(!old)return;if(old.notes.some(n=>n.l>=keyCount||n.path?.some(p=>p.l>=keyCount)||n.events?.some(e=>e.type==="lanes"&&e.value>keyCount))){setStatus("Existing chart uses disabled lanes. Reassign or delete those notes, then Save & publish.");return;}setBusy(true);try{const {data,error}=await getClient().from("arcade_tracks").update({key_count:keyCount}).eq("level",level).select("level,key_count").single();if(error)throw error;if(data?.key_count!==keyCount)throw Error("Key count verification failed.");setRows(prev=>prev.map(r=>r.level===level?{...r,key_count:keyCount}:r));setStatus("Saved "+keyCount+" keybinds for this level.");}catch(e){setStatus(e.message||"Could not save key count.");}finally{setBusy(false);}};
const saveScrollSpeed=async()=>{if(busy||recording||!rows.some(r=>r.level===level))return;setBusy(true);try{const {data,error}=await getClient().from("arcade_tracks").update({scroll_speed:scrollSpeed}).eq("level",level).select("level,scroll_speed").single();if(error)throw error;if(data?.level!==level||data.scroll_speed!==scrollSpeed)throw Error("Speed verification failed.");setRows(prev=>prev.map(r=>r.level===level?{...r,scroll_speed:scrollSpeed}:r));setStatus("Note scroll speed saved: "+scrollSpeed.toFixed(2)+"×.");}catch(e){setStatus(e.message||"Could not save scroll speed.");}finally{setBusy(false);}};
const remove=async()=>{if(orderDraft){setStatus("Save or cancel the track order first.");return;}const old=rows.find(r=>r.level===level);if(!old||!window.confirm(level>=names.length?"Unpublish this custom level from the public arcade?":"Restore the original game soundtrack for this level?"))return;stop();setBusy(true);try{const c=getClient(),{error}=await c.from("arcade_tracks").delete().eq("level",level);if(error)throw error;await c.storage.from("arcade-audio").remove([old.object_path]);await refresh();if(level>=names.length){setLevel(0);setStatus("Custom level removed from public arcade.");}else setStatus("Original soundtrack restored.");}catch(e){setStatus(e.message)}finally{setBusy(false)}};
const btn=(label,fn,disabled=false)=>h("button",{type:"button",className:"btn outline",onClick:fn,disabled,style:{opacity:disabled?.45:1,color:disabled?"#71717a":"#fff",background:disabled?"#ececec":"#191919",border:"1px solid "+(disabled?"#d4d4d4":"#191919"),cursor:disabled?"not-allowed":"pointer",pointerEvents:disabled?"none":"auto",padding:"10px 15px",minHeight:42}},label);
return h("section",{className:"panel",style:{maxWidth:850,color:"#171717",background:"#fff",padding:24,borderRadius:12}},h("h2",null,"Arcade soundtrack"),h(PlayerNames),h(TopLevelsAdmin),h(CommunityAdmin),h("p",null,"Upload a licensed MP3 or WAV for any stage, then record the exact rhythm yourself. Published charts are shared with every visitor. No notes are generated in silent sections unless you tap there."),h("div",{role:"status",style:{background:"#f0f2f1",padding:12,borderRadius:8,margin:"12px 0",color:"#161616"}},busy?"Saving — controls temporarily locked.":recording?"● Recording — tap "+keyLabels.slice(0,keyCount).join(" / ")+" or use the pads.":url?(ready?"Audio ready. Press Play & record or the audio player’s Play button.":"Audio selected — loading metadata."):"Select an MP3 or WAV to start.",status?h("p",{style:{margin:"5px 0 0"}},status):null),h("label",null,"Stage ",h("select",{value:level,disabled:busy||recording,onChange:e=>{setLevel(+e.target.value);setStatus("")}},stageIds.map((id,index)=>h("option",{key:id,value:id},(index+1)+". "+(rows.find(r=>r.level===id)?.title||names[id]||"New level")+(rows.some(r=>r.level===id)?" • "+(rows.find(r=>r.level===id)?.difficulty||"Medium")+" • published":" • draft"))))),h("div",{style:{marginTop:10}},btn("+ Add level",addLevel,busy||recording||!!orderDraft)),
h("section",{style:{marginTop:20,padding:16,border:"1px solid #ddd",borderRadius:12}},h("h3",{style:{margin:"0 0 6px"}},"Public level order"),h("p",{style:{fontSize:13,margin:"0 0 12px",color:"#555"}},"Drag tracks to rearrange them, or use the arrows. Save order to publish."),
h("div",{style:{display:"grid",gap:6}},orderIds.map((id,index)=>{const row=rows.find(r=>r.level===id);if(!row)return null;return h("div",{key:id,draggable:!busy&&!recording,onDragStart:e=>{e.stopPropagation();setDragged(id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(id));},onDragOver:e=>{if(!busy&&!recording){e.preventDefault();e.dataTransfer.dropEffect="move";}},onDrop:e=>{e.preventDefault();e.stopPropagation();const raw=e.dataTransfer.getData("text/plain");if(raw!==""&&Number.isInteger(Number(raw)))moveOrder(Number(raw),id);setDragged(null);},onDragEnd:()=>setDragged(null),style:{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",border:"1px solid #ddd",borderRadius:8,background:dragged===id?"#e5ece7":"#fafafa",cursor:busy||recording?"default":"grab",opacity:dragged===id?.6:1}},h("span",{"aria-hidden":true,style:{fontSize:20,color:"#777"}},"⠿"),h("span",{style:{width:25,color:"#666"}},String(index+1).padStart(2,"0")),h("div",{style:{flex:1,minWidth:0}},h("strong",null,row.title),h("div",{style:{fontSize:12,color:"#666"}},row.difficulty)),h("button",{type:"button","aria-label":"Move "+row.title+" up",disabled:busy||recording||index===0,onClick:()=>moveOrder(id,orderIds[index-1])},"↑"),h("button",{type:"button","aria-label":"Move "+row.title+" down",disabled:busy||recording||index===orderIds.length-1,onClick:()=>moveOrder(id,orderIds[index+1])},"↓"));})),h("div",{style:{display:"flex",gap:8,marginTop:12}},btn(busy?"Saving…":"Save order",saveOrder,busy||recording||!orderDraft),btn("Cancel changes",()=>setOrderDraft(null),busy||recording||!orderDraft)),h("p",{role:"status",style:{fontSize:13,color:"#333",margin:"8px 0 0"}},status)),h("div",{style:{display:"grid",gap:12,marginTop:16}},h("label",null,"Song title / public level name",h("input",{style:{display:"block",width:"100%",background:"#fff",color:"#151515",border:"1px solid #aaa",padding:10,borderRadius:6},value:title,disabled:busy,onChange:e=>setTitle(e.target.value),maxLength:150})),h("label",null,"Difficulty (choose or type your own)",h("input",{list:"na-difficulty-options",value:difficulty,maxLength:32,disabled:busy||recording,onChange:e=>setDifficulty(e.target.value),style:{display:"block",width:"100%",padding:10,marginTop:4,background:"#fff",color:"#151515",border:"1px solid #aaa",borderRadius:6},placeholder:"e.g. Cataclysm"}),h("datalist",{id:"na-difficulty-options"},[...new Set([...difficulties,...rows.map(r=>r.difficulty).filter(Boolean)])].map(d=>h("option",{key:d,value:d}))),h("small",{style:{color:"#555"}},"Type a new difficulty and save it. Saved tags are available on other levels.")),verifierInput(tagged,setTagged,busy||recording),rows.some(r=>r.level===level)?h("div",null,btn("Save rating",saveDifficulty,busy||recording||rows.some(r=>r.level===level&&r.difficulty===difficulty&&(r.verified_by||"")===tagged.trim()))):null,h("label",null,"Keybinds per level",h("select",{value:keyCount,disabled:busy||recording,onChange:e=>setKeyCount(+e.target.value),style:{display:"block",width:"100%",padding:10,marginTop:4}},[1,2,3,4].map(n=>h("option",{key:n,value:n},n+" key"+(n===1?"":"s")+" — "+keyLabels.slice(0,n).join(" / "))))),notes.some(n=>n.l>=keyCount)?h("p",{style:{color:"#b42318"}},"Some notes use disabled lanes. Reassign them using the note list before publishing."):null,rows.some(r=>r.level===level)?h("div",null,btn("Save keybinds only",saveKeyCount,busy||recording||rows.find(r=>r.level===level)?.key_count===keyCount)):null,h("label",null,"Note scroll speed — "+scrollSpeed.toFixed(2)+"×",h("input",{type:"range",min:.75,max:2.5,step:.05,value:scrollSpeed,disabled:busy||recording,onChange:e=>setScrollSpeed(+e.target.value),style:{display:"block",width:"100%",marginTop:8,accentColor:"#191919"},"aria-label":"Note scroll speed"}),h("span",{style:{display:"block",fontSize:13,color:"#555"}},"1.00× = original speed. Higher values spread notes farther apart without changing music or hit timing.")),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},btn("Reset speed to 1×",()=>setScrollSpeed(1),busy||recording||scrollSpeed===1),rows.some(r=>r.level===level)?btn("Save speed only",saveScrollSpeed,busy||recording||(rows.find(r=>r.level===level)?.scroll_speed??1)===scrollSpeed):null),h("label",null,"MP3 up to 6 MB or WAV up to 200 MB · first 4 minutes",h("input",{type:"file",accept:".mp3,.wav,audio/mpeg,audio/wav,audio/x-wav",disabled:busy||recording,onChange:e=>choose(e.target.files[0])})),h("audio",{ref:player,src:url||undefined,controls:true,preload:"metadata",style:{width:"100%"},onLoadedMetadata:()=>setReady(true),onError:()=>{setReady(false);recordRef.current=false;setRecording(false);setStatus("Audio could not load. Choose the audio file again.");},onTimeUpdate:()=>setPosition(player.current?.currentTime||0),onPlay:()=>{if(busy){player.current?.pause();return;}recordRef.current=true;setRecording(true);setStatus("Recording notes — press "+keyLabels.slice(0,keyCount).join(" / ")+" or use the pads.");},onPause:()=>{recordRef.current=false;setRecording(false);},onEnded:()=>{recordRef.current=false;setRecording(false);}}),h("label",null,"Recording timing correction (ms) ",h("input",{style:{background:"#fff",color:"#151515",border:"1px solid #aaa",padding:7,borderRadius:5},type:"number",min:-300,max:300,step:10,value:offset,onChange:e=>setOffset(Math.max(-300,Math.min(300,+e.target.value||0)))})," Only affects new taps; negative records earlier."),h("label",null,"Shift existing chart (ms) ",h("input",{style:{background:"#fff",color:"#151515",border:"1px solid #aaa",padding:7,borderRadius:5},type:"number",min:-5000,max:5000,step:5,value:shift,disabled:busy||recording,onChange:e=>setShift(Math.max(-5000,Math.min(5000,+e.target.value||0)))}),btn("Apply shift to all notes",applyShift,busy||recording||!shift||!notes.length)," Negative moves all existing notes earlier. Save & publish afterward."),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},btn(recording?"Recording…":"Play & record",start,busy||recording||!url),btn("Pause",stop,!recording),btn("Undo last note",()=>{const n=notes[notes.length-1];if(!n)return;setNotes(old=>old.slice(0,-1));if(!notes.slice(0,-1).some(x=>Math.abs(x.t-n.t)<.055))setKicks(old=>old.filter(t=>Math.abs(t-n.t)>=.055));},busy||recording||!notes.length),btn("Clear chart",()=>{if(confirm("Clear all recorded notes?")){setNotes([]);setKicks([]);}},busy||recording||!notes.length)),h("p",null,notes.length+" notes · "+kicks.length+" beat events · "+position.toFixed(2)+" s"),h("section",{id:"nl-admin",ref:mount}),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},btn(busy?"Saving…":"Save & publish",publish,busy||recording||!url||!!orderDraft),btn(level>=names.length?"Remove level":"Restore original mix",remove,busy||recording||!!orderDraft||!rows.some(r=>r.level===level))),h("p",{role:"status"},status)));
}
}