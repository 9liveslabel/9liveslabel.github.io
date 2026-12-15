const $=s=>document.querySelector(s);document.addEventListener('click',e=>{const a=e.target.closest('[data-route]');if(a){e.preventDefault();location.assign((window.NINE_BASE||"")+a.dataset.route)}});const hero=$('#hero'),mascot=$('#mascot');hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=hero.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;mascot.style.setProperty('--px',x*20+'px');mascot.style.setProperty('--py',y*13+'px');mascot.style.setProperty('--rot',x*4+'deg')});hero.addEventListener('pointerleave',()=>{mascot.style.setProperty('--px','0px');mascot.style.setProperty('--py','0px');mascot.style.setProperty('--rot','0deg')});let clicks=0,timer;$('#mascotButton').onclick=()=>{const phrases=['Hey. Drop something good.','The bass is never too loud.','You got a demo for me?','9lives mode: ON.'];$('#speech').textContent=phrases[clicks++%phrases.length];$('#speech').classList.add('show');const b=$('#mascotButton');b.classList.remove('boop');void b.offsetWidth;b.classList.add('boop');setTimeout(()=>b.classList.remove('boop'),550);clearTimeout(timer);timer=setTimeout(()=>$('#speech').classList.remove('show'),2400)};
(async()=>{const records=$('#records');try{const c=window.SHATTER_CONFIG;if(!c?.url||!c?.key)throw Error('Configuration unavailable');const res=await fetch(c.url+'/rest/v1/label_stats?select=songs&id=eq.1',{headers:{apikey:c.key,Authorization:'Bearer '+c.key}});if(!res.ok)throw Error('Unable to load releases');const rows=await res.json();records.replaceChildren();for(const t of rows[0]?.songs||[]){if(!t?.title||!/^https:\/\/open\.spotify\.com\//i.test(t.spotify||'')||!/^https:\/\//i.test(t.cover||''))continue;const a=document.createElement('a');a.className='record';a.href=t.spotify;a.target='_blank';a.rel='noopener noreferrer';const cover=document.createElement('div');cover.className='cover';const img=document.createElement('img');img.src=t.cover;img.alt=t.title;img.loading='lazy';cover.append(img);const info=document.createElement('div');info.className='record-info';const title=document.createElement('strong');title.textContent=t.title;info.append(title);a.append(cover,info);records.append(a)}if(!records.children.length)records.textContent='Releases will appear here soon.';}catch(e){records.textContent='Releases could not load. View stats to try again.'}})();
/* Release artwork retains the original color; mascot remains monochrome. */
{const style=document.createElement('style');style.textContent='.records .record .cover img,.cover img,.audio-bar img{filter:none!important}';document.head.append(style);}

{const link=document.createElement("link");link.rel="stylesheet";link.href=(window.NINE_BASE||"")+"/assets/9lives-type-v12.css";document.head.append(link);}

{
  const title = hero.querySelector('h1');
  const brand = document.querySelector('.nav .brand');
  brand.querySelector('span').replaceWith(title.querySelector('svg'));
  title.removeAttribute('aria-label');
  title.innerHTML = 'Brazilian<br>phonk<span>.</span>';
  const submit = hero.querySelector('.primary');
  const actions = document.createElement('div');
  actions.className = 'hero-actions';
  actions.innerHTML = '<p>9lives is an independent record label. Send us your next track or play our releases in the arcade.</p><button class="primary" data-route="/arcade/">Play arcade →</button>';
  submit.replaceWith(actions);
  actions.append(submit);
  hero.append(actions);
}
