import Link from "next/link";

/**
 * Wordmark with the chunky brutalist accent square. Used in both the landing
 * header and the app shell header. `href` defaults to root so the same logo
 * navigates home from anywhere.
 */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-baseline gap-2 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
    >
      <span
        aria-hidden
        className="relative inline-block size-3 translate-y-[1px] bg-[var(--accent)] transition-transform group-hover:rotate-45"
      />
      <span className="font-sans text-xl font-black tracking-tight">REINS</span>
    </Link>
  );
}
