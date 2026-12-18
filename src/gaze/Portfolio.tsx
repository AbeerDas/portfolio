/* eslint-disable @next/next/no-img-element -- The same markup also ships as a standalone, offline page. */
import {
  archive,
  focus,
  degree,
  school,
  jobs,
  featuredRoles,
  earlyRoles,
  links,
  outcome,
  projects,
  theoryCase,
  type Project,
} from "./content";
import { photos, sets } from "./photos";
import { Arrow, Eye, Mark, Skyline } from "./Sketch";
import { Artwork, Print } from "./Artwork";
import { Study } from "./Study";
import { Investigation, InvestigationLink } from "./Investigation";

function External({ name, href }: { name: string; href: string }) {
  return (
    <a
      href={href}
      target={href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noopener noreferrer"
    >
      <span>{name}</span>
      <Arrow out />
    </a>
  );
}
function Contacts() {
  return (
    <div className="g-links">
      {links.map(([name, href]) => (
        <External key={name} name={name} href={href} />
      ))}
    </div>
  );
}

const nav = [
  ["technical-writings", "Technical Writings"],
  ["experience", "Experience"],
  ["photos", "Travels"],
  ["contact", "Contact"],
] as const;
function Cover() {
  return (
    <section
      id="home"
      className="g-cover"
      aria-label="Introduction"
      data-view="home"
    >
      <div className="g-intro">
        <h1 tabIndex={-1}>Abeer Das</h1>
        <p>
          {focus}
          <br />
          {degree}, <span className="g-school">{school}</span>
        </p>
        <nav className="g-primary" aria-label="Portfolio">
          {nav.map(([key, label]) => {
            return (
              <div key={key} data-nav={key}>
                <a
                  className="g-navlink"
                  href={"#" + key}
                  aria-expanded="false"
                  aria-controls={"quick-" + key}
                >
                  {label}
                </a>
                <div className="g-quick" id={"quick-" + key} hidden>
                  {key === "technical-writings" &&
                    projects.map((p) => (
                      <a href={"#" + p.id} key={p.id}>
                        <span>{p.name}</span>
                        <small>{outcome(p)}</small>
                      </a>
                    ))}
                  {key === "experience" &&
                    featuredRoles.map((j) => (
                      <a href={"#" + j.id} key={j.id}>
                        <span>{j.name}</span>
                        <small>{j.short}</small>
                      </a>
                    ))}
                  {key === "photos" && (
                    <div className="g-quick-prints">
                      {sets.map((s) => (
                        <a
                          href={"#" + s.id}
                          key={s.id}
                          data-thumb={s.frames[0]}
                          aria-label={s.title}
                        />
                      ))}
                    </div>
                  )}
                  {key === "contact" && <Contacts />}
                </div>
              </div>
            );
          })}
        </nav>
      </div>
      <div className="g-plate">
        <Eye />
        <button
          type="button"
          data-negative
          aria-label="Photographic negative"
          aria-pressed="false"
        />
        <a className="g-postage" href="#contact" aria-label="Contact Abeer">
          <Print first="Evals" second="Sandbox" />
        </a>
      </div>
      <a className="g-cue" href="#sibyl">
        <span aria-hidden="true">Scroll</span>
        <span className="g-desktop-cue">Scroll or press → to explore</span>
        <span className="g-touch-cue">Swipe up to explore ↑</span>
      </a>
    </section>
  );
}

function Masthead() {
  return (
    <header className="g-mast" hidden>
      <a className="g-name" href="#home" aria-label="Abeer Das, home">
        <span>Abeer Das</span>
        <span aria-hidden="true">AD</span>
      </a>
      <a data-summary className="g-return" href="#technical-writings">
        <Arrow />
        <span>Summary</span>
      </a>
      <nav aria-label="Sections">
        {nav.map(([key, label]) => (
          <a key={key} data-jump={key} href={"#" + key}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

function OtherProjects() {
  return (
    <ul className="g-archive-all">
      {archive.map(([name, summary, href]) => (
        <li key={name}>
          <a href={href} target="_blank" rel="noopener noreferrer">
            <span>
              {name} [{summary}]
            </span>
            <Arrow out />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Work() {
  return (
    <section className="g-index" data-view="work" aria-label="Work" hidden>
      <div id="technical-writings">
        <h2 tabIndex={-1}>Technical Writings</h2>
        <ol className="g-features">
          {projects.map((p) => (
            <li key={p.id}>
              <a href={"#" + p.id} className="g-feature">
                <span>
                  {p.name}
                  {p.award && (
                    <>
                      {" "}
                      [{p.award.place} place
                      <span className="g-entrants">
                        {" "}
                        · {p.award.participants} participants
                      </span>
                      ]
                    </>
                  )}
                </span>
                <em>{p.headline}</em>
              </a>
              <a
                href={"#read-" + p.id}
                className="g-study-link"
                aria-label={"Read the " + p.name + " case study"}
              >
                <span>Read case</span>
                <Arrow />
              </a>
            </li>
          ))}
          <li>
            <a className="g-more" href="#archive">
              <span>More Technical Writings [{archive.length}]</span>
              <Arrow />
            </a>
          </li>
        </ol>
      </div>
      <div id="experience">
        <h2 tabIndex={-1}>Experience</h2>
        <ol>
          {jobs.map((j) => (
            <li key={j.id}>
              <a className="g-position" href={"#" + j.id}>
                <Mark name={j.id} />
                <span>{j.name}</span>
                <span>{j.role}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Case({ project: p }: { project: Project }) {
  return (
    <article
      className="g-case"
      data-view={p.id}
      data-group="technical-writings"
      data-sequence={p.name}
      hidden
    >
      <div className="g-lead">
        <h2 tabIndex={-1}>
          {p.name}
          {p.award && <span>[{p.award.place} place]</span>}
        </h2>
        <p className="g-kicker">
          {p.award
            ? p.award.event + " · " + p.award.participants + " participants"
            : p.caption}
        </p>
        <div className="g-abstract">
          <p>{p.description}</p>
          <p>{p.role}</p>
        </div>
        <div className="g-links">
          <a className="g-read" href={"#read-" + p.id}>
            <span>
              {p.id === "uwmaps" ? "Read the design case" : "Read full case"}
            </span>
            <Arrow />
          </a>
          {p.id === "sibyl" && <InvestigationLink />}
          {p.links
            .filter(([name]) => name !== "Competition")
            .map(([name, href]) => (
              <External key={name} name={name} href={href} />
            ))}
        </div>
      </div>
      <Artwork id={p.id} cover />
    </article>
  );
}

// Roles whose full case study opens from the role page.
const studies: Partial<Record<(typeof featuredRoles)[number]["id"], string>> = {
  "spellbook-role": "spellbook",
  theory: theoryCase.id,
};

function Roles() {
  return (
    <>
      {featuredRoles.map((j) => (
        <article
          key={j.id}
          data-view={j.id}
          data-sequence={j.name}
          data-group="experience"
          className="g-job"
          hidden
        >
          <div className="g-lead">
            <p className="g-kicker">{j.date}</p>
            <h2 tabIndex={-1}>{j.name}</h2>
            <p className="g-role">{j.role}</p>
            <h3>{j.headline}</h3>
            <p className="g-deck">{j.detail}</p>
            <div className="g-links">
              {studies[j.id] && (
                <a className="g-read" href={"#read-" + studies[j.id]}>
                  <span>Read the case study</span>
                  <Arrow />
                </a>
              )}
              <External name={j.name} href={j.href} />
              {j.links.map(([name, href]) => (
                <External key={name} name={name} href={href} />
              ))}
            </div>
          </div>
          <div className="g-insignia">
            <Mark name={j.id} />
            <Print first={j.ink[0]} second={j.ink[1]} />
          </div>
        </article>
      ))}
      <section
        className="g-pair"
        data-view="early-roles"
        data-sequence="U of T & Questrade"
        data-group="experience"
        aria-label="2024 internships"
        hidden
      >
        {earlyRoles.map((j) => (
          <article key={j.id} id={j.id}>
            <div className="g-pair-mark">
              <Mark name={j.id} />
              <Print first={j.ink[0]} second={j.ink[1]} />
            </div>
            <p className="g-kicker">{j.date}</p>
            <h2 tabIndex={-1}>
              <External name={j.name} href={j.href} />
            </h2>
            <p className="g-role">{j.role}</p>
            <p className="g-deck">{j.detail}</p>
          </article>
        ))}
      </section>
    </>
  );
}

function Photographs() {
  return (
    <>
      {sets.map((set, number) => (
        <section
          key={set.id}
          data-view={set.id}
          data-group="photos"
          data-sequence={set.title}
          className="g-photos"
          hidden
        >
          <div className="g-layout" data-set={number}>
            {set.frames.map((n, i) => {
              const p = photos[n];
              return (
                p && (
                  <a
                    key={p.src}
                    href={"#photo-" + (n + 1)}
                    data-print={n}
                    data-effect={(number + i) % 2 === 0 ? "squares" : "zoom"}
                    data-place={p.place}
                    className="g-snap"
                  >
                    <img
                      src={p.src}
                      alt={p.alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </a>
                )
              );
            })}
            <div className="g-legend">
              <h2 tabIndex={-1}>{set.title}</h2>
              <Print first={set.ink[0]} second={set.ink[1]} />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}

function Contact() {
  return (
    <section
      id="contact"
      className="g-contact"
      data-view="contact"
      data-group="contact"
      hidden
    >
      <div className="g-lead">
        <h2 tabIndex={-1}>
          <a className="g-email" href={links[0][1]}>
            {links[0][0]}
          </a>
        </h2>
        <div className="g-links">
          {links.slice(1).map(([name, href]) => (
            <External key={name} name={name} href={href} />
          ))}
        </div>
      </div>
      <div className="g-cities">
        <Skyline />
      </div>
    </section>
  );
}

function Controls() {
  return (
    <footer className="g-controls" hidden>
      <a className="g-back" data-back href="#home">
        <Arrow />
        <span>Home</span>
      </a>
      <div className="g-transport">
        <button type="button" data-step="-1" aria-label="Previous">
          <Arrow />
        </button>
        <output aria-live="polite" aria-atomic="true" />
        <button type="button" data-step="1" aria-label="Next">
          <Arrow />
        </button>
      </div>
      <a className="g-next" href="#sibyl" data-next>
        <span>Technical Writings</span>
        <Arrow />
      </a>
    </footer>
  );
}

export default function Portfolio() {
  return (
    <div id="gaze" data-current="home" data-mode="stage">
      <main>
        <Masthead />
        <Cover />
        <Work />
        <article
          className="g-archive-page"
          data-view="archive"
          data-group="technical-writings"
          hidden
        >
          <h2 tabIndex={-1}>More Technical Writings</h2>
          <OtherProjects />
        </article>
        {projects.map((p) => (
          <Case key={p.id} project={p} />
        ))}
        <Investigation />
        <Roles />

        <Photographs />
        <Contact />
        {projects.map((project) => (
          <Study subject={project} key={project.id} />
        ))}
        <Study subject={theoryCase} group="experience" />
        <Controls />
      </main>
      <dialog aria-label="Photograph" className="g-dialog">
        <figure className="g-lightbox">
          <div className="g-zoom-area">
            <span>
              <img alt="" draggable={false} />
            </span>
          </div>
          <figcaption>
            <button
              type="button"
              data-image-step="-1"
              aria-label="Previous image"
            >
              <Arrow />
            </button>
            <span aria-live="polite" />
            <button type="button" data-image-step="1" aria-label="Next image">
              <Arrow />
            </button>
          </figcaption>
        </figure>
        <button type="button" data-zoom aria-pressed="false">
          Zoom in
        </button>
        <button type="button" data-frame hidden>
          Full image
        </button>
        <button type="button" data-close>
          Close
        </button>
      </dialog>
    </div>
  );
}
