// Shared by the Next page and the portable HTML. Keep browser dependencies local.
export function activateGaze(root: HTMLElement) {
  const life = new AbortController(),
    { signal } = life;
  const select = <T extends HTMLElement = HTMLElement>(selector: string) => {
    const item = root.querySelector<T>(selector);
    if (!item) throw new Error("Missing Gaze element " + selector);
    return item;
  };
  const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const main = select("main"),
    mast = select(".g-mast"),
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

  // Hold the copperplate and lashes still relative to each other. Only the iris
  // is reprinted through the aperture, with a subtle independent breathing cycle.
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
    const dilation = 1.007 + 0.007 * Math.sin(0.98 * clock);
    iris.style.transform = `translate3d(${dx.toFixed(3)}%,${dy.toFixed(3)}%,0) scale(${dilation.toFixed(4)})`;
    frame = requestAnimationFrame(draw);
  }
  function syncGaze() {
    cancelAnimationFrame(frame);
    if (reduce.matches || current !== "home" || document.hidden) {
      iris.style.transform = "none";
      return;
    }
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

  function preview(item?: HTMLElement) {
    for (const group of groups) {
      const active = group === item;
      group.querySelector("a")!.setAttribute("aria-expanded", String(active));
      group.querySelector<HTMLElement>(".g-quick")!.hidden = !active;
    }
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
    return id === "projects" || id === "experience" ? "work" : id;
  }
  function chapter(id: string) {
    return views.get(viewFor(id))?.dataset.group ?? id;
  }
  function neighbor(direction: number) {
    if (current === "home") return direction > 0 ? sequence[0]! : "home";
    if (current === "contact")
      return direction > 0 ? "home" : sequence[sequence.length - 1]!;
    if (current === "onepass" || current === "archive") return "projects";
    if (current === "experience" || current === "projects") {
      return direction > 0
        ? sequence.find((id) => chapter(id) === current)!
        : "home";
    }
    return (
      sequence[sequence.indexOf(current) + direction] ??
      (direction < 0 ? "home" : "contact")
    );
  }
  function label(id: string) {
    return (
      views.get(id)?.dataset.sequence ??
      (
        {
          home: "Home",
          photos: "Photos",
          projects: "Projects",
          experience: "Experience",
          contact: "Contact",
        } as Record<string, string>
      )[id] ??
      id
    );
  }
  function link(el: HTMLAnchorElement, id: string, text = label(id)) {
    el.href = "#" + id;
    el.querySelector("span")!.textContent = text;
  }
  // Use a continuous native scroll surface for the short pieces. The index
  // and each full-length article get their own reading surface instead.
  const stories = ["home", ...sequence, "contact"];
  const sheets = stories.map((id) => views.get(id)!);
  const summary = select<HTMLAnchorElement>("[data-summary]");
  let scrolling = 0;
  let storyOffset = 0;

  function returnView() {
    const parent = views.get(current)?.dataset.parent;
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
    if (root.dataset.mode === "reader") {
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
        ? current === "projects"
          ? "Project summaries"
          : "Explore roles"
        : label(dest),
    );
    const siblings = sequence.filter((id) => chapter(id) === section);
    const index = siblings.indexOf(current);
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
    controls.hidden = id === "home" || root.dataset.mode === "reader";
    if (!mast.hidden) nav();
    syncGaze();
  }

  function showImage(index: number, fromURL = false) {
    photoIndex = (index + prints.length) % prints.length;
    const frame = album[photoIndex]!,
      photo = prints[photoIndex]!;
    const img = select<HTMLImageElement>(".g-lightbox img");
    img.src = photo.getAttribute("src")!;
    img.alt = photo.alt;
    select(".g-lightbox figcaption span").textContent =
      frame.dataset.place ?? photo.alt;
    if (!fromURL) address(frame.hash.slice(1), dialog.open);
    if (!dialog.open) {
      dialog.showModal();
      select("[data-close]").focus({ preventScroll: true });
    }
  }
  function closeImage() {
    dialog.close();
    address(current, true);
  }

  function updateReadingPosition() {
    scrolling = 0;
    if (dialog.open || !main.clientHeight) return;
    if (root.dataset.mode === "reader") {
      const view = views.get(current)!;
      const headings = Array.from(
        view.querySelectorAll<HTMLElement>("section"),
      );
      const threshold =
        main.getBoundingClientRect().top + main.clientHeight * 0.31;
      let active = 0;
      headings.forEach((h, i) => {
        if (h.getBoundingClientRect().top <= threshold) active = i;
      });
      if (main.scrollHeight - main.clientHeight - main.scrollTop < 3)
        active = headings.length - 1;
      view.querySelectorAll("[data-chapter]").forEach((button, i) => {
        if (i === active) button.setAttribute("aria-current", "location");
        else button.removeAttribute("aria-current");
      });
      return;
    }
    if (root.dataset.mode !== "stories") return;
    const middle = main.scrollTop + main.clientHeight / 2;
    const visible = sheets.find(
      (el) => el.offsetTop + el.offsetHeight > middle,
    );
    if (!visible) return;
    storyOffset = (main.scrollTop - visible.offsetTop) / visible.offsetHeight;
    const id = visible.dataset.view;
    if (!id || current === id) return;
    preview();
    publish(id);
    address(id, true);
  }
  function syncReadingPosition() {
    if (!scrolling) scrolling = requestAnimationFrame(updateReadingPosition);
  }
  main.addEventListener("scroll", syncReadingPosition, {
    signal,
    passive: true,
  });
  // Preserve the same part of the active story across rotation or a viewport resize.
  function keepStoryPosition() {
    if (root.dataset.mode === "stories") {
      const view = views.get(current)!;
      main.scrollTop = view.offsetTop + storyOffset * view.offsetHeight;
    }
    syncReadingPosition();
  }
  window.addEventListener("resize", keepStoryPosition, {
    signal,
    passive: true,
  });

  function route(
    request: string,
    mode: "push" | "replace" | "url" = "push",
    focus = true,
  ) {
    preview();
    const photo = album.findIndex((el) => el.hash === "#" + request);
    if (photo >= 0) {
      if (chapter(current) !== "photos") {
        const page = album[photo]!.closest<HTMLElement>("[data-view]")!;
        route(page.dataset.view!, "url", false);
      }
      showImage(photo, mode === "url");
      return;
    }
    if (dialog.open) dialog.close();
    let id = request === "work" || request === "cases" ? "projects" : request;
    if (!views.has(viewFor(id))) id = "home";
    const view = views.get(viewFor(id))!;
    const inFlow = stories.includes(id);
    root.dataset.mode = inFlow
      ? "stories"
      : view.dataset.parent
        ? "reader"
        : "index";
    views.forEach((el, key) => {
      const hidden = inFlow ? !stories.includes(key) : el !== view;
      if (el.hidden !== hidden) el.hidden = hidden;
    });
    if (mode !== "url") address(id, mode === "replace");
    publish(id);
    storyOffset = 0;
    main.scrollTop = inFlow ? view.offsetTop : 0;
    if (view.dataset.parent) updateReadingPosition();
    if (focus) {
      const title = view.querySelector<HTMLElement>(
        viewFor(id) === "work" ? "#" + id + " h2" : "h1,h2",
      );
      title?.focus({ preventScroll: true });
    }
  }
  function step(direction: number) {
    if (dialog.open) {
      showImage(photoIndex + direction);
      return;
    }
    const dest = neighbor(direction);
    if (dest === current) return;
    const i = stories.indexOf(current),
      j = stories.indexOf(dest);
    if (
      !reduce.matches &&
      i >= 0 &&
      j >= 0 &&
      Math.abs(i - j) === 1 &&
      main.clientHeight
    ) {
      main.scrollTo({ top: sheets[j]!.offsetTop, behavior: "smooth" });
    } else route(dest, i <= 0 ? "push" : "replace");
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
        if (anchor === next) {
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
      if (!dialog.open && root.dataset.mode === "reader") return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        if (!event.repeat) step(event.key === "ArrowRight" ? 1 : -1);
      }
    },
    { signal },
  );

  // Touchscreen paging is confined to the enlarged photograph. Elsewhere,
  // the browser owns the wheel, touch inertia, and vertical keyboard scroll.
  let touch: Touch | undefined;
  dialog.addEventListener(
    "touchstart",
    (event) => {
      touch = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { passive: true, signal },
  );
  dialog.addEventListener(
    "touchend",
    (event) => {
      const end = event.changedTouches[0];
      if (!touch || !end || event.touches.length) return;
      const dx = touch.clientX - end.clientX,
        dy = touch.clientY - end.clientY;
      touch = undefined;
      if (Math.abs(dx) > Math.max(42, 1.35 * Math.abs(dy))) step(Math.sign(dx));
    },
    { passive: true, signal },
  );

  all("[data-chapter]").forEach((button) => {
    button.addEventListener(
      "click",
      () => {
        const chapter = select("#" + button.getAttribute("aria-controls"));
        const top =
          main.scrollTop +
          chapter.getBoundingClientRect().top -
          main.getBoundingClientRect().top -
          mast.offsetHeight -
          24;
        main.scrollTo({ top, behavior: reduce.matches ? "instant" : "smooth" });
        chapter.focus({ preventScroll: true });
      },
      { signal },
    );
  });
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

  function pause(kind: string) {
    all("[data-pause]").forEach((el) =>
      el.setAttribute("aria-pressed", String(el.dataset.pause === kind)),
    );
    all("[data-answer]").forEach(
      (el) => (el.hidden = el.dataset.answer !== kind),
    );
    root
      .querySelectorAll<SVGGElement>("[data-branch]")
      .forEach((el) =>
        el.classList.toggle("g-path", el.dataset.branch === kind),
      );
  }
  all("[data-pause]").forEach((el) =>
    el.addEventListener("click", () => pause(el.dataset.pause ?? "0"), {
      signal,
    }),
  );
  pause("0");

  const candle = select("[data-candle]");
  candle.addEventListener(
    "click",
    () => {
      const lit = root.classList.toggle("g-lit");
      candle.setAttribute("aria-pressed", String(lit));
      candle.title = lit ? "Blow out the candle" : "Light the candle";
      candle.setAttribute("aria-label", candle.title);
    },
    { signal },
  );

  route(location.hash.slice(1) || "home", "url", false);
  return () => {
    life.abort();
    cancelAnimationFrame(scrolling);
    cancelAnimationFrame(frame);
    iris.remove();
    if (dialog.open) dialog.close();
    preview();
  };
}
