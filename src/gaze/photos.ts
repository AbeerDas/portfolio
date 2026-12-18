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
    src: "/images/gallery/20-byodo-in.webp",
    place: "Byodo-In Temple, Oʻahu",
    alt: "The red temple reflected in a pond below the mountains of Oʻahu",
  },
  {
    src: "/images/gallery/19-oahu-ridge.webp",
    place: "Oʻahu",
    alt: "Abeer on the hillside looking across the green ridges to the ocean",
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
  {
    src: "/images/gallery/18-taqueria.webp",
    place: "Mexico City",
    alt: "A plate of tacos in a half circle on a dark table",
  },
  {
    src: "/images/gallery/21-yosemite-trail.webp",
    place: "Yosemite",
    alt: "Three friends walking through a meadow below the granite cliffs of Yosemite",
  },
  {
    src: "/images/gallery/22-taco-stand.webp",
    place: "Mexico City",
    alt: "A cook serving tacos at a street stand in Mexico City",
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
    frames: [4, 5, 6, 10, 15],
  },
  {
    id: "mexico-city",
    title: "Mexico City",
    ink: ["Biblioteca", "Vasconcelos"],
    frames: [8, 9, 16, 14],
  },
  {
    id: "canada",
    title: "Canada",
    ink: ["Still", "In motion"],
    frames: [7, 12, 11, 13],
  },
] as const;
