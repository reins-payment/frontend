import { Logo } from "@/components/shared/logo";

/**
 * Minimal landing footer — wordmark + small meta strip. No CTA here; the
 * StackAndCta section above carries the conversion weight.
 */
export function SiteFooter() {
  return (
    <footer className="bg-[var(--background)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
            On-chain spending mandates for AI agents.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">
          <span>Sui testnet · Hackathon</span>
          <span>© {new Date().getFullYear()} REINS</span>
        </div>
      </div>
    </footer>
  );
}
