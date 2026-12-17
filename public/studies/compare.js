(function(){
  const entries=window.editions;
  const html=document.documentElement;
  const byID=id=>document.getElementById('rv-'+id);
  const get=id=>entries.find(e=>e.id===id);
  const visible=()=>html.classList.contains('rv-mode');
  let current,controller,position=0,onlyFavorites=false,hoverTimer;
  const saved=new Set();
  try{for(const id of JSON.parse(localStorage.getItem('ad-design-picks')||'[]'))if(get(id))saved.add(id)}catch{}
  const panel=document.createElement('div');
  panel.id='rv-panel';
  panel.innerHTML=`<header class="rv-head"><h1>Abeer Das <span> / Motion studies</span></h1><nav><button id="rv-all" aria-pressed="true">All ${entries.length}</button><button id="rv-fav">Shortlist</button></nav></header>
  <nav class="rv-side" id="rv-list" aria-label="Available designs">${entries.map(e=>`<div data-study-id="${e.id}"><a href="#${e.id}">${e.title}</a><button title="Shortlist ${e.title}" aria-label="Shortlist ${e.title}"><svg viewBox="0 0 24 24"><path d="M12 2.5 15 9l7 .6-5.2 4.6 1.5 7L12 17.7l-6.3 3.5 1.5-7L2 9.6 9 9Z"/></svg></button></div>`).join('')}
  <p id="rv-empty" hidden>Star a design to add it to your shortlist.</p></nav>
  <div class="rv-caption"><h2 id="rv-title"></h2><a id="rv-launch" href="#gaze">Open design</a></div>
  <button class="rv-open" id="rv-open" aria-label="Open current design"></button>
  <div class="rv-jump"><p id="rv-copy"></p><small><button id="rv-prev" aria-label="Previous design">[</button> Change design <button id="rv-next" aria-label="Next design">]</button></small></div>`;
  document.body.append(panel);
  const rows=[...panel.querySelectorAll('[data-study-id]')];
  const filtered=()=>entries.filter(e=>!onlyFavorites||saved.has(e.id));
  function size(){
    if(!visible())return;
    const w=innerWidth,h=innerHeight,pad=Math.max(18,Math.min(70,w*.03));
    const small=w<=760&&h>w,short=h<=535&&w>h;
    const side=Math.min(w*.38,Math.max(190,w*.248));
    const dx=small?pad:side+2.5*pad;
    const header=small?108:short?87:151;
    const space=small?Math.min(.37*h,Math.max(h*.28,h-415)):h-header-(short?65:100);
    const scale=Math.max(.1,Math.min((w-dx-pad)/w,space/h));
    const vars={side,x:dx+((w-pad-dx)-w*scale)/2,y:header+(space-h*scale)/2,w:w*scale,h:h*scale};
    for(const [key,v] of Object.entries(vars))html.style.setProperty('--rv-'+key,v+'px');
    html.style.setProperty('--rv-scale',scale);
  }
  function load(id){
    const choice=get(id)||entries[0];
    if(choice===current)return;
    const switching=current && !visible();
    current=choice;
    controller?.stop();
    document.body.style.background='';
    for(const key of ['--bg','--ink','--accent'])html.style.removeProperty(key);
    document.body.dataset.study=current.id;
    controller=window.startStudy(position);
    const view=document.getElementById('s-view');
    view.inert=visible();
    if(switching)view.classList.add('s-arrive');
    byID('title').textContent=current.title;
    byID('copy').textContent=current.summary;
    byID('launch').href='#'+current.id;
    rows.forEach(n=>n.classList.toggle('active',n.dataset.studyId===current.id));
  }
  function choose(id,at=position,record=true){
    clearTimeout(hoverTimer);
    position=at;html.classList.remove('rv-mode');
    load(id);
    panel.inert=true;
    document.getElementById('s-view').inert=false;
    controller.go(position,true);
    document.title='Abeer Das · '+current.title;
    if(record)route(current.id);
  }
  function show(record=true){
    if(!visible())position=controller?.active()||0;
    const dialog=document.querySelector('#s-detail');
    if(dialog?.open)dialog.close();
    html.classList.add('rv-mode');panel.inert=false;
    document.getElementById('s-view').inert=true;
    document.title='Abeer Das · Motion studies';
    size();
    if(record)route('designs');
    const btn=byID('launch');
    btn.focus({preventScroll:true});
  }
  function route(id){
    try{if(location.hash!=='#'+id)history.pushState({at:position,art:current.id},'','#'+id)}catch{}
  }
  function list(){
    rows.forEach(r=>{
      const pinned=saved.has(r.dataset.studyId);
      r.hidden=onlyFavorites&&!pinned;r.querySelector('button').setAttribute('aria-pressed',String(pinned));
    });
    byID('fav').textContent=`Shortlist (${saved.size})`;
    byID('fav').setAttribute('aria-pressed',String(onlyFavorites));
    byID('all').setAttribute('aria-pressed',String(!onlyFavorites));
    byID('empty').hidden=!onlyFavorites||saved.size>0;
    if(onlyFavorites&&current&&!saved.has(current.id)&&saved.size)load(filtered()[0].id);
    try{localStorage.setItem('ad-design-picks',JSON.stringify([...saved]))}catch{}
  }
  rows.forEach(r=>{
    const id=r.dataset.studyId;
    r.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch'||!visible())return;
      clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>load(id),105);
    });
    r.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));
    r.querySelector('a').onfocus=()=>{if(visible())load(id)};
    r.querySelector('a').onclick=e=>{e.preventDefault();choose(id)};
    r.querySelector('button').onclick=()=>{if(saved.has(id))saved.delete(id);else saved.add(id);list()};
  });
  byID('open').onclick=()=>choose(current.id);
  byID('launch').onclick=e=>{e.preventDefault();choose(current.id)};
  byID('all').onclick=()=>{onlyFavorites=false;list()};
  byID('fav').onclick=()=>{onlyFavorites=true;list()};
  function step(n){
    clearTimeout(hoverTimer);
    const options=filtered().length?filtered():entries;
    const next=options[(options.indexOf(current)+n+options.length)%options.length];
    load(next.id);
    const row=rows[entries.indexOf(next)],nav=byID('list');
    if(row.offsetTop<nav.scrollTop)nav.scrollTop=row.offsetTop;
    if(row.offsetTop+row.offsetHeight>nav.scrollTop+nav.clientHeight)nav.scrollTop=row.offsetTop+row.offsetHeight-nav.clientHeight;
  }
  byID('prev').onclick=()=>step(-1);
  byID('next').onclick=()=>step(1);
  window.addEventListener('keydown',e=>{
    if(!visible()||e.altKey||e.metaKey||e.ctrlKey)return;
    if(['[',']','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape'].includes(e.key)){
      e.stopImmediatePropagation();e.preventDefault();
      if(e.key==='Escape')choose(current.id);
      else step(['[','ArrowLeft','ArrowUp'].includes(e.key)?-1:1);
    }
  },true);
  window.addEventListener('resize',size);
  const first=document.body.dataset.study;
  function restore(){
    const id=location.hash.slice(1)||first;
    position=history.state?.at||0;
    if(id==='designs'){load(history.state?.art||'gaze');show(false)}
    else choose(get(id)?.id||first,position,false);
  }
  window.studyReview={visible,show,switch:choose};
  list();restore();
  window.addEventListener('popstate',restore);
})();
