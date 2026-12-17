/* Votive · A candle lantern turns a pair of skylines into a slide projector. */
window.studyArt.votive = function drawVotive(api) {
  const {stage, chapters} = api;
  const root = document.documentElement;
  root.style.setProperty('--bg','#090907');
  root.style.setProperty('--ink','#f7efe0');
  root.style.setProperty('--accent','#ed9a56');
  document.body.style.background='#090907';

  // Unroll the circumference into a stencil. White areas transmit candlelight,
  // black areas are polished metal. A second pair of channels carries the flags.
  function stencil() {
    const plate=document.createElement('canvas');
    plate.width=4096; plate.height=1024;
    const ctx=plate.getContext('2d');
    const unit=plate.width/(2*Math.PI);
    const black='#000',white='#fff',red='#f00',green='#0f0';
    ctx.translate(plate.width/2,0);
    ctx.scale(unit,plate.height/1.37);
    function box(x,y,w,h,c=black) {ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
    function line(path,width=.009,c=black) {
      ctx.beginPath(); ctx.moveTo(...path[0]);
      path.slice(1).forEach(p=>ctx.lineTo(...p));
      if (!width) {ctx.closePath();ctx.fillStyle=c;ctx.fill();}
      else {ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();}
    }
    box(-3.15,0,6.3,1.4,white);
    let seed=9712;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    function building(x,y,w,lit=.52) {
      box(x,y,w,1.4-y);
      for(let j=y+.022; j<1.205; j+=.033) {
        for(let i=x+.014; i<x+w-.017;i+=.022) {
          if (rand()<lit) box(i,j,.009,.016,white);
        }
      }
    }
    for(let x=-3.15;x<3.15;) {
      const w=.09+rand()*.18;
      const y=(Math.abs(x)<1.4?.68:.34)+rand()*.37;
      building(x,y,w);
      x+=w-.002;
    }
    // Transamerica Pyramid, Salesforce Tower and the Golden Gate.
    line([[-1.27,1.08],[-1.072,.188],[-.897,1.08]],0);
    line([[-1.072,.124],[-1.072,.235]],.011);
    for(let j=0;j<13;j++) {
      const y=.36+j*.039;
      line([[-1.072+.025-y*.15,y],[-1.072-.025+y*.15,y]],.009,white);
    }
    building(-.554,.499,.184,.62);
    line([[-.554,.523],[-.544,.452],[-.522,.42],[-.488,.398],[-.437,.398],[-.402,.42],[-.381,.452],[-.37,.523]],0);
    building(.073,.568,.188,.26);
    box(.104,.528,.122,.048);
    building(.657,.462,.21,.55);
    building(1.052,.372,.196,.62);
    building(1.27,.635,.317,.38);
    box(-1.5,.798,1.6,.037);
    for (const t of [-.824,-.112]) {
      for(let i=0;i<2;i++) box(t-.051+i*.079,.292,.026,.761);
      for(let j=0;j<6;j++) box(t-.027,.316+j*.084,.059,.026);
      box(t-.079,.978,.157,.089);
    }
    const cable=x=>.696-.373*Math.pow((x+.468)/.356,2);
    const span=[];
    for(let j=0;j<=34;j++) {
      const x=-.824+j*.712/34,y=cable(x);
      span.push([x,y]);line([[x,y],[x,.8]],.0058);
    }
    line(span,.015);
    for (const [a,b] of [[-.824,-1.59],[-.112,.332]]) {
      const side=[];
      for(let i=0;i<=26;i++) {
        const x=a+(b-a)*i/26,y=.327+.464*(1-Math.pow(1-i/26,2));
        side.push([x,y]);line([[x,y],[x,.8]],.005);
      }
      line(side,.014);
    }
    // CN Tower with its two observation decks and thin segmented aerial.
    const tower=.449;
    line([[tower-.063,1.05],[tower-.016,.302],[tower+.016,.302],[tower+.07,1.05]],0);
    box(tower-.007,.047,.014,.285);
    box(tower-.014,.18,.028,.118);
    box(tower-.026,.175,.052,.038);
    box(tower-.082,.331,.164,.059);
    line([[tower-.099,.344],[tower-.042,.417],[tower+.042,.417],[tower+.099,.344]],0);
    box(tower-.053,.311,.106,.024);
    box(tower-.075,.35,.15,.008,white);
    line([[tower,.421],[tower-.029,.969]],.0075,white);
    box(-3.15,1.06,6.3,.35);
    for(let i=-3.1;i<3.13;i+=.033) {
      if(rand()>.19) box(i,1.08,.008,.014,white);
      if(rand()>.66) box(i,1.145,.018+rand()*.067,.005,white);
    }
    // The two pennants are coloured glass insets rather than printed symbols.
    const bd=-.514, ca=.689;
    box(bd,.135,.012,.335);
    box(bd+.012,.14,.208,.125,green);
    ctx.beginPath();ctx.arc(bd+.106,.2025,.0416,0,Math.PI*2);ctx.fillStyle=red;ctx.fill();
    box(ca,.196,.012,.31);
    box(ca+.012,.2,.256,.128,red);box(ca+.076,.2,.128,.128,white);
    const leaf=[[0,-15],[3,-9],[6,-11],[5,-2],[10,-6],[11,-3],[15,-4],[13,1],[15,2],
      [7,8],[8,11],[1,10],[1,15],[-1,15],[-1,10],[-8,11],[-7,8],[-15,2],[-13,1],
      [-15,-4],[-11,-3],[-10,-6],[-5,-2],[-6,-11],[-3,-9]];
    line(leaf.map(([x,y])=>[ca+.14+x*.00362,.264+y*.00362]),0,red);
    return plate;
  }

  const vertex = `
    attribute vec2 aUV;
    varying vec2 vUV;
    void main() { vUV=aUV; gl_Position=vec4(aUV,0.,1.); }
  `;
  const fragment = `
    precision highp float;
    varying vec2 vUV;
    uniform sampler2D uStencil;
    uniform vec4 uPose;    // time, scroll position, pointer x/y
    uniform vec4 uLens;    // aspect, radius, camera x/y
    uniform vec4 uFilm;    // light, slide, rotation, elevation
    float hash(vec2 st) {
      vec3 p=fract(vec3(st.xyx)*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float gauss(float x,float spread) { float y=x/spread; return exp(-y*y); }
    float band(float x,float r,float blur) { return 1.-smoothstep(r-blur,r+blur,abs(x)); }
    float stroke(vec2 p,vec2 a,vec2 b) {
      vec2 v=b-a;return length((p-a)-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
    }
    const vec3 brass=vec3(1.,.633,.287);
    const vec3 nickel=vec3(.846,.907,.962);
    const vec3 coal=vec3(.019,.019,.018);
    const vec3 fire=vec3(1.,.342,.067);
    float flicker(float t) {
      return 1.+.029*sin(7.2*t+.75*sin(21.*t))+.019*sin(16.2*t)+.012*sin(31.3*t);
    }
    // A brushed, turned cylinder reflects three softboxes, a warm horizon and
    // the black set. Each bevel turns the reflected light across the sidewall.
    vec3 metal(float angle,float alt,float bevel,float glow) {
      float a=angle+.045*uPose.z+.009*sin(alt*6.9)+.042*bevel;
      float key=gauss(a+.766,.19)+.49*gauss(a+.647,.022);
      float fill=gauss(a-.584,.094)+.51*gauss(a-.77,.022);
      float cut=band(a+.3,.2,.029);
      float rim=gauss(abs(a)-1.23,.096)+.35*gauss(abs(a)-1.44,.021);
      float room=.16*gauss(a-.02,.35)+.12*gauss(a-1.,.16);
      float glint=.045*gauss(a+.08,.011)+.023*gauss(a-.43,.015);
      float light=.48*key+.28*fill+.48*rim+room+glint;
      light*=.85+.14*cos(alt*4.2+.24*a)+.07*bevel;
      light+=.035*(hash(vec2(floor(alt*559.),2.))-.5);
      vec3 l=nickel*(.019+max(0.,light))*(1.-.64*cut);
      l+=brass*glow*(.03+.15*gauss(a+.28,.42)+.34*gauss(a-.925,.024));
      return l + (.22*nickel+.405*glow*brass)*max(0.,bevel)*(key+fill+.28);
    }
    vec3 lantern(float a,float y,float glow) {
      float spin=uPose.y*1.04719755+uPose.z*.18+.033*sin(.29*uPose.x);
      float top=(.145-y)/1.37;
      vec3 m=texture2D(uStencil,vec2(.5+(a+spin)*.15915494,1.-clamp(top,.0,1.))).rgb;
      float sky=min(m.r,m.g);
      float bd=max(m.g-m.r,0.);
      float ruby=max(m.r-m.g,0.);
      float level=.32+.68*smoothstep(-1.15,.16,y);
      float edge=smoothstep(.05,.94,cos(a));
      float radiance=(.43+.60*edge)*level;
      vec3 wax=mix(vec3(.709,.249,.058),vec3(1.,.824,.51),level*level);
      wax*=glow*(.33+.69*radiance)+.045;
      wax+=glow*brass*(.126+.19*edge)*gauss(y+.36,.34);
      wax*=1.-.14*gauss(y-.116,.069)-.1*gauss(abs(a)-1.104,.056);
      wax+=nickel*(.115-.09*glow)*edge;
      vec3 base=metal(a,y,0.,glow);
      vec3 ink=base*(.36+.64*smoothstep(.84,1.,top));
      vec3 hue=vec3(.019,.377,.244)*bd+vec3(.93,.106,.049)*ruby;
      vec3 col=ink*(1.-sky-bd-ruby)+wax*sky+hue*(.34+.69*glow);
      float glass=gauss(a+.834,.03)+.43*gauss(a+.77,.021)+.72*gauss(a-.683,.056);
      col+=nickel*.13*glass+.13*glow*brass*gauss(abs(a)-1.29,.031);
      return col;
    }
    void main() {
      float t=uPose.x;
      float zLight=uFilm.x;
      float glow=flicker(t)*zLight;
      float k=uFilm.w;
      vec2 q=(vUV*.5*vec2(uLens.x,1.)-uLens.zw)/uLens.y;
      float x=q.x, y=q.y;
      float grainPixel=hash(gl_FragCoord.xy)-.5;
      float alpha=1.;
      float sway=.059*sin(3.12*t+.55*sin(9.*t))+.023*sin(7.27*t)+.185*uPose.z;
      vec2 from=q-vec2(.19*sway,.774);
      float radius=length(from*vec2(1.,.83));
      vec3 c=vec3(.024,.023,.021)+vec3(.013,.009,.005)*exp(-.28*dot(q,q));
      c+=glow*(fire*.137*exp(-radius*1.22)+brass*.018*exp(-radius*.34));
      c+=glow*vec3(.15,.062,.017)*exp(-3.2*abs(abs(x)-.855)-1.35*abs(y+.27));
      float az=asin(clamp(x,-.99999,.99999));
      float side=sqrt(max(0.,1.-x*x));
      float alt=y+k*side;
      float lip=.24;
      float foot=-1.354;
      float topDistance=length(vec2(x,(y-lip)/k));
      float footDistance=length(vec2(x,(y-foot)/k));
      float grain=hash(floor(q*vec2(6.,952.)))-.5;
      // A dark stone surface picks up the base and skyline in reflection.
      if (y<-.86) {
        float haze=1.-smoothstep(-1.5,-.86,y);
        vec3 floorColor=vec3(.039,.038,.037)+.011*grain;
        floorColor+=brass*glow*(.067*gauss(x,1.24)+.058*gauss(abs(x)-1.1,.3))*gauss(y+1.61,.47);
        floorColor*=1.-.91*gauss(footDistance,1.24);
        c=mix(c,floorColor,haze);
        float depth=-1.403-alt;
        if (depth>0. && abs(x)<1.03) {
          float dx=az+grain*(.011+.095*depth);
          vec3 reflection=lantern(dx,foot+depth,glow);
          c+=reflection*(.33+.14*grainPixel)*exp(-depth*1.82)*smoothstep(.0,.07,depth);
        }
      }
      // Front half of the lantern with its rounded metal rims.
      if (abs(x)<1. && alt<=lip && alt>=foot) {
        c=lantern(az,alt,glow);
        float lipDist=lip-alt;
        float footDist=alt-foot;
        float d=min(lipDist,footDist);
        if (d<.095) {
          float bevel=gauss(d-.011,.009)+.65*gauss(d-.066,.006);
          vec3 chrome=metal(az,alt,bevel,glow)*(.25+1.25*gauss(d-.029,.039));
          chrome+=brass*glow*(.6*gauss(d-.009,.006)+.13*gauss(d-.08,.004));
          c=chrome*(1.-.79*gauss(d-.055,.008));
        }
        c+=brass*.16*glow*gauss(lipDist-.096,.005);
        c+=nickel*.13*gauss(footDist-.108,.005);
        // Cut through the GL layer to the curved local photograph underneath.
        float u=(az+uFilm.z)/1.07;
        float v=(alt+.496)/.593;
        float outside=max(abs(u),abs(v));
        float frame=uFilm.y*band(outside,1.051,.009);
        float slide=uFilm.y*band(outside,1.,.009);
        vec3 rim=metal(az,alt,.68,glow)+.22*brass*gauss(outside-1.018,.008);
        c=mix(c,rim,frame);
        float through=.79*(.54+.46*side);
        vec3 illumination=glow*brass*(.05+.115*gauss(alt+.25,.49))+.09*metal(az,alt,0.,glow);
        c=mix(c,illumination,slide);
        alpha-=through*slide;
      }
      // The vessel's open top, translucent wax, molten pool and cotton wick.
      if (topDistance<1.) {
        float d=topDistance;
        float a=atan(x,-(y-lip)/k+.0001);
        vec3 edge=metal(a,lip,1.,glow)+brass*glow*(.38+.56*gauss(d-.989,.011));
        vec3 paraffin=mix(vec3(.155,.155,.152),vec3(.983,.729,.374),zLight);
        paraffin*=.79+.18*side+.075*grain;
        paraffin+=brass*glow*(.44*gauss(d,.51)+.16*gauss(d-.858,.069));
        float pool=d+.018*sin(7.*a+t*.42)+.009*sin(15.*a+t);
        vec3 liquid=paraffin*(.82-.172*gauss(pool-.47,.068));
        liquid+=glow*brass*(.87*gauss(x-.24*sway,.086)*gauss(y-.19,.062)+.17*gauss(pool-.512,.018));
        vec3 wax=mix(liquid,paraffin,smoothstep(.49,.526,pool));
        wax*=1.-.42*gauss(d-.925,.041);
        c=mix(wax,edge,smoothstep(.934,.947,d));
        c+=nickel*.51*gauss(d-.973,.009);
      }
      float wick=min(stroke(q,vec2(.009,.24),vec2(-.019,.36)),stroke(q,vec2(-.019,.36),vec2(.023,.447)));
      c=mix(c,coal+.97*glow*fire*smoothstep(.358,.448,y),1.-smoothstep(.014,.023,wick));
      // The cool, hollow base of the flame surrounds the wick. The upper
      // plume accelerates into the draft, so its tip moves more than the base.
      float h=(y-.333)/(.02+zLight*1.181*flicker(.83*t));
      float fl=clamp(h,.0,1.);
      float stream=x-.012-sway*fl*fl-.018*sin(6.7*fl-4.8*t)*fl;
      float width=.322*pow(fl,.45)*pow(1.-fl,.942);
      float sd=abs(stream)-width;
      float gate=smoothstep(0.,.05,h)*(1.-smoothstep(.873,1.123,h));
      float sheath=gauss(sd,.065+.14*width)*gate;
      float core=(1.-smoothstep(-.028,.012,sd))*gate*(1.-smoothstep(.981,1.031,h));
      float fuel=1.-gauss(stream,.09)*(1.-smoothstep(.03,.221,h));
      float halo=gauss(stream,.30)*gauss(h-.42,.52);
      c+=zLight*(fire*(.41*sheath+.18*halo)+brass*.088*halo);
      vec3 radiance=mix(vec3(.22,.36,.46),vec3(1.,.581,.095),smoothstep(.018,.19,h));
      radiance=mix(radiance,vec3(1.,1.,.941),smoothstep(.001,.076,-sd)*smoothstep(.049,.23,h));
      radiance+=vec3(.25,.25,.05)*gauss(h-.421,.28);
      c=mix(c,radiance,core*(.26+.74*fuel)*zLight);
      if (zLight<.999 && y>.415) {
        float v=y-.423;
        float a=x-.013-sin(6.3*v-2.3*t)*(.017+.133*v)-v*.146*uPose.z;
        float smoke=gauss(a,.018+.08*v)+.56*gauss(a-.14*v*sin(t+4.*v),.023+.066*v);
        c+=nickel*.19*smoke*(1.-zLight)*exp(-1.17*v)*smoothstep(0.,.03,v);
      }
      c+=grainPixel*.027;
      gl_FragColor=vec4(c,alpha);
    }
  `;

  stage.innerHTML=`
    <style>
      .vv-set,.vv-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .vv-set{touch-action:pan-y pinch-zoom;isolation:isolate;overflow:hidden;color:var(--ink)}
      .vv-set :is(button,a){pointer-events:auto;text-decoration:none}
      .vv-set :is(h1,p){padding:0;margin:0}
      .vv-set [hidden]{display:none}
      .vv-prop{position:absolute;top:0;left:0;width:100%;height:100%}
      .vv-slide{position:absolute;top:40%;left:0;width:100%;height:80%;filter:grayscale(1) sepia(.44) contrast(1.08)}
      .vv-hit,.vv-wick{display:block;position:absolute;pointer-events:auto;background:none;color:inherit}
      .vv-hit{left:1%;width:98%;height:71%;top:45%;border-radius:8%}
      .vv-wick{left:35%;top:-31%;width:30%;height:66%}
      .vv-wick span{position:absolute;top:51%;left:106%;font:500 14px/1.2 var(--sans);
        color:#f7e6ce;white-space:nowrap;opacity:0;transform:translateX(-7px);transition:.35s}
      .vv-wick:is(:focus-visible,:hover) span,.vv-wick[aria-pressed="true"] span{opacity:1;transform:none}
      .vv-home{position:absolute;inset:0;text-align:center;will-change:opacity}
      .vv-home h1{position:absolute;top:52%;transform:translateY(-50%);width:100%;
        font:normal min(10.2vw,19dvh)/.92 var(--serif);letter-spacing:.065em;
        text-transform:uppercase;color:#f5eddf;display:flex;justify-content:space-between;
        text-shadow:0 1px 22px #1006015e}
      .vv-home h1 span{display:inline-block;width:38%;text-indent:.065em}
      .vv-home h1 span+span{width:39%}
      .vv-home p{position:absolute;left:50%;top:84%;white-space:nowrap;transform:translate(-50%,-50%);
        font:400 clamp(16px,1.25vw,22px)/1.4 var(--sans);letter-spacing:-.012em;color:#f4eddf;text-shadow:0 1px 8px #000}
      .vv-say{position:absolute;top:50%;left:7.7%;width:40%;will-change:transform,opacity}
      .vv-set .vv-label{font:500 clamp(14px,1.15vw,18px)/1.2 var(--sans);letter-spacing:.019em;color:#daccb6}
      .vv-set .vv-say h1{font:400 min(10vw,16dvh)/.92 var(--serif);letter-spacing:-.014em;
        margin:.18em 0 .24em -.025em}
      .vv-say .vv-body{font:normal clamp(16px,1.32vw,22px)/1.45 var(--sans);
        color:#e5dfd5;max-width:35ch;text-wrap:pretty}
      .vv-say a{display:inline-flex;position:relative;align-items:center;min-height:42px;
        margin-top:clamp(16px,3vh,42px);font:500 clamp(16px,1.25vw,21px)/1.3 var(--sans)}
      .vv-home a{display:inline-block;position:relative}
      .vv-set :is(.vv-home,.vv-say) a:after{content:"";height:1px;width:100%;background:
        linear-gradient(90deg,#febe73 50%,#f1e8d998 50%) 100% 0 / 205% 100%;position:absolute;bottom:.28em;left:0;
        transition:background-position .55s cubic-bezier(.2,.9,.3,1)}
      .vv-set .vv-home a:after{bottom:-.09em}
      .vv-set :is(.vv-home,.vv-say) a:is(:hover,:focus-visible):after{background-position:0 0}
      @media(max-aspect-ratio:11/10),(max-width:660px) and (min-height:540px) {
        .vv-home h1{top:17.7%;font-size:min(17.2vw,11dvh);justify-content:center;gap:.26em;letter-spacing:.057em}
        .vv-home h1 span,.vv-home h1 span+span{width:auto;text-indent:0}
        .vv-home p{top:86%;font-size:clamp(15px,3.89vw,20px)}
        .vv-say{top:auto;bottom:clamp(77px,10.8dvh,140px);left:7.5%;width:85%}
        .vv-set .vv-say h1{font-size:min(18vw,9.4dvh);margin:.14em 0 .19em;line-height:1.02}
        .vv-set .vv-say[data-i="1"] h1{font-size:min(14.7vw,8.8dvh)}
        .vv-say .vv-body{font-size:clamp(16px,2.2dvh,21px);max-width:41ch;line-height:1.38}
        .vv-say a{margin-top:1.6dvh}
      }
      @media(max-height:680px) and (max-aspect-ratio:11/10) {
        .vv-say{bottom:64px}
        .vv-say a{margin-top:5px}
        .vv-set .vv-say h1{font-size:min(16vw,8dvh)}
        .vv-set .vv-say[data-i="1"] h1{font-size:min(14.5vw,8dvh)}
        .vv-home p{top:83.4%}
        .vv-say .vv-body{line-height:1.29}
        .vv-home h1{top:18.5%}
      }
      @media(max-height:525px) and (min-aspect-ratio:11/10) {
        .vv-home p{top:71%;left:19.3%;font-size:14px;white-space:normal;width:29%;text-wrap:balance}
        .vv-set .vv-say h1{font-size:min(8vw,12dvh);margin:.12em 0}
        .vv-set .vv-say[data-i="1"] h1{font-size:min(7.4vw,10dvh)}
        .vv-say .vv-body{font-size:15px;line-height:1.29}
        .vv-say{left:6%;width:44%}
        .vv-set .vv-label{font-size:13px}
        .vv-say a{margin-top:4px;min-height:34px}
      }
    </style>
    <div class="vv-set">
      <canvas class="vv-layer vv-back" hidden></canvas>
      <div class="vv-prop vv-tray"><canvas class="vv-slide" aria-hidden="true"></canvas></div>
      <canvas class="vv-layer vv-gl" role="img" aria-label="A candle lantern cut with the skylines of Toronto and San Francisco, flying the Bangladesh and Canada flags"></canvas>
      <div class="vv-prop vv-controls">
        <button class="vv-wick" aria-label="Blow out the candle" aria-pressed="false"><span>Blow out</span></button>
        <a class="vv-hit" href="#cities" aria-label="Explore both cities"></a>
      </div>
      <div class="vv-home">
        <h1><span>Abeer</span> <span>Das</span></h1>
        <p>Product engineer at <a href="#work">Theory Ventures</a></p>
      </div>
      <article class="vv-say" hidden>
        <p class="vv-label"></p><h1></h1><p class="vv-body"></p><a></a>
      </article>
    </div>`;

  const get=name=>stage.querySelector(name);
  const hero=get('.vv-home'), article=get('.vv-say');
  const label=get('.vv-label'), heading=get('.vv-say h1'), body=get('.vv-body'), go=get('.vv-say a');
  const prop=get('.vv-tray'), controls=get('.vv-controls'), film=get('.vv-slide');
  const wick=get('.vv-wick'), tooltip=get('.vv-wick span'), hotspot=get('.vv-hit');
  const layer=get('.vv-gl'), backup=get('.vv-back');
  const smallMedia=matchMedia('(max-aspect-ratio:11/10), (max-width:660px) and (min-height:540px)');
  const silhouette=stencil();

  function projector(gl) {
    const program=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'aUV');
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    gl.enableVertexAttribArray(pos);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,silhouette);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(gl.getUniformLocation(program,'uStencil'),0);
    const pose=gl.getUniformLocation(program,'uPose'),lens=gl.getUniformLocation(program,'uLens');
    const slide=gl.getUniformLocation(program,'uFilm');
    return ({time,p,mx,my,w,h,r,x,y,light,amount,roll,k})=>{
      gl.viewport(0,0,layer.width,layer.height);
      gl.uniform4f(pose,time,p,mx,my);
      gl.uniform4f(lens,w/h,r,x,y);
      gl.uniform4f(slide,light,amount,roll,k);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    };
  }

  // An illustrated lantern uses the same skyline plate in browsers where the
  // driver disallows WebGL. It retains the photo projection and wick switch.
  function illustrated({time,p,mx,k,light,r,x,y,w,h}) {
    const ctx=backup.getContext('2d');
    const radius=h*r;
    const scale=backup.width/w;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.fillStyle='#090908';ctx.fillRect(0,0,w,h);
    ctx.translate(w*.5+x*h,h*.5-y*h); ctx.scale(radius,radius);
    function ellipse(cx,cy,rx,ry,fill) {
      ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();
    }
    const aura=ctx.createRadialGradient(0,-.83,.05,0,-.83,2.1);
    aura.addColorStop(0,'rgba(252,146,48,'+(.51*light)+')');
    aura.addColorStop(1,'rgba(167,69,7,0)');
    ctx.fillStyle=aura;ctx.fillRect(-3,-4,6,6);
    const chrome=ctx.createLinearGradient(-1,0,1,0);
    ['#101112','#777268','#fbefdb','#4f4134','#151515','#585652','#10100e','#a9967b','#eee4cd','#121212']
      .forEach((c,i)=>chrome.addColorStop(i/9,c));
    ellipse(0,1.36,1,k,chrome);
    ctx.fillStyle=chrome;ctx.fillRect(-1,-.24,2,1.6);
    const spin=p*Math.PI/3+mx*.18+.033*Math.sin(.29*time);
    const shade=ctx.createLinearGradient(0,-.26,0,1.3);
    shade.addColorStop(0,'#fff4b9');shade.addColorStop(.82,'#dd7933');shade.addColorStop(1,'#241b11');
    for(let j=0;j<360;j++) {
      const u=j/180-1, a=Math.asin(u), arc=k*Math.cos(a);
      const tex=((.5+(a+spin)/(2*Math.PI))%1+1)%1*silhouette.width;
      ctx.globalAlpha=.77;
      ctx.fillStyle=shade;
      ctx.fillRect(u,arc-.145,1/180+.002,1.37);
      ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.99;
      ctx.drawImage(silhouette,tex,0,1,silhouette.height,u,arc-.145,.0068,1.37);
      ctx.globalCompositeOperation='source-over';
    }
    ctx.globalAlpha=1;
    ellipse(0,-.24,1,k,chrome);
    ellipse(0,-.24,.944,k*.94,light>.5?'#edb86e':'#403d36');
    ctx.fillStyle='#141414';ctx.fillRect(-.014,-.48,.028,.24);
    if(light<1) {
      ctx.fillStyle='rgba(8,9,11,'+(.64*(1-light))+')';
      ctx.fillRect(-1,-.41,2,1.93);
    }
    const dx=.063*Math.sin(time*3)+.18*mx;
    ctx.globalAlpha=light;
    const glow=ctx.createRadialGradient(0,-.84,.04,0,-.84,.47);
    glow.addColorStop(0,'#ffffd2');glow.addColorStop(.51,'#ffc347');glow.addColorStop(1,'#fc7728');
    ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(0,-.365);
    ctx.bezierCurveTo(-.254,-.483,-.139+dx,-1.12,dx,-1.49);
    ctx.bezierCurveTo(.101+dx,-1.1,.26,-.483,0,-.365);ctx.fill();ctx.globalAlpha=1;
  }
  let drawLantern;
  function prepare() {
    const gl=layer.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
    if(gl && gl.getParameter(gl.MAX_TEXTURE_SIZE)>=silhouette.width) {
      try { drawLantern=projector(gl); }
      catch(error) { console.warn('Votive switched to its illustrated lantern.',error); }
    }
    if(!drawLantern) drawLantern=illustrated;
    backup.hidden=drawLantern!==illustrated;
    layer.hidden=!backup.hidden;
  }
  prepare();
  layer.addEventListener('webglcontextlost',e=>{
    e.preventDefault();drawLantern=illustrated;
    backup.hidden=false;layer.hidden=true;
    if (lastFrame) draw(lastFrame);
  });
  layer.addEventListener('webglcontextrestored',()=>{
    prepare();if(lastFrame) draw(lastFrame);
  });

  let active=-1, lastFrame=null, snuffed=false, light=1, motion=0;
  const stills=chapters.map((chapter,i)=>{
    if (i===0 || i===6) return null;
    const image=new Image();
    image.onload=()=>{if(stage.isConnected && lastFrame?.reduced) draw(lastFrame);};
    image.src=chapter.image;
    return image;
  });
  wick.addEventListener('click',()=>{
    snuffed=!snuffed;
    wick.setAttribute('aria-pressed',String(snuffed));
    wick.setAttribute('aria-label',snuffed?'Relight the candle':'Blow out the candle');
    tooltip.textContent=snuffed?'Relight':'Blow out';
    if (lastFrame?.reduced) draw(lastFrame);
  });
  function select(i) {
    const c=chapters[i];
    active=i;
    hero.hidden=i!==0;
    article.hidden=i===0;
    article.dataset.i=String(i);
    heading.textContent=c.title;
    body.textContent=c.body;
    label.textContent=c.label;
    label.hidden=i===6;
    go.textContent=i===6?api.email||c.cta:c.cta;
    go.href=c.href;
    const cities=i===0||i===6;
    hotspot.href=cities?'#cities':c.href;
    hotspot.title=cities?'Explore the two skylines':c.cta;
    hotspot.setAttribute('aria-label',hotspot.title);
    layer.setAttribute('aria-label',cities?'A candle lantern showing Toronto and San Francisco with the flags of Bangladesh and Canada':
      'A backlit photograph for '+c.title+' on the lantern');
  }

  // The local image lives in a separate 2D layer. Its cylindrical projection
  // uses the same camera elevation, aperture and angle as the shader, so the
  // photographic slide still works from an offline, local file.
  const context=film.getContext('2d');
  let previousProjection='';
  function projectImage(image,diameter,roll,k,index) {
    const width=Math.max(2,Math.min(1280,Math.round(diameter)));
    const key=[index,width,Math.round(roll*1000),Math.round(k*1800),drawLantern===illustrated].join(':');
    if (key===previousProjection) return;
    previousProjection=key;
    if (film.width!==width) {
      film.width=width;
      film.height=Math.round(width*.80);
    }
    context.clearRect(0,0,film.width,film.height);
    const height=film.height;
    const step=Math.max(1,Math.floor(width/264));
    const shift=drawLantern===illustrated?0:.019;
    for (let x=0;x<width;x+=step) {
      const u=(x+.5*step)/width*2-1;
      if (Math.abs(u)>=1) continue;
      const theta=Math.asin(u)+roll;
      if(Math.abs(theta)>1.07+shift) continue;
      const px=(theta/(1.07+shift)+1)*.5;
      const z=Math.sqrt(1-u*u);
      const dx=step/width/(1.07+shift)/Math.max(.16,z);
      const top=(.103+k*z-shift)/1.6;
      const sx=Math.max(0,px-dx*.5)*image.naturalWidth;
      const sw=Math.min(image.naturalWidth-sx,dx*image.naturalWidth);
      if(sw<=0)continue;
      context.drawImage(image,sx,0,sw,image.naturalHeight,x,top*height,step+.5,(1.186+shift*2)*height/1.6);
    }
  }

  const ease=value=>{const v=Math.max(0,Math.min(1,value));return v*v*(3-2*v);};
  let lastSize='',copyHeight=0, cameraR=0, cameraY=0;
  function draw(frame) {
    let {time,w,h,dpr,p,mx,my,reduced}=frame;
    if (w<=0 || h<=0) return;
    if(reduced){time=mx=my=0;p=Math.round(p);}
    const dt=Math.max(.001,time-(lastFrame?.time??time));
    const speed=Math.abs(p-(lastFrame?.p??p))/dt;
    motion=reduced?0:Math.max(motion*Math.exp(-dt*5),Math.min(1,speed*2.5));
    lastFrame=frame;
    const i=Math.round(p);
    const changed=active!==i;
    if (changed) select(i);
    const size=w+':'+h+':'+dpr;
    const small=smallMedia.matches;
    const resized=size!==lastSize;
    if (resized || changed || (small&&reduced)) {
      const quality=Math.min(dpr,Math.sqrt(2350000/(w*h)),4096/w,4096/h);
      if(resized) {
        layer.width=backup.width=Math.round(w*quality);
        layer.height=backup.height=Math.round(h*quality);
      }
      copyHeight=article.offsetHeight;
      lastSize=size;
    }
    const delta=p-i;
    const transition=ease((Math.abs(delta)-.12)/.38)*motion;
    const wheel=delta*motion;
    const flick=ease((Math.abs(delta)-.30)/.195)*motion;
    const shown=stills[i]?.naturalWidth>0;
    const amount=shown?1-flick:0;
    // Come to rest on an aligned slide even when the scroll stops between two detents.
    p=i+wheel;
    const turn=ease((p-.06)/.90), phase=ease(Math.min(p,6-p));
    const ratio=w/h;
    const compact=h<510;
    const heroR=small ? Math.min(.17,.344*ratio) : Math.min(compact ? .174 : .204,.151*ratio);
    const pagesR=Math.min(compact ? .191 : .242,.213*ratio);
    let x=turn*ratio*.236;
    let r=heroR+(pagesR-heroR)*turn+.015*phase+.049*transition;
    let y=(1-turn)*.027+.007*turn;
    if (small) {
      const margin=h<681 ? 64 : Math.min(140,Math.max(77,h*.108));
      const limit=h-margin-(i?copyHeight:Math.min(260,h*.345))-12;
      const header=w<621?63:77;
      const interior=Math.max(.069,Math.min(.15,.328*ratio,(limit-header)/(3.25*h)));
      x=0;
      const kinematic=resized||reduced ? 1 : 1-Math.exp(-dt*17);
      const nextY=-.056+(.556-(limit+header)/(2*h))*turn;
      const nextR=heroR+(interior-heroR)*turn+.013*transition;
      cameraY+=(nextY-cameraY)*kinematic;
      cameraR+=(nextR-cameraR)*kinematic;
      y=cameraY;
      r=cameraR;
    }
    const k=.166+.033*my+.014*Math.sin(p*2.16);
    const target=snuffed?0:1;
    light=reduced?target:target+(light-target)*Math.exp(-dt*(snuffed?7:5));
    if(Math.abs(light-target)<.001) light=target;
    const roll=wheel*2.41;
    const dia=2*r*h;
    const place='translate3d('+(w*.5+(x-r)*h)+'px,'+((.5-y-r)*h)+'px,0)';
    for(const element of [prop,controls]) {
      element.style.width=element.style.height=dia+'px';
      element.style.transform=place;
    }
    hero.style.opacity=String(1-transition);
    article.style.transform='translateY('+(small?0:-50)+'%) translateY('+(-Math.sign(delta)*4*transition)+'vh)';
    article.style.opacity=String(1-.95*transition);
    film.hidden=amount<.001;
    if(!film.hidden) {
      film.style.opacity=drawLantern===illustrated?String(.85*amount):'1';
      projectImage(stills[i],dia*dpr,roll,k,i);
    }
    drawLantern({time,p,mx,my,w,h,r,x,y,light,amount,roll,k});
  }
  if(document.fonts)document.fonts.ready.then(()=>{
    lastSize='';
    if(stage.isConnected && lastFrame?.reduced) draw(lastFrame);
  });
  return draw;
};
