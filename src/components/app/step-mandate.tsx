"use client";

import { useEffect, useState } from "react";
import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
} from "@mysten/dapp-kit";
import { toast } from "sonner";
import { AlertTriangle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { reinsConfig } from "@/lib/config";
import {
  buildCreateMandateTx,
  extractMandateCreated,
  parseMerchants,
  validateMandateInputs,
} from "@/lib/sui";
import { writeActiveMandate } from "@/lib/active-mandate";
import { reinsApi } from "@/lib/api";
import { findPreset, type PresetId } from "@/lib/mandate-presets";
import { PresetPicker } from "./preset-picker";
import { Disclosure } from "./disclosure";

interface FormState {
  agent: string;
  merchants: string;
  capTotal: string;
  perCallCap: string;
  expiryHours: string;
  funding: string;
}

/**
 * Step 3 body — create a mandate. The user picks a preset (Demo/Daily/Weekly)
 * and clicks Create. Agent + merchants are pre-filled from /health and tucked
 * behind an "Advanced" disclosure so the primary flow is one click.
 */
export function StepMandate({ onCreated }: { onCreated?: () => void }) {
  const account = useCurrentAccount();
  const client = useSuiClient();
  const { mutateAsync: signAndExecute, isPending } = useSignAndExecuteTransaction();

  const initial = findPreset("demo");
  const [presetId, setPresetId] = useState<PresetId>("demo");
  const [form, setForm] = useState<FormState>({
    agent: "",
    merchants: "",
    capTotal: initial.capTotal,
    perCallCap: initial.perCallCap,
    expiryHours: initial.expiryHours,
    funding: initial.funding,
  });
  const [error, setError] = useState<string | null>(null);

  // Pre-fill agent + merchants from backend /health so the user doesn't have
  // to chase Sui addresses. Skip any field the user has already typed into.
  useEffect(() => {
    let cancelled = false;
    reinsApi
      .health()
      .then((h) => {
        if (cancelled) return;
        setForm((prev) => ({
          ...prev,
          agent: prev.agent || h.agent || prev.agent,
          merchants: prev.merchants || h.merchant || prev.merchants,
        }));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  function selectPreset(id: PresetId) {
    setPresetId(id);
    if (id === "custom") return; // keep current values for manual editing
    const p = findPreset(id);
    setForm((prev) => ({
      ...prev,
      capTotal: p.capTotal,
      perCallCap: p.perCallCap,
      expiryHours: p.expiryHours,
      funding: p.funding,
    }));
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!account) {
      toast.error("Connect a wallet first");
      return;
    }

    let inputs;
    try {
      inputs = validateMandateInputs(form);
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      toast.error(msg);
      return;
    }

    const tx = buildCreateMandateTx(inputs);
    try {
      const result = await signAndExecute({
        transaction: tx,
        chain: `sui:${reinsConfig.network}`,
      });
      const block = await client.waitForTransaction({
        digest: result.digest,
        options: { showEvents: true, showEffects: true },
      });
      if (block.effects?.status.status !== "success") {
        const reason = block.effects?.status.error ?? "transaction failed";
        setError(reason);
        toast.error(`On-chain failure: ${reason}`);
        return;
      }
      const event = extractMandateCreated(block.events);
      if (!event) {
        setError("MandateCreated event not found in transaction");
        toast.error("Mandate created but event was not found");
        return;
      }

      const merchantList = parseMerchants(form.merchants);
      writeActiveMandate({
        mandateId: event.mandate_id,
        agent: event.agent,
        merchant: merchantList[0],
        expiryMs: Number(event.expiry_ms),
        capTotal: event.cap_total,
        perCallCap: event.per_call_cap,
        funded: event.funded,
        createdAt: Date.now(),
        digest: result.digest,
      });

      toast.success("Mandate live on-chain", { description: event.mandate_id.slice(0, 14) + "…" });
      onCreated?.();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      toast.error(msg);
    }
  }

  const inCustom = presetId === "custom";
  const inputsDisabled = isPending;
  const submitDisabled = !account || isPending;

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <div className="flex flex-col gap-3">
        <Label>Spending preset</Label>
        <PresetPicker value={presetId} onChange={selectPreset} disabled={inputsDisabled} />
        <p className="font-mono text-[11px] leading-relaxed text-[var(--muted)]">
          {findPreset(presetId).blurb}
        </p>
      </div>

      <EffectiveCard form={form} />

      {inCustom ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Total cap (USDC)" hint="Max cumulative spend.">
            <Input
              value={form.capTotal}
              inputMode="decimal"
              onChange={(e) => update("capTotal", e.target.value)}
              disabled={inputsDisabled}
              required
            />
          </Field>
          <Field label="Per-call cap (USDC)" hint="Max amount per single payment.">
            <Input
              value={form.perCallCap}
              inputMode="decimal"
              onChange={(e) => update("perCallCap", e.target.value)}
              disabled={inputsDisabled}
              required
            />
          </Field>
          <Field label="Expiry (hours)" hint="Clock-based expiry from now.">
            <Input
              value={form.expiryHours}
              inputMode="decimal"
              onChange={(e) => update("expiryHours", e.target.value)}
              disabled={inputsDisabled}
              required
            />
          </Field>
          <Field label="Funding (USDC)" hint="Escrowed in the mandate. Must be ≥ total cap.">
            <Input
              value={form.funding}
              inputMode="decimal"
              onChange={(e) => update("funding", e.target.value)}
              disabled={inputsDisabled}
              required
            />
          </Field>
        </div>
      ) : null}

      <Disclosure label="Advanced" hint="Agent & merchants (pre-filled)">
        <div className="flex flex-col gap-5">
          <Field
            label="Agent address"
            hint="Pre-filled from the backend. This is the address allowed to spend from this mandate."
          >
            <Input
              value={form.agent}
              placeholder="0x…"
              onChange={(e) => update("agent", e.target.value)}
              disabled={inputsDisabled}
              spellCheck={false}
              autoComplete="off"
              required
            />
          </Field>

          <Field
            label="Allowlisted merchants"
            hint="Pre-filled from the backend. One address per line — the agent can only pay these."
          >
            <Textarea
              value={form.merchants}
              onChange={(e) => update("merchants", e.target.value)}
              placeholder={"0x…\n0x…"}
              rows={3}
              disabled={inputsDisabled}
              spellCheck={false}
              autoComplete="off"
              required
            />
          </Field>
        </div>
      </Disclosure>

      {error ? (
        <div className="flex items-start gap-3 border border-[var(--destructive)] bg-[var(--surface-2)] px-4 py-3">
          <AlertTriangle className="size-4 shrink-0 text-[var(--destructive)] mt-0.5" />
          <p className="font-mono text-xs text-[var(--destructive)] break-words">{error}</p>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
          {account ? "Ready to sign" : "Connect wallet to sign"}
        </p>
        <Button type="submit" disabled={submitDisabled} size="lg">
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing…
            </>
          ) : (
            <>Create Mandate</>
          )}
        </Button>
      </div>
    </form>
  );
}

function EffectiveCard({ form }: { form: FormState }) {
  return (
    <div className="grid grid-cols-2 gap-3 border border-[var(--border)] bg-[var(--surface-2)] px-4 py-4 sm:grid-cols-4">
      <Cell label="Total cap" value={form.capTotal || "—"} suffix="USDC" />
      <Cell label="Per call" value={form.perCallCap || "—"} suffix="USDC" />
      <Cell label="Expiry" value={form.expiryHours || "—"} suffix="h" />
      <Cell label="Funded" value={form.funding || "—"} suffix="USDC" />
    </div>
  );
}

function Cell({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
        {label}
      </span>
      <span className="font-mono text-base font-bold text-[var(--foreground)]">
        {value}
        {suffix ? <span className="ml-1 text-xs text-[var(--muted)]">{suffix}</span> : null}
      </span>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
      {hint ? (
        <p className="font-mono text-[11px] leading-relaxed text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
