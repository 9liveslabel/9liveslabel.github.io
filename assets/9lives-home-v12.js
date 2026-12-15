const $=s=>document.querySelector(s);document.addEventListener('click',e=>{const a=e.target.closest('[data-route]');if(a){e.preventDefault();location.assign((window.NINE_BASE||"")+a.dataset.route)}});const hero=$('#hero');
function rotateShelf(grid, cards, capacity, label) {
  if (!cards.length) return;
  const section = grid.closest('section');
  section.hidden = false;
  let start = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = Math.min(capacity,cards.length);
  grid.style.setProperty('--across',count);
  function show(step) {
    start = (start+step+cards.length)%cards.length;
    const next = Array.from({length:count},(_,i)=>cards[(start+i)%cards.length]);
    grid.replaceChildren(...next);
    if(step && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      grid.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
  show(0);
  if(cards.length<2)return;
  const controls=document.createElement('div');
  controls.className='shelf-controls';
  section.querySelector('.sectionhead').append(controls);
  function button(action,icon,click) {
    const b=document.createElement('button');
    b.type='button';b.textContent=icon;
    b.setAttribute('aria-label',action+' '+label);
    b.onclick=click;controls.append(b);return b;
  }
  button('Previous','←',()=>show(-1));
  const toggle=button('Pause','',()=>{paused=!paused;sync()});
  function sync(){
    toggle.textContent=paused?'▶':'Ⅱ';
    toggle.setAttribute('aria-label',(paused?'Play ':'Pause ')+label+' rotation');
  }
  sync();
  button('Next','→',()=>show(1));
  setInterval(()=>{
    if(!paused&&!document.hidden&&!grid.matches(':hover,:focus-within'))show(1);
  },5000);
}
function artwork(src) {
  const img=document.createElement('img');
  img.src=src;img.alt='';img.loading='lazy';img.decoding='async';
  return img;
}
function record(song) {
  const link=document.createElement('a');
  link.className='record';link.href=song.spotify;link.target='_blank';link.rel='noopener noreferrer';
  const cover=document.createElement('div'), info=document.createElement('div'), title=document.createElement('strong');
  cover.className='cover';cover.append(artwork(song.cover));
  info.className='record-info';title.textContent=song.title;
  info.append(title);link.append(cover,info);return link;
}
function profile(artist) {
  const card=document.createElement('article'), name=document.createElement('h3'), listeners=document.createElement('p');
  name.textContent=artist.name;
  listeners.textContent=artist.listeners.toLocaleString('en-US')+' monthly listener'+(artist.listeners===1?'':'s');
  card.append(artwork(artist.photo),name,listeners);return card;
}
(async()=>{
  const records=$('#records');
  try {
    const c=window.SHATTER_CONFIG;
    const res=await fetch(c.url+'/rest/v1/label_stats?select=songs,roster&id=eq.1',{headers:{apikey:c.key,Authorization:'Bearer '+c.key},cache:'no-store'});
    if(!res.ok)throw Error();
    const [row]=await res.json();
    const songs=(row?.songs||[]).filter(t=>t?.title&&/^https:\/\/open\.spotify\.com\//i.test(t.spotify)&&/^https:\/\//i.test(t.cover));
    if(songs.length)rotateShelf(records,songs.map(record),3,'releases');
    else records.textContent='Releases will appear here soon.';
    const artists=(row?.roster||[]).filter(a=>a?.name&&/^https:\/\//i.test(a.photo)&&Number.isSafeInteger(a.listeners)&&a.listeners>=0);
    rotateShelf($('#roster'),artists.map(profile),4,'artists');
  } catch {
    if(!records.children.length)records.textContent='Releases could not load. View stats to try again.';
  }
})();
/* Release artwork retains the original color. */
{const style=document.createElement('style');style.textContent='.records .record .cover img,.cover img,.audio-bar img{filter:none!important}';document.head.append(style);}

{const link=document.createElement("link");link.rel="stylesheet";link.href=(window.NINE_BASE||"")+"/assets/9lives-type-v12.css";document.head.append(link);}

{
  const title = hero.querySelector('h1');
  const brand = document.querySelector('.nav .brand');
  brand.querySelector('span').replaceWith(title.querySelector('svg'));
  title.removeAttribute('aria-label');
  title.textContent = '9lives';
  const submit = hero.querySelector('.primary');
  const actions = document.createElement('div');
  actions.className = 'hero-actions';
  actions.innerHTML = '<button class="primary" data-route="/arcade/">Play arcade →</button>';
  submit.replaceWith(actions);
  actions.append(submit);
  hero.append(actions);
}
