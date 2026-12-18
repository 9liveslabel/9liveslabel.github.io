import {safeURL, totals, number, drawHistory} from './promo-common.js';
import {budgetDisplay, services, viewStatus} from './promo-display.js';
const root=document.getElementById('promo-report');
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
function append(parent,...children){parent.append(...children.filter(Boolean));return parent;}
function img(src,cls,alt){const url=safeURL(src);if(!url)return null;const n=make('img',cls);n.src=url;n.alt=alt;n.loading='lazy';n.referrerPolicy='no-referrer';n.addEventListener('error',()=>n.remove(),{once:true});return n;}
function link(url,label){const href=safeURL(url);if(!href)return null;const a=make('a','sm-promo-btn',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';return a;}
function metric(label,value){return append(make('div','sm-promo-metric'),make('small','',label),make('strong','',value));}
function header(){return append(make('header','sm-promo-brand'),make('strong','','9lives'),make('span','','PRIVATE PROMOTIONAL REPORT'));}
function missing(){root.replaceChildren(header(),append(make('section','sm-promo-panel sm-promo-empty'),make('h1','','Report unavailable'),make('p','','This report link is invalid, disabled or expired. Ask 9lives for an updated link.')));}
function budgetPanel(data) {
  if (data.spent == null || data.budget == null) return null;
  const info = budgetDisplay(data.spent, data.budget, data.currency);
  const bar = make('progress', 'sm-promo-paid-progress');
  bar.max = 1;
  bar.value = info.fraction;
  bar.setAttribute('aria-label', 'Budget spent');
  bar.setAttribute('aria-valuetext', info.amounts + ' ' + info.code);
  const title = append(make('div','sm-promo-budget-head'),
    make('h2','','Budget spent'),make('small','',info.caption));
  const amount = append(make('div','sm-promo-budget-amount'),
    make('strong','',info.amounts),make('small','',info.code));
  return append(make('section','sm-promo-budget'), title, amount, bar);
}
function sourceNote(v) {
  if (!v.views_provider || !Object.hasOwn(services, v.views_provider)) return null;
  const note = make('small','sm-promo-source',viewStatus({
    provider:v.views_provider, synced_at:v.views_synced_at, failures:v.views_delayed
  })+' · ');
  const source = link(services[v.views_provider], v.views_provider);
  source.className = 'sm-promo-provider';
  note.append(source);
  return note;
}
function render(data){const videos=Array.isArray(data.videos)?data.videos:[],t=totals(videos),best=videos.reduce((a,v)=>!a||Number(v.views)>Number(a.views)?v:a,null);const head=make('section','sm-promo-hero');const cover=img(data.cover_url,'sm-promo-cover','Song cover');if(cover)head.append(cover);const heroText=append(make('div','sm-promo-hero-text'),make('span','sm-promo-status',data.status),make('h1','',data.title),make('p','sm-promo-artist',data.artists||''),data.release_date?make('small','','Release · '+data.release_date):null,link(data.spotify_url,'Listen on Spotify ↗'));head.append(heroText);const stats=append(make('div','sm-promo-metrics'),metric('Total promotional views',number(t.views)),metric('Published videos',number(t.count)),metric('Likes',number(t.likes)),metric('Comments',number(t.comments)),metric('Shares',number(t.shares)));const chart=make('section','sm-promo-panel sm-promo-chart');drawHistory(chart,data.history||[]);const list=make('section','sm-promo-list');append(list,make('h2','','Promotional videos'),make('p','sm-promo-muted','Original videos and their latest recorded performance.'));if(best && Number(best.views)>0)append(list,make('p','sm-promo-best','Top performing · '+(best.creator_name||best.platform)+' · '+number(best.views)+' views'));for(const v of videos){const card=make('article','sm-promo-panel sm-promo-video');const thumbnail=img(v.thumbnail_url,'sm-promo-thumb','Video thumbnail');if(thumbnail)card.append(thumbnail);const desc=append(make('div','sm-promo-video-main'),make('small','',v.platform+' · '+v.video_type),make('h3','',v.creator_name||'Promotional video'),make('p','',number(v.likes)+' likes · '+number(v.comments)+' comments · '+number(v.shares)+' shares'),v.published_on?make('small','','Published '+v.published_on):null,sourceNote(v),link(v.url,'Watch original ↗'));append(card,desc,append(make('div','sm-promo-view-count'),make('strong','',number(v.views)),make('small','','Views')));list.append(card);}if(!videos.length)list.append(make('p','sm-promo-panel','No promotional videos have been published yet.'));const footer=append(make('footer','sm-promo-footer'),make('span','','Last updated '+(data.updated_at?new Date(data.updated_at).toLocaleString():'—')),make('span','',videos.some(v=>v.views_provider)?'Automatic view counts may lag behind the original posts.':'Statistics are recorded by 9lives.'));root.replaceChildren(...[header(),head,budgetPanel(data),stats,chart,list,footer].filter(Boolean));}
let version=0;async function load(){const id=++version,token=location.hash.slice(1);if(!/^[a-f0-9]{64}$/.test(token)){missing();return;}try{const c=window.SHATTER_CONFIG;if(!c?.url||!c?.key)throw Error('Report service not configured');const response=await fetch(c.url+'/rest/v1/rpc/promo_report',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify({p_token:token}),cache:'no-store',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('Report service unavailable');const data=await response.json();if(id!==version)return;if(!data||typeof data.title!=='string'){missing();return;}render(data);}catch(e){if(id!==version)return;const retry=make('button','sm-promo-btn','Retry');retry.onclick=load;root.replaceChildren(header(),append(make('section','sm-promo-panel sm-promo-empty'),make('h1','','Unable to load report'),make('p','','Please try again in a moment.'),retry));}}
window.addEventListener('hashchange',load);window.addEventListener('pageshow',e=>{if(e.persisted)load();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});setInterval(()=>{if(!document.hidden)load();},60000);load();
