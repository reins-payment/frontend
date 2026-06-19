"use client";

import { useEffect, useState } from "react";
import {
  useSignAndExecuteTransaction,
  useSuiClient,
} from "@mysten/dapp-kit";
import { toast } from "sonner";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  ExternalLink,
  Loader2,
  Play,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { reinsConfig } from "@/lib/config";
import { reinsApi, type AgentRunResult, type HealthInfo } from "@/lib/api";
import { buildRevokeMandateTx } from "@/lib/sui";
import {
  clearActiveMandate,
  isExpired,
  onActiveMandateChange,
  readActiveMandate,
  type ActiveMandate,
} from "@/lib/active-mandate";
import { formatUsdc, shortAddress } from "@/lib/format";

/**
 * Step 4 body — runs the full HTTP 402 → sponsor → execute → 200 OK flow.
 * Pulls the active mandate from localStorage so the user sees exactly what
 * the agent will spend, and forwards it to `/agent/run`.
 */
export function StepDemo({ health }: { health: HealthInfo | null }) {
  const client = useSuiClient();
  const { mutateAsync: signAndExecute, isPending: isRevoking } = useSignAndExecuteTransaction();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<AgentRunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<ActiveMandate | null>(null);

  useEffect(() => {
    const sync = () => setActive(readActiveMandate());
    sync();
    return onActiveMandateChange(sync);
  }, []);

  async function onRun() {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const res = await reinsApi.runAgent({
        mandateId: active?.mandateId,
        merchant: active?.merchant,
      });
      setResult(res);
      if (res.ok) toast.success("Agent flow completed");
      else toast.error("Agent flow finished with failure");
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      toast.error(msg);
    } finally {
      setRunning(false);
    }
  }

  async function onRevoke() {
    if (!active) return;
    if (!confirm("Revoke this mandate? Remaining escrow refunds to your wallet.")) return;
    const tx = buildRevokeMandateTx(active.mandateId);
    try {
      const result = await signAndExecute({ transaction: tx, chain: `sui:${reinsConfig.network}` });
      const block = await client.waitForTransaction({
        digest: result.digest,
        options: { showEffects: true },
      });
      if (block.effects?.status.status !== "success") {
        toast.error(`Revoke failed: ${block.effects?.status.error ?? "unknown"}`);
        return;
      }
      clearActiveMandate();
      toast.success("Mandate revoked");
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const expired = active ? isExpired(active) : false;
  const wired = !!health?.sponsor && !!health?.agent && !!(active?.mandateId || health?.mandateId);
  const runDisabled = running || !wired || expired;

  return (
    <div className="flex flex-col gap-5">
      <MandateContext active={active} health={health} expired={expired} />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
          {expired
            ? "Mandate expired"
            : wired
              ? "Click run to send an HTTP 402 → sponsored spend → 200 OK"
              : "Backend wiring incomplete"}
        </p>
        <div className="flex items-center gap-2">
          {active ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRevoke}
              disabled={isRevoking}
            >
              {isRevoking ? (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  Revoking…
                </>
              ) : (
                <>
                  <Trash2 className="size-3" />
                  Revoke
                </>
              )}
            </Button>
          ) : null}
          <Button type="button" onClick={onRun} disabled={runDisabled} size="lg">
            {running ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Running…
              </>
            ) : (
              <>
                <Play className="size-4" />
                Run demo
              </>
            )}
          </Button>
        </div>
      </div>

      {expired ? (
        <div className="flex items-start gap-2 border border-[var(--destructive)] bg-[var(--surface-2)] px-3 py-2">
          <AlertTriangle className="size-4 text-[var(--destructive)] mt-0.5 shrink-0" />
          <p className="font-mono text-xs text-[var(--destructive)] break-words">
            Active mandate expired{" "}
            {active ? `at ${new Date(active.expiryMs).toLocaleString()}` : ""}. Go back to step 3
            and create a fresh one.
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="flex items-start gap-2 border border-[var(--destructive)] bg-[var(--surface-2)] px-3 py-2">
          <AlertTriangle className="size-4 text-[var(--destructive)] mt-0.5 shrink-0" />
          <p className="font-mono text-xs text-[var(--destructive)] break-words">{error}</p>
        </div>
      ) : null}

      {result ? <Timeline result={result} /> : null}
    </div>
  );
}

function MandateContext({
  active,
  health,
  expired,
}: {
  active: ActiveMandate | null;
  health: HealthInfo | null;
  expired: boolean;
}) {
  const mandateId = active?.mandateId ?? health?.mandateId ?? null;
  const source = active ? (expired ? "ui · expired" : "ui") : "env";

  return (
    <div className="border border-[var(--border-strong)] bg-[var(--surface-2)]">
      <div className="border-b border-[var(--border)] px-4 py-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
          About to spend
        </span>
        <span
          className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]"
          data-source={source}
        >
          {source}
        </span>
      </div>
      <dl className="grid grid-cols-1 gap-y-2 px-4 py-3 font-mono text-xs sm:grid-cols-[7rem_1fr]">
        <Row k="amount">
          {health
            ? `${formatUsdc(health.price.toString())} USDC (${health.price} base)`
            : "—"}
        </Row>
        <Row k="merchant">{shortAddress(active?.merchant ?? health?.sponsor, 12, 8)}</Row>
        <Row k="agent">{shortAddress(health?.agent, 12, 8)}</Row>
        <Row k="mandate">
          {mandateId ? shortAddress(mandateId, 12, 8) : "—"}
        </Row>
        {active ? (
          <Row k="cap remaining">
            {formatUsdc((BigInt(active.capTotal) - 0n).toString())} USDC (cap){" "}
            <span className="text-[var(--muted)]">·</span>{" "}
            {formatUsdc(active.perCallCap)} per call
          </Row>
        ) : null}
        {active ? (
          <Row k="expires">
            {new Date(active.expiryMs).toLocaleString()}
          </Row>
        ) : null}
      </dl>
    </div>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-[var(--muted)] uppercase tracking-wider text-[10px] pt-0.5">
        {k}
      </dt>
      <dd className="text-[var(--foreground)] break-all">{children}</dd>
    </>
  );
}

function Timeline({ result }: { result: AgentRunResult }) {
  return (
    <div className="border border-[var(--border-strong)] bg-[var(--surface-2)] p-4">
      <div className="mb-3 flex items-center gap-2">
        {result.ok ? (
          <Check className="size-4 text-[var(--accent)]" />
        ) : (
          <AlertTriangle className="size-4 text-[var(--destructive)]" />
        )}
        <h4 className="font-sans text-sm font-bold uppercase tracking-wider">
          {result.ok ? "Flow complete" : "Flow failed"}
        </h4>
        {result.digest ? (
          <a
            href={
              result.explorer ??
              `https://suiscan.xyz/${reinsConfig.network}/tx/${result.digest}`
            }
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent)] hover:underline"
          >
            {result.digest.slice(0, 10)}…
            <ExternalLink className="size-3" />
          </a>
        ) : null}
      </div>

      <ol className="flex flex-col gap-2">
        {result.timeline.map((step, i) => (
          <li
            key={i}
            className="flex flex-col gap-1 border-l-2 border-[var(--border-strong)] pl-3"
          >
            <div className="flex items-center gap-2 font-mono text-xs">
              <ChevronRight className="size-3 text-[var(--accent)]" />
              <span className="text-[var(--foreground)] font-bold">{step.step}</span>
              <span className="text-[var(--muted)]">— {step.status}</span>
            </div>
            {step.detail !== undefined ? (
              <pre className="ml-5 overflow-x-auto bg-[var(--background)] px-3 py-2 font-mono text-[11px] text-[var(--muted-strong)] border border-[var(--border)]">
                {prettyJson(step.detail)}
              </pre>
            ) : null}
          </li>
        ))}
      </ol>

      {result.data ? (
        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] mb-2">
            Unlocked premium data
          </p>
          <pre className="overflow-x-auto bg-[var(--background)] px-3 py-2 font-mono text-[11px] text-[var(--foreground)] border border-[var(--border-strong)]">
            {prettyJson(result.data)}
          </pre>
        </div>
      ) : null}
    </div>
  );
}

function prettyJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
