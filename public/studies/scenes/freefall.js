/*
 * Freefall
 * The eye of the shaft is the vanishing point. Floors, prints, and the
 * traveller have different rates of descent, all keyed to the same scroll.
 */
window.studyArt.freefall = function freefall(api) {
  const {stage, photos, chapters} = api;
  const root = document.documentElement.style;
  root.setProperty('--bg', '#0b0d0e');
  root.setProperty('--ink', '#faf7f1');
  root.setProperty('--accent', '#ff6034');
  document.body.style.background = '#0b0d0e';
  stage.innerHTML = `
    <style>
      .ff-film{position:absolute;inset:0;overflow:hidden;isolation:isolate;color:#faf7f1;background:#0b0d0e;font-family:var(--sans)}
      .ff-film canvas,.ff-film .ff-grade,.ff-prints{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .ff-film .ff-prints{isolation:isolate}
      .ff-film .ff-grade{background:linear-gradient(90deg,rgba(8,9,10,.94),rgba(8,9,10,.73) 26%,transparent 57%),
        linear-gradient(0deg,rgba(8,9,10,.85),transparent 16%,transparent 86%,rgba(8,9,10,.78))}
      .ff-film a,.ff-film button{cursor:pointer;color:inherit;background:none;border:none;margin:0;font:inherit;pointer-events:auto}
      .ff-film a:focus-visible,.ff-film button:focus-visible{outline:2px solid #ff6034;outline-offset:6px}
      .ff-film .ff-slide{position:absolute;display:block;left:0;top:0;height:auto;width:100%;padding:0;backface-visibility:hidden;
        transform-origin:center center;background:#171a1b;box-shadow:0 .3px 0 #fff9,0 2px 0 1px #1c1b1a,0 22px 44px #0006}
      .ff-film .ff-slide:before{content:'';position:absolute;inset:0;z-index:1;box-shadow:inset 0 0 0 1px #fff3;pointer-events:none}
      .ff-film .ff-slide img{display:block;object-fit:cover;width:100%;height:100%;filter:grayscale(.76) contrast(1.07);transition:filter .35s}
      .ff-film .ff-slide.ff-paper{padding:clamp(3px,.35vw,8px);background:#e7e4dc}
      .ff-film .ff-paper img{filter:saturate(.64)}
      .ff-film .ff-slide:focus-visible img,.ff-film .ff-slide:hover img{filter:none}
      .ff-film .ff-copy{position:absolute;left:7vw;width:36vw;top:50%;transform:translateY(-50%);color:#fcf9f2;pointer-events:none}
      .ff-film .ff-eyebrow{font:500 .8125rem/1.4 var(--mono);letter-spacing:.095em;text-transform:uppercase;color:#e3ded5;margin:0 0 min(3vh,28px)}
      .ff-film h1{font-family:var(--serif);font-size:min(8vw,15vh);font-weight:400;letter-spacing:-.024em;color:inherit;
        max-width:none;line-height:.91;margin:0 0 0 -.033em;padding:0;white-space:nowrap;position:relative}
      .ff-film .ff-first h1{font-size:min(16vw,26vh);line-height:.81;letter-spacing:-.026em}
      .ff-film .ff-intro{margin:min(3.6vh,34px) 0 0;max-width:23em;font:400 clamp(1rem,1.23vw,1.35rem)/1.48 var(--sans);letter-spacing:-.01em;color:#e3e0d8}
      .ff-film .ff-first .ff-intro{font-size:clamp(1rem,1.36vw,1.48rem);letter-spacing:-.022em}
      .ff-film .ff-action{display:inline-flex;align-items:center;min-height:44px;margin-top:min(2.5vh,24px);
        font:500 1rem/1.45 var(--sans);letter-spacing:-.015em;text-decoration:underline;text-decoration-color:#ff6034;
        text-underline-offset:7px;text-decoration-thickness:1.5px;transition:color .23s;pointer-events:auto}
      .ff-film .ff-action:hover{color:#ff805a}
      .ff-film .ff-first .ff-action{display:none}
      .ff-film.ff-mobile .ff-grade{background:linear-gradient(0deg,#090b0cf2 0%,#090b0cbf 29%,transparent 54%,transparent 84%,#090b0cc0 100%)}
      .ff-film.ff-mobile .ff-copy{left:7%;width:86%;top:auto;bottom:max(78px,10vh);transform:none}
      .ff-film.ff-mobile h1{font-size:min(16vw,9.3vh);line-height:.94;letter-spacing:-.02em}
      .ff-film.ff-mobile .ff-eyebrow{font-size:.75rem;margin-bottom:1.45vh}
      .ff-film.ff-mobile .ff-first h1{font-size:min(22vw,12.5vh)}
      .ff-film.ff-mobile .ff-first .ff-intro{font-size:1rem}
      .ff-film.ff-mobile .ff-intro{margin-top:1.8vh;font-size:1rem;line-height:1.4;max-width:30em}
      .ff-film.ff-mobile .ff-action{margin-top:1vh}
      .ff-film.ff-mobile .ff-first .ff-eyebrow{margin-bottom:2.2vh}
      @media (max-height:650px){
        .ff-film.ff-mobile .ff-copy{bottom:62px}
        .ff-film.ff-mobile .ff-intro{line-height:1.28;font-size:.94rem}
        .ff-film.ff-mobile h1{font-size:min(13vw,7.7vh)}
        .ff-film.ff-mobile .ff-action{margin-top:0}
      }
      @media (max-height:520px) and (min-aspect-ratio:6/5) {
        .ff-film .ff-copy{width:44vw;left:5vw}
        .ff-film h1{font-size:min(7vw,10vh)}
        .ff-film .ff-first h1{font-size:min(12vw,21vh)}
        .ff-film .ff-eyebrow{font-size:.75rem;margin-bottom:1.6vh}
        .ff-film .ff-intro,.ff-film .ff-first .ff-intro{font-size:.875rem;line-height:1.34;margin-top:2.5vh}
        .ff-film .ff-action{font-size:.9rem;margin-top:0}
      }
      @media (max-height:380px) and (orientation:landscape){
        .ff-film .ff-copy:not(.ff-first) h1 br{display:none}
        .ff-film .ff-copy:not(.ff-first) h1{font-size:min(6vw,10vh)}
        .ff-film .ff-copy:not(.ff-first) .ff-eyebrow{margin-bottom:1vh}
      }
      @media (prefers-reduced-motion:reduce){.ff-film *{transition:none!important}}
    </style>
    <div class="ff-film">
      <canvas class="ff-shaft" aria-hidden="true"></canvas>
      <div class="ff-prints"></div>
      <canvas class="ff-flight" aria-hidden="true"></canvas>
      <div class="ff-grade"></div>
      <article class="ff-copy">
        <div class="ff-eyebrow"></div>
        <h1></h1>
        <p class="ff-intro"></p>
        <a class="ff-action"></a>
      </article>
    </div>`;
  const get = name => stage.querySelector('.ff-' + name);
  const film = get('film'), copy = get('copy'), title = copy.querySelector('h1');
  const eyebrow = get('eyebrow'), intro = get('intro'), action = get('action');
  const rear = get('shaft'), front = get('flight');
  const wall = rear.getContext('2d', {alpha:false});
  const air = front.getContext('2d');
  const {sin,cos,abs,min,max,round,PI} = Math, turn = 2*PI;
  const clamp = x => min(1,max(0,x));
  const smooth = (a,b,n) => {const v=clamp((n-a)/(b-a)); return v*v*(3-2*v)};
  const mix = (a,b,f) => a+(b-a)*f;
  const hash = n => {const x = sin(12.9898*n+17)*43758.545;return x-Math.floor(x)};
  function shade(g, ...stops) {
    for (let i=0; i<stops.length; i+=2) g.addColorStop(stops[i],stops[i+1]);
    return g;
  }
  function disc(ctx,x,y,r,color) {
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,turn);ctx.fill();
  }
  function line(ctx,points,color,size) {
    ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.stroke();
  }

  // A fixed, seeded emulsion layer, not flickering per-frame noise.
  const grain = document.createElement('canvas');grain.width=grain.height=384;
  const gr = grain.getContext('2d'), emulsion = gr.createImageData(384,384);
  let seed=731;
  for(let i=0;i<emulsion.data.length;i+=4){
    seed=(seed*16807)%2147483647;
    emulsion.data[i]=emulsion.data[i+1]=emulsion.data[i+2]=seed<1073741824?255:0;
    emulsion.data[i+3]=2+seed%17;
  }
  gr.putImageData(emulsion,0,0);
  const grainLayer=wall.createPattern(grain,'repeat');

  // San Francisco and Toronto share one horizon at the far end of the shaft.
  function horizon(ctx,R,t,roll) {
    ctx.save(); ctx.scale(R/200,R/200);ctx.rotate(roll);
    ctx.beginPath();ctx.arc(0,0,207,0,turn);ctx.clip();
    ctx.fillStyle=shade(ctx.createLinearGradient(-35,-197,10,155),0,'#9bacae',.38,'#e3e4dc',.65,'#fffbef',1,'#e3ded2');
    ctx.fillRect(-211,-211,422,422);
    for(let i=0;i<19;i++){
      const y=hash(i)*205-145, x=hash(i+13)*360-170;
      ctx.save();ctx.translate(x,y);ctx.rotate(-.16);ctx.scale(1,.077+hash(i*2)*.19);
      disc(ctx,0,0,151,shade(ctx.createRadialGradient(0,0,0,0,0,151),0,'#fffcf465',1,'#fffcf400'));
      ctx.restore();
    }
    const skyline=(base,scale,color) => {
      ctx.fillStyle=color;
      for(let i=0;i<70;i++){
        const x=hash(i+base)*411-207,d=hash(i*14.3+base);
        const h=scale*(.23+.77*hash(i*31+base))*(.34+Math.pow(abs(x)/200,1.8));
        ctx.fillRect(x,base-h,3+15*d,h+50);
        if(i%5===0)ctx.fillRect(x+3,base-h-3,1.5,4);
      }
    };
    skyline(131,91,'#bebfb7');skyline(152,110,'#9ea6a1');
    ctx.fillStyle='#858f8c';
    ctx.beginPath();ctx.moveTo(109,124);ctx.lineTo(118,-47);ctx.lineTo(121,-47);
    ctx.lineTo(131,124);ctx.fill();
    ctx.fillRect(118.6,-94,1.6,69);
    for(const [y,width,height] of [[-32,7,8],[-12,15,3],[-9,20,6],[-3,14,3],[0,11,3]])ctx.fillRect(119.5-width/2,y,width,height);
    // The Golden Gate's suspended deck runs behind the traveller.
    ctx.fillStyle='#707c7c';
    for (const [x,y] of [[-129,-8],[-58,46]]) {
      const k=(121-y)/125;
      for(let i=0;i<2;i++)ctx.fillRect(x+(i*11-6)*k,y,3.2*k,154-y);
      for(let i=0;i<7;i++)ctx.fillRect(x-6*k,y+5*k+16*i*k,13*k,k*(i===5?5:2.5));
    }
    line(ctx,[-201,87,-133,92,-58,106,12,115],'#606f70',4.5);
    ctx.strokeStyle='#606f70';ctx.lineWidth=1.6;ctx.beginPath();
    ctx.moveTo(-203,88);ctx.quadraticCurveTo(-157,75,-129,-5);
    ctx.quadraticCurveTo(-94,112,-58,49);ctx.quadraticCurveTo(-35,106,15,116);ctx.stroke();
    for(let i=1;i<18;i++){
      const u=i/18,x=-129+71*u;
      const y=-5*(1-u)**2+2*u*(1-u)*112+u*u*49;
      line(ctx,[x,y,x,92+14*u],'#707d7c',.72);
    }
    skyline(188,105,'#647170');
    ctx.fillStyle=shade(ctx.createLinearGradient(0,35,0,175),0,'#efeee400',.67,'#edede29d',1,'#85929273');
    ctx.fillRect(-210,35,420,160);
    // Three birds sit well above the skyline. Each wing has its own phase.
    for(let i=0;i<3;i++){
      const x=-109+31*i+sin(t*.25)*9,y=-79-i*10+cos(t*.51+i)*7;
      const f=2.7*sin(t*2.8+i*5);
      line(ctx,[x-4,y+f,x-1.6,y-.8,x,y+1,x+2,y-.8,x+5,y+f*.8],'#364140a6',1);
    }
    ctx.restore();
  }

  // Camera projects a cylindrical stack of balconies. The displaced centres
  // follow the same perspective denominator as the radii, so a glance moves
  // the near lip faster than the distant opening.
  function shaft(w,h,s,x,y,depth,roll,dx,dy,t,exit) {
    const c=wall;
    c.fillStyle='#101315';c.fillRect(0,0,w,h);
    c.save();c.translate(x,y);c.rotate(roll);c.scale(1,.943);
    const focal = s*(1.17+.23*exit);
    const far = 5.8-2.24*exit;
    const opening=focal/far;
    const point = (a,r) => [r*cos(a)+(r-opening)*dx,r*sin(a)+(r-opening)*dy];
    function panel(a,b,small,big,paint) {
      c.beginPath();c.arc((big-opening)*dx,(big-opening)*dy,big,a,b);
      c.arc((small-opening)*dx,(small-opening)*dy,small,b,a,true);
      c.closePath();c.fillStyle=paint;c.fill();
    }
    function ring(inner,outer,paint) {
      panel(0,turn,inner,outer,paint);
    }
    const grey = (l,off=0)=>'rgb('+round(l+off)+','+round(l*1.026)+','+round(l*1.025)+')';
    const zTop=Math.ceil(depth+far);
    const zBottom=Math.floor(depth+.34);
    for(let i=zTop;i>=zBottom;i--){
      const z=i-depth;
      if(z+1.01<.34 || z>far+.1)continue;
      const r1=focal/(z+1.012),r2=min(s*4.3,focal/max(z,.24));
      if(r2<=r1)continue;
      const scale=r2-r1;
      const fog=smooth(1,far+.45,z+.56);
      const light = 1.0+.24*sin(i*31.572+4);
      const A=r1+scale*.175,B=r1+scale*.875;
      const tone=l=>grey(mix(l*light,195,fog));
      const lightSide = shade(c.createLinearGradient(-.83*r2,.6*r2,r2,-.91*r2),
        0,tone(19),.24,tone(34),.48,tone(67),.65,tone(106),.77,tone(81),1,tone(31));
      ring(r1,r2+.5,lightSide);
      // Concrete formwork, recessed window bays, and vertical ventilation slots.
      const n = i%3===0?24:36, offset = i*.131;
      const pitch=turn/n;
      for(let j=0;j<n;j++){
        const a=j*pitch+offset,b=a+pitch;
        const q=hash(41*i+j),u=hash(29*i-j);
        c.globalAlpha=(1-fog)*(.07+q*.2);
        panel(a,b,r1,r2,q>.69?'#c2c5bd':'#050709');
        c.globalAlpha=1-fog*.82;
        panel(a,a+.0034,r1,r2,'#030507aa');
        panel(a+.0034,a+.006,r1,r2,'#ffffff2c');
        if(q<.54){
          const L=a+.022,H=b-.013;
          panel(L,H,A,B,'#090d10ce');
          panel(L+.002,H,A+scale*.035,A+scale*.055,'#cad5d05c');
          const panes=(n===24?4:3);
          for(let k=0;k<panes;k++){
            const v0=L+(H-L)*k/panes;
            const v1=L+(H-L)*(k+1)/panes;
            const v=hash(j*51+k*47+i*23);
            panel(v0+.004,v1-.002,A+scale*.07,B-scale*.05,
              v>.915?'#d5dfda74':v>.55?'#87999844':'#607a7a19');
          }
          panel(L,H,A+scale*.34,A+scale*.36,'#0204038c');
        } else if(z<3.45) {
          // Shallow tie holes, stains, and the occasional caged utility lamp.
          for (let k=0;k<2;k++) for (let m=0;m<2;m++){
            const r=m?B:A;
            const [X,Y]=point(k?a+.024:b-.023,r);
            disc(c,X,Y,max(.55,r*.0032),'#080d10a0');
          }
          if(u>.72)panel(a+.028,a+.053,A,A+scale*(.12+u*.36),'#1e282743');
          if(u<.23) for(let k=0;k<6;k++)panel(a+.041,b-.046,A+scale*(.13+k*.046),A+scale*(.16+k*.046),'#06090baf');
        }
      }
      c.globalAlpha=1;
      const dark=mix(.92,.12,fog);
      const shadeWall = shade(c.createRadialGradient((r1-opening)*dx,(r1-opening)*dy,r1,
        (r2-opening)*dx,(r2-opening)*dy,r2),0,'rgba(0,4,6,'+dark+')',.19,'rgba(0,4,6,'+dark*.5+')',
        .48,'#0e141700',.84,'#02060611',1,'#01050875');
      ring(r1,r2,shadeWall);
      // Deep concrete soffit and a sliver of reflected sky on the lip.
      const rim=.952*r2;
      ring(rim,r2+1,shade(c.createLinearGradient(-r2,-r2,r2,r2),0,tone(23),.5,tone(10),1,tone(53)));
      ring(rim*.995,rim,'#dce2dc5e');
      ring(rim,rim*1.006,'#050b0d99');
      ring(rim*1.03,rim*1.034,'#ede7d62e');
      c.globalAlpha=clamp(1-fog);
      for(let j=0;j<24;j++){
        const a=j/24*turn+.35*i;
        panel(a,a+.003,rim,r2,'#08090a99');
        if(j%6===0 || j%7===0) {
          panel(a+.026,a+.115,rim*1.009,rim*1.031,'#0a0d0e');
          panel(a+.03,a+.111,rim*1.014,rim*1.021,j%6===0?'#e46539':'#e7dec7');
        }
      }
      c.globalAlpha=1;
    }
    // A central white sky scatters into the inner floors.
    const lightCone=shade(c.createRadialGradient(0,0,opening*.8,0,0,opening*2.45),
      0,'#fffdf1e6',.16,'#f1f0e791',.36,'#e2e9e546',.64,'#d4ded613',1,'#cad6d100');
    disc(c,0,0,opening*2.45,lightCone);
    horizon(c,opening,t,-roll+.09*sin(roll+.60));
    ring(opening*1.005,opening*1.021,'#59635a47');
    // A handful of taut signal cables in front of the concrete.
    for (let i=0;i<4;i++) {
      const a=1.12+i*.043+sin(depth*.19)*.14;
      const pts=[];
      for(let k=0;k<=38;k++) {
        const u=k/38, r=opening*(1.12+5.5*u);
        pts.push(...point(a+.45*u+.016*sin(u*6+i),r));
      }
      line(c,pts,i===1?'#bb482d99':'#080b0db5',max(.7,s*.0014));
    }
    c.restore();
    c.save();
    c.fillStyle=shade(c.createRadialGradient(x,y,opening*1.2,x,y,s*1.02),
      0,'#02040700',.42,'#05090c23',.83,'#030605b8',1,'#040709d4');
    c.fillRect(0,0,w,h);
    c.globalAlpha=.58;c.fillStyle=grainLayer;c.fillRect(0,0,w,h);
    c.restore();
  }

  // The figure is a hierarchy of rotating joints in local coordinates. Each
  // sleeve follows its upper arm, and each hand inherits its elbow's motion.
  const outlines = new Map();
  function traveller(c,x,y,size,roll,t,fall) {
    function shape(paint,path,stroke,width=1) {
      if(!outlines.has(path)) outlines.set(path,new Path2D(path));
      const form=outlines.get(path);
      if(paint){c.fillStyle=paint;c.fill(form)}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(form)}
    }
    const local=(a,b,r)=>{c.save();c.translate(a,b);c.rotate(r)};
    const wrinkle=(p,color,w)=>shape(null,p,color,w);
    const joint=(length,r)=>{c.translate(length,0);c.rotate(r)};
    const trouser=shade(c.createLinearGradient(0,-11,0,11),0,'#111313',.55,'#191d1e',.8,'#333836',1,'#484844');
    const nylon=shade(c.createLinearGradient(0,-10,0,10),0,'#500f07',.27,'#b3280c',.63,'#e53b11',1,'#ff7837');
    c.lineCap='round';c.lineJoin='round';
    local(x,y,roll);c.scale(size,size);

    function leg(side) {
      const left=side<0, sway=sin(t*1.17+side*1.8+fall*.8);
      local(side*11,20,(left?2.12:.98)+sway*.11+sin(fall*1.6+side)*.22);
      shape(trouser,'M-10 -7 Q-7 -13 9 -12 L23 -11 28 -13 27 -11 42 -10 Q53 -11 53 -2 L51 8 43 10 38 9 30 11 18 12 2 13 -12 9Z');
      shape('#05080891','M0 -8 L32 -8 42 -3 27 -4 33 0 15 -3 6 -1Z');
      wrinkle('M12 10 L37 7 41 9 M18 4 L30 6 36 3','#545753',.75);
      if(left){
        shape('#262927','M14 0 L31 0 31 10 15 11Z','#0f1110',.7);
        shape('#151817','M14 0 L19 1 18 11 14 11Z');
      }
      joint(46,(left?.84:.38)+.2*cos(t*1.09+side*3.6)+sin(fall*1.15)*.19);
      shape('#121516','M-6 -7 L1 -10 19 -8 22 -9 32 -7 38 -8 42 -6 42 7 35 8 29 7 14 9 2 10 -4 7Z');
      shape('#363938','M-3 6 L6 7 16 5 13 6 36 3 33 5 41 5 38 7 31 7 19 8 6 9Z');
      shape('#040607','M-1 -7 L13 -4 11 -2 22 -4 28 -2 6 -1Z M27 -7 L38 -4 31 -4Z');
      wrinkle('M0 3 L6 1 13 3 M27 6 L36 4 32 3','#595c58',.65);
      joint(41,side*.21+.08*sin(t*1.8+side));
      shape('#272b2c','M-1 -5 L9 -4 9 5 -1 5Z');
      c.scale(1,side);
      shape('#a39f94','M4 -6 Q10 -8 13 -5 L14 12 Q13 18 8 19 L5 18 C3 14 4 10 3 8 Q1 5 1 1Z','#373b39',.75);
      shape('#272927','M3 -5 L8 -4 9 1 8 8 3 5Z M5 11 L10 9 10 14 6 17Z');
      shape('#f4eedc','M9 -6 L12 -6 Q15 0 14 4 L15 13 Q13 20 6 19 L5 18 Q11 16 10 8Z');
      wrinkle('M4 5 L7 4 M4 7 L7 6 M5 9 L8 8','#e1d8ca',1);
      c.restore();
    }
    leg(1);
    shape('#141616','M-21 10 Q8 5 25 15 L20 31 3 36 -20 31Z');
    leg(-1);

    function arm(side) {
      const left=side<0;
      const d=sin(t*1.8+side*.75+fall*.81);
      local(side*18,-34,(left?2.95:-.22)+d*.15+sin(fall*1.8+side)*.25);
      shape(nylon,'M-8 -10 L3 -12 Q17 -13 23 -10 L27 -12 31 -8 39 -9 Q45 2 38 9 L30 10 24 9 20 11 8 10 -6 13Z');
      shape('#65130eaf','M4 -12 L23 -9 15 -9 19 -3 11 -5 6 -1Z M20 7 L31 -5 28 3 36 1Z');
      wrinkle('M3 10 L14 6 11 9 21 7 M19 2 L24 2 26 0','#ff985a',.85);
      if(left) {
        shape('#10241f','M11 -6 L22 -5 21 2 10 1Z');
        disc(c,16,-2,2.28,'#e74e37');
      } else {
        shape('#b8341e','M10 0 L22 -1 22 5 10 6Z');
        shape('#efebe0','M13 -.3 L19 -.7 19 5.3 13 5.7Z');
        shape('#be3720','M15.8 -.4 L17 1 18 .6 18 3 16.6 3.7 16.4 5.3 16 3.7 14 3 14.1 1 15.2 1.4Z');
      }
      joint(35,(left?.87:-.86)+.21*sin(t*1.31+side*3+fall));
      shape(nylon,'M-6 -7 Q1 -12 6 -10 L11 -9 13 -10 18 -8 25 -8 29 -6 34 -6 36 5 30 7 26 6 22 8 18 7 17 9 8 9 -1 10 -5 6Z');
      shape('#621108a8','M2 -9 L6 5 7 -3 11 -5 6 -5 8 -8Z M12 -9 L23 -2 18 -6 27 -5 26 -8Z M24 6 L30 0 27 5Z');
      wrinkle('M7 7 L11 5 9 7 15 6 M19 6 L24 3 M30 6 L32 3','#ff9a65',.86);
      shape('#1c1b1b','M32 -5 L38 -5 38 5 33 5Z');
      joint(37,-.22*side+.18*sin(t*1.7+side*3));
      c.scale(1,side);
      shape('#4e3022','M0 -3 Q2 -3 4 -5 L9 -8 Q11 -8 10 -6 L7 -4 12 -5 17 -7 Q19 -7 18 -5 L12 -2 20 -2 Q22 -1 20 0 L12 1 18 2 Q20 3 18 4 L11 3 16 6 Q16 8 14 7 L8 5 0 3Z');
      shape('#211916','M1 -2 L7 -3 11 -3 10 2 5 3 1 3Z');
      c.restore();
    }
    arm(1);
    arm(-1);

    // Oversized windbreaker. The lining catches the light at the waist, with
    // sharper, lower-contrast folds under the arms and at the shoulder seam.
    const jacket=shade(c.createLinearGradient(-24,-18,25,-6),0,'#ff8751',.17,'#ed4d1e',.62,'#bf2e0f',1,'#701005');
    shape(jacket,'M-21 -41 Q-25 -35 -22 -23 L-25 -18 -23 -11 -24 0 -27 4 -25 9 -27 13 Q-25 19 -11 19 L6 20 18 17 24 16 27 10 24 7 26 3 22 -8 24 -16 21 -25 Q26 -36 20 -40 L8 -44 -12 -45Z');
    shape('#67150580','M-21 -42 L-24 -21 -17 -15 -19 -25 -10 -18Z M-8 -29 Q-1 -20 18 -22 L22 -35 14 -29Z M20 -18 L11 4 14 -2 22 6 17 -9Z M25 7 L10 14 12 17 24 14Z M-24 10 L-7 9 -18 12 -9 14 -23 14Z');
    shape('#f9541c','M-21 4 L-16 -7 -18 -13 -15 -9 -8 -16 -9 -5 -13 -2 -13 3Z M-19 7 L-3 1 5 -5 2 2 17 -3 2 7Z');
    wrinkle('M-23 -29 Q-22 -39 -17 -41 L-9 -41 M-22 -1 L-18 3 M-24 5 L-20 8 -8 5 M-22 13 L-16 16 -5 15','#ff9857',1.1);
    wrinkle('M-18 -15 Q1 -10 20 -13 M-22 15 Q-4 19 22 14','#641505a8',.8);
    shape('#811903','M-19 -42 Q-18 -54 -6 -55 L12 -52 20 -42 15 -29 Q12 -23 2 -23 L-8 -25 -16 -32Z');
    shape('#e84917','M-15 -46 Q-5 -41 14 -48 L16 -35 8 -26 -3 -26 -12 -31 -9 -35 -15 -33Z');
    shape('#851801','M-10 -42 L13 -45 6 -36 8 -39 -2 -35Z');
    wrinkle('M-15 -42 L-11 -37 -5 -36 M-10 -30 Q-7 -26 0 -26','#fc8553',1.15);
    local(1,-47,.13*sin(t*.7));
    shape('#321e19','M-8 -15 L9 -18 9 1 Q0 7 -8 1Z');
    disc(c,-11,-9,3.4,'#784433');disc(c,12,-11,3.1,'#57321f');
    shape('#151616','M-11 -10 Q-17 -23 -8 -28 C-2 -34 12 -30 14 -22 Q18 -16 11 -9 L7 -3 -2 -1 -8 -3Z');
    for(let i=0;i<29;i++){
      const a=i/29*turn+fall*.03;
      disc(c,cos(a)*(11+hash(i)*2),-18+sin(a)*10,1.8+hash(i*3.14)*1.9, i%4?'#111213':'#1b1b19');
    }
    wrinkle('M-13 -18 L-14 -22 -12 -24 M-10 -27 L-5 -29 M-14 -14 L-11 -9','#554638',1.1);
    c.restore();c.restore();
  }

  /* SHEETS */
  const prints=get('prints');
  function makePrint(src,alt,href,photo) {
    const node=document.createElement(href?'a':'button');
    const img=document.createElement('img');
    node.className='ff-slide'+(href?'':' ff-paper');
    img.src=src;img.alt=alt;img.draggable=false;
    node.append(img);prints.append(node);
    if(href)node.href=href;
    else {
      node.type='button';
      node.addEventListener('click',()=>api.gallery(photo));
    }
    node.setAttribute('aria-label',href ? alt : 'Open photo, '+photos[photo].place);
    node.tabIndex=-1;
    node.style.display='none';
    return node;
  }
  const main=chapters.slice(1,6).map((item,i)=>makePrint(item.image,
    i===4?photos[0].alt:item.title+', '+item.cta,i===4?null:item.href,0));
  const drift=photos.slice(1).map((shot,i)=>makePrint(shot.src,shot.alt,null,i+1));

  function project(node,X,Y,W,H,rz,ry,rx,opacity,active,z) {
    const style=node.style;
    if(opacity<.01){if(style.display!=='none')style.display='none';return}
    style.display='block';
    style.width=round(W)+'px';style.height=round(H)+'px';
    style.zIndex=z;
    style.transform='translate3d('+(X-W/2)+'px,'+(Y-H/2)+'px,0) perspective('+max(380,W*1.9)+'px) rotateZ('+rz+'rad) rotateY('+ry+'rad) rotateX('+rx+'rad)';
    style.opacity=opacity;
    style.pointerEvents=active?'auto':'none';
    if(node.tabIndex!==(active?0:-1))node.tabIndex=active?0:-1;
  }
  function flight(p,t,x,y,s,w,h,mobile,mx,my,area,reduced) {
    const gallery=smooth(4.42,5,p)*(1-smooth(5.09,5.72,p));
    const inFlight=sin(PI*p)**2;
    const spread=smooth(.12,.72,p)*(1-smooth(5.35,5.98,p));
    const printWidth=mobile?min(w*.757,area*1.12):min(w*.405,h*.715);
    for(let i=0;i<drift.length;i++){
      const q=hash(i+1),a=turn*i/drift.length+t*.016+p*.62;
      const z=(hash(i+2)*3+p*.65+t*.013)%1;
      const radius=(.28+z*z*.49)*s;
      const X=x+mix(radius,mobile?.365*w:.622*printWidth,gallery)*cos(a);
      const Y=y+mix(radius*.94,mobile?.297*area:.473*printWidth,gallery)*sin(a);
      let op=spread*mix((.52*inFlight+.27)*smooth(.015,.16,z)*(1-smooth(.88,1,z)),.93,gallery);
      op*=mobile?clamp((area+76-Y)/54):smooth(.39,.56,X/w);
      if(op<.01||X<-.22*s||X>w+.22*s||Y<-.22*s||Y>h+.22*s){
        drift[i].style.display='none';continue;
      }
      const width=mix((.045+.17*z*z)*s,printWidth*(.177+q*.074),gallery);
      const pitch=sin(t*.29+i*7+p)*.63, lean=cos(a*3+t*.24)*.78;
      project(drift[i],X,Y,width,width*(q>.5?1.18:.76),.35*sin(a*2+i)+.16*lean,
        pitch,lean,op,gallery>.6&&op>.36,round(z*10));
    }
    for(let i=0;i<main.length;i++){
      const n=i+1, delta=n-p;
      const a=abs(delta), flip=i%2===0?1:-1;
      const opacity=1-smooth(.21,.59,a);
      if(opacity<.01){main[i].style.display='none';continue}
      const u=reduced?0:delta;
      const zoom=1/(1+u*(u>0?2.71:1.14));
      const W=printWidth*zoom*(n===5?.82:1);
      const H=n===5?min(mobile?area*.65:s*.56,W*.75):W*(n===3?.564:.666);
      const X=x+(mobile?0:s*.024)+(u<0?-.86*s:s*.15)*u*flip-mx*.013*s;
      const Y=y+(mobile?0:-.018*s)+u*(u<0?.97:.46)*s+s*.006*sin(t*.9);
      const rz=flip*(.048+u*.83)+.017*sin(t*.6);
      project(main[i],X,Y,W,H,rz,-flip*(.105+.76*u)-mx*.128,.065+my*.117+u*.85,
        opacity,a<.48,u<0?30:20);
    }
  }

  // Dust follows the same vanishing point, with short exposure streaks when
  // the reader scrolls. Larger flecks of paper tumble about a second axis.
  function particles(c,s,x,y,t,p,speed) {
    c.save();
    for(let i=0;i<156;i++) {
      const paper=i%14===3;
      const q=hash(i*.8+41);
      const a=turn*hash(i*2.44)+p*.33+.17*sin(t*.32+q*9);
      const k=(hash(i*123)+t*(.028+.029*q)+p*.51)%1;
      const r=(.148+1.05*k*k)*s;
      const X=x+cos(a)*r,Y=y+sin(a)*r;
      const size=(.0004+.0019*k)*s;
      c.globalAlpha=smooth(.03,.24,k)*(1-smooth(.83,1,k))*(paper?.85:.55);
      const col=i%7===3?'#ff6a35':i%3?'#fff6df':'#242521';
      if(paper) {
        c.save();c.translate(X,Y);c.rotate(a+t*1.26);
        c.scale(size*3.5,size*4.7*sin(t*1.43+i*27+p*3));
        c.fillStyle=col;c.fillRect(-1,-1,2,2);
        c.fillStyle='#2c121050';c.fillRect(-1,-1,2,.84);
        c.restore();
      } else {
        const length=size*(1.4+speed*19*k);
        line(c,[X,Y,X+length*cos(a),Y+length*sin(a)],col,max(.4,size*.66));
      }
    }
    c.restore();
  }

  let current=-1,prevP=-1,prevTime=0,prevDpr=0,prevH=0,prevW=0;
  let mobileTops=[],fitNext=true,velocity=0;
  if(document.fonts)document.fonts.ready.then(()=>{fitNext=true});
  function setCopy(index,mobile,h){
    const item=chapters[index];
    copy.classList.toggle('ff-first',index===0);
    eyebrow.textContent=item.label;
    if(!mobile&&index<2&&(index===0||h>380)){
      const [first,last]=item.title.split(' ');
      title.replaceChildren(first,document.createElement('br'),last);
    } else title.textContent=item.title;
    intro.textContent=item.body;
    if(index===0)intro.replaceChildren('Building AI tools at Theory Ventures.',document.createElement('br'),'Toronto & San Francisco.');
    action.href=item.href;
    action.textContent=index===6?item.href.replace('mailto:',''):item.cta;
    action.onclick=index===5?event=>{event.preventDefault();api.gallery(0)}:null;
  }
  function fit() {
    title.style.fontSize='';
    title.style.width='max-content';
    const ratio=copy.clientWidth/title.offsetWidth;
    if(ratio<1)title.style.fontSize=parseFloat(getComputedStyle(title).fontSize)*ratio+'px';
  }

  return function frame({p,time,w,h,dpr,mx,my,reduced}) {
    if(!w||!h)return;
    const mobile=w/h<1.14;
    p=reduced?round(p):p;
    const index=round(p),t=reduced?0:time;
    if(reduced)mx=my=0;
    const ratio=min(dpr,1.85,Math.sqrt(2550000/(w*h)));
    const resized=w!==prevW || h!==prevH || ratio!==prevDpr;
    if(resized) {
      film.classList.toggle('ff-mobile',mobile);
      for(const canvas of [rear,front]){
        canvas.width=round(w*ratio);canvas.height=round(h*ratio);
        canvas.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
      }
    }

    const updateWall=resized||fitNext||prevP!==p;
    if(mobile&&(resized||fitNext)){
      // Measure at the final font size once so changing the caption never
      // makes the camera jump to a new height in the middle of a shot.
      mobileTops=chapters.map((_,i)=>{
        setCopy(i,true,h);fit();
        const bottom=parseFloat(getComputedStyle(copy).bottom);
        return h-copy.clientHeight-(Number.isFinite(bottom)?bottom:(h<=650?62:max(78,h*.1)));
      });
    }
    if(index!==current||resized||fitNext){setCopy(index,mobile,h);fit();fitNext=false}
    const delta=p-index;
    copy.style.opacity=1-.71*smooth(.20,.50,abs(delta));
    copy.style.transform='translate3d(0,'+ (mobile?'0px':'-50%') +',0) translateY('+(-delta*abs(delta)*h*.34)+'px)';

    const start=smooth(.02,.83,p),exit=smooth(5.04,6,p);
    const open=start*(1-exit);
    const floor=Math.floor(p);
    const area=mobile?max(114,mix(mobileTops[floor],mobileTops[Math.ceil(p)],p-floor)-77):h;
    const y=mobile?68+area*.49:h*(.494+.021*sin(p*2.38));
    const x=mobile?w*.50:w*(.681+.017*sin(p*2.7));
    const s=mobile?min(w*1.45,area*1.46):min(w*.785,h);
    const roll=.12+p*turn/6+.19*sin(turn*p);
    const depth=p*2.25-.126*sin(turn*p);
    const dx=.10+.11*sin(p*2.4),dy=-.085+.11*sin(p*1.36);
    if(updateWall)shaft(w,h,s,x,y,depth,roll,dx,dy,t,exit);
    rear.style.transform='translate3d('+(-mx*w*.008)+'px,'+(-my*h*.01)+'px,0) scale(1.023)';
    flight(p,t,x,y,s,w,h,mobile,mx,my,area,reduced);
    const seconds=max(.001,time-prevTime);
    const target=prevP<0||reduced?0:clamp(abs(p-prevP)/(seconds*2.3));
    velocity=mix(velocity,target,clamp(seconds*13));
    air.clearRect(0,0,w,h);
    particles(air,s,x,y,t,p,velocity);
    const sway=1+.047*sin(t*.96+p);
    const figureSize=s*.00148*sway*(1-.63*open-.18*exit);
    const span=mobile?min(.298*w,.47*area):min(.167*w,.325*h);
    const X=x+open*(-span+.028*s*cos(t*.68))+s*(.016+.012*sin(t*.72)+.014*mx);
    const Y=y+open*(mobile?.22*area:.198*s)+s*(-.015+.015*sin(t*.95)+.012*my);
    const attitude=2.44+.088*sin(t*.81)+p*1.64+.37*sin(p*2.8)-.09*mx;
    traveller(air,X,Y,figureSize,attitude,t,p);
    current=index;
    prevP=p;prevTime=time;prevDpr=ratio;prevW=w;prevH=h;
  };
};
