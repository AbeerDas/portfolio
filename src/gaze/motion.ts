// The route, focus and controls change on the input event. Only the printed
// layers get extra frames. A second input can cut straight to another page.
export function createMotion(reduce: MediaQueryList) {
  const playing = new Map<Element, Animation>();
  let departing: HTMLElement | undefined;

  function cancel(el: Element) {
    const animation = playing.get(el);
    if (!animation) return;
    animation.onfinish = null;
    animation.cancel();
    playing.delete(el);
  }
  function finishExit() {
    if (!departing) return;
    departing.hidden = true;
    departing.inert = false;
    for (const el of playing.keys()) {
      if (departing.contains(el)) cancel(el);
    }
    departing = undefined;
  }
  function clear() {
    finishExit();
    for (const el of playing.keys()) cancel(el);
  }
  // Each keyframe is held until the next cut. No interpolation between poses.
  function cut(el: Element, frames: Keyframe[], beat: number, delay = 0) {
    if (reduce.matches || !el.animate) return;
    cancel(el);
    const animation = el.animate(
      frames.map((frame) => ({ ...frame, easing: "steps(1, end)" })),
      { duration: (frames.length - 1) * beat, delay, fill: "both" },
    );
    playing.set(el, animation);
    if (!departing?.contains(el)) animation.onfinish = () => cancel(el);
    return animation;
  }

  // Irregular horizontal strips. The offset is in paper pixels, never a
  // change in type size or magnification. The same plate runs backwards on exit.
  function strips(dir: number) {
    const edges = [0, 16, 24, 45, 54, 74, 81, 100];
    const reveal = [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 48, 16, 66, 0, 31, 8],
      [38, 78, 42, 100, 55, 87, 24],
      [92, 100, 96, 100, 83, 100, 72],
      [100, 100, 100, 100, 100, 100, 100],
    ];
    return reveal.map((widths, i) => {
      const side = dir < 0 ? 100 : 0;
      const points = widths.map((width, row) => {
        const x = dir < 0 ? 100 - width : width;
        return `${x}% ${edges[row]}%, ${x}% ${edges[row + 1]}%`;
      });
      return {
        clipPath: `polygon(${side}% 0, ${points.join(", ")}, ${side}% 100%)`,
        translate: `${[0, -6, 3, -1, 0][i]! * dir}px 0`,
      };
    });
  }
  function stamp(title: Element) {
    cut(
      title,
      [
        { textShadow: "-.055em .085em currentColor" },
        { textShadow: ".028em -.014em currentColor" },
        { textShadow: "none" },
      ],
      43,
    );
  }
  // A single mask per photo, with a repeatable scatter biased toward the top.
  function squares(print: HTMLElement, index: number) {
    const width = print.offsetWidth;
    const height = print.offsetHeight;
    const size = Math.max(24, Math.ceil(Math.max(width, height) / 7));
    const cols = Math.ceil(width / size);
    const rows = Math.ceil(height / size);
    const cells = Array.from({ length: cols * rows }, (_, n) => {
      const x = n % cols;
      const y = Math.floor(n / cols);
      const order = ((37 * n + 17 * y + 7 * index) % 13) + y;
      return {
        x: x * size,
        y: y * size,
        beat: Math.floor((6 * order) / (12 + rows)),
      };
    });
    return Array.from({ length: 7 }, (_, beat) => {
      const path = cells.map((cell) => {
        const side = cell.beat < beat ? size : 0;
        return `M${cell.x} ${cell.y}h${side}v${side}h-${side}Z`;
      });
      return { clipPath: `path("${path.join("")}")` };
    });
  }
  function photos(page: HTMLElement, enter: boolean) {
    let last: Animation | undefined;
    page.querySelectorAll<HTMLElement>(".g-snap").forEach((print, i) => {
      // Either assemble the print in place or enlarge it whole, never both.
      const tiled = print.dataset.effect === "squares";
      const frames = tiled
        ? squares(print, i)
        : [
            { scale: "0.38", visibility: "hidden" },
            { scale: "0.38", visibility: "visible" },
            { scale: "0.63", visibility: "visible" },
            { scale: "0.78", visibility: "visible" },
            { scale: "0.94", visibility: "visible" },
            { scale: "1", visibility: "visible" },
          ];
      // Six short beats or five longer beats finish at the same time.
      const beat = enter ? (tiled ? 45 : 54) : tiled ? 30 : 36;
      last = cut(print, enter ? frames : frames.reverse(), beat, i * 15);
    });
    return last;
  }
  function heading(view: HTMLElement, id: string) {
    if (view.dataset.view !== id) {
      return view.querySelector<HTMLElement>("#" + id + " h2");
    }
    return view.querySelector<HTMLElement>("h1,h2");
  }
  function turn(el: HTMLElement, dir: number) {
    if (reduce.matches) return;
    if (el.classList.contains("g-manuscript")) {
      // Leave the body copy sharp from frame one, even on continuation pages.
      const title = el.querySelector(
        "[data-spread]:not([hidden]) > header:not([hidden]) :is(h2,h3)",
      );
      if (title) stamp(title);
      return;
    }
    cut(el, strips(dir < 0 ? -1 : 1).slice(1), 36);
  }
  function change(
    from: HTMLElement,
    to: HTMLElement,
    prev: string,
    id: string,
    show: () => void,
    animate = true,
  ) {
    clear();
    const enabled = animate && !reduce.matches && from !== to && !!to.animate;
    const eye = from.querySelector<HTMLElement>(".g-plate");
    if (enabled && from.matches(".g-cover, .g-photos")) {
      departing = from;
      from.inert = true;
      const last = eye
        ? cut(eye, strips(1).reverse().slice(1), 43)
        : photos(from, false);
      if (last) last.onfinish = finishExit;
      else finishExit();
    } else {
      from.hidden = true;
    }
    to.hidden = false;
    to.inert = false;
    show();
    if (!enabled) return;

    if (to.classList.contains("g-photos")) {
      photos(to, true);
      return;
    }
    for (const title of to.querySelectorAll("h1,h2")) stamp(title);
    if (id === "home") {
      cut(to.querySelector(".g-plate")!, strips(1).slice(1), 48);
      return;
    }
    const dir =
      from.compareDocumentPosition(to) & Node.DOCUMENT_POSITION_PRECEDING
        ? -1
        : 1;
    for (const art of to.querySelectorAll(
      ".g-art,.g-insignia,.g-pair-mark,.g-cities",
    )) {
      cut(art, strips(dir).slice(1), 39, prev === "home" ? 45 : 0);
    }
  }
  return { change, clear, heading, turn };
}
