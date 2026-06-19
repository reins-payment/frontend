import { USDC_DECIMALS } from "./config";

const usdcFmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format a u64 base-unit amount (6 decimals) as a USDC dollar string. */
export function formatUsdc(base: bigint | number | string): string {
  const big = typeof base === "bigint" ? base : BigInt(base ?? 0);
  const divisor = 10n ** BigInt(USDC_DECIMALS);
  const whole = Number(big / divisor);
  const frac = Number(big % divisor) / Number(divisor);
  return usdcFmt.format(whole + frac);
}

export function shortAddress(addr: string | undefined | null, head = 6, tail = 4): string {
  if (!addr) return "—";
  if (addr.length <= head + tail + 3) return addr;
  return `${addr.slice(0, head)}…${addr.slice(-tail)}`;
}

export function timeAgo(msStr: string | number | bigint): string {
  const ms = typeof msStr === "bigint" ? Number(msStr) : Number(msStr);
  const diff = Date.now() - ms;
  if (diff < 5_000) return "just now";
  if (diff < 60_000) return `${Math.round(diff / 1000)}s ago`;
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)}m ago`;
  return `${Math.round(diff / 3_600_000)}h ago`;
}

export function explorerTx(digest: string, network = "testnet"): string {
  return `https://suiscan.xyz/${network}/tx/${digest}`;
}
export function explorerObject(id: string, network = "testnet"): string {
  return `https://suiscan.xyz/${network}/object/${id}`;
}
