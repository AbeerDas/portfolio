// The only moving parts are the ink, the eye and the loose photographs.
// Navigation updates immediately, even when another transition is in flight.
export function createMotion(reduce: MediaQueryList) {
  const playing = new Set<Animation>();
  const exiting = new Set<Animation>();
  let departing: HTMLElement | undefined;
  const ease = "cubic-bezier(.17,.81,.25,1)";

  function clear() {
    for (const a of playing) {
      a.onfinish = null;
      a.cancel();
    }
    playing.clear();
    exiting.clear();
    if (departing) {
      departing.hidden = true;
      departing.inert = false;
      departing = undefined;
    }
  }
  function tween(
    el: Element | null,
    frames: Keyframe[],
    duration: number,
    delay = 0,
    easing = ease,
  ) {
    if (!el || reduce.matches || !el.animate) return;
    const animation = el.animate(frames, {
      duration,
      delay,
      easing,
      fill: "both",
    });
    playing.add(animation);
    // Keep the final frame of each outgoing layer until its parent is hidden.
    // Otherwise short effects like the name and the location stamp flash back.
    if (departing?.contains(el)) {
      exiting.add(animation);
      return animation;
    }
    animation.onfinish = () => {
      playing.delete(animation);
      animation.cancel();
    };
    return animation;
  }
  // Reveal square windows in a single stationary print. Identical path
  // commands in every frame let the browser run the cut in either direction.
  function squares(print: HTMLElement, index: number) {
    const width = print.offsetWidth;
    const height = print.offsetHeight;
    const size = Math.max(24, Math.ceil(Math.max(width, height) / 7));
    const cols = Math.ceil(width / size);
    const rows = Math.ceil(height / size);
    const cells = Array.from({ length: cols * rows }, (_, n) => {
      const x = n % cols;
      const y = Math.floor(n / cols);
      // A repeatable scatter with a slight bias towards the upper edge.
      const order = ((37 * n + 17 * y + 7 * index) % 13) + y;
      return {
        x: x * size,
        y: y * size,
        beat: Math.floor((8 * order) / (12 + rows)),
      };
    });
    return Array.from({ length: 9 }, (_, beat) => {
      const path = cells.map((cell) => {
        const side = cell.beat < beat ? size : 0;
        return `M${cell.x} ${cell.y}h${side}v${side}h-${side}Z`;
      });
      return { clipPath: `path("${path.join("")}")` };
    });
  }
  function animatePhotos(page: HTMLElement, enter: boolean, delay = 0) {
    const prints = page.querySelectorAll<HTMLElement>(".g-snap");
    prints.forEach((print, i) => {
      const cut = print.dataset.effect === "squares";
      const frames: Keyframe[] = cut
        ? squares(print, i)
        : [
            // Keep the first raster at a usable size, even while hidden.
            { scale: "0.38", opacity: 0 },
            { scale: "0.38", opacity: 1 },
            { scale: "0.63", opacity: 1 },
            { scale: "0.76", opacity: 1 },
            { scale: "0.94", opacity: 1 },
            { scale: "1", opacity: 1 },
          ];
      // One treatment per print. The original crop and tilt never animate.
      if (!enter) frames.reverse();
      for (const frame of frames) frame.easing = "steps(1, end)";
      tween(print, frames, cut ? 448 : 390, delay + i * 24, "linear");
    });
    tween(
      page.querySelector(".g-legend"),
      enter
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: 0 }],
      215,
      enter ? delay + 308 : 0,
    );
  }
  function heading(view: HTMLElement, id: string) {
    return view.querySelector<HTMLElement>(
      view.dataset.view === "work" ? "#" + id + " h2" : "h1,h2",
    );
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
    const title = heading(from, prev);
    const bounds = title?.getBoundingClientRect();
    const enabled =
      animate &&
      !reduce.matches &&
      from !== to &&
      typeof to.animate === "function";
    if (!enabled) from.hidden = true;
    else {
      from.inert = true;
      departing = from;
    }
    to.hidden = false;
    to.inert = false;
    show();
    if (!enabled) return;
    const exitPhotos = from.classList.contains("g-photos");
    const enterPhotos = to.classList.contains("g-photos");
    const exitEye = prev === "home",
      enterEye = id === "home";
    const incoming = heading(to, id);
    const eye = exitEye ? from : enterEye ? to : null;
    if (eye) {
      const open = { clipPath: "circle(74% at 49% 50%)" };
      const shut = { clipPath: "circle(0% at 49% 50%)" };
      tween(
        eye.querySelector(".g-plate"),
        exitEye ? [open, shut] : [shut, open],
        490,
        exitEye ? 0 : 105,
        exitEye ? "cubic-bezier(.64,0,.4,1)" : "cubic-bezier(.6,0,.36,1)",
      );
    }
    if (exitEye) {
      for (const part of from.querySelectorAll(".g-intro > :not(h1),.g-cue")) {
        tween(
          part,
          [{ opacity: 1 }, { opacity: 0 }],
          520,
          0,
          "cubic-bezier(.06,.96,.21,1)",
        );
      }
    }
    if (exitPhotos) animatePhotos(from, false);
    if (enterPhotos)
      animatePhotos(to, true, exitEye ? 350 : exitPhotos ? 215 : 140);
    // Carry the serif baseline from the name to the next title. Two impressions
    // meet briefly at the midpoint before the second one settles into place.
    if (bounds?.width && incoming && title && !enterPhotos && !exitPhotos) {
      const dest = incoming.getBoundingClientRect();
      const x = dest.left - bounds.left,
        y = dest.top - bounds.top;
      const scale = Math.max(
        0.46,
        Math.min(2.2, dest.height / Math.max(1, bounds.height)),
      );
      const at = (x: number, y: number, s: number) =>
        "translate(" + x + "px," + y + "px) scale(" + s + ")";
      const fixed = {
        transformOrigin: "left top",
        transform: at(0, 0, 1),
        opacity: 1,
        textShadow: "0 0 currentColor",
      };
      tween(
        title,
        [
          fixed,
          {
            ...fixed,
            transform: at(x * 0.55, y * 0.55, (scale + 1) / 2),
            opacity: 0,
            textShadow: "0 -.08em currentColor",
          },
        ],
        305,
        0,
        "cubic-bezier(.46,.02,.46,.98)",
      );
      tween(
        incoming,
        [
          {
            ...fixed,
            transform: at(-x * 0.53, -y * 0.53, (1 / scale + 1) / 2),
            opacity: 0,
            textShadow: "0 .13em currentColor",
          },
          {
            ...fixed,
            transform: at(-x * 0.06, -y * 0.06, 1.02),
            textShadow: "0 .035em currentColor",
            offset: 0.58,
          },
          fixed,
        ],
        480,
        124,
      );
    }
    const fadeOut = tween(
      from,
      [
        { opacity: 1 },
        {
          opacity: exitPhotos || exitEye ? 1 : 0.92,
          offset: exitEye || exitPhotos ? 0.95 : 0.58,
        },
        { opacity: 0 },
      ],
      exitPhotos ? 650 : exitEye ? 490 : 280,
      0,
      exitEye || exitPhotos ? "linear" : ease,
    );
    if (!enterPhotos)
      tween(
        to,
        [{ opacity: 0 }, { opacity: 1 }],
        320,
        exitPhotos ? 165 : exitEye ? 362 : 115,
      );
    if (fadeOut)
      fadeOut.onfinish = () => {
        if (departing === from) {
          from.hidden = true;
          from.inert = false;
          departing = undefined;
        }
        for (const animation of exiting) {
          animation.cancel();
          playing.delete(animation);
        }
        exiting.clear();
      };
  }
  return {
    change,
    clear,
    heading,
    turn: (el: HTMLElement, dir: number) =>
      tween(
        el,
        [
          { translate: dir * 16 + "px 0", opacity: 0 },
          { translate: "0 0", opacity: 1 },
        ],
        260,
      ),
  };
}
