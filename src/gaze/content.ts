import settings from "../../public/config.json";

export const links = [
  ["Email", "mailto:ak5das@uwaterloo.ca"],
  ["Résumé", settings.resumeUrl],
  ["GitHub", "https://github.com/AbeerDas"],
  ["LinkedIn", "https://www.linkedin.com/in/abeerdas/"],
] as const;

export const bio =
  "I build AI products at Theory Ventures and study Systems Design Engineering at Waterloo.";

type Source = readonly [string, string];
export interface Project {
  id: "sibyl" | "rosetta" | "spellbook" | "uwmaps";
  name: string;
  caption: string;
  award?: { place: string; participants: number; event: string; url: string };
  subject: string;
  title: string;
  description: string;
  role: string;
  sections: readonly Source[];
  links: readonly Source[];
  artifact?: Source;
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
    subject:
      "Eight agents check sustainability claims against evidence, including satellite imagery.",
    title: "Did the forest grow back?",
    description:
      "When a company says it replanted a forest, we can look at the land. Sibyl links a sentence in a sustainability report to the evidence that supports or challenges it.",
    role: "I designed and built the investigation interface, researched how to coordinate the agents and drew the system diagrams.",
    sections: [
      [
        "From a sentence to a site",
        "The first agent pulls a claim from a PDF. A second routes it to the right specialists. For a reforestation claim, the geography agent compares satellite images over time to measure changes in vegetation.",
      ],
      [
        "What a picture can prove",
        "Greener land alone can’t establish who planted the trees. The judge weighs the imagery alongside other sources. If the evidence is thin, it asks a specialist a narrower question or leaves the claim unresolved.",
      ],
      [
        "Making the work visible",
        "I wanted people to be able to follow one claim all the way through. I built a live view of the agents working and connected it to highlights in the original PDF. Our team won first place and Best Use of AI/ML.",
      ],
    ],
    links: [
      ["Devpost", "https://devpost.com/software/sibyl-x8gpor"],
      ["GitHub", "https://github.com/HackForHumanity2026/Sibyl"],
      ["Competition", "https://hack-for-humanity-26.devpost.com/"],
    ],
  },
  {
    id: "spellbook",
    name: "Spellbook",
    caption: "Legal AI · 2026",
    subject:
      "A workflow builder that turns a lawyer’s instructions into a repeatable review.",
    title: "When should a legal agent stop?",
    description:
      "A lawyer reviewing an NDA may need to supply a file, choose which side they represent or confirm a name. I built the part of Spellbook that knows when to ask and where to pick up again.",
    role: "I built the workflow engine and pitched and shipped the plain-English builder during my software engineering internship.",
    sections: [
      [
        "The three pauses",
        "I read through templates lawyers were already using. Their requests fell into three groups. They wanted to attach files, answer a question or fill in details. Those became three distinct steps in the editor.",
      ],
      [
        "A reliable handoff",
        "I kept the reusable template separate from each review’s progress. One completion call saves the current step and tells the interface exactly what to ask next. That cut the most frequent category of errors we tracked in Datadog by roughly half.",
      ],
      [
        "From a sentence to a plan",
        "Even our advisors found the manual setup hard to demonstrate. I built a conversational editor that drafts a validated plan, lets the lawyer revise it and checks that the last step delivers a document. The builder helped close a $100k+ enterprise contract.",
      ],
    ],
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
    artifact: [
      "/gaze/builder.png",
      "The natural language workflow builder in Spellbook",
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
    subject:
      "Live lecture translation that points to the right page in a student’s notes.",
    title: "A lecture in two languages.",
    description:
      "I wanted a student to hear a lecture in their own language and see the page the professor was talking about while it still mattered.",
    role: "I wrote the product brief, designed the interface and worked on the frontend, retrieval and early backend architecture.",
    sections: [
      [
        "One sentence, two paths",
        "The browser transcribes the lecture. One path translates each sentence and reads it aloud. At the same time, a second path searches the course materials the student uploaded.",
      ],
      [
        "Keeping up with the lecturer",
        "Our first search used several sentences at once. By the time the citation arrived, the professor had moved on. We switched to one sentence at a time, extracted keywords locally and ranked a smaller set of matches. Citation time dropped from nearly a second to under 150 ms in our tests.",
      ],
      [
        "After class",
        "Students can turn the transcript and its citations into organized notes. During class, they can type a question in their own language and play it aloud in the language of the lecture. Our team placed third overall.",
      ],
    ],
    links: [
      ["Devpost", "https://devpost.com/software/rosetta-hq6aby"],
      ["GitHub", "https://github.com/AbeerDas/Rosetta-HackHive"],
      ["Competition", "https://hackhive-2026.devpost.com/"],
    ],
  },
  {
    id: "uwmaps",
    name: "UW Maps",
    caption: "Product design · 2024",
    subject:
      "A campus map that takes you past the front door and into the right classroom.",
    title: "The last hundred metres.",
    description:
      "In my first year at Waterloo I could find the right building and still be late. The part of the trip I needed help with was inside.",
    role: "An independent, three-week design project. I ran the research, prioritized features and built the prototype.",
    sections: [
      [
        "The starting point",
        "I surveyed 35 people about navigating campus. Then I sat down with six students to hear what they did when a map stopped being useful.",
      ],
      [
        "The decision",
        "I asked 28 students to rank the ideas from those conversations. Classrooms came first, followed by study spaces and campus updates. I treated accessibility as a requirement throughout.",
      ],
      [
        "The design",
        "I designed the search around room numbers. Floor plans help students follow the trip indoors. Study spaces and information about closures stay available without getting in the way of the next class.",
      ],
    ],
    links: [
      [
        "Research board",
        "https://miro.com/app/board/uXjVKYtlv9E=/?share_link_id=641909903582",
      ],
    ],
    artifact: [
      "/gaze/wireframes.png",
      "Early wireframes for the Waterloo campus map",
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
    id: "spellbook",
    name: "Spellbook",
    role: "Software Engineer Intern",
    date: "Jan – May 2026",
    short: "Software engineering",
    href: "https://www.spellbook.legal",
    headline: "Legal workflows",
    detail: "I built the workflow engine and its conversational editor.",
    links: [],
  },
  {
    id: "blueprint",
    name: "UW Blueprint",
    role: "Technical Software Lead",
    date: "Mar 2024 – Present",
    short: "Technical lead",
    href: "https://uwblueprint.org",
    headline: "The newspaper delivery route.",
    detail:
      "I lead a team building a delivery tool for Beach Metro, a community newspaper in Toronto. It turns street addresses into walking routes and counts how many papers go in each bundle, saving volunteers hours on every issue.",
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
