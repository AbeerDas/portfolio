import { motion, useReducedMotion, useSpring, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

// A small compass rose like the ones on lookout signs. Its needle swings round to point at the visitor's pointer,
// and the bearing it reads is written beside it.
export default function Compass({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const roseRef = useRef<SVGSVGElement>(null);
  const turn = useSpring(35, { stiffness: 60, damping: 12 }) as MotionValue<number>;
  const [bearing, setBearing] = useState(35);

  useEffect(() => {
    if (reduceMotion) return;
    const follow = (event: PointerEvent) => {
      const rose = roseRef.current?.getBoundingClientRect();
      if (!rose) return;
      const degrees = (Math.atan2(event.clientX - (rose.left + rose.width / 2), rose.top + rose.height / 2 - event.clientY) * 180) / Math.PI;
      const next = (degrees + 360) % 360;
      // Turns the short way round, so crossing north doesn't spin the needle all the way back.
      const current = turn.get();
      const delta = ((next - current + 540) % 360) - 180;
      turn.set(current + delta);
      setBearing(Math.round(next));
    };
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, [turn, reduceMotion]);

  return (
    <div aria-hidden className={cn("flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground", className)}>
      <svg ref={roseRef} viewBox="-50 -50 100 100" className="h-16 w-16 overflow-visible">
        <circle r="44" fill="none" stroke="hsl(var(--foreground))" strokeOpacity={0.18} />
        <circle r="30" fill="none" stroke="hsl(var(--foreground))" strokeOpacity={0.1} strokeDasharray="1 3" />
        {Array.from({ length: 32 }, (_, i) => (
          <line
            key={i}
            y1={-44}
            y2={i % 8 === 0 ? -36 : i % 4 === 0 ? -39 : -41.5}
            transform={`rotate(${i * 11.25})`}
            stroke="hsl(var(--foreground))"
            strokeOpacity={i % 8 === 0 ? 0.6 : 0.25}
          />
        ))}
        <text y={-24} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="hsl(var(--foreground))" fillOpacity={0.7}>
          N
        </text>
        <motion.g style={{ rotate: turn }}>
          <path d="M0 -32 L4 0 L0 4 L-4 0 Z" fill="hsl(var(--secondary))" />
          <path d="M0 32 L4 0 L0 -4 L-4 0 Z" fill="hsl(var(--foreground))" fillOpacity={0.25} />
        </motion.g>
        <circle r="2" fill="hsl(var(--background))" stroke="hsl(var(--foreground))" strokeOpacity={0.6} />
      </svg>
      <div className="leading-relaxed">
        <p>
          Bearing <span className="tabular-nums text-foreground/80">{String(bearing).padStart(3, "0")}°</span>{" "}
          {POINTS[Math.round(bearing / 45) % 8]}
        </p>
        <p className="text-foreground/30">pointing at you</p>
      </div>
    </div>
  );
}
