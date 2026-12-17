// The Next page and the portable HTML share this controller. Keep it self-contained.
export function activateGaze(root: HTMLElement) {
  const life = new AbortController();
  const { signal } = life;
  const select = <T extends HTMLElement = HTMLElement>(selector: string) => {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error("Missing Gaze element " + selector);
    return el;
  };
  const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const primary = select(".g-primary");
  const dialog = select<HTMLDialogElement>(".g-dialog");
  const close = select<HTMLButtonElement>("[data-close]");
  const album = all<HTMLImageElement>(".g-prints img");
  const entries = all("[data-entry]");
  const lightbox = select(".g-lightbox");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 900px)");
  let priorHash = "";
  let currentPhoto = 0;
  let coarse = false;

  // Anchor the flyout to the entire row so moving down into it never crosses a gap.
  const items = all("[data-nav]");
  function preview(item?: HTMLElement) {
    for (const group of items) {
      const active = item === group;
      group
        .querySelector(".g-navlink")
        ?.setAttribute("aria-expanded", String(active));
      const box = group.querySelector<HTMLElement>(".g-quick");
      if (box) box.hidden = !active;
    }
  }
  all("[data-thumb]").forEach((el) => {
    const path = album[Number(el.dataset.thumb)]?.getAttribute("src");
    if (path) el.style.backgroundImage = `url("${path}")`;
  });
  for (const item of items) {
    item.addEventListener(
      "pointerenter",
      (e) => {
        coarse = e.pointerType === "touch";
        if (!coarse) preview(item);
      },
      { signal },
    );
    item.addEventListener(
      "focusin",
      () => {
        if (!coarse) preview(item);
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
  function scrollToSection(section: string, instant = false) {
    const column = section === "experience" || section === "projects";
    const target = column && !narrow.matches ? "work" : section;
    const el = document.getElementById(target);
    if (!el || !root.contains(el)) return;
    root.dataset.active = section;
    all("[data-jump]").forEach((a) => {
      if (a.dataset.jump === section)
        a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    // Both columns share a desktop page, but keyboard focus belongs on the chosen column.
    const columnEl = column ? document.getElementById(section) : el;
    const heading = columnEl?.querySelector<HTMLElement>("h1,h2") ?? el;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    el.scrollIntoView({
      behavior: instant || reduced.matches ? "instant" : "smooth",
      block: "start",
    });
  }
  function address(hash: string, replace: boolean) {
    try {
      if (location.hash === hash) return;
      // A local file or a restricted preview can disallow history changes.
      history[replace ? "replaceState" : "pushState"](
        history.state,
        "",
        hash || "#home",
      );
    } catch {
      /* Navigation still works without a URL change. */
    }
  }
  function hide() {
    if (dialog.open) dialog.close();
    preview();
  }
  function dismiss() {
    hide();
    address(priorHash, true);
  }
  function showPhoto(index: number) {
    currentPhoto = (index + album.length) % album.length;
    const original = album[currentPhoto];
    if (!original) return;
    const photo = select<HTMLImageElement>(".g-lightbox img");
    photo.src = original.getAttribute("src") ?? "";
    photo.alt = original.alt;
    const caption = original.nextElementSibling?.textContent ?? "";
    select(".g-lightbox figcaption span").textContent =
      `${caption}   ·   ${currentPhoto + 1} / ${album.length}`;
    dialog.setAttribute("aria-label", caption);
  }
  function step(n: number) {
    showPhoto(currentPhoto + n);
    address("#photo-" + (currentPhoto + 1), true);
  }
  function route(id: string, fromURL = false) {
    const photoMatch = /^photo-(\d+)$/.exec(id);
    const entry = entries.find(
      (el) => el.dataset.entry === (photoMatch ? "photo" : id),
    );
    const wasOpen = dialog.open;
    if (entry) {
      if (!wasOpen) priorHash = fromURL ? "" : location.hash;
      if (!fromURL) address("#" + id, wasOpen);
      entries.forEach((el) => (el.hidden = el !== entry));
      dialog.setAttribute(
        "aria-label",
        entry.querySelector("h2")?.textContent ?? "Photograph",
      );
      if (photoMatch) showPhoto(Number(photoMatch[1]) - 1);
      if (!wasOpen) dialog.showModal();
      dialog.scrollTop = 0;
      close.focus({ preventScroll: true });
    } else {
      hide();
      if (!fromURL) address("#" + id, wasOpen);
      scrollToSection(id, fromURL);
    }
    preview();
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
        route(anchor.hash.slice(1));
      }
    },
    { signal },
  );
  close.addEventListener("click", dismiss, { signal });
  dialog.addEventListener(
    "cancel",
    (e) => {
      e.preventDefault();
      dismiss();
    },
    { signal },
  );
  window.addEventListener(
    "popstate",
    () => {
      if (dialog.open && location.hash === priorHash) {
        hide();
        return;
      }
      route(location.hash.slice(1) || "home", true);
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Tab") coarse = false;
      if (!dialog.open && e.key === "Escape") {
        const active = primary.querySelector<HTMLAnchorElement>(
          '[aria-expanded="true"]',
        );
        active?.focus({ preventScroll: true });
        preview();
      }
      if (!dialog.open || lightbox.hidden || e.ctrlKey || e.altKey || e.metaKey)
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    },
    { signal },
  );
  all("[data-step]").forEach((el) =>
    el.addEventListener("click", () => step(Number(el.dataset.step)), {
      signal,
    }),
  );
  let touch: Touch | undefined;
  lightbox.addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches[0];
    },
    { passive: true, signal },
  );
  lightbox.addEventListener(
    "touchend",
    (e) => {
      const end = e.changedTouches[0];
      if (!end || !touch) return;
      const dx = touch.clientX - end.clientX;
      if (Math.abs(dx) > Math.max(40, Math.abs(touch.clientY - end.clientY)))
        step(Math.sign(dx));
      touch = undefined;
    },
    { passive: true, signal },
  );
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
  if (location.hash) route(location.hash.slice(1), true);
  return () => {
    life.abort();
    hide();
  };
}
