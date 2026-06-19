"use client";

import { useState } from "react";
import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import { toast } from "sonner";
import { Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reinsConfig } from "@/lib/config";
import { buildMintUsdcTx, parseUsdcInput } from "@/lib/sui";
import { formatUsdc } from "@/lib/format";

/** Faucet body for step 2. Renders the prominent balance + mint controls. */
export function StepFund() {
  const account = useCurrentAccount();
  const client = useSuiClient();
  const { mutateAsync: signAndExecute, isPending } = useSignAndExecuteTransaction();
  const [mintAmount, setMintAmount] = useState("10");

  const balanceQuery = useSuiClientQuery(
    "getBalance",
    { owner: account?.address ?? "", coinType: reinsConfig.usdcCoinType },
    { enabled: !!account },
  );

  async function onMint() {
    if (!account) return;
    let base: bigint;
    try {
      base = parseUsdcInput(mintAmount);
    } catch (err) {
      toast.error((err as Error).message);
      return;
    }
    const tx = buildMintUsdcTx({
      treasuryCapId: reinsConfig.treasuryCapId,
      amount: base,
      recipient: account.address,
    });
    try {
      const result = await signAndExecute({ transaction: tx, chain: `sui:${reinsConfig.network}` });
      const block = await client.waitForTransaction({
        digest: result.digest,
        options: { showEffects: true },
      });
      if (block.effects?.status.status !== "success") {
        toast.error(`Mint failed: ${block.effects?.status.error ?? "unknown"}`);
        return;
      }
      toast.success(`Minted ${mintAmount} USDC`);
      await balanceQuery.refetch();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const balance = balanceQuery.data?.totalBalance ?? "0";

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-3 border border-[var(--border)] bg-[var(--surface-2)] px-5 py-5">
        <div className="flex items-center justify-between">
          <Label>Connected balance</Label>
          <button
            type="button"
            title="Refresh balance"
            onClick={() => balanceQuery.refetch()}
            disabled={!account || balanceQuery.isFetching}
            className="inline-flex size-7 items-center justify-center border border-[var(--border-strong)] text-[var(--muted-strong)] hover:text-[var(--accent)] hover:border-[var(--accent)] disabled:opacity-30"
          >
            <RefreshCw className={`size-3 ${balanceQuery.isFetching ? "animate-spin" : ""}`} />
          </button>
        </div>
        <p className="font-mono text-4xl font-bold tracking-tight text-[var(--foreground)]">
          {account ? formatUsdc(balance) : "—"}
          <span className="ml-2 text-base text-[var(--muted)]">USDC</span>
        </p>
        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
          Mock token · {reinsConfig.network}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="mint-amount">Mint mock USDC</Label>
          <div className="flex gap-2">
            <Input
              id="mint-amount"
              value={mintAmount}
              inputMode="decimal"
              onChange={(e) => setMintAmount(e.target.value)}
              disabled={!account || isPending}
              className="flex-1"
            />
            <Button onClick={onMint} disabled={!account || isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Minting…
                </>
              ) : (
                <>Mint</>
              )}
            </Button>
          </div>
          <p className="font-mono text-[11px] leading-relaxed text-[var(--muted)]">
            Sponsor wallet holds the <span className="text-[var(--muted-strong)]">TreasuryCap</span>{" "}
            and pre-funds you so you can escrow USDC into the mandate.
          </p>
        </div>
      </div>
    </div>
  );
}
