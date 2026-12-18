/* eslint-disable @next/next/no-img-element -- These plates also ship in a self-contained HTML edition. */
import type { CSSProperties } from "react";
import type { Subject } from "./content";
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
  },
  spellbook: {
    prints: [
      ["steps.webp", "Setting up the sublease question"],
      ["review.webp", "Choosing a side in the review"],
      ["fields.webp", "Reviewing for the sublandlord"],
      ["builder.webp", "Building a workflow in plain English"],
      ["edit.webp", "Drafting the client summary"],
      ["profile.webp", "Reviewing a company profile in chat"],
      ["personalization.webp", "Personal writing preferences"],
    ],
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
  },
  theory: {
    prints: [
      ["duplicates.svg", "A pipeline with a long-horizon agent in the middle"],
      [
        "three-places.svg",
        "One company’s twins in the database, CRM and notes",
      ],
      ["run.svg", "One run of the agent, from the records to an answer"],
      ["franklin.svg", "The evidence that makes the agent confident"],
      [
        "kinds.svg",
        "Which kinds of duplicate go to rules and which to the agent",
      ],
      ["merge.svg", "Every check runs before the CRM merge"],
      ["creation.svg", "Creation checks beside an analytics dashboard"],
    ],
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

// Coordinates are in the diagrams’ native viewBox. The two layers share
// the same "contain" scaling, even when the reader is very short or rotated.
const decisions: Record<string, [number, number, number, number]> = {
  "orchestration.svg": [674, 389, 188, 94],
  "dispatch.svg": [366, 520, 303, 40],
  "pool.svg": [426, 362, 290, 37],
  "verdict.svg": [207, 369, 435, 44],
  "trace.svg": [349, 397, 207, 55],
  "pipelines.svg": [484, 387, 350, 36],
  "stack.svg": [309, 457, 282, 116],
  "indexing.svg": [99, 304, 174, 55],
  "retrieval.svg": [338, 335, 216, 87],
  "latency.svg": [633, 297, 219, 48],
  "notes-flow.svg": [527, 435, 295, 48],
  "duplicates.svg": [250, 236, 310, 196],
  "three-places.svg": [232, 297, 630, 96],
  "run.svg": [98, 484, 392, 52],
  "franklin.svg": [432, 168, 226, 140],
  "kinds.svg": [456, 145, 270, 28],
  "merge.svg": [358, 160, 190, 170],
  "creation.svg": [38, 470, 200, 72],
};

// Coordinates in the original screenshot. Narrow figures focus on one control.
type Crop = [x: number, y: number, width: number, height: number];
const closeups: Record<
  string,
  [sourceWidth: number, detail: Crop, narrow: Crop]
> = {
  "steps.webp": [760, [22, 547, 728, 609], [27, 837, 422, 277]],
  "review.webp": [2048, [345, 845, 1010, 314], [352, 861, 474, 185]],
  "fields.webp": [2048, [402, 448, 907, 389], [402, 448, 479, 389]],
  "builder.webp": [2048, [661, 197, 782, 440], [667, 206, 762, 238]],
  "edit.webp": [760, [19, 591, 728, 653], [19, 881, 728, 363]],
  "profile.webp": [2048, [566, 155, 664, 459], [566, 239, 664, 299]],
  "personalization.webp": [1370, [22, 295, 1326, 684], [23, 294, 776, 410]],
};

function Plate({ file, caption }: { file: string; caption: string }) {
  const image = (
    <img
      src={"/gaze/figures/" + file}
      alt={caption}
      loading="lazy"
      draggable={false}
    />
  );
  const crop = closeups[file];
  if (crop) {
    const [source, [x, y, w, h], [tx, ty, tw, th]] = crop;
    const style = {
      "--source": source,
      "--x": x,
      "--y": y,
      "--w": w,
      "--h": h,
      "--tight-x": tx,
      "--tight-y": ty,
      "--tight-w": tw,
      "--tight-h": th,
    } as CSSProperties;
    return (
      <span className="g-closeup" style={style}>
        <span>{image}</span>
      </span>
    );
  }
  const cut = decisions[file];
  if (!cut) return image;
  const [x, y, width, height] = cut;
  return (
    <span className="g-engraving">
      {image}
      <svg viewBox="0 0 900 600" aria-hidden="true">
        <rect x={x} y={y} width={width} height={height} fill="white" />
      </svg>
    </span>
  );
}

export function Artwork({
  id,
  cover = false,
}: {
  id: Subject["id"];
  cover?: boolean;
}) {
  const { prints } = art[id];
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
            <Plate file={file} caption={caption} />
            <span className="g-plate-caption">
              <span>Fig. 0{i + 1}</span>
              <span>{caption}</span>
              <Arrow out />
            </span>
          </button>
        ),
      )}
      {!cover && (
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
