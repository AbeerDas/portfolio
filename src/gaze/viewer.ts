// One full-screen viewer for photo prints and project figures. Drag to inspect
// small diagram labels without introducing a nested scrolling region.
export function createViewer(
  root: HTMLElement,
  signal: AbortSignal,
  turn: (el: HTMLElement, dir: number) => void,
) {
  const dialog = root.querySelector<HTMLDialogElement>("dialog")!;
  const area = dialog.querySelector<HTMLElement>(".g-zoom-area")!;
  const frame = area.querySelector("span")!;
  const image = frame.querySelector("img")!;
  const framing = dialog.querySelector<HTMLButtonElement>("[data-frame]")!;
  const caption = dialog.querySelector("figcaption span")!;
  const zoom = dialog.querySelector<HTMLButtonElement>("[data-zoom]")!;
  const close = dialog.querySelector<HTMLButtonElement>("[data-close]")!;
  let files: HTMLImageElement[] = [];
  let index = 0;
  let scale = 1,
    x = 0,
    y = 0;
  let drag: { px: number; py: number; x: number; y: number } | undefined;
  function paint() {
    const box = area.getBoundingClientRect();
    const ratio = area.classList.contains("g-closeup")
      ? frame.offsetWidth / Math.max(1, frame.offsetHeight)
      : image.naturalWidth / Math.max(1, image.naturalHeight);
    const maxX = Math.max(
      0,
      (Math.min(box.width, box.height * ratio) * scale - box.width) / 2,
    );
    const maxY = Math.max(
      0,
      (Math.min(box.height, box.width / ratio) * scale - box.height) / 2,
    );
    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));
    frame.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    zoom.textContent =
      scale === 1 ? "Zoom in" : scale === 2 ? "Zoom to 4×" : "Reset zoom";
    zoom.setAttribute("aria-pressed", String(scale > 1));
    area.classList.toggle("is-zoomed", scale > 1);
  }
  function magnify(px = 0, py = 0) {
    const factor = scale === 4 ? 1 : scale * 2;
    x = factor === 1 ? 0 : ((x - px) * factor) / scale + px;
    y = factor === 1 ? 0 : ((y - py) * factor) / scale + py;
    scale = factor;
    paint();
  }
  // Share the figure’s framing with the viewer so opening a detail never
  // shrinks it back to a tiny control in a full application screenshot.
  function fit(detail: boolean) {
    area.classList.toggle("g-closeup", detail);
    framing.textContent = detail ? "Full image" : "Show detail";
    scale = 1;
    x = y = 0;
    drag = undefined;
    paint();
  }
  framing.addEventListener(
    "click",
    () => fit(!area.classList.contains("g-closeup")),
    { signal },
  );
  function show(at: number) {
    const direction = dialog.open && at < index ? -1 : 1;
    index = (at + files.length) % files.length;
    const original = files[index]!;
    image.src = original.src;
    image.alt = original.alt;
    caption.textContent =
      original.closest<HTMLElement>("[data-place]")?.dataset.place ??
      original.alt;
    if (!dialog.open) {
      dialog.showModal();
      close.focus({ preventScroll: true });
    }
    const crop = original.closest<HTMLElement>(".g-closeup");
    framing.hidden = !crop;
    area.style.cssText = crop?.style.cssText ?? "";
    fit(!!crop);
    turn(frame, direction);
  }
  zoom.addEventListener("click", () => magnify(), { signal });
  area.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = { px: e.clientX, py: e.clientY, x, y };
      area.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  area.addEventListener(
    "pointermove",
    (e) => {
      if (!drag || scale === 1 || !e.isPrimary) return;
      x = drag.x + e.clientX - drag.px;
      y = drag.y + e.clientY - drag.py;
      paint();
    },
    { signal },
  );
  area.addEventListener(
    "pointerup",
    (e) => {
      if (!drag || !e.isPrimary) return;
      const moved = Math.hypot(e.clientX - drag.px, e.clientY - drag.py);
      drag = undefined;
      if (moved < 6) {
        const rect = area.getBoundingClientRect();
        magnify(
          e.clientX - rect.left - rect.width / 2,
          e.clientY - rect.top - rect.height / 2,
        );
      }
    },
    { signal },
  );
  area.addEventListener(
    "pointercancel",
    () => {
      drag = undefined;
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (dialog.open) paint();
    },
    { signal },
  );
  for (const btn of root.querySelectorAll<HTMLElement>("[data-figure]")) {
    btn.addEventListener(
      "click",
      () => {
        const id = btn.closest<HTMLElement>("[data-art]")!.dataset.art;
        files = Array.from(
          root.querySelectorAll<HTMLImageElement>(
            '.g-reader-art[data-art="' + id + '"] img',
          ),
        );
        dialog.setAttribute("aria-label", "Case study figures");
        dialog.dataset.kind = "art";
        show(Number(btn.dataset.figure));
      },
      { signal },
    );
  }
  return {
    photos(items: HTMLImageElement[], at: number) {
      files = items;
      dialog.setAttribute("aria-label", "Photograph");
      dialog.dataset.kind = "photos";
      show(at);
    },
    isFigure: () => dialog.dataset.kind === "art",
    zoomed: () => scale > 1,
    step: (direction: number) => show(index + direction),
  };
}
