/* Oculus · the observer becomes the projector.
   The eye is a pair of intersecting spheres. Each camera ray bends at
   the cornea before reaching the iris. No external assets or libraries. */
window.studyArt.oculus = function oculus(api) {
  'use strict';
  const {stage, chapters, photos}=api;
  const {sin,cos,min,max,hypot,abs,pow,round,floor}=Math;
  const tau=Math.PI*2;
  const clamp=x=>max(0,min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,x)=>a+(b-a)*x;
  const root=document.documentElement;
  root.style.setProperty('--ink','#f5f4ef');
  root.style.setProperty('--bg','#060606');
  root.style.setProperty('--accent','#e0b67e');
  document.body.style.background='#060606';
  let seed=47383;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  stage.innerHTML=`
    <style>
      .oculus { position:absolute; inset:0; overflow:hidden; isolation:isolate; background:#060606;
        color:var(--ink); font-family:var(--sans) }
      .oculus .oc-room { position:absolute; inset:0; width:100%; height:100%; pointer-events:none }
      .oculus .oc-eye { position:absolute; display:block; user-select:none; pointer-events:none;
        left:0; top:0; z-index:2; transform-origin:0 0; will-change:transform }
      .oculus .oc-eye canvas { display:block; width:100%; height:100%; transform:translate(-50%,-50%);
        -webkit-box-reflect:below 4% linear-gradient(transparent 66%,rgba(255,255,255,.13) 100%) }
      .oculus .oc-name { display:contents }
      .oculus .oc-name span { position:absolute; display:block; font:400 min(13.7vw,24vh)/.92 var(--serif);
        letter-spacing:-.021em; color:#f6f4ef; white-space:nowrap; z-index:1; pointer-events:none }
      .oculus .oc-copy { position:absolute; width:38%; text-align:left; z-index:5; pointer-events:none;
        will-change:opacity, transform }
      .oculus .oc-label { font:400 12px/1.4 var(--mono); letter-spacing:.13em; color:var(--accent); text-transform:uppercase }
      .oculus .oc-title { margin:.12em 0 .17em -.025em; font:400 min(8vw,13.4vh)/.91 var(--serif);
        color:#f7f5f0; letter-spacing:-.021em; white-space:nowrap }
      .oculus .oc-copy[data-i="1"] .oc-title { font-size:min(6.5vw,11vh) }
      .oculus .oc-words { margin:0; font:400 clamp(16px,1.2vw,21px)/1.48 var(--sans); letter-spacing:-.01em;
        max-width:36ch; color:#d1cfcb; text-wrap:pretty }
      .oculus .oc-link { display:inline-block; letter-spacing:.01em; color:var(--ink);
        pointer-events:auto; font-size:15px; font-weight:500; padding:7px 0; margin-top:min(2vh,21px);
        border-bottom:1px solid #bfa981; transition:color .2s }
      .oculus .oc-link:hover { color:var(--accent) }
      .oculus [hidden] { display:none }
      .oculus .oc-copy.oc-center { text-align:center; width:90% }
      .oculus .oc-center .oc-words { margin:10px auto 0; max-width:51ch; text-wrap:balance }
      .oculus .oc-center .oc-label { color:#f3eee8 }
      .oculus .oc-image { display:block; overflow:hidden; position:absolute; left:0; top:0;
        z-index:3; transform-origin:50% 50%; will-change:transform,opacity;
        box-shadow:0 30px 70px -10px #0009,0 0 30px #fffbec08; background:#101010; opacity:0 }
      .oculus .oc-image:after { content:''; position:absolute; inset:0; box-shadow:inset 0 0 0 1px #fff2;
        background:linear-gradient(105deg,#fffae515,transparent 40%,#0001); pointer-events:none }
      .oculus .oc-image img { display:block; height:100%; width:100%; object-fit:cover;
        filter:grayscale(.88) contrast(1.06); transition:filter .55s, transform .85s ease }
      .oculus .oc-image:hover img, .oculus .oc-image:focus-visible img { filter:grayscale(.22); transform:scale(1.025) }
      .oculus .oc-photo img { filter:grayscale(.58) }
      .oculus .oc-image[aria-hidden=true] { pointer-events:none }
      .oculus.oc-tall .oc-copy { width:89%; text-align:center }
      .oculus.oc-tall .oc-label { font-size:11px }
      .oculus.oc-tall .oc-copy .oc-title { margin:.15em auto .18em; font-size:min(15vw,8.9vh) }
      .oculus.oc-tall .oc-copy[data-i="1"] .oc-title { font-size:min(12.4vw,8vh) }
      .oculus.oc-tall .oc-title[hidden] { display:block }
      .oculus.oc-tall .oc-name { display:none }
      .oculus.oc-tall .oc-words { font-size:16px; line-height:1.36; margin:0 auto; max-width:39ch; text-wrap:balance }
      .oculus.oc-tall .oc-link { margin-top:1.4vh }
      @media(max-height:670px) {
        .oculus .oc-words, .oculus.oc-tall .oc-words { font-size:15px; line-height:1.32 }
        .oculus .oc-link { margin-top:7px }
        .oculus .oc-center .oc-words { margin-top:5px }
      }
      @media(max-height:520px) {
        .oculus .oc-label { font-size:10px }
        .oculus .oc-name span { font-size:11vw }
        .oculus .oc-copy:not(.oc-center) .oc-title { font-size:min(6vw,10.5vh); margin:.1em 0 }
        .oculus .oc-copy:not(.oc-center) .oc-words { font-size:14px; line-height:1.23 }
        .oculus .oc-copy.oc-center .oc-words { display:none }
        .oculus .oc-link { font-size:14px; margin-top:5px; padding:5px 0 }
        .oculus .oc-copy[data-i="6"] .oc-label { display:none }
      }
    </style>
    <div class="oculus">
      <canvas class="oc-room" aria-hidden="true"></canvas>
      <div class="oc-eye" aria-hidden="true"></div>
      <h1 class="oc-name"><span></span> <span></span></h1>
      <section class="oc-copy">
        <div class="oc-label"></div>
        <h2 class="oc-title"></h2>
        <p class="oc-words"></p>
        <a class="oc-link"></a>
      </section>
    </div>`;
  const find=name=>stage.querySelector('.oc-'+name);
  const frame=stage.querySelector('.oculus');
  const room=find('room'), ctx=room.getContext('2d');
  const eye=find('eye'), copy=find('copy'), names=find('name').querySelectorAll('span');
  const link=find('link'), title=find('title');
  const canvas=(size=1)=>{
    const surface=document.createElement('canvas');
    surface.width=surface.height=size;
    return surface;
  };

  // Concentric, periodic noise fields make related fibres branch from a
  // shared collarette. Both renderers sample the same hand-built pigment.
  function fibres() {
    const size=672, texture=canvas(size), pen=texture.getContext('2d');
    const pixels=pen.createImageData(size,size), data=pixels.data;
    function ribbon(n) {
      const a=Float32Array.from({length:n},()=>rand());
      return value=>{
        const at=(value+4)*n,i=floor(at);
        return mix(a[i%n],a[(i+1)%n],smooth(at-i));
      };
    }
    const crypt=ribbon(37),group=ribbon(123),twig=ribbon(370),thread=ribbon(868),zig=ribbon(197);
    for(let y=0,i=0;y<size;y++) for(let x=0;x<size;x++,i+=4) {
      const u=2*(x+.5)/size-1,v=2*(y+.5)/size-1,r=Math.sqrt(u*u+v*v);
      data[i+3]=255;
      if(r>1 || r<.358) {data[i]=3;data[i+1]=3;data[i+2]=3;continue;}
      const a=Math.atan2(v,u)/tau;
      const wave=crypt(a)*.06+group(a)*.055+zig(a)*.022;
      const ridge=.472+wave+.026*sin(a*65+2);
      const shift=.0034*sin(9*r+7*crypt(a))+.0011*sin(23*r+111*a);
      const angle=a+shift+sin(a*31+r*4.5)*.0024+.00037*sin(a*67+58*r);
      const spoke=group(angle)*.6+crypt(angle)*.4;
      const filament=twig(angle+.0019*sin(r*20+45*a));
      const hair=thread(angle+.0006*sin(r*53+31*a));
      const crossing=thread(angle-.008*sin(r*11+a*99));
      const relief=.148+spoke*.37+filament*.31+hair*.18+crossing*.136;
      const pit=.59*pow(1-filament,4)*Math.exp(-110*(r-ridge-.08)**2);
      const edge=Math.exp(-4000*(r-ridge)**2)*(.22+.18*hair);
      const furrow=pow(max(0,sin((r+.014*crypt(a))*142+angle*17)),7)*.17*smooth((r-.66)*6);
      const noise=(rand()-.5)*.082;
      const fade=smooth((1-r+wave*.27-.03)*8)*smooth((r-.35)*20);
      const value=clamp((relief*1.56-.49+edge-pit-furrow+noise)*fade);
      const amber=smooth((ridge+.14-r)*7)+.2*spoke;
      const pearl=clamp((value-.56)*2);
      data[i]=10+value*(147+65*amber+38*pearl);
      data[i+1]=11+value*(146+2*amber+45*pearl);
      data[i+2]=12+value*(125-49*amber+57*pearl);
    }
    pen.putImageData(pixels,0,0);
    return texture;
  }
  // Faint capillaries on a photographic white, deliberately low contrast.
  function porcelain() {
    const size=736, field=canvas(size), pen=field.getContext('2d');
    pen.fillStyle='#fffefb'; pen.fillRect(0,0,size,size);
    pen.translate(size*.5,size*.5);pen.scale(size*.5,size*.5);
    function branch(x,y,angle,len,width,depth) {
      const count=round(42*len);
      pen.beginPath();pen.moveTo(x,y);
      let heading=angle;
      for(let i=0;i<count;i++) {
        heading+=(angle-heading)*.23+(rand()-.5)*.84;
        x+=cos(heading)*len/count;
        y+=sin(heading)*len/count;
        pen.lineTo(x,y);
        if(depth>0 && i===floor(count*.52)) {
          pen.strokeStyle='rgba(143,100,74,.18)';pen.lineWidth=width;pen.stroke();
          branch(x,y,heading+(rand()>.5?.7:-.7),len*.39,width*.68,depth-1);
          pen.beginPath();pen.moveTo(x,y);
        }
      }
      pen.strokeStyle='rgba(112,70,53,.13)';pen.lineWidth=width*.77;pen.stroke();
    }
    for(let i=0;i<80;i++) {
      const a=rand()*tau;
      branch(cos(a)*1.02,sin(a)*1.02,a+Math.PI+(rand()-.5),.13+.31*rand(),.0018+rand()*.0045,2);
    }
    return field;
  }
  const iris=fibres(), white=porcelain();

  function cornea(target) {
    const gl=target.getContext('webgl',{antialias:false,alpha:true,depth:false,premultipliedAlpha:true});
    if(!gl)return null;
    const program=gl.createProgram();
    function compile(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    compile(gl.VERTEX_SHADER,`
      attribute vec2 pos;
      varying vec2 uv;
      void main() {
        uv=pos*1.035;
        gl_Position=vec4(pos,0.,1.);
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform vec2 look;
      uniform float aperture;
      uniform float grain;
      uniform float feather;
      uniform float projectLight;
      uniform sampler2D fibres;
      uniform sampler2D veins;
      float panel(vec2 p,vec2 halfSize,float blur) {
        vec2 d=abs(p)-halfSize;
        return 1.-smoothstep(-blur,blur,max(d.x,d.y));
      }
      void main() {
        float d=length(uv);
        if(d>1.) discard;
        vec3 V=vec3(0.,0.,1.);
        vec3 eye=vec3(look,sqrt(max(.01,1.-dot(look,look))));
        vec3 right=normalize(cross(vec3(0.,1.,0.),eye));
        vec3 up=cross(eye,right);
        vec3 body=vec3(uv,sqrt(max(0.,1.-d*d)));
        vec2 plane=vec2(dot(body,right),dot(body,up));
        vec3 L=normalize(vec3(-.71,.85,.48));
        float diffuse=smoothstep(-.61,1.19,dot(body,L));
        float transmitted=pow(max(0.,1.-body.z),2.);
        vec3 shell=texture2D(veins,.5+plane*.499).rgb;
        vec3 base=shell*(vec3(.072,.069,.064)+vec3(.851,.835,.804)*pow(diffuse,.73));
        base+=vec3(.17,.19,.206)*pow(max(.0,dot(body,normalize(vec3(.85,.48,.15)))),2.4);
        base+=vec3(.17,.136,.115)*transmitted*(.72+.5*body.y);
        // The front cap is a steeper sphere which joins the limbus at radius .545.
        const float ri=.545;
        const float rc=.748;
        float limbus=sqrt(1.-ri*ri);
        float center=limbus-sqrt(rc*rc-ri*ri);
        vec3 lensCenter=eye*center;
        vec2 local=uv-lensCenter.xy;
        float rim2=rc*rc-dot(local,local);
        vec3 point=vec3(uv,lensCenter.z+sqrt(max(0.,rim2)));
        float covered=min(point.z-body.z,rim2);
        float lens=smoothstep(-.006,.007,covered);
        vec3 N=normalize(mix(body,(point-lensCenter)/rc,lens));
        vec3 ray=refract(-V,N,.727);
        float dist=(limbus-dot(point,eye))/min(-.01,dot(ray,eye));
        vec3 hit=point+ray*max(0.,dist);
        vec2 q=vec2(dot(hit,right),dot(hit,up))/ri;
        float r=length(q);
        float f=.36+.64*(r-aperture)/(1.-aperture);
        vec2 sampleUV=q*(max(0.,f)/max(.001,r));
        vec3 pigment=texture2D(fibres,.5+sampleUV*.5).rgb;
        float caustic=pow(max(0.,dot(normalize(vec3(q,1.)),normalize(vec3(.4,-.59,.6)))),6.);
        float limbal=1.-smoothstep(.84,.992,r);
        vec3 colour=pigment*(.61+.58*caustic+.25*max(0.,dot(eye,L))) * (.28+.72*limbal);
        colour=mix(vec3(.007,.007,.009),colour,smoothstep(aperture-.012,aperture+.009,r));
        colour+=vec3(.07,.071,.06)*max(0.,1.-r)*(.63+.6*q.y);
        colour+=vec3(1.,.93,.73)*projectLight*exp(-22.*r*r);
        float border=1.-smoothstep(.98,1.036,r);
        base*=1.-.56*smoothstep(limbus-.06,limbus+.01,dot(body,eye));
        base=mix(base,colour,lens*border);
        // Reflected softboxes, slit light and skylight. These remain in the room
        // while the solid rotates, so the gaze moves independently of the glints.
        vec3 ref=reflect(-V,N);
        float front=smoothstep(-.2,.42,ref.z);
        vec2 windowPos=vec2(ref.x+.405+grain*.025,ref.y-.427);
        windowPos.x+=.23*windowPos.y;
        float lightBox=panel(windowPos,vec2(.163,.112),.011)
          *smoothstep(.008,.017,abs(windowPos.x+.068));
        float glow=exp(-14.*dot(windowPos,windowPos));
        float stripe=panel(vec2(ref.x-.734-.21*ref.y,ref.y-.14),vec2(.021,.34),.011);
        float lightLine=panel(vec2(ref.x+.026,ref.y-.78),vec2(.32,.014),.016);
        float catchlight=pow(max(0.,dot(ref,normalize(vec3(-.35,.36,.852)))),170.);
        float grazing=pow(1.-max(0.,N.z),4.);
        base+=vec3(.96,.98,1.)*front*(.77*lightBox+.32*stripe+.22*lightLine+.12*glow+.83*catchlight)*(.14+.86*lens);
        base+=vec3(1.,.96,.88)*(.09+.32*max(0.,body.y))*grazing;
        base+=vec3(.16,.15,.13)*exp(-120.*pow(abs(N.y+.56),2.))*lens;
        float noise=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
        base+=(noise-.5)*.019;
        float alpha=1.-smoothstep(1.-feather,1.,d);
        gl_FragColor=vec4(clamp(base,0.,1.)*alpha,alpha);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const uniforms={};
    for(const key of ['look','grain','aperture','feather','projectLight','fibres','veins']) {
      uniforms[key]=gl.getUniformLocation(program,key);
    }
    for(const [name,texture,index] of [['fibres',iris,0],['veins',white,1]]) {
      gl.activeTexture(gl.TEXTURE0+index);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
      gl.uniform1i(uniforms[name],index);
    }
    return (x,y,r,t,projection)=>{
      gl.viewport(0,0,target.width,target.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.look,x,-y);
      gl.uniform1f(uniforms.aperture,r);
      gl.uniform1f(uniforms.grain,sin(t*.68));
      gl.uniform1f(uniforms.feather,2.4/target.width);
      gl.uniform1f(uniforms.projectLight,projection);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }

  function grad(g,stops) {
    stops.forEach(([at,color])=>g.addColorStop(at,color));
    return g;
  }
  function fallback(target) {
    const pen=target.getContext('2d');
    return (x,y,r,t,projection)=>{
      const size=target.width;
      pen.save();
      pen.setTransform(size/2.07,0,0,size/2.07,size/2,size/2);
      pen.clearRect(-1.1,-1.1,2.2,2.2);
      pen.beginPath();pen.arc(0,0,1,0,tau);pen.clip();
      pen.fillStyle=grad(pen.createRadialGradient(-.49,-.62,.04,-.36,-.48,1.66),[
        [0,'#fffef8'],[.26,'#d6d4cb'],[.55,'#8a8982'],[.81,'#302f2d'],[1,'#151515']
      ]);
      pen.fillRect(-1,-1,2,2);pen.globalCompositeOperation='multiply';
      pen.drawImage(white,-1+.34*x,-1+.34*y,2,2);
      pen.globalCompositeOperation='source-over';
      pen.save();
      pen.translate(x*.91,y*.91);
      pen.rotate(Math.atan2(y,x));
      pen.scale(Math.sqrt(1-.89*(x*x+y*y)),1);
      pen.beginPath();pen.arc(0,0,.573,0,tau);pen.clip();
      pen.rotate(-Math.atan2(y,x));
      pen.drawImage(iris,-.577,-.577,1.154,1.154);
      pen.fillStyle='#070808';
      pen.beginPath();pen.arc(0,0,.58*r,0,tau);pen.fill();
      pen.fillStyle=grad(pen.createRadialGradient(0,0,0,0,0,.4),[
        [0,'rgba(255,247,213,'+projection+')'],[1,'#f9d59800']
      ]);
      pen.fillRect(-.45,-.45,.9,.9);
      pen.restore();
      const a=.36*x-.18,b=.36*y-.2+.014*sin(t);
      pen.fillStyle=grad(pen.createRadialGradient(a,b,.018,a,b,.31),[[0,'#ffffffe6'],[.3,'#ffffff37'],[1,'#ffffff00']]);
      pen.fillRect(a-.32,b-.32,.64,.64);
      pen.fillStyle='#ffffffe3';
      pen.translate(a,b);pen.rotate(-.21);pen.fillRect(-.085,-.05,.126,.086);pen.fillRect(.05,-.05,.03,.086);
      pen.restore();
    };
  }
  let globe=canvas(), drawEye=cornea(globe);
  if(!drawEye) {globe=canvas();drawEye=fallback(globe);}
  eye.append(globe);
  globe.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    const next=canvas(globe.width);
    globe.replaceWith(next);
    globe=next;drawEye=fallback(globe);
  });
  const beam=canvas(), light=beam.getContext('2d');
  beam.className='oc-room';
  beam.style.zIndex='2';
  beam.setAttribute('aria-hidden','true');
  frame.append(beam);
  const media=[];
  function print(src,caption,index,photo) {
    const el=document.createElement(photo?'button':'a');
    el.className=photo?'oc-image oc-photo':'oc-image';
    const img=new Image();
    img.src=src;img.alt=caption;img.decoding='async';
    if(photo){ el.type='button'; el.onclick=()=>api.gallery(index); }
    else el.href=chapters[index].href;
    el.append(img);frame.append(el);
    media.push({el,index,photo,visible:null});
  }
  for(let i=1;i<=4;i++)print(chapters[i].image,chapters[i].title,i,false);
  [4,0,8,11,7,2].forEach(i=>print(photos[i].src,photos[i].alt,i,true));
  function place(item,x,y,w,h,opacity,transform) {
    const {el}=item;
    const visible=opacity>.52;
    if(visible!==item.visible) {
      item.visible=visible;
      el.setAttribute('aria-hidden',String(!visible));
      el.tabIndex=visible?0:-1;
    }
    el.style.opacity=String(opacity);
    if(opacity<.001)return;
    el.style.width=w+'px';
    el.style.height=h+'px';
    el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) '+transform;
  }
  const dust=Array.from({length:405},()=>[rand(),rand(),rand(),rand()*tau]);
  function gleam(pen,x,y,w,h,center,mid) {
    pen.save();pen.translate(x,y);pen.scale(w,h);
    pen.fillStyle=grad(pen.createRadialGradient(0,0,0,0,0,1),[[0,center],[.39,mid],[1,'rgba(8,8,8,0)']]);
    pen.fillRect(-1,-1,2,2);pen.restore();
  }
  function studio(w,h,t,x,y,r,ax,ay) {
    const horizon=y+r*1.06;
    const width=min(w,h);
    ctx.fillStyle='#060606';ctx.fillRect(0,0,w,h);
    gleam(ctx,x-.23*r,y-.52*r,w*.57,h*.72,'#343433','#161719');
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,w,horizon);ctx.clip();
    // The softbox is suspended to the left. Its shaft drifts across the dust.
    const skew=.27+.028*sin(t*.33)+ax*.06;
    ctx.transform(1,0,skew,1,x-r*.35-y*skew,0);
    ctx.fillStyle=grad(ctx.createLinearGradient(-r*2,0,r*2,0),[
      [0,'#fffbe800'],[.21,'#fffbe802'],[.32,'#fffbe80c'],[.5,'#fffbe815'],[.61,'#fffbe80c'],[.84,'#fffbe800']
    ]);
    ctx.fillRect(-r*2,0,r*4,h);
    ctx.restore();
    ctx.fillStyle=grad(ctx.createLinearGradient(0,horizon-30,0,h),[
      [0,'#07070700'],[.16,'#0c0d0d'],[.79,'#070707'],[1,'#060606']
    ]);
    ctx.fillRect(0,horizon-30,w,h-horizon+30);
    gleam(ctx,x,horizon+r*.07,r*2.1,r*.39,'#47453e','#1c1c1a');
    gleam(ctx,x,horizon+r*.13,r*1.16,r*.123,'#060606','#0a0a09');
    ctx.globalAlpha=.66;
    for(let i=0;i<48;i++){
      const at=(.5+sin(i+21)*.44)*r;
      const len=r*(.12+.37*cos(i*13)**2);
      ctx.fillStyle='rgba(217,205,185,'+(.061*(1-at/r))+')';
      ctx.fillRect(x+sin(i*18)*r*.48-len*.5,horizon+at,len,.59);
    }
    ctx.globalAlpha=1;
    for(const [u,v,depth,a] of dust) {
      const px=u*w+width*.036*sin(a+t*.11)+ax*depth*21;
      const py=v*h+width*.036*sin(a*4+t*.14)+ay*depth*12;
      if(py>horizon+9)continue;
      const k=depth*depth;
      ctx.globalAlpha=(.12+.53*k)*(.68+.32*cos(a+t*.43));
      ctx.fillStyle=depth>.87?'#fae4bc':'#dddccf';
      const size=.48+1.17*k;
      ctx.fillRect(px,py,size,size);
    }
    ctx.globalAlpha=1;
  }
  function projector(ax,ay,bx,by,extent,alpha,t,tall) {
    light.save();
    light.globalCompositeOperation='lighter';
    light.globalAlpha=alpha;
    const dir=Math.atan2(by-ay,bx-ax);
    const length=hypot(bx-ax,by-ay);
    if(length<10){light.restore();return}
    light.translate(ax,ay);light.rotate(dir);
    const tilt=tall?0:sin(dir)*Math.sign(cos(dir));
    light.beginPath();light.moveTo(0,-1.5);
    light.lineTo(length-extent*tilt,-extent);
    light.lineTo(length+extent*tilt,extent);light.lineTo(0,1.5);light.closePath();
    light.fillStyle=grad(light.createLinearGradient(0,0,length,0),[
      [0,'#fff8e9bf'],[.15,'#ffe8c846'],[.56,'#f1e9d620'],[1,'#efebdc04']
    ]);
    light.fill();light.clip();
    for(let i=0;i<62;i++){
      const y=sin(i*71.3+.01*t)*extent;
      light.beginPath();light.moveTo(0,0);light.lineTo(length*1.35,y*1.35);
      light.strokeStyle='rgba(255,243,218,'+(.012+.012*cos(i*3+t))+')';
      light.lineWidth=1.6+.82*sin(17*i);light.stroke();
    }
    light.restore();
    light.globalAlpha=alpha;
    gleam(light,ax,ay,extent*.46,extent*.46,'#fff9eeed','#ffecc436');
    light.globalAlpha=1;
  }
  function describe(i) {
    const d=chapters[i];
    const split=i===0||i===6;
    const head=i===0?['Abeer','Das']:['Get in','touch'];
    names[0].textContent=split?head[0]:'';
    names[1].textContent=split?head[1]:'';
    title.textContent=d.title;
    title.hidden=split;
    copy.dataset.i=String(i);
    find('label').textContent=i===6?'Abeer Das':d.label;
    find('words').textContent=d.body;
    link.hidden=i===0;
    link.href=d.href;
    link.textContent=i===6?api.email||d.cta:d.cta;
    link.onclick=i===5?event=>{event.preventDefault();api.gallery(0)}:null;
  }

  let oldPage=-1, oldW=-1, oldH=-1, oldDpr=-1;
  function resize(w,h,dpr,tall) {
    oldW=w;oldH=h;oldDpr=dpr;
    frame.classList.toggle('oc-tall',tall);
    // The room is intentionally diffuse. Reserve native resolution for the glass.
    const ratio=min(dpr,1.45);
    for(const c of [room,beam]) {
      c.width=round(w*ratio);c.height=round(h*ratio);
      c.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    const size=min(1320,max(390,round(min(w*.81,h*.84)*dpr)));
    globe.width=globe.height=size;
  }
  return function render({p,time,w,h,dpr,mx,my,reduced}) {
    if(!w||!h)return;
    const tall=w/h<1.03 || (w<625&&h>510);
    if(oldW!==w || oldH!==h || oldDpr!==dpr)resize(w,h,dpr,tall);
    const t=reduced?0:time, page=round(p), delta=page-p, phase=abs(delta);
    const still=1-smooth((phase-.14)/.34);
    const projection=page>=1&&page<=4;
    const chapterLight=projection?1-smooth((phase-.13)/.34):0;
    const gallery=page===5;
    const split=page===0||page===6;
    if(oldPage!==page){describe(page);oldPage=page}
    const direction=page%2?1:-1;
    const landscapeShort=!tall&&h<530;
    const portraitShort=tall&&h<700;
    const rising=sin(Math.PI*phase)**2;
    const heroRadius=tall?min(w*.363,h*(portraitShort?.184:.212)):min(w*.158,h*.247);
    const heroY=tall?h*(portraitShort?.322:.34):h*.427;
    const shotR=projection?(tall?min(h*.071,w*.158):min(w*.101,h*(landscapeShort?.087:.135))):
      (gallery?(tall?heroRadius*.49:heroRadius*.76):heroRadius);
    const shotX=projection?(tall?w*.5:w*(.5-.284*direction)):w*(tall||gallery||page===6?.5:.534);
    const shotY=projection?(tall?max(70+shotR,h*.177):max(69+shotR,h*.262)):heroY;
    const swell=smooth((phase-.026)/.47);
    const r=mix(shotR,heroRadius*1.31,swell);
    const x=mix(shotX,w*.5,swell)+mx*r*.045;
    const y=mix(shotY,h*.455,swell)+r*(my*.027+sin(t*1.17)*.022);
    const panelW=tall?min(w*.81,h*(portraitShort?.305:.373)):min(w*.455,h*.93);
    const panelH=panelW*(page===2||page===4?.66:.577);
    const panelX=tall?w*.5:w*(.5+.189*direction);
    const panelY=tall?h*(portraitShort?.388:.429):h*.494;
    const toX=panelX-x,toY=panelY-y, len=max(1,hypot(toX,toY));
    const wander=reduced?0:sin(t*1.08)*.037+.041*Math.tanh(9*sin(t*1.82))+.017*sin(t*3.71);
    const gx=mix(mx*.378+wander, toX/len*.702,chapterLight);
    const gy=mix(my*.265+.039*cos(t*1.57)-rising*.12,toY/len*.702,chapterLight);
    const aperture=clamp(.344+.026*sin(t*1.93)+.016*sin(t*.61)+.146*rising-.104*chapterLight);
    studio(w,h,t,x,y,r,mx,my);
    eye.style.width=eye.style.height=r*2.07+'px';
    eye.style.transform='translate3d('+x+'px,'+y+'px,0)';
    drawEye(gx,gy,aperture,t,chapterLight*.84);
    light.clearRect(0,0,w,h);
    if(chapterLight>.001) {
      projector(x+.92*gx*r,y+.92*gy*r,panelX,panelY,tall?panelW*.515:panelH*.51,chapterLight,t,tall);
    }

    const nameAlpha=split?still:0;
    const comfort=page===6?.82:1;
    names.forEach((node,i)=>{
      const sign=i?1:-1;
      node.style.opacity=String(nameAlpha);
      node.style.left=(shotX+sign*(heroRadius+w*.038))+'px';
      node.style.top=(heroY-h*.01)+'px';
      node.style.transformOrigin=i?'left center':'right center';
      node.style.transform='translate('+(i?'0':'-100%')+',-50%) translateX('+sign*rising*w*.068+'px) scale('+comfort+')';
    });
    const center=tall||!projection;
    copy.classList.toggle('oc-center',center);
    copy.style.opacity=String(still);
    link.style.pointerEvents=still>.42?'auto':'none';
    let anchorX,anchorY,vertical;
    if(tall) {
      anchorX=w*.5;
      anchorY=h-max(75,h*.097);
      vertical=-100;
    } else if(projection) {
      anchorX=w*(direction>0?.071:.58);
      anchorY=h*(landscapeShort?.474:.62);
      vertical=landscapeShort?-35:-50;
    } else {
      anchorX=w*.5;anchorY=h-max(73,h*.099);vertical=-100;
    }
    copy.style.left=anchorX+'px';
    copy.style.top=anchorY+'px';
    copy.style.transform='translate('+(center?'-50%':'0')+','+vertical+'%) translateY('+(delta*54)+'px)';

    media.forEach((item,i)=>{
      if(!item.photo){
        const alpha=item.index===page?chapterLight:0;
        const rotate=(tall?0:-direction*8)+mx*3+direction*delta*42;
        const move=(tall?0:direction*phase*panelW*.26);
        place(item,panelX+move,panelY+delta*57,panelW,panelH,alpha,
          'perspective('+(panelW*2.3)+'px) rotateY('+rotate+'deg) rotateX('+(-my*3)+'deg) scale('+(1-.43*rising)+')');
        return;
      }
      const index=i-4;
      const a=(index+.5)*tau/6+sin(t*.57)*.082+delta*.58;
      const side=sin(a);
      const tx=w*.5+(tall?min(w*.352,h*.19):w*.363)*side;
      const ty=heroY+(tall?min(w*.358,h*.164):min(w*.117,h*.209))*cos(a);
      const width=tall?min(w*.206,h*.125):min(w*.125,h*.207);
      const angle=-side*21+mx*5;
      place(item,tx,ty,width,width*1.18,gallery?still:0,
        'perspective(700px) rotateY('+angle+'deg) rotateZ('+(side*7)+'deg) scale('+(1-.22*rising)+')');
    });
  };
};
