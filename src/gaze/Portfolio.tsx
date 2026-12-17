/* eslint-disable @next/next/no-img-element -- The same markup also ships as a standalone, offline page. */
import {
  archive,
  focus,
  degree,
  school,
  jobs,
  links,
  outcome,
  projects,
  type Project,
} from "./content";
import { photos, sets } from "./photos";
import { Arrow, Candle, Eye, Flags, Mark, Skyline } from "./Sketch";
import { Study } from "./Study";

function External({ name, href }: { name: string; href: string }) {
  return (
    <a
      href={href}
      target={href.startsWith("mailto:") ? undefined : "_blank"}
      rel="noopener noreferrer"
      data-resume={name === "Résumé" ? "" : undefined}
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

// Decorative overprint. The readable caption stays outside the stamped text.
function Print({ first, second }: { first: string; second: string }) {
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

const nav = ["Projects", "Experience", "Photos", "Contact"] as const;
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
          {nav.map((label) => {
            const key = label.toLowerCase();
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
                  {label === "Projects" &&
                    projects.map((p) => (
                      <a href={"#" + p.id} key={p.id}>
                        <span>{p.name}</span>
                        <small>{outcome(p)}</small>
                      </a>
                    ))}
                  {label === "Experience" &&
                    jobs.slice(0, 4).map((j) => (
                      <a href={"#" + j.id} key={j.id}>
                        <span>{j.name}</span>
                        <small>{j.short}</small>
                      </a>
                    ))}
                  {label === "Photos" && (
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
                  {label === "Contact" && <Contacts />}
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
          <Print first="Input" second="Output" />
        </a>
      </div>
    </section>
  );
}

function Masthead() {
  return (
    <header className="g-mast" hidden>
      <a className="g-name" href="#home" aria-label="Abeer Das, home">
        Abeer Das
      </a>
      <a data-summary className="g-return" href="#projects">
        <Arrow />
        <span>Summary</span>
      </a>
      <nav aria-label="Sections">
        {nav.map((label) => (
          <a
            key={label}
            data-jump={label.toLowerCase()}
            href={"#" + label.toLowerCase()}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

function OtherProjects({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={compact ? "g-archive-inline" : "g-archive-all"}>
      {archive.map(([name, summary, href]) => (
        <li key={name}>
          <a
            href={href}
            title={summary}
            target={href.startsWith("#") ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            <span>{name}</span>
            {!compact && <small>{summary}</small>}
            {!href.startsWith("#") && <Arrow out />}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Result({ project: p }: { project: Project }) {
  return p.award ? (
    <span className="g-result">
      <strong>{p.award.place} place</strong>
      <span>{p.award.participants} participants</span>
    </span>
  ) : (
    <span className="g-field">{p.caption}</span>
  );
}

function Work() {
  return (
    <section className="g-index" data-view="work" aria-label="Work" hidden>
      <div id="projects">
        <h2 tabIndex={-1}>Projects</h2>
        <ol className="g-features">
          {projects.map((p) => (
            <li key={p.id}>
              <a href={"#" + p.id} className="g-feature">
                <div>
                  <h3>{p.name}</h3>
                  <Result project={p} />
                </div>
                <p>{p.subject}</p>
              </a>
              <a
                href={"#read-" + p.id}
                className="g-study-link"
                aria-label={"Read the " + p.name + " case study"}
              >
                <span>
                  {p.id === "uwmaps" ? "Read design case" : "Read case"}
                </span>
                <Arrow />
              </a>
            </li>
          ))}
        </ol>
        <a className="g-more" href="#archive">
          <span>Other projects ({archive.length})</span>
          <Arrow />
        </a>
      </div>
      <div id="experience">
        <h2 tabIndex={-1}>Experience</h2>
        <ol>
          {jobs.map((j) => (
            <li key={j.id}>
              <a className="g-position" href={"#" + j.id}>
                <Mark name={j.id} />
                <div>
                  <h3>{j.name}</h3>
                  <p>{j.role}</p>
                </div>
                <small>{j.date}</small>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <aside className="g-archive">
        <h3>Other projects</h3>
        <OtherProjects compact />
      </aside>
    </section>
  );
}

function Case({ project: p }: { project: Project }) {
  return (
    <article
      className="g-case"
      data-view={p.id}
      data-group="projects"
      data-sequence={p.name}
      hidden
    >
      <div className="g-lead">
        <Result project={p} />
        <h2 tabIndex={-1}>{p.name}</h2>
        <div className="g-links">
          {p.links
            .filter(([name]) => name !== "Competition")
            .map(([name, href]) => (
              <External key={name} name={name} href={href} />
            ))}
        </div>
      </div>
      <div className="g-abstract">
        <p>{p.description}</p>
        <p>{p.role}</p>
        <a className="g-read" href={"#read-" + p.id}>
          <span>
            {p.id === "uwmaps"
              ? "Read the design case"
              : "Read the full case study"}
          </span>
          <Arrow />
        </a>
      </div>
    </article>
  );
}

function Roles() {
  return (
    <>
      {jobs.map((j) => (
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
              {j.id === "spellbook-role" && (
                <a className="g-read" href="#read-spellbook">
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
            <Print first={j.name} second={j.date.split(" – ")[0] ?? j.date} />
          </div>
        </article>
      ))}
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
            {set.frames.map((n) => {
              const p = photos[n];
              return (
                p && (
                  <a
                    key={p.src}
                    href={"#photo-" + (n + 1)}
                    data-print={n}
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
        <h2 tabIndex={-1}>Abeer Das</h2>
        <a className="g-email" href={links[0][1]}>
          ak5das@uwaterloo.ca
        </a>
        <div className="g-links">
          {links.slice(1).map(([name, href]) => (
            <External key={name} name={name} href={href} />
          ))}
        </div>
      </div>
      <div className="g-cities">
        <Skyline />
        <div className="g-symbols">
          <Flags />
          <button
            data-candle
            type="button"
            title="Light the candle"
            aria-label="Light the candle"
            aria-pressed="false"
          >
            <Candle />
          </button>
        </div>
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
        <span>Selected work</span>
        <Arrow />
      </a>
    </footer>
  );
}

export default function Portfolio() {
  return (
    <div id="gaze" data-current="home" data-mode="stories">
      <main>
        <Masthead />
        <Cover />
        <Work />
        <article
          className="g-archive-page"
          data-view="archive"
          data-group="projects"
          hidden
        >
          <h2 tabIndex={-1}>Other projects</h2>
          <OtherProjects />
        </article>
        {projects.map((p) => (
          <Case key={p.id} project={p} />
        ))}
        <Roles />
        <article
          className="g-onepass"
          data-view="onepass"
          data-group="projects"
          hidden
        >
          <h2 tabIndex={-1}>OnePass</h2>
          <p className="g-deck">
            I built OnePass with Next.js and Firebase to generate passwords,
            check their strength and store them in one place.
          </p>
        </article>
        <Photographs />
        <Contact />
        {projects.map((project) => (
          <Study project={project} key={project.id} />
        ))}
        <Controls />
      </main>
      <dialog aria-label="Photograph" className="g-dialog">
        <figure className="g-lightbox">
          <img alt="" />
          <figcaption>
            <button
              type="button"
              data-image-step="-1"
              aria-label="Previous photograph"
            >
              <Arrow />
            </button>
            <span aria-live="polite" />
            <button
              type="button"
              data-image-step="1"
              aria-label="Next photograph"
            >
              <Arrow />
            </button>
          </figcaption>
        </figure>
        <button type="button" data-close>
          Close
        </button>
      </dialog>
    </div>
  );
}
