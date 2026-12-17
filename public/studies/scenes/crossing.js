/*
 * Crossing
 * The two shores share one model. Scroll moves an orthographic camera across
 * the bay. The landmarks, suspension cables and the little vehicle are meshes.
 * All distances are in model units; y is up, +z is the near quay.
 */
window.studyArt.crossing = function crossing(api) {
  'use strict';
  const { stage, chapters, photos } = api;
  const root = document.documentElement;
  root.style.setProperty('--ink', '#211f1b');
  root.style.setProperty('--bg', '#f6f5f0');
  root.style.setProperty('--accent', '#a53c27');
  document.body.style.backgroundColor = '#f6f5f0';
  stage.innerHTML = `
    <style>
      .bay{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:#f6f5f0;color:var(--ink);font-family:var(--sans)}
      .bay *{box-sizing:border-box}
      .bay canvas,.bay-veil,.bay-paper{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none}
      .bay-paper{background:linear-gradient(to bottom,#f6f5f0 0%,rgba(246,245,240,.66) 5%,rgba(246,245,240,0) 12%,rgba(246,245,240,0) 86%,rgba(246,245,240,.98) 100%)}
      .bay-copy{position:absolute;top:50%;width:39vw;left:6.5vw;transform:translateY(-50%);text-align:left;will-change:opacity,transform}
      .bay-copy.bay-right{left:56vw}
      .bay-heading,.bay-intro,.bay-caption{color:inherit;padding:0;margin:0}
      .bay-heading{font:400 min(7.7vw,14.6vh)/.95 var(--serif);letter-spacing:-.021em;max-width:100%;text-wrap:balance}
      .bay-copy[data-bay="1"] .bay-heading{max-width:4.75em}
      .bay-caption{font:400 clamp(.81rem,1vw,1rem)/1.35 var(--mono);margin-bottom:clamp(.75rem,2.4vh,1.75rem);letter-spacing:-.02em}
      .bay-intro{font:400 clamp(1rem,1.29vw,1.3rem)/1.46 var(--sans);max-width:min(32vw,34ch);margin:clamp(1rem,3vh,2.1rem) 0 0;letter-spacing:-.015em;text-wrap:pretty}
      .bay-cta{display:inline-flex;align-items:center;color:inherit;text-decoration:none;font:500 clamp(1rem,1.13vw,1.25rem)/1.4 var(--sans);letter-spacing:-.018em;padding:.45rem 0 .21rem;border:0;border-bottom:1px solid currentColor;margin-top:clamp(.6rem,2.15vh,1.75rem);background:none;cursor:pointer;transition:color .2s}
      .bay-cta:hover,.bay-cta:focus-visible{color:var(--accent)}
      .bay-copy[data-bay="0"]{top:max(80px,13.8vh);left:5.5vw;width:79vw;transform:none}
      .bay-copy[data-bay="0"] .bay-heading{font-size:min(15.15vw,24vh);line-height:.94;letter-spacing:-.021em;margin-left:-.037em;white-space:nowrap}
      .bay-copy[data-bay="0"] .bay-caption{font:400 clamp(1.1rem,1.58vw,1.8rem)/1.23 var(--sans);letter-spacing:-.035em;margin:clamp(.8rem,2.6vh,2rem) 0 0}
      .bay-copy[data-bay="6"]{top:27%;left:10%;width:80%;text-align:center}
      .bay-copy[data-bay="6"] .bay-heading{font-size:min(9vw,16vh)}
      .bay-copy[data-bay="6"] .bay-intro{max-width:38ch;margin-inline:auto}
      .bay-prints{position:absolute;left:45%;width:51%;height:69%;top:15%;perspective:1150px;pointer-events:none}
      .bay-print{position:absolute;display:block;top:50%;left:50%;width:min(65%,56vh);padding:clamp(6px,.78vw,15px);border:0;background:#fcfbf9;color:#25221c;cursor:zoom-in;
        transform:translate(-50%,-50%) var(--pose);transform-origin:50% 60%;
        box-shadow:0 25px 40px -15px #211c1744,0 6px 10px -4px #201e1930,0 1px 2px #211c1726;transition:box-shadow .28s}
      .bay-print img{display:block;width:100%;aspect-ratio:1.45;object-fit:cover;filter:saturate(.68);transition:filter .3s ease}
      .bay-print span{display:block;text-align:left;font:400 clamp(.8rem,.95vw,1rem)/1.4 var(--mono);padding:1.8% .2% 0}
      .bay-print:hover,.bay-print:focus-visible{z-index:4;box-shadow:0 32px 60px -15px #211c1755,0 7px 12px -4px #201e1935}
      .bay-print:hover img,.bay-print:focus-visible img{filter:none}
      @media(max-width:760px),(max-aspect-ratio:10/11) {
        .bay-copy,.bay-copy.bay-right{top:max(79px,11.8dvh);left:6%;width:88%;transform:none}
        .bay-copy[data-bay="1"] .bay-heading{max-width:none;font-size:min(12vw,9.4dvh)}
        .bay-copy[data-bay="0"]{left:6%;width:88%;top:max(85px,15dvh)}
        .bay-copy[data-bay="0"] .bay-heading{font-size:min(23vw,16dvh)}
        .bay-copy[data-bay="0"] .bay-caption{margin-top:1rem}
        .bay-heading{font-size:min(15.4vw,10.2dvh)}
        .bay-caption{font-size:.81rem;margin-bottom:1.35dvh}
        .bay-intro{margin-top:1.7dvh;max-width:38ch;font-size:1rem;line-height:1.36}
        .bay-cta{font-size:1rem;margin-top:.8dvh}
        .bay-copy[data-bay="6"]{top:max(84px,17dvh);width:88%;left:6%;transform:none}
        .bay-copy[data-bay="6"] .bay-heading{font-size:min(15vw,12.2dvh)}
        .bay-prints{left:4%;width:92%;top:47%;height:41%}
        .bay-print{width:min(66%,35dvh)}
      }
      @media(max-height:520px) and (orientation:landscape){
        .bay-copy,.bay-copy.bay-right{top:50%;width:44%;left:5%;transform:translateY(-50%)}
        .bay-copy.bay-right{left:52%}
        .bay-caption{margin-bottom:.35rem;font-size:.78rem}
        .bay-intro{max-width:42vw;font-size:.94rem;line-height:1.3;margin-top:.42rem}
        .bay-cta{font-size:.93rem;margin-top:.15rem}
        .bay-heading,.bay-copy[data-bay="1"] .bay-heading{font-size:min(5.9vw,11.1vh);max-width:none}
        .bay-copy[data-bay="0"]{top:20%;left:5%;transform:none}
        .bay-copy[data-bay="0"] .bay-heading{font-size:min(14.1vw,19.5vh)}
        .bay-copy[data-bay="0"] .bay-caption{font-size:1rem;margin-top:.44rem}
        .bay-copy[data-bay="6"]{top:36%;left:10%;transform:translateY(-50%)}
        .bay-copy[data-bay="6"] .bay-intro{display:none}
        .bay-prints{left:46%;width:50%;height:64%;top:18%}
        .bay-print{width:min(65%,51vh)}
      }
      @media(prefers-reduced-motion:reduce){.bay *{transition:none!important}}
    </style>
    <div class="bay">
      <canvas role="img" aria-label="The Golden Gate Bridge meets the CN Tower in an ivory model of San Francisco and Toronto. Bangladesh and Canada flags fly above a red tram."></canvas>
      <div class="bay-veil"></div>
      <div class="bay-paper"></div>
      <div class="bay-prints" hidden></div>
      <div class="bay-copy"></div>
    </div>`;
  const el = q => stage.querySelector(q);
  const copy = el('.bay-copy'), prints = el('.bay-prints'), veil = el('.bay-veil');
  let canvas = el('canvas');
  const { PI, cos, sin, max, min, abs, sqrt } = Math;
  const TAU = 2*PI;
  const clamp = x => max(0,min(1,x));
  const smooth = x => (x=clamp(x), x*x*(3-2*x));
  const lerp = (a,b,t) => a+(b-a)*t;
  const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul = (a,t) => [a[0]*t,a[1]*t,a[2]*t];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit = a => mul(a,1/(sqrt(dot(a,a))||1));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  let seed = 7623;
  const rand = () => (seed = seed*16807 % 2147483647)/2147483647;
  const cast = [0,1,0];
  // Interleaved position, face normal, material and local occlusion.
  const STONE=0, QUAY=1, EDGE=2, GLASS=3, GRID=4, SLATS=5, FINS=6, RED=7, GREEN=8, FLAG=9,
    INK=10, WATER=11, HILL=12, ROAD=14;
  let data = [];
  function face(a,b,c,d,m=STONE,tone=1,n) {
    const [x,y,z] = n || unit(cross(sub(b,a),sub(c,a)));
    const put = v => data.push(v[0],v[1],v[2],x,y,z,m,tone);
    put(a);put(b);put(c);
    if (d) {put(a);put(c);put(d);}
  }
  // Centers in x/z, but y always denotes the foundation.
  function block(x,y,z,w,h,d,m=STONE,v=1,cap=m) {
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h;
    const A=[l,y,b],B=[r,y,b],C=[r,y,f],D=[l,y,f],a=[l,t,b],e=[r,t,b],c=[r,t,f],k=[l,t,f];
    face(D,C,c,k,m,v,[0,0,1]);face(B,A,a,e,m,v,[0,0,-1]);
    face(A,D,k,a,m,v,[-1,0,0]);face(C,B,e,c,m,v,[1,0,0]);
    face(k,c,e,a,cap,v,cast);
    if (y>1.6) face(A,B,C,D,m,v,[0,-1,0]);
  }
  function section(x,y,z,bottom,top,height,m=STONE,steps=18,v=1) {
    const ring = (r,h,i) => [x+r*cos(i*TAU/steps),y+h,z+r*sin(i*TAU/steps)];
    for(let i=0;i<steps;i++){
      const a=ring(bottom,0,i), b=ring(bottom,0,i+1), c=ring(top,height,i+1), d=ring(top,height,i);
      face(b,a,d,top?c:null,m,v);
      if(top) face([x,y+height,z],c,d,null,m,v,cast);
    }
  }
  function rod(a,b,r,m=EDGE,steps=5) {
    const dir=unit(sub(b,a)),u=mul(unit(cross(dir,abs(dir[1])>.9?[1,0,0]:cast)),r),v=cross(dir,u);
    let prev=u;
    for(let i=1;i<=steps;i++){
      const theta=TAU*i/steps, q=add(mul(u,cos(theta)),mul(v,sin(theta)));
      face(add(a,q),add(b,q),add(b,prev),add(a,prev),m,1,unit(add(q,prev)));prev=q;
    }
  }
  function spire(x,y,z,width,depth,h,m=STONE){
    const a=[x-width/2,y,z-depth/2],b=[x+width/2,y,z-depth/2],
      c=[x+width/2,y,z+depth/2],d=[x-width/2,y,z+depth/2],tip=[x,y+h,z];
    face(b,a,tip,null,m);face(a,d,tip,null,m);face(d,c,tip,null,m);face(c,b,tip,null,m);
  }
  function tower(x,z,w,h,d,mat,bright) {
    const y=1.4;
    block(x,y,z,w,h,d,mat,bright,STONE);
    if(h>7){
      block(x,y+h-.21,z,w+.16,.29,d+.16,STONE,bright);
      block(x,y+h,z,w*.65,.53,d*.7,STONE,.94);
      if(h>11) block(x+w*.13,y+h+.5,z,w*.36,1.12,d*.36,STONE,.98);
      if (mat===GRID && h>14) for(const s of [-1,1]) block(x+s*(w-.23)/2,y,z+d/2,.22,h,.15);
    }
  }
  // Cross-sections of the CN Tower. Three ribs separate at the base.
  function cn(x,z) {
    for(let i=0;i<3;i++){
      const a=TAU*i/3+.48, X=cos(a),Z=sin(a);
      const p=(r,y,t)=>[x+X*r-Z*t,y,z+Z*r+X*t];
      for(const s of [-1,1]) face(p(.35,1,.42*s),p(3.25,1,.42*s),p(.94,32,.29*s),p(.35,32,.29*s),STONE,1,[-Z*s,0,X*s]);
      face(p(3.25,1,-.42),p(3.25,1,.42),p(.94,32,.29),p(.94,32,-.29),STONE,1,[X,0,Z]);
      rod(p(3.14,1,0),p(.93,32,0),.16,QUAY);
    }
    section(x,1.4,z,1.16,.77,31,STONE);
    const levels=[
      [30.4,1.02,2.84,1.32,STONE],[31.72,2.84,2.77,.43,GLASS],[32.15,2.97,2.97,.19,STONE],
      [32.34,2.91,2.91,.42,QUAY],[32.76,3.04,3.04,.14,STONE],[32.9,2.93,2.66,.56,GLASS],
      [33.46,2.73,2.36,.5,STONE],[33.96,2.32,2.32,.76,QUAY],[34.72,2.38,2.36,.18,STONE],
      [34.9,1.81,1.56,.53,STONE],[35.43,.69,.61,8.23,STONE],[43.66,.72,1.22,.62,STONE],
      [44.28,1.22,1.14,.33,GLASS],[44.61,1.14,.91,.52,STONE],[45.13,.48,.30,4.1,EDGE],
      [49.23,.27,.14,3.1,QUAY],[52.33,.14,.06,2.72,EDGE]
    ];
    for (const [y,r,s,h,m] of levels) section(x,y,z,r,s,h,m,28);
    for(let i=0;i<16;i++){
      const a=i*TAU/16;
      rod([x+2.83*cos(a),31.72,z+2.83*sin(a)],[x+2.76*cos(a),33.61,z+2.76*sin(a)],.044,STONE,4);
    }
  }
  function transamerica(x,z) {
    block(x,1.4,z,7.4,3.2,7.4,FINS);
    spire(x,4.6,z,7.5,7.5,29.5,SLATS);
    for (const s of [-1,1]) {
      block(x+s*1.5,18.7,z,1.02,7.5,1.24,STONE);
      rod([x+s*3.65,4.5,z+3.65],[x,34.15,z],.16,STONE);
    }
    rod([x,33.6,z],[x,36.4,z],.095,EDGE);
    for (let i=0;i<6;i++){
      const px=x-3.6+i*1.2;
      rod([px,1.4,z+3.8],[px+.64,4.6,z+3.8],.14,STONE);
      rod([px+1.2,1.4,z+3.8],[px+.64,4.6,z+3.8],.14,STONE);
    }
  }
  function span() {
    const deck=7.3, height=27.6;
    // Tapered, fluted bridge piers and the paired rails.
    block(0,deck-.52,0,112,.74,5.3,QUAY,1,ROAD);
    for (const s of [-1,1]){
      block(0,deck-.5,s*2.65,112,.2,.18,STONE);
      block(0,deck+.39,s*2.52,112,.088,.1,EDGE);
      block(0,deck-1.27,s*2.4,111.2,.18,.24,EDGE);
      for(let i=-55;i<55;i+=2) {
        rod([i,deck-.44,s*2.38],[i+1,deck-1.25,s*2.38],.059,EDGE,3);
        rod([i+1,deck-1.25,s*2.38],[i+2,deck-.44,s*2.38],.059,EDGE,3);
      }
      for(const lane of [1.03,1.76]) block(0,deck+.228,s*lane,112,.02,.072,EDGE);
    }
    for (const x of [-28,26]) {
      block(x,0,0,4.7,1.15,9.7,QUAY);
      block(x,1.15,0,3.9,.84,8.9);
      for(const s of [-1,1]){
        const z=s*3.08;
        block(x,1.99,z,2.3,4.82,1.56,STONE);
        block(x,6.81,z,1.71,height-6.81,1.22,STONE);
        for(const e of [-1,1]){
          block(x+e*.69,6.81,z+s*.64,.22,height-6.81,.19,STONE);
          block(x+e*.82,6.81,z+s*.4,.21,height-6.81,.2,STONE);
        }
        block(x,height-.3,z,2,.44,1.48,QUAY);
        block(x,height+.14,z,1.78,.34,1.22,STONE);
      }
      for (const y of [3.9,6.25,11.6,15.85,20,23.9,26.7]){
        block(x,y,0,1.22,.73,5.7,STONE);
        block(x,y+.72,0,1.34,.14,5.7,STONE);
        for(const s of [-1,1]) rod([x,y+.08,s*1.24],[x,y-.52,s*2.64],.16,STONE,5);
      }
    }
    const cable = x => x < -28 ? 7.7+20.1*Math.pow((54+x)/26,1.53) :
      x > 26 ? 7.7+20.1*Math.pow((54-x)/28,1.53) : 9.95+17.85*((x+1)/27)**2;
    for(const s of [-1,1]) {
      const z=s*3.08;
      for (let i=0;i<108;i++){
        const x=i-54;
        rod([x,cable(x),z],[x+1,cable(x+1),z],.128,EDGE,5);
        if(i%2===0 && x!==-28 && x!==26) rod([x,deck-.34,s*2.6],[x,cable(x),z],.048,EDGE,4);
      }
      block(54*s,1.3,0,3,6.9,6.84,STONE);
      for(const z of [-1.94,1.94]) block(43*s,0,z,1.05,6.1,.96,QUAY);
      block(43*s,5.48,0,1.5,.74,5.4,STONE);
    }
  }
  const poles=[[-56.8,24.45,9.8,6.4], [48.9,22.8,12.8,6.7]];
  const walk=[[68,12],[68,20],[76,20],[76,28],[84,28]];
  function city(){
    for (const s of [-1,1]){
      // Unequal stepped waterfronts leave a bright expanse of water at center.
      block(103*s,-1,-3,103,2.32,101,QUAY,1,ROAD);
      block(50.2*s,-.6,0,6.1,1.92,36,QUAY,1,STONE);
      for(const z of [-29,-19,25,33,40]) {
        block((47+rand()*2)*s,0,z,11,.9,2.2,QUAY,1,STONE);
        for(let i=0;i<5;i++) block((43+i*2)*s,0,z+1.12,.35,1.22,.32,EDGE);
      }
      for(let j=-5;j<=5;j++) for(let i=0;i<=9;i++){
        const z=j*8,x=s*(56+i*8);
        block(x,1.32,z,7.51,.19,7.51,STONE,.91);
        if((s<0 && ((i===0 && j===1)||(i===2 && j===-1))) ||
           (s>0 && ((i===0&&abs(j)<=1) || (i<2&&j===2)))) continue;
        if(i===0 && j===0) continue;
        const h=2+rand()**1.7 * (j>1 ? 5.3 : (j< -2 ? 14:21));
        const w=3.12+rand()*2.98, d=3+rand()*3.26;
        tower(x,z,w,h,d,GRID+Math.floor(rand()*3),.88+rand()*.12);
        if(h<6 && w<4.33){
          block(x+2.98,1.42,z,1.3,h*1.03,5.5,GRID,.9);
        }
        if(h>17 && rand()>.5) rod([x,1.6+h,z],[x,4+h,z],.072,EDGE,4);
      }
      // Second row beyond the immediate city catches a wash of haze.
      for(let i=0;i<46;i++){
        const x=(rand()*72+47)*s,z=-49-rand()*22;
        block(x,0,z,3+rand()*4,3+rand()**2*13,4,GRID);
      }
    }
    transamerica(-72,-8);
    cn(54,0);
    tower(-56,8,6.4,21.5,6,GRID,.99);
    tower(50,11,5.1,19.85,5.8,FINS,.98);
    // Low stadium at the base of the CN Tower.
    section(59,1.41,15,5.9,5.96,2.64,FINS,36);
    section(59,4.05,15,6.1,5.1,.82,STONE,36);
    section(59,4.87,15,5.1,3.8,.75,STONE,36);
    section(59,5.62,15,3.8,.6,.44,STONE,36);
    for(const [x,y,z] of poles) rod([x,y-.7,z],[x,y+7.3,z],.085,INK);
    span();
    for(let i=0;i<3;i++){
      const z=-63-i*18;
      const y=x=>3.5+i*3+3.7*cos(x*.086+i)+1.9*sin(x*.176+i)+1.6*cos(x*.33);
      for(let x=-170;x<170;x+=3) {
        face([x,0,z+8],[x+3,0,z+8],[x+3,y(x+3),z],[x,y(x),z],HILL);
      }
    }
    for (const [x,z,s] of [[-35,26,1.08],[-23,39,.74],[18,22,.82],[34,-18,1.16],[1,-17,.58],[3,48,.9]]){
      const k=6*s;
      block(x,.03,z,3.36*s,.43*s,1.14*s,QUAY);
      rod([x,.28,z],[x,k,z],.05,EDGE,4);
      face([x-.14,.78*s,z],[x-.13,k-.33,z],[x-s*2.31,.63*s,z],null,STONE,1,[0,1,0]);
      face([x+.12,.77*s,z],[x+s*1.33,.67*s,z],[x+.12,k-1,z],null,STONE,1,[0,.56,.83]);
    }
  }
  // The flagstaff stays fixed while each length of fabric has its own phase.
  const maple = [[0,-1],[.17,-.59],[.41,-.68],[.32,-.12],[.65,-.48],[.72,-.29],[1,-.34],[.89,.01],
    [1,.08],[.54,.46],[.61,.63],[.05,.55],[.065,1]];
  const leaf = maple.concat(maple.slice(1).reverse().map(([x,y])=>[-x,y]));
  function flag([x,y,z,w],i,t) {
    const h=w*(i?.5:.6);
    const cloth=(u,v,k=0)=>{
      const theta=8.8*u-2.5*t+i*.92+.81*v;
      return [x+w*u-.18*u*sin(theta),y+7.16-h*v-.61*u*u+.23*u*sin(theta*.81),z+u*(.68*sin(theta)+.18*cos(2*theta))+k];
    };
    for(let j=0;j<24;j++){
      const a=j/24,b=(j+1)/24;
      const mat=i?(j<6||j>=18?FLAG:STONE):GREEN;
      face(cloth(a,1),cloth(b,1),cloth(b,0),cloth(a,0),mat);
    }
    const symbol=i?leaf:Array.from({length:32},(_,n)=>[cos(n*TAU/32),sin(n*TAU/32)]);
    const mark=([u,v])=>cloth((i?.5:.45)+(i?.19:.2)*u,.5+(i?.43:1/3)*v,.075);
    for(let j=0;j<symbol.length;j++){
      // A subdivided fan conforms to the undulating cloth.
      const a=symbol[j],b=symbol[(j+1)%symbol.length];
      for(let l=0;l<4;l++){
        const scale=(xy,s)=>mark([xy[0]*s/4,xy[1]*s/4]);
        face(scale(a,l+1),scale(b,l+1),scale(b,l),l?scale(a,l):null,FLAG,1,[0,0,1]);
      }
    }
  }
  function tram(x){
    for(const offset of [-1.96,1.96]){
      const X=x+offset;
      block(X,7.68,1.31,3.82,1.17,1.09,RED);
      block(X,8.85,1.31,3.79,.1,1.07,STONE);
      block(X,8.97,1.3,1.33,.17,.67,QUAY);
      for(let i=0;i<5;i++) block(X-1.45+i*.724,8.17,1.31,.55,.47,1.106,INK);
      block(X,8.17,1.31,3.85,.47,.86,INK);
    }
  }
  function rotor(x,z,s,t,a) {
    const h=19*s*a;
    section(x,0,z,.87*s,.71*s,1.02,QUAY,12);
    section(x,.84,z,.46*s,.24*s,h,STONE,12);
    section(x,h+.49,z,.83*s,.83*s,.84*s,QUAY,12);
    for(let j=0;j<3;j++){
      const angle=t*.62+TAU*j/3+x*.2;
      const blade=(u,v,d)=>[x+(u*cos(angle)-v*sin(angle))*s*a,h+.91+(u*sin(angle)+v*cos(angle))*s*a,z+s*(.7+d)];
      const b=blade(0,0,0), c=blade(2,-.74,.01), d=blade(8.5,.17,-.04), e=blade(2,.46,.06),
        tip=blade(2,0,.37);
      face(b,c,tip,null,STONE);face(c,d,tip,null,STONE);
      face(d,e,tip,null,STONE);face(e,b,tip,null,STONE);
    }
  }
  function pathOnGrid(t){
    let k=0;
    for(let i=0;i<walk.length-1;i++){
      const [x,z]=walk[i],[a,b]=walk[i+1],length=Math.hypot(x-a,z-b);
      // The route follows the street grid; the turn discs make seamless corners.
      block((x+a)/2,1.57,(z+b)/2,abs(x-a)+.44,.07,abs(z-b)+.44,RED);
      const cursor=(t*6.1+9)%32;
      if(cursor>=k && cursor<=k+length){
        const f=(cursor-k)/length;
        section(lerp(x,a,f),1.65,lerp(z,b,f),.68,.68,.19,RED,20);
        section(lerp(x,a,f),1.84,lerp(z,b,f),.38,.38,.11,STONE,20);
      }
      k+=length;
    }
    for(const [x,z] of [walk[0],walk[walk.length-1]]){
      section(x,1.4,z,.89,.89,.33,RED,24);
      section(x,1.74,z,.48,.48,.1,STONE,24);
    }
  }
  function move(t,p){
    data.length=0;
    flag(poles[0],0,t);flag(poles[1],1,t);
    tram(48-((t*2.64+52)%96));
    if(abs(p-3)<.78) pathOnGrid(t);
    const a=smooth(1.5-abs(p-4)*2.48);
    if(a>.055){
      rotor(-14,30,1,t,a);rotor(-25,21,.68,t+.9,a);rotor(-3,25,.57,t+3,a);
    }
    for(let i=0;i<5;i++){
      const x=(t*2.1+61+i*3.7)%142-71, y=33+2.6*sin(i*4.55)+1.68*sin(t*.4+i),z=-16+i*.86;
      const lift=.46*sin(t*2.2+i*3);
      for(const s of [-1,1]){
        const tip=[x-.6,y+lift,z+s*1.52];
        face([x+.35,y,z],[x-.21,y+.09,z],tip,null,INK,1,[0,0,1]);
      }
    }
    return new Float32Array(data);
  }

  // Center, camera angles, horizontal field, and the screen position of center.
  const shots=[
    [0,0,0,-.49,.375,169,.5,.78],
    [-72,17,-8,-.45,.29,94,.69,.48],
    [54,26,0,.46,.271,128,.263,.53],
    [76,2.3,20,.67,1.428,67,.728,.5],
    [-14,14,30,-.46,.448,77,.269,.513],
    [2,0,8,-.26,.69,148,.5,.58],
    [0,0,0,.195,.289,207,.47,.837]
  ];
  const narrowShots=[
    [0,0,0,-1.06,.35,81,.448,.754],
    [-67,16,0,-.45,.32,56,.52,.666],
    [54,23,0,.49,.218,61,.525,.689],
    [76,2.5,20,.58,1.428,44,.5,.685],
    [-14,13,30,-.46,.35,50,.487,.672],
    [2,0,8,-.22,.77,101,.5,.76],
    [0,0,0,-.98,.297,86,.463,.85]
  ];
  function matrix(x,y,z,yaw,tilt,w,ax,ay,aspect,depth=230) {
    const r=mul([cos(yaw),0,-sin(yaw)],2/w),
      u=mul([-sin(yaw)*sin(tilt),cos(tilt),-cos(yaw)*sin(tilt)],2*aspect/w),
      n=mul([sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)],-1/depth),origin=[x,y,z];
    return new Float32Array([r[0],u[0],n[0],0,r[1],u[1],n[1],0,r[2],u[2],n[2],0,
      2*ax-1-dot(r,origin),1-2*ay-dot(u,origin),-dot(n,origin),1]);
  }
  function camera(p,aspect,mobile,mx,my){
    const poses=mobile?narrowShots:shots, k=min(5,Math.floor(p)), f=smooth(p-k);
    const [x,y,z,yaw,tilt,w,ax,ay]=poses[k].map((v,i)=>lerp(v,poses[k+1][i],f));
    const span=w*(1+.19*sin(PI*f)**2)*max(1,aspect/(mobile?.51:1.805));
    const shoulder=mx*.038, nod=my*.025;
    return matrix(x,y,z,yaw+shoulder,tilt-nod,span,ax,ay,aspect);
  }
  const sunYaw=-.983,sunTilt=.84;
  const sunshine=[sin(sunYaw)*cos(sunTilt),sin(sunTilt),cos(sunYaw)*cos(sunTilt)];
  const light=matrix(0,8,0,sunYaw,sunTilt,225,.5,.5,1,180);
  city();
  const buildings=new Float32Array(data);data=[];
  face([-280,0,260],[280,0,260],[280,0,-260],[-280,0,-260],WATER,1,cast);
  const water=new Float32Array(data);data=[];

  // Two static draw buffers and a compact dynamic one. An independent depth
  // pass supplies sunlight, and a reflected view supplies the rippled harbor.
  function renderer(gl){
    const source=`#version 300 es
      precision highp float;
      layout(location=0) in vec3 position;
      layout(location=1) in vec3 normal;
      layout(location=2) in vec2 material;
      uniform mat4 vp;
      uniform float reflection;
      out vec3 pos,n;
      flat out vec2 mat;
      void main(){
        pos=position;n=normal;mat=material;
        gl_Position=vp*vec4(position.x,position.y*reflection,position.z,1.);
      }`;
    const depthSource=`#version 300 es
      precision highp float;
      void main(){}`;
    const paint=`#version 300 es
      precision highp float;
      precision highp sampler2DShadow;
      in vec3 pos,n;
      flat in vec2 mat;
      uniform mat4 sunView;
      uniform vec3 sun;
      uniform sampler2DShadow shadowMap;
      uniform sampler2D harbor;
      uniform vec2 screen;
      uniform float tick,reflecting,route;
      out vec4 result;
      const vec3 paper=vec3(.965,.961,.941);
      const vec3 white=vec3(1.,.99,.957);
      float hash(vec2 p){
        vec3 b=fract(p.xyx*vec3(.1031,.103,.0973));
        b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);
      }
      float sunlit(vec3 p, vec3 norm){
        vec3 at=(sunView*vec4(p+norm*.087,1.)).xyz*.5+.5;
        at.z-=.00026;
        if(any(greaterThan(abs(at.xy-.5),vec2(.499))))return 1.;
        vec2 d=.72/vec2(textureSize(shadowMap,0));
        return .25*(texture(shadowMap,at+vec3(d.x,d.y,0.))
                  + texture(shadowMap,at+vec3(-d.x,d.y,0.))
                  + texture(shadowMap,at+vec3(-d.x,-d.y,0.))
                  + texture(shadowMap,at+vec3(d.x,-d.y,0.)));
      }
      float inset(float p,float r){
        float g=abs(fract(p)-.5), a=max(.008,fwidth(p)*.56);
        return mix(1.-smoothstep(r-a,r+a,g),r*2.,smoothstep(.42,1.12,a));
      }
      void main(){
        int m=int(mat.x+.5);
        vec3 N=normalize(n);
        float occlusion=sunlit(pos,N);
        float direct=max(0.,dot(N,sun))*occlusion;
        float up=clamp(N.y,0.,1.);
        float fill=.56+.148*up+.072*occlusion;
        vec3 surface=vec3(fill+direct*.383)*white + vec3(.002,.008,.013)*(1.-occlusion);
        surface*=mat.y;
        if(m==1)surface*=.894;
        else if(m==2)surface*=.713;
        else if(m==3)surface=vec3(.31,.329,.326)*(.81+direct*.41+up*.15);
        else if(m>=4 && m<=6){
          float u=abs(N.x)>.55?pos.z:pos.x;
          float a=inset(u*1.56,.36),b=inset(pos.y*.948,.316);
          float windows=(m==4?a*b:(m==5?b:a));
          surface*=1.-windows*(m==4?.293:m==5?.18:.153);
          surface*=.83+.17*smoothstep(1.5,6.,pos.y);
        }
        else if(m==7)surface=vec3(.754,.196,.096)*(.79+.35*direct);
        else if(m==8)surface=vec3(.042,.366,.261)*(.88+.43*direct);
        else if(m==9)surface=vec3(.808,.139,.098)*(.89+.23*direct);
        else if(m==10)surface=vec3(.222,.211,.191)*(.88+.64*direct);
        else if(m==11){
          // Wide shallow ripples, with glints that break up the reflected skyline.
          vec2 uv=gl_FragCoord.xy/screen;
          float wave=sin(pos.z*5.2+pos.x*.23+sin(pos.x*1.04+tick*.62)*2.+tick*.82)
            +.64*sin(pos.z*3.1+pos.x*.72+tick*.68)+.42*sin(pos.x*1.7+pos.z*6.3-tick*.67);
          vec2 rip=vec2(sin(pos.z*4.+tick),wave)*vec2(.0015,.0043);
          vec3 reflectColor=texture(harbor,uv+rip).rgb;
          vec3 sea=mix(vec3(.682,.716,.702),vec3(.859,.866,.836),occlusion);
          surface=mix(sea,reflectColor,.265)+.012*wave+.061*smoothstep(1.55,2.,wave);
        }
        else if(m==12)surface=mix(paper,vec3(.74,.751,.727),.79);
        else if(m==14)surface*=mix(.894,.746,route);
        float fog=smoothstep(5.,78.,-pos.z);
        if(m==11)fog=smoothstep(3.,85.,-pos.z);
        if(m==12)fog=smoothstep(8.,89.,-pos.z);
        surface=mix(surface,paper,clamp(fog,0.,1.));
        if(reflecting>.5)surface=mix(surface,paper,.36);
        else surface+=(hash(gl_FragCoord.xy)-.5)*.017;
        result=vec4(surface,1.);
      }`;
    function program(fragment){
      const obj=gl.createProgram();
      for(const [type,str] of [[gl.VERTEX_SHADER,source],[gl.FRAGMENT_SHADER,fragment]]){
        const s=gl.createShader(type);
        gl.shaderSource(s,str);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(obj,s);gl.deleteShader(s);
      }
      gl.linkProgram(obj);
      if(!gl.getProgramParameter(obj,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(obj));
      return obj;
    }
    function mesh(array){
      const vao=gl.createVertexArray(),buffer=gl.createBuffer();
      gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      if (array) gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);
      for(const [slot,count,offset] of [[0,3,0],[1,3,12],[2,2,24]]){
        gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,count,gl.FLOAT,false,32,offset);
      }
      return (vertices=array)=>{
        gl.bindVertexArray(vao);
        if(!array){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);}
        gl.drawArrays(gl.TRIANGLES,0,vertices.length/8);
      };
    }
    const main=program(paint),shadow=program(depthSource);
    const town=mesh(buildings),bay=mesh(water),dynamic=mesh(null);
    const loc=k=>gl.getUniformLocation(main,k);
    const matrixLoc=loc('vp'), reflLoc=loc('reflection'), reflecting=loc('reflecting'),
      dimensions=loc('screen'),clock=loc('tick'),route=loc('route');
    function texture(){
      const map=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,map);
      for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
      for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
      return map;
    }
    function ready(){
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No depth or reflection target');
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.clearColor(.965,.961,.941,1);
    const size=min(gl.getParameter(gl.MAX_TEXTURE_SIZE),2048);
    const shadowFbo=gl.createFramebuffer(), depth=texture();
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);ready();
    gl.viewport(0,0,size,size);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shadow);gl.uniformMatrix4fv(gl.getUniformLocation(shadow,'vp'),false,light);
    gl.uniform1f(gl.getUniformLocation(shadow,'reflection'),1);town();
    gl.useProgram(main);
    gl.uniform3fv(loc('sun'),sunshine);
    gl.uniformMatrix4fv(loc('sunView'),false,light);
    gl.uniform1i(loc('shadowMap'),0);gl.uniform1i(loc('harbor'),1);
    const lake=gl.createFramebuffer(), zBuffer=gl.createRenderbuffer();
    gl.activeTexture(gl.TEXTURE1);
    const image=texture();
    gl.bindFramebuffer(gl.FRAMEBUFFER,lake);
    gl.bindRenderbuffer(gl.RENDERBUFFER,zBuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,640,400);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,640,400,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,zBuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
    ready();
    // A distinct texture during the reflection pass avoids a feedback loop.
    const empty=texture();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([247,246,240,255]));
    let oldCamera;
    return (view,movers,t,p,W,H)=>{
      gl.uniformMatrix4fv(matrixLoc,false,view);gl.uniform2f(dimensions,W,H);
      gl.uniform1f(clock,t);gl.uniform1f(route,smooth(1-abs(p-3)*2.1));
      if(!oldCamera||view.some((x,i)=>abs(x-oldCamera[i])>.0003)){
        gl.bindFramebuffer(gl.FRAMEBUFFER,lake);gl.bindTexture(gl.TEXTURE_2D,empty);
        gl.viewport(0,0,640,400);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(reflLoc,-1);gl.uniform1f(reflecting,1);town();
        oldCamera=view;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,image);
      gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(reflLoc,1);gl.uniform1f(reflecting,0);town();dynamic(movers);bay();
    };
  }

  // Files opened in locked-down WebViews sometimes have no WebGL. Keep the
  // same meshes, lighting and camera there, with a smaller CPU depth buffer.
  function software(ctx){
    const N=1024, shadow=new Float32Array(N*N);
    let image,depth;
    function draw(vertices,matrix,width,height,zbuf,rgba){
      const M=matrix, project=(i,v)=>M[i]*v[0]+M[i+4]*v[1]+M[i+8]*v[2]+M[i+12];
      const pt=k=>{
        const v=[vertices[k],vertices[k+1],vertices[k+2]];
        return [(project(0,v)+1)*.5*width,(1-project(1,v))*.5*height,project(2,v),...v];
      };
      for(let i=0;i<vertices.length;i+=24) {
        const a=pt(i),b=pt(i+8),c=pt(i+16);
        const left=max(0,Math.ceil(min(a[0],b[0],c[0]))),right=min(width-1,Math.floor(max(a[0],b[0],c[0])));
        if(right<left)continue;
        const top=max(0,Math.ceil(min(a[1],b[1],c[1]))),bottom=min(height-1,Math.floor(max(a[1],b[1],c[1])));
        if(bottom<top)continue;
        const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
        if(abs(det)<.0001)continue;
        const m=vertices[i+6],nx=vertices[i+3],ny=vertices[i+4],nz=vertices[i+5],val=vertices[i+7];
        const lum=max(0,nx*sunshine[0]+ny*sunshine[1]+nz*sunshine[2]);
        for(let y=top;y<=bottom;y++) for(let x=left;x<=right;x++){
          const u=((x-a[0])*ey-(y-a[1])*ex)/det;
          if(u<0||u>1)continue;
          const v=((y-a[1])*dx-(x-a[0])*dy)/det;
          if(v<0||u+v>1.00001)continue;
          const j=y*width+x, z=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v;
          if(z>zbuf[j])continue;
          zbuf[j]=z;
          if(!rgba)continue;
          const X=a[3]+(b[3]-a[3])*u+(c[3]-a[3])*v,Y=a[4]+(b[4]-a[4])*u+(c[4]-a[4])*v,
            Z=a[5]+(b[5]-a[5])*u+(c[5]-a[5])*v;
          const tx=Math.floor(N*.5*(1+light[0]*X+light[4]*Y+light[8]*Z+light[12])),
            ty=Math.floor(N*.5*(1-light[1]*X-light[5]*Y-light[9]*Z-light[13]));
          const dark=tx>=0&&tx<N&&ty>=0&&ty<N&&light[2]*X+light[6]*Y+light[10]*Z+light[14]>shadow[ty*N+tx]+.0015;
          let l=(.56+.148*max(ny,0)+(dark?0:.072+lum*.383))*val;
          if(m===QUAY)l*=.89;
          if(m===EDGE)l*=.71;
          if(m===GLASS)l=.32;
          if(m>=GRID&&m<=FINS){
            const column=abs((abs(nx)>.55?Z:X)*1.56)%1, row=abs(Y*.948)%1;
            if((m===SLATS||(column>.14&&column<.86))&&(m===FINS||(row>.18&&row<.82)))l*=(m===GRID?.735:.83);
          }
          if(m===INK)l=.22;
          if(m===ROAD)l*=.88;
          if(m===HILL)l=.81;
          let r=255*l,g=252*l,bv=244*l;
          if(m===GREEN){r=11;g=93;bv=65;}
          if(m===FLAG||m===RED){r=195;g=43;bv=26;}
          if(m===WATER){r=dark?176:221;g=r+2;bv=r-4;}
          const fog=smooth((-Z-(m===HILL?8:5))/(m===HILL?68:67));
          rgba[j*4]=lerp(r,246,fog);rgba[j*4+1]=lerp(g,245,fog);rgba[j*4+2]=lerp(bv,240,fog);
          rgba[j*4+3]=255;
        }
      }
    }
    shadow.fill(2);draw(buildings,light,N,N,shadow,null);
    return (view,movers,t,p,W,H)=>{
      if(!image||image.width!==W||image.height!==H){
        image=ctx.createImageData(W,H);depth=new Float32Array(W*H);
      }
      depth.fill(2);image.data.fill(0);
      draw(water,view,W,H,depth,image.data);draw(buildings,view,W,H,depth,image.data);draw(movers,view,W,H,depth,image.data);
      ctx.putImageData(image,0,0);
    };
  }

  let render,lowPower=false;
  function fallback(){
    const other=document.createElement('canvas');
    other.setAttribute('role','img');other.setAttribute('aria-label',canvas.getAttribute('aria-label'));canvas.replaceWith(other);canvas=other;
    lowPower=true;render=software(canvas.getContext('2d'));
  }
  try{
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
    if(!gl)fallback();
    else{
      render=renderer(gl);
      canvas.addEventListener('webglcontextlost',fallback,{once:true});
    }
  }catch(error){
    console.warn('Using the software waterfront renderer.',error);fallback();
  }

  const printSet=[8,1,3], printsList=[];
  function layOutPrints(){
    for(const id of printSet){
      const print=document.createElement('button'),img=document.createElement('img'), label=document.createElement('span');
      print.type='button';print.className='bay-print';img.src=photos[id].src;img.alt=photos[id].alt;
      label.textContent=photos[id].place;
      print.append(img,label);print.onclick=()=>api.gallery(id);
      prints.append(print);printsList.push(print);
    }
  }
  let active=-1, wasNarrow=false;
  function setChapter(i,mobile){
    const c=chapters[i],right=i===2||i===4;
    copy.className='bay-copy'+(right?' bay-right':'');
    copy.dataset.bay=i;
    const label=document.createElement('p'), heading=document.createElement(i?'h2':'h1');
    label.className='bay-caption';label.textContent=c.label;
    heading.className='bay-heading';heading.textContent=i===6?c.label:c.title;
    if(i===0){
      copy.replaceChildren(heading,label);
      label.textContent='Product engineer at Theory Ventures';
    }else{
      const body=document.createElement('p');
      body.textContent=c.body;body.className='bay-intro';
      const link=document.createElement(i===5?'button':'a');
      link.className='bay-cta';
      if(i===5)link.onclick=()=>api.gallery(0);
      else link.href=c.href;
      link.textContent=i===6?c.href.replace(/^mailto:/,''):c.cta;
      if(i===6)copy.replaceChildren(heading,body,link);
      else copy.replaceChildren(label,heading,body,link);
    }
    const white='#f6f5f0',frost='rgba(246,245,240,.96)',mist='rgba(246,245,240,.81)';
    veil.style.background=(i===0||i===6)?
      (mobile?'linear-gradient(to bottom,'+white+' 6%,'+frost+' 30%,transparent 53%)':
       i===6?'radial-gradient(ellipse 47% 40% at 50% 20%,'+white+' 42%,transparent)':
       'radial-gradient(ellipse 71% 55% at 20% 9%,'+white+' 38%,transparent)'):
      i===5?'linear-gradient('+(mobile?'to bottom':'to right')+','+white+' 16%,'+mist+' 61%,rgba(246,245,240,.67))':
      mobile?'linear-gradient(to bottom,'+white+' 31%,'+frost+' 43%,transparent 58%)':
        'linear-gradient(to '+(right?'left':'right')+','+white+' 18%,'+frost+' 34%,transparent 56%)';
    active=i;wasNarrow=mobile;
  }
  let last=-1,prev=-1,px=-1,py=-1,prevW=0,prevH=0;
  return function frame({p,time,w,h,dpr,mx,my,reduced}){
    if(!w||!h)return;
    const mobile=(w<=760||w/h<=10/11)&&!(h<=520&&w>h);
    p=max(0,min(6,p));
    const i=Math.round(p),u=p-i,t=reduced?0:time;
    if(reduced){mx=0;my=0;p=i;}
    if(active!==i||mobile!==wasNarrow)setChapter(i,mobile);
    const power=reduced?1:1-smooth((abs(u)-.18)/.315);
    copy.style.opacity=power;
    copy.style.translate='0 '+(reduced?0:-u*10)+'vh';
    copy.inert=power<.25;
    veil.style.opacity=power;
    const hasPrints=abs(p-5)<.83;
    if(hasPrints){
      if(!printsList.length)layOutPrints();
      prints.hidden=false;prints.inert=i!==5;prints.style.opacity=smooth((.83-abs(p-5))/.52);
      const poses=[[-17,-28,-12],[18,-7,14],[-3,23,-4]];
      printsList.forEach((print,j)=>{
        const [x,y,r]=poses[j],f=(p-5)*(1+j*.2);
        print.style.setProperty('--pose','translate3d('+(x+mx*2-j*mx)+'%,'+(y-f*71+my*(j+1))+'%,0) rotate('+(r+f*11)+'deg) rotateY('+(mx*3)+'deg)');
        print.style.pointerEvents=i===5?'auto':'none';
      });
    }else prints.hidden=true;

    const moved=abs(prev-p)>.0001||w!==prevW||h!==prevH;
    if(!moved&&((t-last<(lowPower?.105:1/57)&&abs(px-mx)+abs(py-my)<.003)||reduced))return;
    const ratio=min(dpr||1,sqrt((lowPower?640000:3400000)/(w*h)));
    const W=max(1,Math.round(w*ratio)),H=max(1,Math.round(h*ratio));
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    const view=camera(p,w/h,mobile,mx||0,my||0);
    render(view,move(t,p),t,p,W,H);
    last=t;prev=p;px=mx;py=my;prevW=w;prevH=h;
  };
};
