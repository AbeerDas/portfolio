/* Echo. A two-colour concert poster, typeset on a rolling press.
   The same print goes through two projections: turning metal slats above
   the waterline and the broken reflection underneath. */
window.studyArt.echo = function drawEcho(api) {
  'use strict';
  const {stage, photos, chapters} = api;
  const ink = '#121211', paper = '#f4f3ed', red = '#ee351e';
  const root = document.documentElement.style;
  root.setProperty('--ink', ink);
  root.setProperty('--bg', paper);
  root.setProperty('--accent', '#c62d17');
  document.body.style.background = paper;
  stage.innerHTML = `
    <style>
      .echo { position:absolute; inset:0; overflow:hidden; isolation:isolate; color:var(--ink); background:var(--bg); }
      .echo-main,.echo-paper { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; display:block; }
      .echo-paper { opacity:.075; mix-blend-mode:multiply; z-index:5; }
      .echo .echo-info { position:absolute; left:var(--edge); right:var(--edge);
        display:grid; grid-template-columns:33% 43% 24%; align-items:start;
        font-family:var(--sans); line-height:1.2; transform-origin:50% 0; }
      .echo h2,.echo p { color:inherit; padding:0; margin:0; }
      .echo h2 { font:600 clamp(26px,3.05vw,66px)/1.02 var(--display); letter-spacing:-.052em; }
      .echo .echo-date { margin-top:.5em; font:500 clamp(14px,1.15vw,21px)/1.2 var(--sans); letter-spacing:-.015em; }
      .echo .echo-prose { font-size:clamp(17px,1.45vw,28px); line-height:1.32;
        font-weight:450; letter-spacing:-.022em; max-width:39ch; text-wrap:pretty; }
      .echo .echo-action { justify-self:end; display:inline-flex; align-items:center; min-height:44px;
        gap:12px; font:550 clamp(17px,1.42vw,28px)/1.3 var(--sans); letter-spacing:-.025em; }
      .echo .echo-action span { display:block; position:relative; }
      .echo .echo-action span:after { content:''; position:absolute; bottom:-.22em; height:2px; left:0; right:0;
        background:currentColor; transition:transform .45s cubic-bezier(.2,.7,.18,1); transform-origin:0 50%; }
      .echo .echo-action:hover span:after { transform:scaleX(.38); background:var(--accent); }
      .echo .echo-action:hover { color:var(--accent); }
      .echo .echo-cut { display:block; position:absolute; border-radius:100%; cursor:zoom-in;
        background:transparent; outline-offset:5px; }
      .echo .echo-cut:focus-visible { outline:2px solid var(--accent); }
      .echo-narrow .echo-info { display:flex; flex-direction:column; gap:11px; align-items:flex-start; }
      .echo-narrow .echo-meta { display:flex; align-items:baseline; gap:14px; }
      .echo-narrow h2 { font-size:clamp(26px,7.25vw,48px); }
      .echo-narrow .echo-date { margin:0; }
      .echo-narrow .echo-prose { font-size:clamp(16px,3.65vw,21px); line-height:1.3; max-width:45ch; }
      .echo-narrow .echo-action { font-size:clamp(16px,3.75vw,21px); min-height:38px; }
      .echo-tight .echo-info { grid-template-columns:31% 47% 22%; }
      .echo-tight h2 { font-size:clamp(18px,3.2vw,30px); }
      .echo-tight .echo-date { font-size:13px; }
      .echo-tight .echo-prose, .echo-tight .echo-action { font-size:clamp(13px,1.98vw,17px); line-height:1.21; }
      .echo-tight .echo-action { min-height:30px; }
      @media (max-height:585px) {
        .echo-narrow .echo-info { gap:6px; }
        .echo-narrow .echo-prose { font-size:15px; }
        .echo-narrow .echo-action { min-height:29px; }
      }
    </style>
    <div class="echo">
      <h1 class="s-screen-reader"></h1>
      <canvas class="echo-main" aria-hidden="true"></canvas>
      <div class="echo-info">
        <div class="echo-meta"><h2></h2><p class="echo-date"></p></div>
        <p class="echo-prose"></p>
        <a class="echo-action"><span></span></a>
      </div>
      <a class="echo-cut"></a>
      <div class="echo-paper"></div>
    </div>`;

  const get = sel => stage.querySelector(sel);
  const shell = get('.echo'), canvas = get('.echo-main');
  const ctx = canvas.getContext('2d');
  const info = get('.echo-info'), cut = get('.echo-cut'), action = get('.echo-action');
  const clamp = (x, a=0,b=1) => Math.min(b, Math.max(a, x));
  const ease = x => (x=clamp(x),x*x*(3-2*x));
  const {sin,cos,PI} = Math;
  function surface(w, h) {
    const sheet = document.createElement('canvas');
    sheet.width = Math.max(1,Math.round(w));
    sheet.height = Math.max(1,Math.round(h));
    return sheet;
  }

  // Tiny flecks in a matte uncoated sheet. No sampling of the photographs.
  const grain = surface(196,196), grainCtx = grain.getContext('2d');
  const grainPixels = grainCtx.createImageData(196,196);
  let seed = 229;
  for (let i=0; i<grainPixels.data.length; i+=4) {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    grainPixels.data[i]=grainPixels.data[i+1]=grainPixels.data[i+2]=seed>>>24;
    grainPixels.data[i+3]=255;
  }
  grainCtx.putImageData(grainPixels,0,0);
  get('.echo-paper').style.backgroundImage='url('+grain.toDataURL()+')';

  // Drawn on a 100-unit cap line. The widths and side bearings are optical,
  // so a word can be set to the width of the screen without waiting for fonts.
  const alphabet = {
    A:[93,'M0 100L24 0H69L93 100H62L59 82H34L31 100Z M37 62H56L46.5 14Z'],
    B:[84,'M0 0H49Q81 0 81 24Q81 43 65 47Q84 51 84 72Q84 100 49 100H0Z M30 18V39H41Q52 39 52 28.5Q52 18 41 18Z M30 58V81H42Q54 81 54 69.5Q54 58 42 58Z'],
    C:[88,'M88 39H57V33Q57 19 45 19Q32 19 32 36V64Q32 81 45 81Q57 81 57 65V59H88V65Q88 100 45 100Q0 100 0 56V44Q0 0 45 0Q88 0 88 35Z'],
    D:[87,'M0 0H42Q87 0 87 43V58Q87 100 42 100H0Z M31 20V80H39Q55 80 55 62V38Q55 20 39 20Z'],
    E:[74,'M0 0H74V21H31V39H69V59H31V79H74V100H0Z'],
    H:[88,'M0 0H31V38H57V0H88V100H57V60H31V100H0Z'],
    I:[31,'M0 0H31V100H0Z'],
    K:[92,'M0 0H31V40L56 0H91L59 44L92 100H57L39 65L31 76V100H0Z'],
    L:[69,'M0 0H31V78H69V100H0Z'],
    M:[115,'M0 0H42L57.5 57L73 0H115V100H87V40L71 100H44L28 40V100H0Z'],
    N:[89,'M0 0H30L61 49V0H89V100H61L28 48V100H0Z'],
    O:[91,'M45.5 0Q91 0 91 43V57Q91 100 45.5 100Q0 100 0 57V43Q0 0 45.5 0Z M45.5 19Q31 19 31 37V63Q31 81 45.5 81Q60 81 60 63V37Q60 19 45.5 19Z'],
    P:[83,'M0 0H45Q83 0 83 34Q83 68 45 68H31V100H0Z M31 19V49H40Q53 49 53 34Q53 19 40 19Z'],
    R:[87,'M0 0H46Q84 0 84 30Q84 51 64 56L87 100H54L35 62H31V100H0Z M31 19V43H41Q54 43 54 31Q54 19 41 19Z'],
    S:[85,'M83 30H53Q53 18 41 18Q31 18 31 25Q31 32 45 35C73 41 85 48 85 68Q85 100 42 100Q0 100 0 66H30Q30 80.5 43 80.5Q54 80.5 54 73Q54 66 40 63C12 57 1 50 1 31Q1 0 42 0Q83 0 83 30Z'],
    T:[83,'M0 0H83V22H57V100H26V22H0Z'],
    U:[89,'M0 0H31V64Q31 80 44.5 80Q58 80 58 64V0H89V62Q89 100 44.5 100Q0 100 0 62Z'],
    V:[93,'M0 0H32L46.5 75L61 0H93L68 100H25Z'],
    W:[126,'M0 0H29L39 62L50 0H76L87 62L97 0H126L104 100H74L63 43L52 100H22Z'],
    Y:[95,'M0 0H33L47.5 36L62 0H95L63 61V100H32V61Z']
  };
  for (const glyph of Object.values(alphabet)) glyph[1] = new Path2D(glyph[1]);
  const widthOf = text => [...text].reduce((sum,c) => sum + alphabet[c][0] + 5, -5);

  function typeset(c, text, x, y, w, h) {
    if (!text) return;
    c.save();
    c.translate(x,y);
    c.scale(w/widthOf(text),h/100);
    c.fillStyle=ink;
    for (const letter of text) {
      const [width,path] = alphabet[letter];
      c.fill(path,'evenodd');
      c.translate(width+5,0);
    }
    c.restore();
  }

  // The circle acts as a moving photogravure in the type. It is also a real link.
  const art = [
    {line:'ABEER*DAS', small:['ABEER','*DAS'], photo:2, fx:.3, fy:.5},
    {line:'THEORY*VENTURES', small:['THEORY*','VENTURES'], photo:6, fx:.38, fy:.58},
    {line:'*SPELLBOOK', small:['SPELL','BOOK*'], fx:.53,fy:.4},
    {line:'UW*MAPS', small:['UW*','MAPS'], fx:.5,fy:.5, crop:[.51,.155,.431,.77]},
    {line:'SIBYL*', small:['*','SIBYL'], photo:5, fx:.57, fy:.52},
    {line:'*PHOTOS', small:['*','PHOTOS'], photo:0, fx:.92, fy:.52},
    {line:'CONTACT*', small:['*','CONTACT'], photo:10, fx:.54, fy:.54}
  ];
  let W=0,H=0,scale=1,edge,top,lineW,lineH,horizon,depth,mobile,small,active=-1;
  const prints = new Map();
  art.forEach((a,n) => {
    a.image = new Image();
    a.image.addEventListener('load',()=>{prints.delete(n);});
    a.image.src=a.photo==null ? chapters[n].image : photos[a.photo].src;
  });

  function layout(w,h,dpr) {
    W=w; H=h; scale=Math.min(dpr, 2560/W);
    canvas.width=Math.round(w*scale);
    canvas.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    mobile = (w<720 && h>w*.88) || h>w*1.16;
    small = !mobile && (w<810 || h<520);
    shell.classList.toggle('echo-narrow',mobile);
    shell.classList.toggle('echo-tight',small);
    edge = Math.round(clamp(w*.032,20,76));
    lineW=w-edge*2;

    const upper = small ? 60 : 76;
    const copySpace = mobile ? (h<585?145:Math.max(174, Math.min(228,w*.33))) :
      small ? 82 : Math.max(102,Math.min(158,w*.087));
    const lower = small ? 58 : mobile ? 82 : Math.max(87,h*.115);
    const infoY = h - lower - copySpace;
    info.style.top = infoY+'px';

    const field = Math.max(65, infoY - upper);
    const setHeight = Math.min(field*(mobile ? .93 : .86),lineW*(mobile?1.31:.64));
    top = Math.round(upper+(field-setHeight)*.51);
    lineH = Math.round(setHeight*(mobile ? .725 : .615));
    horizon = top+lineH;
    depth = Math.max(12,setHeight-lineH);
    prints.clear();
  }

  function getPrint(n) {
    if (prints.has(n)) return prints.get(n);
    const a=art[n];
    const plate=surface(lineW*scale,lineH*scale);
    const c=plate.getContext('2d');
    c.setTransform(scale,0,0,scale,0,0);
    const rows=mobile?a.small:[a.line];
    const leading=mobile?Math.max(4,lineH*.023):0;
    const rowH=(lineH-leading)/rows.length;
    let lens;
    rows.forEach((row,j)=>{
      const y = j*(rowH+leading);
      if (row.indexOf('*')<0) {
        typeset(c,row,0,y,lineW,rowH);
        return;
      }
      const [before,after] = row.split('*');
      const standalone = row==='*';
      const count=Number(!!before) + Number(!!after);
      const clearance = Math.min(rowH*.065,lineW*.015);
      const side = standalone?lineW:Math.min(rowH,lineW*(mobile ? .4 : .192));
      const remaining = lineW-side-clearance*count;
      const share = !after?1:!before?0:widthOf(before)/(widthOf(before)+widthOf(after));
      const left = share*remaining;
      if(before)typeset(c,before,0,y,left,rowH);
      if(after)typeset(c,after,lineW-(remaining-left),y,remaining-left,rowH);

      const height = standalone?rowH:side;
      lens={x:left+(before?clearance:0),y:y+(rowH-height)*.5,w:side,h:height};
    });

    // No image reads or exports, so the original photographs also work in an offline folder.
    const shot = surface(lens.w*scale,lens.h*scale);
    const ic=shot.getContext('2d'), image=a.image;
    if(image.naturalWidth) {
      const [cropX,cropY,cropW,cropH]=a.crop || [0,0,1,1];
      const sourceWidth=image.naturalWidth*cropW,sourceHeight=image.naturalHeight*cropH;
      const zoom=Math.max(shot.width/sourceWidth,shot.height/sourceHeight);
      const rw=sourceWidth*zoom,rh=sourceHeight*zoom;
      ic.drawImage(image,image.naturalWidth*cropX,image.naturalHeight*cropY,sourceWidth,sourceHeight,
        (shot.width-rw)*a.fx,(shot.height-rh)*a.fy,rw,rh);
      ic.globalCompositeOperation='saturation';
      ic.fillStyle='#888';
      ic.fillRect(0,0,shot.width,shot.height);
    }
    const print={plate,c,lens,shot};
    prints.set(n,print);
    if(prints.size>3) prints.delete(prints.keys().next().value);
    return print;
  }

  function expose(print,t,x,y,still) {
    const {c,lens,shot} = print;
    const diameter = lens.h;
    const radius = diameter*.457;
    const cx=lens.x+lens.w/2,cy=lens.y+lens.h/2;
    const travel = (lens.w-diameter)*.5;
    const spin = still ? -.6 : -.6+sin(t*.73)*.9+x*1.1;
    const dx=diameter*.039*cos(spin), dy=diameter*.039*sin(spin);
    const disc = (x,y,r)=>{
      c.beginPath();
      c.moveTo(x-travel,y-r);
      c.arc(x+travel,y,r,-PI/2,PI/2);
      c.arc(x-travel,y,r,PI/2,PI*1.5);
      c.closePath();
    };
    c.save();
    c.clearRect(lens.x-.3,lens.y,lens.w+.6,lens.h);
    disc(cx+dx,cy+dy,radius);
    c.fillStyle=red;
    c.fill();
    disc(cx-dx,cy-dy,radius);
    c.clip();
    c.fillStyle=ink;
    c.fillRect(lens.x,lens.y,lens.w,lens.h);
    c.drawImage(shot,lens.x-dx+x*diameter*.023-1,lens.y-dy+y*diameter*.023-1,lens.w+2,lens.h+2);
    c.restore();
  }

  function setInfo(n) {
    if(active===n)return;
    active=n;
    const data=chapters[n];
    const [label,date] = data.label.split(' · ');
    get('.echo h1').textContent=data.title;
    get('.echo-meta h2').textContent=label;
    const stamp=get('.echo-date');
    stamp.hidden=!date;
    stamp.textContent=date||'';
    get('.echo-prose').textContent=data.body;
    action.href=data.href;
    get('.echo-action span').textContent=data.cta;
    const index=art[n].photo;
    cut.href=index==null?data.href:'#photos';
    cut.setAttribute('aria-label',index==null?'View '+data.title:'View photograph from '+photos[index].place);
    cut.style.cursor=index==null?'pointer':'zoom-in';
  }
  cut.addEventListener('click',e=>{
    const index=art[active].photo;
    if (index!=null && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      api.gallery(index);
    }
  });

  // Project each strip around its horizontal axis. At the edge of a turn
  // the strip is seen end-on, then the next word is printed on the reverse.
  function turn(a,b,f,t,x) {
    if (!f) {
      ctx.drawImage(a.plate,edge,top,lineW,lineH);
      return;
    }
    const bands=mobile?68:88;
    const step=lineH/bands, distance=lineW*1.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,top-5,W,lineH+11);
    ctx.clip();
    for(let j=0;j<bands;j++) {
      const s=(j+.5)/bands;
      const start=.45*s+.046*(.5+.5*sin(s*26+1.2));
      const phase=ease((f-start)/.504);
      const face=cos(phase*PI);
      if(Math.abs(face)<.027)continue;
      const plate=face>=0?a.plate:b.plate;
      const lift=sin(phase*PI);
      const z=lift*lineW*(.125*cos(s*12.5+phase*2)+.08);
      const perspective=distance/(distance-z);
      const wave=.127*sin(s*12+phase*3)+.04*sin(s*37-t*.18);
      const x0=W*.5 - lineW*.5*perspective + lift*(wave+x*.06)*lineW;
      const y0=top+s*lineH;
      const height=step*Math.abs(face)*perspective+.45;
      const sourceH=plate.height/bands;
      ctx.drawImage(plate,0,j*sourceH,plate.width,sourceH,
        x0,y0-height*.5,lineW*perspective,height);
    }
    ctx.restore();
  }

  // Refract the original plate across a field of short wave fronts.
  // Their footprint grows toward the camera. Pointer movement sends a wake
  // across the same field, without disrupting the text on the dry part.
  let impulse=0, lastX=0,lastY=0;
  function reflect(a,b,f,t,x,y) {
    const rows=Math.round(clamp(depth*.285,23,60));
    const segments=mobile?22:36;
    const focus=.5+x*.5;
    const burst=sin(PI*f);
    const waterline=horizon+Math.min(4,depth*.02);
    const raster=Array.from({length:segments+1},()=>[0,0,0]);
    const position=u=>waterline + depth*.94*(.56*u+.44*u*u);
    for(let j=0;j<rows;j++) {
      const u=(j+.5)/rows;
      const plate=(f> .47 - .28*u + .075*sin(j*2.75) ? b:a).plate;
      const wave=t*.91+u*16.5+x*.8;
      const phase=sin(2.1*wave+3.41*j);
      const shift=cos(wave+1.92*j)+.62*phase+sin(wave*1.4);
      const distortion=u*(.6+.18*phase+.33*impulse);
      const dx=shift*(.002+distortion*.052+burst*.085)*lineW;
      const magnification=1.004+u*.042+burst*.18+.012*sin(wave*1.51)*u;
      const surfaceY=position(u);
      const step=position(u+.5/rows)-position(u-.5/rows);
      const height=step*clamp(.47-.42*u+.08*phase,.028,.49);
      const amp=Math.min(depth*.042,6)*u*(.7+.45*distortion)+.2;
      const sy=clamp(1-u*.965+u*.124*shift+.15*burst*sin(j*.71+t),.02,1);
      const sh=clamp((.72+.35*u)/rows,1/plate.height,sy);
      const cover=amp*(1.8+impulse)+step+1;
      for(let k=0;k<=segments;k++) {
        const r=k/segments;
        const vx=r*19.5 - wave;
        const distance=Math.abs(r-focus);
        const wake=Math.exp(-distance*10)*sin(50*distance - t*6 + u*19 + y);
        const offset=amp*(.74*sin(vx)+.32*cos(r*27+wave*.82)+.26*sin(43*r+j*.56+wave*.3)
          +wake*(.55+impulse));
        const weight=clamp(1+.53*u*sin(vx*2-1.3*j)+.62*u*cos(r*62+j*1.46),0,1.7);
        const point=raster[k];
        point[0]=r*W;
        point[1]=surfaceY+offset-height*weight;
        point[2]=surfaceY+offset+height*weight;
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0,raster[0][1]);
      for(let k=1;k<segments;k++) {
        const a=raster[k], b=raster[k+1];
        ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])*.5,(a[1]+b[1])*.5);
      }
      ctx.lineTo(W,raster[segments][1]);
      ctx.lineTo(W,raster[segments][2]);
      for(let k=segments-1;k>0;k--) {
        const a=raster[k], b=raster[k-1];
        ctx.quadraticCurveTo(a[0],a[2],(a[0]+b[0])*.5,(a[2]+b[2])*.5);
      }
      ctx.lineTo(0,raster[0][2]);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(plate,0,(sy-sh)*plate.height,plate.width,sh*plate.height,
        (W-lineW*magnification)/2 + dx,surfaceY-cover,lineW*magnification,2*cover);
      ctx.restore();
    }
  }

  let last;
  function paint(state) {
    const {w,h,dpr,reduced} = state;
    if(!w || !h)return;
    last=state;
    if(w!==W || h!==H || scale!==Math.min(dpr,2560/w))layout(w,h,dpr);
    const p=clamp(reduced?Math.round(state.p):state.p,0,chapters.length-1);
    const i=Math.floor(p), f=p-i;
    const x=reduced?0:state.mx,y=reduced?0:state.my,t=reduced?0:state.time;
    impulse=reduced?0:clamp(impulse*.94+Math.hypot(x-lastX,y-lastY)*1.6);
    lastX=x;
    lastY=y;
    setInfo(Math.round(p));
    const current=getPrint(i);
    const next=f?getPrint(i+1):current;
    expose(current,t,x,y,reduced);
    if (f)expose(next,t,x,y,reduced);
    const {lens}=active===i?current:next;
    cut.style.left=edge+lens.x+'px';
    cut.style.top=top+lens.y+'px';
    cut.style.width=lens.w+'px';
    cut.style.height=lens.h+'px';
    cut.style.borderRadius=lens.h/2+'px';
    const unsettled=sin(PI*f);
    info.style.transform='translateY('+unsettled*unsettled*7+'px)';
    info.style.opacity=String(1-Math.pow(unsettled,5)*.35);
    ctx.clearRect(0,0,W,H);
    turn(current,next,f,t,x);
    reflect(current,next,f,t,x,y);
  }
  // A reduced-motion visit does not have a perpetual animation loop.
  art.forEach(a=>a.image.addEventListener('load',()=>{ if(stage.isConnected && last?.reduced)paint(last); }));
  return paint;
};
