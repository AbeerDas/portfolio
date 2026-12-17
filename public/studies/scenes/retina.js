window.studyArt.retina = function({stage,photos,chapters,go,gallery}){
  // A point cloud of tiny photographic prints. Each print has a 3-D position on
  // the cornea, a place in the contact sheet, and its own path between the two.
  document.documentElement.style.setProperty('--ink','#f9f7ef');
  document.documentElement.style.setProperty('--bg','#0a0a09');
  stage.innerHTML=`<style>
    .rt-back{position:absolute;inset:0;overflow:hidden;background:#0a0a09;isolation:isolate}
    .rt-im{width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
    .rt-info{pointer-events:none;position:absolute;left:6%;top:50%;width:34%;z-index:2}
    .rt-info h1{margin:.14em 0 .22em;font:470 min(7vw,14.2vh)/.91 var(--display);letter-spacing:-.044em}
    .rt-info p{margin:0;max-width:30ch;font:400 clamp(16px,1.29vw,24px)/1.48 var(--sans);text-wrap:pretty;letter-spacing:-.01em}
    .rt-info span{font:13px/1.3 var(--mono);color:#e29e77;text-transform:uppercase;letter-spacing:.08em}
    .rt-info a{display:inline-block;pointer-events:auto;padding:12px 0 5px;margin-top:9px;font-size:17px;border-bottom:1px solid currentColor}
    .rt-intro{position:absolute;left:0;right:0;top:21%;bottom:14%;pointer-events:none;text-align:center}
    .rt-intro h1{position:absolute;font:430 min(10vw,15vh)/.94 var(--display);letter-spacing:-.055em;bottom:0;left:0;width:100%;margin:0}
    .rt-intro p{font:14px/1.3 var(--mono);letter-spacing:.09em;text-transform:uppercase;text-align:center;margin:0;position:absolute;top:-9%;width:100%}
    .rt-open{position:absolute;transform:translate(-50%,-50%);opacity:0;cursor:zoom-in}
    .rt-open:focus-visible{opacity:1}
    @media(max-width:760px) and (orientation:portrait){
      .rt-intro{top:29%;bottom:23%}.rt-intro h1{font-size:17vw}.rt-intro p{top:-10%;font-size:12px}
      .rt-info{width:85%;left:7.5%;top:70%}.rt-info h1{font-size:min(10.8vw,6vh)}
      .rt-info p{font-size:16px;line-height:1.4;max-width:40ch}.rt-info a{font-size:16px;padding-top:6px}
    }
    @media(max-height:530px) and (orientation:landscape){
      .rt-info{width:42%}.rt-info h1{font-size:min(5.3vw,10.2vh)}.rt-info p{font-size:14px;line-height:1.34}.rt-info a{font-size:14px;margin:0}
      .rt-intro p{top:0;font-size:11px}.rt-intro h1{font-size:13vh}
    }
  </style>
  <div class="rt-back"><canvas class="rt-im"></canvas><div class="rt-intro"><h1>Abeer Das</h1><p>Product engineer</p></div><section class="rt-info" inert></section><button class="rt-open"></button></div>`;
  const el=s=>stage.querySelector(s),canvas=el('canvas'),ctx=canvas.getContext('2d');
  const info=el('.rt-info'),intro=el('.rt-intro'),hit=el('.rt-open');
  const {min,max,sin,cos,abs,PI,sqrt,pow}=Math;
  let seed=703;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const clamp=v=>max(0,min(1,v)),mix=(a,b,f)=>a+(b-a)*f;
  const count=84,rows=42,points=[];
  for(let y=0;y<rows;y++)for(let x=0;x<count;x++){
    const u=(x+.5)/count*2-1,v=(y+.5)/rows*2-1;
    const rad=Math.hypot(u,v*.398),a=Math.atan2(v*.398,u);
    const height=pow(max(0,1-abs(u)**1.48),1.32);
    const dy=v+.095*u+.026*Math.cos(6*u);
    const inEye=dy>-.87*height&&dy<.74*height;
    const lid=abs(dy+.91*height)<.048||abs(dy-.77*height)<.032;
    let value=lid?.75:inEye?(rad>.34?.6+.32*rand():rad>.14?.1+.20*rand()+.27*(.5+.5*cos(a*67)):.02):0;
    if(Math.hypot(u-.093,v*.398+.113)<.049)value=1;
    if(!value&&dy<-.84*height&&dy>-1.1*height&&rand()>.6)value=rand()*.64;
    points.push({x,y,u,v,rad,value,z:inEye?sqrt(max(0,1-rad*rad)):.07,j:Math.floor(rand()*photos.length),speed:.4+rand()*.8,size:.76+rand()*.24,turn:rand()*PI*2,dev:rand()-.5});
  }
  const plate=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const atlas=plate(14*44,36),ac=atlas.getContext('2d');
  let still=null;
  const reload=()=>{if(stage.isConnected && still)draw(still)};
  const originals=photos.map((item,i)=>{
    const im=new Image();
    im.onload=()=>{if(!stage.isConnected)return;ac.filter='grayscale(92%) contrast(1.1) brightness(1.6)';ac.drawImage(im,i*44,0,44,36);reload()};
    im.src=item.src;return im;
  });
  const prints=chapters.map(c=>{
    const im=new Image();im.onload=reload;im.src=c.image;return im;
  });
  let old=-1, select=0;
  hit.onclick=()=>{if(old===0||old===5)gallery(select);else info.querySelector('a').click()};
  hit.onpointermove=e=>{
    if(old!==0)return;
    const r=hit.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.left)/r.width*count),y=Math.floor((e.clientY-r.top)/r.height*rows);
    select=points[x+count*y]?.j||0;
  };
  function draw(state){
    const {p,w,h,mx,my,time,reduced,dpr}=state;
    still=reduced?state:null;
    const mobile=w<760&&w<h;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=w*dpr;canvas.height=h*dpr}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const open=clamp(p),f=Math.round(p),dist=abs(f-p)*2,scatter=dist*dist;
    const W=mix(min(mobile?w*1.07:w*.69,h*1.25),min(mobile?w*.86:w*.47,h*.83),open);
    const H=W*mix(.385,.627,open);
    const cx=mix(w*.5,w*(mobile?.5:.685),open),cy=mix(h*(mobile?.465:.435),h*(mobile?.326:.5),open);
    const stepX=W/count,stepY=H/rows;
    if(f!==old){
      const c=chapters[f];old=f;
      info.inert=!f;intro.inert=!!f;
      if(f)info.innerHTML=`<span>${c.label}</span><h1>${c.title}</h1><p>${c.body}</p><a href="${c.href}">${c.cta}</a>`;
      hit.setAttribute('aria-label',f===0?'Inspect a photograph':c.cta);
    }
    const selected=prints[f];
    const imgW=selected.naturalWidth/count,imgH=selected.naturalHeight/rows;
    const tilt=mx*.25*(1-open),yaw=my*.11*(1-open);
    for(const t of points){
      if(open===0&&!t.value)continue;
      const wave=sin(t.u*7+t.v*4+time*1.4)*.5;
      const energy=scatter*t.speed;
      const z=.28*t.z*(1-open)+energy*t.dev*.86;
      const pointX=t.u*cos(tilt)+t.z*sin(tilt)*.41;
      const pointY=t.v*cos(yaw)+t.z*sin(yaw)*.58;
      const s=1/(1-z*.56);
      const x=cx+(pointX+energy*cos(t.turn)*.47)*W*.5*s;
      const y=cy+(pointY+energy*sin(t.turn)*.94)*H*.5*s;
      const scale=(mix(t.size*(.83+wave*.09),1,open))*(1-energy*.48)*s;
      const dx=stepX*scale,dy=stepY*scale;
      ctx.globalAlpha=clamp(mix(t.value+sin(time*.8+t.u*7)*.055,.97,open)*(1-.4*scatter));
      if(f>0&&imgW&&imgH&&scatter<t.size*.84){
        ctx.drawImage(selected,t.x*imgW,t.y*imgH,imgW,imgH,x-dx*.5,y-dy*.5,dx+.05,dy+.05);
      }else{
        ctx.fillStyle='#736f66';ctx.fillRect(x-dx*.5,y-dy*.5,dx,dy);
        ctx.drawImage(atlas,44*t.j,0,44,36,x-dx*.5,y-dy*.5,dx,dy);
      }
    }
    ctx.globalAlpha=1;
    hit.style.cssText=`width:${W}px;height:${H}px;left:${cx}px;top:${cy}px`;
    intro.style.opacity=clamp(1-open*2.38);
    intro.style.transform=`translateY(${open*17}%)`;
    info.style.opacity=f?clamp(1-scatter*1.26):0;info.style.transform=`translateY(${-50+(f-p)*29}%)`;
  }
  return draw;
};
