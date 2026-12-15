function makeStats(React, getClient) {
  const { useState, useEffect } = React;
  const blank = () => ({ title: "", cover: "", spotify: "" });
  const track = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/[A-Za-z0-9]{22}(?:\?[^#]*)?(?:#.*)?$/i;
  const image = (url) => {
    try {
      return new URL(url).protocol === "https:";
    } catch {
      return false;
    }
  };
  function useSettings() {
    const [data, set] = useState(null), [error, fail] = useState("");
    useEffect(() => {
      let alive = true;
      (async () => {
        try {
          const { data: data2, error: error2 } = await getClient().from("label_stats").select("*").eq("id", 1).single();
          if (error2) throw error2;
          if (alive) set(data2);
        } catch {
          if (alive) fail("Stats could not load. Refresh to try again.");
        }
      })();
      return () => {
        alive = false;
      };
    }, []);
    return [data, error];
  }
  function Counter({ base, rate, maxRate }) {
    const [count, set] = useState(Number(base));
    useEffect(() => {
      const min = Number(rate), max = Number(maxRate ?? rate);
      const scale = Number.isInteger(min) && Number.isInteger(max) ? 1 : 100;
      const low = Math.round(min * scale), high = Math.round(max * scale);
      let total = Number(base) * scale;
      set(Number(base));
      if (high === 0) return;
      const id = setInterval(() => {
        total += low + Math.floor(Math.random() * (high - low + 1));
        set(Math.floor(total / scale));
      }, 1e3);
      return () => clearInterval(id);
    }, [base, rate, maxRate]);
    return /* @__PURE__ */ React.createElement("section", { className: "stats-count" }, /* @__PURE__ */ React.createElement("h2", null, "Total streams"), /* @__PURE__ */ React.createElement("strong", null, count.toLocaleString("en-US")));
  }
  function Public() {
    const [data, error] = useSettings();
    const h = React.createElement;
    if (!data) return h("div", {className:"stats-page",role:error?"alert":"status"}, error || "Loading…");
    const songs = data.songs.filter(song => song && track.test(song.spotify) && image(song.cover));
    function tilt(event) {
      if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const card = event.currentTarget, box = card.getBoundingClientRect();
      card.style.setProperty("--pitch", (0.5 - (event.clientY-box.top)/box.height)*12 + "deg");
      card.style.setProperty("--yaw", ((event.clientX-box.left)/box.width-0.5)*16 + "deg");
    }
    return h("div", {className:"stats-page stats-stage"},
      h(Counter,{base:data.start_count,rate:data.per_second,maxRate:data.max_per_second}),
      h("section",{className:"song-shelf"},h("h1",null,"Recent songs"),
        songs.length ? h("div",{className:"stats-grid"},songs.map((song,i)=>
          h("a",{className:"stats-song",key:i,href:song.spotify,target:"_blank",rel:"noopener noreferrer",
            style:{"--slot":i},onPointerMove:tilt,onPointerLeave:event=>{
              event.currentTarget.style.removeProperty("--pitch");event.currentTarget.style.removeProperty("--yaw");
            }},h("div",{className:"cover-plate"},h("img",{src:song.cover,alt:"",width:400,height:400})),h("b",null,song.title))
        )) : h("p",null,"Releases will appear here soon.")));
  }
  function Form({ data }) {
    const [songs, set] = useState(() => Array.from({ length: Math.max(4,data.songs.length) }, (_, i) => ({ ...blank(), ...data.songs[i] })));
    const [busy, lock] = useState(false), [message, notify] = useState("");
    const change = (i, key, value) => set((rows) => rows.map((r, n) => n === i ? { ...r, [key]: value } : r));
    async function save(event) {
      event.preventDefault();
      const f = new FormData(event.currentTarget);
      lock(true);
      notify("");
      try {
        const min = Number(f.get("rate")), max = Number(f.get("maxRate"));
        if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max < min || max > 1e6) throw Error("The maximum must be at least the minimum, between 0 and 1,000,000.");
        const db = getClient(), valid = [];
        for (const [i, s] of songs.entries()) {
          const title = s.title.trim(), spotify = s.spotify.trim(), file = f.get("art" + i);
          if (!title && !spotify && !s.cover && !file?.size) continue;
          if (!title || !track.test(spotify) || !file?.size && !image(s.cover)) throw Error("Song " + (i + 1) + " needs a title, a cover and a Spotify track link.");
          if (file?.size && (file.size > 5242880 || !["image/png", "image/webp", "image/jpeg"].includes(file.type))) throw Error("Choose a JPG, PNG or WebP under 5 MB.");
          valid.push({ title, spotify, cover: s.cover, file });
        }
        const records = [];
        for (const { title, spotify, cover, file } of valid) {
          let url = cover;
          if (file?.size) {
            const path = "stats/" + crypto.randomUUID() + "." + file.type.split("/")[1];
            const bucket = db.storage.from("label-art"), r = await bucket.upload(path, file);
            if (r.error) throw r.error;
            url = bucket.getPublicUrl(path).data.publicUrl;
          }
          records.push({ title, spotify, cover: url });
        }
        const result = await db.from("label_stats").update({ start_count: Number(f.get("base")), per_second: min, max_per_second: min === max ? null : max, songs: records }).eq("id", 1).select("id").single();
        if (result.error) throw result.error;
        set(Array.from({ length: Math.max(4,records.length) }, (_, i) => ({ ...blank(), ...records[i] })));
        event.target.querySelectorAll("input[type=file]").forEach((el) => el.value = "");
        notify("Stats published.");
      } catch (e) {
        notify(e.message || "Could not save stats.");
      } finally {
        lock(false);
      }
    }
    return /* @__PURE__ */ React.createElement("form", { className: "stats-editor", onSubmit: save }, /* @__PURE__ */ React.createElement("fieldset", { disabled: busy }, /* @__PURE__ */ React.createElement("h2", null, "Recent songs"), songs.map((s, i) => /* @__PURE__ */ React.createElement("section", { key: i, className: "panel" }, /* @__PURE__ */ React.createElement("h3", null, "Song ", i + 1), /* @__PURE__ */ React.createElement("label", null, "Title", /* @__PURE__ */ React.createElement("input", { maxLength: "140", value: s.title, onChange: (e) => change(i, "title", e.target.value) })), /* @__PURE__ */ React.createElement("label", null, "Spotify track link", /* @__PURE__ */ React.createElement("input", { type: "url", value: s.spotify, onChange: (e) => change(i, "spotify", e.target.value) })), s.cover && /* @__PURE__ */ React.createElement("img", { className: "stats-thumb", src: s.cover, alt: "Current cover" }), /* @__PURE__ */ React.createElement("label", null, "Cover art", /* @__PURE__ */ React.createElement("input", { type: "file", name: "art" + i, accept: "image/jpeg,image/png,image/webp" })), /* @__PURE__ */ React.createElement("button", { type: "button", className: "textlink", onClick: (e) => {
      set((rows) => rows.map((r, n) => n === i ? blank() : r));
      e.currentTarget.closest("section").querySelector("input[type=file]").value = "";
    } }, "Clear song"))),
      React.createElement("button",{className:"btn",type:"button",disabled:songs.length>=12,onClick:()=>set([...songs,blank()])},"Add song"), /* @__PURE__ */ React.createElement("h2", null, "Total streams"), /* @__PURE__ */ React.createElement("label", null, "Starting count", /* @__PURE__ */ React.createElement("input", { name: "base", type: "number", min: "0", max: "999999999999", step: "1", required: true, defaultValue: data.start_count })), /* @__PURE__ */ React.createElement("label", null, "Minimum streams per second", /* @__PURE__ */ React.createElement("input", { name: "rate", type: "number", min: "0", max: "1000000", step: ".01", required: true, defaultValue: data.per_second })), /* @__PURE__ */ React.createElement("label", null, "Maximum streams per second", /* @__PURE__ */ React.createElement("input", { name: "maxRate", type: "number", min: "0", max: "1000000", step: ".01", required: true, defaultValue: data.max_per_second ?? data.per_second })), /* @__PURE__ */ React.createElement("p", null, "For a random increase of 1\u20135 streams each second, enter 1 and 5. Use matching values for a fixed rate."), /* @__PURE__ */ React.createElement("p", null, "Each page reload restarts the simulated count."), /* @__PURE__ */ React.createElement("button", { className: "btn light" }, busy ? "Saving\u2026" : "Publish stats")), /* @__PURE__ */ React.createElement("p", { role: "status" }, message));
  }
  function Roster({data}) {
    const h=React.createElement;
    const entry=a=>({id:crypto.randomUUID(),name:a?.name||"",listeners:a?.listeners??"",photo:a?.photo||"",file:null});
    const initial=list=>Array.from({length:Math.max(4,list.length)},(_,i)=>entry(list[i]));
    const [rows,setRows]=useState(()=>initial(data.roster||[]));
    const [busy,setBusy]=useState(false), [message,notify]=useState("");
    function change(i,patch){
      notify("");
      setRows(prev=>prev.map((a,n)=>i===n?{...a,...patch}:a));
    }
    function move(i,delta){
      const next=rows.slice();
      next.splice(i+delta,0,...next.splice(i,1));
      setRows(next);notify("");
    }
    async function publish(event){
      event.preventDefault();
      setBusy(true);notify("");
      try {
        const chosen=rows.filter(a=>a.name.trim()||a.photo||a.file||a.listeners!=="");
        for(const a of chosen){
          if(!a.name.trim()||(!a.file&&!image(a.photo))||a.listeners===""||!Number.isSafeInteger(+a.listeners)||+a.listeners<0)
            throw Error("Complete the name, photo and listener count for artist "+(rows.indexOf(a)+1)+" or remove the entry.");
          if(a.file&&(a.file.size>5242880||!["image/png","image/jpeg","image/webp"].includes(a.file.type)))
            throw Error("Choose a JPG, PNG or WebP up to 5 MB.");
        }
        const client=getClient(), roster=[];
        for(const a of chosen){
          let photo=a.photo;
          if(a.file){
            const bucket=client.storage.from("label-art"),path="stats/roster/"+crypto.randomUUID()+"."+a.file.type.split("/")[1];
            const upload=await bucket.upload(path,a.file);
            if(upload.error)throw upload.error;
            photo=bucket.getPublicUrl(path).data.publicUrl;
          }
          roster.push({name:a.name.trim(),listeners:+a.listeners,photo});
        }
        const result=await client.from("label_stats").update({roster}).eq("id",1).select("id").single();
        if(result.error)throw result.error;
        setRows(initial(roster));notify(roster.length?"Roster published.":"Roster hidden.");
      }catch(e){notify(e.message||"Could not publish roster.");}
      finally{setBusy(false);}
    }
    return h("form",{id:"roster-editor",className:"stats-editor",onSubmit:publish},
      h("fieldset",{disabled:busy,style:{minWidth:0}},
        h("h2",null,"Meet our roster"),
        h("p",null,"Four artists appear at a time. The lineup rotates every five seconds. Enter monthly listeners manually. Leave unused slots blank."),
        rows.map((a,i)=>h("section",{key:a.id,className:"panel"},
          h("h3",null,"Artist "+(i+1)),
          h("label",null,"Artist name",h("input",{maxLength:80,value:a.name,onChange:e=>change(i,{name:e.target.value})})),
          h("label",null,"Monthly listeners",h("input",{type:"number",min:0,max:9999999999,step:1,inputMode:"numeric",value:a.listeners,onChange:e=>change(i,{listeners:e.target.value})})),
          h(Portrait,{row:a}),
          h("label",null,"Profile photo · JPG, PNG or WebP up to 5 MB",h("input",{type:"file",accept:"image/jpeg,image/png,image/webp",onChange:e=>change(i,{file:e.target.files[0]||null})})),
          h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},
            h("button",{className:"btn",type:"button",disabled:!i,onClick:()=>move(i,-1)},"Move up"),
            h("button",{className:"btn",type:"button",disabled:i===rows.length-1,onClick:()=>move(i,1)},"Move down"),
            h("button",{className:"btn",type:"button",onClick:()=>{setRows(rows.filter(r=>r.id!==a.id));notify("");}},"Remove")))),
        h("button",{className:"btn",type:"button",disabled:rows.length>=24,onClick:()=>{setRows([...rows,entry()]);notify("");}},"Add artist"),
        " ",h("button",{className:"btn light",type:"submit"},busy?"Publishing…":"Publish roster")),
      h("p",{role:"status"},message));
  }
  function Portrait({row}){
    const [preview,setPreview]=useState("");
    useEffect(()=>{
      if(!row.file){setPreview("");return;}
      const url=URL.createObjectURL(row.file);setPreview(url);
      return ()=>URL.revokeObjectURL(url);
    },[row.file]);
    return preview||row.photo?React.createElement("img",{src:preview||row.photo,alt:"Profile preview",width:80,height:80,style:{borderRadius:"50%",objectFit:"cover"}}):null;
  }
  function Admin() {
    const [tab,select]=useState("songs");
    const h=React.createElement;
    const [data, error] = useSettings();
    return data ? h(React.Fragment,null,
      h("div",{className:"stats-tabs",style:{marginBottom:24,display:"flex",flexWrap:"wrap",gap:8}},
        ...[["songs","Releases & streams"],["artists","Roster"]].map(([id,title])=>h("button",{key:id,type:"button",className:tab===id?"btn light active":"btn","aria-pressed":tab===id,onClick:()=>select(id)},title))),
      h("div",{hidden:tab!=="songs"},h(Form,{data})),
      h("div",{hidden:tab!=="artists"},h(Roster,{data}))) : /* @__PURE__ */ React.createElement("p", { role: "status" }, error || "Loading\u2026");
  }
  return { Public, Admin };
}
export {
  makeStats
};
