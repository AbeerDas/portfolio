import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

// A project or case study off the main ridge. A case study is a page on this site, and a project links out.
export type SideTrail = {
  title: string;
  blurb: string;
  href?: string;
  image?: string;
  caseStudy?: boolean;
};

// The projects and case studies as a map's index line along the bottom of the page. Pointing at one raises a small
// card above it with a picture and a line about it.
export default function SideTrails({ trails, lit, className }: { trails: SideTrail[]; lit: boolean; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <nav aria-label="Projects and case studies" className={cn("font-mono", className)}>
      <ul className="flex flex-wrap items-baseline gap-x-1 gap-y-1.5 text-[11px] uppercase tracking-[0.12em]">
        <li className="mr-2 text-muted-foreground">Side trails</li>
        {trails.map((trail, i) => {
          const isOpen = open === trail.title;
          const label = (
            <>
              {trail.title}
              {trail.caseStudy && <sup className="ml-0.5 text-[8px] text-secondary">case</sup>}
            </>
          );
          const linkClass = cn(
            "transition-colors duration-300",
            lit ? "text-foreground" : "text-foreground/55",
            "hover:text-foreground focus-visible:text-foreground",
          );
          return (
            <li
              key={trail.title}
              className="relative"
              onPointerEnter={() => setOpen(trail.title)}
              onPointerLeave={() => setOpen(null)}
              onFocus={() => setOpen(trail.title)}
              onBlur={() => setOpen(null)}
            >
              {!trail.href ? (
                <span className={linkClass}>{label}</span>
              ) : trail.caseStudy ? (
                <Link href={trail.href} className={linkClass}>
                  {label}
                </Link>
              ) : (
                <a href={trail.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {label}
                </a>
              )}
              {i < trails.length - 1 && <span className="ml-1 text-foreground/20">/</span>}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    className="field-note pointer-events-none absolute bottom-full left-0 z-30 mb-3 w-60 normal-case tracking-normal"
                  >
                    {trail.image && (
                      <div className="relative aspect-video w-full overflow-hidden border-b border-foreground/10">
                        <Image src={trail.image} alt="" fill sizes="240px" className="object-cover opacity-85 [filter:saturate(0.6)]" />
                      </div>
                    )}
                    <p className="px-3 py-2.5 font-sans text-[12.5px] leading-snug text-foreground/80">{trail.blurb}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
