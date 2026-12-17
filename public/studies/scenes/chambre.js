/*
 * Chambre. A pinhole camera travels along the sightline through seven enfilade
 * rooms. Each aperture clips the next one. Light, floor mirrors, exhibition
 * lettering and art all use the same projected room coordinates.
 */
window.studyArt.chambre = function chambre(api) {
  'use strict';
  const { stage, chapters, photos } = api;
  const root = document.documentElement;
  root.style.setProperty('--bg','#e8e4de');
  root.style.setProperty('--ink','#211f1b');
  root.style.setProperty('--accent','#883e28');
  stage.innerHTML = `
    <style>
      .ch-room{position:absolute;inset:0;overflow:hidden;background:#e6e0d6;isolation:isolate}
      .ch-room canvas{display:block;width:100%;height:100%;touch-action:pan-y}
      .ch-meta{position:absolute;inset:0;pointer-events:none}
      .ch-meta :is(a,button){position:absolute;display:block;pointer-events:auto;cursor:pointer;background:transparent;border:0;padding:0;color:var(--ink)}
      .ch-meta :is(a,button):focus-visible{outline:2px solid currentColor;outline-offset:5px}
      .ch-meta [data-art]:hover{box-shadow:0 2px 23px #20140322}
      .ch-meta [data-title]:hover{background:#fff1}
      .ch-meta [data-art]{transition:box-shadow .24s}
      .ch-meta [data-photo]{cursor:zoom-in}
      .ch-meta .ch-read{position:absolute;height:1px;width:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      .ch-room:before{position:absolute;content:'';inset:0;background-image:var(--ch-dust);opacity:.038;pointer-events:none;z-index:1}
      .ch-room:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(#f0ece4ce,transparent min(112px,15vh),transparent calc(100% - min(112px,15vh)),#eae6decc)}
    </style>
    <div class="ch-room">
      <canvas aria-hidden="true"></canvas>
      <article class="ch-meta"></article>
    </div>`;
  const canvas=stage.querySelector('canvas'), meta=stage.querySelector('article');
  const g=canvas.getContext('2d',{alpha:false});
  const {min,max,abs,sin,cos,PI}=Math;
  const clamp=x=>min(1,max(x,0));
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ink='#24211e';
  let seed=17;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function surface(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  // Seeded, seamless aggregate at several scales. The fine grain is fixed to
  // the film plane; large variations are fixed to the poured concrete itself.
  function aggregate(n,coarse){
    const page=surface(n,n),ctx=page.getContext('2d'), pixels=ctx.createImageData(n,n);
    const fractal=new Float32Array(n*n);
    if(coarse)for(const stride of [128,48,16,4]){
      const side=Math.round(n/stride),a=Array.from({length:side*side},()=>random()-.5);
      const val=(i,j)=>a[i%side+(j%side)*side];
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const u=x*side/n,v=y*side/n,i=Math.floor(u),j=Math.floor(v),s=smooth(u-i);
        fractal[y*n+x]+=mix(mix(val(i,j),val(i+1,j),s),mix(val(i,j+1),val(i+1,j+1),s),smooth(v-j));
      }
    }
    for(let i=0;i<n*n;i++){
      const k=i*4;
      const v=coarse?128+fractal[i]*53+(random()-.5)*105+(random()<.012?-87:0):random()*255;
      pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=v>=128?255:0;
      pixels.data[k+3]=abs(v-128)*(v>=128?1.6:.72);
    }
    ctx.putImageData(pixels,0,0);return page;
  }
  const cement=aggregate(512,true), dust=aggregate(256,false);
  const stonePattern=cement;
  const grainURL=dust.toDataURL?.('image/png');
  if(grainURL)stage.style?.setProperty('--ch-dust','url('+grainURL+')');
  const reflected=surface(16,16),mirror=reflected.getContext('2d');
  const art=[2,6,null,null,null,0,10];
  const salon=[[8,0,0,.43,.565],[0,.464,.076,.536,.36],[1,.468,.469,.397,.5],[7,.041,.601,.39,.277]];
  const urls=[...chapters.map(c=>c.image),...salon.map(([id])=>photos[id].src),
    window.studyResource('media/wireframes.png'),window.studyResource('media/orchestration.jpg'),window.studyResource('media/workflow.png')];
  const images=new Map();
  let repaint=true, lastState=null;
  for (const src of new Set(urls)){
    const img=new Image();
    img.decoding='async';
    img.onload=()=>{repaint=true;if(stage.isConnected && lastState?.reduced)frame(lastState);};
    img.src=src;
    images.set(src,img);
  }
  document.fonts?.ready.then(()=>{repaint=true;if(stage.isConnected && lastState?.reduced)frame(lastState);});
  const motes=Array.from({length:64},()=>[random(),random(),random(),random()]);
  function gradient(s,colors){
    colors.forEach((c,i)=>Array.isArray(c)?s.addColorStop(c[0],c[1]):s.addColorStop(i/(colors.length-1),c));
    return s;
  }
  const grad=(x,y,u,v,...colors)=>gradient(g.createLinearGradient(x,y,u,v),colors);
  function radial(x,y,r,...colors){
    return gradient(g.createRadialGradient(x,y,0,x,y,r),colors);
  }
  function polygon(points,c,clip=false){
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();
    if(c){g.fillStyle=c;g.fill();}
    if(clip)g.clip();
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function line(x,y,u,v,c,d=1){
    g.strokeStyle=c;g.lineWidth=d;
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  function circle(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill();
  }
  function clip(x,y,w,h){g.beginPath();g.rect(x,y,w,h);g.clip();}
  function cover(url,x,y,w,h,fx=.5,fy=.5,fit=false){
    const im=images.get(url);
    if(im?.naturalWidth){
      const scale=(fit?min:max)(w/im.naturalWidth,h/im.naturalHeight);
      const a=im.naturalWidth*scale,b=im.naturalHeight*scale;
      g.save();clip(x,y,w,h);
      g.drawImage(im,x+(w-a)*fx,y+(h-b)*fy,a,b);g.restore();
    }else rect(x,y,w,h,grad(x,y,x+w,y+h,'#504c42','#afaba2','#555047'));
  }
  let W,H,S,eye,height,portal,A,L,R,vx,vy,cx,mobile,beam,tick,travel,chapter,density;
  // S is the projected size of a metre at each rest. All side surfaces
  // converge on (vx,vy), including the depth of the wall cut-outs.
  const X=(x,s)=>vx+(x-cx)*s, Y=(y,s)=>vy+(eye-y)*s;
  const pt=(x,y,s)=>[X(x,s),Y(y,s)];
  const view=(d)=>S/max(d,.027);

  function grain(c,alpha,x,y,w,h){
    g.save();g.globalAlpha*=alpha;
    g.drawImage(c,x,y,w,h);g.restore();
  }
  // Concrete panels, break lines, and recessed stainless ties.
  function joints(x,y,w,h,s){
    const across=mobile?3:5,rows=mobile?5:3;
    const u=w/across,v=h/rows;
    for(let i=0;i<across;i++){
      const a=x+i*u;
      for(let j=0;j<rows;j++){
        const b=y+j*v;
        if(a>W||a+u<0||b>H||b+v<0)continue;
        if((i+j)%3===0)rect(a,b,u,v,'#5f442e05');
        for(const d of [.13,.87])for(const f of [.16,.84]){
          const tx=a+d*u,ty=b+v*f,r=s*.014;
          circle(tx,ty+r*.55,r,'#fff7dd91');
          circle(tx,ty,r,'#4c443852');
          circle(tx,ty+r*.12,.62*r,'#4d483c4d');
        }
      }
      if(i>0){
        line(a,y,a,y+h,'#3c2d1b30',max(.45,s*.005));
        line(a+s*.009,y,a+s*.009,y+h,'#fff9e958',max(.5,s*.006));
      }
    }
    for(let j=1;j<rows;j++){
      line(x,y+j*v,x+w,y+j*v,'#49362629',max(.5,s*.0062));
      line(x,y+j*v+s*.009,x+w,y+j*v+s*.009,'#fff8eb78',max(.4,s*.005));
    }
  }
  function skylight(d,s,i){
    const near=view(d-1),u=Y(height,s),v=Y(height,near);
    if(u<0)return;
    g.save();
    polygon([pt(L,height,s),pt(R,height,s),pt(R,height,near),pt(L,height,near)],
      grad(0,u,0,max(0,v),'#928978','#ada696','#c9c4ba'),true);
    const slotStart=mobile?L+.55:L+.87,slotEnd=mobile?R-.55:L+4.86;
    const a=view(d-.04),b=view(d-.88);
    polygon([pt(slotStart,height,a),pt(slotEnd,height,a),pt(slotEnd,height,b),pt(slotStart,height,b)],'#fcfbf5');
    for(let j=0;j<6;j++){
      const r=view(d-j*.17-.06);
      line(X(L,r),Y(height,r),X(R,r),Y(height,r),'#28231531',r*.007);
      line(X(slotStart,r),Y(height,r),X(slotEnd,r),Y(height,r),'#888174',r*.037);
      line(X(slotStart,r),Y(height,r)+1,X(slotEnd,r),Y(height,r)+1,'#ded7c3',r*.02);
    }
    // One rail with three small tungsten pin spots.
    for(const x of [R-.75]){
      line(...pt(x,height,s),...pt(x,height,near),'#423d34',max(1,s*.032));
      for(const t of [.085,.38,.675]){
        const r=view(d-t);
        rect(X(x,r)-r*.048,Y(height,r),r*.094,.16*r,'#35332d');
        circle(X(x,r),Y(height,r)+r*.16,r*.05,'#fff4d6');
      }
    }
    g.restore();
  }
  function sides(d,s,i){
    const near=view(d-1);
    for(const side of [L,R]){
      const left=side===L,u=X(side,s),v=X(side,near);
      if(left?u<0:u>W)continue;
      g.save();
      polygon([pt(side,0,s),pt(side,height,s),pt(side,height,near),pt(side,0,near)],
        grad(u,0,left?0:W,0,...(left?['#827966','#b4a993','#ede7d5']:['#ada597','#dcd2bf','#eae3d9'])),true);
      if(left){
        // A rhythm of tall deep-set openings admits afternoon light.
        for(let j=0;j<5;j++){
          const a=view(d-.045-j*.19),b=view(d-.166-j*.19),c=view(d-.073-j*.19);
          if(X(side,a)<-2)break;
          polygon([pt(side,.24,a),pt(side,height-.44,a),pt(side,height-.44,b),pt(side,.24,b)],'#e3dccb');
          polygon([pt(side,.24,c),pt(side,height-.44,c),pt(side,height-.44,b),pt(side,.24,b)],
            grad(0,Y(height,c),0,Y(0,c),'#fffcf1','#fffef9','#ece8d9'));
          line(...pt(side,.24,a),...pt(side,height-.44,a),'#382f264d',max(.6,.009*a));
          line(...pt(side,.24,c),...pt(side,height-.44,c),'#fffefa',max(1,.032*a));
        }
      }else{
        const n=mobile?5:3;
        for(let j=1;j<n;j++)line(...pt(side,height*j/n,s),...pt(side,height*j/n,near),'#44392c35',.75);
        for(let j=1;j<6;j++){
          const r=view(d-j/6);
          line(...pt(side,0,r),...pt(side,height,r),'#695e4c52',.72);
        }
        // Sun projected through the window mullions onto the return wall.
        for(let j=0;j<4;j++){
          const a=d-(.04+j*.17+.045*beam);
          polygon([pt(side,0,view(a)),pt(side,0,view(a-.122)),pt(side,height,view(a+.13-.122)),pt(side,height,view(a+.13))],
            grad(0,Y(height,s),0,Y(0,s),'#fff0c940','#fff4d091','#fef4d8ba'));
        }
      }
      line(...pt(side,.052,s),...pt(side,.052,near),'#453b2e9c',max(1,s*.057));
      g.restore();
    }
  }
  function stoneWall(i,d,s){
    const x=X(L,s),r=X(R,s),y=Y(height,s),b=Y(0,s),l=X(-A,s),u=X(A,s),a=Y(portal,s);
    const shadow=grad(x,y,r,b,'#e1dccd','#e5e0d7','#cbc2b2','#bcb29e');
    g.save();
    g.beginPath();g.rect(x,y,r-x,b-y);g.rect(l,a,u-l,b-a);g.clip('evenodd');
    rect(x,y,r-x,b-y,shadow);
    // Bounce from the north light and the contact shadow along the ceiling.
    rect(x,y,r-x,b-y,grad(0,y,0,b,[0,'#43362670'],[.078,'#88786224'],[.41,'#fffdf22a'],[.88,'#fffdf310'],[1,'#584a3857']));
    rect(x,y,r-x,b-y,grad(x,0,r,0,[0,'#4435215a'],[.038,'#f5ead621'],[.23,'#fffff811'],[.81,'#ffffff00'],[1,'#2b210e4d']));
    rect(x,y,r-x,b-y,radial(X((R+A)/2,s),Y(mobile?3:3.8,s),s*4.9,'#fffcdfaf','#ffefbd00'));
    const shade=(.25+.072*beam)*height;
    const x0=l-s*1.1+beam*s*.32,x1=r+s*.7;
    polygon([[x0,y],[x1,y],[x1,y+s*(shade+.18*(R+A))],[x0,y+s*(shade-.88)]],
      grad(x0,y,x1,y+s*shade,'#43383000','#53432d12','#3c302432'));
    if(!mobile){
      const dx=s*.84,sh=s*(.76+beam*.21);
      for(let j=0;j<3;j++){
        const ty=y+s*(1.08+j*.68);
        polygon([[x,ty],[x,ty+sh*.66],[x+dx*3.9,ty+sh*2.75],[x+dx*3.9,ty+sh*2.09]],
          grad(x,0,x+dx*3.88,0,'#fff7d7aa','#fff8d540','#fffbea00'));
      }
    }
    if(s>S*.51){
      joints(x,y,r-x,b-y,s);
      grain(stonePattern,.184,x,y,r-x,b-y);
    }
    // A narrow recessed plinth makes the wall appear to float above the floor.
    rect(x,b-s*.043,r-x,s*.043,'#3e3429b5');
    rect(x,b-s*.135,r-x,s*.092,grad(0,b-s*.135,0,b-s*.043,'#45382b00','#45392e47'));
    rect(l-s*.16,a,s*.16,b-a,grad(l-s*.16,0,l,0,'#fff5dc00','#fffae524'));
    g.restore();
    // The thickness of the aperture remains visible even in the next room.
    const back=view(d+.058);
    polygon([pt(-A,0,s),pt(-A,portal,s),pt(-A,portal,back),pt(-A,0,back)],
      grad(l,0,X(-A,back),0,'#736855','#928771','#b8ad97'));
    polygon([pt(A,0,s),pt(A,portal,s),pt(A,portal,back),pt(A,0,back)],
      grad(u,0,X(A,back),0,'#e8dfce','#decfb3','#c4b79d'));
    polygon([pt(-A,portal,s),pt(A,portal,s),pt(A,portal,back),pt(-A,portal,back)],'#786d59');
    line(l,a,u,a,'#423a2ca0',max(.5,s*.009));
    line(l-.5,a,l-.5,b,'#fffbea9e',.9);
  }
  function floor(d,s,i){
    const b=Y(0,s),near=view(d-1),end=min(H,Y(0,near));
    if(b>=H||end<=b)return;
    g.save();
    polygon([pt(L,0,s),pt(R,0,s),pt(R,0,near),pt(L,0,near)],null,true);
    if(d<1.69){
      // A vertically filtered copy of this actual wall in the honed floor.
      // Downsampling just the mirror is much cheaper than blurring the room.
      const a=max(2,Math.floor(W*.52)),c=max(2,Math.floor(H*.136));
      if(reflected.width!==a||reflected.height!==c){reflected.width=a;reflected.height=c;}
      mirror.drawImage(canvas,0,0,W*density,b*density,0,0,a,c);
    }
    rect(0,b,W,end-b+1,grad(0,b,0,b+s*3.4,[0,'#746858'],[.18,'#ada28f'],[.74,'#cbc1af'],[1,'#c6bdad']));
    if(d<1.69){
      g.save();g.globalAlpha=.31;g.translate(0,b);g.scale(1,-.94);
      g.drawImage(reflected,0,-b,W,b);g.restore();
    }
    const sun='rgba(255,245,211,';
    // Parallel shafts of light on the stone radiate from the same aperture.
    for(let j=0;j<5;j++){
      const a=d-(.116+j*.195)-beam*.033;
      const bands=[pt(L,0,view(a)),pt(L,0,view(a-.138)),pt(R,0,view(a+.242-.138)),pt(R,0,view(a+.242))];
      polygon(bands,grad(X(L,s),b,X(R,s),b,sun+'.94)',sun+'.79)',sun+'.55)',sun+'.15)'));
    }
    for(let j=0;j<11;j++){
      const z=view(d-j*.1);
      if(Y(0,z)>H)break;
      line(...pt(L,0,z),...pt(R,0,z),'#4435243a',max(.42,min(1.3,z*.005)));
      line(X(L,z),Y(0,z)+.94,X(R,z),Y(0,z)+.94,'#fff8de4b',.65);
    }
    for(let j=-5;j<=5;j++){
      const x=(j+.5)*1.66;
      line(...pt(x,0,s),...pt(x,0,near),'#31291d42',max(.43,s*.006));
    }
    rect(0,b,W,s*.18,grad(0,b,0,b+s*.18,'#3d352959','#32271900'));
    g.restore();
  }
  function bench(d,s){
    const length=mobile?(R-A)*.58:3.72;
    const x=(R+A)/2-(mobile?.32:.42),a=x-length/2,b=x+length/2;
    const front=view(d-.173), back=view(d-.102);
    if(X(a,back)>W||Y(.65,back)>H)return;
    function box(l,r,y,h,k,m,frontTone,endTone,topTone){
      polygon([pt(l,y,k),pt(r,y,k),pt(r,y+h,k),pt(l,y+h,k)],frontTone);
      polygon([pt(l,y,k),pt(l,y,m),pt(l,y+h,m),pt(l,y+h,k)],endTone);
      polygon([pt(l,y+h,k),pt(l,y+h,m),pt(r,y+h,m),pt(r,y+h,k)],topTone);
    }
    g.save();
    g.shadowBlur=s>S*.7?min(12,s*.17)*density:0;g.shadowColor='#25190855';
    polygon([pt(a,0,back),pt(b+.87,0,view(d-.067)),pt(b+1.05,0,view(d-.14)),pt(a+.37,0,front)],'#45372456');
    polygon([pt(a,0,back),pt(b,0,back),pt(b,0,front),pt(a,0,front)],'#231b1154');
    g.restore();
    for(const k of [b-.24,a+.22]){
      box(k,k+.085,0,.493,view(d-.16),view(d-.113),'#171715','#262522','#37332e');
      line(...pt(k,0,view(d-.16)),...pt(k,-.28,view(d-.16)),'#2d251b23',max(.55,s*.047));
    }
    box(a+.028,b-.028,.427,.057,view(d-.162),view(d-.11),'#201c18','#1b1816','#675343');
    box(a,b,.484,.12,front,back,'#49392b','#66503b','#986e48');
    for(let j=0;j<6;j++){
      const r=view(d-.102-.01183*j);
      line(...pt(a,.605,r),...pt(b,.605,r),'#422f24ad',max(.45,.009*s));
    }
    line(...pt(a,.6,front),...pt(b,.6,front),'#e0bb8cdb',max(.45,s*.012));
  }
  function display(src,x,y,w,h,fx=.5,fy=.5,matte=false,fit=false){
    if(x>W||y>H||x+w<0||y+h<0||w<1)return;
    const border=max(.6,w*.011),pad=matte?max(2,w*.048):border;
    g.save();
    g.shadowColor='#291b0e77';g.shadowBlur=w>W*.126?min(w*.046,18)*density:0;
    g.shadowOffsetX=w*.021*density;g.shadowOffsetY=h*.034*density;
    rect(x,y,w,h,'#3c3428');g.restore();
    rect(x+w,y+h*.014,w*.011,h*.994,'#483a29');
    rect(x+w*.01,y+h,w,h*.009,'#574733');
    rect(x,y,w,h,'#1f1d18');
    rect(x+border*.61,y+border*.61,w-border*1.22,h-border*1.22,matte?'#f2eee4':'#292825');
    // Keep every pigment subdued beneath a thin wash of reflected skylight.
    g.save();
    if(w>W*.112)g.filter='saturate(66%)';
    cover(src,x+pad,y+pad,w-2*pad,h-2*pad,fx,fy,fit);
    g.restore();
    rect(x+pad,y+pad,w-2*pad,h-2*pad,grad(x,y,x+w,y+h,'#f4ead51e','#fff8e000','#23170d1d'));
    line(x,y,x+w,y,'#e2cbab',max(.68,w*.0024));
  }
  function placeArt(i,s){
    const w=(R-A)*(mobile?.78:.731)*s;
    const center=X((A+R)/2,s),u=center-w/2,y=Y(mobile?2.69:3.46,s);
    let h=min((mobile?3.79:4.52)*s,w*(mobile?1.23:1.094)),v=y-h/2;
    const src=chapters[i].image;
    if(i===5){
      // Salon hang, selected from Abeer’s original sequence.
      for(const [id,x,j,a,b] of salon){
        display(photos[id].src,u+x*w,v+j*h,a*w,b*h,id===0?.78:.52,.5,id!==0);
      }
    }else if(i===2||i===3||i===4){
      const extra=[window.studyResource('media/workflow.png'),window.studyResource('media/wireframes.png'),window.studyResource('media/orchestration.jpg')][i-2];
      const scale=min(w,h*.865),d=i===2?.62:.56;
      const q=y-scale*(d+.502)/2;
      display(src,center-scale/2,q,scale,scale*d,.5,.5,i!==3,i!==2);
      display(extra,center-scale/2,q+scale*(d+.047),scale,scale*.455,.5,.5,true,true);
      v=q;h=scale*(d+.502);
    }else display(src,u,v,w,h,.5,i===6?.45:.5,i===1);
    // A small exhibit card gives the otherwise empty wall a physical scale.
    if(w>91){
      const e=mobile?u+w-w*.17:u+w+.018*w,j=mobile?v+h+.03*w:v+h-.113*w;
      rect(e+.9,j+1.1,w*.126,w*.078,'#2a1f1335');
      rect(e,j,w*.126,w*.078,'#e2dfd6');
      for(let n=0;n<4;n++){
        const a=n===0?.065:n===3?.077:.096;
        line(e+.014*w,j+w*(.019+n*.012),e+w*a,j+w*(.019+n*.012),n===0?'#1a1815ac':'#5d574c70',max(.45,w*.0023));
      }
    }
    return [u,v,w,h];
  }
  function exit(s){
    const x=X(L,s), y=Y(height,s);
    rect(0,0,W,H,'#f5edd8');
    // The last room looks out onto Mount Tam instead of another wall.
    g.save();g.globalAlpha=.77;
    cover(photos[6].src,x,y,(R-L)*s,height*s,.49,.33);
    g.restore();
    rect(0,0,W,H,grad(0,y,0,Y(0,s),'#fff7e5c9','#fff7e580','#e8d7af31'));
  }
  function setFont(px,face='Instrument',tracking=0){
    const fallback=face==='Plate'?'"Times New Roman",serif':'"Helvetica Neue",Arial,sans-serif';
    g.font='400 '+px+'px '+face+','+fallback;
    if('letterSpacing' in g)g.letterSpacing=(px*tracking)+'px';
  }
  function lines(text,width){
    const result=[];let line='';
    for(const word of text.split(' ')){
      const test=line?line+' '+word:word;
      if(line&&g.measureText(test).width>width){result.push(line);line=word;}
      else line=test;
    }
    if(line)result.push(line);return result;
  }
  // Two small silk standards rise into the next lintel as you walk under it.
  function standards(s,d){
    const arrival=1-smooth((d-1.24)/.58);
    if(d<1.24||d>2.36)return;
    const y=Y(portal+.76+arrival*.54,s);
    const half=A*.85*s,center=X(0,s);
    g.save();
    g.globalAlpha=smooth((d-1.24)/.42)*smooth((2.36-d)/.32);
    line(center-half,y,center+half,y,'#604b31',max(.67,s*.024));
    for(let i=0;i<2;i++){
      const w=half*.806,h=w*(i?.5:.6),x=center+(i?.081:-.899)*half;
      const project=([a,b])=>[x+a*w+.054*w*b*sin(a*4.9+tick*.77+i),
        y+b*h+.047*h*b*sin(a*8.9+tick*.94+i)];
      polygon([[0,0],[1,0],[1,1],[0,1]].map(project),i?'#ac3327':'#185848');
      if(i){
        polygon([[.25,0],[.75,0],[.75,1],[.25,1]].map(project),'#f1ece0');
        const edge=[[0,-1],[.22,-.55],[.42,-.65],[.34,-.15],[.68,-.48],[.72,-.24],[.96,-.31],[.83,.05],[1,.09],[.51,.42],[.55,.62],[.08,.54],[.08,.94]];
        const leaf=edge.concat(edge.slice(1).reverse().map(([a,b])=>[-a,b]));
        polygon(leaf.map(([a,b])=>project([.5+a*.191,.5+b*.44])),'#ad3024');
      }else{
        polygon(Array.from({length:24},(_,n)=>project([.45+.2*cos(n*PI/12),.5+sin(n*PI/12)/3])),'#bc3326');
      }
      polygon([[0,0],[1,0],[1,1],[0,1]].map(project),
        grad(x,0,x+w,0,'#221c1433','#fef5e22b','#241b1243','#ffefdc1d','#2b211229'));
    }
    g.restore();
  }
  function lettering(i,s){
    const c=chapters[i],ratio=s/S;
    const a=mobile?L+(R-L)*.077:L+(-A-L)*.118,
      b=mobile?(height+portal)/2+.03:3.41;
    const x=X(a,s),y=Y(b,s);
    const width=S*(mobile?(R-L)*.846:(-A-L)*.785);
    if(x+width*ratio<0||x>W||s<9)return;
    const first=i===0,final=i===6;
    const headings=mobile?[final?c.label:c.title]:first?['Abeer','Das']:i===1?['Theory','Ventures']:[final?'Contact':c.title];
    const sizes=mobile?[1.11,.84]:[1.87,1.33];
    const tracking=-.034;
    setFont(100,'Plate',tracking);
    const length=max(...headings.map(q=>g.measureText(q).width/100));
    const base=mobile?(height-portal)*S:height*S;
    const titleSize=min(S*(first?sizes[0]*1.39:sizes[1]*1.24),width/length,base*(first?.361:.245));
    const lineHeight=titleSize*.91;
    const captionSize=first?min(max(mobile?17:18,S*.221),width/9.3):min(max(13,S*.154),width/12.6);
    const bodySize=min(max(16,S*.193),width/14.2),leading=bodySize*1.38;
    const linkSize=max(14,bodySize*.97),vGap=min(.25*S,18);
    setFont(bodySize,'Instrument',-.012);
    const body=first?[]:lines(c.body,width);
    const total=first?lineHeight*headings.length+vGap*1.54+captionSize:
      (final?0:captionSize+vGap*.9)+lineHeight*headings.length+vGap+body.length*leading+vGap+linkSize*1.32;
    const maxHeight=(mobile?height-portal-.56:height-.74)*S;
    const shrink=min(1,maxHeight/total);
    const scale=shrink*ratio;
    const textX=x+(1-shrink)*width*ratio*.5;
    let l=-total/2;
    const centered=mobile;
    const labelX=centered?width*.5:0;
    let hit;
    g.save();g.translate(textX,y);g.scale(scale,scale);
    g.fillStyle=ink;g.textAlign=centered?'center':'left';g.textBaseline='alphabetic';
    if(!first&&!final){
      setFont(captionSize,'Instrument',.005);
      g.fillText(c.label,labelX,l+captionSize*.87);l+=captionSize+vGap*.9;
    }
    setFont(titleSize,'Plate',tracking);
    for(const q of headings){
      g.fillText(q,labelX-(centered?0:titleSize*.031),l+titleSize*.78);
      l+=lineHeight;
    }
    if(first){
      setFont(captionSize,'Instrument',-.02);
      g.fillText('Product engineer',labelX,l+vGap*1.54+captionSize*.81);
    }else{
      l+=vGap;
      setFont(bodySize,'Instrument',-.012);
      for(const q of body){g.fillText(q,labelX,l+.82*bodySize);l+=leading;}
      l+=vGap;
      const action=final?c.href.replace(/^mailto:/,''):c.cta;
      setFont(linkSize,'Instrument',-.012);
      const w=g.measureText(action).width,ax=centered?(width-w)/2:0;
      g.fillText(action,labelX,l+.83*linkSize);
      line(ax,l+1.14*linkSize,ax+w,l+1.14*linkSize,ink,.85);
      const pad=max(0,(42-1.15*linkSize*scale)/2);
      hit=[textX+ax*scale-4,y+l*scale-pad,w*scale+8,1.15*linkSize*scale+2*pad];
    }
    g.restore();
    return hit;
  }
  let selected=-1,buttons=[],cta;
  function intent(i,picture,id=picture?art[i]:null){
    const link=chapters[i];
    const n=document.createElement(id!=null||i===5?'button':'a');
    n.setAttribute(picture?'data-art':'data-title','');
    if(id!=null||i===5){
      n.type='button';n.setAttribute('data-photo','');
      n.onclick=()=>api.gallery(id||0);
      n.setAttribute('aria-label',picture?'View photograph, '+photos[id||0].place:link.cta);
    }else{
      n.href=link.href;n.setAttribute('aria-label',i===6?link.href.slice(7):link.cta+', '+link.title);
    }
    return n;
  }
  function metadata(i){
    const about=document.createElement('div');
    about.className='ch-read';
    const title=document.createElement(i?'h2':'h1'),body=document.createElement('p');
    title.textContent=chapters[i].title;body.textContent=chapters[i].label+'. '+chapters[i].body;
    about.append(title,body);meta.replaceChildren(about);
    cta=i?intent(i,false):null;buttons=i===5?salon.map(([id])=>intent(i,true,id)):[intent(i,true)];
    if(cta)meta.append(cta);
    meta.append(...buttons);
    selected=i;
  }
  function position(el,bounds,available){
    if(!el)return;
    const valid=!!bounds&&available;
    el.style.display=valid?'block':'none';
    if(!valid)return;
    const [x,y,w,h]=bounds;
    el.style.left=x+'px';el.style.top=y+'px';el.style.width=w+'px';el.style.height=h+'px';
  }
  function skylightDust(){
    g.save();g.globalCompositeOperation='screen';
    const glow=radial(W*.044,H*.24,W*.44,'#ffebbe40','#fff8df1f','#fff7ce00');
    rect(0,0,W,H,glow);
    for(const [x,y,r,spd] of motes){
      const u=(x+.021*sin(tick*.21+r*6)+.013*beam)*W*.65,v=((y+tick*.007*spd)%1)*H;
      circle(u,v,.32+r*.74,'rgba(255,246,214,'+(.15+.41*spd)+')');
    }
    g.restore();
  }
  let prev=-1,prevTime=-10,oldX=9,oldY=9;
  function frame(state){
    lastState=state;
    let {p,time,w,h,dpr,mx=0,my=0,reduced=false}=state;
    if(!w||!h)return;
    if(reduced){time=mx=my=0;p=Math.round(p);}
    const stationary=W===w&&H===h&&p===prev&&abs(mx-oldX)+abs(my-oldY)<.001;
    if(!repaint&&stationary&&(reduced||time-prevTime<1/18))return;
    prev=p;prevTime=time;oldX=mx;oldY=my;repaint=false;
    W=w;H=h;tick=time;travel=max(0,min(6,p));chapter=Math.round(travel);
    if(selected!==chapter)metadata(chapter);
    density=min(dpr||1,Math.sqrt(2650000/(W*H)));
    const cw=Math.round(W*density),ch=Math.round(H*density);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
    g.setTransform(density,0,0,density,0,0);
    mobile=W/H<1.12;
    beam=sin(time*.175+travel*1.31)*.86+mx*.15;
    if(mobile){
      height=11.1;eye=2.67;portal=5.14;
      const span=max(6.6,12.24*W/H);
      S=min(.86*W/span,.75*H/height);L=-span*.256;R=L+span;A=span*.127;
      vx=W*.5-(L+R)*S*.5;vy=H*.5+(height*.5-eye)*S;
    }else{
      height=6.74;eye=2.53;portal=5.22;
      S=min(.83*W/14.4,.716*H/height);L=-7.2;R=7.2;A=1.51;
      vx=W*.508;vy=H*.523;
    }
    const phase=travel*PI;
    cx=mx*.125+(mobile?.08:.23)*sin(phase);
    vy+=my*.012*H+abs(sin(phase))*.015*H;
    const near=Math.floor(travel), far=min(6,near+4);
    exit(view(far+1-travel));
    let artwork,action;
    for(let i=far;i>=near;i--){
      const d=i+1-travel;
      if(d<.024)continue;
      const s=view(d);
      if(X(-A,s)<0&&X(A,s)>W&&Y(portal,s)<0&&Y(0,s)>H)continue;
      skylight(d,s,i);sides(d,s,i);stoneWall(i,d,s);
      standards(s,d);
      const print=placeArt(i,s);
      const fade=1-smooth((abs(i-travel)-.24)/.245);
      g.save();g.globalAlpha=fade;
      const type=fade>.005?lettering(i,s):null;
      g.restore();
      if(i===chapter){artwork=print;action=type;}
      floor(d,s,i);
      if(s>S*.43)bench(d,s);
    }
    const available=abs(travel-chapter)<.26;
    buttons.forEach((el,j)=>{
      let bounds=artwork;
      if(chapter===5&&artwork){
        const [,x,y,a,b]=salon[j],[l,u,w,h]=artwork;
        bounds=[l+x*w,u+y*h,a*w,b*h];
      }
      position(el,bounds,available);
    });
    position(cta,action,available);
    skylightDust();
    rect(0,0,W,H,radial(W*.495,H*.455,Math.hypot(W,H)*.57,[0,'#503c1b00'],[.54,'#4b3c2200'],[1,'#291a093d']));

  }
  return frame;
};
