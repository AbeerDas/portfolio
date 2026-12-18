import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// One stop on the ridge. A job is a rounded hill, and a competition win is a sharp summit with a flag planted on it.
export type Stop = {
  id: string;
  kind: "job" | "win";
  // The short name written over the stop, such as "Theory".
  label: string;
  // When it happened, as shown in the field note, such as "Sept 2026 – now".
  when: string;
  title: string;
  place: string;
  // Where the place or project lives online, when it has a page.
  href?: string;
  logo?: string;
  summary: React.ReactNode;
  // How high the stop stands, from 0 at the valley floor to 1 at the top of the band.
  elevation: number;
  // A win's placing, such as "1st", and any second prize it took.
  placing?: string;
  extraPrize?: string;
  // A page on this site that tells the full story.
  caseStudy?: string;
  // The stop Abeer is at today, marked "you are here".
  current?: boolean;
};

// The share of the width left empty at each end of the ridge, so the first and last stops aren't cut off.
const EDGE = 0.05;
// How wide a job's hill spreads and how narrow a win's summit is, as shares of the whole ridge.
const HILL_SPREAD = 0.042;
const SUMMIT_SPREAD = 0.034;
const SAMPLES = 360;

const stopX = (index: number, count: number) => EDGE + (index * (1 - 2 * EDGE)) / (count - 1);

// The valley floor climbs gently to the right, with a little roughness so it reads as land rather than a chart.
const valley = (x: number) =>
  0.1 + 0.12 * x + 0.022 * Math.sin(x * 23.1) + 0.012 * Math.sin(x * 57.3 + 1.2) + 0.006 * Math.sin(x * 131 + 0.4);

// The ridge is every stop's mountain laid over the valley, keeping whichever stands tallest at each point. A hill's
// far side falls away more steeply than its near side, and the higher ground is rougher, so it reads as rock.
function ridgeHeight(x: number, stops: Stop[]) {
  let height = valley(x);
  stops.forEach((stop, i) => {
    const offset = x - stopX(i, stops.length);
    const distance = Math.abs(offset) * (offset > 0 ? 1.25 : 1);
    const shape =
      stop.kind === "win"
        ? Math.pow(Math.max(0, 1 - distance / SUMMIT_SPREAD), 1.7)
        : Math.exp(-(distance * distance) / (2 * HILL_SPREAD * HILL_SPREAD));
    height = Math.max(height, stop.elevation * shape + valley(x) * (1 - shape) * 0.9);
  });
  const rock = 0.006 * Math.sin(x * 311) + 0.009 * Math.sin(x * 173 + 2) + 0.005 * Math.sin(x * 467 + 0.7);
  return height + rock * (0.4 + height);
}

// Lines echoing the ridge further down its face, fading as they go, like the strata in an engraving.
const STRATA = [0.035, 0.075, 0.12, 0.17, 0.23];

// Two farther ranges behind the ridge, paler with distance the way hills look at dusk.
const farRange = (x: number) => 0.34 + 0.1 * Math.sin(x * 6.3 + 1) + 0.06 * Math.sin(x * 15.7 + 3) + 0.02 * Math.sin(x * 41);
const fartherRange = (x: number) => 0.46 + 0.08 * Math.sin(x * 4.1 + 2.2) + 0.05 * Math.sin(x * 11.3) + 0.015 * Math.sin(x * 37 + 1);

// The SVG is stretched to fill its box, so it works in a 1000 by 1000 square and heights read as shares of the box.
function areaPath(height: (x: number) => number) {
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = i / SAMPLES;
    return `${(x * 1000).toFixed(1)} ${((1 - height(x)) * 1000).toFixed(1)}`;
  });
  return `M 0 1000 L ${points.join(" L ")} L 1000 1000 Z`;
}

function linePath(height: (x: number) => number) {
  return `M ${Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = i / SAMPLES;
    return `${(x * 1000).toFixed(1)} ${((1 - height(x)) * 1000).toFixed(1)}`;
  }).join(" L ")}`;
}

const percent = (share: number) => `${(share * 100).toFixed(3)}%`;

// A walker with a pack and a pole, eleven by sixteen, drawn facing right.
function Hiker({ facingLeft }: { facingLeft: boolean }) {
  return (
    <svg
      viewBox="0 0 11 16"
      className={cn("h-4 w-[11px] overflow-visible transition-transform duration-300", facingLeft && "-scale-x-100")}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="5.5" cy="2" r="1.6" fill="currentColor" stroke="none" />
      <path d="M5.5 4.2 L5 9.5 L3.2 15.2 M5 9.5 L7.4 15.2 M5.3 5.6 L8 8.2" />
      <rect x="1.6" y="4.4" width="2.6" height="4.2" rx="0.8" fill="currentColor" stroke="none" />
      <path d="M8.6 5.4 L9.8 15.4" strokeWidth={0.8} />
    </svg>
  );
}

// A small cloth flag on a pole, waving gently. Planted on every summit a competition was won on.
function SummitFlag() {
  return (
    <svg viewBox="0 0 16 22" className="h-[22px] w-4 overflow-visible" aria-hidden>
      <line x1="1" y1="22" x2="1" y2="1" stroke="hsl(var(--foreground))" strokeOpacity={0.7} strokeWidth={1} />
      <path className="origin-left animate-flag motion-reduce:animate-none" d="M1 1.5 C 6 0, 9 4, 15 2.5 L 14 8.5 C 9 10, 6 6.5, 1 8 Z" fill="hsl(var(--secondary))" />
    </svg>
  );
}

// The career drawn as a ridge, oldest on the left. Moving the pointer across it walks a hiker along the ridge, and
// the stop nearest the hiker opens its field note. Arrow keys step between stops, and the page can send the hiker to
// a stop by changing `active`.
export default function TrailRidge({
  stops,
  active,
  onActive,
  className,
}: {
  stops: Stop[];
  active: string;
  onActive: (id: string) => void;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const bandRef = useRef<HTMLDivElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);

  const activeIndex = Math.max(
    0,
    stops.findIndex((stop) => stop.id === active),
  );
  const activeStop = stops[activeIndex] ?? stops[0];
  const activeX = stopX(activeIndex, stops.length);

  // framer-motion types a spring's value as any, so each is named as the number it holds.
  const hikerX = useSpring(activeX, reduceMotion ? { stiffness: 1000, damping: 100 } : { stiffness: 90, damping: 22 }) as MotionValue<number>;
  const noteX = useSpring(activeX, { stiffness: 160, damping: 26 }) as MotionValue<number>;
  const hikerLeft = useTransform(hikerX, (x) => percent(x));
  const hikerTop = useTransform(hikerX, (x) => percent(1 - ridgeHeight(x, stops)));
  // The note's centre follows its stop but stops short of either edge, so the whole note stays on screen.
  const noteLeft = useTransform(
    noteX,
    (x) => `clamp(calc(min(11rem, 42vw) + 4px), ${percent(x)}, calc(100% - min(11rem, 42vw) - 4px))`,
  );
  const leaderLeft = useTransform(noteX, (x) => percent(x));
  // The leader runs from the note, three rem above the band, down to the ridge, so it stretches and shrinks over the terrain.
  const leaderHeight = useTransform(noteX, (x) => `calc(${percent(1 - ridgeHeight(x, stops))} + 3rem - 6px)`);

  useMotionValueEvent(hikerX, "change", (x: number) => {
    const previous: number = hikerX.getPrevious() ?? x;
    if (Math.abs(x - previous) > 0.0004) setFacingLeft(x < previous);
  });

  // When the stop changes without the pointer on the ridge, as from the arrow keys or a question, the hiker walks there.
  useEffect(() => {
    noteX.set(activeX);
    if (!scrubbing) hikerX.set(activeX);
  }, [activeX, scrubbing, hikerX, noteX]);

  const paths = useMemo(
    () => ({
      farther: areaPath(fartherRange),
      fartherLine: linePath(fartherRange),
      far: areaPath(farRange),
      farLine: linePath(farRange),
      ridge: areaPath((x) => ridgeHeight(x, stops)),
      ridgeLine: linePath((x) => ridgeHeight(x, stops)),
      strata: STRATA.map((drop) => linePath((x) => ridgeHeight(x, stops) - drop)),
    }),
    [stops],
  );

  function scrubTo(clientX: number) {
    const band = bandRef.current?.getBoundingClientRect();
    if (!band) return;
    const x = Math.min(1, Math.max(0, (clientX - band.left) / band.width));
    hikerX.set(x);
    const nearest = stops.reduce(
      (best, stop, i) => {
        const distance = Math.abs(stopX(i, stops.length) - x);
        return distance < best.distance ? { id: stop.id, distance } : best;
      },
      { id: active, distance: Infinity },
    );
    if (nearest.id !== active) onActive(nearest.id);
  }

  function step(by: number) {
    const next = stops[Math.min(stops.length - 1, Math.max(0, activeIndex + by))];
    if (next) onActive(next.id);
  }

  return (
    <div className={cn("relative", className)}>
      {/* The field note hangs over the ridge with a thin line down to the stop it describes. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-full z-[3] h-0">
        <motion.div
          className="pointer-events-auto absolute bottom-12 w-[min(22rem,84vw)] -translate-x-1/2"
          style={{ left: noteLeft }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={activeStop?.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22 }}
              className="field-note relative px-4 pb-3.5 pt-3"
            >
              {activeStop && <FieldNote stop={activeStop} index={activeIndex} />}
            </motion.article>
          </AnimatePresence>
        </motion.div>
      </div>

      <div
        ref={bandRef}
        role="group"
        tabIndex={0}
        aria-label="Career ridge. Use the left and right arrow keys to walk between stops."
        className="relative h-full w-full cursor-ew-resize touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-primary/40"
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" || event.buttons === 1) {
            setScrubbing(true);
            scrubTo(event.clientX);
          }
        }}
        onPointerDown={(event) => {
          setScrubbing(true);
          scrubTo(event.clientX);
        }}
        onPointerLeave={() => setScrubbing(false)}
        onPointerUp={(event) => {
          if (event.pointerType !== "mouse") setScrubbing(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          else if (event.key === "ArrowLeft") step(-1);
          else return;
          event.preventDefault();
        }}
      >
        {/* Under the city skyline, which the page lays over the foot of the ridge. */}
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 z-[1] h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="ridge-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b231c" />
              <stop offset="70%" stopColor="#0e130f" />
            </linearGradient>
            <clipPath id="ridge-clip">
              <path d={paths.ridge} />
            </clipPath>
          </defs>
          <path d={paths.farther} fill="#1c241d" opacity={0.6} />
          <path d={paths.fartherLine} fill="none" stroke="#c9cfb8" strokeOpacity={0.1} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <path d={paths.far} fill="#161d17" />
          <path d={paths.farLine} fill="none" stroke="#c9cfb8" strokeOpacity={0.16} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <path d={paths.ridge} fill="url(#ridge-fill)" />
          <g clipPath="url(#ridge-clip)" fill="none" stroke="#c9cfb8" strokeWidth={0.8} vectorEffect="non-scaling-stroke">
            {paths.strata.map((d, i) => (
              <path key={STRATA[i]} d={d} strokeOpacity={0.16 - i * 0.026} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path
            d={paths.ridgeLine}
            fill="none"
            stroke="hsl(var(--foreground))"
            strokeOpacity={0.6}
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* The leader from the field note down to its stop. */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-[-3rem] z-[3] w-px bg-gradient-to-b from-foreground/40 to-foreground/10"
          style={{ left: leaderLeft, height: leaderHeight }}
        />

        {stops.map((stop, i) => {
          const x = stopX(i, stops.length);
          const top = percent(1 - ridgeHeight(x, stops));
          const isActive = stop.id === active;
          // On a phone the first and last labels lean inward, so they don't run off the screen.
          const leanIn = i === 0 ? "max-md:translate-x-[calc(50%-8px)]" : i === stops.length - 1 ? "max-md:-translate-x-[calc(50%-8px)]" : "";
          return (
            <div
              key={stop.id}
              className="pointer-events-none absolute z-[3] -translate-x-1/2 -translate-y-full"
              style={{ left: percent(x), top }}
            >
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "whitespace-nowrap transition-colors duration-300",
                    leanIn,
                    stop.kind === "win" ? "mb-1.5" : "mb-6",
                    stop.kind === "win"
                      ? "font-serif text-[15px] italic leading-none text-secondary"
                      : "font-mono text-[10px] uppercase tracking-[0.14em]",
                    stop.kind === "job" && (isActive ? "text-foreground" : "text-foreground/45"),
                    stop.kind === "job" && "max-md:hidden",
                  )}
                >
                  {stop.kind === "win" ? (
                    <>
                      {stop.placing}
                      <span className="max-md:hidden"> · {stop.label}</span>
                    </>
                  ) : (
                    stop.label
                  )}
                </span>
                {stop.current && (
                  <span className={cn("-mt-5 mb-6 whitespace-nowrap font-serif text-[13px] italic leading-none text-primary max-md:hidden", leanIn)}>
                    you are here
                  </span>
                )}
                {stop.kind === "win" ? (
                  <div className="-mb-px translate-x-[7px]">
                    <SummitFlag />
                  </div>
                ) : (
                  <span
                    className={cn(
                      "mb-[-3px] block h-[6px] w-[6px] rounded-full border transition-all duration-300",
                      isActive ? "scale-125 border-foreground bg-foreground" : "border-foreground/60 bg-background",
                    )}
                  />
                )}
              </div>
            </div>
          );
        })}

        <motion.div
          aria-hidden
          className="pointer-events-none absolute z-[3] -translate-x-1/2 -translate-y-full text-foreground"
          style={{ left: hikerLeft, top: hikerTop }}
        >
          <Hiker facingLeft={facingLeft} />
        </motion.div>
      </div>

      {/* Everything the ridge shows, as a plain list for screen readers. */}
      <ol className="sr-only">
        {stops.map((stop) => (
          <li key={stop.id}>
            {stop.kind === "win" ? `${stop.placing} at ${stop.place}, ${stop.when}: ` : `${stop.title} at ${stop.place}, ${stop.when}: `}
            {stop.summary}
          </li>
        ))}
      </ol>
    </div>
  );
}

function FieldNote({ stop, index }: { stop: Stop; index: number }) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>
          {stop.kind === "win" ? "Summit" : "Stop"} {String(index + 1).padStart(2, "0")}
        </span>
        <span>{stop.when}</span>
      </div>
      <div className="mt-2 flex items-start gap-3">
        {stop.logo && (
          <Image
            src={stop.logo}
            alt=""
            width={28}
            height={28}
            className="mt-0.5 h-7 w-7 shrink-0 rounded-[3px] object-contain opacity-80 grayscale"
          />
        )}
        <div className="min-w-0">
          <h3 className="font-serif text-[22px] leading-[1.1] text-foreground">
            {stop.kind === "win" ? (
              <>
                <span className="italic text-secondary">{stop.placing}</span> at {stop.place}
              </>
            ) : (
              stop.title
            )}
          </h3>
          {stop.href ? (
            <a
              href={stop.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-0.5 text-[13px] text-secondary transition-colors hover:text-foreground"
            >
              {stop.kind === "win" ? stop.title : stop.place}
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
          ) : (
            <p className="mt-0.5 text-[13px] text-secondary">{stop.kind === "win" ? stop.title : stop.place}</p>
          )}
        </div>
      </div>
      <p className="mt-2 text-[13.5px] leading-snug text-foreground/75">{stop.summary}</p>
      {(stop.extraPrize ?? stop.caseStudy) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
          {stop.extraPrize && <span className="text-muted-foreground">+ {stop.extraPrize}</span>}
          {stop.caseStudy && (
            <a href={stop.caseStudy} className="text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
              Read the case study
            </a>
          )}
        </div>
      )}
    </>
  );
}
