// The only moving parts are the ink, the eye and the loose photographs.
// Navigation updates immediately, even when another transition is in flight.
export function createMotion(reduce: MediaQueryList) {
  const playing = new Set<Animation>();
  let departing: HTMLElement | undefined;
  const ease = "cubic-bezier(.17,.81,.25,1)";

  function clear() {
    for (const a of playing) a.cancel();
    playing.clear();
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
    animation.onfinish = () => {
      playing.delete(animation);
      animation.cancel();
    };
    return animation;
  }
  function leaves(page: HTMLElement, enter: boolean) {
    const height = window.innerHeight;
    const pieces = page.querySelectorAll<HTMLElement>(".g-snap");
    pieces.forEach((el, i) => {
      const left = i % 2 === 0 ? -1 : 1;
      const wind = left * (18 + i * 9);
      // Separate timing, angle and sideways drift for each piece of paper.
      const flat = { translate: "0 0", rotate: "0deg", opacity: 1 };
      if (enter) {
        tween(
          el,
          [
            {
              translate: wind + "px -" + height * 1.1 + "px",
              rotate: left * 12 + "deg",
              opacity: 0.5,
              easing: "cubic-bezier(.28,.56,.4,1)",
            },
            {
              translate: "0 4px",
              rotate: left * 0.9 + "deg",
              opacity: 1,
              offset: 0.84,
            },
            flat,
          ],
          640 + i * 23,
          210 + i * 58,
        );
      } else {
        tween(
          el,
          [
            flat,
            {
              translate: -wind * 0.16 + "px -5px",
              rotate: left * 1.3 + "deg",
              opacity: 1,
              offset: 0.16,
            },
            {
              translate: wind + "px " + height * 1.16 + "px",
              rotate: left * 18 + "deg",
              opacity: 0.3,
            },
          ],
          445,
          i * 45,
          "cubic-bezier(.45,0,.88,.48)",
        );
      }
    });
    tween(
      page.querySelector(".g-legend"),
      enter
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: 0 }],
      220,
      enter ? 530 : 0,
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
      const open = { clipPath: "ellipse(73% 74% at 49% 50%)" };
      const shut = { clipPath: "ellipse(27% 0% at 49% 50%)" };
      tween(
        eye.querySelector(".g-plate"),
        exitEye ? [open, shut] : [shut, open],
        exitEye ? 335 : 500,
        exitEye ? 0 : 95,
        "cubic-bezier(.55,0,.19,1)",
      );
    }
    if (exitPhotos) leaves(from, false);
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
        { opacity: exitPhotos ? 1 : 0.92, offset: 0.58 },
        { opacity: 0 },
      ],
      exitPhotos ? 605 : exitEye ? 345 : 280,
    );
    tween(
      to,
      [{ opacity: 0 }, { opacity: 1 }],
      enterPhotos ? 155 : 320,
      exitPhotos ? 165 : 115,
    );
    if (fadeOut)
      fadeOut.onfinish = () => {
        if (departing === from) {
          from.hidden = true;
          from.inert = false;
          departing = undefined;
        }
        fadeOut.cancel();
        playing.delete(fadeOut);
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
