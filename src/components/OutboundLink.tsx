import { ArrowUpRight } from "lucide-react";

// Opens another site in a new tab, with an arrow so it reads as leaving the page.
export function OutboundLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="whitespace-nowrap text-secondary transition-colors hover:text-foreground"
    >
      {children}
      <ArrowUpRight aria-hidden className="ml-0.5 inline-block h-[0.8em] w-[0.8em] align-baseline" />
    </a>
  );
}
