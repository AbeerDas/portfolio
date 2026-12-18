type Page = { chapter: number; blocks: HTMLElement[]; spare: number };

// Break only between complete paragraphs, figures or examples. The same reader
// drives the live site and the offline edition, with no hidden scroll surface.
export function createReader(
  root: HTMLElement,
  signal: AbortSignal,
  turn: (el: HTMLElement, dir: number) => void,
) {
  const count = root.querySelector("output")!;
  const next = root.querySelector<HTMLAnchorElement>("[data-next]")!;
  const forward = root.querySelector<HTMLButtonElement>('[data-step="1"]')!;
  const previous = root.querySelector<HTMLButtonElement>('[data-step="-1"]')!;
  let reader: HTMLElement | undefined;
  let leaves: Page[] = [];
  let index = 0;

  function showFigure(art: HTMLElement, at: number, direction = 0) {
    const prints = art.querySelectorAll<HTMLElement>("[data-figure]");
    const i = (at + prints.length) % prints.length;
    art.dataset.active = String(i);
    prints.forEach((el, j) => (el.hidden = j !== i));
    if (direction) turn(prints[i]!, direction);
  }
  for (const btn of root.querySelectorAll<HTMLElement>("[data-art-step]")) {
    btn.addEventListener(
      "click",
      () => {
        const art = btn.closest<HTMLElement>("[data-art]")!;
        const dir = Number(btn.dataset.artStep);
        showFigure(art, Number(art.dataset.active ?? 0) + dir, dir);
      },
      { signal },
    );
  }
  function page(
    at: number,
    action: "turn" | "open" | "layout" | "chapter" = "turn",
  ) {
    const animate = action === "turn" || action === "chapter";
    const entry = leaves[at];
    if (!reader || !entry) return;
    const dir = Math.sign(at - index);
    const movedChapter = entry.chapter !== leaves[index]?.chapter;
    index = at;
    // On portrait screens, give unused reading space to the diagram.
    reader.style.setProperty(
      "--extra-art",
      Math.floor(entry.spare * 0.75) + "px",
    );
    reader.querySelectorAll<HTMLElement>("[data-spread]").forEach((part, i) => {
      part.hidden = i !== entry.chapter;
      if (!part.hidden)
        for (const item of part.children)
          (item as HTMLElement).hidden = !entry.blocks.includes(
            item as HTMLElement,
          );
    });
    const toc = reader.querySelectorAll<HTMLElement>("[data-chapter]");
    toc.forEach((el, i) => {
      if (i === entry.chapter) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    const art = reader.querySelector<HTMLElement>("[data-art]")!;
    // Reflowing the text on resize should preserve a manually selected figure.
    if (
      action === "open" ||
      action === "chapter" ||
      (action === "turn" && movedChapter)
    ) {
      showFigure(art, entry.chapter, animate ? dir : 0);
    }
    previous.disabled = index === 0;
    forward.disabled = index === leaves.length - 1;
    count.textContent =
      String(index + 1).padStart(2, "0") +
      " / " +
      String(leaves.length).padStart(2, "0");
    const following = leaves[index + 1];
    next.hidden = !following;
    if (following) {
      next.querySelector("span")!.textContent =
        following.chapter === entry.chapter
          ? "Continue"
          : toc[following.chapter]!.lastElementChild!.textContent;
      next.href = "#" + reader.dataset.view;
    }
  }
  function paginate() {
    if (!reader) return;
    reader.style.removeProperty("--extra-art");
    const saved = leaves[index]?.blocks[0];
    const paper = reader.querySelector<HTMLElement>(".g-manuscript")!;
    const spreads = Array.from(
      reader.querySelectorAll<HTMLElement>("[data-spread]"),
    );
    for (const part of spreads) {
      part.hidden = false;
      for (const item of part.children) (item as HTMLElement).hidden = false;
    }
    const gap = parseFloat(getComputedStyle(spreads[0]!).rowGap) || 0;
    const limit = paper.clientHeight - 1;
    leaves = [];
    for (const [chapter, part] of spreads.entries()) {
      const items = Array.from(part.children) as HTMLElement[];
      const heights = items.map((item) => item.getBoundingClientRect().height);

      // Choose the fewest pages first. Among equivalent breaks, balance
      // whitespace and keep the opening links with the introduction.
      const breaks = Array<number>(items.length);
      const spare = Array<number>(items.length);
      const costs = Array<number>(items.length + 1).fill(Infinity);
      costs[items.length] = 0;
      for (let start = items.length - 1; start >= 0; start--) {
        let used = 0;
        for (let end = start; end < items.length; end++) {
          used += heights[end]! + (end === start ? 0 : gap);
          if (used > limit && end > start) break;
          const orphan =
            end === start && items[start]!.classList.contains("g-links");
          const blank = Math.max(0, 1 - used / Math.max(1, limit));
          const cost =
            items.length + 1 + blank ** 2 + (orphan ? 2 : 0) + costs[end + 1]!;
          if (cost < costs[start]!) {
            costs[start] = cost;
            breaks[start] = end + 1;
            spare[start] = Math.max(0, limit - used);
          }
        }
      }
      for (let i = 0; i < items.length; i = breaks[i]!) {
        leaves.push({
          chapter,
          blocks: items.slice(i, breaks[i]),
          spare: spare[i]!,
        });
      }
    }
    page(
      Math.max(
        0,
        leaves.findIndex((leaf) => saved && leaf.blocks.includes(saved)),
      ),
      saved ? "layout" : "open",
    );
  }
  let pending = 0;
  function reflow() {
    if (!reader || pending || signal.aborted) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      paginate();
    });
  }
  window.addEventListener("resize", reflow, { signal });
  void document.fonts?.ready.then(reflow);
  signal.addEventListener("abort", () => cancelAnimationFrame(pending), {
    once: true,
  });
  for (const btn of root.querySelectorAll<HTMLElement>("[data-chapter]")) {
    btn.addEventListener(
      "click",
      () =>
        page(
          leaves.findIndex(
            (leaf) => leaf.chapter === Number(btn.dataset.chapter),
          ),
          "chapter",
        ),
      { signal },
    );
  }
  return {
    open(view?: HTMLElement) {
      reader = view;
      index = 0;
      leaves = [];
      previous.disabled = false;
      forward.disabled = false;
      if (view) paginate();
    },
    step(direction: number) {
      if (reader) page(index + direction);
    },
  };
}
