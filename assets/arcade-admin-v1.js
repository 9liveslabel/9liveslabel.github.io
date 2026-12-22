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
import {makeReviews} from "./arcade-review.js?v=1";
export function makeArcadeAdmin(React,getClient){
const Reviews=makeReviews(React,getClient);
const keyLabels=["F","J","K","L"];const difficulties=["Easy","Medium","Hard","Insane","Brutal","Nightmare","Outrageous","Impossible"];const h=React.createElement, names=["Soundcheck","Night Shift","Off the Grid","Double Vision","Afterburn","Ninth Life"];


const verifierSaved=(key,name)=>window.dispatchEvent(new CustomEvent("nine-verifier",{detail:{key,name}}));
function useVerifierSync(fn){React.useEffect(()=>{const listener=e=>fn(e.detail);window.addEventListener("nine-verifier",listener);return ()=>window.removeEventListener("nine-verifier",listener)},[fn]);}
function verifierInput(value,change,disabled){
 return h("label",{style:{display:"inline-flex",alignItems:"center",gap:6,fontSize:12,fontWeight:700,color:"#075941",background:"#ddf8eb",padding:"7px 10px",borderRadius:10,maxWidth:"100%",boxSizing:"border-box",flexWrap:"wrap"}},"Verified by:",h("input",{type:"text",list:"arcade-verifiers",maxLength:120,value,disabled,placeholder:"Player name (optional)",onChange:e=>change(e.target.value),style:{minWidth:0,width:172,maxWidth:"100%",boxSizing:"border-box",color:"#111",background:"#fff",border:"1px solid #9bcbb6",borderRadius:6,padding:7}}));
}
function PlayerNames(){
 const [players,setPlayers]=React.useState([]),[search,setSearch]=React.useState(""),[pending,setPending]=React.useState(""),[notice,setNotice]=React.useState("");
 React.useEffect(()=>{let active=true;getClient().from("arcade_players").select("username,developer").order("username").then(({data,error})=>{if(!active)return;if(data)setPlayers(data);if(error)setNotice(error.message)}).catch(()=>{if(active)setNotice("Could not load players.")});return ()=>{active=false}},[]);
 async function toggle(p){
  if(pending)return;
  setNotice("");setPending(p.username);
  try{
   const target=!p.developer;
   const {data,error}=await getClient().rpc("arcade_set_developer_badge",{p_username:p.username,p_enabled:target});
   if(error)throw error;
   if(data?.username!==p.username||data.developer!==target)throw Error("Change could not be confirmed.");
   setPlayers(list=>list.map(row=>row.username===p.username?data:row));
   setNotice("@"+p.username+(data.developer?" now has the developer badge.":" no longer has the developer badge."));
  }catch(e){setNotice(e.message||"Could not save badge.");window.alert(e.message||"Could not save badge.")}finally{setPending("")}
 }
 const matches=players.filter(p=>p.username.includes(search.trim().toLowerCase().replace(/^@/,"")));
 return h(React.Fragment,null,
  h("datalist",{id:"arcade-verifiers"},players.map(p=>h("option",{key:p.username,value:p.username}))),
  h("details",{style:{padding:15,border:"1px solid #7776",borderRadius:12,marginBlock:14}},
   h("summary",{style:{cursor:"pointer",fontWeight:700}},"Developer badges ("+players.filter(p=>p.developer).length+")"),
   h("p",null,"Show the 9lives logo beside selected players. Badges grant no admin access."),
   h("input",{type:"search",placeholder:"Search players",value:search,"aria-label":"Search players",onChange:e=>setSearch(e.target.value),style:{width:"100%",padding:10,boxSizing:"border-box"}}),
   h("div",{role:"status",style:{marginBlock:8}},notice),
   h("div",{style:{maxHeight:300,overflowY:"auto"}},matches.length?matches.map(p=>h("div",{key:p.username,style:{display:"flex",alignItems:"center",gap:6,paddingBlock:8,borderBottom:"1px solid #8884"}},
    h("strong",{style:{overflowWrap:"anywhere"}},"@"+p.username),
    p.developer?h("img",{src:"/mark.svg",alt:"Developer",style:{width:22,height:22,background:"white",borderRadius:"50%"}}):null,
    h("button",{type:"button",disabled:!!pending,"aria-pressed":p.developer,style:{marginLeft:"auto",flexShrink:0},onClick:()=>toggle(p)},pending===p.username?"Saving…":p.developer?"Remove badge":"Add badge")
   )):"No matching players.")));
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
const [palette,setPalette]=React.useState({}),[colorEdits,setColorEdits]=React.useState({});
const saveColors=async()=>{
 setBusy(true);
 try{
  const colors={...palette,...colorEdits};
  for(const key in colors)if(!colors[key])delete colors[key];
  const {data,error}=await getClient().from("arcade_rating_order").update({colors}).eq("id",1).eq("colors",JSON.stringify(palette)).select("colors").maybeSingle();
  if(error)throw error;
  if(!data){setStatus("Colors changed in another tab. Refresh and save again.");return}
  setPalette(data.colors);setColorEdits({});setStatus("Difficulty colors saved.");
 }catch(e){setStatus(e.message||"Could not save colors.")}finally{setBusy(false)}
};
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
const reload=async()=>{const order=await getClient().from("arcade_rating_order").select("ratings,colors").eq("id",1).single();if(order.error)throw order.error;setPalette(order.data.colors||{});setRatingOrder(order.data.ratings);const {data,error}=await getClient().from("arcade_community").select("id,title,creator,difficulty,published,key_count,duration,object_path,created_at,chart_revision,verified_top_level,verified_by").order("created_at",{ascending:false});if(error)throw error;const reports=await getClient().from("arcade_chart_reports").select("level_id,revision,reason,created_at").eq("reviewed",false).order("created_at",{ascending:false});
if(reports.error)setStatus("Reports unavailable. Refresh to retry.");
setRows((data||[]).map(row=>({...row,reports:(reports.data||[]).filter(z=>z.level_id===row.id)})));setEditing(null);setTagDrafts({});setDrafts(Object.fromEntries((data||[]).map(r=>[r.id,r.difficulty])));};
React.useEffect(()=>{reload().catch(e=>setStatus(e.message||"Could not load community songs."));},[]);
const action=async(fn)=>{setBusy(true);setStatus("");try{await fn();await reload();}catch(e){setStatus(e.message||"Action failed.");}finally{setBusy(false);}};
useVerifierSync(({key,name})=>{if(key.startsWith("community:"))setRows(old=>old.map(r=>key==="community:"+r.id?{...r,verified_by:name,verified_top_level:!!name}:r))});
const rate=r=>action(async()=>{const verifier=(tagDrafts[r.id]??r.verified_by??"").trim();const difficulty=(drafts[r.id]||"").trim();if(!difficulty||difficulty.length>32)throw Error("Enter a difficulty of 1–32 characters.");const {data,error}=await getClient().from("arcade_community").update({difficulty,verified_top_level:!!verifier,verified_by:verifier}).eq("id",r.id).eq("chart_revision",r.chart_revision).select("id,difficulty,verified_top_level,verified_by").maybeSingle();if(error)throw error;if(data?.difficulty!==difficulty||data.verified_by!==verifier||data.verified_top_level!==!!verifier)throw Error("Chart changed since you opened it. Refresh and review the new version before rating.");verifierSaved("community:"+r.id,verifier);setStatus("Rated "+r.title+" as "+difficulty+".");});
const visibility=r=>action(async()=>{const {data,error}=await getClient().from("arcade_community").update({published:!r.published}).eq("id",r.id).select("id,published").single();if(error)throw error;if(data?.published!==!r.published)throw Error("Visibility update could not be verified.");setStatus(r.published?"Song hidden from community.":"Song visible in community.");});
const remove=r=>{if(!confirm("Permanently remove "+r.title+" and its audio?"))return;action(async()=>{const client=getClient();const hidden=await client.from("arcade_community").update({published:false}).eq("id",r.id).select("id").single();if(hidden.error)throw hidden.error;const storage=await client.storage.from("arcade-community").remove([r.object_path]);if(storage.error)throw storage.error;const deleted=await client.from("arcade_community").delete().eq("id",r.id).select("id").single();if(deleted.error)throw deleted.error;if(deleted.data?.id!==r.id)throw Error("Deletion not verified.");if(preview?.id===r.id)setPreview(null);setStatus("Removed community song and audio.");});};
const issueCode=r=>{if(!confirm("Restore creator access for "+r.title+"? Verify the recipient is the original creator first. This replaces any previous recovery code."))return;action(async()=>{const code=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,"0")).join("");const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code)))).map(b=>b.toString(16).padStart(2,"0")).join("");const {error}=await getClient().from("arcade_community_edit_keys").upsert({level_id:r.id,token_hash:hash},{onConflict:"level_id"}).select("level_id").single();if(error)throw error;window.prompt("Send this recovery code only to the verified creator. They paste it under Recovery in Edit level. No level ID is needed.",code);setStatus("Creator access restored for "+r.title+".");});};
const listen=async r=>{try{const {data,error}=await getClient().storage.from("arcade-community").createSignedUrl(r.object_path,600);if(error)throw error;setPreview({id:r.id,url:data.signedUrl});}catch(e){setStatus(e.message||"Audio preview unavailable.");}};
const button=(label,fn,disabled=false)=>h("button",{type:"button",disabled:busy||disabled,onClick:fn,style:{padding:"8px 12px",border:"1px solid #ccc",borderRadius:7,background:"#fff",color:"#161616",cursor:"pointer"}},label);
const visible=rows.filter(r=>editing?.id===r.id||(filter==="all"||filter==="reported"&&r.reports?.length||filter==="unrated"&&r.difficulty==="N/A"||filter==="rated"&&r.difficulty!=="N/A"||filter==="hidden"&&!r.published)&&((r.title+" "+r.creator+" "+r.difficulty).toLowerCase().includes(search.toLowerCase())));
return h("section",{style:{margin:"18px 0",padding:16,border:"1px solid #ddd",borderRadius:12,background:"#fafafa"}},h("h3",{style:{margin:"0 0 5px"}},"Community charts"),h("details",{open:true,style:{margin:"12px 0",padding:10,border:"1px solid #ddd",borderRadius:8}},h("summary",null,"Difficulty colors and order"),h("p",{style:{fontSize:12,color:"#555"}},"Drag ratings from easiest to hardest. Changes save automatically for everyone. N/A always stays last."),h("div",{style:{display:"flex",gap:8,marginBottom:10}},button("Save colors",saveColors,busy||!Object.keys(colorEdits).length),button("Reset colors",()=>setColorEdits(Object.fromEntries(orderedRatings.map(name=>[name,""]))),busy)),h("div",{style:{display:"grid",gap:5}},orderedRatings.map((name,i)=>h("div",{key:name,draggable:!busy,onDragStart:e=>{dragRating.current=name;e.dataTransfer.setData("text/plain",name);e.dataTransfer.effectAllowed="move";},onDragOver:e=>{if(!busy)e.preventDefault();},onDrop:e=>{e.preventDefault();const from=dragRating.current;dragRating.current=null;if(from)moveRating(from,name);},onDragEnd:()=>{dragRating.current=null;},style:{display:"flex",alignItems:"center",gap:10,padding:"6px 10px",border:"1px solid #ddd",borderRadius:6,background:"#fff",cursor:busy?"default":"grab"}},h("span",{"aria-hidden":true},"⠿"),h("span",{style:{flex:1}},name),h("input",{type:"color","aria-label":name+" color",title:name+" color",disabled:busy,value:(colorEdits[name]??palette[name])||"#cccccc",onChange:e=>{const color=e.target.value;setColorEdits(prev=>({...prev,[name]:color}))},style:{padding:1,width:38,height:32,borderRadius:6,cursor:"pointer",background:"transparent",border:"1px solid #888"}}),button("↑",()=>moveRating(name,orderedRatings[i-1]),i===0),button("↓",()=>moveRating(name,orderedRatings[i+1]),i===orderedRatings.length-1))))),h("p",{style:{fontSize:13,color:"#555"}},"New songs are public with N/A difficulty. Rate, listen, hide, remove or restore creator access for older songs here. "+rows.filter(r=>r.difficulty==="N/A").length+" unrated / "+rows.length+" total."),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}},h("input",{type:"search",placeholder:"Search songs or creators",value:search,onChange:e=>setSearch(e.target.value),style:{padding:8,minWidth:150,flex:1,color:"#111",background:"#fff",border:"1px solid #bbb",borderRadius:6}}),h("select",{value:filter,onChange:e=>setFilter(e.target.value)},[["unrated","N/A — unrated"],["all","All songs"],["rated","Rated"],["hidden","Hidden"],["reported","Reported ("+rows.filter(r=>r.reports?.length).length+")"]].map(([v,label])=>h("option",{key:v,value:v},label))),button("Refresh",()=>action(async()=>{}))),h("datalist",{id:"community-difficulties"},["N/A",...orderedRatings].map(d=>h("option",{key:d,value:d}))),preview?h("audio",{src:preview.url,controls:true,autoPlay:true,style:{width:"100%"}}):null,h("p",{role:"status",style:{fontSize:13,color:"#333"}},busy?"Saving…":status),h("div",{style:{maxHeight:480,overflow:"auto",display:"grid",gap:9}},visible.length?visible.map(r=>h("article",{key:r.id,style:{padding:12,border:"1px solid #ddd",borderRadius:8,background:"#fff"}},titleRow(r),r.reports?.length?h("div",{style:{padding:"10px 0",overflowWrap:"anywhere"}},h("b",null,"Reports for review"),...r.reports.map((z,i)=>h("p",{key:i},"v"+z.revision+" · "+z.reason)),button("Mark reviewed",()=>action(async()=>{const result=await getClient().from("arcade_chart_reports").update({reviewed:true}).eq("level_id",r.id).lte("created_at",r.reports[0].created_at);if(result.error)throw result.error;setStatus("Reports reviewed.");}))):null,h("p",{style:{margin:"5px 0",fontSize:12,color:"#555"}},r.creator+" · "+r.key_count+"K · "+Math.round(r.duration)+"s · "+r.difficulty+(r.chart_revision>1?" · Chart v"+r.chart_revision:"")+(r.published?" · Public":" · Hidden")),h("div",{style:{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}},h("input",{list:"community-difficulties",value:drafts[r.id]??r.difficulty,maxLength:32,disabled:busy,onChange:e=>setDrafts(old=>({...old,[r.id]:e.target.value})),style:{minWidth:100,flex:1,color:"#111",background:"#fff",border:"1px solid #bbb",borderRadius:6,padding:8},"aria-label":"Difficulty for "+r.title}),verifierInput(tagDrafts[r.id]??r.verified_by??"",v=>setTagDrafts(old=>({...old,[r.id]:v})),busy),button("Save rating",()=>rate(r),(drafts[r.id]??r.difficulty)===r.difficulty&&(tagDrafts[r.id]??r.verified_by??"").trim()===(r.verified_by||"")),button("Listen",()=>listen(r)),button("Restore creator access",()=>issueCode(r)),button(r.published?"Hide":"Show",()=>visibility(r)),button("Remove",()=>remove(r))))):h("p",{style:{fontSize:13,color:"#777"}},"No songs match this filter.")));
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
 const hints=["Press once on the beat.","Hold a key, then lift to set its length.","Hold one key, press the next before lifting the first. Release the final key to finish.","Hold and lift exactly on the beat. Both ends are judged.","Place an × where players must avoid pressing.","Place a ? tap that fades before the hit line."];
 let recent=null,tool="tap",events=[],pending=new Map(),slide=null,index=0;
 const setEvents=ns=>{events=structuredClone(ns.find(n=>n.events)?.events||[])};
 setEvents(initial);
 tools.className="nl-studio";
 tools.innerHTML='<div class="nl-tools"></div><p role="status"></p><div class="nl-tools"><button type="button">+ Note here</button><button type="button">+ Speed</button><button type="button">+ Active lanes</button></div><div class="nl-events"></div>';
 x.host.prepend(tools);
 const [buttons,hint,actions,timeline]=tools.children;
 if(!document.querySelector("#nl-admin-css")){
  const css=document.createElement("style");css.id="nl-admin-css";css.textContent=`
  #nl-admin .nl-smart:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:10px 0 6px;padding:11px;border:1px solid #3c3c3c;border-radius:13px;background:#101010;color:#fff;font:14px/1.3 system-ui,sans-serif}
  #nl-admin .nl-smart header{position:static;display:flex;align-items:center;justify-content:space-between;gap:6px;background:none;padding:0;border:0}
  #nl-admin .nl-smart header span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;color:#ddd;letter-spacing:normal}
  #nl-admin .nl-smart div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
  #nl-admin .nl-smart button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:5px 2px!important;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;flex-wrap:wrap;border-radius:9px;font:600 13px/1.25 system-ui,sans-serif!important}
  #nl-admin .nl-smart kbd{padding:2px 5px;border:1px solid currentColor;border-radius:5px;font:600 11px/1.1 system-ui,sans-serif;opacity:.78}
  #nl-admin .nl-smart button[aria-pressed=true]{background:#fff!important;color:#080808!important;border-color:white}
  #nl-admin .nl-smart small{font:400 13px/1.35 system-ui,sans-serif;color:#ccc;min-height:2.7em}
  @media(max-width:480px){#nl-admin .nl-smart button{flex-direction:column;gap:3px;min-height:52px;font-size:12px!important}}
  @media(pointer:coarse) and (hover:none){#nl-admin .nl-smart:not([data-keyboard]) kbd{display:none}}
  #nl-admin .nl-smart[hidden]{display:none!important}
  #nl-admin div.nl-pads{display:grid;gap:6px;scroll-margin-block:12px}
  #nl-admin .nl-pads button[data-down]{width:100%;min-width:0;padding:5px!important;min-height:56px;font-size:19px!important;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
  #nl-admin .nl-pads button[data-long]{font-size:clamp(11px,3vw,14px)!important;white-space:nowrap}
  #nl-admin .nl-pads button[data-down=true]{background:white!important;color:black!important;border-color:white;transition:none}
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

 #nl-admin{padding:12px;background:#080808;color:white;border-radius:12px}
 #nl-admin button,#nl-admin input,#nl-admin select{border-radius:8px;color:white;background:#181818;border:1px solid #555;cursor:pointer;padding:9px;min-height:40px;touch-action:none}
 #nl-admin .nl-list{overflow:auto}
 
  #nl-admin .nl-assist{padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid #333}
  #nl-admin .nl-summary,#nl-admin .nl-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:space-between}
  #nl-admin .nl-summary strong{font-size:15px}
  #nl-admin .nl-summary span{font-size:12px;color:#bbb;font-variant-numeric:tabular-nums}
  #nl-admin .nl-assist canvas{display:block;position:static;width:100%;height:76px;max-width:none;aspect-ratio:auto;cursor:crosshair;touch-action:pan-y;margin:9px 0;border:1px solid #333;border-radius:9px;background:#070707}
  #nl-admin .nl-controls :is(button,select){min-height:39px;flex:1;padding:6px 10px;border-radius:22px;font-size:13px!important;white-space:nowrap;width:auto}
  #nl-admin .nl-controls [data-auto]{background:white!important;color:black!important;flex:2}
  #nl-admin .nl-controls select{max-width:108px}
  #nl-admin .nl-assist summary{cursor:pointer;color:#ccc;margin-top:12px;font-size:13px}
  #nl-admin .nl-opt{display:flex;align-items:center;gap:6px;font-size:13px;margin-top:9px}
  #nl-admin .nl-opt input{width:17px;height:17px;min-height:0;accent-color:white}
  #nl-admin .nl-assist p:empty{display:none}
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
 // A tap arms just the next lane. A held shortcut applies until it is released.
 const laneFor=adminLane;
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
 <p>The lane press sets the time. Each note keeps its type until you let go. Use the shortcuts printed on the buttons.</p>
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
 const help=button(toolbar,"TUTORIAL",()=>{});
 help.setAttribute("aria-haspopup","dialog");
 const toggle=button(toolbar,"LEGACY EDITOR",switchEditor);
 const modeNote=document.createElement("p");
 toolbar.append(modeNote,guide);
 (x.toolbar||x.audio.parentElement).prepend(toolbar);
 let legacy=x.modeRef?.current||false,previousTool="smart";
 function showMode(){
  toggle.textContent=legacy?"MODERN EDITOR":"LEGACY EDITOR";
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
  c.fillStyle="#070707";c.fillRect(0,0,width,160);
  c.fillStyle="#222";for(let i=1;i<rows;i++)c.fillRect(0,i*h,width,2);
  if(from.value||to.value){c.fillStyle="#ffffff1f";c.fillRect(X(+from.value),0,X(to.value?+to.value:len)-X(+from.value),160)}
  for(const n of getNotes()){
   if(n.end){
    c.strokeStyle="#aaa";c.lineWidth=7;c.beginPath();c.moveTo(X(n.t),(n.l+.5)*h);
    for(const p of n.path||[])c.lineTo(X(p.t),(p.l+.5)*h);
    c.lineTo(X(n.end),((n.path?.at(-1)?.l??n.l)+.5)*h);c.stroke();
   }
   c.fillStyle=n.kind?"white":"#aaa";c.fillRect(X(n.t),(n.l+.5)*h-10,n.kind?8:4,20);
  }
  c.fillStyle="#ddd";for(const e of events)c.fillRect(X(e.t),0,3,16);
  if(selected&&x.audio.paused){c.strokeStyle="#fff";c.lineWidth=3;c.strokeRect(X(selected.t)-8,(selected.l+.5)*h-15,20,30)}
  c.fillStyle="white";c.fillRect(X(x.audio.currentTime),0,3,160);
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

 const at=()=>Math.round(Math.max(0,x.audio.currentTime+props.current.offset/1000)*1e6)/1e6;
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
 return {render,pads,pack,warning,setEvents,clearHistory,remember,dispose(){
  reset();toolbar.remove();
  if(paintFrame)cancelAnimationFrame(paintFrame);
  if(focusFrame)cancelAnimationFrame(focusFrame);
  for(const [target,name,fn] of listeners)target.removeEventListener(name,fn);
 }};
}

const switchMount=React.useRef(null),modeRef=React.useRef(false),mount=React.useRef(null),editor=React.useRef(null),props=React.useRef(null);
props.current={keyCount,busy,offset,scrollSpeed};
React.useLayoutEffect(()=>{
 const el=mount.current;
 if(!el||!player.current)return;
 const pads=document.createElement("div"),list=document.createElement("div");
 pads.className="nl-tools";list.className="na-create-list";el.replaceChildren(pads,list);
 const x={audio:player.current,pads,list,host:el,toolbar:switchMount.current,modeRef,get speed(){return {value:props.current.scrollSpeed}}};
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
return h("section",{className:"panel nine-arcade-admin",style:{maxWidth:850,color:"#171717",background:"#fff",padding:24,borderRadius:12}},h("h2",null,"Arcade soundtrack"),h(Reviews),h(PlayerNames),h(TopLevelsAdmin),h(CommunityAdmin),h("p",null,"Upload a licensed MP3 or WAV for any stage, then record the exact rhythm yourself. Published charts are shared with every visitor. No notes are generated in silent sections unless you tap there."),h("div",{role:"status",style:{background:"#f0f2f1",padding:12,borderRadius:8,margin:"12px 0",color:"#161616"}},busy?"Saving — controls temporarily locked.":recording?"● Recording — tap "+keyLabels.slice(0,keyCount).join(" / ")+" or use the pads.":url?(ready?"Audio ready. Press Play & record or the audio player’s Play button.":"Audio selected — loading metadata."):"Select an MP3 or WAV to start.",status?h("p",{style:{margin:"5px 0 0"}},status):null),h("div",{ref:switchMount}),h("label",null,"Stage ",h("select",{value:level,disabled:busy||recording,onChange:e=>{setLevel(+e.target.value);setStatus("")}},stageIds.map((id,index)=>h("option",{key:id,value:id},(index+1)+". "+(rows.find(r=>r.level===id)?.title||names[id]||"New level")+(rows.some(r=>r.level===id)?" • "+(rows.find(r=>r.level===id)?.difficulty||"Medium")+" • published":" • draft"))))),h("div",{style:{marginTop:10}},btn("+ Add level",addLevel,busy||recording||!!orderDraft)),
h("section",{style:{marginTop:20,padding:16,border:"1px solid #ddd",borderRadius:12}},h("h3",{style:{margin:"0 0 6px"}},"Public level order"),h("p",{style:{fontSize:13,margin:"0 0 12px",color:"#555"}},"Drag tracks to rearrange them, or use the arrows. Save order to publish."),
h("div",{style:{display:"grid",gap:6}},orderIds.map((id,index)=>{const row=rows.find(r=>r.level===id);if(!row)return null;return h("div",{key:id,draggable:!busy&&!recording,onDragStart:e=>{e.stopPropagation();setDragged(id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(id));},onDragOver:e=>{if(!busy&&!recording){e.preventDefault();e.dataTransfer.dropEffect="move";}},onDrop:e=>{e.preventDefault();e.stopPropagation();const raw=e.dataTransfer.getData("text/plain");if(raw!==""&&Number.isInteger(Number(raw)))moveOrder(Number(raw),id);setDragged(null);},onDragEnd:()=>setDragged(null),style:{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",border:"1px solid #ddd",borderRadius:8,background:dragged===id?"#e5ece7":"#fafafa",cursor:busy||recording?"default":"grab",opacity:dragged===id?.6:1}},h("span",{"aria-hidden":true,style:{fontSize:20,color:"#777"}},"⠿"),h("span",{style:{width:25,color:"#666"}},String(index+1).padStart(2,"0")),h("div",{style:{flex:1,minWidth:0}},h("strong",null,row.title),h("div",{style:{fontSize:12,color:"#666"}},row.difficulty)),h("button",{type:"button","aria-label":"Move "+row.title+" up",disabled:busy||recording||index===0,onClick:()=>moveOrder(id,orderIds[index-1])},"↑"),h("button",{type:"button","aria-label":"Move "+row.title+" down",disabled:busy||recording||index===orderIds.length-1,onClick:()=>moveOrder(id,orderIds[index+1])},"↓"));})),h("div",{style:{display:"flex",gap:8,marginTop:12}},btn(busy?"Saving…":"Save order",saveOrder,busy||recording||!orderDraft),btn("Cancel changes",()=>setOrderDraft(null),busy||recording||!orderDraft)),h("p",{role:"status",style:{fontSize:13,color:"#333",margin:"8px 0 0"}},status)),h("div",{style:{display:"grid",gap:12,marginTop:16}},h("label",null,"Song title / public level name",h("input",{style:{display:"block",width:"100%",background:"#fff",color:"#151515",border:"1px solid #aaa",padding:10,borderRadius:6},value:title,disabled:busy,onChange:e=>setTitle(e.target.value),maxLength:150})),h("label",null,"Difficulty (choose or type your own)",h("input",{list:"na-difficulty-options",value:difficulty,maxLength:32,disabled:busy||recording,onChange:e=>setDifficulty(e.target.value),style:{display:"block",width:"100%",padding:10,marginTop:4,background:"#fff",color:"#151515",border:"1px solid #aaa",borderRadius:6},placeholder:"e.g. Cataclysm"}),h("datalist",{id:"na-difficulty-options"},[...new Set([...difficulties,...rows.map(r=>r.difficulty).filter(Boolean)])].map(d=>h("option",{key:d,value:d}))),h("small",{style:{color:"#555"}},"Type a new difficulty and save it. Saved tags are available on other levels.")),verifierInput(tagged,setTagged,busy||recording),rows.some(r=>r.level===level)?h("div",null,btn("Save rating",saveDifficulty,busy||recording||rows.some(r=>r.level===level&&r.difficulty===difficulty&&(r.verified_by||"")===tagged.trim()))):null,h("label",null,"Keybinds per level",h("select",{value:keyCount,disabled:busy||recording,onChange:e=>setKeyCount(+e.target.value),style:{display:"block",width:"100%",padding:10,marginTop:4}},[1,2,3,4].map(n=>h("option",{key:n,value:n},n+" key"+(n===1?"":"s")+" — "+keyLabels.slice(0,n).join(" / "))))),notes.some(n=>n.l>=keyCount)?h("p",{style:{color:"#b42318"}},"Some notes use disabled lanes. Reassign them using the note list before publishing."):null,rows.some(r=>r.level===level)?h("div",null,btn("Save keybinds only",saveKeyCount,busy||recording||rows.find(r=>r.level===level)?.key_count===keyCount)):null,h("label",null,"Note scroll speed — "+scrollSpeed.toFixed(2)+"×",h("input",{type:"range",min:.75,max:2.5,step:.05,value:scrollSpeed,disabled:busy||recording,onChange:e=>setScrollSpeed(+e.target.value),style:{display:"block",width:"100%",marginTop:8,accentColor:"#191919"},"aria-label":"Note scroll speed"}),h("span",{style:{display:"block",fontSize:13,color:"#555"}},"1.00× = original speed. Higher values spread notes farther apart without changing music or hit timing.")),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},btn("Reset speed to 1×",()=>setScrollSpeed(1),busy||recording||scrollSpeed===1),rows.some(r=>r.level===level)?btn("Save speed only",saveScrollSpeed,busy||recording||(rows.find(r=>r.level===level)?.scroll_speed??1)===scrollSpeed):null),h("label",null,"MP3 up to 6 MB or WAV up to 200 MB · first 4 minutes",h("input",{type:"file",accept:".mp3,.wav,audio/mpeg,audio/wav,audio/x-wav",disabled:busy||recording,onChange:e=>choose(e.target.files[0])})),h("audio",{ref:player,src:url||undefined,controls:true,preload:"metadata",style:{width:"100%"},onLoadedMetadata:()=>setReady(true),onError:()=>{setReady(false);recordRef.current=false;setRecording(false);setStatus("Audio could not load. Choose the audio file again.");},onTimeUpdate:()=>setPosition(player.current?.currentTime||0),onPlay:()=>{if(busy){player.current?.pause();return;}recordRef.current=true;setRecording(true);setStatus("Recording notes — press "+keyLabels.slice(0,keyCount).join(" / ")+" or use the pads.");},onPause:()=>{recordRef.current=false;setRecording(false);},onEnded:()=>{recordRef.current=false;setRecording(false);}}),h("label",null,"Recording timing correction (ms) ",h("input",{style:{background:"#fff",color:"#151515",border:"1px solid #aaa",padding:7,borderRadius:5},type:"number",min:-300,max:300,step:10,value:offset,onChange:e=>setOffset(Math.max(-300,Math.min(300,+e.target.value||0)))})," Only affects new taps; negative records earlier."),h("label",null,"Shift existing chart (ms) ",h("input",{style:{background:"#fff",color:"#151515",border:"1px solid #aaa",padding:7,borderRadius:5},type:"number",min:-5000,max:5000,step:5,value:shift,disabled:busy||recording,onChange:e=>setShift(Math.max(-5000,Math.min(5000,+e.target.value||0)))}),btn("Apply shift to all notes",applyShift,busy||recording||!shift||!notes.length)," Negative moves all existing notes earlier. Save & publish afterward."),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},btn(recording?"Recording…":"Play & record",start,busy||recording||!url),btn("Pause",stop,!recording),btn("Undo last note",()=>{const n=notes[notes.length-1];if(!n)return;setNotes(old=>old.slice(0,-1));if(!notes.slice(0,-1).some(x=>Math.abs(x.t-n.t)<.055))setKicks(old=>old.filter(t=>Math.abs(t-n.t)>=.055));},busy||recording||!notes.length),btn("Clear chart",()=>{if(confirm("Clear all recorded notes?")){setNotes([]);setKicks([]);}},busy||recording||!notes.length)),h("p",null,notes.length+" notes · "+kicks.length+" beat events · "+position.toFixed(2)+" s"),h("section",{id:"nl-admin",ref:mount}),h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},btn(busy?"Saving…":"Save & publish",publish,busy||recording||!url||!!orderDraft),btn(level>=names.length?"Remove level":"Restore original mix",remove,busy||recording||!!orderDraft||!rows.some(r=>r.level===level))),h("p",{role:"status"},status)));
}
}