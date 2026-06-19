import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    n: "01",
    title: "Sign one tx, mint a Mandate",
    body:
      "You call reins::mandate::create_and_fund<USDC>. A shared Sui object is born holding escrowed USDC, an allowlist of merchants, a per-call cap, a total cap, and a clock-based expiry.",
    code: "tx.moveCall({\n  target: `${pkg}::mandate::create_and_fund`,\n  typeArguments: [USDC],\n  arguments: [agent, merchants, capTotal,\n              perCallCap, expiryMs, coin, clock],\n});",
  },
  {
    n: "02",
    title: "Agent calls a paid API, hits HTTP 402",
    body:
      "The agent has no USDC of its own. When it requests a premium endpoint, the server replies with HTTP 402 — Payment Required — declaring price, currency, and merchant.",
    code: "GET /paid\n→ 402 Payment Required\n{\n  \"price\": 100000,\n  \"currency\": \"USDC\",\n  \"merchant\": \"0xedb6…7fc1\"\n}",
  },
  {
    n: "03",
    title: "Sponsored spend → 200 OK",
    body:
      "Agent builds the spend PTB. Backend sponsors gas (agent holds no SUI), agent signs, transaction executes on-chain, mandate emits MandatePayment. Retry the API with the digest → 200.",
    code: "POST /sponsor   → tx bytes\n→ executeSponsoredTx({...})\n→ MandatePayment emitted\nGET /paid?receipt=0x… → 200",
  },
];

/**
 * How it works section. Three editorial cards arranged in a column with the
 * step number large on the left and a code snippet on the right, plus a small
 * accent arrow connecting consecutive steps.
 */
export function HowItWorks() {
  return (
    <section
      id="how"
      className="border-b border-[var(--border)]"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:px-10 sm:py-24">
        <header className="mb-12 flex flex-col gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
            How it works
          </span>
          <h2 className="font-sans text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
            Three on-chain
            <br />
            handoffs.
          </h2>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--muted-strong)]">
            A mandate is a capability — not a key. The agent signs spends with
            its own key, but only against the rules you wrote on-chain.
          </p>
        </header>

        <ol className="flex flex-col">
          {STEPS.map((step, i) => (
            <li key={step.n} className="border-t border-[var(--border)] py-10 first:border-t-0 first:pt-0">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[10rem_1fr_minmax(0,28rem)] lg:items-start">
                <div className="font-sans text-7xl font-black leading-none tracking-tighter text-[var(--accent)]">
                  {step.n}
                </div>
                <div className="flex flex-col gap-3">
                  <h3 className="font-sans text-2xl font-bold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-base leading-relaxed text-[var(--muted-strong)]">
                    {step.body}
                  </p>
                  {i < STEPS.length - 1 ? (
                    <span className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                      <ArrowRight className="size-3" />
                      then
                    </span>
                  ) : null}
                </div>
                <pre className="overflow-x-auto border-2 border-[var(--border-strong)] bg-[var(--surface)] px-4 py-4 font-mono text-[11px] leading-relaxed text-[var(--foreground)] shadow-brut-soft">
                  {step.code}
                </pre>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
