import { motion, useReducedMotion, useSpring } from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

// Moving one world unit along x or y shifts the drawing one step sideways and GROUND_TILT of a step down, and
// moving up one unit shifts it one step up.
type Vec = [number, number, number];

const UNIT = 10;
// Classic isometric is 0.5. Lower values look at the scene from nearer the ground, so fronts show more and roofs less.
const GROUND_TILT = 0.2;
// The ground sits below the bottom of the picture, so every building runs off the bottom edge.
const ORIGIN_X = 800;
const ORIGIN_Y = 900;
const WIDTH = 1600;
const HEIGHT = 720;
// Heights are drawn at this share of their size, so the whole city down to its roofs and flags fits in a strip
// along the bottom of a single screen.
const HEIGHT_SCALE = 0.62;

function project([x, y, z]: Vec): [number, number] {
  return [ORIGIN_X + (x - y) * UNIT, ORIGIN_Y + (x + y) * UNIT * GROUND_TILT - z * UNIT * HEIGHT_SCALE];
}

// The ground spot drawn at a given column of the picture and depth, so buildings can be placed by where they appear.
function groundAt(screenX: number, depth: number): [number, number] {
  const across = (screenX - ORIGIN_X) / UNIT;
  return [(across + depth) / 2, (depth - across) / 2];
}

const at = (v: Vec) => project(v).map((n) => n.toFixed(1)).join(" ");
const line = (points: Vec[]) => `M ${points.map(at).join(" L ")}`;
const polygon = (points: Vec[]) => `${line(points)} Z`;

// A face is a filled surface that hides what is behind it, and a line is only a stroke. Depth grows toward the
// viewer, so shapes are drawn in order of depth and nearer ones cover farther ones.
type Face = "top" | "east" | "south";
type Shape = { d: string; depth: number; face?: Face; lit?: boolean };

// The upright box's top and the two sides facing the viewer.
function box(x: number, y: number, z: number, w: number, d: number, h: number): Shape[] {
  const depth = x + w + y + d;
  return [
    { face: "south", depth, d: polygon([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]) },
    { face: "east", depth, d: polygon([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]) },
    { face: "top", depth, d: polygon([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]) },
  ];
}

// A level circle drawn as its on-screen ellipse.
function ellipseAt(x: number, y: number, z: number, radius: number) {
  const [cx, cy] = project([x, y, z]);
  return { cx, cy, rx: radius * Math.SQRT2 * UNIT, ry: radius * Math.SQRT2 * UNIT * GROUND_TILT };
}

// An upright, optionally tapering cylinder: its outline as a face, and the front rim of its top as a line.
function cylinder(x: number, y: number, z0: number, z1: number, r0: number, r1 = r0): Shape[] {
  const bottom = ellipseAt(x, y, z0, r0);
  const top = ellipseAt(x, y, z1, r1);
  const f = (n: number) => n.toFixed(1);
  const outline =
    `M ${f(bottom.cx - bottom.rx)} ${f(bottom.cy)} L ${f(top.cx - top.rx)} ${f(top.cy)} ` +
    `A ${f(top.rx)} ${f(top.ry)} 0 0 1 ${f(top.cx + top.rx)} ${f(top.cy)} ` +
    `L ${f(bottom.cx + bottom.rx)} ${f(bottom.cy)} ` +
    `A ${f(bottom.rx)} ${f(bottom.ry)} 0 0 1 ${f(bottom.cx - bottom.rx)} ${f(bottom.cy)} Z`;
  const rim = `M ${f(top.cx - top.rx)} ${f(top.cy)} A ${f(top.rx)} ${f(top.ry)} 0 0 0 ${f(top.cx + top.rx)} ${f(top.cy)}`;
  const depth = x + y + r0;
  return [
    { face: "east", depth, d: outline },
    { depth, d: rim },
  ];
}

// The Golden Gate runs along y from the left half into the right, its far span passing behind the CN Tower and its
// deck and anchorages below the bottom of the picture.
const DECK_X = -14;
const DECK_Z = 12;
const DECK_WIDTH = 3;
const TOWER_YS = [-23, 6];
const TOWER_HEIGHT = 40;
const SIDE_SPAN = 18;
const CABLE_LOW_Z = DECK_Z + 2;

// Height of the main cable at y: a sag between the towers, and a rise from each anchorage up to a tower top.
function cableZ(y: number) {
  const [far, near] = TOWER_YS as [number, number];
  const top = TOWER_HEIGHT - 1;
  if (y >= far && y <= near) {
    const half = (near - far) / 2;
    const t = (y - (far + half)) / half;
    return CABLE_LOW_Z + (top - CABLE_LOW_Z) * t * t;
  }
  const anchorage = y < far ? far - SIDE_SPAN : near + SIDE_SPAN;
  const tower = y < far ? far : near;
  const t = (y - anchorage) / (tower - anchorage);
  return DECK_Z + (top - DECK_Z) * Math.pow(t, 1.5);
}

function bridgeShapes(): Shape[] {
  const [far, near] = TOWER_YS as [number, number];
  const shapes: Shape[] = [];
  for (let y = far - SIDE_SPAN; y < near + SIDE_SPAN * 2; y += 4) {
    shapes.push(...box(DECK_X, y, DECK_Z - 1, DECK_WIDTH, 4, 1));
  }
  for (const towerY of TOWER_YS) {
    for (const legX of [DECK_X - 0.5, DECK_X + DECK_WIDTH - 0.7]) {
      shapes.push(...box(legX, towerY - 0.6, 0, 1.2, 1.2, TOWER_HEIGHT));
    }
    for (const strutZ of [DECK_Z + 3, 21, 28, 34, TOWER_HEIGHT - 0.9]) {
      shapes.push(...box(DECK_X + 0.6, towerY - 0.4, strutZ, DECK_WIDTH - 1.2, 0.8, 0.9));
    }
  }
  for (const x of [DECK_X, DECK_X + DECK_WIDTH]) {
    let previous: Vec | null = null;
    for (let y = far - SIDE_SPAN; y <= near + SIDE_SPAN + 0.01; y += 1) {
      const point: Vec = [x, y, cableZ(y)];
      if (previous) shapes.push({ depth: x + y + 0.5, d: line([previous, point]) });
      if (point[2] > DECK_Z + 0.4) shapes.push({ depth: x + y + 0.4, d: line([point, [x, y, DECK_Z]]) });
      previous = point;
    }
  }
  return shapes;
}

// The CN Tower stands right of centre, in front of the bridge's far span, its pod halfway up the picture.
const [CN_X, CN_Y] = groundAt(1060, -10);

function cnTowerShapes(): Shape[] {
  return [
    ...cylinder(CN_X, CN_Y, 2, 33, 1.25, 0.8),
    ...cylinder(CN_X, CN_Y, 32.6, 35.2, 2.7),
    ...cylinder(CN_X, CN_Y, 35.2, 36.2, 2.1),
    ...cylinder(CN_X, CN_Y, 36.2, 44, 0.55, 0.5),
    ...cylinder(CN_X, CN_Y, 44, 45.4, 1.1),
    ...cylinder(CN_X, CN_Y, 45.4, 58, 0.22, 0.06),
  ].map((shape) => ({ ...shape, depth: CN_X + CN_Y + 2 }));
}

// Transamerica's pyramid behind the bridge, between its towers.
function pyramidShapes(screenX: number, depth: number, size: number, height: number): Shape[] {
  const [cx, cy] = groundAt(screenX, depth);
  const x = cx - size / 2;
  const y = cy - size / 2;
  const apex: Vec = [cx, cy, height];
  const front = depth + size;
  return [
    { face: "south", depth: front, d: polygon([[x, y + size, 0], [x + size, y + size, 0], apex]) },
    { face: "east", depth: front, d: polygon([[x + size, y, 0], [x + size, y + size, 0], apex]) },
    { depth: front, d: line([apex, [cx, cy, height + 5]]) },
  ];
}

// Picture column, depth, footprint and height of the plain towers, San Francisco's on the left and Toronto's on the
// right. Depth decides which of two overlapping towers is in front.
type Tower = [number, number, number, number];
const TOWERS: Tower[] = [
  [120, -20, 5, 46], [250, -34, 6, 52], [330, -8, 4.5, 34], [470, -26, 5, 44],
  [1200, -24, 5.5, 50], [1330, -6, 5, 38], [1460, -30, 6, 54], [1560, -12, 5, 40],
];

// Roughly one window in seven on each tower's front is lit, picked the same way on every load.
const LIT_SHARE = 0.14;
const litWindow = (tower: number, column: number, row: number) =>
  ((Math.sin(tower * 91.7 + column * 12.9 + row * 78.2) * 43758.5) % 1 + 1) % 1 < LIT_SHARE;

// The lit windows on the front face of a tower whose footprint starts at x, y, in rows and columns across it.
function litWindows(index: number, x: number, y: number, size: number, height: number): Shape[] {
  const front = y + size;
  const depth = x + size + y + size + 0.01;
  const columns = Math.floor(size / 1.2);
  const shapes: Shape[] = [];
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row * 2.6 + 3 < height; row++) {
      if (!litWindow(index, column, row)) continue;
      const left = x + 0.45 + column * ((size - 0.9) / columns);
      const bottom = 2 + row * 2.6;
      shapes.push({
        lit: true,
        depth,
        d: polygon([[left, front, bottom], [left + 0.5, front, bottom], [left + 0.5, front, bottom + 1.3], [left, front, bottom + 1.3]]),
      });
    }
  }
  return shapes;
}

const scene: Shape[] = [
  ...TOWERS.flatMap(([screenX, depth, size, height], index) => {
    const [x, y] = groundAt(screenX, depth);
    return [
      ...box(x - size / 2, y - size / 2, 0, size, size, height),
      ...litWindows(index, x - size / 2, y - size / 2, size, height),
    ];
  }),
  ...pyramidShapes(760, -32, 7, 50),
  ...bridgeShapes(),
  ...cnTowerShapes(),
].sort((a, b) => a.depth - b.depth);

const FACE_FILLS: Record<Face, string> = { top: "#151b15", east: "#111610", south: "#0d110d" };

const tallestTower = (side: "san-francisco" | "toronto") =>
  TOWERS.filter(([screenX]) => (side === "san-francisco" ? screenX < WIDTH / 2 : screenX > WIDTH / 2)).reduce(
    (tallest, tower) => (tower[3] > tallest[3] ? tower : tallest),
  );

// A flag's length in world units. Each flag stands at the right corner of its roof and streams out toward the
// bottom right, sagging a little in the wind.
const FLAG_LENGTH = 2.2;
// How far the loose end sags below the pole end, and how deep the folds run across the cloth.
const FLAG_SAG = 0.55;
const FLAG_FOLD = 0.16;
const WAVE_SECONDS = "2.4s";
// Moments through one full wave, ending where it began so the loop never jumps.
const WAVE_PHASES = Array.from({ length: 9 }, (_, i) => (i / 8) * Math.PI * 2);

// A spot on a flag's cloth, a share u of the way out from the pole and a share v of the way down.
type ClothSpot = [number, number];

const pathThrough = (points: Array<[number, number]>) =>
  `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`;

// Spots spread evenly from one share of the length to another, along the top or bottom edge.
const alongEdge = (from: number, to: number, v: number): ClothSpot[] =>
  Array.from({ length: 7 }, (_, i) => [from + ((to - from) * i) / 6, v]);

// The loose edge is frayed, reaching out unevenly down its height.
const WHOLE_CLOTH: ClothSpot[] = [
  ...alongEdge(0, 1, 0),
  [0.93, 0.34],
  [0.99, 0.66],
  ...alongEdge(0.92, 0, 1),
];

// Bangladesh's flag is ten long by six high, with a red disc a fifth of its length across, set towards the pole.
const BANGLADESH_DISC: ClothSpot[] = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  return [0.45 + 0.2 * Math.cos(angle), 0.5 + (0.2 / 0.6) * Math.sin(angle)];
});

// Canada's flag is twice as long as it is high, red at each end with a white square in the middle holding the
// maple leaf. The leaf's right half runs from its top point down to the stem, and is mirrored for the left.
const CANADA_SQUARE: ClothSpot[] = [...alongEdge(0.25, 0.75, 0), ...alongEdge(0.75, 0.25, 1)];
const LEAF_RIGHT_HALF: Array<[number, number]> = [
  [0, -1], [0.2, -0.6], [0.45, -0.7], [0.38, -0.25], [0.85, -0.45], [0.72, -0.1], [0.95, 0.05],
  [0.5, 0.35], [0.55, 0.55], [0.08, 0.45], [0.08, 0.95],
];
const CANADA_LEAF: ClothSpot[] = [
  ...LEAF_RIGHT_HALF,
  ...[...LEAF_RIGHT_HALF].reverse().map(([x, y]): [number, number] => [-x, y]),
].map(([x, y]) => [0.5 + x * 0.14, 0.52 + y * 0.34]);

// The flags' colours, softened so they sit with the drawing rather than glow on top of it.
type Flag = { tower: Tower; heightShare: number; parts: Array<{ spots: ClothSpot[]; fill: string }> };
const FLAGS: Flag[] = [
  {
    tower: tallestTower("san-francisco"),
    heightShare: 0.6,
    parts: [
      { spots: WHOLE_CLOTH, fill: "#2f7a58" },
      { spots: BANGLADESH_DISC, fill: "#c64a45" },
    ],
  },
  {
    tower: tallestTower("toronto"),
    heightShare: 0.5,
    parts: [
      { spots: WHOLE_CLOTH, fill: "#c64a45" },
      { spots: CANADA_SQUARE, fill: "#e7e3d6" },
      { spots: CANADA_LEAF, fill: "#c64a45" },
    ],
  },
];

// Where each flag's pole stands, and its cloth drawn at every moment of the wave. The folds push the cloth back and
// forth across its own plane, and the loose bottom corner sags most.
function drawFlag({ tower, heightShare, parts }: Flag) {
  const [towerX, towerY] = groundAt(tower[0], tower[1]);
  const poleX = towerX + tower[2] / 2 - 0.4;
  const poleY = towerY - tower[2] / 2 + 0.4;
  // The flags and poles keep their true height while the buildings are drawn shorter.
  const roofZ = tower[3];
  const poleTopZ = roofZ + 2.6 / HEIGHT_SCALE;
  const flagHeight = (FLAG_LENGTH * heightShare) / HEIGHT_SCALE;
  const clothPoint = ([u, v]: ClothSpot, phase: number) => {
    const fold = FLAG_FOLD * u * Math.sin(u * Math.PI * 3 - phase) * (1 + 0.25 * v);
    const sag = (FLAG_SAG * u * u * (0.7 + 0.6 * v)) / HEIGHT_SCALE;
    return project([poleX + u * FLAG_LENGTH, poleY + fold, poleTopZ - v * flagHeight - sag]);
  };
  return {
    foot: project([poleX, poleY, roofZ]),
    tip: project([poleX, poleY, poleTopZ + 0.25 / HEIGHT_SCALE]),
    parts: parts.map(({ spots, fill }) => ({
      fill,
      frames: WAVE_PHASES.map((phase) => pathThrough(spots.map((spot) => clothPoint(spot, phase)))),
    })),
  };
}

const DRAWN_FLAGS = FLAGS.map(drawFlag);

const arrival = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] },
} as const;

// A wide, dim glow rising from behind the buildings like the light after sunset. Its dome fades out softly toward the
// top, and its lower part fades straight down into the buildings so no edge shows.
const sunsetGlow = {
  background:
    "radial-gradient(ellipse 60% 92% at 50% 100%, rgba(201,170,112,0.10), rgba(143,160,112,0.05) 42%, transparent 75%)",
  maskImage: "linear-gradient(to bottom, black 62%, transparent)",
  WebkitMaskImage: "linear-gradient(to bottom, black 62%, transparent)",
};

// The scene appears gradually from the top, runs to the page's bottom edge and softens at the sides.
const fadeEdges = {
  maskImage:
    "linear-gradient(to bottom, transparent, black 28%, black 94%, transparent), linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent, black 28%, black 94%, transparent), linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

// How far, in pixels, the skyline drifts against the cursor as it crosses the whole window.
const PARALLAX_PX = 18;

// A faint line drawing of San Francisco and Toronto seen from low down, a few tall buildings overlapping as they run
// off the bottom of the page, with Bangladesh's flag on San Francisco's tallest tower and Canada's on Toronto's.
export default function Skyline({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const drift = useSpring(0, { stiffness: 40, damping: 18 });

  useEffect(() => {
    if (reduceMotion) return;
    const follow = (event: PointerEvent) => drift.set((0.5 - event.clientX / window.innerWidth) * PARALLAX_PX);
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, [drift, reduceMotion]);

  // Loops an attribute through the flag's wave frames, or leaves it still for visitors who turn motion off.
  const wave = (frames: string[]) =>
    reduceMotion ? null : <animate attributeName="d" dur={WAVE_SECONDS} repeatCount="indefinite" values={frames.join(";")} />;

  return (
    <div className={cn("relative select-none", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[85%]" style={sunsetGlow} />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={fadeEdges}>
        <motion.div className="absolute -inset-x-6 inset-y-0" style={{ x: drift }} {...arrival}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            <defs>
              <linearGradient id="skyline-stroke" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={HEIGHT}>
                <stop offset="0%" stopColor="#d6dcc6" />
                <stop offset="55%" stopColor="#97a586" />
                <stop offset="100%" stopColor="#5f6d56" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            {/* Solid faces hide the hills behind the city, and only the outlines are faint. */}
            <g stroke="url(#skyline-stroke)" strokeOpacity={0.5} strokeWidth={0.9} strokeLinejoin="round" strokeLinecap="round">
              {scene.map((shape, i) =>
                shape.lit ? (
                  <path key={i} d={shape.d} fill="#d2b57a" fillOpacity={0.55} stroke="none" />
                ) : (
                  <path key={i} d={shape.d} fill={shape.face ? FACE_FILLS[shape.face] : "none"} />
                ),
              )}
            </g>
          </svg>
        </motion.div>
      </div>
      {/* Kept outside the fade above, which would otherwise dim the flags along with the top of the scene. */}
      <motion.div aria-hidden className="pointer-events-none absolute -inset-x-6 inset-y-0" style={{ x: drift }} {...arrival}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {DRAWN_FLAGS.map((flag) => (
            <g key={`${flag.foot[0]}`}>
              <line
                x1={flag.foot[0]}
                y1={flag.foot[1]}
                x2={flag.tip[0]}
                y2={flag.tip[1]}
                stroke="#97a586"
                strokeOpacity={0.75}
                strokeWidth={1.1}
                strokeLinecap="round"
              />
              <g opacity={0.85}>
                {flag.parts.map((part, i) => (
                  <path key={i} d={part.frames[0]} fill={part.fill}>
                    {wave(part.frames)}
                  </path>
                ))}
              </g>
            </g>
          ))}
        </svg>
      </motion.div>
    </div>
  );
}
