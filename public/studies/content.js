/* Shared source of truth for the studies. No remote photo/CDN requests. */
(() => {
  const resource=window.studyResource || (path=>path);
  const photos = [
    ["14-makapuu", "Makapuʻu, Oʻahu", "Abeer pointing out over the coast from the Makapuʻu trail"],
    ["16-kualoa", "Kualoa, Oʻahu", "Abeer with arms out in front of the ridges at Kualoa"],
    ["15-diamond-head", "Diamond Head, Oʻahu", "Abeer watching the sun set over Waikīkī from Diamond Head"],
    ["17-koko-head", "Koko Head, Oʻahu", "Abeer sitting at the top of Koko Head at dusk"],
    ["05-yosemite-overlook", "Yosemite", "Abeer giving a thumbs up at a Yosemite overlook"],
    ["03-coast-deer", "Point Reyes", "A deer on a hillside above the ocean at Point Reyes"],
    ["06-hike-descent", "Mount Tam", "Hikers heading down Mount Tam above the fog"],
    ["11-lake", "Banff, Alberta", "Abeer by a lake in Banff, Alberta"],
    ["12-library", "Biblioteca Vasconcelos", "Abeer among the hanging shelves of Biblioteca Vasconcelos"],
    ["04-museum", "Mexico City", "Abeer at the Museo Nacional de Antropología"],
    ["01-yosemite-railing", "Yosemite", "Abeer smiling at a railing in Yosemite"],
    ["09-friends", "Out with friends", "Abeer with friends on a night out"],
    ["13-concert", "The Weeknd", "A stadium lit with fire during a concert by The Weeknd"],
    ["10-parade", "WNBA parade", "A crowd cheering at a WNBA championship parade"],
  ].map(([name, place, alt]) => ({src:resource('../images/gallery/'+name+'.jpg'), place, alt}));
  const email = 'ak5das@uwaterloo.ca';
  const links = {
    Email: 'mailto:'+email,
    GitHub: 'https://github.com/AbeerDas',
    LinkedIn: 'https://www.linkedin.com/in/abeerdas/',
    Résumé: 'https://drive.google.com/file/d/1SP53o3U36OjXKGx61wFCCyKECMdm6Kvc/view?usp=sharing'
  };
  const chapters = [
    {title:'Abeer Das', label:'Product engineer', body:'I build AI tools and design the way people use them. Currently at Theory Ventures, previously at Spellbook.', href:'#work', cta:'Selected work', image:photos[2].src},
    {title:'Theory Ventures', label:'AI engineering · Present', body:'One company can have three names in three databases. I build agents that find the matches and show a reviewer the evidence.', href:'https://theory.ventures', cta:'Visit Theory', image:photos[6].src},
    {title:'Spellbook', label:'Software case · 2026', body:'I built a legal agent that takes a lawyer’s instructions and runs a multi-step workflow. It helped close a major enterprise contract.', href:'#spellbook', cta:'Read the case', image:'media/crew.jpeg'},
    {title:'UW Maps', label:'Design case', body:'Finding a building is only half the trip. I redesigned Waterloo’s campus map to help students get to the right room.', href:'#uwmaps', cta:'Read the case', image:'media/uwmaps.png'},
    {title:'Sibyl', label:'Software case · 2026', body:'Eight agents check the claims in sustainability reports against outside evidence. We won first place at Hack for Humanity.', href:'#sibyl', cta:'Read the case', image:'../assets/sibyl.jpg'},
    {title:'Photos', label:'Away from the desk', body:'A trail above the clouds, a library in Mexico City, the people I went with. Fourteen photographs.', href:'#photos', cta:'View photos', image:photos[0].src},
    {title:'Contact', label:'Get in touch', body:'I’m always happy to talk about a tricky product problem or a good hike.', href:links.Email, cta:'Email me', image:photos[10].src}
  ];
  for(const c of chapters)c.image=resource(c.image);
  window.portfolioData = {photos, chapters, email, links};
})();
