/* Nocturne. An observation car between the Bay and Lake Ontario. */
window.studyArt.nocturne = function drawNocturne(api) {
  const { stage, chapters, photos } = api;
  const root = document.documentElement;
  root.style.setProperty('--bg','#070a0c');
  root.style.setProperty('--ink','#f8f8f4');
  root.style.setProperty('--accent','#ffbd73');
  document.body.style.background = 'var(--bg)';
  stage.innerHTML = `
    <style>
      .nt-car {
        --curve:clamp(30px, 6.6vh, 98px);
        --rail:clamp(10px, 1.24vw, 23px);
        position:absolute; inset:0; overflow:hidden; color:#f7f8f7;
        background:
          linear-gradient(#050608 0%, transparent 9%, transparent 83%, #050607 100%),
          linear-gradient(95deg,#101419,#20272d 14%,#161b20 36%,#0f1318 58%,#202930 85%,#0c1014);
      }
      .nt-car:before,.nt-car:after {
        content:""; position:absolute; width:100%; left:0; pointer-events:none;
      }
      .nt-car:before {
        top:calc(100% - var(--rim-y) + 1px); height:var(--rim-y);
        background:linear-gradient(180deg,#060809,#171b1c 12%,#191d20 16%,#383b3a 19%,
          #07090b 21%,#0d1012 30%,#040607 48%);
        box-shadow:0 -18px 40px #0007;
      }
      .nt-car:after {
        top:0; height:var(--rim-y);
        background:linear-gradient(#050607 9%,#060608aa 48%,#0000 62%,#0005 93%,#0000);
      }
      .nt-hull,.nt-hull:before,.nt-pane {position:absolute}
      .nt-hull {
        inset:calc(var(--rim-y) - var(--rail)) calc(var(--rim-x) - var(--rail));
        isolation:isolate; border-radius:calc(var(--curve) + var(--rail));
        background:linear-gradient(179deg,#080a0b 0%,#070909 31%,#202426 70%,#353a3b 92%,#0a0d0e 98%,#333739 100%);
        box-shadow:0 -1px 1px #373e42, 0 1px 3px #000c, 0 -7px 14px #0007;
      }
      .nt-hull:before {
        content:""; inset:calc(var(--rail) * .34);
        border-radius:calc(var(--curve) + var(--rail) * .66);
        background:linear-gradient(135deg,#373f44,#06090b 18%,#030709 40%,#010304 65%,#27343a);
        box-shadow:inset 0 -4px 8px #03070b,0 1px 1px #575a5a;
      }
      .nt-pane {
        inset:var(--rail); overflow:hidden; border-radius:var(--curve);
        background:#081018; box-shadow:0 1px 1px #777d7f,0 -1px 2px #000;
        isolation:isolate;
      }
      .nt-view,.nt-veil,.nt-grain {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .nt-grain {opacity:.26; mix-blend-mode:soft-light}
      .nt-veil {
        box-shadow:inset 0 -3px 8px #000c,inset 0 12px 45px #0009,inset 0 0 10px 3px #0009;
        border-radius:inherit;
        background:
          linear-gradient(90deg,#03080ed6,#03070eb8 30%,#03090e6e 44%,transparent 58%),
          radial-gradient(ellipse at 66% 50%,transparent 48%,#04080955);
      }
      .nt-story {
        position:absolute; top:46%; transform:translateY(-50%); left:6.3%;
        width:40%; font-family:var(--sans); color:#f6f8f7;
        filter:drop-shadow(0 1px 8px #0004);
        pointer-events:none;
      }
      .nt-title {
        display:block; width:max-content; margin:0 0 0 -.045em;
        font:425 var(--type)/.94 var(--display); letter-spacing:-.056em;
        white-space:nowrap; text-rendering:geometricPrecision;
      }
      .nt-role {
        display:flex; align-items:center; gap:11px; color:#ffcf93;
        margin-bottom:clamp(18px,3.1vh,50px);
        font:500 .78rem/1.34 var(--mono); text-transform:uppercase; letter-spacing:.09em;
      }
      .nt-lamp {width:20px;height:16px;fill:currentColor;flex-shrink:0}
      .nt-body {
        max-width:min(34ch,86%); margin:clamp(20px,3.1vh,40px) 0 0;
        font:400 clamp(1.03rem,1.33vw,1.4rem)/1.43 var(--sans);
        letter-spacing:-.013em; text-wrap:pretty; color:#e3e8ea;
      }
      .nt-link {
        position:relative; display:inline-flex; align-items:center;
        margin-top:clamp(12px,2.8vh,42px); min-height:42px;
        pointer-events:auto; font:500 1rem/1.2 var(--sans);
        color:#fff; letter-spacing:-.01em; text-decoration:none;
      }
      .nt-link:after {
        content:""; position:absolute; left:0; right:0; bottom:4px; height:1px;
        background:linear-gradient(to right,#ffcf93 50%, #fffa 50%);
        background-size:204% 100%; background-position:100% 50%;
        transition:background-position .32s ease-in-out;
      }
      .nt-link:is(:hover,:focus-visible):after{background-position:0% 50%}
      .nt-ad {display:block; position:absolute; left:0; top:0; color:#fff; background:none; cursor:pointer}
      .nt-ad[hidden] {display:none}
      .nt-ad:hover {box-shadow:inset 0 0 16px #fff2}
      .nt-ad:focus-visible {outline:2px solid #ffcd92; outline-offset:6px}
      .nt-compact .nt-story {
        top:var(--head); left:7.4%; width:85.2%; transform:none;
      }
      .nt-compact .nt-role {margin-bottom:14px; font-size:.75rem; letter-spacing:.05em}
      .nt-compact .nt-body {max-width:min(40ch,100%);margin-top:15px;font-size:1rem;line-height:1.35}
      .nt-compact .nt-link {margin-top:6px}
      .nt-compact .nt-veil {
        background:linear-gradient(180deg,#0205099e 0%,#00071291 var(--dim),transparent 63%);
      }
      @media(max-height:650px){
        .nt-car .nt-role {margin-bottom:11px;font-size:.75rem}
        .nt-car .nt-body {margin-top:12px;line-height:1.28;font-size:1rem;max-width:100%}
        .nt-car .nt-link {margin-top:4px}
      }
      @media(max-height:470px) and (orientation:landscape) {
        .nt-car {--curve:23px;--rail:7px}
        .nt-car .nt-story{top:49%; left:5.2%;width:43%}
        .nt-car .nt-role{margin-bottom:7px;gap:7px}
        .nt-car .nt-body{margin-top:9px;font-size:.94rem;line-height:1.19}
        .nt-car .nt-link{font-size:.94rem;min-height:32px}
      }
      @media(max-width:520px) { .nt-car{--curve:29px;--rail:8px} }
    </style>
    <div class="nt-car">
      <div class="nt-hull">
        <div class="nt-pane">
          <canvas class="nt-view" aria-hidden="true"></canvas>
          <div class="nt-grain"></div><div class="nt-veil"></div>
          <a class="nt-ad" hidden></a>
          <div class="nt-story">
            <div class="nt-role">
              <svg class="nt-lamp" viewBox="0 0 24 17" aria-hidden="true">
                <path d="M0 1.5h4.5L10.8 15H6.3zm6.5 0H11L17.3 15h-4.5zm6.5 0h4.5L23.8 15h-4.5z"/>
              </svg>
              <span></span>
            </div>
            <h1 class="nt-title"></h1>
            <p class="nt-body"></p>
            <a class="nt-link"></a>
          </div>
        </div>
      </div>
    </div>`;
  const find = s => stage.querySelector('.nt-' + s);
  const room = find('car'), canvas = find('view'), g = canvas.getContext('2d');
  const copy = find('story'), header = find('title'), label = find('role').querySelector('span');
  const bio = find('body'), link = find('link'), billboard = find('ad');
  const clamp = (n,l,r) => Math.max(l,Math.min(n,r));
  const mod = (v,max) => ((v%max)+max)%max;
  const { sin,cos,PI }=Math, tau=2*PI;
  const random = n => () => ((n = Math.imul(1664525,n)+1013904223) >>> 0)/4294967296;
  function surface(w,h) {
    const a=document.createElement('canvas');
    a.width=Math.max(1,Math.ceil(w));
    a.height=Math.max(1,Math.ceil(h));
    return a.getContext('2d');
  }
  function gradient(c,x,y,x2,y2,stops) {
    const pen=c.createLinearGradient(x,y,x2,y2);
    for (const [t,col] of stops) pen.addColorStop(t,col);
    return pen;
  }
  function line(c,color,size,x,y,b,d) {
    c.strokeStyle=color; c.lineWidth=size; c.beginPath(); c.moveTo(x,y); c.lineTo(b,d); c.stroke();
  }
  function box(c,color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(x,y,w,h);
  }
  function disk(c,color,x,y,r) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function poly(c,color,points) {
    c.fillStyle=color; c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath(); c.fill();
  }
  function halo(c,x,y,r,color) {
    const p=c.createRadialGradient(x,y,0,x,y,r);
    p.addColorStop(0,color); p.addColorStop(1,'transparent');
    box(c,p,x-r,y-r,r*2,r*2);
  }
  function light(c,x,y,r=1,warm=false) {
    halo(c,x,y,r*6,warm?'#ff8c36ac':'#d4eeff73');
    disk(c,warm?'#ffdd9d':'#f5fcff',x,y,r);
  }
  const grain=surface(173,173);
  const noise=grain.createImageData(173,173), seed=random(19);
  for (let i=0; i<noise.data.length; i+=4) {
    const v=255*seed();
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=v;
    noise.data[i+3]=185;
  }
  grain.putImageData(noise,0,0);
  find('grain').style.backgroundImage='url('+grain.canvas.toDataURL()+')';


  // Build the harbor in separate depth planes. Street grids and room lights are
  // stable as the view moves, including when the scroll direction reverses.
  const unit=640, tile=2560;
  function atmosphere() {
    const c=surface(940,420), rnd=random(27);
    const data=c.createImageData(940,420);
    const seeds=Float32Array.from({length:256*256},rnd);
    const value=(x,y)=>seeds[(x&255)+((y&255)<<8)];
    const smooth=f=>f*f*(3-2*f);
    const lerp=(a,b,t)=>a+t*(b-a);
    function fog(x,y) {
      const xi=Math.floor(x),yi=Math.floor(y),u=smooth(x-xi),v=smooth(y-yi);
      return lerp(lerp(value(xi,yi),value(xi+1,yi),u),lerp(value(xi,yi+1),value(xi+1,yi+1),u),v);
    }
    for(let y=0;y<420;y++) for(let x=0;x<940;x++) {
      const t=y/420, a=x/940, i=(y*940+x)*4;
      let sum=0;
      for(let j=0;j<6;j++) {
        const q=2**j;
        sum+=(fog(q*a*4+2*j,q*(t*12+sin(7*a)*.49)+j*6)-.5)/q**.8;
      }
      const lum=clamp((t-.04)*1.17,0,1);
      const flash=clamp((lum**1.9)*(1.04+sum*.34)+sum*.11,0,1.4);
      const mist=(.5+sum)*22*lum;
      const dusk=clamp((t-.66)*3,0,1)**2;
      data.data[i]=6+flash*82+mist+dusk*56;
      data.data[i+1]=14+flash*102+mist+dusk*37;
      data.data[i+2]=22+flash*116+mist+dusk*20;
      data.data[i+3]=255;
    }
    c.putImageData(data,0,0);
    return c.canvas;
  }
  const sky=atmosphere();
  function hills() {
    const c=surface(tile,240),rnd=random(547);
    for(let layer=0;layer<3;layer++) {
      let drift=0;
      for(let x=0;x<tile;x++) {
        const t=x/tile*tau;
        const h=100+40*sin(3*t+layer)+35*sin(7*t+.9*layer)+13*sin(19*t)+8*cos(39*t)
          +4*sin(97*t)+drift+35*(1-layer);
        drift=drift*.91+(rnd()-.5)*3;
        const y=240-h;
        box(c,['#667988','#425769','#283b4a'][layer],x,y,1,240-y);
        if(layer>0) {
          for(let k=0;k<14;k++) {
            const row=k*9+11+sin(k*.7+t*21)*5;
            if(row>h || rnd()>.26) continue;
            const p=rnd();
            box(c,p>.77?'#ffc88599':'#deeeff84',x,y+row,1+rnd()*3,.8+rnd()*.8);
          }
        }
      }
    }
    return c.canvas;
  }
  const foothills=hills();
  function buildings(layer) {
    const c=surface(tile,492),rnd=random(909+layer*18);
    const sides=['#354956','#152632','#0b1821'];
    const shade=['#293b49','#0d1e2b','#061018'];
    for(let pass=0;pass<2;pass++) {
      for(let x=-6;x<tile;) {
        const size=.7+layer*.3;
        const width=Math.max(15,Math.round((18+rnd()*42)*size));
        const side=width*(.11+.25*rnd()), front=width-side;
        const t=x/tile*tau;
        const cluster=.53+.26*sin(t*4+1.3*layer)+.15*sin(t*11+.35*layer)+.1*cos(t*9);
        const bh=Math.round((pass ? .64 : 1)*[202,375,119][layer]*(.18+.82*cluster)*(.26+.9*rnd()));
        const h=Math.max(23,bh), y=c.canvas.height-h;
        const step=rnd()>.62;
        const wall=gradient(c,x,y,x+front,y,[[0,sides[layer]],[1,shade[layer]]]);
        box(c,wall,x,y,width,h+1); box(c,shade[layer],x+front,y,side,h);
        box(c,'#aec9dd30',x,y,1,h);
        if(step) {
          box(c,sides[layer],x+width*.1,y-6,width*.62,6);
          box(c,shade[layer],x+width*.15,y-12,width*.28,7);
        }
        if(rnd()>.52) {
          const px=x+front*.79;
          line(c,shade[layer],.9,px,y-20,px,y);
          if(rnd()>.64) light(c,px,y-20,.86,true);
        }
        const dense=rnd(), warmth=rnd();
        const dx=3+Math.round(rnd()*5)*size,dy=4+Math.round(rnd()*4)*size;
        for(let j=y+5;j<c.canvas.height-3;j+=dy) {
          const on=rnd(), glow=rnd()>.87, band=dense>.63&&rnd()>.58;
          if(band) box(c,'#8fb5c731',x+1,j-2,front,Math.max(2,dy-1));
          if (on<.11) continue;
          const windowColor=warmth+rnd()*.57>1.18?'#ffdc9f':rnd()>.55?'#eff8ff':'#9dbcd3';
          const lit=on*(.18+.49*dense);
          for(let i=1;i<width-2;i+=dx) {
            const right=i>front;
            c.globalAlpha=(.18+.8*rnd())*(right?.59:1)*(layer===0?.59:1);
            if(rnd()>lit) {
              if (rnd()>.59) box(c,'#03080b9c',x+i,j,dx*.63,dy*.55);
              continue;
            }
            box(c,windowColor,x+i,j,dx*(band?.87:.58),dy*.53);
            if(glow) box(c,'#dbf6ff4d',x+i-.5,j-.5,dx,dy*.78);
          }
          c.globalAlpha=1;
        }
        if(rnd()<.16&&h>133) {
          line(c,'#abd7f986',2,x+2,y+3,x+width-2,y+3);
          line(c,'#eed7b58a',1,x+2,y,x+2,y+h);
        }
        x+=width*(.83+.3*rnd());
      }
    }
    if(layer===2) {
      const end=c.canvas.height;
      for(let i=0;i<420;i++){
        const x=rnd()*tile,y=end-3-rnd()*20;
        light(c,x,y,.7+rnd()*1.8,rnd()>.54);
      }
      box(c,'#0b1216',0,end-5,tile,5);
      for(let i=0;i<230;i++)box(c,rnd()>.55?'#f3c682':'#b0c5d3',rnd()*tile,end-4,rnd()*11+1,1.6);
    }
    return c.canvas;
  }
  const city=[0,1,2].map(buildings);
  function cn() {
    const c=surface(150,unit),rnd=random(529);
    const x=75;
    // Tripod, tapering concrete shaft, lower pod, SkyPod and tapered antenna.
    poly(c,'#0d1c26',[x-30,640,x-8,263,x+7,263,x+28,640]);
    poly(c,'#506371',[x-30,640,x-9,263,x-5,263,x-14,640]);
    poly(c,'#22333c',[x+4,263,x+7,263,x+28,640,x+17,640]);
    poly(c,'#132936',[x-22,640,x-4,353,x-7,640]);
    line(c,'#dee7d2ab',1.5,x-29,640,x-7,280);
    line(c,'#d9e9ee9c',1,x+6,280,x+27,640);
    for(let yy=300;yy<633;yy+=13) {
      box(c,rnd()>.4?'#e4f8ff8e':'#f7b97494',x-3,yy,1.6,4);
    }
    poly(c,'#14242d',[x-7,266,x-4,109,x+4,109,x+7,266]);
    line(c,'#b0bbc6b3',1.8,x-6,255,x-3,105);
    poly(c,'#273744',[x-4,110,x-1.4,12,x+1.4,12,x+4,110]);
    for(let i=0;i<5;i++) box(c,'#afb9bcba',x-1.8-i*.34,21+i*19,3.6+i*.63,7);
    for(let i=0;i<4;i++)light(c,x,11+i*44,i===0?2:1,true);
    function pod(y,w,h) {
      poly(c,'#12232d',[x-w*.63,y-h*.7,x+w*.63,y-h*.7,x+w,y-h*.43,x+w*.94,y+h*.32,
        x+w*.3,y+h*.69,x-w*.3,y+h*.69,x-w*.94,y+h*.32,x-w,y-h*.43]);
      for(let i=-w+2;i<w-1;i+=3) {
        const offset=(i/w)**2*h*.08;
        box(c,rnd()>.3?'#e2ebdb':'#52808e',x+i,y-h*.28-offset,2,Math.max(1.6,h*.17));
      }
      for(const v of [-.45,.05,.31]) {
        c.beginPath(); c.moveTo(x-w*.96,y+h*v);
        c.quadraticCurveTo(x,y+h*v+h*.19,x+w*.96,y+h*v);
        c.strokeStyle=v===.31?'#ffbc72':'#ecf9fd';
        c.lineWidth=v===.31?2.4:1.2;c.stroke();
      }
      light(c,x-w*.97,y-h*.44,1.1,true);
      light(c,x+w*.97,y-h*.44,1.1,true);
    }
    pod(116,10,11); pod(250,34,26);
    return c.canvas;
  }
  const toronto=cn();
  function financialDistrict(){
    const c=surface(440,460),rnd=random(333);
    // Transamerica and its two fins.
    poly(c,'#132636',[84,460,148,92,151,92,208,460]);
    poly(c,'#273e4e',[84,460,148,92,129,460]);
    line(c,'#8b9da8',1.4,149,79,150,106);
    light(c,149,78,1.4,true);
    for(let j=156;j<450;j+=6) {
      const spread=(j-92)*.15;
      for(let i=-spread;i<spread;i+=5)if(rnd()>.53) {
        box(c,rnd()>.72?'#f9dc9dae':'#e8eadd98',149+i,j,2.9,2.6);
      }
    }
    box(c,'#132633',107,227,11,172);box(c,'#101d24',175,227,12,172);
    // The illuminated crown and vertical mullions of Salesforce Tower.
    c.beginPath();c.moveTo(261,460);c.lineTo(268,52);c.bezierCurveTo(271,1,353,1,356,52);
    c.lineTo(363,460);c.fillStyle='#112636';c.fill();
    const cap=gradient(c,0,12,0,71,[[0,'#90b4c6'],[1,'#32465500']]);
    c.save(); c.clip();box(c,cap,260,12,100,67);
    for(let j=18;j<453;j+=6){
      const k=266-6*(j/453);
      const lit=rnd()>.6;
      if(j<48||lit)box(c,j<48?'#d8ebeb85':'#afced928',k,j,2*(312-k),2);
      for(let i=k;i<624-k;i+=4)if(rnd()>.73) box(c,rnd()>.52?'#ffe8a896':'#bee8ffa6',i,j,2.3,2.4);
    }
    c.restore();
    return c.canvas;
  }
  const sanFrancisco=financialDistrict();


  // Receding suspension span. Put the two supports at different distances from
  // the camera. Each side cable runs through the tops of both supports.
  const span=637, anchor=714;
  function bridgeDeck(x){return 485+.075*x;}
  function goldenGate() {
    const c=surface(2048,640);
    c.translate(anchor,0);
    const steel='#0b1319', edge='#663a29', sunset='#d5885c';
    function cable(x){
      const east=x>span;
      if(x<0 || east) {
        const d=east?x-span:-x;
        const rise=east?bridgeDeck(span+492)-272:bridgeDeck(-675)-111;
        return (east?272:111)+rise*(1-(1-d/(east?492:675))**2);
      }
      const t=x/span;
      return 111+161*t+255*4*t*(1-t);
    }
    function scale(x){return 1-.306*x/span;}
    function tower(x,side) {
      const s=scale(x), high=side?98:100, y=640-(640-high)*s;
      const mid=x+side*34*s;
      const top=15*s, bottom=23*s;
      const bg=gradient(c,mid-bottom,0,mid+bottom,0,
        [[0,side===1?'#89513b':'#703524'],[.32,'#4e2619'],[.49,'#1d1819'],[1,steel]]);
      for(const depth of [-1,1]) {
        const px=mid+depth*7*s;
        poly(c,bg,[px-top/2,y,px+top/2,y,px+bottom/2,640,px-bottom/2,640]);
        line(c,'#d27a50a6',1.4*s,px-top/2,y+4,px-bottom/2,638);
        line(c,'#0b1418',1*s,px+top/3,y+4,px+bottom/3,638);
      }
      for(let i=0;i<3;i++) {
        box(c,i===2?edge:steel,mid-s*(13-i*2),y+i*2-6,(26-i*4)*s,5*s);
      }
      for(let dy=19;dy<513;dy+=22){
        line(c,'#c876454a',1,mid-top*.8,y+dy*s,mid+top*.85,y+dy*s);
      }
      light(c,mid,y-8*s,2.1*s,true);
    }
    for(let cableSide=-1;cableSide<=1;cableSide+=2){
      for(let x=-675;x<=span+498;x+=12.8*scale(x)) {
        const xx=x+cableSide*29*scale(x);
        const b=bridgeDeck(x);
        if(cable(x)<b)line(c,'#263138dc',1.45*scale(x),xx,cable(x),xx,b);
      }
      for(let i=0;i<=1;i++) {
        c.beginPath();
        for(let x=-671;x<=span+498;x+=4) {
          const xx=x+cableSide*31*scale(x);
          c.lineTo(xx,cable(x)+i*3*scale(x));
        }
        c.strokeStyle=i?'#dbc1a484':'#091015';c.lineWidth=i?1:5;c.stroke();
      }
      tower(0,cableSide); tower(span,cableSide);
    }
    for(let i=0;i<=1;i++) {
      const x=i*span, s=scale(x);
      for(const base of [117,172,230,289,352,418,475,530,591]) {
        const y=640-(640-base)*s;
        const thick=(base<125?19:12)*s;
        const reach=29*s;
        box(c,'#271d19',x-reach,y,reach*2,thick);
        line(c,'#c7805c',1.35*s,x-reach,y,x+reach,y);
        line(c,'#050d15',3.2*s,x-reach,y+thick,x+reach,y+thick);
        for(let sign of [-1,1]) {
          const edgeX=x+sign*reach;
          poly(c,steel,[edgeX,y+thick-2,edgeX-sign*14*s,y+thick-2,edgeX,y+thick+14*s]);
        }
      }
      box(c,'#0c171b',x-53*s,640-29*s,106*s,29*s);
      box(c,'#434242',x-51*s,640-29*s,102*s,2*s);
      for(const sgn of [-1,1]) light(c,x+sgn*49*s,640-29*s,1.83*s,true);
    }
    const left=-706,right=1325;
    // The approach viaducts run out onto short stone abutments at either shore.
    for(const x of [-680,-500,-312,902,1028,1134,1239,1314]) {
      const s=scale(x),y=bridgeDeck(x),bw=9*s;
      box(c,steel,x-bw,y,2*bw,640-y);
      box(c,'#304048',x-bw,y,bw*.46,640-y);
      box(c,'#0a1118',x-bw*2.1,y,bw*4.2,s*31);
      box(c,'#050e12',x-bw*2,640-s*16,bw*4,s*16);
      light(c,x,640-s*16,.95,true);
    }
    poly(c,'#081219',[left,640,left,bridgeDeck(left)-5,left+45,bridgeDeck(left)-5,left+178,640]);
    poly(c,'#071017',[right-170,640,right-37,bridgeDeck(right),right,bridgeDeck(right),right,640]);
    poly(c,steel,[left,bridgeDeck(left),right,bridgeDeck(right),right,bridgeDeck(right)+8,
      left,bridgeDeck(left)+21]);
    for(let x=left;x<right;x+=15*scale(x)) {
      const y=bridgeDeck(x),s=scale(x);
      line(c,'#63523f87',1,x,y,x+14*s,y+15*s);
      line(c,'#070c12',2.4*s,x,y+14*s,x+14*s,y);
      line(c,steel,2*s,x,y,x,y+19*s);
    }
    for(let x=left;x<right;x+=31*scale(x)){
      const deck=bridgeDeck(x), s=scale(x);
      line(c,steel,1.35*s,x,deck-13*s,x,deck);
      light(c,x,deck-13*s,1.8*s,true);
      if(x>-440 && x<span+410) light(c,x+31*s,cable(x)-2*s,1.32*s);
    }
    line(c,'#ffe3a9a3',1,left,bridgeDeck(left)-1,right,bridgeDeck(right)-1);
    return c.canvas;
  }
  const gate=goldenGate();
  const moonImage=surface(256,256);
  halo(moonImage,128,128,128,'#fbf2dc53');
  halo(moonImage,128,128,61,'#ffead186');
  halo(moonImage,128,128,29,'#f7faffba');
  disk(moonImage,'#fff9ec',128,128,18);
  const moon=moonImage.canvas;

  // The glass carries two scales of rain. Pinpricks are etched once. Larger
  // moving drops refract an inverted patch of the current view.
  function droplet(c,x,y,r,lean,shine) {
    c.save();
    c.translate(x,y); c.rotate(lean); c.scale(r,r);
    c.beginPath(); c.ellipse(0,0,1,1.24,0,0,tau);c.fillStyle='#01091266';c.fill();
    c.lineWidth=.18;c.strokeStyle='#03070a79';c.stroke();
    c.beginPath(); c.ellipse(0,0,.89,1.06,0,.24,2.55);
    c.strokeStyle=shine?'#ffeedbbf':'#d5eaf798';c.lineWidth=.31;c.stroke();
    disk(c,'#d2ebfbb5',-.26,-.63,.21);
    c.restore();
  }
  function mist(w,h,ratio) {
    const c=surface(w*ratio,h*ratio),rnd=random(274);
    c.scale(ratio,ratio);
    const count=Math.ceil(w*h/408);
    for(let i=0;i<count;i++) {
      const x=rnd()*w,y=rnd()*h;
      const r=.33+1.7*rnd()**5;
      c.globalAlpha=.31+rnd()*.68;
      droplet(c,x,y,r,(-.13+rnd()*.42),rnd()>.88);
      if(i%12===0) {
        for(let k=0;k<6;k++) {
          const v=rnd()*41;
          droplet(c,x+v*.14+rnd()*5,y-v,rnd()*.79,.18,false);
        }
      }
    }
    c.globalAlpha=.65;
    for(let i=0;i<w*h/21063;i++){
      const x=rnd()*w,y=rnd()*h,r=1.5+rnd()*1.9;
      const len=(18+rnd()*90)*r;
      const trail=gradient(c,0,y-len,0,y,[[0,'#00000000'],[1,'#d6e7ec54']]);
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+1.8*r,y-len*.33,x+.13*len,y-len*.54,x+.23*len,y-len);
      c.strokeStyle=trail;c.lineWidth=1.6;c.stroke();
      droplet(c,x,y,r,.26,i%12===0);
    }
    return c.canvas;
  }
  const wet=random(843);
  const drops=Array.from({length:16},()=>({x:wet(),y:wet(),r:1.35+wet()*2.45,speed:.45+wet()}));
  const reflections=surface(800,340);
  function glass(w,h,t,dx,dy,glassMap) {
    g.save();
    g.globalAlpha=.83;
    g.drawImage(glassMap,0,0,w,h);
    g.globalAlpha=1;
    for(const d of drops) {
      const progress=mod(d.y+t*d.speed*.028+.007*cos(t*d.speed*3),1);
      const x=(d.x+.055*(1-progress))*w+sin(progress*25)*1.6, y=progress*h;
      const r=d.r;
      const sourceX=clamp(800*x/w-20,0,752),sourceY=clamp(340*y/h-17,0,302);
      g.save();
      g.beginPath(); g.ellipse(x,y,r,r*1.21,.16,0,tau); g.clip();
      g.translate(x,y); g.scale(-1,-1);
      g.drawImage(reflections.canvas,sourceX,sourceY,46,36,-r,-r*1.3,2*r,2.6*r);
      g.restore();
      const trail=gradient(g,0,y-40,0,y,[[0,'#bfddeb00'],[1,'#daeef969']]);
      line(g,trail,.9,x+4,y-40,x,y-1);
      droplet(g,x,y,r,.24,d.x>.94);
    }
    g.translate(-dx*.32,-dy*.36);
    // Warm fluorescent bars reflected in both panes of the double glazing.
    const tint=gradient(g,0,0,0,h*.64,[[0,'#fffff720'],[.22,'#e7ebdb0b'],[1,'#fff7d300']]);
    poly(g,tint,[w*.14,0,w*.26,0,w*.38,h*.61,w*.19,h*.61]);
    for(const start of [.12,.59,.84]) {
      const y=h*(.022+start*.026),x=w*start,b=w*.164;
      g.shadowBlur=10;g.shadowColor='#ffebbd69';
      line(g,'#ffecc137',h*.009,x,y,x+b,y+h*.011);
      line(g,'#cfeeff15',h*.005,x+6,y+6,x+b+6,y+h*.011+6);
      g.shadowBlur=0;
    }
    const beam=gradient(g,w*.77,0,w*.941,h,[[0,'#d8e9ea00'],[.46,'#aee4ff00'],[.52,'#aee4ff0a'],[1,'#aee4ff00']]);
    box(g,beam,w*.75,0,w*.27,h);
    g.restore();
  }


  let viewport, glassMap, billboardInView, active=-1, previous=-Infinity, last=-1, animation, still, deferred, dirty=true;
  const pictures=chapters.map((c,n)=>{
    if(n===0 || n===6) return null;
    const img=new Image();
    img.decoding='async';
    img.onload=()=>{
      if(!stage.isConnected)return;
      const photo=surface(1020,660);
      const s=Math.min(1020/img.naturalWidth,660/img.naturalHeight);
      const sw=img.naturalWidth*s,sh=img.naturalHeight*s;
      box(photo,'#151b1e',0,0,1020,660);
      photo.filter='grayscale(.89) contrast(1.14) brightness(.94)';
      photo.drawImage(img,(1020-sw)/2,(660-sh)/2,sw,sh);
      photo.filter='none';
      const exposure=gradient(photo,0,0,0,660,[[0,'#ffe9c331'],[.18,'#ffeed000'],[.74,'#06243009'],[1,'#01080a69']]);
      box(photo,exposure,0,0,1020,660);
      // Matte poster lamps are baked once at print resolution.
      const a=1020,b=660,thick=a*.018;
      for (let j=0;j<3;j++) {
        const lampX=(j+.5)*a/3;
        photo.save();
        photo.beginPath();
        photo.rect(0,0,a,b);
        photo.clip();
        for (let row=0;row<68;row++) {
          const yy=b*.56*(row/68);
          const radius=thick*3+yy*.62;
          const light=gradient(photo,lampX-radius,0,lampX+radius,0,[
            [0,'#ffe8c200'],[.3,'#ffe9bf29'],[.5,'#ffe5b537'],[.7,'#ffe9bf29'],[1,'#ffe8c200']]);
          photo.globalAlpha=(1-row/68)**2;
          box(photo,light,lampX-radius,yy,radius*2,b*.56/68+.5);
        }
        photo.restore();
      }
      pictures[n]=photo.canvas;
      dirty=true;
      // Off-DOM images do not fire the host's captured document load event.
      if(still && !deferred) deferred=requestAnimationFrame(()=>{
        deferred=0;
        if(still && stage.isConnected) draw(still);
      });
    };
    img.src=c.image;
    return null;
  });
  function ad(x,y,a,b,i,w,h) {
    const left=x-a/2,top=y-b/2;
    if(left>w || left+a<0) return;
    const thick=Math.max(4,a*.018);
    const metal=gradient(g,left,top,left+a,top+b,[[0,'#3a4142'],[.03,'#0c1216'],[.33,'#12191d'],[1,'#070b0f']]);
    g.save();
    g.translate(left,top);
    const ground=h-top;
    for(let j=0;j<2;j++) {
      const post=(j?.795:.205)*a;
      box(g,metal,post-thick,b,thick*2,ground-b);
      box(g,'#414747',post-thick*.8,b,thick*.26,ground-b);
      line(g,'#05090b',thick*.83,post,b+thick*3,a-post,ground);
    }
    box(g,'#030609',-thick*1.5,-thick*1.5,a+thick*3,b+thick*3);
    box(g,metal,-thick,-thick,a+thick*2,b+thick*2);
    if (pictures[i]) g.drawImage(pictures[i],0,0,a,b);
    else box(g,'#11181b',0,0,a,b);
    for(let k=0;k<3;k++){
      const lampX=(k+.5)*a/3;
      const topY=-thick*2.57;
      box(g,'#060d11',lampX-thick*.4,topY,thick*.8,-topY);
      box(g,'#122026',lampX-thick*2.6,topY-thick*.6,thick*5.2,thick*.9);
      line(g,'#ffe0ae',1.5,lampX-thick*2.15,topY+1,lampX+thick*2.15,topY+1);
      halo(g,lampX,topY,thick*6,'#ffba676b');

    }
    for(let j=0;j<6;j++) {
      const xx=(j+.5)*a/6;
      disk(g,'#ccccbd90',xx,-thick*.7,thick*.113);
      disk(g,'#bcc4c69e',xx,b+thick*.7,thick*.106);
    }
    g.restore();
    if(Math.abs(x-(viewport.narrow?w*.5:w*.729))<a*.58) {
      const index=String(i);
      billboardInView=true;
      if(billboard.dataset.position!==index) {
        const isPhoto=i===1 || i===5;
        billboard.setAttribute('aria-label',isPhoto ?
          'Open photograph, '+photos[i===1?6:0].place : 'Read the '+chapters[i].title+' case');
        billboard.href=isPhoto?'#photos':chapters[i].href;
        billboard.onclick=isPhoto ? e=>{e.preventDefault();api.gallery(i===1?6:0);} : null;
        billboard.dataset.position=index;
      }
      billboard.style.width=a+'px';billboard.style.height=b+'px';
      billboard.style.transform='translate3d('+left+'px,'+top+'px,0)';
    }
  }
  function focusChapter(i,reduced) {
    const d=chapters[i],direction=i>active?1:-1;
    label.textContent=d.label;
    header.textContent=d.title;
    bio.textContent=d.body;
    link.href=d.href;
    link.textContent=d.cta;
    if(active!==-1 && !reduced && copy.animate) {
      if(animation) animation.cancel();
      animation=copy.animate([
        {opacity:.07,translate:direction*30+'px 0'},
        {opacity:1,translate:'0px 0'}
      ],{duration:330,easing:'cubic-bezier(.16,.65,.2,1)'});
    }
    active=i;
  }
  function layout(w0,h0,dpr) {
    const narrow=w0/h0<1.06 && h0>470;
    const x=Math.round(clamp(w0*.038,15,86));
    const y=Math.round(h0<470?58:clamp(h0*.103,68,136));
    const w=w0-2*x,h=Math.max(100,h0-2*y);
    const compact=h0<=470;
    const head=narrow&&h<520 ? 20 : clamp(h*.083,19,78);
    room.classList.toggle('nt-compact',narrow);
    room.style.setProperty('--rim-x',x+'px');
    room.style.setProperty('--rim-y',y+'px');
    room.style.setProperty('--head',head+'px');
    if (compact && (h<232 || w<680)) {
      bio.textContent=[
        'I build AI tools at Theory Ventures. Previously at Spellbook.',
        'My agents find duplicate company records across three databases.',
        'I built an AI agent to run legal workflows for lawyers.',
        'I redesigned UW Maps to help students find the right room.',
        'Eight AI agents verify sustainability claims. First at Hack for Humanity.',
        'Fourteen photos from the people and places I love.',
        'Let’s talk about product design or a good hike.'
      ][active];
    } else bio.textContent=chapters[active].body;
    header.style.setProperty('--type','100px');
    const available=copy.clientWidth;
    const limit=100*available/Math.max(header.getBoundingClientRect().width,1);
    header.style.setProperty('--type',Math.floor(Math.min(limit,narrow?.126*h:.208*h))+'px');
    if(!narrow && copy.offsetHeight>h*.85) {
      const size=parseFloat(header.style.getPropertyValue('--type'));
      header.style.setProperty('--type',Math.max(Math.min(31,size),size-(copy.offsetHeight-h*.85))+'px');
    }
    const dim=head+copy.offsetHeight;
    room.style.setProperty('--dim', Math.min(h*.545,dim-50)+'px');
    const base=Math.round(h*(narrow?.802:.733));
    const U=narrow? Math.max(h*.265,Math.min(w*.669,base-dim+12,h*.478)) :
      Math.min(h*.586,w*.382);
    const bw=narrow ? clamp((h*.866-dim-15)*1.43,w*.36,w*.75) : Math.min(w*.343,h*.87);
    const bh=bw*660/1020;
    const adY=narrow ? h*.866-bh*.5 : h*.512;
    if(!viewport || viewport.w!==w || viewport.h!==h || viewport.dpr!==dpr) {
      canvas.width=Math.ceil(w*dpr);
      canvas.height=Math.ceil(h*dpr);
      glassMap=mist(w,h,Math.min(dpr,1.5));
    }
    viewport={w0,h0,w,h,dpr,narrow,compact,base,U,bw,bh,adY};
  }
  if(document.fonts)document.fonts.ready.then(()=>{viewport=null;});
  function repeat(img,x,base,scale,w) {
    const width=img.width*scale, height=img.height*scale;
    for (let left=mod(x,width)-width;left<w;left+=width) {
      g.drawImage(img,left,base-height,width+.5,height+.5);
    }
  }
  function water(w,h,base,t,dpr) {
    const depth=h-base;
    reflections.drawImage(canvas,0,0,w*dpr,base*dpr,0,0,800,340);
    const color=gradient(g,0,base,0,h,[[0,'#273a47'],[.52,'#13242e'],[1,'#060c10']]);
    box(g,color,0,base,w,depth);
    g.globalAlpha=.74;
    for(let y=0;y<depth;) {
      const r=y/depth;
      const wave=sin(4*t+y*1.44)*sin(y*14+t*.93);
      const sh=.68+2.46*r;
      const shift=(wave+cos(y*.33+2.7*t))*(.47+4.95*r);
      const row=clamp(338-209*r*r+wave*(2+13*r),0,339);
      const stretch=1.2+Math.abs(wave)*3.8;
      g.drawImage(reflections.canvas,0,row,800,Math.min(340-row,stretch),shift-10,base+y,w+20,sh+.39);
      y+=sh;
    }
    g.globalAlpha=1;
    box(g,gradient(g,0,base,0,h,[[0,'#080f1633'],[.42,'#0c1a2377'],[1,'#020709c9']]),0,base,w,depth);
    const rng=random(1933);
    for(let i=0;i<877;i++) {
      const y=rng()**1.65*depth,x=rng()*w,streak=2+rng()*(2+y*.21);
      const v=sin(t*2+x+y);
      g.globalAlpha=(.12+.1*v)*(.92-y/depth*.65);
      box(g,i%13?'#c5dced':'#ffd995',x+v*4,base+y,streak,.46+rng()**4*1.1);
    }
    g.globalAlpha=1;
  }
  function rails(w,h,p,t,dx,dy,narrow) {
    const y=h*(narrow?.929:.91), top=y+dy*.23;
    const step=h*.52;
    const travel=p*w*3.2+dx*1.2+t*11;
    box(g,'#020608',0,top+16,w,h-top);
    for(let x=-mod(travel,step);x<w;x+=step) {
      box(g,'#040709',x,top-3,step*.051,h-top+4);
      box(g,'#121c23',x,top,step*.009,h-top);
    }
    const steel=gradient(g,0,top,0,top+17,[[0,'#444b4d'],[.08,'#152127'],[.29,'#091117'],[.77,'#020407'],[.9,'#1a1f20'],[1,'#06080a']]);
    box(g,steel,0,top,w,18);
    for(let m=0;m<6;m++) {
      const at=mod(w*(m*.194-.033*t)-p*w*.58,w);
      const fade=gradient(g,at-54,0,at+54,0,[[0,'#ffe2ae00'],[.5,'#ffe2ae73'],[1,'#ffe2ae00']]);
      box(g,fade,at-54,top,108,1);
    }
    // Catenary supports run past faster than the station signs.
    for(let j=0;j<2;j++) {
      const at=(mod(.178-p*2.0+j*.5,1)*2.5-.625)*w+dx*1.45;
      const width=clamp(h*.043,13,61);
      if(at<-width*2 || at>w+width*2)continue;
      const post=gradient(g,at-width,0,at+width,0,[[0,'#03060900'],[.2,'#030609d0'],[.43,'#0b1319'],[.69,'#050708'],[1,'#08131a00']]);
      box(g,post,at-width,0,width*2,h);
      line(g,'#0c151ab0',width*.33,at-w*.16,0,at,h*.22);
    }
  }


  function draw(state) {
    let {w:width,h:height,dpr=1,p,time:t,mx=0,my=0,reduced}=state;
    if(!(width>1&&height>1))return;
    still=reduced ? state : null;
    if(reduced) {p=Math.round(p); t=mx=my=0;}
    const next=clamp(Math.round(p),0,chapters.length-1);
    const updated=next!==active;
    dpr=clamp(dpr,1,1.8);
    const changed=!viewport||viewport.w0!==width||viewport.h0!==height||viewport.dpr!==dpr;
    if(!updated&&!changed&&!dirty && p===last && (reduced||t-previous<1/40&&t>=previous))return;
    if(updated)focusChapter(next,reduced);
    if(updated||changed)layout(width,height,dpr);
    dirty=false;previous=t;last=p;
    const {w,h,narrow,base,U,bw,bh,adY}=viewport;
    const shake=reduced?0:sin(t*4.3)*.44+cos(t*1.8)*.71;
    const dx=mx*w*.014,dy=my*U*.023+shake;
    const waterline=Math.round((base+dy*.54)*dpr)/dpr;
    const s=U/unit;
    g.setTransform(dpr,0,0,dpr,0,0);
    g.globalAlpha=1;
    g.globalCompositeOperation='source-over';
    const drift=p*w*.026+sin(t*.037)*w*.021;
    g.drawImage(sky,-w*.035-drift,-h*.029+dy*.09,w*1.25,waterline+h*.042);
    const moonX=w*(narrow?.585:.68)-p*w*.024+dx*.11;
    const moonY=waterline-U*(narrow?.969:.924)+dy*.15;
    const moonW=U*.644;
    g.drawImage(moon,moonX-moonW*.5,moonY-moonW*.5,moonW,moonW);
    repeat(foothills,-p*U*.26+dx*.15,waterline,s,w);
    repeat(city[0],-U*.49-p*U*.41+dx*.21,waterline,s,w);
    const financialX=w*(narrow?.43:.666)-p*U*.37+dx*.26;
    g.drawImage(sanFrancisco,financialX-213*s,waterline-sanFrancisco.height*s,440*s,460*s);
    repeat(city[1],-U*.28-p*U*.59+dx*.46,waterline,s*.967,w);
    const cnX=w*(narrow?.851:.874)-p*w*(narrow?.068:.032)+dx*.32;
    const cnH=U*(.965+.026*p);
    g.drawImage(toronto,cnX-75*cnH/unit,waterline-cnH,150*cnH/unit,cnH);
    g.globalAlpha=.54+sin(t*3)*.33;
    light(g,cnX,waterline-cnH*.982,clamp(s*2.4,.7,2.2),true);g.globalAlpha=1;
    const mistLine=gradient(g,0,waterline-U*.43,0,waterline,[[0,'#818c9100'],[.67,'#96a8ac33'],[1,'#8a9a9d4c']]);
    box(g,mistLine,0,waterline-U*.43,w,U*.43);
    repeat(city[2],-U*.19-p*U*.8+dx*.65,waterline,s*.955,w);
    const bx=w*(narrow?.182:.536)-p*U*1.42+dx;
    const bs=s*.952;
    const horizontal=Math.min(bs,w*(narrow?.546:.252)/span);
    if(bx+1334*horizontal>0) {
      g.drawImage(gate,bx-anchor*horizontal,waterline-unit*bs,gate.width*horizontal,unit*bs);
      const rng=random(74);
      for(let k=0;k<54;k++){
        const speed=(k%2?1:-1)*(18+rng()*26);
        const x=mod(rng()*1900+t*speed,1900)-654;
        const y=waterline+(bridgeDeck(x)-unit-4)*bs;
        const r=clamp(bs*(1.4-.00067*x),.46,1.42);
        light(g,bx+x*horizontal,y,r,k%2===0);
      }
    }
    water(w,h,waterline,t,dpr);
    billboardInView=false;
    const adX=narrow?.5:.729;
    for(let i=Math.max(1,Math.floor(p));i<=Math.min(5,Math.ceil(p));i++) {
      const offset=(i-p)*1.39;
      ad((adX+offset)*w+dx*.89,adY+dy*.61,bw,bh,i,w,h);
    }
    if (billboard.hidden===billboardInView) billboard.hidden=!billboardInView;
    rails(w,h,p,t,dx,dy,narrow);
    glass(w,h,t,dx,dy,glassMap);
  }
  return draw;
};
