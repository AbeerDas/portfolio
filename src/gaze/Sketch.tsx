/* eslint-disable @next/next/no-img-element -- Embed the original artwork in the standalone offline build too. */
import type { jobs } from "./content";

export function Arrow({ out = false }: { out?: boolean }) {
  return (
    <svg
      className="g-arrow"
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      <path d={out ? "M4 16 16 4M4 4H16V16" : "M1 10H18M11 3L18 10L11 17"} />
    </svg>
  );
}

// Keep the original plate whole. The controller takes its moving layer from
// this same image so there is only one copy in the standalone file.
export function Eye() {
  return (
    <figure className="g-eye">
      <div className="g-breath">
        <img
          src="/gaze/eye.png"
          width="1536"
          height="1024"
          alt="A finely engraved eye"
          decoding="sync"
          draggable={false}
        />
        <svg width="0" height="0" aria-hidden="true">
          <defs>
            <clipPath id="g-aperture" clipPathUnits="objectBoundingBox">
              <path d="M.179 .573 C.25 .437 .351 .288 .494 .303 C.64 .306 .735 .45 .8 .55 C.733 .575 .651 .744 .491 .735 C.318 .728 .288 .613 .179 .607Z" />
            </clipPath>
          </defs>
        </svg>
        <div className="g-moving" aria-hidden="true" />
      </div>
    </figure>
  );
}

type MarkName = (typeof jobs)[number]["id"];
function MarkArt({ name }: { name: MarkName }) {
  switch (name) {
    case "theory":
      return (
        <g fill="currentColor" stroke="none">
          {Array.from({ length: 17 }, (_, row) =>
            Array.from({ length: 17 }, (_, col) => {
              if (row > 2 && Math.abs(col - 8) > 1) return null;
              return (
                <circle
                  cx={8 + col * 3}
                  cy={7 + row * 3}
                  key={col}
                  r={row > 13 ? 1.25 - (row - 13) * 0.22 : 1.2}
                />
              );
            }),
          )}
        </g>
      );
    case "spellbook-role":
      return (
        <g>
          <path d="M4 21 17 5H47L60 21 32 58Z M4 21H60 M17 5L32 58 47 5M21 21 32 5 43 21" />
          {Array.from({ length: 9 }, (_, j) => (
            <path
              key={j}
              strokeWidth=".95"
              d={`M${7 + j * 1.65} 21L${32 + j * 0.07} 57 M${45 + j * 1.35} 21L${47 + j * 0.01} 6`}
            />
          ))}
          <path d="M32 58 43 21H60Z" fill="currentColor" />
        </g>
      );
    case "blueprint":
      return (
        <g>
          {Array.from({ length: 6 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 60} 32 32)`}
              d="M33 11 38 5 50 12 46 26 48 34 43 36 41 26 44 15 39 12 36 15"
              strokeWidth="2.2"
            />
          ))}
        </g>
      );
    case "borderpass":
      return (
        <g>
          <path d="M4 23H21V40H4ZM45 23H55L60 31.5 55 40H45L40 31.5Z" />
          <circle cx="30.5" cy="31.5" r="8.6" fill="currentColor" />
          {Array.from({ length: 6 }, (_, n) => (
            <path key={n} d={`M${4 + n * 2.8} 39l5 -15`} strokeWidth=".9" />
          ))}
        </g>
      );
    case "uoft":
      return (
        <g strokeWidth="1.55">
          <path d="M12 20Q32 16 52 20V32Q52 47 32 56Q12 47 12 32ZM15 22V32Q15 45 32 53Q49 45 49 32V22M12 31H52M32 18V9M26 18H38" />
          <path d="M28 13C22 16 18 10 23 8Q21 4 27 5Q32 -2 37 5C42 2 45 9 41 10C43 14 36 15 34 13M19 27L18 22 22 25 24 22 26 27M19 28H26M38 27L37 22 41 25 43 22 45 27M38 28H45" />
          <path d="M21 35Q27 33 32 37Q37 33 43 35V43Q37 41 32 45Q27 41 21 43ZM32 37V45M24 38L29 39M40 38L35 39M12 47L6 51Q32 68 58 51L52 47" />
          <path
            strokeWidth=".9"
            d="M23 10L32 14 42 8M29 4L32 14 37 6M17 55Q32 62 47 55"
          />
        </g>
      );
    case "questrade":
      return (
        <g>
          <path
            d="M4 52 31 9 36 18Q17 32 17 52ZM41 52Q47 46 49 35L60 52Z"
            fill="currentColor"
          />
          <path d="M36 36Q41 16 32 28C22 42 18 59 32 44" />
          <path d="M31 37L45 55" strokeWidth="2.5" />
        </g>
      );
  }
}

export function Mark({ name }: { name: MarkName }) {
  return (
    <svg
      className="g-mark"
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <MarkArt name={name} />
    </svg>
  );
}

export function Skyline() {
  return (
    <svg
      className="g-sky"
      viewBox="0 -114 540 211"
      stroke="currentColor"
      strokeLinejoin="round"
      fill="none"
      aria-label="The flags of Bangladesh and Canada flying above a bridge and the city skyline"
      role="img"
    >
      <path
        d="M3 82H534M55 86H256M261 86H477M43 89H121M161 90H231M340 90H431"
        strokeWidth=".65"
      />
      <g strokeWidth="1.45">
        <path d="M16 67H210M18 70H209M20 66Q52 58 66 20Q112 101 158 20Q173 54 204 66" />
        {[66, 158].map((x) => (
          <path
            key={x}
            d={`M${x - 4} 82V17H${x - 2}V14H${x + 2}V17H${x + 4}V82M${x - 4} 24h8m-8 9h8m-8 10h8m-8 10h8`}
          />
        ))}
      </g>
      {Array.from({ length: 41 }, (_, n) => {
        const x = 27 + n * 4.2;
        const t = Math.abs(x - 112);
        const y =
          t < 46
            ? 60.5 - 40.5 * (t / 46) ** 2
            : 20 + 46 * (1 - ((92 - t) / 46) ** 2);
        return (
          <path
            key={n}
            strokeWidth=".72"
            d={`M${x.toFixed(1)} 67V${y.toFixed(1)}`}
          />
        );
      })}
      {[
        16, 24, 18, 34, 39, 31, 44, 28, 23, 26, 15, 18, 11, 17, 18, 25, 37, 34,
        47, 38, 48, 30, 42, 29, 26, 22,
      ].map((h, i) => {
        const x = 201 + i * 12;
        return (
          <g key={i} transform={`translate(${x} ${82 - h})`}>
            <path d={`M0 ${h}V0H10V${h}M7 0V${h}`} />
            {Array.from({ length: Math.floor(h / 4) }, (_, k) => (
              <path key={k} strokeWidth=".72" d={`M2 ${k * 4 + 2}h3m2 0h3`} />
            ))}
          </g>
        );
      })}
      <path
        d="M284 82 292 25 302 82ZM293 34V82M339 82 342 25H346L349 82Z"
        fill="var(--paper)"
      />
      <path
        d="M436 82 443 37 437 32V29H441V26H444L445 10V2L447 26H450V29H454V32L448 37 455 82ZM437 31H454M440 34H451M446 41V82"
        fill="var(--paper)"
        strokeWidth="1.3"
      />
      <path
        d="M457 82Q478 47 508 82ZM464 79Q475 61 497 79M15 81L41 68 58 81ZM104 12Q110 10 113 14Q117 8 122 9M319 22Q323 21 326 24Q329 19 334 21"
        fill="var(--paper)"
      />
      <path
        d="M141 5Q246 -76 349 -29T509 -20"
        strokeDasharray="1.6 4"
        opacity=".56"
      />
      <defs>
        <pattern
          id="g-stitch"
          width="2.7"
          height="2.7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(25)"
        >
          <path d="M0 0V3" strokeWidth=".8" />
        </pattern>
        <linearGradient id="g-fold">
          <stop offset="0" stopOpacity=".19" />
          <stop offset=".21" stopColor="white" stopOpacity=".12" />
          <stop offset=".48" stopOpacity=".18" />
          <stop offset=".76" stopColor="white" stopOpacity=".03" />
          <stop offset="1" stopOpacity=".08" />
        </linearGradient>
      </defs>
      <Banner x={66} y={-67} to={14} />
      <Banner x={344} y={-93} to={25} maple />
    </svg>
  );
}

// The hoist stays pinned to its tower. A second stroke follows the trailing
// edge of the cloth like the offset ink in the rest of the illustration.
function Banner({
  x,
  y,
  to,
  maple = false,
}: {
  x: number;
  y: number;
  to: number;
  maple?: boolean;
}) {
  const cloth = maple
    ? "M0 0C44 -17 68 19 121 0L117 19 121 56C72 75 44 39 0 56Z"
    : "M0 0C42 -16 57 17 104 0L101 28 104 59C58 76 43 43 0 59Z";
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M-1 ${to - y}V-5H1V${to - y} M-4 3V49L-1 ${to - y - 5}`}
        fill="white"
        strokeWidth="1.1"
      />
      <circle cy="-6" r="2.6" fill="currentColor" />
      <g className="g-cloth" strokeWidth=".8">
        <path d={cloth} fill={maple ? "#fff" : "#007454"} />
        {maple ? (
          <g fill="#eb2b21" stroke="none">
            <path d="M0 0Q14 -5 30 -3V53Q14 51 0 56Z M91 6Q106 5.5 121 0L117 19 121 56Q106 62 91 62Z" />
            <path
              transform="rotate(8 60 30)"
              d="M60 7 64 16 68 14 66 28 74 21 75 25 82 24 80 32 83 33 70 43 71 47 61 45 61 54 59 54 59 45 48 47 50 43 37 33 40 32 38 24 45 25 46 21 54 28 52 14 56 16Z"
            />
          </g>
        ) : (
          <circle cx="47" cy="29" r="19.6" stroke="none" fill="#ff3044" />
        )}
        <path d={cloth} fill="url(#g-fold)" />
        <path d={cloth} fill="url(#g-stitch)" opacity=".28" />
        <path
          d={cloth}
          transform="translate(1.5 1.8)"
          strokeWidth=".5"
          opacity=".62"
        />
        <path
          d="M4 2C23 -4 39 1 57 4M5 54Q20 49 35 52"
          stroke="white"
          opacity=".78"
          strokeDasharray="2 1.5"
        />
      </g>
    </g>
  );
}
