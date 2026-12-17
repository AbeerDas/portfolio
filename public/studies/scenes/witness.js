window.studyArt.witness = function({stage,photos,chapters,go,gallery}){
  const style=document.documentElement.style;
  style.setProperty('--bg','#0a0b0a');style.setProperty('--ink','#f4f2e9');style.setProperty('--accent','#f6a46d');
  stage.innerHTML=`<style>
    .wi-world{position:absolute;inset:0;isolation:isolate;background:radial-gradient(ellipse 72% 80% at 50% 48%,#1b1b19,#090a09 76%);overflow:hidden}
    .wi-orbit{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
    .wi-heaven{position:absolute;left:0;top:0;aspect-ratio:1.5;transform-origin:center;mix-blend-mode:screen;border-radius:40%}
    .wi-heaven img{position:absolute;inset:0;width:100%;height:100%;display:block;filter:grayscale(1) invert(1) contrast(1.05) brightness(.92);mix-blend-mode:screen}
    .wi-heaven:after{position:absolute;inset:0;content:"";background:#ffdeb3;opacity:.45;mix-blend-mode:multiply;pointer-events:none}
    .wi-pupil{position:absolute;inset:0;clip-path:url(#wi-lid);transform:translateZ(0)}
    .wi-pupil img{mix-blend-mode:normal;mask-image:radial-gradient(ellipse 24% 32% at 49% 50%,#000 71%,transparent)}
    .wi-burn{position:absolute;left:49.2%;top:49.8%;width:8.8%;aspect-ratio:1;background:#0a0b0a;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 1px 2px #8888}
    .wi-burn:before{content:"";position:absolute;left:32%;top:21%;width:15%;aspect-ratio:1;background:#fff;border-radius:50%}
    .wi-vision{position:absolute;left:0;top:0;overflow:hidden;aspect-ratio:1.5;clip-path:url(#wi-lid);z-index:1}
    .wi-vision img{width:100%;height:100%;object-fit:cover;filter:grayscale(.8) brightness(.92);display:block;transition:filter 500ms}
    .wi-vision:hover img{filter:grayscale(.1)}
    .wi-hero{position:absolute;inset:0;pointer-events:none;color:#f1efe6}
    .wi-hero h1{margin:0;font:400 min(11.9vw,21vh)/.86 var(--serif);letter-spacing:-.018em}
    .wi-hero h1 span{position:absolute;left:6%;top:49%;transform:translateY(-50%)}
    .wi-hero h1 span+span{left:auto;right:8.5%;font-style:italic}
    .wi-role,.wi-hero p{position:absolute;left:0;width:100%;text-align:center;letter-spacing:.01em;font:400 clamp(15px,1.24vw,24px)/1.4 var(--sans);margin:0}
    .wi-role{top:16%}.wi-hero p{bottom:16%}
    .wi-hero p a{pointer-events:auto;border-bottom:1px solid #f9edde6b}
    .wi-page{position:absolute;top:50%;left:61%;width:32%;max-width:730px}
    .wi-page h2{font:400 min(9vw,17vh)/.92 var(--serif);letter-spacing:-.018em;margin:.18em 0 .25em}
    .wi-page span{font:13px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:#e4b48f}
    .wi-page p{font:400 clamp(16px,1.32vw,25px)/1.5 var(--sans);letter-spacing:-.012em;max-width:33ch;margin:0 0 17px}
    .wi-page a{display:inline-block;font-size:17px;line-height:2;border-bottom:1px solid #e4b48f}
    @media(max-width:760px) and (orientation:portrait){
      .wi-hero h1{font-size:min(21.6vw,11.4vh);display:flex;gap:.18em;position:absolute;top:18%;width:100%;justify-content:center}
      .wi-hero h1 span,.wi-hero h1 span+span{position:static;transform:none}
      .wi-role{top:auto;bottom:23%;font:400 32px/1.1 var(--serif)}.wi-hero p{bottom:17.5%;font-size:14px}
      .wi-page{left:8%;top:67%;width:84%}.wi-page h2{font-size:min(15vw,8vh)}
      .wi-page p{font-size:16px;margin-bottom:7px;line-height:1.35}
      .wi-page span{font-size:12px}.wi-page a{font-size:16px}
    }
    @media(max-height:560px) and (orientation:landscape){.wi-page{width:39%;left:56%}.wi-page h2{font-size:11vh}.wi-page p,.wi-page a{font-size:14px;margin:0}.wi-page span{font-size:11px}.wi-role{top:17%}.wi-hero p{bottom:17%}}
    </style>
    <div class="wi-world">
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="wi-lid" clipPathUnits="objectBoundingBox"><path/></clipPath></defs></svg>
      <div class="wi-heaven"><img src="${window.studyResource('media/engraving.png')}" alt="An engraved eye in moonlight"><div class="wi-pupil"><div style="position:absolute;inset:0"><img src="${window.studyResource('media/engraving.png')}" alt=""><div class="wi-burn"></div></div></div></div>
      <button tabindex="-1" class="wi-vision"><img alt=""></button>
      <canvas class="wi-orbit"></canvas>
      <div class="wi-hero"><h1><span>Abeer</span> <span>Das</span></h1><div class="wi-role">Product engineer</div><p>At <a href="#work">Theory Ventures</a> · Previously <a href="#spellbook">Spellbook</a></p></div>
      <section class="wi-page" inert></section>
    </div>`;
  const q=s=>stage.querySelector(s), vision=q('.wi-vision'), lid=q('#wi-lid path'), plate=q('.wi-heaven'), orbit=q('canvas'), page=q('.wi-page'),iris=q('.wi-pupil>div'),intro=q('.wi-hero');
  const ctx=orbit.getContext('2d'),tau=Math.PI*2,clamp=t=>Math.max(0,Math.min(1,t));
  const dust=Array.from({length:205},(_,i)=>[.5+.493*Math.sin(i*237.19),.5+.425*Math.sin((i+219)*12.92),.35+.6*(i%4)/3]);
  let old=-1;
  return ({p,time,w,h,dpr,mx,my,reduced})=>{
    const mobile=w<=760&&w<h;
    const t=clamp(p),i=Math.round(p),gap=Math.abs(i-p),blink=Math.pow(gap*2,4);
    const idle=reduced?0:Math.pow(Math.max(0,Math.cos(.94*time+2.4)),410);
    const amount=1-Math.max(blink,idle)*.98;
    const cy=.556,u=cy-.345*amount,b=cy+.256*amount;
    lid.setAttribute('d',`M.137 .562C.362 ${u} .608 ${u} .828 .553C.615 ${b} .429 ${b} .137 .562Z`);
    const eyeW=mobile?Math.min(1.22*w,.68*h)*(1-.11*t):Math.min(w*(.449+.179*t),h*(.83+.27*t));
    const cx=w*(mobile?.5:.50-.19*t)+mx*6,eyeY=h*(mobile?.49-.19*t:.498)+my*6;
    const tx=`translate3d(${cx-eyeW/2}px,${eyeY-eyeW/3}px,0)`;
    plate.style.width=vision.style.width=eyeW+'px';plate.style.transform=tx;vision.style.transform=tx;
    iris.style.transform=`translate(${mx*1.9+.38*Math.sin(time*.97)}%,${my*1.4}%)`;
    plate.style.opacity=.92-blink*.68;
    vision.style.opacity=i?clamp(1-gap*2.04):0;
    vision.style.pointerEvents=i?'auto':'none';
    vision.firstChild.style.transform=`scale(${1.01+gap*.64}) translate(${mx*1.4}%,${my*1.3}%)`;
    if(old!==i){
      intro.inert=i!==0;page.inert=!i;
      const c=chapters[i];old=i;
      if(i){
        page.innerHTML=`<span>${c.label}</span><h2>${c.title}</h2><p>${c.body}</p><a href="${c.href}">${c.cta}</a>`;
        vision.firstChild.src=c.image;
        vision.setAttribute('aria-label',c.cta);vision.onclick=()=>q('.wi-page a').click();
      }else{vision.setAttribute('aria-hidden','true');vision.firstChild.removeAttribute('src')}
      if(i)vision.removeAttribute('aria-hidden');
    }
    intro.style.opacity=clamp(1-p*2.45);
    intro.style.transform=`scale(${1-.095*t})`;
    page.style.opacity=i?clamp(1-gap*2.1):0;
    page.style.transform=`translateY(${-50+(i-p)*26}%)`;
    if(orbit.width!==Math.round(w*dpr)||orbit.height!==Math.round(h*dpr)){orbit.width=w*dpr;orbit.height=h*dpr}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fff6da';
    for(const [x,y,r] of dust){
      ctx.globalAlpha=.2+.15*Math.cos(21*x+time*.55);
      ctx.fillRect(w*x+mx*r*7,y*h+my*r*9,r,r)
    }
    ctx.globalAlpha=1;
    ctx.save();ctx.translate(cx,eyeY);ctx.rotate(-.16+.22*Math.sin(p*1.74));
    for(let j=0;j<2;j++){
      const radius=eyeW*(.475+j*.026),rh=eyeW*(.303+j*.026);
      ctx.beginPath();ctx.ellipse(0,0,radius,rh,0,0,tau);ctx.strokeStyle=j?'#f6e1c52b':'#f6e1c569';ctx.lineWidth=.65;ctx.setLineDash(j?[1,6]:[]);ctx.stroke();
      const phi=(time*.15+p*2.6)+Math.PI*j;
      ctx.fillStyle=j?'#f7edd8':'#ffae72';ctx.beginPath();ctx.arc(Math.cos(phi)*radius,Math.sin(phi)*rh,j?2:3.5,0,tau);ctx.fill();
    }
    ctx.restore();
  }
};
