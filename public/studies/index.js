(function(){
  const entries=window.editions;
  const params=new URLSearchParams(location.search);
  const pos=Math.max(0,Math.min(6,Number(params.get('at'))||0));
  const suffix=pos?'?at='+pos:'';
  const preferred=params.get('from')||'gaze';
  let selected=entries.find(e=>e.id===preferred)||entries[0];
  let showingPins=false, token=0, previewTimer;
  const pins=new Set();
  try{for(const id of JSON.parse(localStorage.getItem('abeer-shortlist')||'[]'))if(entries.some(e=>e.id===id))pins.add(id)}catch{}
  const node=id=>document.getElementById('ix-'+id);
  document.body.innerHTML=`<header><div class="ix-name">${window.monogram} Abeer Das</div><h1>Motion studies</h1>
    <div class="ix-toggle"><button aria-pressed="true" id="ix-all">All ${entries.length}</button><button aria-pressed="false" id="ix-pins">Shortlist</button></div></header>
    <main class="ix-main">
    <nav class="ix-catalog" aria-label="Designs">${entries.map(e=>`<div data-entry="${e.id}"><a href="${e.url+suffix}">${e.title}</a><button aria-label="Shortlist ${e.title}" title="Shortlist ${e.title}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 15 9l7 .6-5.2 4.6 1.5 7L12 17.7l-6.3 3.5 1.5-7L2 9.6 9 9Z"/></svg></button></div>`).join('')}
    <p id="ix-message" hidden>Use the stars beside the designs to save your favorites on this device.</p></nav>
    <article class="ix-preview"><div class="ix-selection"><h2 id="ix-title"></h2><a id="ix-open" class="st-click">Open design</a></div>
    <a id="ix-stage" class="ix-viewport" tabindex="-1"></a>
    <div class="ix-caption"><p id="ix-summary"></p><div class="ix-controls"><button class="st-click" id="ix-prev">Previous</button><button class="st-click" id="ix-next">Next</button></div></div></article></main>
    <footer><span>Use [ and ] to change designs at the same chapter.</span><a class="st-click" href="concepts.html">Cycle through all designs</a><a class="st-click" href="freefall.html">Open Freefall</a></footer>`;
  const rows=[...document.querySelectorAll('[data-entry]')];
  const list=()=>entries.filter(e=>!showingPins||pins.has(e.id));
  function measure(){
    const scale=node('stage').clientWidth/1440;
    node('stage').querySelectorAll('iframe').forEach(f=>f.style.transform=`scale(${scale})`);
  }
  const viewport=node('stage');
  new ResizeObserver(measure).observe(viewport);
  function show(entry,now=false){
    if(!entry||selected===entry&&token)return;
    selected=entry;
    node('open').href=viewport.href=entry.url+suffix;
    viewport.setAttribute('aria-label',`Open ${entry.title}`);
    node('title').textContent=entry.title;node('summary').textContent=entry.summary;
    rows.forEach(r=>r.classList.toggle('active',r.dataset.entry===entry.id));
    const gen=++token;clearTimeout(previewTimer);
    previewTimer=setTimeout(()=>{
      const frame=document.createElement('iframe');
      frame.title=entry.title+' preview';frame.tabIndex=-1;frame.inert=true;
      frame.src=entry.url+'?preview=1&at='+pos;
      frame.onload=()=>{
        if(gen!==token){frame.remove();return}
        measure();
        requestAnimationFrame(()=>{frame.classList.add('loaded')});
        setTimeout(()=>{if(gen===token)viewport.querySelectorAll('iframe').forEach(f=>{if(f!==frame)f.remove()})},310);
      };
      viewport.append(frame);
      measure();
    },now?0:90);
  }
  function update(){
    rows.forEach(r=>{
      const pinned=pins.has(r.dataset.entry);
      r.hidden=showingPins&&!pinned;r.querySelector('button').setAttribute('aria-pressed',String(pinned));
    });
    node('pins').setAttribute('aria-pressed',String(showingPins));
    node('all').setAttribute('aria-pressed',String(!showingPins));
    node('pins').textContent=`Shortlist (${pins.size})`;
    node('message').hidden=!showingPins||pins.size>0;
    if(showingPins&&!pins.has(selected.id)&&list().length)show(list()[0]);
    try{localStorage.setItem('abeer-shortlist',JSON.stringify([...pins]))}catch{}
  }
  rows.forEach((r,i)=>{
    const e=entries[i];
    r.addEventListener('pointerenter',ev=>{if(ev.pointerType!=='touch')show(e)});
    r.querySelector('a').addEventListener('focus',()=>show(e));
    r.querySelector('button').addEventListener('click',()=>{pins.has(e.id)?pins.delete(e.id):pins.add(e.id);update()});
  });
  node('all').onclick=()=>{showingPins=false;update()};
  node('pins').onclick=()=>{showingPins=true;update()};
  function step(n){
    const options=list().length?list():entries;
    const e=options[(options.indexOf(selected)+n+options.length)%options.length];
    show(e,true);
    if(innerWidth>820)rows[entries.indexOf(e)].scrollIntoView({block:'nearest'});
  }
  node('prev').onclick=()=>step(-1);
  node('next').onclick=()=>step(1);
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(['[',']','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();step(['[','ArrowLeft','ArrowUp'].includes(e.key)?-1:1)
    }
    if(e.key==='Enter'&&e.target===document.body)node('open').click()
  });
  show(selected,true);update();
})();
