// Optional menu artwork. The game remains responsible for every control and event.
(() => {
  const shell = document.querySelector('#nine-arcade .na-shell');
  if (!shell) return;
  const picker = shell.querySelector('.na-picker');
  const list = picker.querySelector('.na-levels');
  const detail = picker.querySelector('[data-el="detail"]');
  const top = shell.querySelector('.na-top');
  const nav = document.querySelector('.arcade-nav');
  const brand = nav.querySelector('.arcade-brand').cloneNode(true);
  brand.className = 'am-brand';
  brand.setAttribute('aria-label','9lives home');
  const suffix = document.createElement('span');
  suffix.textContent = 'Arcade';
  brand.append(suffix);
  top.prepend(brand);
  const topLevels = nav.querySelector('[href*="top-levels"]').cloneNode(true);
  topLevels.className = 'am-top-link';
  top.querySelector('.na-top-controls').prepend(topLevels);
  const footer = shell.querySelector(':scope > div > a[href*="top-levels"]:not(.am-top-link)');
  if (footer) footer.parentNode.classList.add('am-duplicate');

  function record(){
    const disc = document.createElement('div');
    disc.className = 'am-disc';
    disc.setAttribute('aria-hidden','true');
    disc.innerHTML = '<i></i><span><img src="../mark.svg" alt=""></span>';
    return disc;
  }
  const hero = shell.querySelector('.na-home');
  for (const btn of hero.querySelectorAll('.na-home-actions button')) {
    if (btn.querySelector('span') && btn.firstChild.nodeType === 3) {
      const name = btn.firstChild.textContent.trim();
      btn.firstChild.textContent = name[0]+name.slice(1).toLowerCase()+' ';
      if(btn.querySelector('span').textContent === '→') btn.querySelector('span').setAttribute('aria-hidden','true');
    }
  }
  const battle = hero.querySelector('[data-el=duelHome]');
  // Only change the casing of the static prefix, leaving incoming invitations intact.
  new MutationObserver(()=>{
    const prefix=battle.firstChild;
    if (prefix?.nodeType===3 && prefix.textContent==='BATTLE ') prefix.data='Battle ';
  }).observe(battle,{childList:true});
  const arrow = document.createElement('span');
  arrow.textContent = '→';
  arrow.setAttribute('aria-hidden','true');
  hero.querySelector('[data-el=settings]').append(arrow);
  searchHint();
  function searchHint() {
    const field = picker.querySelector('[data-el=communitySearch]');
    const compact = matchMedia('(max-width: 900px)');
    const original = field.placeholder;
    const resize = () => {field.placeholder = compact.matches ? 'Search' : original};
    resize();
    compact.addEventListener('change',resize);
  }
  hero.prepend(record());
  const art = document.createElement('div');
  art.className = 'am-art';
  const bars = document.createElement('div');
  bars.className = 'am-bars';
  bars.setAttribute('aria-hidden','true');
  const keys = document.createElement('span'),plays = document.createElement('span');
  keys.className = 'am-keycount';
  plays.className = 'am-plays';
  art.append(bars, record(), keys, plays);
  art.hidden = true;
  detail.before(art);

  // Keep action identifiers separate from both the visible text and the game handlers.
  const actions = new Map([
    ['Play stage','play'],['Resume saved run','play'],['Restart stage','restart'],
    ['Challenge a player','battle'],['Leaderboard','trophy'],['Comments','comment'],
    ['Share level','share'],['Report level','flag'],['Manage level','settings'],
    ['Create a song','plus'],['Link older level','link']
  ]);
  const pickerTitle = picker.querySelector('[data-el="pickerTitle"]');
  const filter = picker.querySelector('.na-community-filter-row');
  const search = picker.querySelector('[data-el="communitySearch"]');
  const searchWrap = document.createElement('div');
  searchWrap.className = 'am-search';
  search.before(searchWrap);
  searchWrap.append(search, filter);
  let artworkTitle = '';
  function paint() {
    if (picker.hidden) return;
    const active = list.querySelector('[aria-current="true"]');
    const card = detail.querySelector('.na-card');
    if (!card) return;
    for (const button of card.querySelectorAll('.na-actions button')) {
      const action = actions.get(button.textContent);
      if (action) button.dataset.art = action;
    }
    if (pickerTitle.textContent === 'COMMUNITY SONGS') pickerTitle.textContent = 'Community songs';
    if (pickerTitle.textContent === 'SELECT A STAGE') pickerTitle.textContent = 'Select a stage';
    art.hidden = !active;
    if (!active) return;

    const n = shell.dataset.keys;
    keys.textContent = n + (n === '1' ? ' key' : ' keys');
    plays.textContent = active.querySelector('.na-play-count')?.textContent || '';
    const label = active.querySelector('.na-difficulty');
    let meta = card.querySelector('.am-meta');
    if (!meta) {
      meta = document.createElement('div');
      meta.className = 'am-meta';
      card.querySelector('h3').after(meta);
    }
    const difficulty = label?.firstChild?.textContent || '';
    const creator = label?.lastChild?.nodeType === 3 ? label.lastChild.textContent.replace(/^\s*·\s*/,'') : '';
    meta.textContent = creator && creator !== difficulty ? creator+' · '+difficulty : difficulty;
    const title = active.querySelector('b').textContent;
    if (title === artworkTitle) return;
    artworkTitle = title;
    // A deterministic decorative waveform for each title. No audio is fetched.
    let seed = Array.from(title).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,37);
    const accent = ['#b8a0ff','#cca7ff','#b2baff','#d9acff','#b6a8ff','#a9b7ff'][seed % 6];
    art.style.setProperty('--label',accent);
    const fragment = document.createDocumentFragment();
    for (let i=0;i<84;i++) {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      const bar = document.createElement('i');
      const height = 5 + (seed/4294967296)*62*(.48+.52*Math.sin(i*.26)**2);
      bar.style.height = height.toFixed(2)+'%';
      fragment.append(bar);
    }
    bars.replaceChildren(fragment);
  }
  shell.classList.add('am-ready');
  // Refresh the artwork after list renders without touching the playfield or input loop.
  new MutationObserver(paint).observe(list,{childList:true});
  paint();
})();
