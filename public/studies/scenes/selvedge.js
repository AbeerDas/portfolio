/* Selvedge · A continuous length of silk carries two flags in its hem. */
window.studyArt.selvedge = function drawSelvedge(api) {
  const {stage, chapters, photos} = api;
  const root = document.documentElement;
  root.style.setProperty('--bg', '#080909');
  root.style.setProperty('--ink', '#f5f3ec');
  root.style.setProperty('--accent', '#e96254');
  document.body.style.backgroundColor = '#080909';

  // The cloth is parameterised by its warp and weft. Rotation of each cross
  // section, a gathered waist and compressed arcs produce true overlapping
  // folds. Finite differences on the mesh carry the fibre axes into lighting.
  const vertex = `
    precision highp float;
    attribute vec2 aUV;
    uniform vec4 uPose;   // seconds, scroll, horizontal and vertical pointer
    uniform vec4 uLens;   // aspect, scale, screen centre x/y in viewport heights
    varying vec3 vPoint, vWarp, vWeft;
    varying vec2 vUV;
    varying float vDepth;
    mat2 turn(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c, s, -s, c);
    }
    vec3 surface(vec2 uv) {
      float u = uv.x, v = uv.y;
      float p = uPose.y;
      float t = uPose.x * .48 + p * 2.4;
      float along = v + .13 * sin(.68*t) + .052*uPose.w;
      float pinch = exp(-9.0 * along*along);
      float a = u + .035*sin(9.0*u + v*3.5 - t*.6) + .014*sin(7.0*v + 11.0*u + t*.6);
      float arc = a*13.3 + 2.7*v + .82*sin(4.8*v - t*.77) - .63*sin(t*.72);
      float pleat = a*32.2 - 4.8*v + 1.35*sin(4.0*v + t*.77) - t*.55;
      float fine = a*67.2 + 2.5*sin(4.5*u + 5.4*v - t*.66);
      vec2 backing = (uv-vec2(.424,.186))/vec2(.211,.319);
      float tab = 1.-.94*exp(-dot(backing,backing));
      float ripple = .089*sin(5.9*u - 1.35*v + .24*t) +
                     (.108*sin(arc) + (.026+.018*pinch)*sin(pleat) + .004*sin(fine))*tab;
      float x = (u-.5)*(1.01-.28*pinch) + .006*sin(pleat+.94)*pinch + .012*cos(arc);
      float y = v + .014*sin(7.25*u - 1.6*v + t*.51);
      float z = ripple + .045*sin(2.4*t*.37 - v*5.6);
      vec2 fold = turn(.50*sin(.83*t + v*2.6) + .75*along + .18*uPose.z) * vec2(x,z);
      x = fold.x + .112*sin(4.5*v - .61*t) - .068*v;
      z = fold.y + .105*cos(4.8*v + t*.64) + .045*uPose.w;
      float angle = -.50 + .11*sin(t*.57) + .35*sin(3.141593*p) + .064*uPose.z;
      vec2 cloth = turn(angle) * vec2(x,y);
      return vec3(cloth * uLens.y, z * min(1.1,uLens.y));
    }
    void main() {
      vec3 pt = surface(aUV);
      vWeft = normalize(surface(aUV + vec2(.0005,0.)) - pt);
      vWarp = normalize(surface(aUV + vec2(0.,.0005)) - pt);
      vPoint = pt;
      vUV = aUV;
      vDepth = .5 + .5*sin(aUV.x*13.3 + aUV.y*2.7);
      float depth = 1.0 - pt.z*.46;
      gl_Position = vec4((pt.xy + uLens.zw * depth) * vec2(2./uLens.x, 2.), -pt.z, depth);
    }
  `;

  const fragment = `
    precision highp float;
    uniform vec4 uPose;
    uniform sampler2D uWeave;
    varying vec3 vPoint, vWarp, vWeft;
    varying vec2 vUV;
    varying float vDepth;
    float grain(vec2 xy) {
      vec3 p = fract(vec3(xy.xyx)*vec3(.1031,.1030,.0973));
      p += dot(p, p.yzx + 33.33);
      return fract((p.x+p.y)*p.z);
    }
    float beam(float val, float dist, float width) {
      float x = (val-dist)/width;
      return exp(-x*x);
    }
    void main() {
      vec3 view = normalize(vec3(0.,0.,2.17) - vPoint);
      vec3 along = normalize(vWarp);
      vec3 normal = normalize(cross(vWeft, along));
      if(dot(normal,view)<0.) normal = -normal;
      vec3 r = reflect(-view,normal);
      float edge = max(0.,1.0 - abs(dot(normal, view)));
      float t = uPose.x * .26;
      vec3 light = normalize(vec3(-.65 + .27*uPose.z, .88+.16*uPose.w, .32));
      float n = dot(normal,light);
      float diffuse = smoothstep(-.27,1.,n);
      float sky = max(0.,r.y*.55 - r.x*.72 + r.z*.24);
      float panel = beam(dot(r,normalize(vec3(.6,.71,.2))), .04, .28) *
                    smoothstep(-.55,.32,r.y-r.x);
      float strip = beam(r.x + .29*r.y, .66, .15) * smoothstep(-.45,.56,r.z-r.y);
      float gloss = pow(max(0.,dot(normal,normalize(light+view))),17.);
      float fibre = beam(dot(along, normalize(light + view)),0.,.2);
      float scatter = ( .26 + .74*diffuse ) * fibre;
      float occ = .92 + .08*vDepth;
      float lit = .024 + .39*diffuse + .14*sky*sky + .25*gloss +
                  .21*panel + .20*strip + .35*scatter + .20*pow(edge,3.);
      lit *= occ * smoothstep(-.65,.12,vPoint.z+.17);
      vec3 tint = mix(vec3(.82,.87,.91), vec3(1.,.992,.944),
                      .47+.48*sin(3.4*r.y + .6 + t*.16));
      vec3 silver = tint * lit;
      float u = vUV.x, v = vUV.y;
      float hem = min(u,1.-u);
      float thread = .5+.5*cos(1063.*u + 1.4*sin(94.*v));
      float warp = .5+.5*sin(1193.*v);
      float grainValue = grain(gl_FragCoord.xy) - .5;
      float stitching = .32+.68*smoothstep(-.4,.56,sin(604.*v));
      silver *= 1.0 + .068*(thread-.5) + .023*(warp-.5);
      silver *= 1.0 - .48*beam(hem,.012,.0017) - .39*beam(hem,.041,.0017);
      silver += vec3(.37)*stitching*(beam(hem,.014,.0015)+beam(hem,.043,.0013));
      vec3 cinnabar = vec3(.85,.135,.098);
      vec3 bottle = vec3(.024,.39,.268);
      vec3 yarn = mix(bottle,cinnabar, step(.5,u));
      float welt = smoothstep(.015,.017,hem)*(1.-smoothstep(.027,.029,hem)) +
                   .70*beam(hem,.0345,.0015);
      silver = mix(silver,yarn*(.29+1.15*lit) + vec3(.12*gloss), welt);
      // A pair of jacquard flags woven into the silk itself.
      vec2 label = (vUV - vec2(.424,.186)) / vec2(.232,.052) + .5;
      if(min(label.x,label.y)>0. && max(label.x,label.y)<1.) {
        vec4 badge = texture2D(uWeave, label);
        silver = mix(silver,badge.rgb*(.44+.68*lit) + .11*gloss, badge.a);
      }
      silver += (.035 + .037*min(1.,lit))*grainValue;
      gl_FragColor = vec4(silver,1.);
    }
  `;

  stage.innerHTML = `
    <style>
      .sv-set{position:absolute;inset:0;isolation:isolate;overflow:hidden;
        background:radial-gradient(ellipse at 79% 44%,#212322 0,#0b0c0c 53%,var(--bg) 82%);
        touch-action:pan-y pinch-zoom}
      .sv-set :is(p,h1){padding:0;margin:0}
      .sv-silk,.sv-shade,.sv-veil{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .sv-shade{background:linear-gradient(90deg,#080909ec 1%,#080909e3 24%,#08090984 40%,transparent 58%)}
      .sv-veil{background:linear-gradient(180deg,#080909cd 0%,#08090980 6%,transparent 18%,transparent 82%,#080909aa 95%,#080909de 100%)}
      .sv-words{position:absolute;left:7.4%;top:50%;width:41%;color:var(--ink);
        overflow:visible;transform-origin:left center;will-change:transform,opacity}
      .sv-set .sv-words h1{font:400 min(10.65vw,16.3dvh)/.9 var(--serif);letter-spacing:-.012em;
        margin:.19em 0 .24em -.028em}
      .sv-set .sv-words[data-i="0"] h1{margin:0 0 .144em -.035em;font-size:min(19.8vw,31.3dvh);line-height:.805;letter-spacing:-.018em}
      .sv-words[data-i="0"] h1 span{display:block;padding-left:.49em}
      .sv-label{font:500 clamp(14px,1.14vw,18px)/1.2 var(--sans);letter-spacing:.005em;color:#e0e0db}
      .sv-set .sv-body{font:400 clamp(16px,1.32vw,23px)/1.45 var(--sans);letter-spacing:-.012em;
        max-width:min(34ch,88%);text-wrap:pretty;color:#d3d3ce}
      .sv-set .sv-words[data-i="0"] .sv-body{font-size:clamp(17px,1.42vw,25px);color:#f1f1ec}
      .sv-set .sv-body a{position:relative;display:inline-block}
      .sv-set .sv-body a:hover,.sv-act:hover{color:white}
      .sv-act{font:500 clamp(16px,1.21vw,22px)/1.3 var(--sans);position:relative;min-height:42px;
        display:inline-flex;align-items:center;margin-top:clamp(14px,3dvh,40px);outline-offset:6px}
      .sv-act::after,.sv-body a::after{content:"";position:absolute;bottom:4px;left:0;right:0;height:1px;
        background:linear-gradient(90deg,#28956d 0 23%,#eedfd7 23% 27%,#f05442 27% 50%,#e2e2dc 50%);
        background-size:201% 100%;background-position:100% 0;transition:background-position .58s cubic-bezier(.23,.8,.32,1)}
      .sv-set .sv-body a::after{bottom:-1px;opacity:.76}
      .sv-act:is(:hover,:focus-visible)::after,.sv-body a:is(:hover,:focus-visible)::after{background-position:0 0}
      .sv-set [hidden]{display:none}
      .sv-print{position:absolute;left:72.6%;top:50%;width:min(46vw,88dvh);
        aspect-ratio:1.28;display:block;filter:drop-shadow(0 2.4vh 2.3vh #0008);
        will-change:opacity,transform;transform-origin:50% 50%;perspective:1000px}
      .sv-print canvas{width:100%;height:100%;display:block;filter:saturate(.1) contrast(1.05);
        transition:filter .75s;pointer-events:none}
      .sv-print:is(:hover,:focus-visible) canvas{filter:saturate(.79) contrast(1.04)}
      .sv-print[data-i="3"] canvas,.sv-print[data-i="4"] canvas{filter:grayscale(1)}
      .sv-print[data-i="4"]{width:min(37vw,74dvh)}
      .sv-print[data-i="5"] canvas{filter:saturate(.63)}
      .sv-still{position:absolute;left:50%;top:50%;width:71%;height:200%;overflow:visible;transform-origin:center}
      @media (min-aspect-ratio:2/1) {
        .sv-set .sv-words[data-i="0"] h1{font-size:31dvh}
        .sv-set .sv-body{font-size:clamp(16px,2.8dvh,22px)}
        .sv-act{margin-top:10px}
      }
      @media (max-aspect-ratio:1/1), (max-width:640px) and (min-height:540px) {
        .sv-set{background:radial-gradient(ellipse at 60% 21%,#252826,var(--bg) 71%)}
        .sv-shade{background:linear-gradient(0deg,#080909 8%,#080909ec 23%,#080909a8 45%,transparent 66%)}
        .sv-words{left:7.5%;width:85%;top:auto;bottom:calc(7dvh + 52px);transform-origin:left bottom}
        .sv-set .sv-words[data-i="0"] h1{font-size:min(38vw,21dvh);line-height:.83;margin-bottom:.2em}
        .sv-set .sv-words h1{font-size:min(18vw,9.6dvh);margin:.13em 0 .25em -.025em}
        .sv-set .sv-words[data-i="1"] h1{font-size:min(13.5vw,8.8dvh);line-height:.99}
        .sv-set .sv-body{font-size:clamp(16px,2dvh,20px);max-width:38ch;line-height:1.38}
        .sv-set .sv-words[data-i="0"] .sv-body{font-size:clamp(16px,4vw,20px)}
        .sv-label{font-size:14px}
        .sv-act{margin-top:1.7dvh}
        .sv-set .sv-print{left:50%;top:29.5%;width:min(83vw,48dvh)}
        .sv-still{width:138%;top:39%}
      }
      @media (max-height:690px) and (max-aspect-ratio:1/1) {
        .sv-set .sv-words{bottom:68px}
        .sv-set .sv-print{top:27%;width:min(70vw,39dvh)}
        .sv-set .sv-words h1{font-size:min(15vw,8.5dvh)}
        .sv-act{margin-top:6px}
      }
      @media (max-height:546px) and (min-aspect-ratio:1/1) {
        .sv-set .sv-words{left:5%;width:44%}
        .sv-set .sv-words h1{font-size:min(7.6vw,12dvh);margin:.08em 0 .18em}
        .sv-set .sv-words[data-i="0"] h1{font-size:min(16.2vw,25dvh)}
        .sv-set .sv-words[data-i="1"] h1{font-size:min(6.65vw,11dvh)}
        .sv-label{font-size:13px}
        .sv-set .sv-body{font-size:15px;line-height:1.29;max-width:100%}
        .sv-act{font-size:15px;margin-top:5px;min-height:33px}
        .sv-set .sv-print{width:min(43vw,80dvh)}
      }
    </style>
    <div class="sv-set">
      <canvas class="sv-silk" role="img" aria-label="Woven silver silk carrying the flags of Bangladesh and Canada"></canvas>
      <div class="sv-shade"></div>
      <div class="sv-words">
        <p class="sv-label"></p>
        <h1></h1>
        <p class="sv-body"></p>
        <a class="sv-act"></a>
      </div>
      <a class="sv-print" tabindex="-1" aria-hidden="true" hidden><canvas></canvas></a>
      <div class="sv-veil"></div>
    </div>`;
  const get = name => stage.querySelector(name);
  const silk = get('.sv-silk');
  const copy = get('.sv-words');
  const shade = get('.sv-shade');
  const label = get('.sv-label');
  const title = get('.sv-words h1');
  const body = get('.sv-body');
  const action = get('.sv-act');
  const print = get('.sv-print');
  const paper = get('.sv-print canvas');
  const ink = paper.getContext('2d');
  const portrait = matchMedia('(max-aspect-ratio:1/1), (max-width:640px) and (min-height:540px)');

  // Both flags share a single texture atlas. Their colours pass through the
  // same lighting, yarn and projection as the rest of the length of cloth.
  function badge() {
    const tile = document.createElement('canvas');
    tile.width = 512; tile.height = 128;
    const ctx = tile.getContext('2d');
    ctx.fillStyle = '#007052';
    ctx.fillRect(2,4,200,120);
    ctx.fillStyle = '#f03b43';
    ctx.beginPath(); ctx.arc(92,64,40,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#d62720';
    ctx.fillRect(270,4,240,120);
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(330,4,120,120);
    ctx.translate(390,64); ctx.scale(3.18,3.18);
    ctx.fillStyle = '#d62720';
    ctx.fill(new Path2D('M0-15L3-9 6-11 5-2 10-6 11-3 15-4 13 1 15 2 7 8 8 11 1 10 1 15 -1 15 -1 10 -8 11 -7 8 -15 2 -13 1 -15-4 -11-3 -10-6 -5-2 -6-11 -3-9Z'));
    return tile;
  }

  function loom(gl, tile) {
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    const cols=224, rows=180;
    const grid=new Float32Array((cols+1)*(rows+1)*2);
    const indices=new Uint16Array(cols*rows*6);
    let n=0;
    for (let j=0; j<=rows; j++) {
      for (let i=0; i<=cols; i++) {
        const k=j*(cols+1)+i;
        grid[2*k]=i/cols;
        grid[2*k+1]=(j/rows-.5)*3;
        if (i<cols && j<rows) {
          indices[n++]=k; indices[n++]=k+1; indices[n++]=k+cols+1;
          indices[n++]=k+1; indices[n++]=k+cols+2; indices[n++]=k+cols+1;
        }
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,grid,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    const location = gl.getAttribLocation(program,'aUV');
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(gl.getUniformLocation(program,'uWeave'),0);
    gl.enable(gl.DEPTH_TEST);
    const pose=gl.getUniformLocation(program,'uPose');
    const lens=gl.getUniformLocation(program,'uLens');
    return (time,p,mx,my,ratio,zoom,x,y) => {
      gl.viewport(0,0,silk.width,silk.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pose,time,p,mx,my);
      gl.uniform4f(lens,ratio,zoom,x,y);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
  }

  const tile = badge();
  function getLoom() {
    const gl = silk.getContext('webgl', {alpha:true, antialias:true, powerPreference:'low-power'});
    if (!gl) return null;
    try { return loom(gl,tile); }
    catch (error) { console.warn('Selvedge switched to its illustrated fabric.',error); return null; }
  }
  let render = getLoom();
  let still;
  // An illustration drawn from the same palette remains available when GPU
  // acceleration is disabled, and while the browser restores a lost context.
  function illustration() {
    if (!still) {
      silk.insertAdjacentHTML('afterend',`
        <svg class="sv-still" viewBox="0 0 600 1200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sv-warp" x1="0" x2="1" y1=".34" y2=".66">
              <stop stop-color="#1f2423"/><stop offset=".21" stop-color="#fbf8ef"/>
              <stop offset=".29" stop-color="#555958"/><stop offset=".37" stop-color="#0a0c0c"/>
              <stop offset=".56" stop-color="#bfc6c5"/><stop offset=".64" stop-color="#3a3e3e"/>
              <stop offset=".69" stop-color="#070808"/><stop offset=".82" stop-color="#ccc9be"/>
              <stop offset="1" stop-color="#191d1c"/>
            </linearGradient>
            <linearGradient id="sv-weft" x1="0" x2=".8" y1=".26" y2=".74">
              <stop stop-color="#111413"/><stop offset=".39" stop-color="#4b5154"/>
              <stop offset=".55" stop-color="#f0eee7"/><stop offset=".71" stop-color="#35393a"/>
              <stop offset=".83" stop-color="#070808"/><stop offset="1" stop-color="#f1f1e5"/>
            </linearGradient>
          </defs>
          <path fill="url(#sv-warp)" d="M186-20C238 380 30 390 45 648S114 874-30 1205H459C313 952 557 699 527 485S411 135 587-20Z"/>
          <path fill="none" stroke="#086548" stroke-width="5" d="M200-20C250 380 41 390 56 648S126 874-18 1205"/>
          <path fill="url(#sv-weft)" d="M587-20C317 205 625 450 257 639C155 687 187 854 101 991C474 690 625 643 538 342Q518 112 587-20Z"/>
          <path fill="none" stroke="#d73935" stroke-width="5" d="M588-20Q505 128 535 346C611 650 462 695 106 982"/>
          <image href="${tile.toDataURL()}" x="246" y="439" width="124" height="31"/>
        </svg>`);
      still = get('.sv-still');
    }
    still.hidden=false;
    still.style.display='block';
    silk.style.visibility='hidden';
  }
  if (!render) illustration();
  silk.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    render=null;
    illustration();
  });
  silk.addEventListener('webglcontextrestored',()=>{
    render=getLoom();
    if (render) {
      still.style.display='none';
      silk.style.visibility='';
      if (lastFrame) draw(lastFrame);
    }
  });

  let active=-1, lastFrame=null;
  function switchChapter(i) {
    const item=chapters[i];
    active=i;
    copy.dataset.i=print.dataset.i=String(i);
    print.hidden=i===0 || i===6;
    print.href=action.href=item.href;
    action.textContent=i===6 ? api.email || item.cta : item.cta;
    action.hidden=i===0;
    label.textContent=item.label;
    label.hidden=i===0 || i===6;
    title.textContent=item.title;
    body.textContent=item.body;
    if (i===0) {
      title.innerHTML='Abeer <span>Das</span>';
      body.innerHTML='Product engineer at <a href="#work">Theory Ventures</a>';
    }
  }

  // The prints bend in narrow, contiguous sections. The source pixels stay
  // entirely in the 2D compositor, including in an offline file preview.
  function load(src) {
    const image = new Image();
    image.onload=()=>{ if (stage.isConnected && lastFrame?.reduced) draw(lastFrame); };
    image.src=src;
    return image;
  }
  const works=chapters.map((c,i)=>i>=1 && i<=4 ? [load(c.image)] : []);
  const triptych=[0,8,4];
  works[5]=triptych.map(i=>load(photos[i].src));
  print.addEventListener('click',event=>{
    if (active!==5) return;
    event.preventDefault();
    const box=print.getBoundingClientRect();
    const local=Math.max(0,Math.min(.999,(event.clientX-box.left)/box.width));
    api.gallery(triptych[Math.floor(local*triptych.length)]);
  });

  let prevSize='', printWidth=0;
  function photograph(i,time,turn,dpr,mx,my) {
    const size=Math.round(Math.min(1500,printWidth*dpr));
    if (paper.width!==size) {
      paper.width=size;
      paper.height=Math.round(size/1.28);
    }
    const W=paper.width,H=paper.height;
    ink.clearRect(0,0,W,H);
    const set=works[i];
    const pageW=.94*W, pageH=pageW/(i===3?1.774:1.5);
    const count=set.length===3?60:150;
    const wave=time*.64 + i*1.7 - turn*3.9;
    const ripple=.022+.066*Math.abs(turn);
    const yAt=s=>H*(.5+ripple*Math.sin(wave+s*4.45)+.012*Math.sin(s*8.2-wave*.64)+my*.014);
    const xAt=s=>W*(.5+.94*(s-.5)+.009*Math.sin(wave+s*5.)+.006*mx);
    const hAt=s=>pageH*(1.+.024*Math.cos(wave+s*4.45)+.021*mx*(s-.5));
    for (let index=0; index<set.length; index++) {
      const img=set[index];
      if (!img.naturalWidth) continue;
      const sourceWidth=Math.min(img.naturalWidth,img.naturalHeight*pageW/(pageH*set.length));
      const sx=(img.naturalWidth-sourceWidth)/2;
      const stretch=sourceWidth/count;
      for (let n=0; n<count; n++) {
        const s=(n/count+index)/set.length, t=((n+1)/count+index)/set.length;
        const x0=xAt(s),x1=xAt(t);
        const a=yAt(s),b=yAt(t),h=hAt(s);
        const shear=(b-a-(hAt(t)-h)*.5)/(x1-x0);
        ink.setTransform(1,shear,0,1,x0,a-h*.5);
        // Sub-pixel overlap keeps the seams closed on fractional DPR displays.
        ink.drawImage(img,sx+n*stretch,0,stretch,img.naturalHeight,0,0,x1-x0+1,h);
      }
    }
    ink.resetTransform();
    ink.globalCompositeOperation='source-atop';
    const gloss=ink.createLinearGradient(0,0,W,H*.16);
    for (let n=0; n<=20; n++) {
      const a=Math.cos(wave+n*.223);
      const lit=Math.max(0,a);
      gloss.addColorStop(n/20,a>0?'rgba(248,248,239,'+lit*lit*.115+')':'rgba(7,9,8,'+(-a*.25)+')');
    }
    ink.fillStyle=gloss;
    ink.fillRect(0,0,W,H);
    ink.globalCompositeOperation='source-over';
  }

  const ease=x=>{ const t=Math.min(1,Math.max(0,x)); return t*t*(3-2*t); };
  let moving=0;
  function draw(frame) {
    let {p,time,w,h,dpr,mx,my,reduced}=frame;
    const dt=Math.max(.001,time-(lastFrame?.time ?? time));
    // Let a reader pause anywhere, even halfway through a transition.
    const speed=Math.abs(p-(lastFrame?.p ?? p))/dt;
    moving=reduced?0:Math.max(moving*Math.exp(-dt*5.5),Math.min(1,speed*2.6));
    lastFrame=frame;
    if (w<1 || h<1) return;
    if (reduced) {time=mx=my=0;p=Math.round(p);}
    const i=Math.round(p);
    const small=portrait.matches;
    const delta=p-i, magnitude=Math.abs(delta);
    const turn=Math.sin(Math.PI*delta)*moving;
    const sweep=turn*turn;
    const interlude=ease(Math.min(p,6-p));
    const ratio=w/h;
    const zoom=small
      ? Math.max(.55,Math.min(.88,ratio*1.1))+.32*sweep+.15*interlude
      : Math.min(1.76,Math.max(.75,ratio*.59))*(1+.38*sweep+.24*interlude);
    const x=small ? .045*ratio+.038*mx-.02*sweep
      : ratio*(.283+.018*mx+.021*interlude-.159*sweep);
    const y=small ? .14+.012*my-.13*sweep : -.02+.022*my+.063*Math.sin(p*1.4);
    const size=w+':'+h+':'+dpr;
    const resized=prevSize!==size;
    if (resized) {
      const density=Math.min(dpr,Math.sqrt(2800000/(w*h)),4096/w,4096/h);
      silk.width=Math.round(w*density);
      silk.height=Math.round(h*density);
      prevSize=size;
    }
    if (render) render(time,p,mx,my,ratio,zoom,x,y);
    else still.style.transform='translate(-50%,-50%) translate('+x*h+'px,'+(-y*h)+'px) rotate('+
       (31+11*Math.sin(.37*time+p)+18*Math.sin(p*Math.PI))+'deg) scale('+(1+.28*sweep)+')';

    const changed=active!==i;
    if (changed) switchChapter(i);
    if (!print.hidden && (changed || resized)) printWidth=print.clientWidth;
    const fading=ease((magnitude-.17)/.33)*moving;
    const drift=turn*fading;
    copy.style.opacity=String(1-.89*fading);
    copy.style.transform='translate3d('+(-2*drift)+'vw,'+(small?0:-50)+'%,0) translateY('+(-6*drift)+'vh)';
    copy.style.pointerEvents=fading>.88?'none':'auto';
    shade.style.opacity=String(1-.81*fading);
    if (!print.hidden) {
      const retreat=ease((magnitude-.07)/.43)*moving;
      print.style.opacity=String(1-retreat);
      print.style.pointerEvents=retreat>.85?'none':'auto';
      print.style.transform='translate(-50%,-50%) perspective(1250px) translate3d('+
        (mx*.68+10*retreat)+'vw,'+(my*.88-22*turn*retreat)+'vh,'+(-240*retreat)+'px) rotateX('+
        (-my*5-32*turn*retreat)+'deg) rotateY('+(-7+6*mx+27*retreat)+'deg) rotateZ('+
        (-2+1.3*Math.sin(time*.42+i)-12*turn*retreat)+'deg)';
      if (retreat<.999) photograph(i,time,turn,dpr,mx,my);
    }
  }
  return draw;
};
