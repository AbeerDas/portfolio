window.studyDetails = function(api,dialog){
  const {chapters,photos,links,go,flags}=api;
  const live='https://www.abeerkdas.com/';
  const external=(label,url)=>`<a class="st-click" href="${url}" ${/^mailto:/.test(url)?'':'target="_blank" rel="noopener noreferrer"'}>${label}</a>`;
  const social=`<div class="s-links">${Object.entries(links).map(([label,url])=>external(label,url)).join('')}</div>`;
  const jobs=[
    ['Theory Ventures','AI Engineering Intern · Sep 2026 to present','https://theory.ventures','I work on finding duplicate company records across Postgres, Attio and Notion. My agents collect evidence and put the decision in a reviewer’s hands.'],
    ['Spellbook','Software Engineer Intern · Jan to May 2026','https://www.spellbook.legal','I shipped a workflow agent for legal teams, from the first data model through enterprise launch.'],
    ['UW Blueprint','Technical Software Lead · Mar 2024 to present','https://uwblueprint.org','I lead the team building a delivery platform for Beach Metro. It routes Toronto addresses and splits newspaper bundles for volunteers.'],
    ['BorderPass','Software Engineer Intern · Apr to Aug 2025','https://www.borderpass.ai','I automated checks against government rules so applicants could catch issues in their Visitor Visa documents earlier.'],
    ['University of Toronto','Backend Engineering Intern · Sep to Dec 2024','https://www.utoronto.ca','I split a single student financial records system into independent services behind the university’s sign-in.'],
    ['Questrade','UX Research Intern · Jan to Apr 2024','https://www.questrade.com','I ran usability tests, interviews and card sorts for trading, personal finance and mortgage products.']
  ];
  const side=[
    ['Rosetta','Live lecture translation with citations from student notes. Third at HackHive.','https://devpost.com/software/rosetta-hq6aby'],
    ['Go-Phish','A browser extension that spots phishing emails with 96% accuracy.','https://devpost.com/software/go-phish-e7qzo3'],
    ['ScoutFox','YouTube reviews inside Amazon listings. A Chrome extension with 261 installs.','https://github.com/AbeerDas/ScoutFox'],
    ['Estia','A library of more than 100 coding projects and a generator for new ideas.','https://estiafrontend.vercel.app/'],
    ['Statsanity','A model for predicting NBA games and the MVP.','https://github.com/achow111/Statsanity'],
    ['OnePass','A password manager for generating, checking and storing passwords.'],
    ['StockAI','A next-day price prediction model trained on candlestick data.','https://github.com/AbeerDas/StockMarketPrediction'],
    ['Dungeon Maps','A tile-based map generator with Dijkstra pathfinding. First at WEC 2024.','https://github.com/tawsifrm/WEC-2024']
  ];
  const cases={
    spellbook:{
      n:2,lead:'Getting a legal agent to pause',text:'A lawyer reviewing an NDA might need a second document, an answer from a client, or the name of a counterparty. Looking through real templates at Spellbook, I kept seeing the same three places where an automated workflow needed to wait.',
      detail:'A step the interface can trust',result:'I separated the reusable template from the state of each run. When the agent finishes a step, one tool advances the workflow and tells the interface precisely which input to ask for next. That cut the most common class of logged errors by about half.',
      img:'media/workflow.png',caption:'The Spellbook workflow editor',resources:[['Spellbook','https://www.spellbook.legal'],['March release','https://www.spellbook.legal/blog/whats-new-in-spellbook-march-2026'],['April release','https://www.spellbook.legal/blog/the-revision-spellbooks-april-product-release']]
    },
    uwmaps:{
      n:3,lead:'The last hundred metres',text:'In my first year at Waterloo, the map could get me to a building and I’d still be late to class. Over three weeks I surveyed 35 people and had six conversations with students about where they actually got stuck.',
      detail:'What the map should show first',result:'I asked 28 students to rank the proposed features. Finding a classroom came first, followed by study spaces and campus updates. I kept accessibility out of the vote. It belonged in the design regardless of the rankings.',
      img:'media/wireframes.png',caption:'Early wireframes for the campus map',resources:[['View Miro board','https://miro.com/app/board/uXjVKYtlv9E=/?share_link_id=641909903582']]
    },
    sibyl:{
      n:4,lead:'Can we check that from space?',text:'A company can claim it restored a forest. A satellite can tell us whether vegetation changed. At Hack for Humanity, we made a system to pull verifiable claims from a sustainability report and give each one to a specialist.',
      detail:'What would change the verdict?',result:'Five specialists check the geography, disclosures, reporting, research and math in parallel. A judge weighs their evidence and can send back a specific unanswered question. The whole system has eight agents. It won first place and Best Use of AI/ML.',
      img:'media/orchestration.jpg',caption:'Sibyl’s routing and verification loop',resources:[['Source code','https://github.com/HackForHumanity2026/Sibyl'],['Devpost','https://devpost.com/software/sibyl-x8gpor']]
    }
  };
  function renderCase(key){
    const item=cases[key], chapter=chapters[item.n];
    const full=window.bundledMedia||location.protocol==='file:'||location.port==='3197'?live+key:'/'+key;
    return `<h2>${chapter.title}</h2>
      <section class="s-feature"><article><span class="st-micro">${chapter.label}</span><h3>${item.lead}</h3><p>${item.text}</p></article><img src="${chapter.image}" alt="${chapter.title}"></section>
      <section class="s-feature s-reverse"><article><h3>${item.detail}</h3><p>${item.result}</p>
      <div class="s-links">${external('Full case study',full)}${item.resources.map(args=>external(...args)).join('')}</div></article><img src="${window.studyResource(item.img)}" alt="${item.caption}"></section>
      <div class="s-links"><button data-panel="projects">All projects</button><button data-panel="experience">Experience</button>${external('Email Abeer',links.Email)}</div>`;
  }
  function list(rows,descriptions=false){
    return `<div class="s-rows">${rows.map(([a,b,url,d])=>{
      const inner=`<strong>${a}</strong><span>${b}</span>${descriptions&&d?`<span>${d}</span>`:''}`;
      return url?external(inner,url):`<div>${inner}</div>`;
    }).join('')}</div>`
  }
  function index(key){
    const experience=key==='experience',both=key==='archive';
    return `<h2>${experience?'Experience':both?'Abeer Das':'Projects'}</h2>
      <div style="margin-top:26px" class="s-links">${!both?`<button data-panel="${experience?'projects':'experience'}">${experience?'Projects':'Experience'}</button>`:''}<button data-panel="photos">Photos</button>${Object.entries(links).map(a=>external(...a)).join('')}<a href="index.html">Designs</a></div>
      ${experience?'':`<div class="s-rows">${chapters.slice(1,5).map((c,i)=>`<button ${i===0?'data-panel="experience"':`data-panel="${c.href.slice(1)}"`}><strong>${c.title}</strong><span>${c.label}</span><small>${i===0?'Experience':c.cta}</small></button>`).join('')}</div>`}
      <div class="s-archive" ${!both?'style="grid-template-columns:1fr;max-width:840px"':''}>${both||experience?`<section><h3>${both?'Experience':'Where I’ve worked'}</h3>${list(jobs,true)}
      <div class="s-links" style="margin-top:32px">${external('Beach Metro','https://beachmetro.com')}${external('Attio','https://attio.com')}${external('Notion','https://www.notion.com')}${external('Sail','https://sailresearch.com')}</div></section>`:''}
      ${both||!experience?`<section><h3>Other projects</h3>${list(side)}</section>`:''}</div>`;
  }
  const root=(s)=>dialog.querySelector(s);
  let current='',photo=0,timer;
  const close=()=>dialog.close();
  function show(i){
    photo=((i%photos.length)+photos.length)%photos.length;
    const item=photos[photo], img=root('figure img');
    img.src=item.src;img.alt=item.alt;
    root('figcaption>span').textContent=item.place;
    root('figcaption small').textContent=`${photo+1} / ${photos.length}`;
    const strip=root('.s-strip');
    strip.querySelectorAll('button').forEach((b,n)=>b.setAttribute('aria-current',String(n===photo)));
    const btn=strip.children[photo];
    strip.scrollLeft=btn.offsetLeft-strip.offsetLeft+btn.offsetWidth/2-strip.clientWidth/2;
  }
  function gallery(i){
    root('.s-film').innerHTML=`<figure><img alt=""><figcaption><span aria-live="polite"></span><small class="st-micro"></small><div><button data-step="-1">Previous</button><button data-step="1">Next</button></div></figcaption></figure>
    <div class="s-strip">${photos.map(({place,src},n)=>`<button data-photo="${n}" aria-label="${place}"><img src="${src}" alt=""></button>`).join('')}</div>`;
    let x=0,y=0;
    root('figure').addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
    root('figure').addEventListener('touchend',e=>{
      const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;
      if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))show(photo+Math.sign(dx));
    });
    root('figure img').onclick=()=>show(photo+1);
    show(i);
  }
  function cityShape(toronto){
    let shapes='';
    for(let j=0;j<36;j++){
      const x=j*17-9, height=26+Math.sin(j*234)**2*105;
      shapes+=`<rect x="${x}" y="${258-height}" width="22" height="${height}" fill="var(--paper)" stroke="currentColor" stroke-width="1.2"/>`;
      for(let k=3;k<height-4;k+=5)if(Math.cos(k*42+j)>0)shapes+=`<path stroke="currentColor" opacity=".55" d="M${x+2} ${258-height+k}h12"/>`;
    }
    if(toronto)shapes+=`<path d="M249 258 288 112 282 100 279 95H289V84H296L298 53H302L304 84H311V95H321L318 100 312 112 351 258Z" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" fill="none" stroke-width="2" d="M300 9v45M294 56h12v7h-12zM284 101h32M287 107h26M289 111h22M297 111l-11 147M303 111l11 147"/>`;
    else {
      shapes+=`<path d="M0 208L600 208V216H0Z" fill="currentColor"/>`;
      for(const i of [138,452])shapes+=`<path d="M${i} 259V50h11v209Z" fill="currentColor"/><path d="M${i+5} 52v-17" stroke="currentColor" stroke-width="3"/>`;
      const y=x=>x<143?171-119*(x/143)**2:x>457?171-119*((600-x)/143)**2:52+133*(1-((x-300)/157)**2);
      for(let i=0;i<600;i+=6)shapes+=`<path stroke="currentColor" fill="none" d="M${i} 209V${y(i)}L${i+6} ${y(i+6)}"/>`;
    }
    return `<svg viewBox="0 0 600 270" aria-hidden="true">${shapes}<path stroke="currentColor" d="M0 259H600"/></svg>`;
  }
  function cities(){
    const card=(title,story,i)=>`<section>${cityShape(i)}<h3>${title}</h3><time></time><p>${story}</p><button class="st-click" data-pos="${i+1}">See ${i?'Spellbook':'Theory Ventures'}</button></section>`;
    root('.s-content').innerHTML=`${flags}<div class="s-city">${card('San Francisco','At Theory Ventures, I’m working on how to tell when two records belong to the same company.',0)}${card('Toronto','At Spellbook, I built a way for lawyers to run a contract review one step at a time.',1)}</div>
    <div class="s-links"><button class="s-candle"><svg viewBox="0 0 22 36"><path d="M5 34V15h12v19z" fill="none" stroke="currentColor"/><path d="M11 18v-7" stroke="currentColor"/><path class="s-flame" d="M11 13Q5 10 12 1Q18 11 11 13" fill="#f3a135"/></svg><span>Light the candle</span></button><button data-panel="photos">Open the photo album</button></div>`;
    const update=()=>dialog.querySelectorAll('time').forEach((n,i)=>n.textContent=new Date().toLocaleTimeString('en-GB',{timeZone:i?'America/Toronto':'America/Los_Angeles'}));
    update();timer=setInterval(update,1000);
    let night=false;
    const setLight=()=>{
      dialog.style.setProperty('--paper',night?'#11100f':'#f6f5f0');
      dialog.style.background='var(--paper)';dialog.style.color=night?'#ffe1ac':'#171612';
      root('.s-flame').style.opacity=night?1:0;
      root('.s-candle span').textContent=night?'Blow out the candle':'Light the candle';
    };
    root('.s-candle').onclick=()=>{night=!night;setLight()};
    setLight();
  }
  function open(key,n=0){
    clearInterval(timer);
    current=key;
    const caption=cases[key]?'Selected work':key==='cities'?'Two cities':key==='photos'?'Photographs':key==='archive'?'Index':'Abeer Das';
    dialog.style.cssText=key==='photos'?'background:#10100f;color:#fcfcf7':'background:#f8f7f3;color:#161614';
    dialog.innerHTML=`<div class="s-cap"><span id="s-heading" class="st-micro">${caption}</span><button data-close class="st-click" autofocus>Close <svg viewBox="0 0 20 20" stroke="currentColor" aria-hidden="true"><path d="M2 2l16 16M18 2 2 18"/></svg></button></div><div class="${key==='photos'?'s-film':'s-content'}"></div>`;
    if(!dialog.open)dialog.showModal();
    if(key==='photos')gallery(n);
    else if(key==='cities')cities();
    else root('.s-content').innerHTML=cases[key]?renderCase(key):index(key);
    root('[data-close]').focus({preventScroll:true});dialog.scrollTop=0;
  }
  dialog.addEventListener('click',ev=>{
    const el=ev.target.closest('button');
    if(!el)return;
    const d=el.dataset;
    if('close' in d)close();
    else if('step' in d)show(photo+Number(d.step));
    else if('photo' in d)show(Number(d.photo));
    else if('panel' in d){ev.stopPropagation();open(d.panel)}
  });
  dialog.addEventListener('close',()=>{clearInterval(timer);current=''});
  return {open,key(e){if(current==='photos'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(photo+(e.key==='ArrowLeft'?-1:1))}}};
};
