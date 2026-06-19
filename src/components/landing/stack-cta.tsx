import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STACK = [
  { label: "Sui Move", role: "On-chain mandate" },
  { label: "Next.js 16", role: "Frontend" },
  { label: "Fastify", role: "Sponsor + paid API" },
  { label: "@mysten/dapp-kit", role: "Wallet client" },
  { label: "Tailwind v4", role: "Styling" },
  { label: "HTTP 402", role: "Paywall" },
];

/** Two-column section: tech stack list + bold final CTA card. */
export function StackAndCta() {
  return (
    <section id="stack" className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
            Stack
          </span>
          <h2 className="font-sans text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
            Boring tech, in
            <br />
            interesting places.
          </h2>
          <ul className="mt-2 grid grid-cols-1 gap-px bg-[var(--border)] sm:grid-cols-2">
            {STACK.map((s) => (
              <li
                key={s.label}
                className="flex items-baseline justify-between gap-3 bg-[var(--surface)] px-4 py-3"
              >
                <span className="font-mono text-sm font-bold text-[var(--foreground)]">
                  {s.label}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  {s.role}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <aside className="relative isolate flex flex-col gap-6 border-2 border-[var(--accent)] bg-[var(--background)] p-8 shadow-brut-lg">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
            Ready?
          </span>
          <h3 className="font-sans text-3xl font-black leading-[1.05] tracking-tight sm:text-4xl">
            Hand the agent
            <br />
            its reins.
          </h3>
          <p className="text-sm leading-relaxed text-[var(--muted-strong)]">
            Four steps — connect, fund, mandate, run. The whole loop happens on
            Sui testnet against a real Move package. No fake screens.
          </p>
          <Link
            href="/app"
            className="group mt-auto inline-flex w-fit items-center gap-2 border-2 border-[var(--foreground)] bg-[var(--foreground)] px-5 py-3 font-mono text-sm font-bold uppercase tracking-[0.12em] text-[var(--background)] transition-transform hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-brut"
          >
            Launch the demo
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
