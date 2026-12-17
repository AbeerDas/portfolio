window.studyArt.gaze = function({stage,chapters,photos,go,flags,links,gallery}){
  document.documentElement.style.setProperty('--bg','#fff');
  document.documentElement.style.setProperty('--ink','#11110f');
  stage.innerHTML=`<style>
  .s-chrome{display:none}
  #s-stage{background:#fff}
  .gaze-copy{position:absolute;z-index:2;top:50%;left:8.4%;width:37.8%;transform:translateY(-50%);will-change:transform}
  .gaze-copy h1{margin:0;font:400 clamp(68px,10vw,25vh)/.99 var(--serif);letter-spacing:-.022em;white-space:nowrap}
  .gaze-copy nav{margin:clamp(22px,2.1vw,38px) 0 0 .4vw;display:flex;gap:clamp(19px,2.15vw,45px);align-items:center}
  .gaze-copy nav button,.gaze-action{position:relative;min-height:40px;font:450 clamp(16px,1.23vw,23px)/1.3 var(--sans);letter-spacing:-.025em}
  .gaze-copy nav button:after,.gaze-action:after{content:"";position:absolute;height:1px;bottom:6px;left:0;right:0;background:currentColor;transform:scaleX(0);transform-origin:0 50%;transition:transform .4s cubic-bezier(.2,.65,.24,1)}
  .gaze-copy nav button:hover:after,.gaze-action:after{transform:scaleX(1)}
  .gaze-action:hover:after{transform:scaleX(.15)}
  .gaze-eye{position:absolute;top:50%;left:70%;width:min(49vw,114vh);aspect-ratio:3/2;transform:translate(-50%,-50%);margin:0;isolation:isolate;cursor:default}
  .gaze-eye>img,.gaze-move,.gaze-photo{width:100%;height:100%;position:absolute;inset:0;pointer-events:none;user-select:none}
  .gaze-move{clip-path:url(#ink-eye);overflow:hidden}
  .gaze-move img{width:100%;height:100%;display:block;will-change:transform;mask-image:radial-gradient(ellipse 25% 32% at 49% 50%,black 68%,transparent 100%)}
  .gaze-photo{overflow:hidden;position:absolute;bottom:0;mix-blend-mode:normal}
  .gaze-photo img{width:100%;height:100%;object-fit:cover;filter:grayscale(1);transition:filter .6s}
  .gaze-photo:hover img{filter:grayscale(0)}
  .gaze-work{position:absolute;top:50%;left:8.8%;width:35%;transform:translateY(-50%);opacity:0}
  .gaze-work h2{font:normal clamp(50px,7vw,16vh)/1 var(--serif);letter-spacing:-.022em;margin:.22em 0 .28em}
  .gaze-work p{max-width:35ch;margin:0 0 20px;font:400 clamp(16px,1.35vw,24px)/1.52 var(--sans);letter-spacing:-.012em}
  .gaze-work small{font:400 14px/1.5 var(--sans)}
  .gaze-action{display:inline-flex;align-items:center}
  .gaze-return{position:absolute;bottom:var(--base);height:var(--rail);left:8.8%;right:calc(var(--corner) + var(--switch-width) + 28px);display:flex;justify-content:space-between;align-items:center;font-size:15px;opacity:0}
  .gaze-return button{min-height:40px}
  @media(max-width:760px) and (orientation:portrait){
    .gaze-copy,.gaze-work{top:71%;width:86%;left:8%}
    .gaze-copy h1{font-size:23vw}
    .gaze-copy nav{gap:7vw;margin-top:18px}
    .gaze-eye{left:50%;width:min(91vw,65vh);top:32%}
    .gaze-work{top:68%}
    .gaze-work h2{font-size:min(13vw,7.3vh)}
    .gaze-work p{font-size:16px;line-height:1.4;margin-bottom:8px}
    .gaze-return{left:var(--edge);right:calc(var(--corner) + var(--switch-width) + 16px);font-size:14px}
    .gaze-return .st-flag{gap:5px}
    .gaze-return .st-flag svg{width:21px}
  }
  @media(max-height:570px) and (orientation:landscape){
    .gaze-copy,.gaze-work{left:6%;width:42%}
    .gaze-copy nav{margin-top:12px}
    .gaze-copy nav button{font-size:14px}
    .gaze-work h2{font-size:min(6.4vw,12vh);margin:.1em 0}
    .gaze-work p{font-size:14px;line-height:1.3;margin-bottom:5px}
    .gaze-return{left:6%}
  }
  </style>
  <section class="gaze-copy"><h1>Abeer Das</h1><nav aria-label="Abeer Das"><button data-panel="projects">Projects</button><button data-panel="experience">Experience</button><button data-panel="photos">Photos</button></nav></section>
  <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><clipPath id="ink-eye" clipPathUnits="objectBoundingBox"><path d="M.179 .573 C.25 .437 .351 .288 .494 .302 C.64 .306 .735 .45 .8 .55 C.733 .575 .651 .744 .491 .735 C.318 .728 .288 .613 .179 .607Z"/></clipPath></defs></svg>
  <figure class="gaze-eye"><img src="${window.studyResource('media/engraving.png')}" alt="A finely engraved eye"><div class="gaze-move"><img alt="" src="${window.studyResource('media/engraving.png')}"></div><button class="gaze-photo" tabindex="-1" hidden><img alt=""></button></figure>
  <article class="gaze-work" inert></article>
  <div class="gaze-return" inert><button data-pos="0">Abeer Das</button><button data-panel="cities" aria-label="Two cities">${flags}</button><button data-panel="archive">Index</button></div>`;
  const q=s=>stage.querySelector(s), eye=q('.gaze-eye'),iris=q('.gaze-move img'), panel=q('.gaze-work'),intro=q('.gaze-copy'), nav=q('.gaze-return'),photo=q('.gaze-photo');
  let last=-1,look=false;
  intro.querySelectorAll('button').forEach(el=>{
    el.addEventListener('pointerenter',()=>look=true);
    el.addEventListener('pointerleave',()=>look=false);
  });
  const clamp=a=>Math.min(1,Math.max(0,a));
  return ({p,time,mx,my,w,h,reduced})=>{
    const mobile=w<=760&&w<h, i=Math.round(p), a=Math.min(1,p),v=Math.abs(i-p);
    const irx=reduced?0:(mx-.38)*1.48+.16*Math.sin(1.15*time)+.12*Math.sin(2.16*time)-.4*Number(look);
    const iry=reduced?0:my*1.18+.17*Math.cos(.95*time)+.14*Math.sin(time*1.77)+.39*Number(look);
    iris.style.transform=`translate3d(${irx}%,${iry}%,0)`;
    if(i!==last){
      last=i;
      const c=chapters[i];
      intro.inert=i!==0;nav.inert=panel.inert=!i;
      photo.hidden=!i;
      if(i){
        panel.innerHTML=`<small>${c.label}</small><h2>${c.title}</h2><p>${c.body}</p><a class="gaze-action" href="${c.href}">${c.cta}</a>`;
        photo.firstElementChild.src=c.image;
        photo.setAttribute('aria-label',c.cta);
        photo.onclick=()=>panel.querySelector('a').click();
      }
    }
    const f=clamp(1-v*2.26);
    intro.style.opacity=clamp(1-p*2.6);
    intro.style.transform=`translate3d(0,${-50-a*19}%,0)`;
    panel.style.opacity=i?f:0;
    panel.style.transform=`translate3d(0,${-50+(i-p)*13}%,0)`;
    nav.style.opacity=clamp((a-.6)*2.5);
    eye.style.transform=`translate(-50%,${-50-a*(mobile?12:0)}%) scale(${1+Math.sin(v*Math.PI)*.055})`;
    photo.style.clipPath=`circle(${(f*f*60+4).toFixed(2)}% at 49.2% 50%)`;
    photo.style.opacity=clamp(1-v*2.03);
    photo.style.pointerEvents=i?'auto':'none';
    if(i)photo.firstElementChild.style.transform=`scale(${1+v*.45})`;
  }
};
