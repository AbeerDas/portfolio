/* eslint-disable @next/next/no-img-element -- These plates also ship in a self-contained HTML edition. */
import type { Project } from "./content";
import { Arrow } from "./Sketch";

// Original portfolio designs and Rosetta's Devpost plates. The last tuple
// maps the introduction and four chapters to the most relevant illustration.
const art = {
  sibyl: {
    prints: [
      ["sibyl", "How the eight agents work together"],
      ["standards", "IFRS S1 and S2 disclosure requirements"],
    ],
    chapters: [0, 0, 0, 1, 0],
    ink: ["Claim", "Evidence"],
  },
  rosetta: {
    prints: [
      ["pipelines", "Translation and retrieval in parallel"],
      ["rosetta", "Rosetta system architecture"],
    ],
    chapters: [0, 0, 1, 0, 1],
    ink: ["Source", "Speech"],
  },
  spellbook: {
    prints: [
      ["builder", "Building a workflow in plain English"],
      ["review", "Asking which side the lawyer represents"],
      ["steps", "The saved workflow and its steps"],
      ["personalization", "Personal writing preferences"],
    ],
    chapters: [0, 1, 2, 0, 3],
    ink: ["Draft", "Revise"],
  },
  uwmaps: {
    prints: [
      ["route", "Map, indoor navigation and saved rooms"],
      ["overview", "Onboarding and campus search"],
      ["architecture", "Information architecture"],
      ["room", "Finding a room on the right floor"],
      ["wireframes", "Paper sketches and wireframes"],
    ],
    chapters: [0, 1, 2, 3, 4],
    ink: ["Floor", "Plan"],
  },
} as const;

export function Print({ first, second }: { first: string; second: string }) {
  return (
    <span className="g-print" aria-hidden="true">
      {[first, second].map((word, i) => (
        <span key={i}>
          {[0, 1, 2, 3].map((n) => (
            <b key={n}>{word}</b>
          ))}
        </span>
      ))}
    </span>
  );
}

export function Artwork({
  id,
  cover = false,
}: {
  id: Project["id"];
  cover?: boolean;
}) {
  const { prints, chapters, ink } = art[id];
  return (
    <figure
      className={cover ? "g-art g-cover-art" : "g-art g-reader-art"}
      data-art={id}
      data-assignment={chapters.join(",")}
    >
      {prints.map(([file, caption], i) =>
        cover && i !== 0 ? null : (
          <button
            type="button"
            key={file}
            className="g-plate-open"
            hidden={i !== 0}
            data-figure={i}
            aria-label={"Enlarge " + caption}
          >
            <img
              src={"/gaze/figures/" + file + ".webp"}
              alt={caption}
              loading="lazy"
              draggable={false}
            />
            <span className="g-plate-caption">
              <span>Fig. 0{i + 1}</span>
              <span>{caption}</span>
              <Arrow out />
            </span>
          </button>
        ),
      )}
      {cover ? (
        <Print first={ink[0]} second={ink[1]} />
      ) : (
        <div className="g-art-nav">
          <button type="button" data-art-step="-1" aria-label="Previous figure">
            <Arrow />
          </button>
          <button type="button" data-art-step="1" aria-label="Next figure">
            <Arrow />
          </button>
        </div>
      )}
    </figure>
  );
}
