(function(){
  window.studyArt={};
  window.studyResource=path=>window.bundledMedia?.[path] || path;
  const editions=[
    ['gaze','Gaze','Just a name, three links and an eye that quietly follows you.'],
    ['witness','Witness','An engraved eye follows your gaze. Each blink cuts to a different memory.'],
    ['freefall','Freefall','Follow a figure through the floor and into a weightless archive.'],
    ['crossing','Crossing','A single miniature waterfront joins San Francisco to Toronto.'],
    ['pupil','Pupil','Dive into the fibers of an iris and surface inside a photograph.'],
    ['folio','Folio','Turn the pages of a hand-bound photographic monograph.'],
    ['meridian','Meridian','A mechanical globe marks two cities and three hours between them.'],
    ['negatives','Contact Sheet','Travel along a winding strip of 35 mm film.'],
    ['selvedge','Selvedge','Light moves through a fabric woven from the colors of two flags.'],
    ['retina','Retina','Hundreds of photographs come together to form an eye.'],
    ['chambre','Chambre','Walk through a sunlit gallery built around a single vanishing point.'],
    ['echo','Echo','A typographic poster comes apart in waves of ink.'],
    ['votive','Votive','Candlelight flickers through a metal skyline.'],
    ['oculus','Oculus','A glassy eye watches from a dark room.'],
    ['skyline','Skyline','A red jacket, two distant skylines and the flight path between them.'],
    ['nocturne','Nocturne','Follow the lights of a midnight train across two skylines.']
  ];
  window.editions=editions.map(([id,title,summary])=>({id,title,summary,url:id+'.html'}));
  window.monogram=`<svg class="st-mark" viewBox="0 0 45 30" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M.5 28 12.1 2h4.5l11.6 26h-5.7l-2.8-6.4H7.9L5.2 28zm9-10.3h8.6l-4.4-10.1zM21 2h9.5q14.1 0 14.1 12.8Q44.6 28 30.4 28l-1.8-4.2h1.7q9.1 0 9.1-8.9T30 6.2h-2.9v13.9L21 6.8Z"/></svg>`;
  // Map both the cloth and the emblems through the same wind field.
  function makeFlag(canadian){
    const height=canadian?15:18, n=22;
    const edge=Array.from({length:n+1},(_,i)=>[i/n,0]);
    const rect=(l,r)=>[...edge.map(([x])=>[l+x*(r-l),0]),...edge.map(([x])=>[r-x*(r-l),1])];
    const leaf=[[0,-15],[3,-9],[6,-11],[5,-2],[10,-6],[11,-3],[15,-4],[13,1],[15,2],[7,8],[8,11],[1,10],[1,15],[-1,15],[-1,10],[-8,11],[-7,8],[-15,2],[-13,1],[-15,-4],[-11,-3],[-10,-6],[-5,-2],[-6,-11],[-3,-9]].map(([x,y])=>[.5+x/74,.5+y/36]);
    const disc=Array.from({length:48},(_,i)=>[.45+.2*Math.cos(i*Math.PI/24),.5+Math.sin(i*Math.PI/24)/3]);
    const draw=(pts,fill)=>{
      const frames=Array.from({length:15},(_,i)=>{
        const phase=i/14*2*Math.PI+(canadian?2:0);
        return 'M'+pts.map(([x,y])=>[1+30*x+(Math.sin(9*x-phase)*.72-.5*y)*x,2+(18-height)/2+y*height+1.5*x+Math.sin(x*7-phase)*1.7*x].map(v=>v.toFixed(2)).join(' ')).join('L')+'Z';
      });
      const anim=matchMedia('(prefers-reduced-motion: reduce)').matches?'':`<animate attributeName="d" values="${frames.join(';')}" dur="${canadian?3.2:2.6}s" repeatCount="indefinite"/>`;
      return `<path fill="${fill}" d="${frames[0]}">${anim}</path>`;
    };
    return `<svg viewBox="0 0 32 23" aria-label="${canadian?'Canada':'Bangladesh'}" role="img">${draw(rect(0,1),canadian?'#ca2d2d':'#007658')}${canadian?draw(rect(.25,.75),'#fffef8')+draw(leaf,'#ca2d2d'):draw(disc,'#ee3444')}</svg>`;
  }
  window.portfolioFlags=`<span class="st-flag">${makeFlag(false)}${makeFlag(true)}</span>`;
})();
