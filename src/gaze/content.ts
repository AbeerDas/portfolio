const email = "ak5das@uwaterloo.ca";
export const links = [
  [email, "mailto:" + email],
  ["GitHub", "https://github.com/AbeerDas"],
  ["LinkedIn", "https://www.linkedin.com/in/abeerdas/"],
] as const;

export const focus = "AI engineering and product";
export const degree = "Systems Design Engineering";
export const school = "University of Waterloo";
export const bio = focus + ". " + degree + ", " + school + ".";

type Source = readonly [string, string];
// What a full case study shows above its first chapter.
export interface Subject {
  id: "sibyl" | "rosetta" | "spellbook" | "uwmaps" | "theory";
  name: string;
  caption: string;
  award?: { place: string; participants: number; event: string; url: string };
  links: readonly Source[];
}
export interface Project extends Subject {
  id: Exclude<Subject["id"], "theory">;
  headline: string;
  description: string;
  role: string;
}

export function outcome(p: Subject) {
  const a = p.award;
  return a ? `[${a.place} place · ${a.participants} participants]` : p.caption;
}

export const projects: Project[] = [
  {
    id: "sibyl",
    name: "Sibyl",
    headline: "Can a satellite prove who planted a forest?",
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
    headline: "How we brought citation retrieval under 150 ms.",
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
    headline: "When should a legal agent stop?",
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
    headline: "Why finding a classroom was harder than finding a building.",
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

export const featuredRoles = [
  {
    id: "theory",
    ink: ["Evals", "Traces"],
    name: "Theory Ventures",
    role: "AI Engineering Intern",
    date: "Sep – Dec 2026",
    short: "AI engineering",
    href: "https://theory.ventures",
    headline: "Long-horizon agents and evals.",
    detail:
      "I built a long-horizon agent that works alone on the hardest duplicate company records across three systems. My evals use frozen data to catch mistakes like merging a startup with its acquirer.",
    links: [],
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
    ink: ["Routes", "Literacy"],
    name: "UW Blueprint",
    role: "Technical Lead",
    date: "Mar 2024 – Present",
    short: "Technical Lead",
    href: "https://uwblueprint.org",
    headline: "Beach Metro and Extend-A-Family.",
    detail:
      "I lead the team building Beach Metro’s route planner. It counts papers for each delivery bundle, saving volunteers 20 hours per issue. For Extend-A-Family, I led 12 engineers building a financial literacy app for 200+ children with disabilities and their caregivers.",
    links: [
      ["Beach Metro", "https://beachmetro.com"],
      ["Extend-A-Family", "https://www.eafwr.on.ca/"],
    ],
  },
  {
    id: "borderpass",
    ink: ["Lambda", "Triggers"],
    name: "BorderPass",
    role: "Software Engineer Intern",
    date: "Apr – Aug 2025",
    short: "Software engineering",
    href: "https://www.borderpass.ai",
    headline: "105,000+ PDFs on AWS Lambda.",
    detail:
      "I built a Python pipeline that turns S3 uploads into application documents. I also automated checks against Canadian immigration rules, cutting over 30 minutes from each visitor visa application.",
    links: [],
  },
] as const;

export const earlyRoles = [
  {
    id: "uoft",
    ink: ["Access", "Records"],
    name: "University of Toronto",
    role: "Backend Engineering Intern",
    date: "Sep – Dec 2024",
    short: "Backend engineering",
    href: "https://www.utoronto.ca",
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
    detail:
      "I interviewed customers and ran usability tests, card sorts and A/B tests for Questrade’s trading, auto insurance and mortgage products.",
    links: [],
  },
] as const;

export const jobs = [...featuredRoles, ...earlyRoles] as const;

// The Theory Ventures case opens from its Experience role, not Technical Writings.
export const theoryCase: Subject = {
  id: "theory",
  name: "Theory Ventures",
  caption: "AI engineering",
  links: [["Theory Ventures", "https://theory.ventures"]],
};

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
  ["Estia", "100+ coding exercises", "https://estiafrontend.vercel.app/"],
  ["Statsanity", "NBA predictions", "https://github.com/achow111/Statsanity"],
  [
    "StockAI",
    "Stock price model",
    "https://github.com/AbeerDas/StockMarketPrediction",
  ],
] as const;
