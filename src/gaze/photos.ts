export const photos = [
  {
    src: "/images/gallery/14-makapuu.jpg",
    place: "Makapuʻu, Oʻahu",
    alt: "Abeer pointing out over the coast from the Makapuʻu trail",
  },
  {
    src: "/images/gallery/16-kualoa.jpg",
    place: "Kualoa, Oʻahu",
    alt: "Abeer with arms out in front of the ridges at Kualoa",
  },
  {
    src: "/images/gallery/15-diamond-head.jpg",
    place: "Diamond Head, Oʻahu",
    alt: "Abeer watching the sun set over Waikīkī from Diamond Head",
  },
  {
    src: "/images/gallery/17-koko-head.jpg",
    place: "Koko Head, Oʻahu",
    alt: "Abeer sitting at the top of Koko Head at dusk",
  },
  {
    src: "/images/gallery/05-yosemite-overlook.jpg",
    place: "Yosemite",
    alt: "Abeer giving a thumbs up at a Yosemite overlook",
  },
  {
    src: "/images/gallery/03-coast-deer.jpg",
    place: "Point Reyes",
    alt: "A deer on a hillside above the ocean at Point Reyes",
  },
  {
    src: "/images/gallery/06-hike-descent.jpg",
    place: "Mount Tam",
    alt: "Hikers heading down Mount Tam above the fog",
  },
  {
    src: "/images/gallery/11-lake.jpg",
    place: "Banff, Alberta",
    alt: "Abeer by a lake in Banff, Alberta",
  },
  {
    src: "/images/gallery/12-library.jpg",
    place: "Biblioteca Vasconcelos",
    alt: "Abeer among the hanging shelves of Biblioteca Vasconcelos",
  },
  {
    src: "/images/gallery/04-museum.jpg",
    place: "Mexico City",
    alt: "Abeer at the Museo Nacional de Antropología",
  },
  {
    src: "/images/gallery/01-yosemite-railing.jpg",
    place: "Yosemite",
    alt: "Abeer smiling at a railing in Yosemite",
  },
  {
    src: "/images/gallery/09-friends.jpg",
    place: "Out with friends",
    alt: "Abeer with friends on a night out",
  },
  {
    src: "/images/gallery/13-concert.jpg",
    place: "The Weeknd",
    alt: "A stadium lit with fire during a concert by The Weeknd",
  },
  {
    src: "/images/gallery/10-parade.jpg",
    place: "WNBA parade",
    alt: "A crowd cheering at a WNBA championship parade",
  },
];

// Frame numbers follow the original photo array, which also keeps #photo-N URLs stable.
export const sets = [
  {
    id: "photos",
    title: "Oʻahu",
    ink: ["Makapuʻu", "Kualoa"],
    frames: [0, 1, 2, 3],
  },
  {
    id: "california",
    title: "California",
    ink: ["Yosemite", "Point Reyes"],
    frames: [4, 5, 6, 10],
  },
  {
    id: "mexico-city",
    title: "Mexico City",
    ink: ["Biblioteca", "Vasconcelos"],
    frames: [8, 9],
  },
  {
    id: "canada",
    title: "Canada",
    ink: ["Still", "In motion"],
    frames: [7, 12, 11, 13],
  },
] as const;
