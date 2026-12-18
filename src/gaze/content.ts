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
  description: string;
  role: string;
  links: readonly Source[];
}

export function outcome(p: Project) {
  const a = p.award;
  return a ? `[${a.place} place · ${a.participants} participants]` : p.caption;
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
    description:
      "Eight AI agents fact-check sustainability reports. They share evidence through a message pool, ask each other for missing data and rerun checks when the evidence falls short.",
    role: "I designed the agent flow with my team and built the live graph that traces a verdict back to the sentence in the PDF.",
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
    description:
      "Rosetta translates a lecture as you listen. In parallel, a second pipeline matches each sentence to a page in your course notes.",
    role: "I designed and built the frontend and worked on retrieval. We cut citation lookup from nearly a second to under 150 ms.",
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
    ink: ["Evals", "Traces"],
    name: "Theory Ventures",
    role: "AI Engineering Intern",
    date: "Sep 2026 – Present",
    short: "AI engineering",
    href: "https://theory.ventures",
    headline: "Long-horizon agents and evals.",
    detail:
      "I built an agent that runs for hours to find duplicate company records across three systems. My evals use frozen data to catch mistakes like merging a startup with its acquirer. People approve each merge. Code checks the records before and after.",
    links: [
      ["Attio", "https://attio.com"],
      ["Notion", "https://www.notion.com"],
      ["Sail", "https://sailresearch.com"],
    ],
  },
  {
    id: "spellbook-role",
    ink: ["Review", "Redline"],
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
    ink: ["Paper", "Routes"],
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
    ink: ["Document", "Check"],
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
    ink: ["Access", "Records"],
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
    ink: ["Risk", "Return"],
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
  [
    "Dungeon Maps",
    "1st place · Waterloo Engineering Competition",
    "https://github.com/tawsifrm/WEC-2024",
  ],
  [
    "ScoutFox",
    "Chrome extension · 261 installs",
    "https://github.com/AbeerDas/ScoutFox",
  ],
  [
    "Go-Phish",
    "CTRL+HACK+DEL hackathon",
    "https://devpost.com/software/go-phish-e7qzo3",
  ],
  ["Estia", "100+ coding projects", "https://estiafrontend.vercel.app/"],
  ["Statsanity", "NBA predictions", "https://github.com/achow111/Statsanity"],
  [
    "StockAI",
    "Stock price model",
    "https://github.com/AbeerDas/StockMarketPrediction",
  ],
] as const;
