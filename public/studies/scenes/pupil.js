window.studyArt.pupil = function({stage,chapters,photos,go,gallery}){
  // A macro view of the iris, painted once in polar coordinates. Three independent
  // rings model dilation. The visitor travels through the dark centre of each ring.
  const doc=document.documentElement.style;
  doc.setProperty('--bg','#050707');doc.setProperty('--ink','#f3f3ee');doc.setProperty('--accent','#b0d1be');
  stage.innerHTML=`<style>
  .pu-dark{position:absolute;inset:0;isolation:isolate;background:radial-gradient(ellipse farthest-side at 70% 50%,#222620,#050707)}
  .pu-canvas,.pu-shade{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .pu-shade{background:linear-gradient(90deg,#060808cd 2%,#0608085a 33%,transparent 55%),linear-gradient(0deg,#040606ca,transparent 19%,transparent 85%,#040606bc)}
  .pu-title{position:absolute;left:7.2%;width:36%;top:50%;transform:translateY(-50%);pointer-events:none}
  .pu-title h1{font:400 min(8vw,16vh)/.9 var(--serif);letter-spacing:-.019em;margin:.18em 0 .26em}
  .pu-title p{font:400 clamp(16px,1.33vw,25px)/1.48 var(--sans);max-width:32ch;margin:0;letter-spacing:-.01em;text-wrap:pretty}
  .pu-title small{font:400 12px/1.4 var(--mono);letter-spacing:.125em;text-transform:uppercase;color:#bfd6c5}
  .pu-title[data-i="0"] h1{font:500 min(13vw,24vh)/.845 var(--display);letter-spacing:-.046em;margin:.11em 0 .2em}
  .pu-title[data-i="0"] p{font-size:clamp(17px,1.62vw,27px);max-width:25ch}
  .pu-title a{display:inline-block;pointer-events:auto;margin-top:19px;line-height:2.2;font-size:clamp(16px,1.12vw,23px);border-bottom:1px solid #bdddc5;transition:color .3s}
  .pu-title a:hover{color:#aeebbf}
  .pu-portal{position:absolute;overflow:hidden;border-radius:50%;isolation:isolate;background:#000}
  .pu-portal img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.24);transition:filter .45s}
  .pu-portal:after{content:"";position:absolute;inset:-1px;box-shadow:inset 0 0 3.7vw #000c;border-radius:50%;pointer-events:none}
  .pu-portal:hover img{filter:saturate(.92)}
  .pu-portal .pu-mark{position:absolute;transform:translate(-50%,-50%);left:50%;top:50%;font:400 13px var(--mono);letter-spacing:.13em;color:#f0f0e8}
  .pu-portal .pu-mark:after{content:"";width:3px;height:3px;position:absolute;border:1px solid;border-radius:50%;left:47%;top:180%}
  .pu-scale{position:absolute;top:50%;left:2.2%;height:42%;width:12px;transform:translateY(-50%);background:repeating-linear-gradient(transparent 0 5px,#e5ebdb99 5px 6px);mask-image:linear-gradient(transparent,black 30%,black 70%,transparent)}
  @media(max-width:750px) and (orientation:portrait){
    .pu-shade{background:linear-gradient(#020202cc,transparent 19%,transparent 44%,#050606e6 68%,#050606 87%)}
    .pu-title{width:84%;left:8%;top:71%}.pu-title br{display:none}.pu-title h1{font-size:min(13.6vw,7.7vh)}
    .pu-title[data-i="0"] h1{font-size:min(16vw,9vh);letter-spacing:-.04em}
    .pu-title p,.pu-title[data-i="0"] p{font-size:16px;line-height:1.4;max-width:39ch}
    .pu-title a{margin-top:8px}.pu-scale{display:none}
  }
  @media(max-height:540px) and (orientation:landscape){
    .pu-title{left:6%;width:42%}.pu-title h1{font-size:min(6vw,11vh)}.pu-title[data-i="0"] h1{font-size:17vh}
    .pu-title p,.pu-title[data-i="0"] p{line-height:1.3;font-size:14px}.pu-title a{margin-top:5px;font-size:14px}
    .pu-title small{font-size:11px}
  }
  </style><div class="pu-dark"><canvas class="pu-canvas"></canvas><button class="pu-portal" tabindex="-1"><img alt=""><span class="pu-mark">ENTER</span></button><div class="pu-shade"></div><div class="pu-scale"></div><section class="pu-title"></section></div>`;
  const q=s=>stage.querySelector(s);
  const canvas=q('canvas'),ctx=canvas.getContext('2d'),title=q('.pu-title'),portal=q('.pu-portal'),img=q('.pu-portal img'),mark=q('.pu-mark');
  let seed=3121;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const {sin,cos,PI,pow}=Math, TAU=PI*2;
  function fibres(){
    const c=document.createElement('canvas');c.width=c.height=1680;
    const g=c.getContext('2d');g.translate(840,840);
    function field(r,a,b){
      return a+.017*sin(8*a+6*r)+.016*sin(a*13-8*r+b)+.005*sin(47*a-12*r)+.002*sin(100*a+24*r+b);
    }
    const fade=g.createRadialGradient(0,0,0,0,0,830);
    for(const [x,color] of [[0,'#010303'],[.274,'#010303'],[.29,'#0c1210'],[.39,'#776442'],[.47,'#464c39'],[.54,'#313528'],[.7,'#34443d'],[.95,'#141c20'],[1,'#05070700']])fade.addColorStop(x,color);
    g.fillStyle=fade;g.fillRect(-840,-840,1680,1680);
    for(let n=0;n<9600;n++){
      const a=random()*TAU,seed=random()*.5;
      const band=.494+.048*sin(a*7)+.021*sin(a*44)+.03*cos(a*13)+.018*sin(a*123);
      const inside=n%3===0;
      const start=inside?.279+random()*.055:(n%4?band-.038+random()*.12:.33+random()*.54);
      const end=inside?band+random()*.12:.86+random()*.125;
      const hue=random();
      g.beginPath();
      for(let j=0;j<=28;j++){
        const r=start+(end-start)*j/28;
        const angle=field(r,a,seed)+(random()-.5)*.005;
        const x=r*cos(angle)*819,y=r*sin(angle)*819;
        if(!j)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.lineWidth=n<800?3+random()*4:.28+random()*1.6;
      g.globalAlpha=.11+pow(random(),4)*.61;
      g.strokeStyle=hue>.62?(inside?'#ffd898':hue>.95?'#ffeab2':'#c4e6d1'):'#020604';g.stroke();
    }
    g.globalCompositeOperation='screen';
    for(let k=0;k<8000;k++){
      const a=random()*TAU,r=240+random()*500;
      g.globalAlpha=random()*.58;g.fillStyle=random()>.6?'#b9a064':'#9cae92';
      g.fillRect(cos(a)*r,sin(a)*r,1+random(),1+random());
    }
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
    const mask=g.createRadialGradient(0,0,120,0,0,820);
    for(const [x,c] of [[0,'#000'],[.145,'#000'],[.195,'#0003'],[.38,'#0000'],[.7,'#0004'],[1,'#000e']])mask.addColorStop(x,c);
    g.fillStyle=mask;g.beginPath();g.arc(0,0,820,0,TAU);g.fill();
    return c;
  }
  const disc=fibres();let i=-1;
  portal.onclick=()=>{if(i===0)go(1);else if(i===5)gallery(0);else q('.pu-title a').click()};
  return ({time,p,mx,my,w,h,dpr,reduced})=>{
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const m=w<=750&&h>w;
    const current=Math.round(p),v=Math.abs(p-current)*2, openness=1-v*v;
    if(i!==current){
      i=current;
      const c=chapters[i];title.dataset.i=i;
      title.innerHTML=`<small>${c.label}</small><h1>${i?c.title:'Abeer <br>Das'}</h1><p>${i?c.body:'Building AI tools at Theory Ventures. Previously at Spellbook.'}</p>${i?`<a href="${c.href}">${c.cta}</a>`:''}`;
      if(i)img.src=c.image;
      mark.style.display=i?'none':'block';img.style.display=i?'block':'none';
      portal.setAttribute('aria-label',i?c.cta:'Selected work');
    }
    const radius=(m?Math.min(w*.65,h*.33):Math.min(w*.404,h*.65));
    const x=w*(m?.50:.735)+(mx*.023+Math.sin(time*.47)*.004)*radius;
    const y=h*(m?.315:.5)+my*.04*radius;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(x,y);ctx.rotate(.06*sin(.26*time)+p*.96);
    const zoom=1+.018*sin(1.19*time)+(i?.18:0)+2.38*pow(v,3);
    ctx.scale(zoom,zoom);ctx.drawImage(disc,-radius,-radius,2*radius,2*radius);
    ctx.restore();
    const aperture=(i?.446:.24)*(1+v*v*.56)*radius;
    ctx.save();ctx.translate(x,y);
    for(let j=0;j<340;j++){
      const a=j/340*TAU+.002*time-.09*p;
      const r=aperture+radius*.038;
      ctx.beginPath();ctx.moveTo(r*cos(a),r*sin(a));
      const l=j%17===0?10:j%5===0?4:1.5;
      ctx.lineTo((r+l)*cos(a),(r+l)*sin(a));
      ctx.strokeStyle=j%17===0?'#fff9dcaa':'#fff9dc45';ctx.lineWidth=.8;ctx.stroke();
    }
    ctx.restore();
    const shadow=ctx.createLinearGradient(0,0,0,h);
    shadow.addColorStop(0,'#0104049c');shadow.addColorStop(.38,'#01030300');shadow.addColorStop(.79,'#01030300');shadow.addColorStop(1,'#01030398');
    ctx.fillStyle=shadow;ctx.fillRect(0,0,w,h);
    const glare=ctx.createRadialGradient(x+radius*.35,y-radius*.36,0,x+radius*.35,y-radius*.36,radius*.18);
    glare.addColorStop(0,'#fffbe63c');glare.addColorStop(1,'#fffffa00');ctx.fillStyle=glare;ctx.fillRect(0,0,w,h);
    portal.style.cssText=`width:${2*aperture}px;height:${2*aperture}px;left:${x-aperture}px;top:${y-aperture}px;opacity:${openness};`;
    img.style.transform=`scale(${1.11+v*.8}) translate(${mx*4}%,${my*4}%)`;
    title.style.opacity=Math.max(0,1-v**3*1.2);
    title.style.transform=`translateY(${-50+(i-p)*28}%)`;
  };
};
