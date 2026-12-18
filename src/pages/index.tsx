import Head from "next/head";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import AdminModal from "@/components/AdminModal";
import AskBox, { type Answer } from "@/components/AskBox";
import Compass from "@/components/Compass";
import Modal from "@/components/modal";
import Postcards, { type Postcard } from "@/components/Postcards";
import SideTrails, { type SideTrail } from "@/components/SideTrails";
import Skyline from "@/components/Skyline";
import TrailRegister from "@/components/TrailRegister";
import TrailRidge, { type Stop } from "@/components/TrailRidge";
import { OutboundLink } from "@/components/OutboundLink";
import { CONFIG, loadResumeUrl, updateResumeUrl } from "@/lib/utils";

const EMAIL = "ak5das@uwaterloo.ca";

// Oldest on the left. Jobs climb toward the current one, and each competition win stands as its own summit.
const stops: Stop[] = [
  {
    id: "wec",
    kind: "win",
    label: "WEC",
    when: "2024",
    placing: "1st",
    place: "WEC 2024",
    title: "Dungeon Map Generator",
    href: "https://github.com/tawsifrm/WEC-2024",
    summary: "Tile-based dungeon maps with Dijkstra pathfinding, built in Python with Turtle graphics.",
    elevation: 0.56,
  },
  {
    id: "questrade",
    kind: "job",
    label: "Questrade",
    when: "Jan – Apr 2024",
    title: "UX Research Intern",
    place: "Questrade",
    href: "https://www.questrade.com",
    logo: "/assets/questrade.png",
    summary: "Ran usability tests, card sorts, A/B tests and interviews across Questrade's trading, auto insurance and mortgage products.",
    elevation: 0.38,
  },
  {
    id: "blueprint",
    kind: "job",
    label: "Blueprint",
    when: "Mar 2024 – now",
    title: "Technical Software Lead",
    place: "UW Blueprint",
    href: "https://uwblueprint.org",
    logo: "/assets/blueprint.png",
    summary: (
      <>
        Leading a delivery platform for <OutboundLink href="https://beachmetro.com">Beach Metro</OutboundLink> that routes
        real Toronto addresses and splits bundles, saving volunteers hours every issue.
      </>
    ),
    elevation: 0.43,
  },
  {
    id: "uoft",
    kind: "job",
    label: "UofT",
    when: "Sept – Dec 2024",
    title: "Backend Engineering Intern",
    place: "University of Toronto",
    href: "https://www.utoronto.ca",
    logo: "/assets/uoft.png",
    summary: "Split a monolithic student financial records API into independent services behind university single sign-on.",
    elevation: 0.48,
  },
  {
    id: "borderpass",
    kind: "job",
    label: "BorderPass",
    when: "Apr – Aug 2025",
    title: "Software Engineer Intern",
    place: "BorderPass",
    href: "https://www.borderpass.ai",
    logo: "/assets/borderpass.png",
    summary: "Cut time off Visitor Visa applications by auto-checking uploaded documents against government rules.",
    elevation: 0.54,
  },
  {
    id: "rosetta",
    kind: "win",
    label: "HackHive",
    when: "2026",
    placing: "3rd",
    place: "HackHive 2026",
    title: "Rosetta",
    href: "https://devpost.com/software/rosetta-hq6aby",
    summary: "Live lecture translation that cites students' own notes as the professor speaks.",
    elevation: 0.7,
  },
  {
    id: "spellbook",
    kind: "job",
    label: "Spellbook",
    when: "Jan – May 2026",
    title: "Software Engineer Intern",
    place: "Spellbook",
    href: "https://www.spellbook.legal",
    logo: "/assets/spellbook.svg",
    summary: "Solo-shipped an AI agent that runs multi-step legal workflows, helping close a major enterprise contract.",
    elevation: 0.62,
    caseStudy: "/spellbook",
  },
  {
    id: "sibyl",
    kind: "win",
    label: "Hack for Humanity",
    when: "2026",
    placing: "1st",
    place: "Hack for Humanity 2026",
    title: "Sibyl",
    href: "https://devpost.com/software/sibyl-x8gpor",
    summary: "Eight AI agents that check sustainability reports against real-world evidence.",
    extraPrize: "Best Use of AI/ML",
    elevation: 0.9,
    caseStudy: "/sibyl",
  },
  {
    id: "theory",
    kind: "job",
    label: "Theory",
    when: "Sept 2026 – now",
    title: "AI Engineering Intern",
    place: "Theory Ventures",
    href: "https://theory.ventures",
    logo: "/assets/theory.svg",
    summary: (
      <>
        Building entity resolution for the firm&apos;s company records, merging duplicates across Postgres,{" "}
        <OutboundLink href="https://attio.com">Attio</OutboundLink> and{" "}
        <OutboundLink href="https://www.notion.com">Notion</OutboundLink> with long-horizon Python agents on{" "}
        <OutboundLink href="https://sailresearch.com">Sail</OutboundLink>.
      </>
    ),
    elevation: 0.78,
    current: true,
  },
];

const CURRENT_STOP = "theory";

const sideTrails: SideTrail[] = [
  { title: "Spellbook", blurb: "Owning an AI legal workflow agent from idea to enterprise launch.", href: "/spellbook", image: "/assets/spellbook.svg", caseStudy: true },
  { title: "Sibyl", blurb: "Eight AI agents that check sustainability reports against real-world evidence. 1st place at Hack for Humanity.", href: "/sibyl", image: "/assets/sibyl.jpg", caseStudy: true },
  { title: "UW Maps", blurb: "Redesigning how students find their way around Waterloo's campus.", href: "/uwmaps", image: "/assets/port.png", caseStudy: true },
  { title: "Rosetta", blurb: "Live lecture translation that cites students' own notes as the professor speaks. 3rd at HackHive.", href: "https://devpost.com/software/rosetta-hq6aby", image: "/assets/rosetta.jpg" },
  { title: "Go-Phish", blurb: "Browser extension that flags phishing emails with 96% accuracy, gamified with fish to collect.", href: "https://devpost.com/software/go-phish-e7qzo3" },
  { title: "ScoutFox", blurb: "Chrome extension with 261 installs that puts YouTube reviews on Amazon listings.", href: "https://github.com/AbeerDas/ScoutFox", image: "/assets/scoutfox.jpg" },
  { title: "Estia", blurb: "A library of 100+ coding projects with AI-generated project ideas.", href: "https://estiafrontend.vercel.app/", image: "/assets/estia.png" },
  { title: "Statsanity", blurb: "Predicts NBA games and the MVP with a linear regression model.", href: "https://github.com/achow111/Statsanity", image: "/assets/statsanity.png" },
  { title: "OnePass", blurb: "Password manager that generates, checks and stores strong passwords.", image: "/assets/onepassv2.png" },
  { title: "StockAI", blurb: "LSTM model that predicts next-day stock prices from candlestick data.", href: "https://github.com/AbeerDas/StockMarketPrediction", image: "/assets/stockai.png" },
  { title: "Dungeon Maps", blurb: "Won WEC 2024 with tile-based dungeon maps and Dijkstra pathfinding.", href: "https://github.com/tawsifrm/WEC-2024", image: "/assets/wecv4.png" },
];

// The Oʻahu lookouts first, then the rest of the trips.
const postcards: Postcard[] = [
  { src: "/images/gallery/14-makapuu.jpg", alt: "Abeer pointing out over the coast from the Makapuʻu trail", place: "Makapuʻu, Oʻahu" },
  { src: "/images/gallery/16-kualoa.jpg", alt: "Abeer with arms out in front of the ridges at Kualoa", place: "Kualoa, Oʻahu" },
  { src: "/images/gallery/15-diamond-head.jpg", alt: "Abeer watching the sun set over Waikīkī from Diamond Head", place: "Diamond Head, Oʻahu" },
  { src: "/images/gallery/17-koko-head.jpg", alt: "Abeer sitting at the top of Koko Head at dusk", place: "Koko Head, Oʻahu" },
  { src: "/images/gallery/05-yosemite-overlook.jpg", alt: "Abeer giving a thumbs up at a Yosemite overlook", place: "Yosemite" },
  { src: "/images/gallery/03-coast-deer.jpg", alt: "A deer on a hillside above the ocean at Point Reyes", place: "Point Reyes" },
  { src: "/images/gallery/06-hike-descent.jpg", alt: "Hikers heading down Mount Tam above the fog", place: "Mount Tam" },
  { src: "/images/gallery/11-lake.jpg", alt: "Abeer by a lake in Banff, Alberta", place: "Banff" },
  { src: "/images/gallery/12-library.jpg", alt: "Abeer among the hanging shelves of Biblioteca Vasconcelos", place: "Biblioteca Vasconcelos" },
  { src: "/images/gallery/04-museum.jpg", alt: "Abeer at the Museo Nacional de Antropología in Mexico City", place: "Mexico City" },
  { src: "/images/gallery/01-yosemite-railing.jpg", alt: "Abeer smiling at a railing in Yosemite", place: "Yosemite" },
  { src: "/images/gallery/09-friends.jpg", alt: "Abeer with friends on a night out", place: "Out with friends" },
  { src: "/images/gallery/13-concert.jpg", alt: "The Weeknd in concert at a stadium lit with fire", place: "The Weeknd" },
  { src: "/images/gallery/10-parade.jpg", alt: "A crowd cheering at a WNBA championship parade", place: "WNBA parade" },
];

const suggestions = ["what are you working on?", "what have you won?", "can I see your resume?"];

// Built per render because the resume link can change once the saved one loads.
function answersFor(resumeUrl: string): Answer[] {
  return [
    {
      words: ["now", "current", "currently", "working", "job", "theory", "doing", "today", "intern"],
      reply:
        "I'm an AI engineering intern at Theory Ventures, building entity resolution that merges duplicate company records across Postgres, Attio and Notion.",
      stop: "theory",
      link: { href: "https://theory.ventures", label: "theory.ventures" },
    },
    {
      words: ["spellbook", "legal", "law", "contract"],
      reply: "At Spellbook I solo-shipped an AI agent that runs multi-step legal workflows. It helped close a major enterprise contract.",
      stop: "spellbook",
      link: { href: "/spellbook", label: "Read the Spellbook case study" },
    },
    {
      words: ["won", "win", "wins", "hackathon", "award", "prize", "competition", "place", "podium", "trophy", "first"],
      reply:
        "Three podiums. 1st at Hack for Humanity 2026 with Sibyl, 1st at WEC 2024, and 3rd at HackHive 2026 with Rosetta. They're the flagged summits.",
      stop: "sibyl",
    },
    {
      words: ["sibyl", "sustainability", "humanity", "esg"],
      reply: "Sibyl is eight AI agents that check sustainability reports against real-world evidence. It won 1st and Best Use of AI/ML at Hack for Humanity 2026.",
      stop: "sibyl",
      link: { href: "/sibyl", label: "Read the Sibyl case study" },
    },
    {
      words: ["rosetta", "hackhive", "translation", "lecture"],
      reply: "Rosetta translates lectures live and cites students' own notes as the professor speaks. 3rd at HackHive 2026.",
      stop: "rosetta",
      link: { href: "https://devpost.com/software/rosetta-hq6aby", label: "Rosetta on Devpost" },
    },
    {
      words: ["wec", "dungeon", "dijkstra"],
      reply: "At WEC 2024 we won with a tile-based dungeon map generator that finds paths with Dijkstra's algorithm.",
      stop: "wec",
      link: { href: "https://github.com/tawsifrm/WEC-2024", label: "See the code" },
    },
    {
      words: ["blueprint", "nonprofit", "volunteer", "beach metro", "lead"],
      reply: "I'm technical lead at UW Blueprint, building a delivery platform for Beach Metro that routes real Toronto addresses and splits bundles.",
      stop: "blueprint",
    },
    {
      words: ["borderpass", "visa", "immigration"],
      reply: "At BorderPass I cut time off Visitor Visa applications by auto-checking uploaded documents against government rules.",
      stop: "borderpass",
    },
    {
      words: ["uoft", "university of toronto", "backend", "microservice", "services"],
      reply: "At the University of Toronto I split a monolithic student financial records API into independent services behind single sign-on.",
      stop: "uoft",
    },
    {
      words: ["questrade", "ux", "design", "usability", "research", "designer"],
      reply: "I started in UX research at Questrade, running usability tests, card sorts and interviews. The UW Maps case study is my design work.",
      stop: "questrade",
      link: { href: "/uwmaps", label: "Read the UW Maps case study" },
    },
    {
      words: ["project", "projects", "built", "build", "side", "made", "portfolio"],
      reply:
        "The side trails along the bottom are my projects. ScoutFox puts YouTube reviews on Amazon and has 261 installs. Go-Phish flags phishing emails with 96% accuracy.",
      pointsAtSideTrails: true,
    },
    {
      words: ["stack", "tech", "language", "languages", "tools", "skills", "typescript", "python", "react"],
      reply: "Mostly TypeScript and Python. React and Next.js up front, Postgres, Django and Flask behind, and a lot of LLM agents lately.",
    },
    {
      words: ["school", "study", "studying", "waterloo", "university", "student", "uw"],
      reply: "I study at the University of Waterloo.",
    },
    {
      words: ["resume", "cv", "résumé"],
      reply: "Here it is.",
      link: { href: resumeUrl, label: "Open my resume" },
    },
    {
      words: ["contact", "email", "hire", "reach", "talk", "chat", "coffee", "connect"],
      reply: `Email me at ${EMAIL}. I read everything.`,
      link: { href: `mailto:${EMAIL}`, label: "Write an email" },
    },
    {
      words: ["github", "code", "repo"],
      reply: "My code lives on GitHub.",
      link: { href: "https://github.com/AbeerDas", label: "github.com/AbeerDas" },
    },
    {
      words: ["linkedin"],
      reply: "Here's my LinkedIn.",
      link: { href: "https://www.linkedin.com/in/abeerdas/", label: "linkedin.com/in/abeerdas" },
    },
    {
      words: ["photo", "photos", "picture", "hawaii", "oahu", "hike", "hiking", "travel", "postcard", "postcards"],
      reply: "Those postcards are from lookouts I've hiked to, on Oʻahu, in Yosemite and around the Bay. Drag the top one away to see the next.",
    },
    {
      words: ["flag", "flags", "bangladesh", "canada", "skyline", "city", "cities"],
      reply: "The skyline is San Francisco and Toronto. The flags on the two tallest towers are Bangladesh's and Canada's.",
    },
    {
      words: ["who", "about", "yourself"],
      reply: "I'm Abeer, a product engineer. I like building AI tools people actually use, and I've won three hackathon podiums doing it.",
    },
    {
      words: ["hi", "hello", "hey", "yo", "sup"],
      reply: "Hey! Try asking what I'm working on, or what I've won.",
    },
  ];
}

// A few hundred pale stars in the sky above the ridge, placed the same way on every load.
function useStars(count: number) {
  return useMemo(() => {
    let seed = 7;
    const next = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: count }, () => ({
      left: next() * 100,
      top: next() * 62,
      size: next() < 0.9 ? 1 : 2,
      opacity: 0.12 + next() * 0.4,
    }));
  }, [count]);
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Home() {
  const [active, setActive] = useState(CURRENT_STOP);
  const [visited, setVisited] = useState<Set<string>>(() => new Set([CURRENT_STOP]));
  const [resumeUrl, setResumeUrl] = useState(CONFIG.resume.url);
  const [contactMessage, setContactMessage] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [kickerClicks, setKickerClicks] = useState<number[]>([]);
  const [projectsLit, setProjectsLit] = useState(false);
  const stars = useStars(140);

  useEffect(() => {
    void loadResumeUrl().then(() => setResumeUrl(CONFIG.resume.url));
  }, []);

  function goTo(id: string) {
    setActive(id);
    setVisited((seen) => (seen.has(id) ? seen : new Set(seen).add(id)));
  }

  // Three clicks on the trail log label within three seconds opens the panel for changing the resume link.
  function handleKickerClick() {
    const now = Date.now();
    const recent = [...kickerClicks.filter((time) => now - time < 3000), now];
    if (recent.length >= 3) {
      setIsAdminModalOpen(true);
      setKickerClicks([]);
    } else {
      setKickerClicks(recent);
    }
  }

  async function handleResumeUpdate(newUrl: string, password: string) {
    const result = await updateResumeUrl(newUrl, password);
    if (result.success) setResumeUrl(newUrl);
    return result;
  }

  const answers = answersFor(resumeUrl);
  const allVisited = visited.size === stops.length;

  return (
    <>
      <Head>
        <title>Abeer Das</title>
        <meta name="description" content="Abeer Das, product engineer. AI engineering at Theory Ventures, previously Spellbook. Three hackathon podiums." />
        <meta name="theme-color" content="#0e120f" />
        <meta property="og:title" content="Abeer Das" />
        <meta property="og:description" content="Product engineer. AI engineering at Theory Ventures, previously Spellbook." />
        <meta property="og:image" content="/assets/logo.png" />
      </Head>

      <main className="grain relative isolate flex min-h-svh flex-col overflow-x-clip bg-background one-screen:h-svh one-screen:overflow-clip">
        {/* Dusk sky, darkest overhead and warming a little toward the horizon. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,#0a0d0b_0%,#0e130f_45%,#161a12_72%,#0e120f_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {stars.map((star, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#e7e3d6]"
              style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size, opacity: star.opacity }}
            />
          ))}
        </div>

        {/* The strip along the top, like the header of a field notebook page. */}
        <motion.header
          {...rise(0.1)}
          className="relative z-20 flex items-center justify-between gap-4 px-5 pt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground md:px-10"
        >
          <button type="button" onClick={handleKickerClick} className="cursor-default whitespace-nowrap text-left">
            Trail log<span className="max-sm:hidden"> <span className="text-foreground/30">·</span> Abeer Das</span>
          </button>
          <nav className="flex items-center gap-3.5 md:gap-6">
            <HeaderLink href="https://github.com/AbeerDas">GitHub</HeaderLink>
            <HeaderLink href="https://www.linkedin.com/in/abeerdas/">LinkedIn</HeaderLink>
            <HeaderLink href={resumeUrl}>Resume</HeaderLink>
            <HeaderLink href={`mailto:${EMAIL}`} sameTab className="max-sm:hidden">
              Email
            </HeaderLink>
          </nav>
        </motion.header>

        {/* Name and introduction, the postcards, and the radio. */}
        <section className="relative z-20 grid gap-8 px-5 pt-8 md:px-10 lg:grid-cols-12 lg:gap-6 lg:pt-[3.5vh]">
          <div className="lg:col-span-5">
            <motion.h1
              {...rise(0.25)}
              className="font-serif text-[clamp(3.6rem,min(8.4vw,13vh),8rem)] leading-[0.86] tracking-[-0.02em] text-foreground"
            >
              Abeer <span className="italic text-primary">Das</span>
            </motion.h1>
            <motion.p {...rise(0.45)} className="mt-5 max-w-[26rem] text-[16px] leading-[1.45] text-foreground/70">
              Product engineer. Right now I&apos;m building entity resolution at{" "}
              <span className="text-foreground">Theory Ventures</span>. Before that, an AI legal agent at{" "}
              <span className="text-foreground">Spellbook</span>. Three hackathon podiums along the way.
            </motion.p>
            <motion.p {...rise(0.6)} className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Software <span className="text-foreground/30">/</span> ML &amp; AI <span className="text-foreground/30">/</span> UX
            </motion.p>
          </div>

          <motion.div {...rise(0.7)} className="mx-auto w-[min(15rem,62vw)] lg:col-span-3 lg:mx-0 lg:w-[min(12.5rem,22vh)] lg:justify-self-center">
            <Postcards cards={postcards} />
          </motion.div>

          {/* Fixed height, so a long reply never pushes the ridge down mid-answer. */}
          <motion.div {...rise(0.85)} className="lg:col-span-4 lg:h-[13.5rem] lg:pl-6">
            <AskBox
              answers={answers}
              suggestions={suggestions}
              onStop={goTo}
              onUnanswered={(question) => setContactMessage(question)}
              onAsked={(answer) => setProjectsLit(answer?.pointsAtSideTrails === true)}
            />
          </motion.div>
        </section>

        {/* The ridge, with the field note hanging over it, and the city standing in front of its foot. The ridge's
            wrapper only fades, since a transform or filter would stop the city slotting between its hills and markers. */}
        <section className="relative mt-[15rem] h-[15rem] md:h-[22rem] one-screen:mt-0 one-screen:h-auto one-screen:min-h-0 one-screen:flex-1">
          {/* The band starts low enough below the top row to leave the field note room to hang over the peaks. On a
              phone it's kept short, so the hills don't squeeze into spikes across the narrow screen. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4, delay: 0.9 }}
            className="absolute inset-x-0 bottom-[14%] top-[6%] md:inset-x-6 one-screen:bottom-[27%] one-screen:top-[12.5rem]"
          >
            <TrailRidge stops={stops} active={active} onActive={goTo} className="h-full" />
          </motion.div>
          <motion.div {...rise(1.1)} className="absolute left-10 top-4 hidden one-screen:block">
            <Compass />
          </motion.div>
          {/* On a phone the strip keeps the drawing's own shape, so both towers with flags stay on screen. */}
          <Skyline className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] aspect-[1600/270] one-screen:aspect-auto one-screen:h-[40%]" />
        </section>

        {/* Below the city on a phone, and laid over its foot when everything fits on one screen. */}
        <div className="relative z-[4] flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-5 pb-6 pt-5 md:px-10 one-screen:absolute one-screen:inset-x-0 one-screen:bottom-0 one-screen:bg-gradient-to-t one-screen:from-background one-screen:via-background/80 one-screen:to-transparent one-screen:pb-4 one-screen:pt-8">
          <SideTrails trails={sideTrails} lit={projectsLit} className="max-w-4xl" />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em]">
            <span className={allVisited ? "text-primary" : "text-muted-foreground"}>
              {allVisited ? "Every stop walked. Thanks" : `${visited.size} / ${stops.length} stops visited`}
            </span>
            <TrailRegister />
          </div>
        </div>
      </main>

      {contactMessage !== null && <Modal message={contactMessage} onClose={() => setContactMessage(null)} />}
      {isAdminModalOpen && <AdminModal onClose={() => setIsAdminModalOpen(false)} onUpdateResume={handleResumeUpdate} />}
    </>
  );
}

// A link off the page in the top strip, with an arrow so it reads as leaving.
function HeaderLink({
  href,
  children,
  sameTab,
  className,
}: {
  href: string;
  children: React.ReactNode;
  sameTab?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      target={sameTab ? undefined : "_blank"}
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-0.5 text-foreground/70 transition-colors hover:text-secondary ${className ?? ""}`}
    >
      {children}
      <ArrowUpRight aria-hidden className="h-3 w-3" />
    </a>
  );
}
