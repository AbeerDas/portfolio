/* eslint-disable @next/next/no-img-element -- These plates also ship in a self-contained HTML edition. */
import type { Project } from "./content";
import { Arrow } from "./Sketch";

// The first print is also the cover. Each subsequent print belongs to the
// corresponding chapter and remains available in the full-screen viewer.
const art = {
  sibyl: {
    prints: [
      ["orchestration.svg", "How eight agents fact-check a report"],
      ["dispatch.svg", "Routing a claim to five specialists"],
      ["pool.svg", "A request and reply in shared state"],
      ["verdict.svg", "How Judy scores evidence and requests another check"],
      ["trace.svg", "From a live event to a sentence in the PDF"],
      ["standards.webp", "IFRS S1 and S2 disclosure requirements"],
    ],
    ink: ["Claim", "Evidence"],
  },
  rosetta: {
    prints: [
      [
        "pipelines.svg",
        "How live translation and citation search run in parallel",
      ],
      ["stack.svg", "Rosetta’s browser, API and services"],
      ["indexing.svg", "Overlapping passages with page references"],
      ["retrieval.svg", "From one sentence to three possible citations"],
      ["latency.svg", "Citation lookup before and after optimization"],
      ["notes-flow.svg", "How a citation survives the PDF export"],
    ],
    ink: ["Source", "Speech"],
  },
  spellbook: {
    prints: [
      ["steps.webp", "The saved workflow and its steps"],
      ["review.webp", "Asking which side the lawyer represents"],
      [
        "fields.webp",
        "The agent uses the lawyer’s answer to review a sublease",
      ],
      ["builder.webp", "Building a workflow in plain English"],
      ["edit.webp", "Checking the final instructions before saving"],
      ["profile.webp", "Reviewing a company profile in chat"],
      ["personalization.webp", "Personal writing preferences"],
    ],
    ink: ["Draft", "Revise"],
  },
  uwmaps: {
    prints: [
      ["route.webp", "Map, indoor navigation and saved rooms"],
      ["notes.webp", "Requests from student interviews"],
      ["architecture.webp", "Organizing tasks around the map"],
      ["room.webp", "Finding a room on the right floor"],
      ["wireframes.webp", "Paper sketches and wireframes"],
      ["overview.webp", "Onboarding and campus search"],
    ],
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
  const { prints, ink } = art[id];
  return (
    <figure
      className={cover ? "g-art g-cover-art" : "g-art g-reader-art"}
      data-art={id}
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
              src={"/gaze/figures/" + file}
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
