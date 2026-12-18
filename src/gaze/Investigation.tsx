import { Arrow } from "./Sketch";

const specialists = [
  ["Columbo", "Imagery", "#bbdfc2"],
  ["Mike", "Disclosures", "#c4deef"],
  ["Izzy", "News & filings", "#f9d8b5"],
  ["Newton", "Research", "#c4ece6"],
  ["Rhea", "Calculations", "#f9c4b3"],
] as const;
const leads = [
  ["Menny", 61, "#f6d477"],
  ["Bron", 192, "#f7e9cf"],
  ["Judy", 650, "#fbb499"],
] as const;
type Agent = (typeof specialists)[number][0] | (typeof leads)[number][0];
type Message = [Agent, Agent, string];
type Investigation = {
  claim: string;
  messages: Message[];
  verdict: string;
  reason: string;
};

// Fictional examples, embedded in both editions. These never start a model run.
const examples: Investigation[] = [
  {
    claim: "We planted 10,000 trees.",
    messages: [
      [
        "Menny",
        "Bron",
        "Page 8 names a valley and a planting date. Can we verify the count and who planted the trees?",
      ],
      [
        "Bron",
        "Columbo",
        "Compare the valley before and after planting. Send the coordinates with the images.",
      ],
      [
        "Columbo",
        "Newton",
        "Sentinel-2 shows more vegetation at the site. Can we count individual trees from that change?",
      ],
      [
        "Newton",
        "Judy",
        "Grass and shrubs can raise the same vegetation index. The satellite pixels cover several trees each.",
      ],
      [
        "Judy",
        "Bron",
        "We still need a count and a link to the company. Ask Izzy for a planting record.",
      ],
      [
        "Izzy",
        "Judy",
        "The county issued a permit for 10,000 trees. I found no inspection confirming they were planted.",
      ],
    ],
    verdict: "Insufficient evidence",
    reason:
      "The valley got greener. A permit tells us what the company could plant, but we still can’t say how many trees it planted.",
  },
  {
    claim: "We cut factory emissions by 20%.",
    messages: [
      [
        "Menny",
        "Bron",
        "Page 12 compares 100 tonnes of CO₂ last year with 80 this year. The headline credits more efficient factories.",
      ],
      [
        "Bron",
        "Rhea",
        "Check the arithmetic and whether the two years cover the same factories.",
      ],
      [
        "Rhea",
        "Mike",
        "The totals fell by 20%. Did the company sell a factory between the two reporting dates?",
      ],
      [
        "Mike",
        "Rhea",
        "Footnote 6 excludes a factory sold in January. It emitted 20 tonnes last year.",
      ],
      [
        "Rhea",
        "Judy",
        "The retained factories emitted 100 − 20 = 80 tonnes last year and 80 this year. The change is zero.",
      ],
    ],
    verdict: "Misleading",
    reason:
      "The sale explains the entire drop. The factories the company kept emitted just as much as last year.",
  },
  {
    claim: "Wind supplied 60% of our electricity.",
    messages: [
      [
        "Menny",
        "Bron",
        "Page 4 says wind supplied 60% of the electricity purchased by both sites last year.",
      ],
      [
        "Bron",
        "Mike",
        "Check the dates and sites covered by the wind contract. Rhea needs a matching total.",
      ],
      [
        "Mike",
        "Rhea",
        "The utility’s annual statement confirms 600 MWh of wind power for those two sites in the same year.",
      ],
      [
        "Rhea",
        "Judy",
        "The site meters recorded 720 and 280 MWh. That’s 1,000 MWh in total. Wind accounts for 600 ÷ 1,000.",
      ],
    ],
    verdict: "Supported",
    reason:
      "The utility statement and the meters cover the same sites and dates. The numbers give a wind share of exactly 60%.",
  },
];

export function InvestigationLink() {
  return (
    <a href="#sibyl-demo" className="g-try">
      <span>Test a claim</span>
      <Arrow />
    </a>
  );
}

function AgentMap() {
  return (
    <svg className="g-agent-map" viewBox="0 0 714 246" aria-hidden="true">
      <path d="M112 123H140m-8 -5 8 5 -8 5" />
      {specialists.map(([name, role, color], i) => {
        const y = 27 + i * 48;
        return (
          <g data-agent={name} key={name}>
            <path
              d={`M243 123 C275 123 268 ${y} 300 ${y} H542 C574 ${y} 567 123 599 123`}
            />
            <rect x="300" y={y - 20} width="242" height="40" fill={color} />
            <text x="311" y={y + 6} fontWeight="600">
              {name}
            </text>
            <text x="531" y={y + 6} textAnchor="end">
              {role}
            </text>
          </g>
        );
      })}
      {leads.map(([name, x, color]) => (
        <g key={name} data-agent={name}>
          <circle cx={x} cy="123" r="51" fill={color} />
          <text
            x={x}
            y="130"
            textAnchor="middle"
            fontSize="22"
            fontWeight="600"
          >
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Investigation() {
  return (
    <article
      data-view="sibyl-demo"
      data-group="technical-writings"
      className="g-investigation"
      hidden
    >
      <div className="g-prompts">
        <p className="g-kicker">Sibyl · Local simulation</p>
        <h2 tabIndex={-1}>Does the claim hold up?</h2>
        <p>Choose a claim from a fictional sustainability report.</p>
        <ol aria-label="Claims">
          {examples.map(({ claim }, i) => (
            <li key={claim}>
              <button type="button" data-claim={i} aria-pressed={i === 0}>
                <span aria-hidden="true">0{i + 1}</span>
                {claim}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="g-pool">
        <div className="g-pool-header">
          <span>
            Step <span data-position />
          </span>
          <div
            className="g-playback"
            role="group"
            aria-label="Investigation playback"
          >
            <button
              type="button"
              data-replay-step="-1"
              aria-label="Previous step"
              title="Previous step (←)"
            >
              <Arrow />
            </button>
            <button type="button" data-play>
              Play
            </button>
            <button
              type="button"
              data-replay-step="1"
              aria-label="Next step"
              title="Next step (→)"
            >
              <Arrow />
            </button>
          </div>
        </div>
        <div className="g-signal" aria-hidden="true">
          <span>
            <svg width="36" height="16" viewBox="0 0 36 16">
              <path d="M0 8H6L9 5L12 11L16 1L20 15L24 4L27 10L30 8H36" />
            </svg>
          </span>
        </div>
        <AgentMap />
        <div
          className="g-messages"
          role="status"
          aria-label="Shared message pool"
          aria-atomic="true"
        >
          {examples.map(({ claim, messages, verdict, reason }, i) => (
            <div data-run={i} key={claim} hidden={i !== 0}>
              {messages.map(([from, to, message], j) => (
                <div data-agents={from + " " + to} hidden={j !== 0} key={j}>
                  <strong>
                    {from} → {to}
                  </strong>
                  <p>{message}</p>
                </div>
              ))}
              <div data-agents="Judy" hidden>
                <strong>Judy · {verdict}</strong>
                <p>{reason}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
