/* Contact Sheet. Each exposure is a piece of the same continuous 35 mm strip. */
window.studyArt.negatives = function drawContactSheet(api) {
  const { stage, photos, chapters } = api;
  const root = document.documentElement;
  root.style.setProperty("--ink", "#f7f5ec");
  root.style.setProperty("--bg", "#0c0c0b");
  root.style.setProperty("--accent", "#ed6a43");
  document.body.style.background = "var(--bg)";
  stage.innerHTML = `
    <style>
      .neg-room {
        position:absolute; inset:0; overflow:hidden; isolation:isolate;
        background:radial-gradient(ellipse at 67% 53%, #282822, #131310 43%, #0c0c0b 80%);
        color:#f7f5ec; font-family:var(--sans); --copy-x:7.25vw;
      }
      .neg-reel,.neg-fade,.neg-grain,.neg-aura {
        position:absolute; inset:0; width:100%; height:100%; pointer-events:none;
      }
      .neg-reel { pointer-events:auto; touch-action:pan-y pinch-zoom }
      .neg-fade {
        background:linear-gradient(to bottom, #0a0a09 0%,rgba(10,10,9,.7) 6%,transparent 22%,
          transparent 78%,rgba(10,10,9,.75) 94%,#0a0a09 100%),
          linear-gradient(to right, #0c0c0b 0%,rgba(12,12,11,.86) 20%,transparent 52%);
      }
      .neg-grain { mix-blend-mode:soft-light; opacity:.36; }
      .neg-aura {
        background:radial-gradient(ellipse at 100% 48%, #ff7b4221, #ff4a1106 25%, transparent 46%);
        mix-blend-mode:screen;
      }
      .neg-copy {
        position:absolute; left:var(--copy-x); top:50%; width:36vw; transform:translateY(-50%);
        font-weight:400; pointer-events:none;
      }
      .neg-face {display:flex; align-items:flex-start; flex-direction:column; gap:0}
      .neg-kicker {
        display:flex; align-items:center; gap:12px; font:500 .79rem/1.25 var(--mono);
        letter-spacing:.09em; text-transform:uppercase; margin-bottom:clamp(22px,3.6vh,54px);
      }
      .neg-iris {flex-shrink:0; width:23px; height:23px; fill:var(--accent); transform-origin:center}
      .neg-title {
        font-family:var(--serif); font-weight:400; font-size:var(--neg-title); line-height:.87;
        letter-spacing:-.021em; margin:0 0 0 -.036em; white-space:nowrap; color:inherit;
        font-kerning:normal; font-feature-settings:"kern"; text-wrap:nowrap;
      }
      .neg-bio {
        color:#c7c6bd; max-width:min(33vw,36ch); margin:clamp(24px,4.4vh,58px) 0 0;
        font:400 clamp(1.04rem,1.32vw,1.42rem)/1.45 var(--sans); letter-spacing:-.018em;
        text-wrap:pretty;
      }
      .neg-action {
        pointer-events:auto; position:relative; display:inline-flex; justify-content:center;
        align-items:center; gap:.9em; margin-top:clamp(11px,2.4vh,32px);
        color:inherit; text-decoration:none; min-height:44px; font:500 1rem/1.2 var(--sans);
        letter-spacing:-.007em; cursor:pointer;
      }
      .neg-action::before,.neg-action::after {
        position:absolute; content:""; bottom:5px; left:0; width:100%; height:1px;
        background:currentColor; transform-origin:left;
      }
      .neg-action::before {opacity:.48}
      .neg-action::after {background:var(--accent); transform:scaleX(0); transition:transform .3s ease}
      .neg-action:is(:hover,:focus-visible)::after {transform:scaleX(1)}
      .neg-action:focus-visible,.neg-hit:focus-visible {outline:2px solid #f7f5ec; outline-offset:5px}
      .neg-hit {
        box-sizing:border-box; border:0; position:absolute; left:0; top:0; background:none;
        cursor:zoom-in; display:block; touch-action:pan-y pinch-zoom; transform-origin:center;
        text-decoration:none; color:inherit;
      }
      .neg-hit[data-case] {cursor:pointer}
      .neg-press {
        position:absolute; bottom:5%; left:5%; max-width:88%; padding:.64em .94em;
        background:#11110fec; color:#f7f5ec; font:400 .8rem/1.4 var(--mono);
        transform:translateY(10%); opacity:0; transition:opacity .22s ease, transform .22s ease;
        pointer-events:none;
      }
      .neg-hit:focus-visible .neg-press {opacity:1; transform:none}
      @media(hover:hover) { .neg-hit:hover .neg-press {opacity:1; transform:none} }
      .neg-room.neg-tall .neg-copy {
        --copy-x:6.4vw; top:var(--neg-y); width:87.2vw; transform:none;
      }
      .neg-tall .neg-kicker {margin-bottom:16px; font-size:.75rem; gap:9px}
      .neg-tall .neg-iris {width:19px; height:19px}
      .neg-tall .neg-bio {max-width:38ch; font-size:1.01rem; line-height:1.36; margin-top:18px}
      .neg-tall .neg-action {margin-top:4px; font-size:.95rem}
      .neg-tall .neg-fade {
        background:linear-gradient(to bottom,#0c0c0b 0%,#0c0c0b var(--neg-hide),
          #0c0c0bc0 calc(var(--neg-hide) + 6%),transparent var(--neg-reveal),
          transparent 84%,#0c0c0bd9 94%,#0c0c0b 100%);
      }
      @media(max-height:690px) {
        .neg-kicker {margin-bottom:15px} .neg-bio {font-size:1rem; line-height:1.32; margin-top:16px}
        .neg-action {margin-top:4px}
        .neg-room.neg-tall .neg-bio {margin-top:12px; line-height:1.26; font-size:1rem}
        .neg-room.neg-tall .neg-kicker {margin-bottom:11px}
        .neg-room.neg-tall .neg-action {margin-top:0}
      }
      @media(max-height:470px) and (orientation:landscape) {
        .neg-room .neg-copy {left:5.4vw; width:41vw}
        .neg-kicker {font-size:.75rem; margin-bottom:9px} .neg-iris {width:16px; height:16px}
        .neg-bio {max-width:100%; margin-top:11px; line-height:1.2; font-size:.97rem}
        .neg-action {font-size:.9rem; margin-top:1px; min-height:34px}
      }
      @media(prefers-reduced-motion:reduce) { .neg-room *,.neg-room *::after {transition:none} }
    </style>
    <div class="neg-room">
      <canvas class="neg-reel" aria-hidden="true"></canvas>
      <div class="neg-aura"></div><div class="neg-grain"></div><div class="neg-fade"></div>
      <a class="neg-hit"><span class="neg-press"></span></a>
      <div class="neg-copy">
        <div class="neg-kicker">
          <svg class="neg-iris" aria-hidden="true" viewBox="-12 -12 24 24">
            ${Array.from({length: 7}, (_, i) =>
              '<path d="M-6.7-8.8Q-3.2-11.8 2.45-10.8L6.1-2.65L1.35-4.1Z" transform="rotate('+i*360/7+')"/>').join('')}
          </svg>
          <span></span>
        </div>
        <div class="neg-face">
          <h1 class="neg-title"></h1>
          <p class="neg-bio"></p>
          <a class="neg-action"></a>
        </div>
      </div>
    </div>`;

  const find = name => stage.querySelector(".neg-" + name);
  const room = find("room");
  const canvas = find("reel");
  const ctx = canvas.getContext("2d");
  const copy = find("copy"), face = find("face"), iris = find("iris");
  const kicker = find("kicker").querySelector("span");
  const title = find("title"), bio = find("bio"), action = find("action");
  const hit = find("hit"), press = find("press"), grain = find("grain"), aura = find("aura");
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const tau = Math.PI * 2;
  let seed = 9377;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function sheet(w, h) {
    const surface = document.createElement("canvas");
    surface.width = w;
    surface.height = h;
    return surface;
  }

  // Silver grain on a separate layer. Never sample pixels from a local photograph.
  const noise = sheet(177, 171);
  const nc = noise.getContext("2d");
  const pixels = nc.createImageData(noise.width, noise.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const light = random() * 255;
    pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = light;
    pixels.data[i+3] = 145;
  }
  nc.putImageData(pixels, 0, 0);
  grain.style.backgroundImage = "url(" + noise.toDataURL() + ")";

  // Each third exposure is a chapter. The intermediate frames retain the whole photo archive.
  const photo = i => ({ ...photos[i], photo:i });
  const work = i => ({ src:chapters[i].image, place:chapters[i].title, chapter:i });
  const frames = [
    photo(2), photo(1), photo(7), photo(6), photo(9), photo(11), work(2),
    photo(13), photo(8), work(3), photo(4), photo(12), work(4), photo(3),
    photo(5), photo(0), photo(1), photo(8), photo(10), photo(7), photo(12), photo(5)
  ];
  let dirty = true, stillFrame, pendingReveal;
  const indexOf = n => ((n % frames.length) + frames.length) % frames.length;
  const cache = new Map();
  const tw = 1240, th = 744;
  const border = 112, inset = 22;
  function perforations(g) {
    g.save();
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "black";
    for (const x of [19, tw-54]) {
      for (let i = 0; i < 8; i++) {
        const y = (i+.5)*th/8 - 22;
        g.beginPath();
        if (g.roundRect) g.roundRect(x, y, 35, 44, 6);
        else g.rect(x, y, 35, 44);
        g.fill();
      }
    }
    g.restore();
  }
  function burnEdge(g, frame, i) {
    g.fillStyle = "#dc9052";
    g.font = "bold 23px 'Courier New',monospace";
    g.save();
    g.translate(88, th-24);
    g.rotate(-Math.PI/2);
    g.fillText(String(i+1).padStart(2,"0") + "  ▶", 0, 0);
    g.font = "bold 18px 'Courier New',monospace";
    g.fillText("A. DAS    35MM", 218, 0);
    g.fillText("SFO   +   YYZ", 535, 0);
    g.restore();
    g.save();
    g.translate(tw - 88, 23);
    g.rotate(Math.PI/2);
    g.fillText(frame.place.toUpperCase(), 0, 0);
    g.fillText(String(i+1).padStart(2,"0")+"A", 635, 0);
    for (let x=416; x<578; x+=5) if (random()>.3) g.fillRect(x,-16,2+random()*1.5,20);
    g.restore();
  }
  function expose(g, image, isCase) {
    const dx = tw - border*2, dy = th - inset*2;
    const sw = image.naturalWidth, sh = image.naturalHeight;
    if (!(sw && sh)) return;
    const fit = isCase ? Math.min(dx/sw,dy/sh) : Math.max(dx/sw,dy/sh);
    g.save();
    g.beginPath();
    if (g.roundRect) g.roundRect(border,inset,dx,dy,8);
    else g.rect(border,inset,dx,dy);
    g.clip();
    g.fillStyle="#141312";
    g.fillRect(border,inset,dx,dy);
    g.filter="saturate(72%) contrast(106%)";
    g.drawImage(image,(tw-sw*fit)/2,(th-sh*fit)/2,sw*fit,sh*fit);
    g.filter="none";
    const emulsion = g.createRadialGradient(tw*.5,th*.46,th*.23,tw*.5,th*.45,tw*.49);
    emulsion.addColorStop(0,"#f5cca509");
    emulsion.addColorStop(.84,"#22090019");
    emulsion.addColorStop(1,"#9e290f48");
    g.fillStyle=emulsion;
    g.fillRect(0,0,tw,th);
    g.strokeStyle="#160f0ad9";
    g.lineWidth=8;
    g.strokeRect(border,inset,dx,dy);
    g.restore();
    dirty = true;
    // The host stops its animation loop for reduced motion. A late-decoding local
    // exposure should still appear, even if no pointer or scroll event follows.
    if (stillFrame && !pendingReveal) {
      pendingReveal = requestAnimationFrame(() => {
        pendingReveal = 0;
        if (stage.isConnected && stillFrame && dirty) paint(stillFrame);
      });
    }
  }
  function negative(n) {
    const i = indexOf(n);
    if (cache.has(i)) return cache.get(i);
    const frame = frames[i];
    const film = sheet(tw,th), g = film.getContext("2d");
    const base = g.createLinearGradient(0,0,tw,0);
    for (const [at,col] of [[0,"#847565"],[.002,"#342117"],[.012,"#191613"],
        [.06,"#28231d"],[.1,"#0f0f0e"],[.89,"#0f0f0e"],[.94,"#221d17"],
        [.993,"#30211b"],[.998,"#67564a"],[1,"#897f74"]]) base.addColorStop(at,col);
    g.fillStyle=base;
    g.fillRect(0,0,tw,th);
    for (let k=0; k<38; k++) {
      g.fillStyle="rgba(255,211,169,"+random()*.095+")";
      g.fillRect((random()>.5 ? 0 : tw-border) + random()*border, 0, 1, th);
    }
    perforations(g);
    burnEdge(g,frame,i);
    const image = new Image();
    image.decoding="async";
    image.onload=()=>{if(stage.isConnected)expose(g,image,frame.chapter)};
    image.src=frame.src;
    cache.set(i,film);
    return film;
  }
  negative(0);

  let current=-1, nearest=-1, prevW=0, prevH=0, prevDpr=0, tall=false;
  let reelY, scale, lastGrain=-1, lastPosition=-1, wasStill=false, activeAnimation;
  let regions = [];
  if (document.fonts) document.fonts.ready.then(()=>{ prevW=0; });
  function measure(w,h) {
    // Fit type to the actual loaded face, including an offline system fallback.
    tall = w/h < 1.07 && h > 470;
    room.classList.toggle("neg-tall",tall);
    const tiny = h<=470;
    const words = chapters[current].title.split(" ");
    const split = !tall && !tiny && (current===0 || current===1);
    title.replaceChildren();
    words.forEach((word,i)=>{
      if (i) title.append(split ? document.createElement("br") : " ");
      title.append(word);
    });
    title.style.setProperty("--neg-title","100px");
    const byWidth = copy.clientWidth*100 / Math.max(1,title.getBoundingClientRect().width);
    const byHeight = tall ? h*.12 : tiny ? h*.155 : h*(current===0 ? .232 : .17);
    title.style.setProperty("--neg-title",Math.floor(Math.min(byWidth,byHeight))+"px");
    if (tall) {
      const top=Math.max(70, Math.min(h*.122, h*.46-copy.offsetHeight));
      room.style.setProperty("--neg-y",top+"px");
      const bottom=top+copy.offsetHeight;
      const available=Math.max(75,h-bottom-60);
      reelY=bottom+.49*available;
      scale=Math.min(.54*w,.78*available);
      room.style.setProperty("--neg-hide",bottom-28+"px");
      room.style.setProperty("--neg-reveal",reelY-.4*scale+"px");
    } else {
      const space = Math.max(160,h-137);
      const over = copy.offsetHeight-space;
      if (over>0) {
        const size = parseFloat(title.style.getPropertyValue("--neg-title"));
        title.style.setProperty("--neg-title", Math.max(34,size-over/(split?1.74:.87))+"px");
      }
      reelY=h*.50;
      scale=Math.min(w*.296,h*.56);
    }
  }
  function updateChapter(next,reduced) {
    const c=chapters[next];
    const direction=next>current?1:-1;
    if (current!==-1 && !reduced && face.animate) {
      if (activeAnimation) activeAnimation.cancel();
      activeAnimation=face.animate([
        {opacity:.12,transform:"translateY("+direction*22+"px)"},
        {opacity:1,transform:"translateY(0)"}
      ], {duration:380,easing:"cubic-bezier(.2,.65,.2,1)"});
    }
    kicker.textContent=c.label;
    bio.textContent=c.body;
    action.textContent=c.cta;
    action.href=c.href;
    action.onclick = next===0 || next===5 ? event=>{
      event.preventDefault();
      next===0 ? api.go(1) : api.gallery(0);
    } : null;
    current=next;
  }
  function updateHit(n) {
    nearest = n;
    const f=frames[indexOf(n)];
    const isPhoto=f.photo!==undefined;
    hit.href=isPhoto ? "#photos" : chapters[f.chapter].href;
    hit.toggleAttribute("data-case",!isPhoto);
    hit.setAttribute("aria-label", isPhoto ? "Enlarge photograph, "+f.alt : "Read the "+f.place+" case");
    press.textContent=isPhoto ? f.place : chapters[f.chapter].cta;
    hit.onclick=isPhoto ? event=>{ event.preventDefault(); api.gallery(f.photo); } : null;
  }
  // The two adjacent exposures are real photographs, so they can be opened too.
  function under(e) {
    const rect=canvas.getBoundingClientRect();
    const x=e.clientX-rect.left, y=e.clientY-rect.top;
    return regions.find(a=>{
      const u=(x-a.x)*a.cos+(y-a.y)*a.sin;
      const v=(y-a.y)*a.cos-(x-a.x)*a.sin;
      const t=(v-a.top)/(a.bottom-a.top);
      return t>=0 && t<=1 && Math.abs(u-a.left-(a.right-a.left)*t) < a.width;
    });
  }
  canvas.addEventListener("pointermove",e=>{
    const a=under(e);
    const cursor=a ? (a.f.chapter ? "pointer" : "zoom-in") : "";
    if (canvas.style.cursor!==cursor) canvas.style.cursor=cursor;
  });
  canvas.addEventListener("click",e=>{
    const a=under(e);
    if (!a) return;
    if (a.f.photo!==undefined) api.gallery(a.f.photo);
    else api.go(a.f.chapter);
  });

  // Perspective projection onto an inclined drum. A row on the strip is horizontal in
  // drum space, so it can be drawn with an affine transform and no readback or WebGL.
  function projectStrip({w,h,dpr,p,time,mx,my,reduced}) {
    const pos=p*3-(reduced ? 0 : .165*Math.sin(p*tau));
    const gap=Math.abs(pos-Math.round(pos));
    const speed=Math.min(1,Math.abs(pos-lastPosition)*7);
    lastPosition=pos;
    const sweep=Math.sin(1.82*p+.15);
    const pulse=Math.sin(time*.51);
    const arc=reduced ? 0 : Math.sin(Math.PI*p)**2;
    const unit=scale*(1-.145*arc+.006*pulse);
    const roll=(tall ? .115 : .16)*Math.cos(p*1.7+.07)+mx*.035+.011*pulse;
    const cs=Math.cos(roll), sn=Math.sin(roll);
    const cx=(tall ? .5 : .713)*w+(mx*.021+.018*sweep)*unit;
    const cy=reelY+unit*(my*.024+pulse*.009);
    const pitch=.108*sweep+my*.032;
    const radius=2.34-.55*arc;
    const focal=3.7+.57*Math.cos(1.3*p);
    const skew=.085*Math.cos(p*2.43)+.064*mx;
    const angle=Math.acos(radius/(focal+radius))/1.035;
    const uMin=(-angle-pitch)*radius, uMax=(angle-pitch)*radius;
    const centerSin=Math.sin(pitch), centerCos=Math.cos(pitch);
    function at(u) {
      const a=u/radius+pitch;
      const depth=radius*(Math.cos(a)-centerCos);
      const lens=focal/(focal-depth);
      return {
        x:(skew*depth+.055*arc*u)*lens*unit,
        y:radius*(Math.sin(a)-centerSin)*lens*unit,
        width:unit*(tw/th)*lens
      };
    }
    const first=at(uMin), last=at(uMax);
    const lo=Math.max(first.y,-cy-unit*.3), hi=Math.min(last.y,h-cy+unit*.3);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(cx,cy);
    ctx.rotate(roll);

    // A diffuse lamp sits behind the film and shines through the sprocket holes.
    const bulb=ctx.createRadialGradient(0,0,unit*.16,0,0,unit*1.31);
    bulb.addColorStop(0,"#fff5dbe8");
    bulb.addColorStop(.61,"#f9e7cd94");
    bulb.addColorStop(.75,"#e6c59723");
    bulb.addColorStop(1,"#d0864300");
    ctx.fillStyle=bulb;
    ctx.fillRect(-unit*1.34,-unit*1.34,unit*2.68,unit*2.68);
    const edges=[];
    for(let i=0; i<=56; i++) edges.push(at(uMin+i/56*(uMax-uMin)));
    ctx.save();
    ctx.beginPath();
    for (const r of edges) ctx.lineTo(r.x-r.width/2,r.y);
    for (let i=edges.length-1; i>=0; i--) {
      const r=edges[i];
      ctx.lineTo(r.x+r.width/2,r.y);
    }
    ctx.closePath();
    ctx.clip();
    regions=[];

    // Paint only the visible exposures. Rows overlap by one physical pixel, preventing
    // seams on the inclined axis even at non-integer pixel densities.
    for(let n=Math.floor(pos+uMin+.5); n<=Math.floor(pos+uMax+.5); n++) {
      const u=n-pos-.5;
      const a=Math.max(u,uMin), b=Math.min(u+1,uMax);
      const start=at(a), end=at(b);
      if(start.y>hi || end.y<lo || b<=a) continue;
      const film=negative(n);
      const density=speed>.35 ? 5 : 3.2;
      const rows=Math.max(12,Math.ceil((end.y-start.y)/density));
      let r=start;
      for (let i=1; i<=rows; i++) {
        const next=at(a+(b-a)*i/rows);
        const len=next.y-r.y;
        if (len>.01 && next.y>lo && r.y<hi) {
          const wid=(r.width+next.width)/2;
          const shear=(next.x-r.x)/len;
          const delta=th*(b-a)/rows;
          const y0=th*(a-u)+delta*(i-1);
          const bleed=Math.min(1.15/dpr,len*.6);
          ctx.save();
          ctx.transform(1,0,shear,1,r.x-wid/2,r.y);
          const extended = Math.min(th-y0,delta*(1+bleed/len));
          ctx.drawImage(film,0,y0,tw,extended,0,0,wid,len+bleed);
          ctx.restore();
        }
        r=next;
      }
      const top=at(Math.max(uMin,u+inset/th)), bottom=at(Math.min(uMax,u+1-inset/th));
      if (bottom.y-top.y>12) regions.push({
        x:cx,y:cy,cos:cs,sin:sn,top:top.y,bottom:bottom.y,left:top.x,right:bottom.x,
        width:Math.min(top.width,bottom.width)*(.5-border/tw),f:frames[indexOf(n)]
      });
    }
    // Grazing bands of light travel over the curved acetate as the reel turns.
    const shade=ctx.createLinearGradient(0,first.y,0,last.y);
    for (const [t,color] of [[0,"#030303"],[.11,"#000000b9"],[.24,"#05040275"],
        [.36,"#0a060400"],[.64,"#0a060400"],[.76,"#05040279"],[.89,"#000000ca"],[1,"#030303"]])
      shade.addColorStop(t,color);
    ctx.fillStyle=shade;
    ctx.fillRect(-unit*1.5,first.y,unit*3,last.y-first.y);
    const surface=ctx.createLinearGradient(-unit*.25,first.y,unit*.25,last.y);
    const spec=.245+.055*Math.sin(time*.34+p*2.6)+my*.042;
    for(const [t,color] of [[0,"#00000000"],[spec-.10,"#00000000"],[spec,"#fff5dc23"],
        [spec+.021,"#ffeed416"],[spec+.057,"#ffffff00"],[.66,"#00000000"],
        [.77,"#ffdbb81a"],[.82,"#ffffff00"],[1,"#00000000"]])
      surface.addColorStop(t,color);
    ctx.fillStyle=surface;
    ctx.fillRect(-unit*1.5,first.y,unit*3,last.y-first.y);
    ctx.restore();

    const n=Math.round(pos);
    if (nearest!==n) updateHit(n);
    const mid=at(n-pos);
    const width=mid.width*.775;
    const height=unit*.885*(1-.14*gap);
    hit.style.width=width+"px";
    hit.style.height=height+"px";
    const x=cx+mid.x*cs-mid.y*sn-width/2;
    const y=cy+mid.x*sn+mid.y*cs-height/2;
    hit.style.transform="translate3d("+x+"px,"+y+"px,0) rotate("+roll+"rad)";
    aura.style.opacity=String(.48+.21*Math.sin(time*.62)+.29*gap);
  }
  function paint(state) {
    let {p,time,w,h,dpr,mx=0,my=0,reduced} = state;
    if (!(w>0 && h>0)) return;
    stillFrame = reduced ? state : null;
    const choice=clamp(Math.round(p),0,chapters.length-1);
    const changed=choice!==current;
    const ratio=Math.max(1,Math.min(2,dpr||1));
    const resize=w!==prevW || h!==prevH || ratio!==prevDpr;
    if (reduced && wasStill && !resize && !changed && !dirty) return;
    wasStill=reduced;
    if (changed) updateChapter(choice,reduced);
    if (resize) {
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(h*ratio);
      prevW=w; prevH=h; prevDpr=ratio;
    }
    if (changed || resize) measure(w,h);
    if (reduced) {p=choice; time=mx=my=0;}
    iris.style.transform="rotate("+(p*126)+"deg)";
    const tick=Math.floor(time*9);
    if (lastGrain!==tick) {
      grain.style.backgroundPosition=(tick*37%177)+"px "+(tick*73%171)+"px";
      lastGrain=tick;
    }
    dirty=false;
    projectStrip({w,h,dpr:ratio,p,time,mx,my,reduced});
    // Keep decoded surfaces around the gate instead of retaining a full reel on mobile.
    if (cache.size>9) {
      const near=new Set(Array.from({length:9},(_,i)=>indexOf(nearest+i-4)));
      for (const [key,buffer] of cache) if(!near.has(key)) {
        buffer.width=buffer.height=1;
        cache.delete(key);
      }
    }
  }
  return paint;
};
