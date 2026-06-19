import Link from "next/link";
import { ArrowRight, Code2 } from "lucide-react";

/**
 * Hero section. Editorial-brutalist headline, dual CTA, and a stacked
 * "diagram" visual on the right showing the three on-chain handoffs.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--border)]">
      <div aria-hidden className="absolute inset-0 bg-grid bg-grid-fade opacity-30" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-72 glow-accent" />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 pb-20 pt-20 sm:px-10 sm:pt-24 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pb-28">
        <div className="flex flex-col gap-7">
          <h1
            className="font-sans text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl animate-rise"
            style={{ animationDelay: "120ms" }}
          >
            Give an AI agent
            <br />
            a debit card —
            <br />
            <span className="text-[var(--accent)]">with on-chain reins.</span>
          </h1>

          <p
            className="max-w-2xl text-base leading-relaxed text-[var(--muted-strong)] sm:text-lg animate-rise"
            style={{ animationDelay: "220ms" }}
          >
            REINS is a Sui Move mandate that lets one agent spend{" "}
            <span className="text-[var(--foreground)]">capped</span>,{" "}
            <span className="text-[var(--foreground)]">allowlisted</span>,{" "}
            <span className="text-[var(--foreground)]">revocable</span> USDC on your behalf —
            served through an HTTP 402 paywall and sponsored gas, so the agent never
            holds your keys or a single SUI.
          </p>

          <div
            className="flex flex-wrap items-center gap-3 animate-rise"
            style={{ animationDelay: "320ms" }}
          >
            <Link
              href="/app"
              className="group inline-flex items-center gap-2 border-2 border-[var(--accent)] bg-[var(--accent)] px-5 py-3 font-mono text-sm font-bold uppercase tracking-[0.12em] text-[var(--accent-foreground)] shadow-brut transition-transform hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brut-lg"
            >
              Launch the demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how"
              className="inline-flex items-center gap-2 border-2 border-[var(--border-strong)] bg-transparent px-5 py-3 font-mono text-sm font-bold uppercase tracking-[0.12em] text-[var(--foreground)] hover:border-[var(--foreground)]"
            >
              How it works
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-2 py-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <Code2 className="size-3.5" />
              View source
            </a>
          </div>

          <dl
            className="grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-6 animate-rise"
            style={{ animationDelay: "420ms" }}
          >
            <Stat k="Caps" v="Per-call + total" />
            <Stat k="Gas" v="Sponsored" />
            <Stat k="Token" v="Mock USDC" />
          </dl>
        </div>

        <FlowVisual />
      </div>
    </section>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">
        {k}
      </dt>
      <dd className="font-mono text-sm font-bold text-[var(--foreground)]">{v}</dd>
    </div>
  );
}

/** Stacked card visual showing 402 → sponsor → 200 OK handoff. */
function FlowVisual() {
  return (
    <div
      className="relative isolate hidden lg:block animate-rise"
      style={{ animationDelay: "260ms" }}
    >
      <div className="absolute -inset-4 -z-10 bg-grid opacity-50" />

      <div className="flex flex-col gap-3">
        <FlowStep
          n="01"
          status="402 Payment Required"
          method="GET /paid"
          accent
          delay="360ms"
        />
        <FlowStep
          n="02"
          status="Mandate · 0x73ad…3f"
          method="reins::mandate::spend"
          delay="460ms"
        />
        <FlowStep
          n="03"
          status="200 OK"
          method="GET /paid?receipt=…"
          accent
          delay="560ms"
        />
      </div>
    </div>
  );
}

function FlowStep({
  n,
  method,
  status,
  accent,
  delay,
}: {
  n: string;
  method: string;
  status: string;
  accent?: boolean;
  delay: string;
}) {
  return (
    <div
      className="border-2 border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 shadow-brut-soft animate-rise"
      style={{ animationDelay: delay }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">
          step {n}
        </span>
        <span
          className={
            accent
              ? "font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]"
              : "font-mono text-[11px] uppercase tracking-wider text-[var(--muted-strong)]"
          }
        >
          {status}
        </span>
      </div>
      <div className="mt-1 font-mono text-sm text-[var(--foreground)] break-all">{method}</div>
    </div>
  );
}
