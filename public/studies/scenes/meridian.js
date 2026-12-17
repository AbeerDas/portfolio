/* Meridian · two local times on a single 24-hour dial.
   The globe, graticule and routes use the same orthographic camera.
   All artwork is rendered locally, including the stipple map. */
window.studyArt.meridian = function drawMeridian(api) {
  'use strict';
  const { stage, photos, chapters } = api;
  const root = document.documentElement;
  const gold = '#dfbd84', pearl = '#eeeae1';
  root.style.setProperty('--bg', '#080909');
  root.style.setProperty('--ink', pearl);
  root.style.setProperty('--accent', gold);
  document.body.style.background = '#080909';

  stage.innerHTML = `
    <style>
      .meridian { position:absolute; inset:0; isolation:isolate; overflow:hidden; color:var(--ink);
        background:radial-gradient(ellipse 62% 88% at 74% 46%, #191919 0%, #0e0f0f 42%, #080909 79%); }
      .meridian * { box-sizing:border-box }
      .meridian canvas { position:absolute; inset:0; width:100%; height:100%; pointer-events:none }
      .meridian .md-copy { position:absolute; z-index:2; left:6.2%; top:50%; width:38.7%;
        font-family:var(--sans); font-weight:400; text-align:left; pointer-events:none }
      .meridian .md-kicker, .meridian .md-city, .meridian .md-cta { font:400 12px/1.4 var(--mono);
        text-transform:uppercase; letter-spacing:.15em; color:var(--accent) }
      .meridian .md-name { font-family:var(--serif); font-style:normal; font-weight:400; line-height:.94;
        font-size:min(9.45vw,18vh); margin:.14em 0 .21em -.032em; padding:0; letter-spacing:-.021em;
        color:var(--ink); text-wrap:balance }
      .meridian .md-copy[data-page="1"] .md-name { font-size:min(8.15vw,13.2vh) }
      .meridian .md-intro { margin:0; max-width:37ch; font:400 clamp(16px,1.26vw,21px)/1.52 var(--sans);
        letter-spacing:-.015em; text-wrap:pretty; color:#c3c1bc }
      .meridian .md-cta { display:inline-block; cursor:pointer; text-decoration:none; padding:9px 0;
        letter-spacing:.105em; color:var(--ink); border:0; border-bottom:1px solid #a4875a;
        margin-top:clamp(14px,3.2vh,38px); background:none; pointer-events:auto; transition:color .2s }
      .meridian .md-cta:hover { color:var(--accent) }
      .meridian .md-clocks { display:flex; align-items:start; gap:clamp(24px,3.8vw,74px); margin-top:min(6.4vh,5vw) }
      .meridian .md-clocks[hidden], .meridian .md-cta[hidden] { display:none }
      .meridian .md-clock { display:grid; grid-template-columns:min-content 1fr; align-items:center; gap:6px 10px }
      .meridian .md-clock svg { grid-column:1/-1; width:100%; height:clamp(24px,4.4vh,56px);
        margin:0 0 4px; stroke-width:1.2; stroke:#c9c5bc; fill:none; opacity:.85 }
      .meridian .md-clock:nth-child(2) svg { stroke:var(--accent) }
      .meridian .md-city { grid-column:1/-1; font-size:11px; letter-spacing:.11em; white-space:nowrap; color:#c9c5bc }
      .meridian .md-clock:nth-child(2) .md-city { color:var(--accent) }
      .meridian time { font:400 clamp(24px,2.2vw,36px)/1.12 var(--sans); letter-spacing:-.021em;
        font-variant-numeric:tabular-nums; white-space:nowrap; color:var(--ink) }
      .meridian .md-secs { font:400 12px var(--mono); color:#aaa7a1; align-self:end; margin-bottom:.27em }
      .meridian .md-slide { display:block; position:absolute; z-index:1; border:0; padding:0;
        opacity:0; transform-origin:50% 50%; will-change:transform,opacity; aspect-ratio:1.66; overflow:hidden;
        box-shadow:0 26px 48px #000a, 0 8px 18px #0007; background:#101110; cursor:pointer }
      .meridian .md-slide::before { content:''; position:absolute; inset:0; z-index:1; pointer-events:none;
        border:1px solid #faf0d650; background:linear-gradient(117deg,#fff1 0%,transparent 32%,transparent 74%,#eed7a50c) }
      .meridian .md-slide img { display:block; width:100%; height:100%; object-fit:cover; filter:saturate(.25);
        transition:filter .4s, transform .75s cubic-bezier(.2,.7,.2,1) }
      .meridian .md-slide:hover img, .meridian .md-slide:focus-visible img { transform:scale(1.032); filter:saturate(.81) }
      .meridian .md-slide.md-print { aspect-ratio:4/5; background:#d5cfc2; padding:4px }
      .meridian .md-slide.md-print img { filter:saturate(.63) }
      .meridian .md-slide.md-print:hover img, .meridian .md-slide.md-print:focus-visible img { filter:saturate(1) }
      .meridian .md-slide:focus-visible, .meridian .md-cta:focus-visible { outline:2px solid var(--accent); outline-offset:5px }
      .meridian .md-slide[aria-hidden="true"] { pointer-events:none }
      .meridian .md-wheel { position:absolute; z-index:1; border-radius:50%; touch-action:pan-y; cursor:grab }
      .meridian .md-wheel:active { cursor:grabbing }
      .meridian .md-wheel[hidden] { display:none }
      .meridian.md-portrait { background:radial-gradient(ellipse 85% 51% at 50% 32%, #191919, #0d0e0e 62%, #080909 100%) }
      .meridian.md-portrait .md-copy { left:6%; width:88%; top:auto; bottom:max(80px,10%); text-align:center }
      .meridian.md-portrait .md-kicker { font-size:11px }
      .meridian.md-portrait .md-name, .meridian.md-portrait .md-copy[data-page="1"] .md-name {
        font-size:min(15vw,8.6vh); white-space:nowrap; margin:.15em 0 .19em 0 }
      .meridian.md-portrait .md-copy[data-page="1"] .md-name { font-size:min(11.3vw,7.4vh) }
      .meridian.md-portrait .md-intro { font-size:16px; line-height:1.37; margin:auto; max-width:36ch; text-wrap:balance }
      .meridian.md-portrait .md-clocks { justify-content:center; margin-top:2.6vh; gap:11vw }
      .meridian.md-portrait .md-clock { display:flex; flex-direction:column; align-items:center; gap:4px }
      .meridian.md-portrait .md-clock svg, .meridian.md-portrait .md-secs { display:none }
      .meridian.md-portrait .md-city { font-size:10px }
      .meridian.md-portrait time { font-size:20px }
      .meridian.md-portrait .md-cta { padding:8px 0; margin-top:1.4vh }
      @media(max-height:700px) {
        .meridian.md-portrait .md-copy { bottom:72px }
        .meridian.md-portrait .md-intro { font-size:15px; line-height:1.28 }
        .meridian .md-clock svg { display:none }
        .meridian .md-clocks { margin-top:3vh }
      }
      @media(max-height:520px) {
        .meridian:not(.md-portrait) .md-copy { width:42%; left:5% }
        .meridian:not(.md-portrait) .md-name,
        .meridian:not(.md-portrait) .md-copy[data-page="1"] .md-name { font-size:min(6.35vw,11vh); margin:.12em 0 .26em }
        .meridian .md-intro { font-size:15px; line-height:1.29 }
        .meridian .md-clock { display:block }
        .meridian .md-city, .meridian .md-kicker { font-size:10px }
        .meridian .md-clock time { display:block; font-size:18px }
        .meridian .md-clock .md-secs { display:none }
        .meridian .md-cta { padding:5px 0; margin-top:8px }
      }
      @media(max-height:390px) {
        .meridian .md-clocks { display:none }
      }
      @media(prefers-reduced-motion:reduce) {
        .meridian .md-slide img { transition:none }
      }
    </style>
    <div class="meridian">
      <canvas aria-hidden="true"></canvas>
      <div class="md-wheel" aria-hidden="true"></div>
      <section class="md-copy" aria-live="polite">
        <div class="md-kicker"></div>
        <h1 class="md-name"></h1>
        <p class="md-intro"></p>
        <div class="md-clocks">
          <div class="md-clock">
            <svg aria-hidden="true" viewBox="0 0 132 46" preserveAspectRatio="xMinYMax meet">
              <path d="M0 40h132M2 35h122m-104 5V12l3-6 3 6v28m-6-17h6m-6-6h6m-6 12h6m46 11V12l3-6 3 6v28m-6-17h6m-6-6h6m-6 12h6M1 31Q14 27 23 10Q49 50 75 10Q82 26 97 32m-83-10v13m18-13v13m8-6v6m9-5v5m9-6v6m8-13v13m17-13v13m18 5V23h5v-8h6v25m4 0V26l5-20 5 20v14"/>
            </svg>
            <span class="md-city">San Francisco</span><time></time><span class="md-secs"></span>
          </div>
          <div class="md-clock">
            <svg aria-hidden="true" viewBox="0 0 132 46" preserveAspectRatio="xMinYMax meet">
              <path d="M0 40h132M2 40V28h9v12m3 0V24h6v16m3 0V19h8v21m2 0V30h5v10m3 0q8-16 23 0m-11-8 2-13-4-2v-2h10v2l-4 2 3 16M56 15V2m-2 9h4m-3 11h3m9 18V29h7V16h8v24m-5-24v-3h3v3m5 24V28h4V22h6v18m3 0V14h7v26m2 0V23h8v17m3 0V31h9v9"/>
            </svg>
            <span class="md-city">Toronto</span><time></time><span class="md-secs"></span>
          </div>
        </div>
        <a class="md-cta"></a>
      </section>
    </div>`;

  const find = sel => stage.querySelector('.md-' + sel);
  const frame = stage.querySelector('.meridian');
  const canvas = frame.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const wheel = find('wheel'), copy = find('copy'), cta = find('cta');
  const clockNodes = Array.from(frame.querySelectorAll('.md-clock'));
  const clocks = ['America/Los_Angeles', 'America/Toronto'].map(timeZone =>
    new Intl.DateTimeFormat('en-GB', { hourCycle:'h23', hour:'2-digit', minute:'2-digit', timeZone }));
  const TAU = Math.PI * 2, rad = Math.PI / 180;
  const { sin, cos, sqrt, max, min, abs, floor, round } = Math;
  const clamp = x => max(0, min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const mix = (a, b, t) => a + (b-a) * t;
  const goldRGB = '232,194,126';
  let seed = 807;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const slides = [];
  function makeSlide(src, text, page, index) {
    const isPhoto = page === 5;
    const card = document.createElement(isPhoto ? 'button' : 'a');
    if (isPhoto) {
      card.type = 'button';
      card.onclick = () => api.gallery(index);
    } else {
      card.href = chapters[page].href;
    }
    card.className = 'md-slide' + (isPhoto ? ' md-print' : '');
    card.setAttribute('aria-label', text);
    const img = new Image();
    img.alt = ''; img.decoding = 'async'; img.src = src;
    card.append(img);
    frame.append(card);
    slides.push({card, page, index, state:null});
  }
  for (let i = 1; i < 5; i++) makeSlide(chapters[i].image, chapters[i].title, i, 0);
  [8, 0, 10].forEach(i => makeSlide(photos[i].src, photos[i].alt, 5, i));
  let chapter = -1, oldSecond = -1, oldMinute = -1, hours = [0, 0];
  function updateChapter(page) {
    const item = chapters[page];
    chapter = page;
    copy.dataset.page = String(page);
    find('kicker').textContent = item.label;
    find('name').textContent = item.title;
    find('intro').textContent = item.body;
    cta.textContent = item.cta;
    cta.href = item.href;
    cta.hidden = !page;
    cta.onclick = page === 5 ? event => { event.preventDefault(); api.gallery(0); } : null;
    find('clocks').hidden = page !== 0;
  }
  function updateClock() {
    const now = new Date();
    const second = now.getSeconds(), minute = floor(now.getTime()/60000);
    if (oldMinute !== minute) {
      oldMinute = minute;
      clocks.forEach((formatter, i) => {
        const value = formatter.format(now);
        clockNodes[i].querySelector('time').textContent = value;
        const [h,m] = value.split(':').map(Number);
        hours[i] = h + m / 60;
      });
    }
    if (oldSecond !== second) {
      oldSecond = second;
      clockNodes.forEach(node => node.querySelector('.md-secs').textContent = String(second).padStart(2, '0'));
    }
    return second + now.getMilliseconds() / 1000;
  }

  // A small, hand-plotted coastline mask in longitude / latitude. Lakes
  // are cut out separately to keep the Toronto end of the route legible.
  const land = [
    [-168,65,-163,66,-166,69,-156,71,-150,70,-142,70,-137,69,-133,70,-128,70,-124,70,-124,72,-117,69,-114,68,-110,68,-107,66,-101,68,-99,70,-96,68,-94,72,-91,70,-93,66,-88,68,-91,70,-88,71,-84,69,-86,66,-89,65,-89,64,-94,62,-94,59,-92,57,-88,56,-84,55,-82,53,-80,51,-79,54,-77,56,-78,59,-78,62,-75,62,-71,61,-69,59,-65,60,-64,57,-60,55,-57,54,-56,51,-59,51,-65,50,-69,48,-71,47,-64,49,-65,46,-62,46,-60,47,-60,46,-65,43,-66,44,-65,45,-67,45,-70,43,-70.6,42,-70,41.7,-73.8,40.6,-74,39.5,-75.5,39.5,-75,38,-76,37,-75.5,35.5,-78,34,-80.8,32,-81.4,30,-80,26,-80.5,25,-81.5,25.3,-82.7,28,-82.8,29,-84.5,30,-85.3,29.6,-87.5,30.5,-89,30,-89.2,29,-90.5,29.3,-92.2,29.6,-94,29.5,-97.4,27.5,-97,25,-97.9,22,-96,19,-94.6,18,-92,18.7,-90.3,19.5,-90.2,21.1,-87,21.5,-86.9,20.1,-88.4,18.7,-88.2,16,-84.9,15.9,-83.1,15,-83.6,11,-82.3,9.4,-80,9.3,-78,9.5,-77,8.5,-77.6,7.2,-79.4,9,-80,8.1,-80.6,7.4,-83,8.5,-84.9,9.8,-86.1,11.7,-87.7,13.3,-89.7,13.5,-92.6,15,-95,16,-97.8,15.8,-101,17.2,-105.6,19.7,-105.2,22,-107,24,-109.5,26.8,-112,29.4,-113.7,31.4,-114.7,31.6,-113.5,28.9,-111,26.6,-109.5,23.2,-110,22.9,-112,25.2,-113.2,27.8,-114.9,28.7,-116.8,31.9,-117.2,32.6,-118.3,33.8,-120.5,34.4,-121.7,36.4,-122.5,38,-124.3,40.4,-124.5,43.5,-124,46.3,-124.7,48.4,-122.4,47.9,-123.2,49.3,-126,50.8,-128,52,-130.4,55,-135,58,-139,59.8,-146.3,60.8,-149,60,-151,59,-152,61,-155,58,-161,55,-165,54,-160,56.9,-157,58.6,-162,58.5,-165.7,60.1,-166,62.7,-161,64,-166,64],
    [-128,50.9,-126,50.7,-123.6,48.4,-125.2,49.2],[-59,48,-57,50,-55.9,51.5,-56.1,49.5,-54.3,49.6,-52.7,47,-55.5,47,-58,47.4],
    [-82,62,-85,64,-85,66,-80,65,-77,66,-83,69,-88,72,-85,73,-79,72,-75,73,-71,71,-67,70,-63,67,-68,66,-64,65,-67,63,-75,65,-74,63,-77,62],[-118,72,-113,73,-116,74,-112,74.5,-105,73,-103,71,-107,69,-115,69.2],[-126,72,-124,75,-118,75,-116,73,-121,72],[-111,75.4,-102,75.5,-99,78,-107,77],[-97,74,-95,75,-96,78,-90,80,-85,78,-88,74],[-86,76,-86,80,-78,82,-69,83,-61,82,-69,80,-73,77,-80,76],[-99,70,-98,73,-96,71],
    [-73,78,-68,76,-58,75,-54,72,-52,68,-54,67,-51,63,-45,59.8,-42.4,60.4,-40,64.5,-37,65.6,-32,68,-24,70,-21,71,-24,73,-20,75,-19,78,-13,81,-25,82,-31,83.5,-47,83.8,-57,82,-61,80,-69,80],
    [-85,22,-82,23.1,-79,22.4,-77,21.8,-74.3,20,-77.7,19.8,-81.4,22,-84,21.7],[-74.6,18.3,-72.8,19.8,-70.2,19.9,-68.3,18.3,-71.5,18.1],[-78.4,18.5,-76,18.5,-76.7,17.8,-78,17.8],[-67.5,18.6,-65.3,18.4,-66.3,18],[-78,26,-77,27,-76.6,24.9],
    [-77,8.8,-73,11.5,-71,12.3,-71.8,10,-70,11.7,-65,10.2,-62,10.5,-59.7,8.3,-56,5.8,-52,4.7,-50,1,-48.3,-.7,-45,-1,-42,-2.8,-38,-4.2,-35,-5.6,-34.8,-7.7,-37.4,-11.2,-39,-13,-39.5,-17,-40,-19,-41,-21,-42,-23,-45,-23.2,-46,-24,-48.5,-25.5,-48.5,-28,-50,-30,-52,-32.6,-54.6,-34.8,-57.4,-34.5,-58.4,-35,-57,-36.5,-57.6,-38,-60,-39,-62,-39,-62.4,-41.1,-65,-41,-64.8,-43,-66.7,-45,-65.8,-47.5,-68,-49.8,-69,-52,-65.4,-54.5,-68,-55.6,-72,-54.5,-75,-52,-74,-49,-75.5,-47,-73,-44,-74,-41.5,-73.1,-37,-71.5,-33,-71.4,-30,-70.4,-24,-70.2,-18.1,-76.8,-14,-79,-9,-81.2,-6,-81,-4,-80.3,-2,-80,1.1,-78.3,2.4,-77,4.4,-78,7],
    [-24,65,-23,66.5,-20,66.2,-17,66.7,-13,65,-16,63.5,-20,63.3,-22.6,64],[-5,50,-3.4,51.4,-5.4,51.7,-4.6,53.3,-3,53.6,-4.9,55.1,-6.2,57,-5.2,58.4,-3,58.6,-3,57.8,-1.7,57.4,-2.6,56,-.2,54,-.3,53,1.7,52.5,1.4,51.2,-1.4,50.7],[-10.4,51.6,-10,53.4,-9.7,54.3,-7.7,55.2,-6.2,55,-6,53,-7,52],
    [-9.4,36.8,-8.8,43.5,-3,43.6,-1.2,43.5,-1.1,46.3,-4.7,48.5,-1.5,48.8,1.5,50.3,4.5,52,8,54,8.5,56,10,57.7,10.8,54.9,14,54.1,18,54.6,20,54.5,22,57.5,24.8,57,23.6,59.3,29,60.1,22,60,21,62,25.4,65.5,22.4,65.8,17,62.6,17.9,59.2,15.7,56,13,55.4,11.1,58,10.6,59.6,7.1,58,5.3,59,5,62,9.3,63.8,13,66,16,69,23,70.7,29,70,37,68,41,67,38,66,32.7,66.4,35.8,64,42.5,64.6,43.4,68.4,50.5,68.3,58,69.5,65,69.4,67,73.1,71,72.6,72.5,67,75.5,71.7,82,73.7,88,74,96.5,76,105,77.6,113,73.7,120,72.7,126,73.5,129,71.7,137,72,142,72.8,151.8,71.3,159.5,70.5,161.5,68.8,170,69.7,176.5,69,180,68,180,65.3,175,64,178,62.5,168.3,60,162,58,163,56.4,156.5,50.6,155.4,55.1,160.4,60.8,152,59,147,59.6,142,58.6,137.7,54.5,141.4,52.6,139,48,135,43.8,131.2,42.5,129.5,40.4,127.7,39.7,129.6,36.5,128.6,34.9,126.3,34.4,126.9,37.4,124.3,39.8,121.4,38.8,121.8,40.9,119.1,39,119.1,37.1,122.9,37.4,120.2,35.2,121.8,31,119.3,25,115.7,22.8,110,21.1,108.1,21.5,105.7,19.7,108.4,16,109.1,11.2,105,8.7,104.6,10.6,101.5,12.6,100.2,13.2,99.6,10,102.2,6.1,104.2,1.4,102,2.3,98.3,6.9,98.1,11.7,97.6,16.6,94.7,15.8,93.7,19.5,91,22.6,88.2,21.6,85,19.5,80.2,15.6,80.3,10,77.3,8.1,75.2,12.7,73.1,16.4,72.5,21,70.7,20.6,68.5,22.4,70,23.2,66.6,25.4,57.3,25.1,56.2,27.2,52.1,27.7,48.2,30,49.6,25.7,51.6,25.5,53.3,24.1,56.5,26,56.7,24.2,59.8,22.4,57,18.6,52,16.3,48.3,14.4,43.6,12.6,40.7,18.3,38,22.2,34.5,28,35,32.6,36,36.3,32,36,29.3,36.1,26.7,37.3,26.4,40,32.3,42,37,41,41.7,41.8,38.5,45,35.4,44.4,33.5,46,30,45.8,27.5,41.4,24,40.8,23.2,36.5,20.6,38.5,18.7,42.5,13.7,45.7,12.3,44.1,16,41.4,18.3,40,16.4,39.6,15.8,38.1,14.8,40.1,11,42.4,9.5,44.2,7,43.7,4,43.4,2,41.3,.4,40.5,-.2,38.9,-1,37.5,-4,36.8,-6,36,-7,37.1],
    [-17.4,14.7,-16.1,19,-16.9,21.8,-13,27.4,-9.5,30,-9,32.1,-6,35.7,3.5,36.8,10,37.3,11,34,10.6,33.1,13.7,32.5,18.7,30.4,20.7,32.4,24.4,31.8,29.8,31.5,32.6,31,34.7,29.7,33,27.6,34.6,24.5,37.3,19.9,39.9,15.2,43,11.8,46,10.9,51.3,11.9,49.9,7.8,46,3.1,42,-.7,40,-4,39.3,-7.5,40.5,-12,40.8,-15,35.6,-18.7,34.7,-20,35.5,-24,33,-26,31,-30,27,-33,23,-34.2,18.4,-34.5,16.4,-29,14.1,-24,12,-18,13.1,-12,12.4,-6,9.1,-2.2,9.9,3.8,6,4.3,4,6.4,1,6.1,-5,5,-9,4.6,-14,8.2,-15.5,11.5],
    [43.3,-24,44,-20,44.4,-16.1,48.8,-13,49.6,-11.9,50.3,-15.2,47.4,-24,45,-25.6], [80,9.8,81.6,7.2,80.2,5.7,79.8,7.7],
    [8.4,41.1,9.8,41.1,9.4,38.8,8.5,39.4],[12.4,37.7,15.5,38.3,15.1,36.8],[47,46,49,47,52.5,47.1,52,43,54.8,41,53,37.3,49.1,37.4,49.7,40.2,47,43],
    [129.6,33.5,132,33.6,131,31.1,130.4,31.1],[131,34.1,135,35.9,138,37,139.7,40.9,141.7,41.5,141.8,38.2,140.5,35.4,138.1,34.6,135.6,33.4,134.5,34.7],[139.9,41.4,140.7,43,142,45.4,145.4,43.6,144,42.7,141,42.7],[141.8,54.2,143.7,51.5,143.2,47.7,141.9,46.5],[120.2,22,120,24,122,25.3,121.7,22.9],
    [95,5.5,99,4,105,-2,106,-6,103.3,-5.2,99,.6],[105.5,-5.9,111,-6.6,115,-8.1,112.2,-8.5,106,-7.6],[109,1.8,113,3.9,117.5,7.1,119.1,4.8,116.4,-3.3,112.6,-3.5,108.9,-1.3],[120.5,18.6,122.8,18,122.8,14.9,120.7,13.6],[123.5,8.1,126,9.6,126.4,6,124,6.5],[130.6,-.9,135,-1.7,140,-2.3,145,-4.9,149,-6,151,-10.4,146,-8.4,142.5,-9.1,138,-5,134.7,-3.9],[119,-5.5,120,1,125.3,1.6,121,-.8,123,-4.3,121,-3],
    [113,-21.5,115.7,-20.4,120.9,-18.2,123.9,-14,126.7,-13.3,128,-15.1,130.3,-12.4,135.9,-11,135.8,-14.8,139.9,-17.5,141.3,-15.6,142.6,-10.6,145.3,-14.7,146.9,-19.3,149.8,-21.3,153.5,-26.6,153,-31.4,150.2,-35,149.9,-37.5,146,-39.1,143.8,-38,140.1,-37.9,137,-34,137.7,-32.8,134.9,-34.7,132,-32,128.9,-31.7,124.1,-33.8,120.5,-33.8,116,-35.1,114.9,-33.5,115.5,-30.8,113.2,-25.7],[144.6,-40.7,148.2,-41.1,147,-43.7,145.3,-42.4],[166.3,-45.4,169.3,-43.3,174.2,-40.6,173.1,-43.3,170.1,-46.6,167,-46.2],[172.5,-34.2,175.5,-36.9,178.7,-37.6,176.1,-39.3,174.8,-41.7,173.8,-39.1,174.6,-36.7],
    [-160,22.2,-159.3,22.4,-159.4,21.6],[-158.4,21.8,-157.6,21.4,-158.1,21.2],[-156.2,20.3,-154.8,19.5,-155.8,18.9],
    [-180,-90,-180,-78,-156,-76,-146,-75,-118,-73,-106,-74,-88,-72,-67,-66,-61,-63,-63,-70,-77,-78,-53,-82,-30,-74,-16,-71,5,-70,28,-70,48,-67,78,-67,92,-64,127,-67,154,-70,170,-77,180,-79,180,-90]
  ];
  const lakes = [
    [-92,46.6,-89,48.1,-86.4,48.9,-84.4,46.8,-86.4,46.5,-88,47.2,-90,46.5],
    [-87.9,45,-85.8,45.8,-86.1,43.4,-86.8,41.8,-87.7,41.9,-87.9,43.6],
    [-84.6,45.9,-81.3,45.7,-79.9,45,-82.5,43.1,-84,44.5],
    [-83.4,42.1,-79.1,42.9,-81.4,41.5,-83,41.4],[-79.8,43.3,-76.3,44.2,-76.1,43.6,-78,43.2],
    [-113,62,-109,62.9,-114,61,-117,61.8],[-119,66.5,-122.6,65.7,-119,65,-117,66.4],[-99,53.8,-96.8,50,-97.1,53.2],
    [47,46,49,47,52.5,47.1,52,43,54.8,41,53,37.3,49.1,37.4,49.7,40.2,47,43],[32.4,-2.6,32.8,.2,34.4,-.4,34,-2.5]
  ];
  // Local Cartesian frame. The camera looks down the +Z axis.
  function vec(lon, lat) {
    const a = lon * rad, b = lat * rad;
    return [sin(a) * cos(b), sin(b), cos(a) * cos(b)];
  }
  function engraving() {
    const plate = document.createElement('canvas');
    const k = 5, width = plate.width = 360*k;
    plate.height = 180*k;
    const pen = plate.getContext('2d');
    pen.setTransform(k, 0, 0, -k, width*.5, plate.height*.5);
    function trace(region) {
      pen.beginPath(); pen.moveTo(region[0], region[1]);
      for (let j=2; j<region.length; j+=2) pen.lineTo(region[j], region[j+1]);
      pen.closePath(); pen.fill();
    }
    land.forEach(trace);
    pen.globalCompositeOperation = 'destination-out';
    lakes.forEach(trace);
    const mask = pen.getImageData(0, 0, width, plate.height).data;
    const points = [];
    const rows = 248;
    const hit = (x,y) => mask[(x+width*y)*4+3] > 118;
    for (let j=1; j<rows; j++) {
      const lat = -90 + j*180/rows, columns = round(cos(lat*rad) * rows * 2);
      for (let i=0; i<columns; i++) {
        const lon = -180+(i+.25+.5*(j%2))*360/columns;
        const x = floor((lon+180)*k+rand()*4-2), y = floor((90-lat)*k+rand()*4-2);
        if (!hit(x,y)) continue;
        const shore = !(hit(x+5,y) && hit(x-5,y) && hit(x,y+5) && hit(x,y-5));
        const intensity = shore ? .88+.12*rand() : .39 + .54*rand();
        points.push(...vec(lon,lat), intensity);
      }
    }
    return new Float32Array(points);
  }
  const map = engraving();

  // Hardware point sprites keep the dots round and individually lit as the
  // globe turns. A lower-density Canvas path also runs offline without WebGL.
  function pearlDots() {
    const sheet = document.createElement('canvas');
    const gl = sheet.getContext('webgl', { alpha:true, antialias:false, depth:false });
    if (!gl) return null;
    const program = gl.createProgram();
    function stageShader(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    stageShader(gl.VERTEX_SHADER, `
      attribute vec4 point;
      uniform mat3 view;
      uniform float diameter;
      varying vec4 ink;
      void main() {
        vec3 n = view * point.xyz;
        float lit = max(0., dot(n,normalize(vec3(-.73,.67,.56))));
        float spec = pow(max(0.,dot(n,normalize(vec3(-.46,.36,.85)))),15.);
        float dim = smoothstep(0.,.24,n.z);
        vec3 c = mix(vec3(.59,.62,.64),vec3(1.,.975,.92),lit) + spec*.2;
        float power = (.51+.68*lit+.26*spec)*point.w;
        ink = vec4(c, clamp(power,0.,1.)*dim);
        gl_Position = vec4(n.xy, n.z<0. ? 2. : 0., 1.);
        gl_PointSize = max(1.05,diameter*(.68 + .42*point.w)*(.6+.4*dim));
      }`);
    stageShader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec4 ink;
      void main() {
        float edge = 1. - smoothstep(.24,.5,length(gl_PointCoord-vec2(.5)));
        gl_FragColor = vec4(ink.rgb, ink.a * edge);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, map, gl.STATIC_DRAW);
    const slot = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot,4, gl.FLOAT, false,0,0);
    const view = gl.getUniformLocation(program, 'view');
    const dotSize = gl.getUniformLocation(program, 'diameter');
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return function paint(matrix, radius, pixels) {
      if (gl.isContextLost()) return false;
      const dim = max(460,min(1552, round(pixels/24)*24));
      if (sheet.width !== dim) {
        sheet.width = sheet.height = dim;
        gl.viewport(0,0,dim,dim);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(dotSize, dim*.00472);
      gl.uniformMatrix3fv(view, false, matrix);
      gl.drawArrays(gl.POINTS, 0, map.length/4);
      ctx.drawImage(sheet,-radius,-radius,radius*2,radius*2);
      return true;
    };
  }
  const printDots = pearlDots();
  function stipple(m, r, dpr) {
    if (printDots && printDots(m,r,2*r*dpr)) return;
    ctx.save();
    const size = max(1,r*.0094);
    ctx.fillStyle = '#f9f6ee';
    for (let i=0; i<map.length; i+=4) {
      const a = map[i], b = map[i+1], c = map[i+2];
      const z = a*m[2] + b*m[5] + c*m[8];
      if (z <= 0) continue;
      const x = a*m[0] + b*m[3] + c*m[6], y = a*m[1] + b*m[4] + c*m[7];
      ctx.globalAlpha = map[i+3] * min(1,z*5) * clamp(.48 - x*.44 + y*.42 + z*.19);
      ctx.fillRect(x*r-size/2,-y*r-size/2,size,size);
    }
    ctx.restore();
  }
  function basis(lon,lat,roll) {
    const l=lon*rad, b=lat*rad, a=roll*rad;
    const u=cos(l), v=sin(l), j=cos(b), k=sin(b), s=sin(a), c=cos(a);
    return new Float32Array([c*u+s*k*v, s*u-c*k*v, j*v, -s*j, c*j, k, -c*v+s*k*u, -s*v-c*k*u, j*u]);
  }
  function project(m, [x,y,z], radius) {
    return [(m[0]*x + m[3]*y + m[6]*z)*radius, -(m[1]*x + m[4]*y + m[7]*z)*radius, m[2]*x + m[5]*y + m[8]*z];
  }
  function stroke(color,width=1) {
    ctx.lineWidth=width;
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  function circle(x,y,r,fill,line,width=1) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,TAU);
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (line) stroke(line,width);
  }
  function ring(r,col,width=1) { circle(0,0,r,null,col,width); }
  function stops(gradient, list) {
    list.forEach(([point, color]) => gradient.addColorStop(point,color));
    return gradient;
  }
  function halo(x,y,r,col,alpha) {
    const light = stops(ctx.createRadialGradient(x,y,0,x,y,r), [
      [0,'rgba('+col+','+alpha+')'],[.35,'rgba('+col+','+(alpha*.36)+')'],[1,'rgba('+col+',0)']
    ]);
    ctx.fillStyle=light;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function metal(radius,shift) {
    const g = ctx.createConicGradient ? ctx.createConicGradient(shift, 0, 0)
      : ctx.createLinearGradient(-radius,-radius*.3,radius,radius*.3);
    return stops(g, [[0,'#48494a'],[.08,'#181a1a'],[.17,'#999994'],[.21,'#f2ebd7'],[.25,'#6d6e6a'],
      [.34,'#292a29'],[.45,'#727068'],[.52,'#1c1c1b'],[.61,'#5e5c54'],[.67,'#f5efe0'],[.75,'#868685'],
      [.84,'#333333'],[.91,'#a7a397'],[.94,'#484846'],[1,'#48494a']]);
  }
  const stars = Array.from({length:330}, () => [rand(),rand(),rand(),rand()*TAU]);
  const graticule = [];
  for (let lon=0;lon<180;lon+=15) {
    const line=[];
    for (let a=-90; a<=270;a+=3) line.push(vec(lon,a));
    graticule.push(line);
  }
  for (let lat=-75;lat<=75;lat+=15) {
    const line=[];
    for (let a=-180; a<=180;a+=3) line.push(vec(a,lat));
    graticule.push(line);
  }
  function globe(r, m, dpr, light) {
    const shell = stops(ctx.createRadialGradient(-r*.53,-r*.54,r*.04,0,0,r),[
      [0,'#373937'],[.32,'#202323'],[.7,'#101315'],[.93,'#0b0f11'],[.987,'#22282a'],[1,'#6d6f6c']
    ]);
    circle(0,0,r,shell);
    ctx.beginPath();
    for (const line of graticule) {
      let active=false;
      for (const v of line) {
        const [x,y,z] = project(m,v,r);
        if (z<0) { active=false; continue; }
        if (active) ctx.lineTo(x,y); else ctx.moveTo(x,y);
        active=true;
      }
    }
    stroke('rgba(221,222,216,.18)',max(.46,r*.00225));
    stipple(m,r,dpr);
    const glaze = stops(ctx.createRadialGradient(0,0,.38*r,0,0,r),[
      [0,'#ffffff00'],[.82,'#fffffe02'],[.92,'#f4ecd50a'],[.985,'#b7c4cf20'],[1,'#d3dee060']
    ]);
    circle(0,0,r,glaze,light,max(.75,r*.005));
  }
  function triangle(angle,dist,s,color) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0,-dist+s);
    ctx.lineTo(s*.64,-dist-s*.5);
    ctx.lineTo(-s*.64,-dist-s*.5);
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
    ctx.restore();
  }
  function dial(r, t, seconds, turn, sway) {
    const reflection = metal(r,turn*.26+sway*.23-.3);
    halo(-r*.75,-r*.55,r*.76,'193,185,164',.13);
    halo(r*.68,r*.57,r*.57,'200,183,140',.078);
    circle(0,r*.07,r*1.204,'#04050590');
    circle(0,0,r*1.211,'#111313',reflection,r*.007);
    ring(r*1.198,'#070808',r*.013);
    ring(r*1.189,reflection,r*.0055);
    ring(r*1.178,'#2c2b28',r*.009);
    const bezel=stops(ctx.createLinearGradient(0,-r,0,r),[[0,'#242525'],[.42,'#171919'],[1,'#111212']]);
    circle(0,0,r*1.168,bezel,'#0b0b0b',1.4);
    // The outer scale measures seconds. The inner one is read in local hours.
    ctx.save();
    ctx.rotate(turn);
    for (let group=0;group<3;group++) {
      ctx.beginPath();
      for (let i=0; i<240;i++) {
        if ((i%20===0?2:i%4===0?1:0)!==group) continue;
        const a=i/240*TAU, x=sin(a)*r, y=-cos(a)*r;
        ctx.moveTo(x*1.156, y*1.156);
        const b = [1.145,1.134,1.122][group];
        ctx.lineTo(x*b,y*b);
      }
      stroke(['#706f69','#b2afa7','#ded9ca'][group],max(.5,r*[.0023,.0038,.006][group]));
    }
    ctx.restore();
    ctx.save();
    ctx.rotate(turn * -.55);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='400 '+max(8,r*.047)+'px Georgia,serif';
    for (let i=0;i<24;i++) {
      const a=i/24*TAU;
      const x=sin(a)*r, y=-cos(a)*r;
      if (i%2===0) {
        ctx.fillStyle = i%6===0 ? '#eee5cc' : '#b9b5ac';
        ctx.fillText(String(i || 24),1.085*x,1.085*y);
      } else circle(1.085*x,1.085*y,max(.62,r*.004),'#938f86');
    }
    ctx.restore();
    ring(r*1.044,'#050606',r*.018);
    ring(r*1.037,reflection,r*.006);
    ring(r*1.023,'#232423',r*.011);
    triangle((hours[0]+seconds/3600)*TAU/24-turn*.55, r*1.043,r*.023,pearl);
    triangle((hours[1]+seconds/3600)*TAU/24-turn*.55, r*1.043,r*.023,gold);
    const second = seconds/60*TAU+turn;
    ctx.beginPath();
    ctx.arc(0,0,r*1.176,second-Math.PI*.5-.31,second-Math.PI*.5);
    stroke('#cfab6e',max(1,r*.006));
    const sx=sin(second)*1.182*r, sy=-cos(second)*1.182*r;
    halo(sx,sy,r*.066,goldRGB,.55);
    circle(sx,sy,max(1,r*.009),'#fff4d5');
    return reflection;
  }

  const sf=vec(-122.4194,37.7749), tor=vec(-79.3832,43.6532), dhaka=vec(90.4125,23.8103);
  function pin([x,y,z],label,side,r,t,opacity) {
    if (z < .01) return;
    ctx.save();
    ctx.globalAlpha = opacity * clamp(z*5);
    const s = max(2.1,r*.012);
    halo(x,y,s*7,goldRGB,.73);
    circle(x,y,s*2.22,'#1f1b16b0','#edc886',.95);
    circle(x,y,s,'#fff2ca');
    circle(x,y,s*(2.5+t*2.8),null,'rgba(240,213,152,'+(.78*(1-t))+')',1);
    if (label) {
      const size = max(9,min(14,r*.045));
      const extension = side*r*.16;
      const px=x+extension, py=y+r*.12;
      ctx.beginPath();ctx.moveTo(x+side*s*2.1,y+s*2.1);ctx.lineTo(px,py);
      ctx.lineTo(px+side*r*.053,py);
      stroke('#dfc18fb0',.72);
      ctx.font='500 '+size+'px "SFMono-Regular",monospace';
      ctx.textBaseline='middle';
      ctx.textAlign=side<0?'right':'left';
      ctx.fillStyle='#fff2d7';
      ctx.strokeStyle='#0a0b0b';ctx.lineWidth=2.4;ctx.lineJoin='round';
      ctx.strokeText(label,px+side*(r*.057+4),py);
      ctx.fillText(label,px+side*(r*.057+4),py);
    }
    ctx.restore();
  }
  // Lift a great-circle route off the glass to make its height visible.
  function route(from,to,m,r,t,alpha) {
    if (alpha <= 0) return;
    const dot=from[0]*to[0]+from[1]*to[1]+from[2]*to[2];
    const arc=Math.acos(dot);
    const samples=92, unit=1/sin(arc);
    const point = u => {
      const a=sin((1-u)*arc)*unit,b=sin(u*arc)*unit;
      const swell=sin(u*Math.PI);
      const q=project(m,[a*from[0]+b*to[0],a*from[1]+b*to[1],a*from[2]+b*to[2]],r*(1+.14*swell));
      q[1]-=r*.138*swell;
      return q;
    };
    ctx.save();
    ctx.globalAlpha = alpha;
    let visible=false;
    ctx.beginPath();
    for (let i=0;i<=samples;i++) {
      const [x,y,z]=point(i/samples);
      if (z<=0) {visible=false;continue;}
      if (visible) ctx.lineTo(x,y); else ctx.moveTo(x,y);
      visible=true;
    }
    stroke('#dfa95430',max(2.5,r*.022));
    stroke('#ebc283',max(.95,r*.005));
    const [x,y,z]=point(t);
    if (z>0) {
      halo(x,y,.067*r,goldRGB,.85);
      circle(x,y,max(1.65,r*.01),'#fff4d6');
    }
    ctx.restore();
  }
  function itinerary(m,r,t,p) {
    const first=clamp(1-p*1.7), last=clamp((p-5.44)*1.8);
    const progress=(.36+.17*t)%1;
    if (first>0) {
      route(sf,tor,m,r,progress,first);
      pin(project(m,sf,r),'SF',-1,r,(t*.47)%1,first);
      pin(project(m,tor,r),'TOR',1,r,(t*.47+.5)%1,first);
    }
    if (last>0) {
      route(dhaka,tor,m,r,progress,last);
      pin(project(m,tor,r),'',-1,r,(t*.47+.5)%1,last);
      pin(project(m,dhaka,r),'',1,r,(t*.47)%1,last);
      ctx.save();
      ctx.globalAlpha=last;
      ctx.font='400 '+max(10,min(15,r*.051))+'px "SFMono-Regular",monospace';
      ctx.textAlign='center';ctx.fillStyle='#ffeac1';
      for (const [v,name] of [[tor,'TORONTO'],[dhaka,'DHAKA']]) {
        const [x,y,z]=project(m,v,r);
        if (z<=.1) continue;
        const tx=x*.78, ty=y+max(16,r*.1);
        ctx.strokeStyle='#141211';ctx.lineWidth=3;ctx.strokeText(name,tx,ty);
        ctx.fillText(name,tx,ty);
      }
      ctx.restore();
    }
  }
  // Drag a longitude directly, then let the globe settle back onto the route.
  let drag=null, offset=0, speed=0, lastT=0, coast=0, paused=false;
  wheel.addEventListener('pointerdown', event => {
    if (paused || event.button !== 0) return;
    wheel.setPointerCapture(event.pointerId);
    speed=0;
    drag = {id:event.pointerId,x:event.clientX,t:event.timeStamp};
  });
  wheel.addEventListener('pointermove', event => {
    if (drag?.id!==event.pointerId) return;
    const dx=(event.clientX-drag.x)*.34;
    offset-=dx;
    speed=max(-150,min(150,-dx*1000/max(12,event.timeStamp-drag.t)));
    drag.x=event.clientX;drag.t=event.timeStamp;
  });
  wheel.addEventListener('lostpointercapture', () => {drag=null;coast=lastT+1.2;});
  function motion(t,p) {
    const dt=max(0,min(.08,t-lastT)); lastT=t;
    if (!drag) {
      offset+=speed*dt; speed*=Math.exp(-dt*4.2);
      offset-=round(offset/360)*360;
      if (t>coast || p>.16) offset*=Math.exp(-dt*2.2);
    }
  }
  function showSlides(p, x, y, r, mx, my, t, portrait, reduced) {
    const spread=portrait ? .88 : 1;
    let photoOrder=0;
    for (const slide of slides) {
      const photo=slide.page===5;
      const slot=photo ? (photoOrder++-1) : 0;
      const delta = slide.page - p;
      const alpha = ease(clamp((.51-abs(delta))/.31));
      const {card}=slide;
      const visible=alpha>.48;
      if (visible!==slide.state) {
        card.setAttribute('aria-hidden',String(!visible));
        card.tabIndex=visible?0:-1;
        slide.state=visible;
      }
      if (!alpha) {card.style.opacity='0';continue;}
      const drift=reduced ? 0 : sin(t*.74+slot*.8)*.013;
      const width=(photo ? .91 : 1.87) * r * spread;
      const dx=photo ? (.78*slot+mx*.042+delta*.49)*r*spread : mx*.05*r;
      const dy=(drift+my*.044+delta*.85+(photo?abs(slot)*.064:0))*r;
      const twist=(photo?slot*12:0)+delta*17 + (reduced?0:mx*1.5);
      const scale=1-.33*abs(delta) - abs(slot)*.077;
      card.style.opacity=String(alpha);
      card.style.width=width+'px';
      card.style.left=x+dx+'px';
      card.style.top=y+dy+'px';
      card.style.zIndex=photo&&slot===0?'2':'1';
      card.style.transform='translate(-50%,-50%) perspective('+r*4+'px) rotateZ('+twist+'deg) rotateY('+
        (delta*100-mx*6)+'deg) rotateX('+(my*4)+'deg) scale('+scale+')';
    }
  }
  const shots = [
    [-101,23,-8,1], [-123,38,14,1.06], [-79,43,-12,1.025],
    [-80,44,10,1.05], [-16,10,-8,1.04], [-158,21,12,.93], [-317,73,4,1]
  ];
  let lastW=0,lastH=0,lastDpr=0, baseRadius=0, centerX=0,centerY=0,portrait=false;
  function layout(w,h,dpr) {
    lastW=w;lastH=h;lastDpr=dpr;
    canvas.width=round(w*dpr);
    canvas.height=round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    portrait=w/h<1.06 || (w<650 && h>490);
    frame.classList.toggle('md-portrait',portrait);
    if (portrait) {
      const lower=(h<=700?72:max(80,h*.1));
      const overhead = h<=700 ? 60 : 74;
      const words = min(15*w/100, h*.086)*1.32 + (w<355 ? 203 : h<=700 ? 145 : 165);
      const room = max(108,h-lower-overhead-words);
      centerX=w*.5;
      centerY=overhead+room*.48;
      baseRadius=min(w*.354,room*.374);
    } else {
      centerX = w*.712;
      centerY = h*.5;
      baseRadius=max(60,min(w*.204,(h-130)*.364,h*.329));
    }
    Object.assign(wheel.style, {width:baseRadius*2+'px',height:baseRadius*2+'px',
      left:centerX-baseRadius+'px',top:centerY-baseRadius+'px'});
  }
  // Keep both time readouts current when the host suspends continuous
  // animation for reduced-motion visitors.
  const clockRefresh=setInterval(() => {
    if (!stage.isConnected) { clearInterval(clockRefresh); return; }
    if (paused && !document.hidden && chapter===0) updateClock();
  },1000);
  return function render({p,time,w,h,dpr,mx,my,reduced}) {
    if (!w||!h) return;
    if (w!==lastW || h!==lastH || dpr!==lastDpr) layout(w,h,dpr);
    paused=reduced;
    const t=reduced ? 0 : time;
    const page=round(p), step=min(5, floor(p)), frac=p-step;
    const delta=page-p;
    if (page!==chapter) updateChapter(page);
    const seconds=updateClock();
    wheel.hidden=reduced || p>.22;
    motion(t,p);
    const reveal=1-ease(clamp((abs(delta)-.17)/.36));
    copy.style.opacity=String(reveal);
    const translate=delta*(portrait?25:64);
    copy.style.transform='translateY(calc('+(portrait?'0%':'-50%')+' + '+translate+'px))';
    cta.style.pointerEvents = reveal>.25 ? 'auto':'none';
    const [lon,lat,roll,scale]=shots[step].map((v,i)=>mix(v,shots[step+1][i],frac));
    const flourish=sin(Math.PI*frac)**2;
    const r=baseRadius*(scale+flourish*(portrait?.115:.208));
    const x=centerX+r*mx*.021;
    const y=centerY+r*my*.022;
    const view=basis(lon+offset+sin(t*.21)*4.1+mx*8-flourish*19,lat+sin(t*.28)*1.52+my*4+flourish*9,roll+mx*2);
    ctx.clearRect(0,0,w,h);
    for (const [u,v,d,angle] of stars) {
      const dx=u*w+mx*(d*8+1);
      const dy=v*h+my*(d*8+1);
      if (!portrait && dx<.5*w) continue;
      ctx.globalAlpha=(.125+.35*d)*(.77+.23*sin(t*.55+angle));
      ctx.fillStyle='#e1ddd4';
      ctx.fillRect(dx,dy,.52+d*.87,.52+d*.87);
    }
    ctx.globalAlpha=1;
    ctx.save();
    ctx.translate(x,y);
    const metalTone=dial(r,t,seconds,sin(TAU*frac)*.56,mx+sin(t*.23));
    globe(r,view,dpr,metalTone);
    itinerary(view,r,t,p);
    ctx.restore();
    showSlides(p,x,y,r,mx,my,t,portrait,reduced);
  };
};
