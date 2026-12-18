import type { Subject } from "./content";

// Each button highlights the branch with the same index and shows its answer.
const choices = {
  spellbook: {
    label: "Example workflow pauses",
    options: [
      [
        "Files",
        "“Attach the NDA and your standard terms.” The review waits for both files.",
      ],
      [
        "Decision",
        "“Which party do you represent?” The answer determines which clauses the agent reviews.",
      ],
      [
        "Fields",
        "“What is the counterparty’s legal name?” The agent uses that name in the draft.",
      ],
    ],
  },
  theory: {
    label: "Merge steps",
    options: [
      [
        "CRM",
        "If a check refuses, nothing has changed. If the CRM’s reply is lost, the group waits for a person to check.",
      ],
      [
        "Database",
        "The transaction rolls back whole. Pressing merge again skips the CRM and retries the database.",
      ],
      [
        "Notes",
        "The records are already one company. The page fold retries, then waits for a person.",
      ],
      [
        "Search index",
        "Re-tagging retries in the background. Nothing else waits on it.",
      ],
    ],
  },
} as const;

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

export function Diagram({
  id,
}: {
  id: Extract<Subject["id"], "uwmaps" | "spellbook" | "theory">;
}) {
  const head = "pointer-" + id;
  return (
    <figure className="g-diagram">
      <svg
        aria-hidden="true"
        viewBox="0 0 520 194"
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
        {id === "theory" && (
          <>
            <text x="62" y="57" fill="var(--accent)" fontStyle="italic">
              Checks first
            </text>
            <g data-branch={0}>
              <Node x={62} y={97} width={96} label="CRM" />
            </g>
            <g data-branch={1}>
              <Line head={head} d="M110 97H148" />
              <Node x={196} y={97} width={96} label="Database" />
            </g>
            {["Notes", "Search index"].map((name, i) => (
              <g key={name} data-branch={i + 2}>
                <Line
                  head={head}
                  secondary
                  d={`M244 97C290 97 296 ${55 + i * 84} 348 ${55 + i * 84}`}
                />
                <Node x={402} y={55 + i * 84} width={108} label={name} />
              </g>
            ))}
            <text x="402" y="13" fill="var(--accent)" fontStyle="italic">
              In the background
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
            uwmaps:
              "Students helped define the problem, describe what they needed and rank the proposed features.",
            spellbook:
              "An example NDA review. Choose a pause to see what the lawyer sees.",
            theory:
              "One merge across four systems. Choose a step to see what happens if the merge stops there.",
          }[id]
        }
      </figcaption>
      {id !== "uwmaps" && (
        <div className="g-example">
          <div role="group" aria-label={choices[id].label}>
            {choices[id].options.map(([kind], i) => (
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
            {choices[id].options.map(([kind, answer], i) => (
              <span data-answer={i} hidden={i !== 0} key={kind}>
                {answer}
              </span>
            ))}
          </p>
        </div>
      )}
    </figure>
  );
}
