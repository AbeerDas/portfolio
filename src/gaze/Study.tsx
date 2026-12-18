import type { ReactNode } from "react";
import { Artwork } from "./Artwork";
import { Diagram } from "./Diagram";
import { Arrow } from "./Sketch";
import { outcome, type Project } from "./content";

type Chapter = { label: string; title: string; body: ReactNode };
type Manuscript = {
  title: string;
  context: string;
  intro: string;
  chapters: Chapter[];
};

function Sequence({
  steps,
  caption,
}: {
  steps: readonly (readonly [string, string])[];
  caption: string;
}) {
  return (
    <figure className="g-sequence">
      <ol>
        {steps.map(([name, description]) => (
          <li key={name + description}>
            <strong>{name}</strong>
            <span>{description}</span>
          </li>
        ))}
      </ol>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// Every panel stays in the HTML so both the Next site and the offline reader
// work without network calls or a separate diagram renderer.
function Examples({
  id,
  label,
  options,
}: {
  id: string;
  label: string;
  options: readonly (readonly [string, string, string])[];
}) {
  return (
    <figure className="g-examples" data-example={id}>
      <figcaption>{label}</figcaption>
      <div role="group" aria-label={label}>
        {options.map(([name], i) => (
          <button
            key={name}
            type="button"
            data-option={i}
            aria-controls={id + "-" + i}
            aria-pressed={i === 0}
          >
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {options.map(([name, heading, copy], i) => (
          <div
            key={name}
            data-option-copy={i}
            id={id + "-" + i}
            hidden={i !== 0}
          >
            <strong>{heading}</strong>
            <p>{copy}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}

function Weighting() {
  const weights = [
    ["Sufficiency", 30],
    ["Consistency", 25],
    ["Quality", 25],
    ["Completeness", 20],
  ] as const;
  return (
    <figure className="g-weights">
      <div aria-hidden="true">
        {weights.map(([name, value]) => (
          <span key={name} style={{ width: value + "%" }} />
        ))}
      </div>
      <ol>
        {weights.map(([name, value]) => (
          <li key={name}>
            <strong>{value}%</strong>
            {name}
          </li>
        ))}
      </ol>
      <figcaption>
        Judy’s four checks on the evidence behind one claim.
      </figcaption>
    </figure>
  );
}

const sibyl: Manuscript = {
  title: "How do you fact‑check a forest?",
  context: "Hack for Humanity · 2026 · Best Use of AI/ML",
  intro:
    "A company says it restored a forest. The satellite images show more vegetation. Can you give the company credit? That gap between a greener patch of land and a verified claim is why we built Sibyl.",
  chapters: [
    {
      label: "Orchestration",
      title: "One claim can set five investigations in motion.",
      body: (
        <>
          <p>
            My teammates and I had a month to build a tool that could check a
            corporate sustainability report against outside evidence. I
            researched how to coordinate the agents, drew the system diagrams
            and built the frontend. Aaron Chow implemented the orchestration
            pipeline. Tawsif Mayaz built the final report and chatbot.
          </p>
          <p>
            We start with the PDF. Menny, the claims agent, extracts statements
            we can check and records the page each one came from. Bron, our
            orchestrator, decides who needs to look at each statement. A claim
            about emissions at a specific facility might need a location check
            and a calculation at the same time.
          </p>
          <Examples
            id="specialist"
            label="Explore the five specialists and their tools"
            options={[
              [
                "Geography",
                "Columbo · Sentinel-2 imagery",
                "Columbo resolves a place name with OpenStreetMap, finds low-cloud satellite images through Microsoft Planetary Computer and compares the red and near-infrared bands. The change in the vegetation index tells us where to look.",
              ],
              [
                "Legal",
                "Mike · IFRS and SASB retrieval",
                "Mike finds the relevant disclosure paragraph, then checks each part of the requirement. Mentioning climate risk once can still leave several required details unanswered.",
              ],
              [
                "News",
                "Izzy · News and regulatory searches",
                "Izzy looks for independent reporting and enforcement actions. We give a regulator’s finding more weight than a company press release and ignore social posts in the score.",
              ],
              [
                "Research",
                "Newton · Papers and methodology",
                "Newton looks up the measurement method in published research and checks it against frameworks such as the GHG Protocol. A plausible number can come from a method that measures the wrong thing.",
              ],
              [
                "Metrics",
                "Rhea · Calculator",
                "Rhea checks units and recomputes the reported change with a calculator. For a reduction from 100 to 80, the calculation is (100 − 80) / 100. The model has to explain where the inputs came from.",
              ],
            ]}
          />
        </>
      ),
    },
    {
      label: "Shared state",
      title: "What happens when one agent needs another?",
      body: (
        <>
          <p>
            Say Rhea needs the reporting boundary before it can compare two
            years of emissions. We could have wired the metrics agent directly
            to the legal agent. Doing that for every possible pairing would have
            scattered the record of who asked what.
          </p>
          <p>
            Instead, each node in our LangGraph workflow writes to the same
            state. An agent adds an <code>InfoRequest</code>. Bron routes it.
            The answer comes back as an <code>InfoResponse</code>, attached to
            the same investigation.
          </p>
          <Sequence
            steps={[
              ["Rhea", "Needs the scope of the baseline figure"],
              ["Bron", "Routes the request to legal"],
              ["Mike", "Returns the disclosure and its source"],
              ["Rhea", "Rechecks the calculation"],
            ]}
            caption="Example of a request that passes through the shared state."
          />
          <p>
            We checkpoint the state in Postgres after each step. A failed run
            can resume with the completed checks intact. Keeping the embeddings
            in pgvector also lets us combine a search for meaning with an exact
            match for a paragraph number.
          </p>
        </>
      ),
    },
    {
      label: "Verdicts",
      title: "What would change the verdict?",
      body: (
        <>
          <p>
            Judy, the judge, looks for enough reliable evidence to decide. The
            forest example shows why that matters. A satellite measures
            vegetation. A permit, field study or independent report could help
            connect that change to a particular company and date.
          </p>
          <Weighting />
          <p>
            When the score falls below 0.7, Judy sends Bron a specific gap to
            close, the specialist to ask and a description of the evidence that
            would settle it. We cap the loop at three rounds. The final result
            can still be unverified or based on insufficient evidence.
          </p>
          <p>
            There’s a second pass for omissions. Mike checks the report against
            the full set of IFRS S1 and S2 requirements. If the company never
            mentions a required disclosure, there’s no sentence for the claims
            agent to extract. Mike can still flag the missing disclosure.
          </p>
        </>
      ),
    },
    {
      label: "Live dashboard",
      title: "I wanted to see which sentence started it all.",
      body: (
        <>
          <p>
            I put the eight agents on a React Flow canvas. When Bron assigns a
            claim, you can watch it travel to the relevant agents. The message
            pool in the middle shows requests between them. Click through to the
            PDF and you can read the sentence in context.
          </p>
          <Sequence
            steps={[
              ["LangGraph", "A node emits a claim or finding"],
              ["FastAPI", "Streams the event to the browser"],
              ["React Flow", "Updates the relevant agent and edge"],
            ]}
            caption="The event stream only has to travel from the server to the browser."
          />
          <p>
            I used server-sent events for live updates. Caching the events by
            report ID lets you leave the graph to inspect the document and come
            back without losing the investigation so far.
          </p>
          <p>
            The hardest part of the PDF viewer was a highlight that would drift
            onto the wrong words. PDF.js can split a sentence across many spans,
            each with its own whitespace. We joined the spans into a searchable
            string while keeping a map from each character to its original span.
            Once we found the sentence, we could paint the highlight piece by
            piece.
          </p>
          <p>
            That made the graph useful to a reviewer. They could follow a
            verdict back through the specialist’s evidence to the company’s
            exact wording on the page.
          </p>
        </>
      ),
    },
  ],
};

const rosetta: Manuscript = {
  title: "Keeping up with a lecture in a second language.",
  context: "HackHive · 2026",
  intro:
    "You hear a term you don’t recognize. By the time you’ve translated it and found the right slide, the professor is two examples ahead. We wanted the explanation and the source to arrive while the sentence was still on screen.",
  chapters: [
    {
      label: "The classroom",
      title: "One transcript feeds two live features.",
      body: (
        <>
          <p>
            I wrote the product brief, designed the app and built the frontend.
            I also worked on the first backend design and the retrieval system.
            My starting constraint was simple. A student should be able to check
            a source without interrupting the audio.
          </p>
          <p>
            The browser’s Web Speech API turns the lecturer’s voice into text.
            We send the text to Claude Haiku through OpenRouter for translation,
            then stream synthesized speech from ElevenLabs. At the same time,
            each finished sentence triggers a search of the student’s course
            files.
          </p>
          <p>
            If a PDF has no relevant passage, the lecture keeps playing. A
            matching passage adds a small superscript to the transcript. The
            strongest match is darkest. Selecting it opens the source beside the
            sentence.
          </p>
          <Examples
            id="lecture"
            label="Example transcript · Select a sentence to check its source"
            options={[
              [
                "“Halve the search space.”",
                "Algorithms · Page 8",
                "A binary search discards half of the remaining sorted list after each comparison.",
              ],
              [
                "“What’s the running time?”",
                "Algorithms · Page 9",
                "After k comparisons, at most n / 2ᵏ candidates remain. The search takes logarithmic time.",
              ],
              [
                "“Let’s take a break.”",
                "No citation",
                "A passing classroom remark doesn’t need a reference. Rosetta leaves the line alone.",
              ],
            ]}
          />
        </>
      ),
    },
    {
      label: "Indexing",
      title: "A citation needs a page number.",
      body: (
        <>
          <p>
            We preserved page breaks when extracting text from the PDFs. Each
            passage overlaps its neighbors so a definition that straddles two
            chunks stays searchable. We keep the document ID, page and section
            with the text.
          </p>
          <Sequence
            steps={[
              ["Course PDF", "Keep the page boundaries"],
              ["Passages", "Overlap neighboring chunks"],
              ["BGE", "Embed each passage locally"],
              ["ChromaDB", "Store the vector and its page"],
            ]}
            caption="The expensive document work happens once, before class."
          />
          <p>
            That small bit of metadata made a difference to the design. The
            citation could take you straight to the original document, even if
            the sentence you heard was phrased differently from the notes.
          </p>
        </>
      ),
    },
    {
      label: "Retrieval",
      title: "Our first version waited too long.",
      body: (
        <>
          <p>
            We initially searched with two or three sentences at a time. It
            sounded sensible to give the search more context. In a live lecture,
            the previous example could outweigh the exact term the student had
            just heard. We were also waiting for words we didn’t need.
          </p>
          <p>
            We switched to a single sentence and ran keyword extraction locally
            with KeyBERT. BGE turns the enriched sentence into a 768-dimensional
            vector. ChromaDB finds five candidate passages and a small TinyBERT
            cross-encoder compares each candidate with the query.
          </p>
          <Sequence
            steps={[
              ["Sentence", "Extract keywords with KeyBERT"],
              ["Vector search", "Retrieve five passages"],
              ["Distance check", "Skip weak matches"],
              ["TinyBERT", "Rank up to three citations"],
            ]}
            caption="If even the nearest passage is farther than our 1.5 cutoff, we skip the reranker."
          />
          <div className="g-latency" aria-label="Citation latency in our tests">
            <div>
              <span>First version</span>
              <strong>~1 second</strong>
            </div>
            <Arrow />
            <div>
              <span>One sentence</span>
              <strong>Under 150 ms</strong>
            </div>
          </div>
          <p>
            Those figures measure citation lookup in our tests. Transcription,
            translation and speech synthesis have their own timing. Running
            retrieval separately meant we could tune it without making students
            wait longer to hear the next line.
          </p>
        </>
      ),
    },
    {
      label: "After class",
      title: "The transcript has a second life.",
      body: (
        <>
          <p>
            We kept the transcript and its citations together. After class,
            students can turn the session into notes organized by topic, edit
            them in TipTap and export a PDF with the references intact.
          </p>
          <p>
            We also reversed the translation direction for questions. You can
            type a question in your own language, play it out loud in the
            language of the lecture and save the phrasing for the next class.
          </p>
          <p>
            One limitation is microphone bleed. In a classroom, the microphone
            can pick up the student’s translated audio and feed it back into the
            transcript. I’d test with headphones and speakers separately.
          </p>
        </>
      ),
    },
  ],
};

const spellbook: Manuscript = {
  title: "When should a legal agent stop?",
  context: "Software Engineering Intern · January to May 2026",
  intro:
    "A lawyer asks Spellbook to review an NDA. Halfway through, the answer depends on which side the lawyer represents. I built a way for the agent to stop there, ask, and carry the answer through the rest of the review.",
  chapters: [
    {
      label: "The workflow",
      title: "Three places a lawyer needs to step in.",
      body: (
        <>
          <p>
            I started by reading the templates our most frequent users had
            written. Some wanted to compare two documents. Others needed
            different instructions for the disclosing and receiving parties. A
            third group kept asking the model to fill in names, dates and other
            details.
          </p>
          <p>
            Those requests became three kinds of interaction in the editor. Each
            one has its own rules for when the workflow can continue.
          </p>
          <Diagram id="spellbook" />
          <p>
            For uploads, I could require exactly two documents before the agent
            started a comparison. For a decision, the lawyer could select a
            suggested answer or write their own. Fields like a counterparty’s
            name became variables that later steps could reuse.
          </p>
        </>
      ),
    },
    {
      label: "Execution",
      title: "One response tells the editor what to do next.",
      body: (
        <>
          <p>
            I separated a saved template from each run. Two lawyers can use the
            same NDA template with different documents, answers and progress. A
            review interrupted on Tuesday can resume on Wednesday at the same
            question.
          </p>
          <p>
            The key change was a tool the agent calls when it finishes a step.
            It advances the run and returns the next step’s configuration in one
            response. The editor reads <code>nextStep.kind</code> and renders
            the corresponding input.
          </p>
          <Sequence
            steps={[
              ["Agent", "Completes the current step"],
              ["Server", "Saves the run and advances it"],
              ["Response", "Returns the next input type"],
              ["Editor", "Shows the correct control"],
            ]}
            caption="The run ends with a completion status when there are no steps left."
          />
          <p>
            Previously, the UI had to infer whether a turn was over. After this
            change, the most frequent class of workflow errors in Datadog
            dropped by about half. I also logged a separate event whenever the
            agent ended its turn without completing the step, so we could
            reproduce the remaining failures.
          </p>
        </>
      ),
    },
    {
      label: "Plain English",
      title: "Even the people demoing it struggled to set it up.",
      body: (
        <>
          <p>
            Our Legal Solution Advisors knew what a good review looked like.
            Translating that review into a sequence of editor controls was hard
            to do live. After seeing the same problem in support requests, I
            pitched and built a conversational workflow builder.
          </p>
          <blockquote>
            “Compare this NDA with our standard terms. Ask which side we
            represent, then draft the redlines.”
          </blockquote>
          <p>
            For a request like this, Claude Haiku proposes the entire workflow
            in a single structured response. The server fills in defaults and
            validates the plan. One rule I cared about was that the last step
            had to produce something the lawyer could use. An unanswered
            question at the end leaves them stranded.
          </p>
          <Examples
            id="proposal"
            label="Example of revising a proposed review"
            options={[
              [
                "Initial request",
                "Two files → Choose a side → Redlines",
                "The lawyer can inspect the steps before the workflow goes live.",
              ],
              [
                "Add a step",
                "Two files → Choose a side → Ask for a name → Redlines",
                "The lawyer can request the counterparty’s legal name in plain English and see it added to the proposal.",
              ],
              [
                "Check the ending",
                "The draft must come last.",
                "A plan that stops after collecting the name still owes the lawyer a document. The builder checks the final step before the plan can run.",
              ],
            ]}
          />
          <p>
            We shipped it behind a feature flag for premium onboarding. Later
            that quarter, the team credited the builder with helping close an
            enterprise contract worth over $100,000.
          </p>
        </>
      ),
    },
    {
      label: "Rollout",
      title: "What carried over to the next matter?",
      body: (
        <>
          <p>
            I built company profiles so a legal team could supply its industry,
            regulatory environment and customer context once. New projects
            attach the profile when they’re saved. The agent can ask to switch
            profiles if the lawyer starts discussing a different company.
          </p>
          <p>
            Writing preferences belong to the individual. I stored tone,
            verbosity and custom instructions separately in MongoDB and applied
            them to both chat and document edits. That kept a lawyer’s preferred
            style consistent when they switched from asking a question to
            changing a clause.
          </p>
          <p>
            I added about 25 analytics events across these features.
            Request-scoped identity in the tRPC middleware let us attribute a
            tool call to the right user. Tracking each step separately from the
            whole workflow showed where people stopped, and the dashboards
            caught three critical drop-offs before rollout.
          </p>
        </>
      ),
    },
  ],
};

const uwmaps: Manuscript = {
  title: "The map ended at the door.",
  context: "Independent product design case · Three weeks · 2024",
  intro:
    "In first year I could get to the right building at the University of Waterloo and still be late for class. The dot on the map had reached its destination. I was trying to work out which hallway to take.",
  chapters: [
    {
      label: "Research",
      title: "How often did other students get lost?",
      body: (
        <>
          <p>
            I started with a survey of 35 people. I asked how confident they
            felt navigating campus, whether they’d been late because they
            couldn’t find a room, and who they turned to for directions. Most
            had relied on friends during first year.
          </p>
          <Diagram id="uwmaps" />
          <p>
            When I described an app with floor plans and suggestions for places
            to study, 77% said they’d consider using it. That told me it was
            worth exploring. It didn’t tell me what students would want on the
            first screen.
          </p>
        </>
      ),
    },
    {
      label: "Priorities",
      title: "What earns a spot on the map?",
      body: (
        <>
          <p>
            I sat down with six students for coffee chats. I put each request on
            a sticky note in Miro and grouped similar requests. Features that
            came up at least twice made it into a ranking exercise.
          </p>
          <p>
            Twenty-eight students ordered eleven features. A first choice earned
            eleven points, a second choice ten, and so on. Accessibility stayed
            out of the vote because every route needed to work for the people
            using it.
          </p>
          <figure className="g-order">
            <ol>
              {[
                "Find a classroom or lecture hall",
                "Find a place to study",
                "Check closures and campus updates",
                "See what’s open late",
              ].map((name, i) => (
                <li key={name}>
                  <span>0{i + 1}</span>
                  {name}
                </li>
              ))}
            </ol>
            <figcaption>The four highest-ranked tasks, in order.</figcaption>
          </figure>
          <p>
            Room search came first. That changed the starting point of the
            design. A student holding a class schedule should be able to enter
            what’s printed on it, even if they don’t know the full name of the
            building.
          </p>
        </>
      ),
    },
    {
      label: "Navigation",
      title: "Carry the room number indoors.",
      body: (
        <>
          <p>
            I compared Waterloo’s map with Queen’s and looked at floor
            navigation in MacQuest. The important transition was the moment a
            student entered a building. They still needed the destination they
            had already found.
          </p>
          <Sequence
            steps={[
              ["Search", "Start with a room number"],
              ["Campus", "Find the building"],
              ["Floor plan", "Keep the destination selected"],
              ["Classroom", "Locate the room on that floor"],
            ]}
            caption="The intended path from a schedule to a classroom."
          />
          <p>
            I mapped the other common tasks around that route. Explore is where
            you can browse places to study. Saved locations give you a way back
            to rooms you visit each week. An update about a closure matters when
            it affects the trip you’re taking.
          </p>
        </>
      ),
    },
    {
      label: "Prototype",
      title: "I drew the navigation before the map.",
      body: (
        <>
          <p>
            I sketched each destination in the navigation on paper, then made
            more detailed wireframes for Explore and Saved. At that stage I
            could move a control or change how a list opened without redrawing
            the whole map.
          </p>
          <p>
            I chose Blinker for the interface and tested simplified marks at
            small sizes. The final mockups use white for the reading surface,
            blue for navigation and red for emphasis.
          </p>
          <p>
            The outcome was a prototype. The ranking tells me which tasks
            mattered to students. To test the actual design, I’d give a
            first-year student a room code in an unfamiliar building and watch
            where they still stop to ask a friend.
          </p>
        </>
      ),
    },
  ],
};

const manuscripts: Record<Project["id"], Manuscript> = {
  sibyl,
  rosetta,
  spellbook,
  uwmaps,
};

export function Study({ project: p }: { project: Project }) {
  const story = manuscripts[p.id];
  return (
    <article
      className="g-study"
      data-view={"read-" + p.id}
      data-parent={p.id}
      data-group="projects"
      hidden
    >
      <nav className="g-toc" aria-label={p.name + " contents"}>
        {["Overview", ...story.chapters.map((chapter) => chapter.label)].map(
          (label, i) => (
            <button
              key={label}
              type="button"
              aria-label={i ? "0" + i + " " + label : label}
              aria-controls={p.id + "-section-" + i}
              data-chapter={i}
            >
              {i > 0 && <span>0{i}</span>}
              <span>{label}</span>
            </button>
          ),
        )}
      </nav>
      <div className="g-manuscript">
        <section
          className="g-spread"
          data-spread={0}
          id={p.id + "-section-0"}
          tabIndex={-1}
        >
          <header>
            <p className="g-context">
              {p.name}
              {p.award ? " " + outcome(p) : " · " + p.caption}
            </p>
            <h2 tabIndex={-1}>{story.title}</h2>
            <p className="g-byline">{story.context}</p>
          </header>
          <p className="g-introduction">{story.intro}</p>
          <div className="g-links">
            {p.links.map(([name, href]) => (
              <a
                key={name}
                href={href}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span>{name}</span>
                <Arrow out />
              </a>
            ))}
          </div>
        </section>
        {story.chapters.map(({ label, title, body }, i) => (
          <section
            className="g-spread"
            id={p.id + "-section-" + (i + 1)}
            key={label}
            tabIndex={-1}
            data-spread={i + 1}
            hidden
          >
            <header>
              <p className="g-chapter-label">
                {p.name} · 0{i + 1} / {label}
              </p>
              <h3>{title}</h3>
            </header>
            {body}
          </section>
        ))}
      </div>
      <Artwork id={p.id} />
    </article>
  );
}
