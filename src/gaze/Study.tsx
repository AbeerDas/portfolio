import type { ReactNode } from "react";
import { Artwork } from "./Artwork";
import { Diagram } from "./Diagram";
import { Arrow } from "./Sketch";
import { InvestigationLink } from "./Investigation";
import { outcome, type Subject } from "./content";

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

const sibyl: Manuscript = {
  title: "How do eight agents fact‑check a forest?",
  context: "Hack for Humanity · 2026 · Best Use of AI/ML",
  intro:
    "We built a LangGraph workflow where five specialists check a claim in parallel, exchange requests through a shared message pool and send their evidence to a judge. If a satellite sees new trees, who can prove the company planted them?",
  chapters: [
    {
      label: "Orchestration",
      title: "One claim can set five investigations in motion.",
      body: (
        <>
          <p>
            Menny extracts each claim from the PDF and keeps its page number.
            Bron reads the claim and assigns it to the specialists who can test
            it. Their tools run in parallel. Judy weighs the findings and can
            send just the missing piece back for another round.
          </p>
          <p>
            For the forest claim, Columbo can measure changes in vegetation.
            Izzy looks for independent reporting that links the site to the
            company. Newton checks whether the measurement method supports the
            conclusion.
          </p>
          <p>
            I researched how the agents should coordinate, drew the architecture
            and built the live dashboard. Aaron Chow built the orchestration
            pipeline. Tawsif Mayaz built the report and chatbot.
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
            A company reports a 20% cut in emissions. Rhea can check the math,
            but did the company count the same factories in both years? Mike,
            the legal agent, can look that up in the disclosures.
          </p>
          <p>
            We gave all eight agents one typed LangGraph state. Rhea posts an
            <code> InfoRequest</code> to the message pool. Bron routes it to
            Mike. His <code>InfoResponse</code> carries the source back to the
            same investigation. We can replay the exchange from the record.
          </p>
          <p>
            If the company sold a factory, a drop from 100 to 80 could be a
            change in reporting scope. Rhea needs comparable totals before
            running the calculator again.
          </p>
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
          <p>
            The judge scores four things. Is there enough evidence? Do the
            findings agree? How reliable are the sources? Did every relevant
            specialist weigh in? A confident answer from one agent can still
            leave the last question open.
          </p>
          <p>
            When the score falls below 0.7, Judy sends Bron a specific gap to
            close, the specialist to ask and a description of the evidence that
            would settle it. We cap the loop at three rounds. The final result
            can still be unverified or based on insufficient evidence.
          </p>
          <Examples
            id="sources"
            label="How Izzy weighs a source"
            options={[
              [
                "Regulator",
                "4 · Independent evidence",
                "Regulatory findings and investigative journalism carry the most weight.",
              ],
              [
                "News outlet",
                "3 · Established reporting",
                "An established outlet can corroborate when and where the trees were planted.",
              ],
              [
                "Press release",
                "2 · Company statement",
                "The company repeating its own claim adds little independent evidence.",
              ],
              [
                "Social post",
                "0 · Excluded from the score",
                "A post can point to a lead. It carries no weight in the evidence score.",
              ],
            ]}
          />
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
          <p>
            FastAPI streams LangGraph events to the browser over server-sent
            events. Caching the events by report ID lets you leave the graph to
            inspect the document and come back without losing the investigation
            so far.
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
    {
      label: "Omissions",
      title: "How do you flag a sentence that was never written?",
      body: (
        <>
          <p>
            We could verify every sentence in a report and still miss a gap. A
            company might talk about climate risk for pages without explaining
            who oversees it. Menny has no missing sentence to extract.
          </p>
          <p>
            Mike runs a second pass in the opposite direction. He starts with
            each IFRS S1 or S2 requirement, retrieves the relevant passages and
            checks each part separately. Searching by meaning finds paraphrases.
            Exact text search preserves references like S2.14(a)(iv).
          </p>
          <p>
            We grouped the results by disclosure topic. A reviewer can open a
            requirement alongside the evidence and see what the report left
            unanswered, even when the rest of the claims check out.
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
    "We used the same live transcript to translate speech, search course PDFs and build notes. The tricky part was finding the right page in under 150 ms while the professor kept talking.",
  chapters: [
    {
      label: "The classroom",
      title: "One transcript, three jobs.",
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
            files. We save the sentence and its citations for notes after class.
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
      title: "When should a sentence get a citation?",
      body: (
        <>
          <p>
            For each completed sentence, we extract keywords locally with
            KeyBERT. BGE turns the enriched sentence into a 768-dimensional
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
          <p>
            The distance check matters when a professor changes topics or pauses
            for a question. The nearest result in a folder of algorithms slides
            can still be a terrible source for “Is everyone back?”
          </p>
        </>
      ),
    },
    {
      label: "Latency",
      title: "What did the extra second buy us?",
      body: (
        <>
          <p>
            We initially searched with two or three sentences at a time. It
            sounded sensible to give the search more context. In a live lecture,
            the previous example could outweigh the exact term the student had
            just heard. We were also waiting for words we didn’t need.
          </p>
          <p>
            We cut the window to one sentence, replaced a model call with
            KeyBERT and ran the embeddings locally. A smaller reranker only runs
            when the first search finds a promising match.
          </p>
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
            validates the plan. A lawyer can revise the proposal in the same
            conversation.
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
      label: "Validation",
      title: "A review can’t end on a question.",
      body: (
        <>
          <p>
            A plan can contain perfectly valid steps and still be useless. One
            example is a workflow that collects files, asks which side we
            represent and stops. The lawyer is still waiting for redlines.
          </p>
          <p>
            I put the check on the server so both the editor and the agent could
            rely on the same rule. Once the last step produced a draft or
            review, a lawyer could inspect the wording of each instruction and
            edit it before saving.
          </p>
        </>
      ),
    },
    {
      label: "Profiles",
      title: "What carried over to the next matter?",
      body: (
        <>
          <p>
            I built company profiles so a legal team could supply its industry,
            regulatory environment and customer context once. The agent can ask
            to switch profiles if the lawyer starts discussing a different
            company.
          </p>
          <p>
            I used structured tool calls to fill in a draft profile from a few
            details. The legal team could review the company details and change
            them in one place. A pre-save hook attached that context to each new
            matter.
          </p>
          <p>
            We logged the profile ID on each model call. When someone questioned
            an answer, we could check which company the agent thought it was
            advising.
          </p>
        </>
      ),
    },
    {
      label: "Rollout",
      title: "One firm can have many writing styles.",
      body: (
        <>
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
        </>
      ),
    },
    {
      label: "First use",
      title: "A room code is enough to start.",
      body: (
        <>
          <p>
            A first-year student might only have a timetable to go on. I wanted
            them to get from the opening screens to search without learning the
            campus abbreviations first.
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

const theory: Manuscript = {
  title: "How much can an agent do with nobody watching?",
  context: "AI Engineering Intern · September to December 2026",
  intro:
    "Franklin, a long-horizon background agent I built at Theory Ventures, takes one hard case and works on it alone for minutes at a time. It researches the web and the company records, then comes back with a verdict, its evidence and a confidence. Each case is a company that might be saved twice. Rules and a careful merge carry the rest, so a person only reads the evidence and presses merge.",
  chapters: [
    {
      label: "The problem",
      title: "One company, three places.",
      body: (
        <>
          <p>
            Theory tracks hundreds of thousands of companies, and each can live
            in up to three places. There’s a row in the backend’s database, a
            record in the CRM where investors track deals, and a page in the
            notes workspace where they write up meetings.
          </p>
          <p>
            Any of the three can have a twin, and the twins don’t line up. Acme
            might have one row for acme.com and another for acme.io, two CRM
            records each holding a deal, and notes split across two pages. Two
            investors could work the same company without knowing it.
          </p>
          <p>
            Twins came from renames, acquisitions and lapsed domains that
            someone else bought. Profiles pulled in from a company-data provider
            created placeholder companies for people’s old employers. New
            records arrived every day, and a twin cleaned up by hand could come
            back the same day.
          </p>
          <p>
            Many cases take research to settle. Is acme.io a rename of Acme, one
            of its products or a company it bought? Answering means visiting
            sites, reading who works where and searching the web. That’s patient
            work, and it suits an agent running in the background.
          </p>
        </>
      ),
    },
    {
      label: "The run",
      title: "Alone with one hard case.",
      body: (
        <>
          <p>
            Franklin is a long-horizon background agent. Each run gets one
            candidate, a handful of records that might be one company. It also
            gets its own sandbox on Sail, one of Theory’s portfolio companies,
            which we use internally. Nobody watches the steps, and a run ends
            with an answer, not a conversation.
          </p>
          <p>
            Inside the sandbox, Franklin reads the records through the backend’s
            API, visits each website fresh, follows every redirect and searches
            the web. It can read but never write. A run usually takes minutes,
            and every lookup lands in a trace that opens from the group it
            produced.
          </p>
          <p>
            Early on, two of my hardest test cases were linked only by a
            provider ID that no route could search. Franklin paged through every
            company looking for it until the run timed out. The fix wasn’t more
            access. Code that could already read that ID handed Franklin its
            candidates up front.
          </p>
          <p>
            Runs happen in the background around the clock, with a cap on how
            many go at once and fewer during working hours. Franklin starts
            nothing new while the production database is busy. Trust grew one
            step at a time, from a read-only copy on my laptop to nights only
            and then all day, each step after reading what the last one did.
          </p>
        </>
      ),
    },
    {
      label: "Evidence",
      title: "An answer a person can check.",
      body: (
        <>
          <p>
            Most of the job is knowing which facts tie two records together. A
            website that forwards to the other record’s site, the same founders
            on both, or a person with an email at the other company’s domain is
            strong evidence. A shared name or a matching profile page is weak on
            its own.
          </p>
          <Examples
            id="answers"
            label="Franklin’s three answers, with fictional examples"
            options={[
              [
                "Merge",
                "acme.io forwards to acme.com",
                "Both records list the same founders, and the old site forwards to the new one. Franklin proposes keeping the record on acme.com.",
              ],
              [
                "Hold",
                "Stealth Company (Jane Doe)",
                "A placeholder named after one founder, with no website to visit. Franklin holds it for a person instead of guessing.",
              ],
              [
                "Leave apart",
                "acme.ai lands on globex.com",
                "The old site now opens another company, which usually means Globex bought Acme. A bought company keeps its own record.",
              ],
            ]}
          />
          <p>
            Every answer is merge, hold or leave apart, with a confidence, the
            evidence for and against, and what would make Franklin surer. High
            confidence has a concrete meaning. At least two strong facts agree,
            every reason against is answered and the kept site loads as the
            company. Anything less goes to a person first.
          </p>
          <p>
            Franklin never writes. A collector posts each answer to a review
            page, a person presses merge, and tested code does the writing. By
            the time I left, Franklin had judged thousands of hard cases, and
            reviewers upheld the large majority of the merges it was confident
            about.
          </p>
          <p>
            When a run went wrong, the cause was in the trace. One miss came
            from my own instructions, another from a login that expired
            overnight. Each one became a line in Franklin’s guide or a new test
            case, and a fix counted only once the whole set still passed.
          </p>
        </>
      ),
    },
    {
      label: "Rules first",
      title: "The agent only gets the hard cases.",
      body: (
        <>
          <p>
            My first version handed Franklin one company at a time and asked it
            to find every twin. It did surprisingly well. Then I measured what
            plain database checks could settle alone, and that changed the
            project.
          </p>
          <p>
            I hand-checked samples of every kind of duplicate before automating
            any of it. One website written two ways, like acme.com with and
            without https, was the same company every time. Records sharing a
            provider profile and a name nearly always were too. Records that
            shared only a name often weren’t, like Acme the robotics company and
            Acme the bakery.
          </p>
          <p>
            So each kind went to the cheapest thing that could prove it. Rules
            took the kinds that were nearly always right and posted them in
            bulk. Franklin got the ambiguous ones, like a rename with nothing
            else in common or a company sitting beside the one that bought it.
          </p>
          <p>
            Franklin also found rules I’d missed. When its reasons kept citing
            the same evidence for the same kind of case, that kind became a
            query that runs over every company in seconds. Over ten thousand
            duplicates were merged, and rules found the large majority. The
            agent’s job was everything they couldn’t settle.
          </p>
        </>
      ),
    },
    {
      label: "The merge",
      title: "One press, four systems.",
      body: (
        <>
          <p>
            The CRM can’t undo a merge. Both old records stop existing and a new
            one takes their place. So every check that could refuse a merge runs
            before the first call that can’t be taken back. Has the group
            changed since the reviewer decided? Does a company outside the group
            sit on one of its websites? Does the surviving CRM record match the
            company being kept?
          </p>
          <p>
            Each call to the CRM is logged before it’s sent. If a reply never
            arrives, the group reads as may have merged rather than not merged,
            and a person checks before anything goes out again. A lost reply
            can’t turn into a double merge.
          </p>
          <p>
            The database part is one transaction. It locks the records, saves a
            full copy of every row it will remove to an undo log, moves
            everything onto the kept company and commits, so it lands whole or
            not at all. Background tasks then fold the notes pages into one and
            re-tag the search index, retrying when either fails.
          </p>
          <Diagram id="theory" />
          <p>
            Afterwards, a read-only check reads the database, the CRM and the
            notes again and shows what it found on the group, such as a page
            that didn’t fold in.
          </p>
        </>
      ),
    },
    {
      label: "Keeping up",
      title: "Mop the puddles, then fix the leak.",
      body: (
        <>
          <p>
            Rules and Franklin together posted far more groups than anyone could
            merge one at a time. I built a bulk queue that lets a reviewer merge
            up to a thousand groups at a time. It rechecks every group first,
            keeps running in the backend after the page closes and says why any
            group stopped.
          </p>
          <p>
            The first merge locked everything, so only one could run at once.
            Row-level locks on just the records a merge touches let unrelated
            merges run side by side, and moving rows in batches did the rest.
            Bulk merges got about ten times faster.
          </p>
          <p>
            Old duplicates only stay gone if new ones stop arriving. Every new
            company passes through one function in the backend, so I put checks
            there. It reuses an existing company instead of making a twin when
            it can prove they’re one, by the same website in another spelling, a
            former website, a site that forwards to a saved company, or a person
            who already works there. Each check shipped only after it held up on
            hand-checked samples and a replay of real history.
          </p>
          <p>
            An analytics dashboard tracks how fast merges run, where they stop
            and how often reviewers uphold Franklin’s answers.
          </p>
          <p>
            The lesson I’d carry to the next agent is where to put it. Rules
            took most of the work. Franklin took what nothing else could settle,
            and it was safe to leave alone because a person approves every merge
            and every step that can’t be undone is checked first.
          </p>
        </>
      ),
    },
  ],
};

const manuscripts: Record<Subject["id"], Manuscript> = {
  sibyl,
  rosetta,
  spellbook,
  uwmaps,
  theory,
};

export function Study({
  subject: p,
  group = "technical-writings",
}: {
  subject: Subject;
  group?: "technical-writings" | "experience";
}) {
  const story = manuscripts[p.id];
  return (
    <article
      className="g-study"
      data-view={"read-" + p.id}
      data-parent={p.id}
      data-group={group}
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
            {p.id === "sibyl" && <InvestigationLink />}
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
