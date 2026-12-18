import { ArrowUpRight, CornerDownLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// A canned reply, picked when a question contains one of its words. Pointing it at a ridge stop sends the hiker
// there, and a link gives the reader somewhere to go next.
export type Answer = {
  words: string[];
  reply: string;
  stop?: string;
  link?: { href: string; label: string };
  // Lights up the projects and case studies along the bottom of the page.
  pointsAtSideTrails?: boolean;
};

// How many milliseconds each character of a reply takes to appear, so it reads like it's coming over a radio.
const TYPE_MS = 14;

// The reply whose words show up most often in the question, or none when nothing matches.
function bestAnswer(question: string, answers: Answer[]) {
  const words = question.toLowerCase().match(/[a-z0-9ʻ']+/g) ?? [];
  let best: { answer: Answer; hits: number } | null = null;
  for (const answer of answers) {
    const hits = answer.words.filter((word) =>
      word.includes(" ") ? question.toLowerCase().includes(word) : words.some((w) => w === word || w.startsWith(word)),
    ).length;
    if (hits > 0 && (!best || hits > best.hits)) best = { answer, hits };
  }
  return best?.answer ?? null;
}

// A box visitors type questions into. The reply types itself out underneath and can send the ridge's hiker to the
// stop it talks about. A question with no reply offers to send it to Abeer instead.
export default function AskBox({
  answers,
  suggestions,
  onStop,
  onAsked,
  onUnanswered,
  className,
}: {
  answers: Answer[];
  suggestions: string[];
  onStop: (id: string) => void;
  // Hears every reply given, or null when no reply matched.
  onAsked: (answer: Answer | null) => void;
  onUnanswered: (question: string) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<{ question: string; answer: Answer | null; at: number } | null>(null);
  const [shown, setShown] = useState(0);

  const reply = asked ? asked.answer?.reply ?? "I don't have an answer saved for that one." : "";

  useEffect(() => {
    if (!asked) return;
    setShown(0);
    const timer = window.setInterval(() => {
      setShown((count) => {
        if (count >= reply.length) {
          window.clearInterval(timer);
          return count;
        }
        return count + 1;
      });
    }, TYPE_MS);
    return () => window.clearInterval(timer);
  }, [asked, reply]);

  // Pressing slash anywhere on the page jumps into the box, as on most search fields.
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const answer = bestAnswer(trimmed, answers);
    setAsked({ question: trimmed, answer, at: Date.now() });
    setQuestion("");
    onAsked(answer);
    if (answer?.stop) onStop(answer.stop);
  }

  const done = asked !== null && shown >= reply.length;

  return (
    <div className={cn("font-mono", className)}>
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          Radio · ask me anything
        </span>
        <span className="max-md:hidden">press /</span>
      </div>

      <form
        className="group mt-3 flex items-center gap-2 border-b border-foreground/25 pb-2 transition-colors focus-within:border-foreground/70"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <span aria-hidden className="text-primary">
          &gt;
        </span>
        <input
          ref={inputRef}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          aria-label="Ask Abeer a question"
          placeholder="what are you working on?"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground caret-primary outline-none placeholder:text-foreground/30"
        />
        <button
          type="submit"
          aria-label="Ask"
          className="text-foreground/40 transition-colors hover:text-foreground group-focus-within:text-foreground/80"
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
        </button>
      </form>

      <div aria-live="polite" className="mt-3 min-h-[5.5rem] text-[13px] leading-relaxed">
        {asked ? (
          <>
            <p className="truncate text-[11px] text-muted-foreground">&ldquo;{asked.question}&rdquo;</p>
            <p className="mt-1 font-sans text-[14px] leading-snug text-foreground/90">
              {reply.slice(0, shown)}
              {!done && <span className="ml-px inline-block h-[1em] w-[0.5em] translate-y-[2px] animate-caret bg-primary/80" />}
            </p>
            {done && asked.answer?.link && (
              <a
                href={asked.answer.link.href}
                target={asked.answer.link.href.startsWith("/") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-0.5 text-[12px] text-secondary transition-colors hover:text-foreground"
              >
                {asked.answer.link.label}
                <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
              </a>
            )}
            {done && !asked.answer && (
              <button
                type="button"
                onClick={() => onUnanswered(asked.question)}
                className="mt-1.5 text-[12px] text-secondary underline decoration-secondary/40 underline-offset-4 transition-colors hover:text-foreground"
              >
                Send it to me and I&apos;ll answer myself
              </button>
            )}
          </>
        ) : (
          <ul className="space-y-1 text-[12px]">
            {suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => ask(suggestion)}
                  className="text-left text-foreground/45 transition-colors hover:text-foreground"
                >
                  <span className="text-foreground/25">try </span>
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
