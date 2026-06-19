import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Logo } from "@/components/shared/logo";

/**
 * Landing-page header with anchor links into the marketing sections and a
 * strong "Launch app" CTA that routes to /app.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur supports-[backdrop-filter]:bg-[var(--background)]/75">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10">
        <Logo />
        <nav className="hidden items-center gap-7 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--muted-strong)] md:flex">
          <a href="#how" className="hover:text-[var(--foreground)]">How it works</a>
          <a href="#features" className="hover:text-[var(--foreground)]">Features</a>
          <a href="#stack" className="hover:text-[var(--foreground)]">Stack</a>
        </nav>
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 border-2 border-[var(--accent)] bg-[var(--accent)] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-foreground)] shadow-brut-sm transition-transform hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brut sm:px-4"
        >
          Launch app
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </header>
  );
}
