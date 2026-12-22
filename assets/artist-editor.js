import {artistLink,artistSlots} from './featured-artists.js';

// This form works both in the private preview and inside the authenticated Stats editor.
// The host supplies the save handler and, in the workspace, the existing image uploader.
export function artistEditor(root,roster,save,uploadPhoto) {
  function el(parent,tag,cls,text) {
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=null)n.textContent=text;
    parent.append(n);
    return n;
  }
  function button(parent,label,fn){
    const b=el(parent,'button','artist-action',label);
    b.type='button';b.onclick=fn;return b;
  }
  const form=el(root,'form','artist-editor');
  const fieldset=el(form,'fieldset');
  const intro=el(fieldset,'div','artist-intro');
  el(intro,'h2','','Featured artists');
  el(intro,'p','',uploadPhoto?'The first four slots appear on the homepage. Set monthly listeners manually. Empty slots stay hidden.':'Try four profiles and set monthly listeners here. Changes stay in this preview.');
  const grid=el(fieldset,'div','artist-grid');
  const foot=el(fieldset,'div','artist-footer');
  const add=uploadPhoto&&button(foot,'Add to roster',()=>{addSlot({});numberSlots();grid.lastChild.querySelector('input').focus()});
  const submit=el(foot,'button','artist-submit',uploadPhoto?'Publish artists':'Apply to preview');
  submit.type='submit';
  const status=el(form,'p','artist-status');
  status.setAttribute('role','status');
  form.oninput=()=>status.textContent='';
  function numberSlots(){
    [...grid.children].forEach((card,i)=>{
      card.querySelector('h3').textContent=(i<4?'Artist ':'Roster ')+String(i+1).padStart(2,'0');
      card.querySelector('.artist-up').disabled=i===0;
      card.querySelector('.artist-down').disabled=i===grid.children.length-1;
      card.querySelector('.artist-clear').textContent=i<4?'Clear':'Remove';
    });
    if(add)add.disabled=grid.children.length>=24;
  }
  function addSlot(a) {
    const card=el(grid,'section','artist-card');
    const header=el(card,'div','artist-head');
    el(header,'h3');
    const clear=button(header,'Clear',()=>{
      if([...grid.children].indexOf(card)>=4){card.dispose();card.remove();numberSlots()}
      else {name.value=count.value=bio.value=url.value='';resetPhoto();name.focus()}
      status.textContent='';
    });
    clear.classList.add('artist-clear');
    function field(label,value,options,kind='input'){
      const wrapper=el(card,'label','',label);
      const input=el(wrapper,kind);
      Object.assign(input,options);
      input.value=value??'';
      return input;
    }
    const name=field('Artist name',a.name,{maxLength:80,autocomplete:'off'});
    const count=field('Monthly listeners',a.listeners,{type:'number',inputMode:'numeric',min:0,max:9999999999,step:1,placeholder:'Optional'});
    const bio=field('Bio',a.bio,{rows:2,maxLength:320,placeholder:'Short introduction'},'textarea');
    const url=field('Spotify artist link',a.spotify,{type:'url',placeholder:'https://open.spotify.com/artist/…'});
    let photo=a.photo||'',preview='',file,portrait,removePhoto;
    card.dispose=()=>{if(preview)URL.revokeObjectURL(preview)};
    function showPhoto(){
      card.dispose();
      preview=file.files[0]?URL.createObjectURL(file.files[0]):'';
      portrait.hidden=removePhoto.hidden=!(preview||photo);
      if(!portrait.hidden)portrait.src=preview||photo;
      else portrait.removeAttribute('src');
    }
    function resetPhoto(){photo='';if(file){file.value='';file.setCustomValidity('');showPhoto()}}
    if(uploadPhoto){
      file=field('Photo · JPG, PNG or WebP up to 5 MB','',{type:'file',accept:'image/jpeg,image/png,image/webp'});
      file.onchange=showPhoto;
      const line=el(card,'div','artist-photo');
      portrait=el(line,'img');portrait.alt='Artist preview';
      removePhoto=button(line,'Remove photo',resetPhoto);
      showPhoto();
    }
    const controls=el(card,'div','artist-order');
    function move(delta){
      if(delta<0)grid.insertBefore(card,card.previousElementSibling);
      else grid.insertBefore(card.nextElementSibling,card);
      numberSlots();status.textContent='';name.focus({preventScroll:true});
      card.scrollIntoView({block:'nearest'});
    }
    button(controls,'Move up',()=>move(-1)).classList.add('artist-up');
    button(controls,'Move down',()=>move(1)).classList.add('artist-down');
    card.read=()=>{
      const entry={name:name.value.trim(),listeners:count.value===''?null:Number(count.value),bio:bio.value.trim(),spotify:url.value.trim(),photo};
      const fail=(input,text)=>{input.focus();input.setCustomValidity(text);input.reportValidity();input.oninput=()=>input.setCustomValidity('');throw Error(text)};
      if(!entry.name&&(entry.listeners!==null||entry.bio||entry.spotify||photo||file?.files.length))fail(name,'Enter an artist name or clear this slot.');
      if(entry.spotify&&!artistLink.test(entry.spotify))fail(url,'Use a Spotify artist link.');
      const image=file?.files[0];
      if(image&&(image.size>5242880||!['image/png','image/jpeg','image/webp'].includes(image.type)))fail(file,'Choose a JPG, PNG or WebP up to 5 MB.');
      return {entry,image};
    };
    card.addEventListener('input',()=>{for(const input of card.querySelectorAll('input'))input.setCustomValidity('')});
    clear.addEventListener('click',()=>{for(const input of card.querySelectorAll('input'))input.setCustomValidity('')});
  }
  function reset(slots){
    for(const card of grid.children)card.dispose();
    grid.replaceChildren();artistSlots(slots).forEach(addSlot);numberSlots();
  }
  reset(roster);
  form.onsubmit=async event=>{
    event.preventDefault();
    if(fieldset.disabled)return;
    try {
      const rows=[...grid.children].map(card=>card.read());
      fieldset.disabled=true;
      status.textContent='Saving…';
      for(const row of rows)if(row.image)row.entry.photo=await uploadPhoto(row.image);
      const result=rows.map(row=>row.entry);
      await save(result);
      reset(result);
      status.textContent=uploadPhoto?'Artists published.':'Preview updated.';
    }catch(err){status.textContent=err.message||'Could not save the artists.'}
    finally{fieldset.disabled=false}
  };
  return ()=>{for(const card of grid.children)card.dispose();form.remove()};
}
