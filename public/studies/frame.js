window.startStudy=function startStudy(at){
  'use strict';
  const {chapters,photos,links,email}=window.portfolioData;
  const {editions,portfolioFlags:flags,monogram}=window;
  const lifetime=new AbortController();
  const signal=lifetime.signal;
  const listen=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal});
  const $=id=>document.getElementById('s-'+id);
  const current=editions.findIndex(d=>d.id===document.body.dataset.study);
  const query=new URLSearchParams(location.search);
  const clip=n=>Math.max(0,Math.min(6,Number.isFinite(n)?n:0));
  const numbered=n=>String(n).padStart(2,'0');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const sample=query.has('preview');
  let reduced=media.matches, active=-1, p=clip(Number(at??query.get('at'))), target=p;
  let w=innerWidth,h=innerHeight,mx=0,my=0,ax=0,ay=0, tick=0, clock=0, pending=0, scrolling=false;
  document.body.insertAdjacentHTML('beforeend',`
    <div id="s-travel" aria-hidden="true">${chapters.map(()=>'<div></div>').join('')}</div><div id="s-view"><main id="s-stage" aria-label="Abeer Das portfolio"></main>
    <header id="s-nav" class="s-chrome">
      <button id="s-home" aria-label="Abeer Das, beginning">${monogram}</button>
      <button class="s-axis st-micro" data-panel="cities">San Francisco <svg viewBox="0 0 70 16" aria-hidden="true" fill="currentColor"><circle cx="3" cy="10" r="2.3"/><path d="M4 9Q35 -4 66 9" stroke="currentColor" stroke-width=".9" stroke-dasharray="2 2" fill="none"/><circle cx="67" cy="10" r="2.3"/></svg> Toronto</button>
      <nav aria-label="Portfolio"><button id="s-work">Work</button><button data-panel="photos">Photos</button><button data-panel="archive">Index <span class="s-square" aria-hidden="true"><b></b><b></b><b></b><b></b></span></button></nav>
    </header>
    <footer id="s-transport" class="s-chrome">
      <button id="s-flags" data-panel="cities" aria-label="Bangladesh and Canada, open the two skylines" title="Two cities">${flags}<small>Two cities</small></button>
      <div class="s-track"><output id="s-count"></output><div role="group" aria-label="Chapters">${chapters.map(({title},i)=>`<button aria-label="${title}" data-pos="${i}" data-label="${title}"></button>`).join('')}</div></div>
      <button id="s-next"><span>Scroll</span><svg viewBox="0 0 16 24" fill="none" aria-hidden="true"><rect x="1.5" y="1" width="13" height="22" rx="6.5" stroke="currentColor"/><path d="M8 6V10" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/></svg></button>
    </footer></div>
    <dialog id="s-detail" aria-labelledby="s-heading"></dialog>
    <span class="s-screen-reader" aria-live="polite" id="s-announce"></span>`);
  const dialog=$('detail'),stage=$('stage'), track=[...document.querySelectorAll('.s-track [data-pos]')];
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const range=()=>Math.max(1,$('travel').offsetHeight-innerHeight);
  function updateActive(i){
    if(i===active)return;
    active=i;
    $('count').textContent=`${numbered(i+1)} / 07`;
    track.forEach((dot,n)=>dot.setAttribute('aria-current',String(n===i)));
    $('announce').textContent=chapters[i].title+' · '+chapters[i].label;
    $('next').querySelector('span').textContent=i===6?'Replay':'Scroll';
    $('next').setAttribute('aria-label',i===6?'Replay the story':'Next chapter');
  }
  function go(i,instant=false){
    if(dialog.open)dialog.close();
    target=clip(i);
    scrolling=false;
    window.scrollTo({top:range()*target/6,behavior:instant||reduced?'instant':'smooth'});
    if(instant||reduced)p=target;
    request();
  }
  const api={stage,photos,chapters,flags,email,links,go,gallery:(n=0)=>panels.open('photos',n),archive:()=>panels.open('archive')};
  const panels=window.studyDetails(api,dialog);
  function switchTo(delta){
    const next=editions[(current+editions.length+delta)%editions.length];
    if(window.studyReview)return window.studyReview.switch(next.id,active);
    location.href=next.url+'?at='+active;
  }
  // Keep the physical button and keyboard focus in place while the scene is replaced.
  if(!sample){
    let button=$('concept');
    if(!button){
      button=document.createElement('button');
      button.type='button';
      button.id='s-concept';
      button.setAttribute('aria-keyshortcuts','[ ]');
      button.innerHTML=`<span class="s-edition" aria-live="polite" aria-atomic="true"></span>
        <svg viewBox="0 0 22 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 8H20M13 1L20 8L13 15"/></svg>`;
      document.body.append(button);
    }
    const name=editions[current].title;
    const next=editions[(current+1)%editions.length].title;
    button.firstElementChild.innerHTML=`<span>${name}</span><small>${numbered(current+1)}/${numbered(editions.length)}</small>`;
    button.setAttribute('aria-label',`${name}, concept ${current+1} of ${editions.length}. Next concept, ${next}`);
    button.title=`Next concept · ${next}\nShift-click for previous`+(window.studyReview?'\nEsc for all concepts':'');
    listen(button,'click',e=>switchTo(e.shiftKey?-1:1));
  }
  listen(document,'click',e=>{
    const designs=e.target.closest('a[href^="index.html"]');
    if(designs){
      if(window.studyReview){e.preventDefault();window.studyReview.show()}
      else designs.href=`index.html?from=${editions[current].id}&at=${active}`;
      return;
    }
    const el=e.target.closest('[data-panel],[data-pos],a[href^="#"]');
    if(!el || e.defaultPrevented)return;
    if(el.hasAttribute('data-pos')) {e.preventDefault();go(+el.dataset.pos);return}
    const key=el.dataset.panel || el.getAttribute('href').slice(1);
    if(key==='work'){e.preventDefault();go(1)}
    else if(['cities','photos','spellbook','uwmaps','sibyl','projects','experience','archive'].includes(key)){
      e.preventDefault();panels.open(key)
    }
  });
  $('home').onclick=()=>go(0);
  $('work').onclick=()=>go(1);
  $('next').onclick=()=>go((active+1)%7);
  listen(window,'keydown',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
    if(dialog.open){panels.key(e);return}
    if(window.studyReview?.visible())return;
    if(e.key==='Escape'&&window.studyReview){window.studyReview.show();return}
    if(e.key==='['||e.key===']'){e.preventDefault();switchTo(e.key==='['?-1:1);return}
    if(e.target.closest?.('button,a') && (e.key==='Enter'||e.key===' '))return;
    const keys={ArrowDown:1,ArrowRight:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1,Home:-7,End:7};
    if(keys[e.key]){e.preventDefault();go(active+keys[e.key]);}
  });
  let scrollDistance=range();
  function onScroll(){
    if(dialog.open||window.studyReview?.visible())return;
    target=clip(6*window.scrollY/scrollDistance);
    scrolling=true;request()
  }
  listen(window,'scroll',onScroll,{passive:true});
  listen(window,'resize',()=>{
    w=innerWidth;h=innerHeight;scrollDistance=range();window.scrollTo(0,target*scrollDistance/6);request()
  });
  listen(window,'pointermove',e=>{ax=e.clientX/w*2-1;ay=e.clientY/h*2-1;request()},{passive:true});
  listen(document,'pointerleave',()=>{ax=ay=0});
  listen(media,'change',()=>{reduced=media.matches;request()});
  listen(document,'visibilitychange',request);
  listen(dialog,'close',request);
  const draw=window.studyArt[editions[current].id](api);
  const reportTheme=()=>document.querySelector('meta[name="theme-color"]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  reportTheme();
  const previewStart=performance.now();
  function request(){if(!signal.aborted&&!pending&&!document.hidden&&!dialog.open)pending=requestAnimationFrame(frame)}
  function frame(now){
    pending=0;
    if(dialog.open||document.hidden||signal.aborted)return;
    const dt=Math.max(0,Math.min(60,now-(tick||now)));
    tick=now;
    if(!reduced)clock+=dt*.001;
    if(window.studyReview?.visible()&&!reduced){
      ax=.35*Math.sin(clock*.69); ay=.2*Math.cos(clock*.53);
    }
    if(sample&&!reduced){
      const a=(now-previewStart)/1000;
      target=clip(Number(query.get('at')))+.17*Math.pow(Math.sin(a*.58),4);
      ax=.53*Math.sin(a*.7);ay=.37*Math.cos(a*.66);
    }
    const factor=reduced?1:1-Math.exp(-dt*.014);
    p+=(target-p)*factor;
    if(Math.abs(target-p)<.0003)p=target;
    mx+=((reduced?0:ax)-mx)*factor;my+=((reduced?0:ay)-my)*factor;
    const chapter=Math.round(clip(p));
    updateActive(chapter);
    // Hold on readable frames and move between them with a continuous first derivative.
    const frac=p-Math.floor(p);
    const q=Math.min(1,Math.max(0,(frac-.095)/.81));
    const pos=reduced?chapter:clip(Math.floor(p)+q*q*(3-2*q));
    draw({p:pos, time:clock, w,h,dpr:Math.min(sample?1.25:2,window.devicePixelRatio||1),mx,my,reduced});
    if(!reduced||scrolling)request();
    scrolling=false;
  }
  updateActive(Math.round(p));
  go(p,true);
  if(reduced){
    listen(document,'load',e=>{if(e.target.tagName==='IMG')request()},{capture:true});
    document.fonts?.ready.then(request);
    listen(window,'load',request);
    setTimeout(request,800);
  }
  const start=location.hash.slice(1);
  if(['spellbook','uwmaps','sibyl','projects','experience','archive','cities','photos'].includes(start))panels.open(start);
  return {
    active:()=>active, go,
    stop(){
      lifetime.abort();cancelAnimationFrame(pending);
      if(dialog.open)dialog.close();
      for(const id of ['view','travel','detail','announce'])$(id)?.remove();
    }
  };
};
if(!document.body.hasAttribute('data-review'))window.startStudy();
