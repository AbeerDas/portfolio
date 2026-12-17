import settings from "../../public/config.json";

export const links = [
  ["Email", "mailto:ak5das@uwaterloo.ca"],
  ["Résumé", settings.resumeUrl],
  ["GitHub", "https://github.com/AbeerDas"],
  ["LinkedIn", "https://www.linkedin.com/in/abeerdas/"],
] as const;

export const focus = "AI engineering and product";
export const degree = "Systems Design Engineering";
export const school = "University of Waterloo";
export const bio = focus + ". " + degree + ", " + school + ".";

type Source = readonly [string, string];
export interface Project {
  id: "sibyl" | "rosetta" | "spellbook" | "uwmaps";
  name: string;
  caption: string;
  award?: { place: string; participants: number; event: string; url: string };
  subject: string;
  description: string;
  role: string;
  links: readonly Source[];
}

export function outcome(p: Project) {
  const a = p.award;
  return a ? `${a.place} place · ${a.participants} participants` : p.caption;
}

export const projects: Project[] = [
  {
    id: "sibyl",
    name: "Sibyl",
    caption: "AI engineering",
    award: {
      place: "1st",
      participants: 768,
      event: "Hack for Humanity",
      url: "https://hack-for-humanity-26.devpost.com/",
    },
    subject: "Eight agents check sustainability claims.",
    description:
      "Sibyl’s orchestrator routes sustainability claims to five agents. They check satellite imagery, legal disclosures, news, research and emissions figures.",
    role: "I built a live graph where you can follow each agent’s findings back to the highlighted sentence in the PDF.",
    links: [
      ["Devpost", "https://devpost.com/software/sibyl-x8gpor"],
      ["GitHub", "https://github.com/HackForHumanity2026/Sibyl"],
      ["Competition", "https://hack-for-humanity-26.devpost.com/"],
    ],
  },
  {
    id: "rosetta",
    name: "Rosetta",
    caption: "AI engineering",
    award: {
      place: "3rd",
      participants: 276,
      event: "HackHive",
      url: "https://hackhive-2026.devpost.com/",
    },
    subject: "Live translation with citations from lecture notes.",
    description:
      "Rosetta translates live lectures. Tap a citation to open the exact page of your course notes.",
    role: "I designed and built the frontend and worked on search. We cut citation lookup from nearly a second to under 150 ms.",
    links: [
      ["Devpost", "https://devpost.com/software/rosetta-hq6aby"],
      ["GitHub", "https://github.com/AbeerDas/Rosetta-HackHive"],
      ["Competition", "https://hackhive-2026.devpost.com/"],
    ],
  },
  {
    id: "spellbook",
    name: "Spellbook",
    caption: "Product engineering",
    subject: "A workflow editor for contract review.",
    description:
      "Lawyers can describe an NDA review in plain English, edit the steps and reuse it on the next contract.",
    role: "I built the editor and the agent that pauses for files or decisions. The editor helped close a $100k+ enterprise contract.",
    links: [
      ["Spellbook", "https://www.spellbook.legal"],
      [
        "March release",
        "https://www.spellbook.legal/blog/whats-new-in-spellbook-march-2026",
      ],
      [
        "April release",
        "https://www.spellbook.legal/blog/the-revision-spellbooks-april-product-release",
      ],
    ],
  },
  {
    id: "uwmaps",
    name: "UW Maps",
    caption: "Product design",
    subject: "Finding classrooms inside campus buildings.",
    description:
      "I designed a campus map that takes you past the building entrance and all the way to your classroom.",
    role: "I surveyed 35 people, interviewed six students and had 28 rank the features. Finding classrooms came first.",
    links: [
      [
        "Research board",
        "https://miro.com/app/board/uXjVKYtlv9E=/?share_link_id=641909903582",
      ],
    ],
  },
];

export const jobs = [
  {
    id: "theory",
    name: "Theory Ventures",
    role: "AI Engineering Intern",
    date: "Sep 2026 – Present",
    short: "AI engineering",
    href: "https://theory.ventures",
    headline: "One company, several names.",
    detail:
      "A company can change its domain, shorten its name and show up in three systems as three different companies. I build Python agents that bring the evidence together so a reviewer can decide which records belong to the same business.",
    links: [
      ["Attio", "https://attio.com"],
      ["Notion", "https://www.notion.com"],
      ["Sail", "https://sailresearch.com"],
    ],
  },
  {
    id: "spellbook-role",
    name: "Spellbook",
    role: "Software Engineer Intern",
    date: "Jan – May 2026",
    short: "Software engineering",
    href: "https://www.spellbook.legal",
    headline: "A repeatable review for every contract.",
    detail:
      "I built the agent that runs a legal workflow, then shipped a way for lawyers to describe one in their own words. I also worked on company profiles, personalization and analytics.",
    links: [],
  },
  {
    id: "blueprint",
    name: "UW Blueprint",
    role: "Technical Lead",
    date: "Mar 2024 – Present",
    short: "Technical Lead",
    href: "https://uwblueprint.org",
    headline: "The newspaper delivery route.",
    detail:
      "I lead a team building a delivery tool for Beach Metro, a community newspaper. It turns street addresses into walking routes and counts how many papers go in each bundle, saving volunteers hours on every issue.",
    links: [["Beach Metro", "https://beachmetro.com"]],
  },
  {
    id: "borderpass",
    name: "BorderPass",
    role: "Software Engineer Intern",
    date: "Apr – Aug 2025",
    short: "Software engineering",
    href: "https://www.borderpass.ai",
    headline: "Catching missing paperwork earlier.",
    detail:
      "I automated document checks for visitor visa applications. The software checked uploaded files against government requirements so applicants could fix problems before submitting.",
    links: [],
  },
  {
    id: "uoft",
    name: "University of Toronto",
    role: "Backend Engineering Intern",
    date: "Sep – Dec 2024",
    short: "Backend engineering",
    href: "https://www.utoronto.ca",
    headline: "Student records behind one sign-in.",
    detail:
      "I split a single student financial records API into independent services. Students could still reach them through the university’s existing sign-in.",
    links: [],
  },
  {
    id: "questrade",
    name: "Questrade",
    role: "UX Research Intern",
    date: "Jan – Apr 2024",
    short: "UX research",
    href: "https://www.questrade.com",
    headline: "How people make financial decisions.",
    detail:
      "I interviewed customers and ran usability tests, card sorts and A/B tests for Questrade’s trading, auto insurance and mortgage products.",
    links: [],
  },
] as const;

export const archive = [
  ["Dungeon Maps", "WEC 2024 winner", "https://github.com/tawsifrm/WEC-2024"],
  [
    "ScoutFox",
    "Shopping extension · 261 installs",
    "https://github.com/AbeerDas/ScoutFox",
  ],
  [
    "Go-Phish",
    "Phishing detection",
    "https://devpost.com/software/go-phish-e7qzo3",
  ],
  ["Estia", "100+ coding projects", "https://estiafrontend.vercel.app/"],
  ["Statsanity", "NBA predictions", "https://github.com/achow111/Statsanity"],
  [
    "StockAI",
    "Stock price model",
    "https://github.com/AbeerDas/StockMarketPrediction",
  ],
  ["OnePass", "Password manager", "#onepass"],
] as const;
