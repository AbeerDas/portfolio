/* eslint-disable @next/next/no-img-element -- The same markup also ships as a standalone, offline page. */
import {
  archive,
  bio,
  jobs,
  links,
  outcome,
  projects,
  type Project,
} from "./content";
import { photos } from "./photos";
import { Arrow, Candle, Eye, Flags, Mark, Skyline } from "./Sketch";
import { Diagram } from "./Diagram";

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

const nav = ["Projects", "Experience", "Photos", "Contact"] as const;
function Cover() {
  return (
    <section id="home" className="g-cover" aria-label="Introduction">
      <div className="g-intro">
        <h1>Abeer Das</h1>
        <p>{bio}</p>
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
                <div
                  className="g-quick"
                  id={"quick-" + key}
                  aria-label={label + " quick links"}
                  hidden
                >
                  {label === "Projects" &&
                    projects.map((p) => (
                      <a href={"#" + p.id} key={p.id}>
                        <span>{p.name}</span>
                        <small className={p.award ? "g-prize" : ""}>
                          {outcome(p)}
                        </small>
                        <Arrow />
                      </a>
                    ))}
                  {label === "Experience" &&
                    jobs.slice(0, 4).map((j) => (
                      <a href={"#" + j.id} key={j.id}>
                        <span>{j.name}</span>
                        <small>{j.short}</small>
                        <Arrow />
                      </a>
                    ))}
                  {label === "Photos" && (
                    <div className="g-preview-photos">
                      {[0, 4, 7, 8].map((index) => (
                        <a
                          key={index}
                          href={"#photo-" + (index + 1)}
                          aria-label={photos[index]?.place}
                        >
                          <span data-thumb={index} />
                        </a>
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
      <Eye />
    </section>
  );
}

function Masthead({ album = false }: { album?: boolean }) {
  return (
    <header className="g-mast">
      <a href="#home" className="g-name">
        Abeer Das
      </a>
      <nav aria-label={album ? "Photos navigation" : "Work navigation"}>
        {nav.map((s) => (
          <a key={s} href={"#" + s.toLowerCase()} data-jump={s.toLowerCase()}>
            {s}
          </a>
        ))}
      </nav>
      <a className="g-home" href="#home">
        <Arrow /> <span>Back to top</span>
      </a>
    </header>
  );
}

function Work() {
  return (
    <section
      className="g-page g-work"
      aria-label="Projects and experience"
      id="work"
    >
      <Masthead />
      <div className="g-spread">
        <section
          id="projects"
          className="g-projects"
          aria-labelledby="g-project-head"
        >
          <h2 id="g-project-head">Selected projects</h2>
          <div className="g-features">
            {projects.map((p) => (
              <a href={"#" + p.id} className="g-feature" key={p.id}>
                <span className={"g-plate plate-" + p.id} aria-hidden="true" />
                <div>
                  <h3>
                    <span>{p.name}</span> <Arrow />
                  </h3>
                  <p>{p.subject}</p>
                  <small className={p.award ? "g-prize" : ""}>
                    {outcome(p)}
                  </small>
                  {p.award && (
                    <span className="g-reader-only">{p.award.event}</span>
                  )}
                </div>
              </a>
            ))}
          </div>
          <aside className="g-archive">
            <h2>Other projects</h2>
            <ul>
              {archive.map(([name, summary, href]) => (
                <li key={name}>
                  <a
                    href={href}
                    target={href.startsWith("#") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                  >
                    <span>{name}</span>
                    <small>{summary}</small>
                    <Arrow out={!href.startsWith("#")} />
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </section>
        <section
          id="experience"
          className="g-experience"
          aria-labelledby="g-jobs-head"
        >
          <h2 id="g-jobs-head">Experience</h2>
          <ol>
            {jobs.map((j) => (
              <li key={j.id}>
                <a className="g-position" href={"#" + j.id}>
                  <Mark name={j.id} />
                  <div>
                    <small>{j.date}</small>
                    <h3>{j.name}</h3>
                    <p>{j.role}</p>
                  </div>
                  <Arrow />
                </a>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <footer className="g-foot">
        <Contacts />
        <a href="#photos">
          <span>Photographs</span> <Arrow />
        </a>
      </footer>
    </section>
  );
}

function Album() {
  return (
    <section id="photos" className="g-page g-album" aria-label="Photographs">
      <Masthead album />
      <h2>Photographs</h2>
      <div className="g-prints">
        {photos.map(({ src, place, alt }, i) => (
          <a href={"#photo-" + (i + 1)} key={src}>
            <figure>
              <img src={src} alt={alt} loading="lazy" decoding="async" />
              <figcaption>{place}</figcaption>
            </figure>
          </a>
        ))}
      </div>
      <footer className="g-footer">
        <div>
          <a className="g-email" href={links[0][1]}>
            ak5das@uwaterloo.ca
          </a>
          <Flags />
        </div>
        <div className="g-postmark">
          <Skyline />
          <div>
            <span>San Francisco</span>
            <span>Toronto</span>
          </div>
        </div>
        <div>
          <button
            data-candle
            type="button"
            aria-pressed="false"
            aria-label="Light the candle"
            title="Light the candle"
          >
            <Candle />
          </button>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </section>
  );
}

function Case({ project: p, next }: { project: Project; next?: Project }) {
  return (
    <article data-entry={p.id} className="g-story" hidden>
      <div className="g-lead">
        <div>
          <div className="g-kicker">
            {p.name} · {p.award ? p.award.event + " 2026" : p.caption}
          </div>
          <h2>{p.title}</h2>
          <p className="g-deck">{p.description}</p>
          {p.award && (
            <a
              className="g-prize g-award"
              target="_blank"
              rel="noreferrer"
              href={p.award.url}
            >
              <span>
                {p.award.place} place
                {p.id === "sibyl" ? " & Best Use of AI/ML" : " overall"} ·{" "}
                {p.award.participants} participants
              </span>
              <Arrow out />
            </a>
          )}
        </div>
        <div className={"g-plate plate-" + p.id} aria-hidden="true" />
      </div>
      <div className="g-case-grid">
        <div className="g-copy">
          <p className="g-byline">{p.role}</p>
          {p.sections.map(([head, copy]) => (
            <section key={head}>
              <h3>{head}</h3>
              <p>{copy}</p>
            </section>
          ))}
        </div>
        <aside>
          <Diagram id={p.id} />
          {p.artifact && (
            <details className="g-evidence">
              <summary>
                {p.id === "spellbook"
                  ? "See the working editor"
                  : "See the wireframes"}
              </summary>
              <img src={p.artifact[0]} alt={p.artifact[1]} loading="lazy" />
            </details>
          )}
          <div className="g-links">
            {p.links.map(([name, href]) => (
              <External key={name} name={name} href={href} />
            ))}
          </div>
        </aside>
      </div>
      <footer className="g-foot">
        <a href="#projects">All projects</a>
        {next && (
          <a href={"#" + next.id}>
            Next · {next.name}
            <Arrow />
          </a>
        )}
      </footer>
    </article>
  );
}

function Reader() {
  return (
    <dialog className="g-dialog" aria-label="Portfolio details">
      <div className="g-reader">
        <div className="g-bar">
          <a href="#home">Abeer Das</a>
          <button data-close type="button">
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        {projects.map((p, i) => (
          <Case
            key={p.id}
            project={p}
            next={projects[(i + 1) % projects.length]}
          />
        ))}
        {jobs
          .filter((j) => j.id !== "spellbook")
          .map((j) => (
            <article className="g-brief" data-entry={j.id} key={j.id} hidden>
              <Mark name={j.id} />
              <div className="g-kicker">
                {j.name} · {j.date}
              </div>
              <h2>{j.headline}</h2>
              <p className="g-deck">{j.detail}</p>
              <p className="g-byline">{j.role}</p>
              <div className="g-links">
                <a href="#experience">All experience</a>
                <External name={j.name} href={j.href} />
                {j.links.map(([name, href]) => (
                  <External key={name} name={name} href={href} />
                ))}
              </div>
            </article>
          ))}
        <article className="g-brief" data-entry="onepass" hidden>
          <div className="g-kicker">Software · OnePass</div>
          <h2>A place for passwords.</h2>
          <p className="g-deck">
            I built OnePass with Next.js and Firebase to generate passwords,
            check their strength and store them in one place.
          </p>
          <img
            src="/assets/onepassv2.png"
            alt="OnePass password manager interface"
            loading="lazy"
          />
          <a href="#projects">All projects</a>
        </article>
        <article className="g-brief g-contact" data-entry="contact" hidden>
          <div className="g-kicker">Contact</div>
          <h2>Get in touch.</h2>
          <a href={links[0][1]}>ak5das@uwaterloo.ca</a>
          <Contacts />
        </article>
        <figure className="g-lightbox" data-entry="photo" hidden>
          <img alt="" />
          <figcaption>
            <button type="button" data-step="-1" aria-label="Previous photo">
              ←
            </button>
            <span aria-live="polite"></span>
            <button type="button" data-step="1" aria-label="Next photo">
              →
            </button>
          </figcaption>
        </figure>
      </div>
    </dialog>
  );
}

export default function Portfolio() {
  return (
    <div id="gaze">
      <main>
        <Cover />
        <Work />
        <Album />
      </main>
      <Reader />
    </div>
  );
}
