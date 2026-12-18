import { createMotion } from "./motion";
import { createViewer } from "./viewer";
import { createReader } from "./reader";
import { createReplay } from "./replay";
import { createWheelStep } from "./wheel";

export const helpers = {
  createMotion,
  createViewer,
  createReader,
  createReplay,
  createWheelStep,
};
export function activateGaze(root: HTMLElement) {
  return mountGaze(root, helpers);
}

// Shared by the Next page and the portable HTML. Keep browser dependencies local.
export function mountGaze(root: HTMLElement, features: typeof helpers) {
  const life = new AbortController(),
    { signal } = life;
  const select = <T extends HTMLElement = HTMLElement>(selector: string) => {
    const item = root.querySelector<T>(selector);
    if (!item) throw new Error("Missing Gaze element " + selector);
    return item;
  };
  const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const mast = select(".g-mast"),
    controls = select(".g-controls");
  const primary = select(".g-primary"),
    groups = all("[data-nav]");
  const dialog = select<HTMLDialogElement>(".g-dialog");
  const original = select<HTMLImageElement>(".g-breath>img");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const views = new Map(all("[data-view]").map((el) => [el.dataset.view!, el]));
  const sequence = all("[data-sequence]").map((el) => el.dataset.view!);
  const sections = all("[data-jump]");
  const album = all<HTMLAnchorElement>("[data-print]");
  const prints = album.map((el) => el.querySelector("img")!);
  const back = select<HTMLAnchorElement>("[data-back]");
  const next = select<HTMLAnchorElement>("[data-next]");
  const number = select("output");
  let current = "home",
    photoIndex = 0,
    coarse = false;

  // Keep the engraving at its printed size. Only the iris follows the pointer.
  const iris = original.cloneNode(false) as HTMLImageElement;
  iris.alt = "";
  select(".g-moving").appendChild(iris);
  let pointerX = 0,
    pointerY = 0,
    x = 0,
    y = 0,
    clock = 0,
    last = 0,
    frame = 0;
  function draw(t: number) {
    const dt = Math.min(0.06, (t - last) / 1000);
    last = t;
    clock += dt;
    const smoothing = 1 - Math.exp(-6 * dt);
    x += (pointerX - x) * smoothing;
    y += (pointerY - y) * smoothing;
    const looking = primary.matches(":hover");
    const dx =
      (x - 0.32) * 1.42 +
      0.16 * Math.sin(1.15 * clock) +
      0.12 * Math.sin(2.16 * clock) -
      (looking ? 0.27 : 0);
    const dy =
      y * 1.08 +
      0.17 * Math.cos(0.95 * clock) +
      0.14 * Math.sin(1.77 * clock) +
      (looking ? 0.27 : 0);
    iris.style.transform = `translate3d(${dx.toFixed(3)}%,${dy.toFixed(3)}%,0)`;
    frame = requestAnimationFrame(draw);
  }
  function syncGaze() {
    cancelAnimationFrame(frame);
    if (reduce.matches) iris.style.transform = "none";
    if (reduce.matches || current !== "home" || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }
  window.addEventListener(
    "pointermove",
    (event) => {
      if (current !== "home" || event.pointerType === "touch") return;
      pointerX = (event.clientX / innerWidth) * 2 - 1;
      pointerY = (event.clientY / innerHeight) * 2 - 1;
    },
    { passive: true, signal },
  );
  document.addEventListener(
    "pointerleave",
    () => {
      pointerX = pointerY = 0;
    },
    { signal },
  );
  document.addEventListener("visibilitychange", syncGaze, { signal });
  reduce.addEventListener?.("change", syncGaze, { signal });

  function placePreview() {
    const panel = primary.querySelector<HTMLElement>(".g-quick:not([hidden])");
    const space = window.innerHeight - primary.getBoundingClientRect().bottom;
    primary.classList.toggle(
      "g-above",
      Boolean(panel && panel.offsetHeight + 8 > space),
    );
  }
  window.addEventListener("resize", placePreview, { signal });
  // Decode the next prints before their first visible step, without loading
  // the whole album on the cover or holding up the navigation.
  function preparePrints(id: string) {
    const page = views.get(id);
    if (!page) return;
    for (const image of page.querySelectorAll<HTMLImageElement>(
      'img[loading="lazy"]',
    )) {
      image.loading = "eager";
      void image.decode?.().catch(() => {
        // A failed pre-decode still leaves the original image and alt text.
      });
    }
  }
  function preview(item?: HTMLElement) {
    if (item?.dataset.nav === "photos") preparePrints("photos");
    for (const group of groups) {
      const active = group === item;
      group.querySelector("a")!.setAttribute("aria-expanded", String(active));
      group.querySelector<HTMLElement>(".g-quick")!.hidden = !active;
    }
    placePreview();
  }
  for (const group of groups) {
    group.addEventListener(
      "pointerenter",
      (event) => {
        coarse = event.pointerType === "touch";
        if (!coarse) preview(group);
      },
      { signal },
    );
    group.addEventListener(
      "focusin",
      () => {
        if (!coarse) preview(group);
      },
      { signal },
    );
  }
  primary.addEventListener(
    "pointerleave",
    () => {
      if (!primary.querySelector(".g-quick :focus-visible")) preview();
    },
    { signal },
  );
  primary.addEventListener(
    "focusout",
    (e) => {
      if (
        !(e.relatedTarget instanceof Node) ||
        !primary.contains(e.relatedTarget)
      )
        preview();
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      coarse = e.pointerType === "touch";
      if (e.target instanceof Node && !primary.contains(e.target)) preview();
    },
    { signal },
  );
  all("[data-thumb]").forEach((el) => {
    const image = album
      .find((a) => a.dataset.print === el.dataset.thumb)
      ?.querySelector("img");
    if (image) el.style.backgroundImage = `url("${image.getAttribute("src")}")`;
  });

  function address(id: string, replace = false) {
    const hash = "#" + id;
    if (location.hash === hash) return;
    try {
      // Next ignores a private history entry. A sandboxed preview can also
      // refuse a URL change, so view selection never depends on this succeeding.
      history[replace ? "replaceState" : "pushState"]({ gaze: id }, "", hash);
    } catch {
      /* The in-memory route still works offline. */
    }
  }
  function viewFor(id: string) {
    if (id === "uoft" || id === "questrade") return "early-roles";
    return id === "technical-writings" || id === "experience" ? "work" : id;
  }
  function chapter(id: string) {
    return views.get(viewFor(id))?.dataset.group ?? id;
  }
  function neighbor(direction: number) {
    if (current === "home") return direction > 0 ? sequence[0]! : "home";
    if (current === "contact")
      return direction > 0 ? "home" : sequence[sequence.length - 1]!;
    if (current === "archive") return "technical-writings";
    if (current === "experience" || current === "technical-writings") {
      return direction > 0
        ? sequence.find((id) => chapter(id) === current)!
        : "home";
    }
    return (
      sequence[sequence.indexOf(viewFor(current)) + direction] ??
      (direction < 0 ? "home" : "contact")
    );
  }
  function label(id: string) {
    return (
      views.get(id)?.dataset.sequence ??
      sections.find((section) => section.dataset.jump === id)?.textContent ??
      (id === "home" ? "Home" : id)
    );
  }
  function link(el: HTMLAnchorElement, id: string, text = label(id)) {
    el.href = "#" + id;
    el.querySelector("span")!.textContent = text;
  }

  const summary = select<HTMLAnchorElement>("[data-summary]");
  const motion = features.createMotion(reduce);
  const reader = features.createReader(root, signal, motion.turn);
  const replay = features.createReplay(root, signal, reduce);
  const viewer = features.createViewer(root, signal, motion.turn);
  reduce.addEventListener?.("change", motion.clear, { signal });

  function returnView() {
    if (current === "sibyl-demo") return "sibyl";
    const parent = views.get(viewFor(current))?.dataset.parent;
    if (parent) return parent;
    const section = chapter(current);
    return section === "photos" || section === current ? "home" : section;
  }

  function nav() {
    const section = chapter(current);
    for (const a of sections) {
      if (a.dataset.jump === section) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    if (current === "sibyl-demo") {
      link(back, "sibyl");
      next.hidden = false;
      link(next, "read-sibyl", "Read full case");
      select(".g-transport").hidden = true;
      return;
    }
    if (root.dataset.mode === "reader") {
      next.hidden = false;
      link(back, chapter(current));
      select(".g-transport").hidden = false;
      const parent = returnView();
      link(summary, parent, "Summary");
      summary.setAttribute(
        "aria-label",
        "Back to the " + label(parent) + " summary",
      );
      return;
    }
    const onIndex = viewFor(current) === "work";
    link(back, returnView());
    const dest = neighbor(1);
    next.hidden = dest === returnView();
    link(
      next,
      dest,
      onIndex
        ? current === "technical-writings"
          ? "Start reading"
          : "Explore roles"
        : label(dest),
    );
    const siblings = sequence.filter((id) => chapter(id) === section);
    const index = siblings.indexOf(viewFor(current));
    select(".g-transport").hidden = index < 0;
    number.textContent =
      index < 0
        ? ""
        : `${String(index + 1).padStart(2, "0")} / ${String(siblings.length).padStart(2, "0")}`;
  }

  function publish(id: string) {
    current = id;
    root.dataset.current = id;
    mast.hidden = id === "home";
    controls.hidden = id === "home";
    if (!mast.hidden) nav();
    preparePrints(id);
    if (chapter(id) === "photos") preparePrints(neighbor(-1));
    if (
      id === "home" ||
      id === "technical-writings" ||
      sequence.includes(viewFor(id))
    )
      preparePrints(neighbor(1));
    syncGaze();
  }

  function showImage(index: number, fromURL = false) {
    photoIndex = (index + prints.length) % prints.length;
    if (!fromURL) address(album[photoIndex]!.hash.slice(1), dialog.open);
    viewer.photos(prints, photoIndex);
  }
  function closeImage() {
    dialog.close();
    if (!viewer.isFigure()) address(current, true);
  }

  function route(
    request: string,
    mode: "push" | "replace" | "url" = "push",
    focus = true,
  ) {
    preview();
    const photo = album.findIndex((el) => el.hash === "#" + request);
    if (photo >= 0) {
      const parent =
        album[photo]!.closest<HTMLElement>("[data-view]")!.dataset.view!;
      if (current !== parent) route(parent, "url", false);
      showImage(photo, mode === "url");
      return;
    }
    if (dialog.open) dialog.close();
    // Keep existing bookmarks and inbound links working.
    let id = ["projects", "work", "cases"].includes(request)
      ? "technical-writings"
      : request;
    if (!views.has(viewFor(id))) id = "home";
    const last = views.get(viewFor(current))!;
    const view = views.get(viewFor(id))!;
    if (mode !== "url") address(id, mode === "replace");
    else if (id === "technical-writings" && id !== request) address(id, true);
    motion.change(
      last,
      view,
      current,
      id,
      () => {
        root.dataset.mode = view.dataset.parent
          ? "reader"
          : view.dataset.view === "work" || id === "archive"
            ? "index"
            : "stage";
        publish(id);
        reader.open(view.dataset.parent ? view : undefined);
        replay.open(id === "sibyl-demo");
        if (focus) motion.heading(view, id)?.focus({ preventScroll: true });
      },
      focus,
    );
  }

  function step(direction: number) {
    if (dialog.open) {
      if (viewer.isFigure()) viewer.step(direction);
      else showImage(photoIndex + direction);
      return;
    }
    if (current === "sibyl-demo") {
      replay.step(direction);
      return;
    }
    if (root.dataset.mode === "reader") {
      reader.step(direction);
      return;
    }
    const dest = neighbor(direction);
    if (dest !== current)
      route(dest, sequence.includes(viewFor(current)) ? "replace" : "push");
  }

  root.addEventListener(
    "click",
    (e) => {
      if (
        !(e.target instanceof Element) ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      )
        return;
      const anchor = e.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (anchor) {
        e.preventDefault();
        if (anchor === next && current !== "sibyl-demo") {
          step(1);
          return;
        }
        route(anchor.hash.slice(1));
      }
    },
    { signal },
  );
  function restore() {
    route(location.hash.slice(1) || "home", "url");
  }
  window.addEventListener("popstate", restore, { signal });
  window.addEventListener(
    "hashchange",
    () => {
      const id = location.hash.slice(1) || "home";
      if (id !== (dialog.open ? album[photoIndex]!.hash.slice(1) : current))
        restore();
    },
    { signal },
  );
  select("[data-close]").addEventListener("click", closeImage, { signal });
  dialog.addEventListener(
    "cancel",
    (e) => {
      e.preventDefault();
      closeImage();
    },
    { signal },
  );
  all("[data-step],[data-image-step]").forEach((button) =>
    button.addEventListener(
      "click",
      () => {
        step(Number(button.dataset.step ?? button.dataset.imageStep));
      },
      { signal },
    ),
  );

  const negative = select("[data-negative]");
  function expose(inverted: boolean) {
    root.classList.toggle("g-negative", inverted);
    negative.setAttribute("aria-pressed", String(inverted));
  }
  negative.addEventListener(
    "click",
    () => expose(!root.classList.contains("g-negative")),
    { signal },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab") coarse = false;
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.defaultPrevented
      )
        return;
      if (
        !dialog.open &&
        document.querySelector(
          'input:focus,textarea:focus,[contenteditable="true"]:focus',
        )
      )
        return;
      if (event.key === "Escape" && !dialog.open) {
        if (current !== "home") route(returnView());
        else if (!primary.querySelector('[aria-expanded="true"]'))
          expose(false);
        else {
          primary
            .querySelector<HTMLAnchorElement>('[aria-expanded="true"]')
            ?.focus({ preventScroll: true });
          preview();
        }
        return;
      }

      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        if (!event.repeat) step(event.key === "ArrowRight" ? 1 : -1);
      }
    },
    { signal },
  );

  // Keep scrolling within the current scene, case study or open image viewer.
  function gesture(direction: number) {
    if (!dialog.open && current === "contact" && direction > 0) return;
    step(direction);
  }
  function inspecting() {
    return (
      (dialog.open && viewer.zoomed()) ||
      (window.visualViewport?.scale ?? 1) > 1
    );
  }
  const wheelStep = features.createWheelStep();
  root.addEventListener(
    "wheel",
    (event) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey ||
        inspecting()
      )
        return;
      const unit =
        event.deltaMode === 1
          ? 32
          : event.deltaMode === 2
            ? window.innerHeight
            : 1;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (event.cancelable) event.preventDefault();
      const direction = wheelStep(event.deltaY * unit, event.timeStamp);
      if (direction) gesture(direction);
    },
    { passive: false, signal },
  );

  let touch: Touch | undefined;
  root.addEventListener(
    "touchstart",
    (event) => {
      touch =
        !inspecting() && event.touches.length === 1
          ? event.touches[0]
          : undefined;
    },
    { passive: true, signal },
  );
  root.addEventListener(
    "touchend",
    (event) => {
      const end = event.changedTouches[0];
      if (!touch || !end || event.touches.length) return;
      const dx = touch.clientX - end.clientX,
        dy = touch.clientY - end.clientY;
      touch = undefined;
      if (inspecting()) return;
      if (Math.abs(dy) > Math.max(42, 1.2 * Math.abs(dx)))
        gesture(Math.sign(dy));
      else if (Math.abs(dx) > Math.max(42, 1.2 * Math.abs(dy)))
        step(Math.sign(dx));
    },
    { passive: true, signal },
  );
  root.addEventListener(
    "touchcancel",
    () => {
      touch = undefined;
    },
    { signal },
  );

  for (const example of all("[data-example]")) {
    const buttons = Array.from(
      example.querySelectorAll<HTMLElement>("[data-option]"),
    );
    const panes = Array.from(
      example.querySelectorAll<HTMLElement>("[data-option-copy]"),
    );
    for (const button of buttons)
      button.addEventListener(
        "click",
        () => {
          for (const other of buttons)
            other.setAttribute("aria-pressed", String(button === other));
          for (const panel of panes)
            panel.hidden = panel.id !== button.getAttribute("aria-controls");
        },
        { signal },
      );
  }

  // Spellbook and Theory Ventures each have a drawing with its own choices.
  for (const figure of all(".g-diagram")) {
    const inside = <T extends Element = HTMLElement>(selector: string) =>
      Array.from(figure.querySelectorAll<T>(selector));
    const pause = (kind: string) => {
      inside("[data-pause]").forEach((el) =>
        el.setAttribute("aria-pressed", String(el.dataset.pause === kind)),
      );
      inside("[data-answer]").forEach(
        (el) => (el.hidden = el.dataset.answer !== kind),
      );
      inside<SVGGElement>("[data-branch]").forEach((el) =>
        el.classList.toggle("g-path", el.dataset.branch === kind),
      );
    };
    inside("[data-pause]").forEach((el) =>
      el.addEventListener("click", () => pause(el.dataset.pause ?? "0"), {
        signal,
      }),
    );
    pause("0");
  }

  route(location.hash.slice(1) || "home", "url", false);
  return () => {
    life.abort();
    motion.clear();
    cancelAnimationFrame(frame);
    iris.remove();
    if (dialog.open) dialog.close();
    preview();
  };
}
