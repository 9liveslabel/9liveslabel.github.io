export function makeStaffPhoto(React, client) {
  const h = React.createElement;
  async function crop(file) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5242880)
      throw Error("Choose a JPG, PNG or WebP under 5 MB.");
    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
      image.src = url;
      await image.decode();
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 192;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#191919";
      ctx.fillRect(0, 0, 192, 192);
      ctx.drawImage(image, (image.width-side)/2, (image.height-side)/2, side, side, 0, 0, 192, 192);
      return canvas.toDataURL("image/jpeg", .82);
    } finally { URL.revokeObjectURL(url); }
  }
  return function StaffPhoto({account, edit = false}) {
    const [photo, setPhoto] = React.useState("");
    const [busy, lock] = React.useState(false);
    const [status, notify] = React.useState("");
    React.useEffect(() => {
      let active = true, updated = false;
      const changed = event => {
        if (event.detail.id === account.id) { updated = true; setPhoto(event.detail.photo); }
      };
      window.addEventListener("staff-photo-saved", changed);
      client().from("staff_photos").select("photo").eq("id", account.id).maybeSingle().then(({data,error}) => {
        if (!active || updated) return;
        setPhoto(data?.photo || "");
        if (error) notify("Could not load your picture.");
      });
      return () => {active = false; window.removeEventListener("staff-photo-saved", changed);};
    }, [account.id]);
    async function save(file) {
      lock(true); notify("");
      try {
        const photo = file ? await crop(file) : "";
        const table = client().from("staff_photos");
        const {error} = photo ? await table.upsert({id:account.id, photo}) : await table.delete().eq("id",account.id);
        if (error) throw error;
        window.dispatchEvent(new CustomEvent("staff-photo-saved", {detail:{id:account.id,photo}}));
        notify(photo ? "Picture saved." : "Picture removed.");
      } catch (error) { notify(error.message || "Could not save your picture."); }
      finally {lock(false);}
    }
    const face = photo ? h("img",{className:"staff-face",src:photo,alt:""}) : h("svg",{viewBox:"0 0 24 24",width:20,height:20,fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("circle",{cx:12,cy:8,r:3.4}),h("path",{d:"M4.5 20v-1.7a5.8 5.8 0 0 1 5.8-5.8h3.4a5.8 5.8 0 0 1 5.8 5.8V20"}));
    if (!edit) return face;
    return h("section",{className:"profile-photo panel"},h("div",{className:"photo-preview","aria-hidden":true},face),
      h("div",null,h("h2",null,"Profile picture"),h("label",null,"Choose a picture",h("input",{type:"file",disabled:busy,accept:"image/jpeg,image/png,image/webp",onChange:event=>{
        const file = event.target.files[0]; event.target.value=""; if(file) save(file);
      }})),photo && h("button",{className:"textlink",type:"button",disabled:busy,onClick:()=>save(null)},"Remove picture"),
      h("div",{role:"status"},busy?"Saving…":status)));
  };
}
