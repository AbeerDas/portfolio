import type { Project } from "./content";

// Diagrams use live type and individually drawn paths, with larger caption text below.
function Node({
  x,
  y,
  label,
  width = 104,
}: {
  x: number;
  y: number;
  label: string;
  width?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-width / 2}
        y="-16"
        width={width}
        height="32"
        fill="var(--paper)"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <text y="5" fill="currentColor">
        {label}
      </text>
    </g>
  );
}

function Line({
  d,
  head,
  secondary = false,
}: {
  d: string;
  head: string;
  secondary?: boolean;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={secondary ? "var(--accent)" : "currentColor"}
      strokeWidth="1.15"
      strokeDasharray={secondary ? "4 4" : undefined}
      markerEnd={`url(#${head})`}
    />
  );
}

export function Diagram({ id }: { id: Project["id"] }) {
  const head = "pointer-" + id;
  return (
    <figure className="g-diagram">
      <svg
        aria-hidden="true"
        viewBox={id === "sibyl" ? "0 0 520 268" : "0 0 520 194"}
        textAnchor="middle"
        fontSize="15"
      >
        <defs>
          <marker
            id={head}
            viewBox="0 0 10 10"
            refX="10"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M0 1 10 5 0 9 3 5Z" fill="currentColor" />
          </marker>
        </defs>
        {id === "sibyl" && (
          <>
            <Node x={49} y={111} label="Claims" width={86} />
            <Line head={head} d="M92 111H125" />
            <Node x={169} y={111} label="Bron" width={88} />
            {[
              "Satellite data",
              "Legal standards",
              "News",
              "Research",
              "Arithmetic",
            ].map((name, i) => {
              const y = 23 + i * 44;
              return (
                <g key={name}>
                  <Line head={head} d={`M213 111C240 111 231 ${y} 259 ${y}`} />
                  <Node label={name} x={321} y={y} width={124} />
                  <Line head={head} d={`M383 ${y}C408 ${y} 401 111 429 111`} />
                </g>
              );
            })}
            <Node x={471} y={111} width={84} label="Judge" />
            <Line head={head} secondary d="M471 127V242H169V127" />
            <text x="320" y="233" fill="var(--accent)">
              Request more evidence
            </text>
          </>
        )}
        {id === "spellbook" && (
          <>
            <Node x={53} y={97} width={96} label="Template" />
            <Line head={head} d="M101 97H136" />
            <Node x={181} y={97} width={90} label="Run" />
            {["Attach files", "Choose a side", "Fill in names"].map(
              (name, i) => (
                <g key={name} data-branch={i}>
                  <Line
                    head={head}
                    d={`M226 97C250 97 243 ${39 + i * 58} 267 ${39 + i * 58}`}
                  />
                  <Node x={325} y={39 + i * 58} width={116} label={name} />
                  <Line
                    head={head}
                    d={`M383 ${39 + i * 58}C407 ${39 + i * 58} 403 97 426 97`}
                  />
                </g>
              ),
            )}
            <Node x={470} y={97} width={88} label="Resume" />
            <text x="325" y="13" fill="var(--accent)" fontStyle="italic">
              When needed
            </text>
          </>
        )}
        {id === "rosetta" && (
          <>
            <Node x={66} y={76} width={112} label="Transcript" />
            <Node x={66} y={162} width={112} label="Course PDFs" />
            <Line head={head} d="M122 76C158 76 151 33 193 33" />
            <Line head={head} d="M122 76C158 76 151 119 193 119" />
            <Line head={head} d="M122 162C158 162 151 119 193 119" />
            <Node x={254} y={33} label="Translate" width={122} />
            <Node x={254} y={119} label="Find passages" width={122} />
            <Line head={head} d="M315 33H376" />
            <Line head={head} d="M315 119H376" />
            <Node x={443} y={33} label="Spoken audio" width={134} />
            <Node x={443} y={119} label="Page citations" width={134} />
            <text x="443" y="160" fill="var(--accent)">
              Under 150 ms
            </text>
          </>
        )}
        {id === "uwmaps" && (
          <>
            {["Survey", "Interviews", "Feature ranking"].map((s, i) => (
              <g key={s} transform={`translate(${82 + i * 178} 85)`}>
                <circle r={54} stroke="currentColor" fill="none" />
                <circle
                  r={61}
                  stroke="currentColor"
                  fill="none"
                  strokeDasharray="1 6"
                />
                <text
                  y="18"
                  fontFamily="GazeSerif,serif"
                  fontSize="58"
                  fill="currentColor"
                >
                  {[35, 6, 28][i]}
                </text>
                <text y="91" fill="currentColor">
                  {s}
                </text>
                {i < 2 && <Line head={head} d="M65 0H113" />}
              </g>
            ))}
          </>
        )}
      </svg>
      <figcaption>
        {
          {
            sibyl:
              "Bron coordinates the five specialists. The dashed line sends requests for more evidence back to Bron.",
            rosetta:
              "Translation and citation search run in parallel. A slow document search never holds up the audio.",
            uwmaps:
              "Students helped define the problem, describe what they needed and rank the proposed features.",
            spellbook:
              "An example NDA review. Choose a pause to see what the lawyer sees.",
          }[id]
        }
      </figcaption>
      {id === "spellbook" && (
        <div className="g-example">
          <div role="group" aria-label="Example workflow pauses">
            {["Files", "Decision", "Fields"].map((kind, i) => (
              <button
                type="button"
                data-pause={i}
                aria-pressed={i === 0}
                key={kind}
              >
                {kind}
              </button>
            ))}
          </div>
          <p aria-live="polite" aria-atomic="true">
            <span data-answer="0">
              “Attach the NDA and your standard terms.” The review waits for
              both files.
            </span>
            <span data-answer="1" hidden>
              “Which party do you represent?” The answer determines which
              clauses the agent reviews.
            </span>
            <span data-answer="2" hidden>
              “What is the counterparty’s legal name?” The agent uses that name
              in the draft.
            </span>
          </p>
        </div>
      )}
    </figure>
  );
}
