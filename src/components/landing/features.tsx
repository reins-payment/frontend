import {
  CircleDollarSign,
  Filter,
  Clock,
  ShieldOff,
  Fuel,
  Plug,
} from "lucide-react";

const FEATURES = [
  {
    icon: CircleDollarSign,
    title: "Per-call & total caps",
    body:
      "Move enforces that no single spend exceeds per_call_cap, and the running total never crosses cap_total. No off-chain trust required.",
  },
  {
    icon: Filter,
    title: "Merchant allowlist",
    body:
      "The mandate stores a typed Vec<address>. Pay anyone outside that list and the on-chain assertion aborts the tx.",
  },
  {
    icon: Clock,
    title: "Clock-based expiry",
    body:
      "Every mandate carries a u64 expiry_ms. The Sui clock object is read on every spend — expired mandates fail loudly.",
  },
  {
    icon: ShieldOff,
    title: "Revocable, refundable",
    body:
      "Owner can revoke at any time. Unspent escrow returns to the owner. Mandate object is sealed and emits MandateRevoked.",
  },
  {
    icon: Fuel,
    title: "Sponsored gas",
    body:
      "Backend signs gas for the agent's spend tx (scoped to reins::mandate::spend). The agent literally cannot hold SUI.",
  },
  {
    icon: Plug,
    title: "HTTP 402 native",
    body:
      "Paid APIs reply with the W3C 402 status. The agent retries with ?receipt=<digest>, server verifies on-chain, returns 200.",
  },
];

/**
 * Six-card feature grid. Hard borders, icon-leading layout, terse copy.
 */
export function Features() {
  return (
    <section id="features" className="border-b border-[var(--border)]">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:px-10 sm:py-24">
        <header className="mb-12 flex flex-col gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
            Features
          </span>
          <h2 className="font-sans text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
            Six constraints
            <br />
            you can actually trust.
          </h2>
        </header>

        <ul className="grid grid-cols-1 gap-px bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className="flex flex-col gap-3 bg-[var(--surface)] px-6 py-7"
            >
              <f.icon className="size-5 text-[var(--accent)]" />
              <h3 className="font-sans text-lg font-bold tracking-tight">{f.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--muted-strong)]">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
