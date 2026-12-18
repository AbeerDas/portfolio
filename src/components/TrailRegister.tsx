import { Check, PenLine } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Remembers in this browser that the visitor already signed, so one person adds one.
const VISITED_KEY = "abeer-visited";

function countFrom(body: unknown) {
  return typeof body === "object" && body !== null && "count" in body && typeof body.count === "number"
    ? body.count
    : null;
}

// The logbook hikers sign at a summit. Signing it adds one to the site's visitor count.
export default function TrailRegister({ className }: { className?: string }) {
  const [count, setCount] = useState<number | null>(null);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    try {
      setSigned(window.localStorage.getItem(VISITED_KEY) === "1");
    } catch {
      // Storage blocked, as in some private windows. The visitor can still sign.
    }
    const controller = new AbortController();
    async function loadCount() {
      try {
        const response = await fetch("/api/visits", { signal: controller.signal });
        if (response.ok) setCount(countFrom(await response.json()));
      } catch {
        // Counter unreachable. The button still shows, just without a number.
      }
    }
    void loadCount();
    return () => controller.abort();
  }, []);

  async function sign() {
    if (signed) return;
    setSigned(true);
    try {
      window.localStorage.setItem(VISITED_KEY, "1");
    } catch {
      // Storage blocked. The count still goes up for this click.
    }
    try {
      const response = await fetch("/api/visits", { method: "POST" });
      if (response.ok) setCount(countFrom(await response.json()));
    } catch {
      // Counter unreachable. The thank-you still shows.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void sign()}
      disabled={signed}
      className={cn(
        "group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors",
        signed ? "text-foreground/70" : "text-foreground/55 hover:text-foreground",
        className,
      )}
    >
      {signed ? <Check className="h-3.5 w-3.5 text-primary" /> : <PenLine className="h-3.5 w-3.5" />}
      {signed ? "You signed the register" : "Sign the trail register"}
      {count !== null && <span className="tabular-nums text-secondary">{count}</span>}
    </button>
  );
}
