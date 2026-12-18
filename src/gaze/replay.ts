// The portable edition serializes this helper. Keep the script independent
// of React and use the same messages and controls in both editions.
export function createReplay(
  root: HTMLElement,
  signal: AbortSignal,
  reduce: MediaQueryList,
) {
  const page = root.querySelector<HTMLElement>(".g-investigation")!;
  const play = page.querySelector<HTMLButtonElement>("[data-play]")!;
  const claims = page.querySelectorAll<HTMLButtonElement>("[data-claim]");
  const agents = page.querySelectorAll<SVGGElement>("[data-agent]");
  const runs = page.querySelectorAll<HTMLElement>("[data-run]");
  const previous = page.querySelector<HTMLButtonElement>(
    '[data-replay-step="-1"]',
  )!;
  const forward = page.querySelector<HTMLButtonElement>(
    '[data-replay-step="1"]',
  )!;
  const count = page.querySelector<HTMLElement>("[data-position]")!;
  const line = page.querySelector<HTMLElement>(".g-signal span")!;
  const duration = 4800;
  let messages = runs[0]!.querySelectorAll<HTMLElement>("[data-agents]");
  let position = 0;
  let timer: number | undefined;
  let deadline = 0;
  let remaining = duration;
  let progress: Animation | undefined;

  function pause() {
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, deadline - performance.now());
    progress?.pause();
    page.classList.remove("is-playing");
    play.textContent = "Resume";
  }

  function start() {
    page.classList.add("is-playing");
    play.textContent = "Pause";
    if (!reduce.matches) {
      if (progress) progress.play();
      else
        progress = line.animate?.(
          [{ transform: "translateX(-94%)" }, { transform: "translateX(0)" }],
          { duration: remaining, fill: "both" },
        );
    }
    deadline = performance.now() + remaining;
    timer = window.setTimeout(() => show(position + 1, true), remaining);
  }

  function show(at: number, autoplay: boolean) {
    pause();
    progress?.cancel();
    progress = undefined;
    remaining = duration;
    position = Math.max(0, Math.min(messages.length - 1, at));
    messages.forEach((message, i) => (message.hidden = i !== position));
    const active = messages[position]!.dataset.agents!.split(" ");
    agents.forEach((agent) =>
      agent.classList.toggle(
        "is-active",
        active.includes(agent.dataset.agent!),
      ),
    );
    count.textContent = [position + 1, messages.length]
      .map((n) => String(n).padStart(2, "0"))
      .join(" / ");
    previous.disabled = position === 0;
    forward.disabled = position === messages.length - 1;
    play.textContent = forward.disabled
      ? "Replay"
      : position
        ? "Resume"
        : "Play";
    if (autoplay && !forward.disabled) start();
  }

  function choose(index: number, autoplay: boolean) {
    claims.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)),
    );
    runs.forEach((run, i) => (run.hidden = i !== index));
    messages = runs[index]!.querySelectorAll<HTMLElement>("[data-agents]");
    show(0, autoplay);
  }

  function step(direction: number) {
    show(position + direction, false);
  }

  claims.forEach((button, i) =>
    button.addEventListener("click", () => choose(i, !reduce.matches), {
      signal,
    }),
  );
  previous.addEventListener("click", () => step(-1), { signal });
  forward.addEventListener("click", () => step(1), { signal });
  play.addEventListener(
    "click",
    () => {
      if (timer !== undefined) pause();
      else if (forward.disabled) show(0, true);
      else start();
    },
    { signal },
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
    },
    { signal },
  );
  reduce.addEventListener?.("change", pause, { signal });
  signal.addEventListener(
    "abort",
    () => {
      pause();
      progress?.cancel();
    },
    { once: true },
  );

  return {
    open(active: boolean) {
      if (active) choose(0, false);
      else pause();
    },
    step,
  };
}
