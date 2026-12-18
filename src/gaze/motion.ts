// The only moving parts are the ink, the eye and the loose photographs.
// Navigation updates immediately, even when another transition is in flight.
export function createMotion(reduce: MediaQueryList) {
  const playing = new Set<Animation>();
  const exiting = new Set<Animation>();
  const restores = new Set<() => void>();
  let departing: HTMLElement | undefined;
  const ease = "cubic-bezier(.17,.81,.25,1)";

  function clear() {
    for (const a of playing) {
      a.onfinish = null;
      a.cancel();
    }
    playing.clear();
    exiting.clear();
    for (const restore of restores) restore();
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
  // Each piece shows its own window onto the same, already decoded print.
  // Stagger the rows like a falling sheet, then register them in three clicks.
  function leaves(page: HTMLElement, enter: boolean) {
    const releasePrints: (() => void)[] = [];
    const photos = page.querySelectorAll<HTMLElement>(".g-snap");
    const cuts = Array.from(photos, (el) => ({
      el,
      cols: el.offsetWidth > 340 ? 5 : 3,
      rows: el.offsetHeight > 310 ? 4 : 3,
    }));
    cuts.forEach(({ el, cols, rows }, i) => {
      const original = el.querySelector("img")!;
      const pieces = document.createElement("span");
      pieces.className = "g-pieces";
      pieces.setAttribute("aria-hidden", "true");
      el.append(pieces);
      el.classList.add("g-fractured");

      for (let n = 0; n < rows * cols; n++) {
        const row = Math.floor(n / cols),
          col = n % cols;
        const piece = document.createElement("span");
        const print = original.cloneNode(false) as HTMLImageElement;
        print.alt = "";
        print.loading = "eager";
        piece.style.cssText = `left:${(100 * col) / cols}%;top:${(100 * row) / rows}%;width:${100 / cols}%;height:${100 / rows}%`;
        print.style.cssText = `left:-${col * 100}%;top:-${row * 100}%;width:${cols * 100}%;height:${rows * 100}%`;
        piece.append(print);
        pieces.append(piece);
        const seed = (n * 17 + i * 7 + col * row * 5) % 23;
        const drop = 54 + seed * 5;
        const drift = (seed - 11) * 2;
        const joined = {
          transform: "translate(0,0) rotate(0) scale(1)",
          opacity: 1,
        };
        const loose = {
          transform: `translate(${drift}%,${enter ? -drop : drop}%) rotate(${drift * 0.55}deg) scale(.68)`,
          opacity: 0,
        };
        const start =
          (enter ? 212 + row * 37 : (rows - 1 - row) * 30) + seed * 5 + i * 18;
        tween(
          piece,
          enter ? [loose, joined] : [joined, loose],
          enter ? 335 : 260,
          start,
          enter ? "steps(6, end)" : "steps(5, end)",
        );
      }
      const restore = () => {
        pieces.remove();
        el.classList.remove("g-fractured");
        restores.delete(restore);
      };
      restores.add(restore);
      if (!enter) releasePrints.push(restore);
      const onPaper = { scale: "1", translate: "0 0", opacity: 1 };
      const settle = tween(
        el,
        enter
          ? [
              { scale: ".72", translate: "0 -13%", opacity: 1 },
              { scale: ".86", translate: "0 -6%", opacity: 1, offset: 0.33 },
              { scale: ".95", translate: "0 -2%", opacity: 1, offset: 0.63 },
              { ...onPaper, offset: 0.85 },
              onPaper,
            ]
          : [
              onPaper,
              { scale: ".95", translate: "0 6%", opacity: 1, offset: 0.52 },
              { scale: ".85", translate: "0 45%", opacity: 0 },
            ],
        enter ? 660 : 540,
        (enter ? 185 : 0) + i * 18,
        enter ? "steps(4, end)" : "cubic-bezier(.52,0,.88,.5)",
      );
      if (settle && enter) {
        settle.onfinish = () => {
          restore();
          playing.delete(settle);
          settle.cancel();
        };
      }
    });
    tween(
      page.querySelector(".g-legend"),
      enter
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: 0 }],
      215,
      enter ? 585 : 0,
    );
    return () => releasePrints.forEach((release) => release());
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
    const releasePhotos = exitPhotos ? leaves(from, false) : undefined;
    if (enterPhotos) leaves(to, true);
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
          offset: exitEye ? 0.95 : 0.58,
        },
        { opacity: 0 },
      ],
      exitPhotos ? 650 : exitEye ? 490 : 280,
      0,
      exitEye ? "linear" : ease,
    );
    tween(
      to,
      [{ opacity: 0 }, { opacity: 1 }],
      enterPhotos ? 155 : 320,
      exitPhotos ? 165 : exitEye ? 362 : 115,
    );
    if (fadeOut)
      fadeOut.onfinish = () => {
        if (departing === from) {
          from.hidden = true;
          from.inert = false;
          departing = undefined;
        }
        releasePhotos?.();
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
