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

// A few light compass marks around the plate. The eye itself stays still.
export function Eye() {
  return (
    <figure className="g-eye" aria-label="A study of an eye in pencil">
      <img
        src="/gaze/eye.png"
        alt="A softly drawn eye looking toward the text"
        width="1536"
        height="1024"
        decoding="sync"
      />
      <svg viewBox="0 0 1536 1024" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.15">
          <path
            d="M645 128V317M645 748V907M23 639L152 629M1216 531L1492 499"
            strokeDasharray="9 7"
          />
          <path
            d="M349 298A382 382 0 0 1 995 364M330 723A382 382 0 0 0 993 679"
            opacity=".61"
          />
          <path d="M621 143H670M634 890H656M54 611V663M1471 476V521M983 352L1261 212H1401" />
          <circle cx="645" cy="143" r="6" />
          <circle cx="54" cy="635" r="4" />
          <circle cx="1471" cy="501" r="4" />
          <path d="M257 910L481 686M846 323L1024 145" opacity=".65" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? "M645 123V153" : "M645 129V146"}
              transform={`rotate(${i * 3 + 15} 645 522)`}
            />
          ))}
        </g>
        <g
          fill="currentColor"
          fontStyle="italic"
          fontFamily="GazeSerif,serif"
          fontSize="34"
        >
          <text x="618" y="119">
            a
          </text>
          <text x="660" y="913">
            b
          </text>
          <text x="1290" y="192">
            Fig. I
          </text>
        </g>
      </svg>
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
    case "spellbook":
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
      viewBox="0 0 540 94"
      stroke="currentColor"
      strokeLinejoin="round"
      fill="none"
      aria-label="The Golden Gate Bridge and Toronto skyline"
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
      <path d="M151 11Q280 -17 429 17" strokeDasharray="2 5" opacity=".55" />
    </svg>
  );
}

export function Flags() {
  return (
    <span className="g-flags">
      <svg viewBox="0 0 34 22" role="img" aria-label="Bangladesh">
        <path d="M1 2C14 -2 20 7 33 2V20C20 25 14 15 1 20Z" fill="#245b4b" />
        <ellipse cx="15" cy="10.5" rx="6.1" ry="6" fill="#b94232" />
      </svg>
      <svg viewBox="0 0 38 22" role="img" aria-label="Canada" fill="#ae322a">
        <path
          fill="#fffcf5"
          stroke="#b3a69b"
          strokeWidth=".5"
          d="M1 2C16 -2 22 7 37 2V20C22 25 16 15 1 20Z"
        />
        <path d="M1 2Q5 1 10 1.4V19.4Q5 19 1 20ZM28 3.6Q33 3.6 37 2V20Q33 21.6 28 21.6Z" />
        <path
          transform="rotate(8 19 11)"
          d="M19 4 21 7 22 6 21 10 23 8 24 9 26 8 25 11 26 12 22 14 22 15H19.4V18H18.6V15H16L16 14 12 11 13 11 12 8 14 9 15 8 17 10 16 6 17 7Z"
        />
      </svg>
    </span>
  );
}

export function Candle() {
  return (
    <svg
      viewBox="0 0 35 49"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.4"
    >
      <path
        className="g-flame"
        fill="currentColor"
        d="M17 15Q9 12 18 2Q17 7 21 9Q24 13 17 15Z"
      />
      <path d="M10 40V19Q18 16 25 19V40M10 20Q18 23 25 20M18 19L17 14M3 40Q4 48 18 47Q31 48 32 40Q17 44 3 40ZM22 25V38M20 30V39" />
    </svg>
  );
}
