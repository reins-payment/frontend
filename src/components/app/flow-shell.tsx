"use client";

import { useEffect, useState } from "react";
import {
  useCurrentAccount,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { reinsConfig } from "@/lib/config";
import { reinsApi, type HealthInfo } from "@/lib/api";
import {
  isExpired,
  onActiveMandateChange,
  readActiveMandate,
  type ActiveMandate,
} from "@/lib/active-mandate";
import { formatUsdc, shortAddress } from "@/lib/format";
import { StepCard, type StepStatus } from "./step-card";
import { Stepper, type StepperItem } from "./stepper";
import { StepConnect } from "./step-connect";
import { StepFund } from "./step-fund";
import { StepMandate } from "./step-mandate";
import { StepDemo } from "./step-demo";

const STEP_LABELS: Record<number, string> = {
  1: "Connect",
  2: "Fund",
  3: "Mandate",
  4: "Run demo",
};

/** Sub-USDC-balance threshold below which step 2 is considered incomplete. */
const MIN_BALANCE_BASE = 1_000_000n; // 1 USDC

/**
 * /app shell — manages activeStep, derives progress from wallet+balance+mandate
 * state, and renders the four step cards in a single column.
 */
export function FlowShell() {
  const account = useCurrentAccount();
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [active, setActive] = useState<ActiveMandate | null>(null);

  // Pull /health once on mount so we know backend wiring (sponsor/agent/mandate).
  useEffect(() => {
    reinsApi
      .health()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  // Subscribe to active-mandate localStorage changes.
  useEffect(() => {
    const sync = () => setActive(readActiveMandate());
    sync();
    return onActiveMandateChange(sync);
  }, []);

  const balanceQuery = useSuiClientQuery(
    "getBalance",
    { owner: account?.address ?? "", coinType: reinsConfig.usdcCoinType },
    { enabled: !!account },
  );

  const balanceBase = BigInt(balanceQuery.data?.totalBalance ?? "0");
  const hasBalance = balanceBase >= MIN_BALANCE_BASE;
  const hasMandate = !!active && !isExpired(active);

  // Auto-derived progress: the first incomplete step.
  const derivedStep = !account ? 1 : !hasBalance ? 2 : !hasMandate ? 3 : 4;

  // `override` lets the user revisit completed steps via stepper / Edit links.
  // It's clamped to derivedStep so users can never jump past their own progress.
  // Computing currentStep at render time (no useEffect) avoids cascading renders.
  const [override, setOverride] = useState<number | null>(null);
  const currentStep =
    override != null && override <= derivedStep ? override : derivedStep;

  function statusOf(id: number): StepStatus {
    if (id === currentStep) return "active";
    if (id < derivedStep) return "done";
    return "upcoming";
  }

  const stepperItems: StepperItem[] = [1, 2, 3, 4].map((id) => ({
    id,
    label: STEP_LABELS[id],
    status: statusOf(id),
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4 sm:px-10">
          <Logo href="/" />
          <Link
            href="/"
            className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)] sm:inline-flex"
          >
            <ArrowLeft className="size-3" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10 sm:px-10">
        <section className="flex flex-col gap-3">
          <h1 className="font-sans text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
            Authorize the agent
            <br />
            in four steps.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--muted-strong)]">
            Each step writes to or reads from Sui. You stay in control — the
            mandate is revocable, capped per-call, and time-locked.
          </p>
        </section>

        <Stepper items={stepperItems} onSelect={setOverride} />

        <div className="flex flex-col gap-4">
          <StepCard
            index={1}
            status={statusOf(1)}
            title="Connect your Sui wallet"
            description="You'll sign the mandate creation tx — the agent never holds keys."
            summary={account ? shortAddress(account.address, 8, 6) : undefined}
            onEdit={() => setOverride(1)}
          >
            <StepConnect connectedAddress={account?.address} />
          </StepCard>

          <StepCard
            index={2}
            status={statusOf(2)}
            title="Fund the wallet with USDC"
            description="The mandate escrows USDC. Mint mock tokens below if your balance is 0."
            summary={
              account
                ? `${formatUsdc(balanceBase)} USDC available`
                : "Connect wallet first"
            }
            onEdit={() => setOverride(2)}
          >
            <StepFund />
          </StepCard>

          <StepCard
            index={3}
            status={statusOf(3)}
            title="Create the spending mandate"
            description="Pick a preset, sign one tx, and the agent gets a capped allowance."
            summary={
              active
                ? `${shortAddress(active.mandateId, 10, 6)} · ${formatUsdc(
                    active.capTotal,
                  )} USDC cap`
                : undefined
            }
            onEdit={() => setOverride(3)}
          >
            <StepMandate onCreated={() => setOverride(4)} />
          </StepCard>

          <StepCard
            index={4}
            status={statusOf(4)}
            title="Run the agent demo"
            description="HTTP 402 → sponsored spend → 200 OK, all on-chain."
          >
            <StepDemo health={health} />
          </StepCard>
        </div>
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--muted)] sm:px-10">
          <span>Reins · Hackathon Demo</span>
          <span>HTTP 402 + Sui Move</span>
        </div>
      </footer>
    </div>
  );
}
