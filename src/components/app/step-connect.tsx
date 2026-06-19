"use client";

import { ConnectButton, useDisconnectWallet } from "@mysten/dapp-kit";
import { Wallet } from "lucide-react";

/**
 * Body of step 1 ("Connect wallet"). Renders the dapp-kit connect button when
 * disconnected, or a confirmation panel with disconnect option when connected.
 * The StepCard owner derives status — this component only renders inputs.
 */
export function StepConnect({ connectedAddress }: { connectedAddress?: string }) {
  const { mutate: disconnect } = useDisconnectWallet();

  if (!connectedAddress) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm leading-relaxed text-[var(--muted-strong)]">
          REINS uses your Sui wallet to sign the on-chain mandate. The agent
          never sees your keys — it only gets the spending capability you
          authorize here.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <ConnectButton
            connectText="Connect Sui Wallet"
            style={{
              background: "var(--accent)",
              color: "var(--accent-foreground)",
              border: "2px solid var(--accent)",
              borderRadius: 0,
              fontFamily: "var(--font-geist-mono)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              padding: "0 1.25rem",
              height: "2.75rem",
              boxShadow: "3px 3px 0 0 var(--foreground)",
            }}
          />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
            <Wallet className="mr-1.5 inline size-3" />
            Sui Wallet · Suiet · Phantom
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-[var(--muted-strong)]">
        Connected. You can disconnect anytime — the mandate stays on-chain
        until it expires or you revoke it.
      </p>
      <div className="flex items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 font-mono text-xs">
        <span className="break-all text-[var(--foreground)]">{connectedAddress}</span>
        <button
          type="button"
          onClick={() => disconnect()}
          className="shrink-0 border border-[var(--border-strong)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--muted-strong)] hover:border-[var(--destructive)] hover:text-[var(--destructive)]"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
