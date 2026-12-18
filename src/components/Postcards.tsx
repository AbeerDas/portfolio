import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import localFont from "next/font/local";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const handwriting = localFont({ src: "../../public/fonts/MarckScript-Regular.ttf", display: "swap" });

export type Postcard = { src: string; alt: string; place: string };

// The cards under the top one lean at these angles, in degrees, so the pile looks dropped rather than stacked.
const LEANS = [-2.5, 4, -6, 7];
// How far, in pixels, the top card has to be dragged before it's tossed to the bottom of the pile.
const TOSS_PX = 70;

// A small pile of photo prints. Dragging the top one away tosses it to the bottom and shows the next.
export default function Postcards({ cards, className }: { cards: Postcard[]; className?: string }) {
  const reduceMotion = useReducedMotion();
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [tossed, setTossed] = useState(0);

  const toss = () => {
    setOrder(([top, ...rest]) => (top === undefined ? rest : [...rest, top]));
    setTossed((count) => count + 1);
  };

  const visible = order.slice(0, LEANS.length);

  return (
    <div className={cn("relative select-none", className)}>
      <div className="relative aspect-[5/4.6] w-full">
        <AnimatePresence initial={false}>
          {[...visible].reverse().map((cardIndex) => {
            const depth = visible.indexOf(cardIndex);
            const card = cards[cardIndex];
            if (!card) return null;
            const isTop = depth === 0;
            return (
              <motion.figure
                key={`${cardIndex}`}
                className={cn(
                  "absolute inset-0 bg-[#e9e4d4] p-[6%] pb-0 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.85)]",
                  isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
                )}
                style={{ zIndex: LEANS.length - depth }}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  scale: 1 - depth * 0.025,
                  rotate: isTop ? -1 : LEANS[depth] ?? 0,
                  x: depth * 4,
                  y: depth * -3,
                }}
                exit={{ opacity: 0 }}
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 24 }}
                drag={isTop}
                dragSnapToOrigin
                dragElastic={0.6}
                whileDrag={{ scale: 1.03, rotate: 3 }}
                onDragEnd={(_, info) => {
                  if (Math.hypot(info.offset.x, info.offset.y) > TOSS_PX) toss();
                }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1a1f1a]">
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    draggable={false}
                    sizes="260px"
                    className="object-cover [filter:sepia(0.18)_saturate(0.8)_contrast(1.02)]"
                    priority
                  />
                </div>
                <figcaption className={cn(handwriting.className, "py-[5%] text-center text-[19px] leading-none text-[#2b3326]")}>
                  {card.place}
                </figcaption>
              </motion.figure>
            );
          })}
        </AnimatePresence>
      </div>
      <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {tossed === 0 ? "drag the top card away" : `${(order[0] ?? 0) + 1} of ${cards.length}`}
      </p>
    </div>
  );
}
