/* Folio. Each turn exposes the next recto beneath the current sheet.
   A sheet is bent in world space so its printed side and reverse travel together. */
window.studyArt.folio = function drawFolio(api) {
  const { stage, photos, chapters } = api;
  const root = document.documentElement;
  const stone = '#c8c7c2';
  root.style.setProperty('--bg', '#f7f5ed');
  root.style.setProperty('--ink', '#1a1916');
  root.style.setProperty('--accent', '#ae321d');
  document.body.style.backgroundColor = stone;

  const clip = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
  const ease = n => n * n * (3 - 2 * n);
  const escape = value => String(value).replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

  // A single tile of fine fibres for both the work surface and the printed leaves.
  function stock() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 224;
    const ctx = tile.getContext('2d');
    const pixels = ctx.createImageData(224, 224);
    let seed = 42;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const g = seed >>> 24;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = g;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return tile.toDataURL();
  }

  const svgImage = content => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(content);
  const repeat = (count, fn) => Array.from({length: count}, (_, i) => fn(i)).join('');

  // A small letterpress engraving. The bridge deck continues into the Toronto waterfront.
  const waterfront = svgImage(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 126">
    <g fill="none" stroke="#241f19" stroke-width="1.3" stroke-linejoin="round">
      <path d="M2 95h525M36 100h153m-55 5h83m-174 0h62m59 5h38m141-9h116m-245 1h95m-61 4h87m26 3h68m-142 7h40m81-2h34"/>
      <path d="M5 90l12-6 8-1 9-7 15-1 8 3 9-5 4 5 11 2 8 5 18 4v6H5z" fill="#27221d"/>
      <path d="M30 76V47M450 70V40"/>
      <path d="M30 47h26v15H30z" fill="#285148" stroke="none"/>
      <circle cx="41.5" cy="54.5" r="5.2" fill="#ba351c" stroke="none"/>
      <path d="M450 40h30v15h-30z" fill="#bb3520" stroke="none"/>
      <path d="M457.5 40h15v15h-15z" fill="#f7f5ea" stroke="none"/>
      <path d="M465 41l1 3 1.5-.8-.5 4 2.3-2 .7 1.8h1l-.8 2 .5.5-4 1 .3 1-1.5-.3v2.4h-1v-2.4l-1.5.3.3-1-4-1 .5-.5-.8-2h1l.7-1.8 2.3 2-.5-4 1.5.8z" fill="#ba351c" stroke="none"/>
      <path d="M32 77h240m-225 3h225M45 76Q80 71 97 26Q164 124 231 26Q252 72 287 76"/>
      ${repeat(32, i => {const x = 100 + i*4.1; const y = 75 - 49 * Math.pow((x-164)/67, 2); return `<path d="M${x} ${y}V77" stroke-width=".75"/>`;})}
      ${[96,230].map(x => `<g transform="translate(${x} 0)"><path d="M-4 95V21h2v74M3 95V21h2v74" stroke-width="2"/>
      ${repeat(7, i=>`<path d="M-4 ${27+i*7}h9m-9 1h9"/>`)}</g>`).join('')}
      <path d="M254 95v-9h18V61h7v-5h5v28h5V69h16V52h8l6-14 5 14h3V88h9V60h8v7h9v23h11V70h15v12h7V68h24v17h7V52h12v23h8V64h21v20h6V76h16v10h7v-5h12v8h9v6z" fill="#2b261f"/>
      <path stroke="#f9f2e6" d="M277 67v17m24-11v16m11-28v28m8-28v25m22-15v13m28-9v11m53-29v19m22-6v13m9-13v20"/>
      <path d="M394 95l4-51q-8-1-8-6h4v-3h10v3h4q0 5-8 6l5 51z" fill="#211e17"/>
      <path d="M399 36V5m-1 30V21h2v14M396 21h6v-3h-6zM90 95h13m120 0h17"/>
    </g></svg>`);

  // A hand-set circuit diagram printed behind the interface plate on the design spread.
  const campus = svgImage(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520">
    <rect width="400" height="520" fill="#dedcd0"/>
    <g fill="none" transform="rotate(-28 200 260)">
      ${repeat(16, i => `<path stroke="#88877e" stroke-width=".45" d="M${-200+i*52} -150v850M-200 ${-130+i*52}h840"/>`)}
      ${repeat(9, j => repeat(9,i => {const x = i*96-207, y = j*83-104; return `<path transform="translate(${x} ${y}) rotate(${(i+j)%4*90} 40 34)" d="M4 8h65v15H28v17h36v21H4z M9 12h54M9 53h43" stroke="#89877c" stroke-width=".85" fill="#cbc9bf"/>`;}))}
      <path d="M-150 123h310v170h100v200h358" stroke="#f1eee2" stroke-width="12"/>
      <path d="M-150 123h310v170h100v200h358" stroke="#b3351b" stroke-width="2" stroke-dasharray="6 3"/>
      <circle cx="160" cy="123" r="7" stroke="#b3351b" stroke-width="2" fill="#f3efe3"/>
      <circle cx="260" cy="493" r="5" fill="#b3351b"/>
    </g></svg>`);

  stage.innerHTML = `
    <style>
      .fo-room { position:absolute; inset:0; overflow:hidden; color:#171714; touch-action:pan-y pinch-zoom;
        isolation:isolate; --fo-red:#b33119; --fo-paper:#f7f5ed;
        background:
          linear-gradient(115deg,transparent 5%,#fff7e51c 30%,transparent 47%,#2d29240e 71%,transparent 90%),
          radial-gradient(ellipse at 18% 2%,#eeeee9 0%,#d9d9d3 32%,#c4c3bd 71%,#afaea7 110%); }
      .fo-room * { box-sizing:border-box; }
      .fo-room :is(button,a) { font:inherit; color:inherit; border:0; background:none; border-radius:0;
        padding:0; margin:0; cursor:pointer; text-decoration:none; outline-offset:4px; }
      .fo-room :is(button,a):focus-visible { outline:2px solid var(--fo-red); outline-offset:-3px; }
      .fo-room img { display:block; user-select:none; pointer-events:none; max-width:none; }
      .fo-room :is(h1,h2,p,figure) { padding:0; margin:0; font-weight:400; color:inherit; }
      .fo-room:before { content:""; position:absolute; inset:-12%; transform:translateX(var(--fo-shift));
        background:linear-gradient(127deg,#48443c26 0 14%,transparent 20% 25%,#48443c18 27% 29%,
          transparent 33% 72%,#544f4212 79% 81%,transparent 84%,#35332d16 91%); }
      .fo-room:after, .fo-print:before { content:""; position:absolute; inset:0; pointer-events:none;
        background-image:var(--fo-grain); opacity:.058; mix-blend-mode:multiply; }
      .fo-room:after { z-index:-1; opacity:.115; }
      .fo-print:before { z-index:3; }
      .fo-world { position:absolute; inset:0; pointer-events:none; perspective:var(--fo-camera); perspective-origin:50% 50%; }
      .fo-book { position:absolute; top:49%; left:50%; width:calc(2 * var(--fo-w)); height:var(--fo-h);
        transform-style:preserve-3d; transform-origin:center center; will-change:transform; pointer-events:auto;
        user-select:none; -webkit-user-select:none; font-family:var(--sans); }
      .fo-board { position:absolute; inset:-1.05% -1% -2.8%; border-radius:.34em; background:#25241f;
        transform:translateZ(-4px); border:1px solid #13130f;
        box-shadow:0 1px 1px #100b06a0, 0 3px 3px #29201b70, 2px 6px 10px #2c241d54,
        6px 22px 27px -9px #23191173, 18px 42px 65px -13px #21150d55, 22px 68px 78px -37px #25190e4d;
        background-image:linear-gradient(90deg,#3c3931 0%,#25241f 47%,#15120e 50%,#25241f 53%,#413c32 100%); }
      .fo-block { position:absolute; inset:-.3% -.54% -1.98%; transform:translateZ(-2px);
        border-radius:1.5px 2px 4px 3px; overflow:hidden;
        background:linear-gradient(90deg,transparent 46%,#201c14b5 50%,transparent 54%),
          repeating-linear-gradient(to bottom,#dad7ca 0px,#a9a599 1px,#f0ebde 1.5px,#b1ac9e 2.5px,#e2ded2 3.5px);
        box-shadow:0 2px 2px #170f0682, 0 -1px 0 #fff5de59; }
      .fo-block:before, .fo-block:after { content:""; position:absolute; top:0; bottom:0; width:1.7%;
        background:repeating-linear-gradient(to right,#cdc9ba 0px,#aaa597 1px,#ede8da 1.5px,#bdb9aa 2px,#ddd6c7 3px); }
      .fo-block:before { left:0; clip-path:polygon(0 0,100% 0,100% 97%,0 100%); }
      .fo-block:after { right:0; clip-path:polygon(0 0,100% 0,100% 100%,0 97%); }
      .fo-pages { position:absolute; inset:0; display:flex; background:var(--fo-paper);
        box-shadow:0 1.5px 2px #1c150a70; }
      .fo-page { position:relative; width:var(--fo-w); height:var(--fo-h); }
      .fo-print { color:#171612; width:var(--fo-w); height:var(--fo-h); overflow:hidden; position:absolute;
        left:0; top:0; isolation:isolate; font-size:calc(var(--fo-w) * .01); line-height:1; background:var(--fo-paper); }
      .fo-print:after { content:""; position:absolute; inset:0; z-index:4; pointer-events:none;
        box-shadow:inset 0 1px 0 #ffffff4a, inset 0 -1px 0 #30250d40;
        background:linear-gradient(to right,#100e0aca,#2b210e50 1.3%,#64573d21 3.6%,#af9c7307 7%,
          #fffefd0d 9%,transparent 14%,transparent 85%,#8578620a 98%,#c2b59824 100%); }
      .fo-print.fo-left:after {
        background:linear-gradient(to left,#060403de,#251d1365 1.5%,#433c3227 4%,#7d77660d 7%,#feeedc17 11%,
          transparent 17%,transparent 86%,#3b2e1f07 95%,#0e0b0821 100%); }
      .fo-black { background:#20201e; color:#faf8ef; }
      .fo-black:before { opacity:.1; mix-blend-mode:screen; }
      .fo-room .fo-photo, .fo-room .fo-full { position:absolute; inset:0; width:100%; height:100%; display:block; overflow:hidden; }
      .fo-photo img, .fo-full img { width:100%; height:100%; object-fit:cover; object-position:var(--framing,50% 50%);
        filter:grayscale(1) contrast(1.045) sepia(.09); transition:transform 1.05s cubic-bezier(.2,.6,.2,1); }
      .fo-room:not(.fo-turning) .fo-photo:hover img { transform:scale(1.026); }
      .fo-photo:after { content:""; position:absolute; inset:auto 0 0; height:24%;
        background:linear-gradient(transparent,#08080765); pointer-events:none; }
      .fo-room .fo-caption { position:absolute; bottom:6%; left:7.4%; z-index:1; color:#fffdf4;
        font:italic clamp(15px,3.4em,27px)/1.2 var(--serif); letter-spacing:.01em; }
      .fo-titlepage { text-align:center; }
      .fo-running { font:500 clamp(11px,2.45em,16px)/1.3 var(--sans);
        letter-spacing:.14em; text-transform:uppercase; position:absolute; left:10%; right:10%; top:8.6%; }
      .fo-primary { position:absolute; top:21%; left:4%; width:92%; height:51%;
        display:flex; flex-direction:column; align-items:center; justify-content:center; }
      .fo-titlepage h1 { font-family:var(--serif); font-weight:400; font-size:var(--fo-title);
        line-height:.82; letter-spacing:-.021em; padding-right:.053em; }
      .fo-titlepage h1 span { display:block; }
      .fo-titlepage .fo-role { margin-top:calc(var(--fo-h)*.046); font:400 clamp(17px,5.2em,36px)/1.15 var(--serif);
        letter-spacing:-.015em; }
      .fo-engraving { position:absolute; left:23%; width:54%; height:15%; object-fit:contain; bottom:8%; }
      .fo-room .fo-title-action { position:absolute; inset:0; z-index:2; width:100%; height:100%; }
      .fo-room .fo-title-action:focus-visible { outline-offset:-8px; }
      .fo-panel { position:absolute; width:75%; height:77%; top:12%; left:14%; display:flex;
        flex-direction:column; align-items:flex-start; justify-content:center; gap:calc(var(--fo-h) * .044); }
      .fo-eyebrow { font:500 clamp(11px,2.55em,16px)/1.25 var(--sans); letter-spacing:.095em; text-transform:uppercase; }
      .fo-panel h2 { font:400 var(--fo-heading)/.93 var(--serif); letter-spacing:-.021em; }
      .fo-panel h2.fo-compact { font-size:calc(var(--fo-heading) * .87); }
      .fo-panel .fo-prose { font:400 var(--fo-body)/1.4 var(--sans); letter-spacing:-.02em; max-width:33ch; text-wrap:pretty; }
      .fo-room .fo-link { display:inline-block; font:500 clamp(15px,3.65em,22px)/1.24 var(--sans); letter-spacing:-.015em;
        padding:.48em 0; text-decoration:underline; text-decoration-thickness:1px;
        text-decoration-color:var(--fo-red); text-underline-offset:.32em; transition:color .2s; }
      .fo-room .fo-link:hover, .fo-room .fo-link:focus-visible { color:var(--fo-red); }
      .fo-room .fo-black .fo-link { text-decoration-color:#e8654a; }
      .fo-room .fo-black .fo-link:hover, .fo-room .fo-black .fo-link:focus-visible { color:#ff957f; }
      .fo-room .fo-extra { position:absolute; bottom:6%; right:9%; font:400 clamp(13px,3.35em,20px)/1.4 var(--serif); }
      .fo-room .fo-extra:hover { text-decoration:underline; text-underline-offset:4px; }
      .fo-room .fo-team { height:auto; top:50%; transform:translateY(-50%); width:85%; left:7.5%; text-align:left; }
      .fo-team img { display:block; width:100%; object-fit:contain; height:auto; filter:grayscale(1) contrast(1.04) sepia(.1); }
      .fo-team span { display:block; font:italic clamp(15px,3.8em,24px)/1.2 var(--serif); margin-top:4.2%; }
      .fo-room .fo-campus { background-size:cover; background-position:center; }
      .fo-device { position:absolute; top:50%; left:50%; width:min(59%,calc(var(--fo-h)*.56));
        aspect-ratio:.75; transform:translate(-50%,-50%); overflow:hidden; background:#1e1e19;
        border-radius:14% 14% 3% 3% / 10.5% 10.5% 2.25% 2.25%; box-shadow:0 5px 7px #15140f54,12px 18px 24px #211a1266; }
      .fo-device img { position:absolute; width:290%; height:auto; left:-160.5%; top:-20.5%; filter:grayscale(1); }
      .fo-device:after { content:""; position:absolute; inset:0; border:2px solid #252523; border-radius:inherit; }
      .fo-proof { position:absolute; width:84%; top:9%; left:7%; height:82%; display:grid;
        grid-template-columns:repeat(3,1fr); grid-template-rows:repeat(5,1fr); gap:1.08em; }
      .fo-proof button { display:block; overflow:hidden; min-height:0; min-width:0; }
      .fo-proof button:first-child { grid-column:span 2; }
      .fo-proof img { width:100%; height:100%; object-fit:cover; object-position:var(--framing);
        filter:grayscale(1) sepia(.08); transition:filter .35s, transform .65s; }
      .fo-proof button:is(:hover,:focus-visible) img { filter:none; transform:scale(1.05); }
      .fo-room .fo-ribbon { position:absolute; width:calc(var(--fo-w)*.055); height:13%; top:99%;
        right:10%; transform-origin:50% 0; z-index:-1; filter:drop-shadow(2px 4px 2px #261b104a); }
      .fo-room .fo-ribbon:before { content:""; display:block; width:100%; height:100%;
        background:linear-gradient(#3e1108ab,#9e27120c 33%,#ffffff0b 65%,#48160615),
          repeating-linear-gradient(45deg,#44100320 0 1px,transparent 1px 2px),
          linear-gradient(to right,#7b1707,#d0371b 12%,#bb2911 42%,#dc3d24 93%,#861707);
        clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%); }
      .fo-room .fo-ribbon:hover { filter:drop-shadow(2px 8px 4px #261b105a) brightness(1.12); }
      .fo-cast { position:absolute; inset:0; overflow:hidden; pointer-events:none; transform:translateZ(.1px); }
      .fo-shade { position:absolute; inset:0; background:#150f09; }
      .fo-air { position:absolute; inset:0; transform-style:preserve-3d; pointer-events:none; }
      .fo-facet { position:absolute; left:50%; top:0; height:100%; overflow:hidden; transform-origin:0 50%;
        backface-visibility:hidden; -webkit-backface-visibility:hidden; pointer-events:none; contain:paint; }
      .fo-facet:after { content:""; position:absolute; inset:0; z-index:6; background:#1a130d; opacity:var(--fo-occlusion); }
      .fo-turning .fo-pages { pointer-events:none; }
      .fo-single .fo-book { width:var(--fo-w); }
      .fo-single .fo-verso { display:none; }
      .fo-single .fo-facet { left:0; }
      .fo-single .fo-ribbon { right:13%; }
      .fo-single .fo-block { left:-1.55%; right:-1.25%; }
      .fo-single .fo-board { left:-2.8%; right:-2.25%; }
      .fo-single .fo-titlepage .fo-mobile-plate { height:48%; }
      .fo-single .fo-primary { top:49%; height:31%; }
      .fo-single .fo-titlepage h1 { font-size:18.9em; letter-spacing:-.021em; }
      .fo-single .fo-titlepage h1 span { display:inline; }
      .fo-single .fo-titlepage .fo-role { margin-top:calc(var(--fo-h)*.024); font-size:clamp(17px,6em,28px); }
      .fo-single .fo-engraving { width:56%; left:22%; height:12%; bottom:6%; }
      .fo-mobile-plate { position:absolute; top:0; left:0; width:100%; height:36%; overflow:hidden; }
      .fo-mobile-plate .fo-caption { display:none; }
      .fo-mobile-plate .fo-team { width:100%; top:57%; left:0; margin:0; }
      .fo-mobile-plate .fo-device { top:6%; left:29%; width:42%; transform:none; }
      .fo-mobile-plate .fo-proof { width:100%; height:100%; top:0; left:0; grid-template-columns:repeat(5,1fr); grid-template-rows:repeat(3,1fr); }
      .fo-single .fo-panel { top:37%; height:60%; left:9%; width:83%; gap:calc(var(--fo-h)*.023); }
      .fo-single .fo-panel .fo-prose { line-height:1.34; max-width:unset; }
      .fo-single .fo-panel h2 { line-height:.97; letter-spacing:-.021em; }
      .fo-single .fo-title-action { height:52%; top:48%; }
      .fo-single .fo-extra { font:500 13px/1.2 var(--sans); bottom:5%; right:8%; padding:.6em .2em; }
      .fo-single .fo-photo:after { display:none; }
      .fo-small .fo-panel { gap:calc(var(--fo-h)*.021); top:4%; height:92%; }
      .fo-small .fo-panel .fo-prose { line-height:1.25; }
      .fo-small .fo-link { padding:.28em 0; }
      .fo-small .fo-eyebrow { font-size:11px; }
      .fo-small:not(.fo-single) .fo-running { display:none; }
      .fo-small:not(.fo-single) .fo-primary { top:6%; height:68%; }
      .fo-small:not(.fo-single) .fo-engraving { bottom:4%; }
      .fo-small.fo-single .fo-mobile-plate { height:29%; }
      .fo-small.fo-single .fo-panel { top:30%; height:68%; }
      .fo-small .fo-extra { display:none; }
      @media (max-height:355px) and (orientation:landscape) {
        .fo-small .fo-panel { left:8%; width:86%; }
        .fo-small .fo-eyebrow { display:none; }
        .fo-small .fo-panel .fo-prose { font-size:12px; line-height:1.1; }
        .fo-small .fo-link { padding:.12em 0; font-size:13px; }
      }
      @media (prefers-reduced-motion:reduce) {
        .fo-room * { transition:none !important; }
      }
    </style>
    <div class="fo-room">
      <div class="fo-world">
        <div class="fo-book">
          <div class="fo-board" aria-hidden="true"></div>
          <div class="fo-block" aria-hidden="true"></div>
          <button class="fo-ribbon" aria-label="Open the index" title="Index" type="button"></button>
          <div class="fo-pages">
            <div class="fo-page fo-verso"></div>
            <div class="fo-page fo-recto"></div>
          </div>
          <div class="fo-cast" aria-hidden="true"><div class="fo-shade"></div></div>
          <div class="fo-air" aria-hidden="true" inert></div>
        </div>
      </div>
    </div>`;
  const find = selector => stage.querySelector(selector);
  const room = find('.fo-room');
  const book = find('.fo-book');
  const verso = find('.fo-verso');
  const recto = find('.fo-recto');
  const ribbon = find('.fo-ribbon');
  const air = find('.fo-air');
  const shade = find('.fo-shade');
  const cast = find('.fo-cast');
  room.style.setProperty('--fo-grain', 'url("' + stock() + '")');
  ribbon.addEventListener('click', () => api.archive());

  const frames = [
    '88% 50%', '50% 46%', '28% 48%', '60% 58%', '50% 48%', '56% 47%',
    '42% 50%', '50% 50%', '73% 49%', '50% 50%', '50% 50%',
    '50% 50%', '50% 50%', '50% 50%'
  ];
  const photo = n => `<img src="${escape(photos[n].src)}" alt="${escape(photos[n].alt)}"
    style="--framing:${frames[n]}" draggable="false">`;

  function plate(n) {
    const data = chapters[n];
    switch (n) {
      case 2:
        return `<a href="${data.href}" class="fo-full fo-team">
          <img alt="The Spellbook team at the ribbon cutting" src="${escape(data.image)}">
          <span>The Spellbook team</span></a>`;
      case 3:
        return `<a href="${data.href}" class="fo-full fo-campus" style="background-image:url(&quot;${campus}&quot;)">
          <div class="fo-device"><img alt="Waterloo campus map interface" src="${escape(data.image)}"></div></a>`;
      case 5:
        return `<div class="fo-proof">${photos.map((_, idx) =>
          `<button type="button" data-fo-photo="${idx}">${photo(idx)}</button>`).join('')}</div>`;
      default: {
        const index = [2, 6, null, null, 5, null, 0][n];
        return `<button type="button" class="fo-photo" data-fo-photo="${index}">
          ${photo(index)}<span class="fo-caption">${escape(photos[index].place)}</span></button>`;
      }
    }
  }

  // Only the settled spread is interactive. The temporary strips are inert print copies.
  function page(n, left) {
    const leaf = document.createElement('article');
    const data = chapters[n];
    leaf.className = 'fo-print' + (left ? ' fo-left' : '') +
      ((n === 2 || (left && n === 5) || (!left && n === 4)) ? ' fo-black' : '');
    const insert = single ? `<div class="fo-mobile-plate">${plate(n)}</div>` : '';
    if (left) {
      leaf.innerHTML = plate(n);
    } else if (n === 0) {
      leaf.classList.add('fo-titlepage');
      leaf.innerHTML = `${insert}
        ${single ? '' : '<div class="fo-running">Selected work&nbsp; &nbsp; 2026</div>'}
        <div class="fo-primary"><h1><span>Abeer</span> <span>Das</span></h1>
          <p class="fo-role">${escape(data.label)}</p></div>
        <img class="fo-engraving" src="${waterfront}" alt="The Golden Gate Bridge and the CN Tower share a shoreline beneath the flags of Bangladesh and Canada.">
        <button type="button" class="fo-title-action" data-fo-go="1" aria-label="Turn to the first project"></button>`;
    } else {
      const title = n === 1 && !single && !short ? 'Theory<br>Ventures' : escape(data.title);
      const link = n === 6 ? data.href.replace('mailto:', '') : data.cta;
      const extra = n === 6 ? '<button type="button" class="fo-extra" data-fo-go="0">Back to cover</button>' : '';
      leaf.innerHTML = `${insert}<div class="fo-panel">
        <div class="fo-eyebrow">${escape(data.label)}</div>
        <h2 class="${n === 2 ? 'fo-compact' : ''}">${title}</h2>
        <p class="fo-prose">${escape(data.body)}</p>
        <a class="fo-link" href="${escape(data.href)}">${escape(link)}</a>
      </div>${extra}`;
    }
    return leaf;
  }

  book.addEventListener('click', e => {
    const photoButton = e.target.closest('[data-fo-photo]');
    const jump = e.target.closest('[data-fo-go]');
    if (photoButton) api.gallery(Number(photoButton.dataset.foPhoto));
    if (jump) api.go(Number(jump.dataset.foGo));
  });

  let width = 0, height = 0, pw = 0, ph = 0, single = false, short = false;
  let current = '', count, blades, moving = false, previous = null;
  const put = (key, px) => room.style.setProperty('--fo-' + key, px.toFixed(2) + 'px');
  function resize(w, h) {
    width = w;
    height = h;
    single = h > w * 1.15 || (w < 700 && h >= w * .94);
    const available = Math.max(156, h - 148);
    if (single) {
      pw = Math.round(Math.min(w * .845, available * .69));
      ph = Math.round(Math.min(available * .855, pw * 1.54));
    } else {
      pw = Math.round(Math.min(w * .411, Math.max(available * .79, Math.min(380, available * 1.3))));
      ph = Math.round(Math.min(pw * 1.24, available * .865));
    }
    short = single ? ph < 448 : ph < 375;
    count = single ? 13 : 21;
    room.classList.toggle('fo-single', single);
    room.classList.toggle('fo-small', short);
    put('w', pw);
    put('h', ph);
    put('camera', pw * (single ? 4.8 : 5.6));
    put('title', Math.min(pw * .346, ph * .283));
    put('heading', single ? Math.min(pw * .14, ph * .108) : Math.min(pw * .186, ph * .176));
    put('body', short ? clip(Math.min(pw * .047, ph * .062), 13, 16)
      : single ? clip(pw * .048, 16, 21) : clip(pw * .042, 16, 23));
    current = '';
  }

  function buildTurn(i) {
    const front = page(i, false);
    const back = single ? null : page(i + 1, true);
    const armature = document.createDocumentFragment();
    const sw = pw / count;
    // Each edge overlaps its neighbour by less than a CSS pixel to cover subpixel raster gaps.
    function piece(master, offset) {
      const el = document.createElement('div');
      el.className = 'fo-facet';
      el.style.width = (sw + .9) + 'px';
      const image = master.cloneNode(true);
      image.style.left = -offset + 'px';
      el.appendChild(image);
      armature.appendChild(el);
      return el;
    }
    blades = Array.from({length: count}, (_, j) => ({
      front: piece(front, j * sw),
      back: back && piece(back, (count - 1 - j) * sw)
    }));
    air.replaceChildren(armature);
  }

  function spread(i, turning) {
    const key = (turning ? 'turn' : 'rest') + i;
    if (current === key) return;
    current = key;
    if (!single) verso.replaceChildren(page(i, true));
    recto.replaceChildren(page(i + Number(turning), false));
    room.classList.toggle('fo-turning', turning);
    moving = turning;
    cast.hidden = !moving;
    if (turning) {
      buildTurn(i);
      previous = null;
    } else {
      air.replaceChildren();
      blades = null;
    }
  }

  const radians = Math.PI;
  const transform = (x, z, a) =>
    `translate3d(${x.toFixed(3)}px,0,${(z+.55).toFixed(3)}px) rotateY(${a.toFixed(6)}rad)`;

  function bend(t) {
    const angle = t * radians;
    const lift = Math.sin(angle);
    const sw = pw / count;
    let x = 0, z = 0;
    const outline = [];
    const gutter = single ? 0 : pw;
    // Integrate the sheet tangent over constant arc-length strips. The fore-edge
    // lags the spine, exposing a gently concave reverse at the top of the turn.
    for (let j = 0; j < count; j++) {
      const {front, back} = blades[j];
      const u = (j + .5) / count;
      const a = angle + (0.52 - u) * 1.36 * lift;
      front.style.transform = transform(x, z, -a);
      front.style.setProperty('--fo-occlusion', (lift * (.025 + .21 * u)).toFixed(3));
      x += sw * Math.cos(a);
      z += sw * Math.sin(a);
      if (back) {
        back.style.transform = transform(x, z, radians - a);
        back.style.setProperty('--fo-occlusion', (lift * (.28 - .24 * u)).toFixed(3));
      }
      // The key light comes from the upper left. Project the same mesh onto the book.
      outline.push([gutter + x + z * .4, z * .2]);
    }
    const tips = [
      [gutter,0], ...outline, ...outline.slice().reverse().map(([x,y]) => [x, ph + y]), [gutter,ph]
    ];
    shade.style.clipPath = 'polygon(' + tips.map(([x,y]) => x.toFixed(1)+'px '+y.toFixed(1)+'px').join(',') + ')';
    cast.style.filter = `blur(${2 + 11 * lift}px)`;
    shade.style.opacity = String(.5 - .27 * lift);
  }

  return function paintFolio({p, time, w, h, mx, my, reduced}) {
    if (!w || !h) return;
    if (w !== width || h !== height) resize(w, h);
    const progress = clip(p, 0, chapters.length - 1);
    const base = Math.floor(progress);
    const f = reduced ? Math.round(progress - base) : clip((progress - base - .015) / .97);
    const turning = f > .001 && f < .999;
    spread(turning ? base : Math.round(progress), turning);
    if (moving && (previous !== f || previous == null)) bend(f);
    previous = f;
    const t = reduced ? 0 : time;
    const x = reduced ? 0 : mx;
    const y = reduced ? 0 : my;
    const lift = Math.sin(f * radians);
    const intro = 1 - ease(clip(progress));
    const float = Math.sin(.82*t) * 1.6;
    const zoom = 1 - lift * .051;
    const rot = reduced ? -.8 : (-.5 - intro*2.85 + .9*Math.sin(progress*1.8) + x * .75);
    const pitch = reduced ? 2 : 7.2 - y*2.3 - 4*lift + .5*Math.sin(t*.42);
    const yaw = reduced ? 0 : x * 3.1 - 4.4*intro + 2.35*Math.sin(progress*2) + .4*Math.sin(t*.46);
    book.style.transform = `translate3d(-50%,calc(-50% + ${float}px),0)
      rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${rot}deg) scale(${zoom})`;
    ribbon.style.transform = `translateZ(-3px) rotate(${-4 - 5*lift + x*2 + Math.sin(t*1.1)}deg)`;
    put('shift', x * 22 + 5 * Math.sin(t*.2));
  };
};
