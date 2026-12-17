/* Skyline. A panoramic ink drawing in four planes: paper, waterfront,
 * rooftop sign and foreground. Only the moving parts repaint at rest. */
window.studyArt.skyline = function skyline(api) {
  const {stage,chapters} = api;
  const root=document.documentElement.style;
  root.setProperty('--ink','#15191b');
  root.setProperty('--bg','#e6e6dc');
  root.setProperty('--accent','#a5261d');
  document.body.style.background='#e6e6dc';
  stage.innerHTML=`
    <style>
      body[data-study=skyline] #s-transport{color:#fff9e9;text-shadow:0 1px 6px #101315,0 1px 12px #101315}
      .sky-view{position:absolute;inset:0;overflow:hidden;isolation:isolate;color:#15191b;font-family:var(--sans)}
      .sky-view canvas{display:block;width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
      .sky-view .sky-copy{position:absolute;left:13.5%;width:32%;text-align:left;pointer-events:none}
      .sky-view .sky-center{left:14%;width:72%;text-align:center}
      .sky-view .sky-center.sky-end{left:19%;width:51%}
      .sky-view .sky-center.sky-end p{max-width:24em}
      .sky-view .sky-kicker{font:500 .8rem/1.4 var(--mono);text-transform:uppercase;letter-spacing:.085em;margin-bottom:min(1.65vh,17px)}
      .sky-view h1{font:400 min(8vw,14vh)/.95 var(--serif);letter-spacing:-.02em;white-space:nowrap;width:max-content;margin:0 0 0 -.025em}
      .sky-view .sky-center h1{margin:0 auto;font-size:min(14vw,21vh);letter-spacing:-.024em}
      .sky-view p{font:400 clamp(1rem,1.21vw,1.29rem)/1.42 var(--sans);max-width:23em;letter-spacing:-.015em;text-wrap:pretty;margin:1.95vh 0 0}
      .sky-view .sky-center p{margin:1.78vh auto 0;max-width:42em}
      .sky-view .sky-action{display:inline-flex;align-items:center;min-height:44px;margin-top:min(1.4vh,18px);
        font:600 1rem/1.37 var(--sans);text-decoration:underline;text-decoration-color:#aa241d;
        text-decoration-thickness:1.5px;text-underline-offset:6px;pointer-events:auto;transition:color .2s}
      .sky-view .sky-action:hover{color:#98251d}
      .sky-view .sky-action[hidden]{display:none}
      .sky-view .sky-board{position:absolute;left:0;top:0;padding:0;display:block;cursor:pointer;transform-origin:bottom left;
        background:#282c2d;box-shadow:0 0 0 2px #292c2d,0 2px 0 3px #191c1e}
      .sky-view .sky-board canvas{filter:grayscale(.87) sepia(.13) contrast(1.04);transition:filter .42s}
      .sky-view .sky-board:is(:focus-visible,:hover) canvas{filter:none}
      .sky-view .sky-board:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 1px #fff7dd77,inset 0 4px 15px #1c181239;pointer-events:none}
      .sky-view.is-narrow .sky-copy,.sky-view.is-narrow .sky-copy.sky-end{left:6%;width:88%;text-align:center}
      .sky-view.is-narrow .sky-kicker{font-size:.75rem;margin-bottom:1.08vh}
      .sky-view.is-narrow h1{margin:0 auto;font-size:min(15vw,8.4vh)}
      .sky-view.is-narrow .sky-center h1{font-size:min(26vw,14.8vh)}
      .sky-view.is-narrow p{margin:1.56vh auto 0;line-height:1.32;max-width:27em}
      .sky-view.is-narrow .sky-action{margin-top:.15vh}
      @media (max-height:680px){
        .sky-view .sky-copy:not(.sky-center) h1{font-size:min(7.2vw,10vh)}
        .sky-view.is-narrow .sky-copy:not(.sky-center) h1{font-size:min(14vw,7.7vh)}
        .sky-view .sky-copy:not(.sky-center) p{font-size:.925rem;line-height:1.3;margin-top:1vh}
        .sky-view .sky-copy .sky-action{margin-top:0;font-size:.94rem}
      }
      @media (max-height:485px) and (orientation:landscape){
        .sky-view .sky-copy{left:12%;width:35%}
        .sky-view .sky-copy.sky-center{left:18%;width:64%}
        .sky-view .sky-kicker{font-size:.75rem;margin-bottom:.5vh}
        .sky-view .sky-copy.sky-center p{display:none}
        .sky-view .sky-copy p{font-size:.875rem!important}
        .sky-view .sky-copy .sky-action{min-height:34px}
      }
    </style>
    <div class="sky-view">
      <canvas class="sky-back" aria-hidden="true"></canvas>
      <button class="sky-board" type="button"><canvas class="sky-poster" aria-hidden="true"></canvas></button>
      <canvas class="sky-front" aria-hidden="true"></canvas>
      <article class="sky-copy">
        <div class="sky-kicker"></div>
        <h1></h1>
        <p></p>
        <a class="sky-action"></a>
      </article>
    </div>`;
  const el=name=>stage.querySelector('.sky-'+name);
  const view=el('view'),board=el('board'),copy=el('copy'),kicker=el('kicker');
  const title=copy.querySelector('h1'),text=copy.querySelector('p'),link=el('action');
  const back=el('back'),front=el('front'),poster=el('poster');
  const bg=back.getContext('2d',{alpha:false}),fg=front.getContext('2d'),ad=poster.getContext('2d');
  const {sin,cos,PI,abs,min,max,floor,round,ceil}=Math,tau=2*PI;
  const clamp=n=>min(1,max(0,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,n)=>{const q=clamp((n-a)/(b-a));return q*q*(3-2*q)};
  const ink='#171b1e',chalk='#eee9d9',red='#bd281d';
  let seed;
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const rand=(a,b)=>mix(a,b,random());
  let w,h,u,dpr,narrow,water,sign,seat,poles,art;
  let last=-1,lastChapter=-1,dirty=true,posterFrame=-10,fit=true;
  const images=chapters.map(item=>{
    const pic=new Image();
    pic.onload=()=>{if(!stage.isConnected)return;posterFrame=-10;if(last>=1&&last<=5)shutter(last,false)};
    pic.src=item.image;
    return pic;
  });
  if(document.fonts)document.fonts.ready.then(()=>{fit=true});
  board.onclick=()=>link.click();
  function gradient(c,x,y,xx,yy,...stops) {
    const g=c.createLinearGradient(x,y,xx,yy);
    for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1]);
    return g;
  }
  function rect(c,x,y,a,b,fill) {
    c.fillStyle=fill;c.fillRect(x,y,a,b);
  }
  function stroke(c,color,width,...points) {
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function patch(c,color,...pts) {
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
  }
  function oval(c,color,x,y,a,b=a,angle=0) {
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill();
  }
  function buffer(a,b,scale=dpr) {
    const layer=document.createElement('canvas');
    layer.width=ceil(a*scale);layer.height=ceil(b*scale);
    const c=layer.getContext('2d');
    c.scale(scale,scale);
    return c;
  }
  function put(c,layer,x,y) {
    c.drawImage(layer.canvas,x,y,layer.canvas.width/dpr,layer.canvas.height/dpr);
  }
  function rough(c,x,y,xx,yy,color,sz,wobble=.7) {
    const n=ceil(Math.hypot(xx-x,yy-y)/(9*u));
    c.strokeStyle=color;c.lineWidth=sz;c.beginPath();c.moveTo(x,y);
    for(let i=1;i<n;i++){
      c.lineTo(mix(x,xx,i/n)+rand(-wobble,wobble)*u,mix(y,yy,i/n)+rand(-wobble,wobble)*u);
    }
    c.lineTo(xx,yy);c.stroke();
  }
  function grain(c,alpha,y=0) {
    c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=alpha;c.fillStyle=c.createPattern(art.texture,'repeat');
    c.fillRect(0,y,w*1.35,h-y);c.restore();
  }

  function skyPaper(c) {
    rect(c,0,0,w,h,gradient(c,0,0,0,h,0,'#9ca9ad',.29,'#cbd0ce',.6,'#edebdd',.81,'#d7d6c9',1,'#989d99'));
    const mx=.786*w,my=narrow?h*.41:h*.307,r=min(.16*h,.103*w);
    const halo=c.createRadialGradient(mx,my,r*.44,mx,my,r*2.4);
    halo.addColorStop(0,'#fff9df9e');halo.addColorStop(1,'#fff9df00');
    oval(c,halo,mx,my,r*2.4);
    oval(c,'#fcfae9',mx,my,r);
    c.save();c.beginPath();c.arc(mx,my,r,0,tau);c.clip();
    for(let i=0;i<32;i++) {
      const x=mx+rand(-1,1)*r,y=my+rand(-1,1)*r;
      for(let j=0;j<14;j++)oval(c,'#c4c6b715',x+rand(-.13,.13)*r,y+rand(-.2,.2)*r,r*rand(.02,.1),r*rand(.02,.08));
    }
    c.restore();
    // Dry horizontal brush scumbles in the sky, denser close to the shore.
    for(let i=0;i<38;i++){
      const x=rand(-.22,1.16)*w,y=rand(.06,.75)*h,span=rand(.07,.36)*w;
      const a=rand(-.06,.046),tone=i%3?'#fbf8e917':'#5560680b';
      c.save();c.translate(x,y);c.rotate(a);
      for(let j=0;j<75;j++){
        const X=rand(-.54,.36)*span,Y=rand(-.016,.016)*h*(1-abs(X)/span);
        stroke(c,tone,random()*1.45*u,X,Y,X+rand(.06,.5)*span,Y+rand(-2,2)*u);
      }
      c.restore();
    }
    for(let i=0;i<120;i++){
      const x=random()*w,y=random()*.5*h;
      oval(c,'#fffdf0aa',x,y,rand(.25,1.2)*u);
    }
    grain(c,.69);
  }

  function hills(c) {
    const W=w*1.25;
    for(let band=0;band<3;band++) {
      const path=[];
      const color=['#b9bfb9','#a7afae','#8f9898'][band];
      let n=0;
      for(let x=-5;x<W+10;x+=3*u) {
        n=.91*n+rand(-2,2)*u;
        const y=water+u*(-143+34*band+17*sin(7*x/w+band)+23*cos(14*x/w+band*3.4)+6*sin(57*x/w)+2*sin(213*x/w))+n;
        path.push(x,y);
      }
      patch(c,color,0,water,...path,W,water);
      for(let j=0;j<1100;j++){
        const i=2*floor(random()*path.length/2),x=path[i],y=path[i+1]+random()*75*u;
        stroke(c,'#2d36370f',rand(.4,1.1)*u,x,y,x-rand(6,28)*u,y+rand(7,17)*u);
      }
    }
    rect(c,0,water-191*u,W,197*u,gradient(c,0,water-190*u,0,water,0,'#efecdf00',1,'#e8e7dbcc'));
  }

  // Each office face has its own rhythm of mullions, shadows and lights.
  function building(c,x,base,width,height,light,style=0,near=false) {
    const y=base-height;
    const k=near?u:u*.66;
    const gray=n=>'rgb('+round(n*.94)+','+round(n)+','+round(n+min(5,light*.04))+')';
    const side=width*rand(.09,.37);
    const face=gray(light),edge=gray(light*.73);
    rect(c,x,y,width,height,face);
    rect(c,x,y,side,height,edge);
    const pitch=near?rand(10.5,16)*k:rand(7,11)*k;
    const across=max(2,floor((width-side)/pitch));
    const col=(width-side)/across;
    const row=near?rand(12,19)*k:rand(8,13)*k;
    const bright=near?'#d8d3bd':'#dedccb';
    if(style===1){
      for(let j=0;j<across;j++)rect(c,x+side+col*j,y,col*.34,height,'#12171a5d');
    }
    if(style===2){
      for(let r=y+row*.3;r<base;r+=row)rect(c,x,r,width,row*.36,'#0f161760');
    }
    for(let j=0;j<across;j++){
      for(let r=y+row*.5;r<base-row*.8;r+=row){
        const X=x+side+j*col+col*.13;
        const a=random();
        const b=style===1?.36:.65;
        rect(c,X,r,col*b,row*.54,a>.879?bright:a>.66?'#f8f5e62c':'#080e125d');
        if(near&&style===0) {
          rect(c,X,r+row*.5,col*.69,max(.65,k),'#c5c3b944');
          rect(c,X+.32*col,r,k*.68,row*.55,'#10171ad4');
        }
      }
    }
    for(let j=0;j<side/(1.3*k);j++){
      const X=x+random()*side;
      rough(c,X,y,X+rand(-2,2)*k,base,'#00000332',rand(.37,.97)*k);
    }
    if(near){
      for(let j=0;j<height/k;j++) {
        const X=x+rand(0,width*.95),Y=y+rand(0,height);
        stroke(c,'#0004064c',rand(.3,.8)*k,X,Y,min(X+rand(2,11)*k,x+width),Y-5*k);
      }
      rect(c,x-1.5*k,y-4*k,width+3*k,5*k,'#12181b');
      rough(c,x-2*k,y-4*k,x+width+3*k,y-4*k,'#acae9f',1.1*k);
    }
    if(random()>.34) {
      rect(c,x+side,y-6*k,width*.46,6*k,edge);
      const tx=x+side+width*.21,ty=y-rand(13,40)*k;
      stroke(c,edge,.95*k,tx,ty,tx,y);
      if(random()>.63)for(let i=0;i<3;i++)stroke(c,edge,.8*k,tx-6*k,ty+i*4*k,tx+7*k,ty+i*4*k);
    }
    rough(c,x,y,x,base,'#1b21244b',.9*k);
    rough(c,x+width,y-2*k,x+width,base,'#f9f8ec62',.92*k);
    rough(c,x-2*k,y,x+width+k,y,edge,k);
  }

  function bridge(c) {
    const b=water;
    const left=.105*w,right=.326*w;
    const a=b-(narrow?304:396)*u,d=b-(narrow?194:241)*u;
    const shade='#3a4345',solid='#283134';
    const y1=b-64*u,y2=b-35*u;
    const deck=x=>mix(y1,y2,(x-left)/(right-left));
    const support=(x,y,s)=>{
      const q=(b-y)/100;
      for(const side of [-1,1]){
        const X=x+side*21*s;
        rect(c,X-7*s,y,13*s,b-y,solid);
        rect(c,X+3*s,y,3*s,b-y,'#67706e');
        rect(c,X-8*s,y+48*q,15*s,52*q,shade);
        rect(c,X-10*s,b-8*s,21*s,9*s,solid);
        rect(c,X-6*s,y-5*s,9*s,6*s,shade);
        rect(c,X-2*s,y-24*s,1.3*s,24*s,solid);
        oval(c,red,X-1.3*s,y-24*s,1.7*s);
        for(let i=0;i<15;i++){
          const Y=y+11*s+i*q*5;
          stroke(c,'#d4d6c958',.86*s,X-3*s,Y,X+2*s,Y);
        }
        rough(c,X-5*s,y-2*s,X-5*s,b,'#949e974b',s);
      }
      for (const pct of [1,16,32,47,62,75,86,91]){
        const Y=y+pct*q;
        rect(c,x-17*s,Y,34*s,6*s,solid);
        patch(c,solid,x-17*s,Y,x-8*s,Y+6*s,x-17*s,Y+13*s);
        patch(c,solid,x+17*s,Y,x+8*s,Y+6*s,x+17*s,Y+13*s);
        rough(c,x-16*s,Y,x+17*s,Y,'#9ba49e9c',s);
      }
    };
    for(const side of [-1,1]){
      const X1=left+side*21*u, X2=right+side*12.6*u;
      const curve=(x)=>{
        const f=(x-X1)/(X2-X1);
        if(f<0)return mix(a,y1-70*u,1-(1+f*1.43)**2);
        if(f>1)return mix(d,y2-25*u,1-(1-(f-1)*1.62)**2);
        return mix(a,d,f)+f*(1-f)*(narrow?691:896)*u;
      };
      const path=[];
      for(let i=0;i<=140;i++){
        const x=mix(-.12*w,.475*w,i/140);
        const y=curve(x);
        path.push(x,y);
        if(i%3===0)stroke(c,shade,.76*u,x,y,x,deck(x));
      }
      stroke(c,side>0?shade:solid,side>0?2.2*u:1.25*u,...path);
    }
    support(right,d,u*.6);support(left,a,u);
    let end=w*.475;
    for(let x=-15*u;x<end;x+=11*u){
      const Y=deck(x);
      stroke(c,solid,.84*u,x,Y,x+5*u,Y+7*u,x+11*u,Y);
      if(random()>.53)rect(c,x,Y-3*u,6*u,3*u,shade);
    }
    stroke(c,solid,3.5*u,0,deck(0),end,deck(end));
    stroke(c,solid,1.85*u,0,deck(0)+7*u,end,deck(end)+7*u);
  }

  function landmarks(c) {
    const y=water;
    // Transamerica Pyramid, with side wings and the tip catching the light.
    const x=.361*w,a=y-245*u;
    patch(c,'#454f52',x-39*u,y,x,a,x+38*u,y);
    patch(c,'#a0a5a1',x,a,x+38*u,y,x+10*u,y);
    rect(c,x-17*u,a+76*u,8*u,119*u,'#4f585a');
    rect(c,x+10*u,a+76*u,8*u,119*u,'#757e7d');
    for(let k=87;k<242;k+=5){
      const Y=a+k*u;
      stroke(c,'#d1d3c587',.9*u,x-.14*k*u,Y,x+.124*k*u,Y);
    }
    rough(c,x,a-11*u,x,a+92*u,'#31393a',1.17*u);
    // Toronto's CN Tower, including the trussed mast and observation rings.
    const tx=w*.819,tip=y-(narrow?401:494)*u;
    const sy=(y-tip)/490;
    const T=(n)=>tip+n*sy;
    patch(c,'#3b4547',tx-25*u,y,tx-3.7*u,T(136),tx+3*u,T(136),tx+25*u,y);
    patch(c,'#7e8682',tx-5*u,T(219),tx+4*u,T(219),tx+6*u,y,tx-21*u,y);
    rough(c,tx,tip,tx,T(179),'#192025',2.15*u);
    for(let i=13;i<127;i+=13)rect(c,tx-1.6*u,T(i),3.2*u,6*sy,'#c3b9ac');
    rect(c,tx-2.85*u,T(83),5.7*u,75*sy,'#4d5351');
    for(const [n,r,H] of [[134,8,6],[140,10,7],[147,7,8],[197,19,4],[201,24,3],[204,22,6],[211,25,5],[216,27,4],[220,25,3],[223,22,7],[230,17,4]]){
      oval(c,'#293235',tx,T(n+H/2),r*u,H*sy*.85);
      stroke(c,'#919790',.7*u,tx-.81*r*u,T(n),tx+.91*r*u,T(n));
    }
    for(let j=-8;j<=8;j++)rect(c,tx+2.48*j*u,T(215),1.4*u,3.1*sy,'#d6d4bd');
    patch(c,'#343b3b',tx-17*u,T(231),tx-6*u,T(247),tx+6*u,T(247),tx+17*u,T(231));
    oval(c,red,tx,tip,1.9*u);
    const mid=.723*w;
    for(let j=0;j<6;j++)oval(c,j%2?'#565e5f':'#9da3a0',mid,y,(110-j*8)*u,(52-j*3)*u);
    rect(c,mid-115*u,y-16*u,230*u,16*u,'#464f50');
    for(let j=0;j<48;j++)rect(c,mid+(-107+j*4.5)*u,y-11*u,2*u,9*u,'#aeb1a8');
    bridge(c);
  }

  function city(c) {
    const W=w*1.25;
    hills(c);
    for(let layer=0;layer<3;layer++){
      for(let x=0;x<W;){
        const ww=rand(12,38)*u*(1+layer*.45);
        const wd=x/w;
        const high=.25+.6*(.5+.5*cos(wd*13))+.4*(wd>.81)-.36*(wd<.31);
        const ht=rand(.24,.96)*(86+layer*64)*u*max(.22,high);
        building(c,x,water,ww,ht,rand(109,146)-layer*11,floor(rand(0,3)));
        x+=ww*rand(.8,1.09);
      }
    }
    for(const [x,b,ht,k] of [[.884,58,263,1],[.92,76,311,0],[.966,48,235,2],[1.01,51,358,1],[1.06,75,210,0],[.391,61,211,2],[.46,50,168,0],[.548,38,128,1]]) {
      building(c,x*w,water,b*u,ht*u,rand(56,87),k);
    }
    rect(c,0,water-219*u,W,220*u,gradient(c,0,water-219*u,0,water,0,'#eaebdd00',1,'#eaebddad'));
    landmarks(c);
    rect(c,0,water,W,h-water,gradient(c,0,water,0,h,0,'#bbc1b9',.2,'#879293',1,'#495357'));
    stroke(c,'#515a59',1.2*u,0,water,W,water);
    for(let j=0;j<1600;j++){
      const x=rand(0,W),y=water+rand(0,163)*u;
      stroke(c,j%3?'#f7f8e786':'#2f363936',rand(.34,1.22)*u,x,y,x+rand(3,67)*u,y+u*rand(-.7,.7));
    }
    for(let z=0;z<7;z++){
      const x=rand(.12,.96)*w,y=water+rand(3,53)*u;
      patch(c,'#283235',x-7*u,y,x+8*u,y,x+4*u,y+3*u,x-6*u,y+3*u);
      if(z%2===0)patch(c,'#eee9d9',x,y-21*u,x,y-u,x-7*u,y-u);
    }
    grain(c,.57,max(0,water-u*411));
  }

  function roofs(c) {
    const W=w*1.28;
    const block=(x,y,b,style,v)=>building(c,x,h+5,b,h-y+5,v,style,true);
    for(let x=0;x<W;){
      const width=rand(43,124)*u;
      block(x,h-rand(43,99)*u,width,floor(rand(0,3)),rand(26,53));
      x+=width-.4*u;
    }
    block(-.015*w,water-103*u,.134*w,0,45);
    block(.105*w,water-58*u,.15*w,0,41);
    block(.237*w,water-8*u,.103*w,1,42);
    block(.833*w,water-63*u,.157*w,0,42);
    block(.964*w,water-143*u,.114*w,0,33);
    block(1.074*w,water-109*u,.128*w,1,41);
    // Suspended rooftop water tank, service stairs and small utility wires.
    const tankX=.054*w,Y=water-109*u;
    const tankU=narrow?min(u,w/650):u;
    c.save();c.translate(tankX,Y);c.scale(tankU,tankU);
    stroke(c,ink,3,-25,0,-20,-44,18,0,21,-42,-23,0);
    rect(c,-26,-81,54,47,'#262c30');
    for(let i=0;i<10;i++)rect(c,-23+i*5,-80,1.7,45,i<6?'#373e3e':'#626660');
    for(let i=0;i<4;i++)rect(c,-27,-73+i*10,56,2,'#131a1d');
    patch(c,ink,-31,-81,-2,-97,32,-81);
    stroke(c,'#515958',1,-29,-82,-2,-98,32,-82);
    stroke(c,ink,1.7,34,0,34,-87,27,-87,27,0);
    for(let i=0;i<15;i++)rect(c,27,-6-i*5,7,1.5,ink);
    c.restore();
    // The foreground ledge. The last plank catches moonlight.
    const left=.354*w,edge=.59*w,top=water-38*u;
    seat=[edge-u*4,top-8*u];
    block(left,top,edge-left,0,28);
    patch(c,'#373d3d',left-24*u,top+13*u,left,top,left,top+h,left-24*u,top+h);
    patch(c,'#525955',left-24*u,top+8*u,left+8*u,top-12*u,edge,top-12*u,edge+6*u,top-5*u);
    rect(c,left-5*u,top-8*u,edge-left+10*u,8*u,ink);
    rough(c,left-6*u,top-9*u,edge+5*u,top-9*u,'#b7baab',2*u);
    for(let y=top+25*u;y<h;y+=39*u){
      const L=left+u*6,R=min(L+u*57,edge-u*10);
      stroke(c,'#080e12',2*u,L,y,R,y,L,y+39*u);
      stroke(c,'#060c0d',u,L,y-12*u,R,y-12*u);
      for(let x=L;x<R;x+=6*u)rect(c,x,y-12*u,1.2*u,13*u,'#090f10');
    }
    const chim=(x,y,n)=>{
      rect(c,x-6*u,y-n*u,10*u,n*u,ink);
      rect(c,x-8*u,y-n*u,15*u,5*u,'#303738');
      rect(c,x+u,y-(n-5)*u,u,(n-5)*u,'#696e65');
    };
    chim(.401*w,top-8*u,37);chim(.418*w,top-8*u,25);
    // A pair of suspension wires and a collection of radio aerials.
    for(const [x,y] of [[.174,water-62*u],[.306,water-11*u],[.938,water-69*u]]){
      const X=x*w;
      rect(c,X,y-90*u,2*u,91*u,ink);
      for(let i=0;i<5;i++)rough(c,X-(13-i)*u,y-(82-6*i)*u,X+(15-i)*u,y-(80-6*i)*u,ink,1.2*u);
      stroke(c,ink,u*.77,X-19*u,y,X,y-47*u,X+13*u,y);
    }
    const cables=[[.034,water-125*u],[.174,water-107*u],[.306,water-45*u],[.403,top-34*u]];
    for(let i=1;i<cables.length;i++)for(let j=0;j<3;j++){
      const [x1,y1]=cables[i-1],[x2,y2]=cables[i];
      c.beginPath();c.moveTo(x1*w,y1+j*3*u);c.quadraticCurveTo((x1+x2)*w/2,max(y1,y2)+(26+5*j)*u,x2*w,y2+j*3*u);
      c.lineWidth=.88*u;c.strokeStyle=ink;c.stroke();
    }
    poles=[[.217*w,water-62*u],[.875*w,water-67*u]];
    for(const [x,y] of poles){
      rough(c,x,y,x,y-76*u,ink,max(1.2,2*u),.18);
      oval(c,ink,x,y-76*u,2.3*u);
    }
    grain(c,.66,water-118*u);
    rect(c,0,h-max(h*.16,100),W,max(h*.16,100),
      gradient(c,0,h-max(h*.16,100),0,h,0,'#10141700',.78,'#101417aa',1,'#101417ed'));
  }

  function flutter(c,x,y,canada,t) {
    const L=max(23,46*u),H=L*(canada?.5:.6);
    c.save();c.translate(x,y-73*u);
    const path=(a,b,color)=>{
      const pts=[];
      for(let i=0;i<=24;i++)pts.push(a+(b-a)*i/24,0);
      for(let i=24;i>=0;i--)pts.push(a+(b-a)*i/24,1);
      cloth(color,...pts);
    };
    const cloth=(fill,...pts)=>{
      const moved=[];
      for(let i=0;i<pts.length;i+=2){
        const a=pts[i],b=pts[i+1];
        const angle=6*a-2.53*t+(canada?1:0);
        moved.push(a*L+a*cos(angle)*u*1.8-b*u,(a*2.1+sin(angle)*3.68)*a*u+b*H);
      }
      patch(c,fill,...moved);
    };
    path(0,1,canada?'#b1261e':'#095241');
    if(canada){
      path(.25,.75,'#fffaeb');
      const leaf=[[0,-15],[3,-9],[6,-11],[5,-2],[10,-6],[11,-3],[15,-4],[13,1],[15,2],[7,8],[8,11],[1,10],[1,15],[-1,15],[-1,10],[-8,11],[-7,8],[-15,2],[-13,1],[-15,-4],[-11,-3],[-10,-6],[-5,-2],[-6,-11],[-3,-9]];
      cloth('#b1261e',...leaf.flatMap(([x,y])=>[.50+x/72,.5+y/36]));
    }else{
      const pts=[];
      for(let i=0;i<36;i++)pts.push(.45+.2*cos(tau*i/36),.5+.333*sin(tau*i/36));
      cloth('#e1392c',...pts);
    }
    for(let i=0;i<3;i++)path(.24*i+.18,.24*i+.21,'#18151412');
    c.restore();
  }

  function seated(c,x,y,t) {
    const shape=(color,d)=>{c.fillStyle=color;c.fill(new Path2D(d))};
    c.save();c.translate(x,y);
    const k=u*(narrow?1.04:1.14);c.scale(k,k);
    const coat='#c82d20',dark='#741d14';
    for(const [dx,dy,a] of [[28,1,.27],[20,.5,-.005]]){
      c.save();c.translate(dx,dy);c.rotate(a+.075*sin(t*1.49+dx*1.1));
      shape(ink,'M-6 0 L5 -2 4 16 3 25 -3 25 -5 13Z');
      shape('#ddd9c6','M-3 24 L3 24 7 28 13 30 12 33 -4 32Z');
      shape('#303233','M-4 26 L4 26 9 29 13 30 13 31 -4 30Z');
      stroke(c,'#707169',.87,2,1,2,7,1,10,2,19);c.restore();
    }
    shape(ink,'M-13 -12 L4 -14 24 -11 31 -9 33 1 21 4 13 0 -3 1 -12 -1Z');
    c.save();c.translate(0,-30);c.rotate(.025*sin(t*1.47));c.translate(0,30);
    shape('#775644','M-4 -47 L10 -46 12 -39 14 -36 12 -35 11 -30 6 -30 5 -25 -5 -32Z');
    shape(ink,'M-8 -36 Q-13 -47 -5 -51 Q2 -57 12 -50 Q15 -47 12 -44 L7 -42 6 -38 3 -38 1 -33 -4 -30Z');
    for(let i=0;i<13;i++)oval(c,ink,2+cos(i/13*tau)*9,-45+sin(i/13*tau)*6,2.86);
    c.restore();
    shape(coat,'M-14 -31 Q-11 -36 -1 -37 L9 -32 11 -28 7 -25 Q16 -15 13 -6 L9 -3 9 -1 Q-3 2 -15 -1 L-17 -5 -15 -8 Q-18 -21 -12 -26Z');
    shape(dark,'M-13 -30 Q-10 -27 1 -30 L6 -27 -3 -20 -12 -24Z M-10 -21 Q-17 -10 -9 -6 L-12 -7 -7 -3 -15 -4Z M4 -26 L8 -25 4 -15 8 -7 -2 -6 2 -12Z');
    shape('#f9633e','M-12 -31 Q-9 -35 -2 -34 L6 -31 -6 -32 -10 -28Z M-15 -6 L-12 -2 1 -3 -5 -4Z');
    shape('#a71a12','M9 -26 Q14 -24 14 -17 L16 -15 23 -14 21 -10 11 -11 7 -19Z');
    stroke(c,'#fa6847',1.3,10,-26,13,-22,15,-16,21,-14);
    oval(c,'#80634c',24,-12,3.4,1.8);
    c.restore();
  }

  function aircraft(c,p,t) {
    const z=p/6;
    const inTransit=ease(.013,.112,z);
    function at(q){
      const lift=ease(.025,.158,q)*(1-ease(.842,.985,q));
      const x=mix(.221,.917,q)-(narrow?.074:.107)*z*(1-ease(-.16,.23,q));
      const y=mix(narrow?.467:.369,narrow?.504:.271,q)+.018*sin(q*tau*4);
      // First and last legs climb above the tallest landmarks.
      const cruising=(narrow?.715:.621)+sin(q*tau*2.7)*(narrow?.014:.026);
      const body=mix(y,cruising,q<.158?max(inTransit,lift):lift);
      return [x*w,body*h];
    }
    const [X,Y]=at(z), [xx,yy]=at(z-.003);
    const hover=sin(t*1.21)*1.95*u;
    c.save();c.setLineDash([3.5*u,4.8*u]);
    c.strokeStyle='#992c23ca';c.lineWidth=max(.95,1.37*u);c.beginPath();
    for(let j=-55;j<=ceil(350*z);j++){
      const q=min(z,j/350);
      const [a,b]=at(q);
      const yoff=q<0?((q+.075)**2-.005625)*h*10*(1-inTransit):0;
      c.lineTo(a+u*.43*sin(j*.7),b+yoff+u*.35*sin(j*1.261));
    }
    c.stroke();c.restore();
    c.save();c.translate(X,Y+hover);
    c.rotate(Math.atan2(Y-yy,X-xx)*.63+.042*sin(t*1.37));
    const k=max(.58,u*(1.12+.24*sin(z*PI)));c.scale(k,k);
    // A little single-engine plane, complete with struts and a moving prop.
    patch(c,'#8a251d',-24,-1,-33,-12,-26,-12,-17,-2,-5,-2);
    patch(c,red,-32,-2,-17,-1,2,-5,19,-4,23,1,18,5,6,6,-9,4,-31,1);
    patch(c,'#80221c',-16,2,21,2,18,5,6,6);
    patch(c,ink,-1,-4,1,-9,9,-8,13,-4);
    stroke(c,'#ece5ce',1.3,-10,-.5,19,-1.8);
    patch(c,red,-13,-11,9,-12,21,-9,1,-8);
    patch(c,'#9d211a',-4,3,5,2,14,9,-4,11,-14,9);
    stroke(c,ink,.87,1,-9,4,2,15,-10);
    stroke(c,ink,1,10,5,14,10,17,5);
    oval(c,ink,14,10,2.64);oval(c,'#7c2720',23,0,2.5);
    const prop=sin(76*t);stroke(c,ink,1.16,25,-12*prop,25,12*prop);
    oval(c,'#282d303b',25,0,1.5,13);
    c.restore();
  }

  function rig(c,X,Y,W,H) {
    const k=max(.62,u);
    // Cross braces under the sign and a line of little downlights.
    c.save();c.translate(X,Y);
    const edge=H+7*k;
    for(let j=0;j<=4;j++){
      const x=W*(.06+j*.22);
      if(j===0||j===4){
        rect(c,x,edge,6*k,h,ink);
        rect(c,x+4*k,edge,1.5*k,h,'#707673');
      }
      if(j<4){
        stroke(c,'#293235',2.4*k,x,edge,x+.22*W,edge+W*.088);
        stroke(c,'#293235',2.4*k,x+.22*W,edge,x,edge+W*.088);
        rect(c,x,edge+W*.088,.222*W,k*2.8,ink);
      }
      stroke(c,ink,2*k,x,-3*k,x,-17*k,x+7*k,-17*k);
      patch(c,ink,x+2*k,-18*k,x+13*k,-16*k,x+16*k,-10*k,x,-12*k);
      stroke(c,chalk,1.5*k,x+k,-11*k,x+15*k,-9*k);
    }
    rect(c,-7*k,-7*k,W+14*k,H+14*k,ink);
    rect(c,-15*k,H+6*k,W+30*k,5*k,ink);
    for(let i=0;i<W;i+=7*k)rect(c,i,H+6*k,3*k,3*k,'#495254');
    stroke(c,'#757e7e',1.6*k,-6*k,-6*k,W+6*k,-6*k);
    c.restore();
  }

  function shutter(p,reduced) {
    const pos=max(1,min(5,p));
    const frame=round(pos*90);
    if(frame===posterFrame)return;
    posterFrame=frame;
    const W=poster.width,H=poster.height;
    rect(ad,0,0,W,H,ink);
    const n=floor(pos),N=12;
    // A split-flap mechanism, with a stagger from the left edge to the right.
    for(let i=0;i<N;i++) {
      const a=reduced?round(pos)-n:ease(.11+i*.032,.55+i*.032,pos-n);
      const phase=a*PI,ratio=abs(cos(phase));
      const index=min(5,n+(a>.5?1:0));
      const img=images[index];
      if(!img.naturalWidth)continue;
      const zoom=max(W/img.naturalWidth,H/img.naturalHeight);
      const x=(img.naturalWidth-W/zoom)/2,y=(img.naturalHeight-H/zoom)/2;
      const L=i/N*W,R=(i+1)/N*W,l=(L+R)/2-(R-L)/2*ratio;
      const width=max(1,(R-L)*ratio+1);
      ad.drawImage(img,x+L/zoom,y,(R-L)/zoom,H/zoom,l,0,width,H);
      if(a>0&&a<1)rect(ad,l,0,width,H,'rgba(16,20,21,'+sin(phase)*.71+')');
      rect(ad,l,0,1.1,H,'#17202452');
      rect(ad,l+1,0,1.1,H,'#fbf7de35');
    }
  }

  function resize(W,H,D) {
    w=W;h=H;dpr=D;narrow=w/h<1.16;seed=593470;
    view.classList.toggle('is-narrow',narrow);
    u=min(w/(narrow?821:1348),h/893);
    water=h*(narrow?.764:.777);
    for(const c of [back,front]){
      c.width=ceil(w*dpr);c.height=ceil(h*dpr);
      c.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
    }
    const sheet=buffer(336,336,1);
    const fiber=sheet.createImageData(336,336);
    for(let i=0;i<fiber.data.length;i+=4){
      const tone=random()<.47?255:0;
      fiber.data[i]=fiber.data[i+1]=fiber.data[i+2]=tone;
      fiber.data[i+3]=floor(rand(1,27));
    }
    sheet.putImageData(fiber,0,0);
    for(let j=0;j<680;j++){
      const x=random()*336,y=random()*336;
      stroke(sheet,j%2?'#fffced28':'#14191c18',rand(.38,.91),x,y,x+rand(-4,6),y+rand(-4,5));
    }
    art={texture:sheet.canvas,paper:buffer(w,h),city:buffer(w*1.25,h),roofs:buffer(w*1.28,h)};
    skyPaper(art.paper);city(art.city);roofs(art.roofs);
    const boardW=narrow?min(w*.748,h*(h<715?.318:.406)):min(w*.37,h*(h<485?.5:.563));
    const boardH=boardW*.628;
    sign={W:boardW,H:boardH,X:(narrow?.5:.695)*w-boardW*.5,Y:narrow?h*.66-boardH:max(76,h*.34-boardH*.5)};
    poster.width=round(boardW*dpr);poster.height=round(boardH*dpr);
    board.style.width=boardW+'px';board.style.height=boardH+'px';
    posterFrame=-10;fit=dirty=true;
  }
  function tell(i) {
    const item=chapters[i];
    copy.classList.toggle('sky-center',i===0||i===6);
    copy.classList.toggle('sky-end',i===6);
    kicker.textContent=i===0?(h<485?'Product engineer · Toronto & SF':'Product engineer'):item.label;
    title.textContent=item.title;
    text.textContent=i===0?'San Francisco & Toronto':item.body;
    if((narrow&&h<715)||(!narrow&&h<500)){
      const short=['','I build agents that match company names across databases.',
        'I built a legal agent that runs multi-step workflows for lawyers.',
        'I redesigned the campus map to help students find the right room.',
        'Our eight agents check sustainability claims. We won Hack for Humanity.',
        'Fourteen photographs from the places I’ve been.',
        'Let’s talk about a product problem or a good hike.'];
      if(i)text.textContent=short[i];
    }
    link.hidden=i===0;
    link.textContent=i===6?item.href.slice(7):item.cta;
    link.href=item.href;
    board.setAttribute('aria-label',item.title+', '+item.cta);
    title.style.fontSize='';
    const ratio=copy.clientWidth/title.offsetWidth;
    if(ratio<1)title.style.fontSize=parseFloat(getComputedStyle(title).fontSize)*ratio+'px';
    const base=i===0||i===6 ? (narrow?.275:.282) : (narrow?.248:.329);
    const top=max(h<520?61:75,h*base-copy.offsetHeight/2);
    copy.style.top=top+'px';
    fit=false;
  }

  return function frame({p,time,w:W,h:H,dpr:D,mx,my,reduced}) {
    if(!W||!H)return;
    D=min(D,1.85,Math.sqrt(2180000/(W*H)));
    if(W!==w||H!==h||D!==dpr)resize(W,H,D);
    if(reduced){p=round(p);time=mx=my=0}
    const i=round(p);
    if(i!==lastChapter||fit)tell(i);
    const dist=p-i;
    copy.style.opacity=1-.67*ease(.22,.5,abs(dist));
    copy.style.transform='translateY('+(-dist*abs(dist)*h*.147)+'px)';
    const work=ease(.07,.96,p)*(1-ease(5.04,5.93,p));
    const slide=(narrow?.074:.107)*p/6;
    const lift=work*(narrow?.045:.119)*h;
    const nearX=-slide*w*1.55,nearY=lift*.31;
    const shown=work>.03;
    board.style.display=shown?'block':'none';
    board.style.pointerEvents=i===0||i===6?'none':'auto';
    board.tabIndex=i===0||i===6?-1:0;
    const X=sign.X,Y=sign.Y+(1-work)*(h-sign.Y);
    if(dirty||p!==last){
      put(bg,art.paper,0,0);
      put(bg,art.city,-slide*w,lift);
      if(shown){
        rig(bg,X,Y,sign.W,sign.H);
        board.style.transform='translate3d('+X+'px,'+Y+'px,0)';
      }
    }
    if(shown)shutter(p,reduced);
    fg.clearRect(0,0,w,h);
    const left=nearX-min(7,mx*2.35*u+2.4*u),top=nearY+my*1.52*u;
    put(fg,art.roofs,left,top);
    for(const [j,[x,y]] of poles.entries())flutter(fg,left+x,top+y,j===1,time);
    seated(fg,left+seat[0],top+seat[1],time);
    for(let i=0;i<5;i++){
      const x=w*(.028+i*.016-(narrow?.16*ease(.03,.54,p):0))+sin(.23*time+.15*i)*w*.014;
      const y=h*((narrow?.366:.246)+.026*sin(2*i))+cos(.37*time+i)*u*4;
      const wing=3.5*u*sin(time*2.83+i*.85);
      stroke(fg,'#2f3636',max(.76,u*1.21),x-7*u,y+wing,x-2*u,y-1.15*u,x,y+u,x+3*u,y-u,x+7*u,y+wing*.9);
    }
    aircraft(fg,p,time);
    last=p;lastChapter=i;dirty=false;
  };
};
