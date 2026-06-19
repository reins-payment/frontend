import { Transaction, coinWithBalance } from "@mysten/sui/transactions";
import { normalizeSuiAddress, isValidSuiAddress } from "@mysten/sui/utils";
import { reinsConfig, USDC_DECIMALS } from "./config";

const SUI_CLOCK_ID = "0x6";

/**
 * Convert a human-readable USDC decimal string (e.g. "1.25") into a u64 base
 * unit bigint using {@link USDC_DECIMALS} (6). Trims/pads fractional digits.
 */
export function parseUsdcInput(input: string): bigint {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("amount is required");
  if (!/^\d+(\.\d+)?$/.test(trimmed)) throw new Error(`invalid amount: ${input}`);
  const [whole, frac = ""] = trimmed.split(".");
  if (frac.length > USDC_DECIMALS) {
    throw new Error(`amount has more than ${USDC_DECIMALS} decimals`);
  }
  const padded = (frac + "0".repeat(USDC_DECIMALS)).slice(0, USDC_DECIMALS);
  const base = BigInt(whole) * 10n ** BigInt(USDC_DECIMALS) + BigInt(padded || "0");
  if (base <= 0n) throw new Error("amount must be greater than zero");
  return base;
}

/** Validate + normalize a single Sui address string. Throws on invalid input. */
export function requireSuiAddress(value: string, label = "address"): string {
  const v = value.trim();
  if (!v) throw new Error(`${label} is required`);
  if (!isValidSuiAddress(v)) throw new Error(`${label} is not a valid Sui address`);
  return normalizeSuiAddress(v);
}

/** Parse a newline/comma-separated merchant allowlist. */
export function parseMerchants(raw: string): string[] {
  const items = raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0) throw new Error("at least one merchant address is required");
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const addr = requireSuiAddress(item, "merchant");
    if (seen.has(addr)) continue;
    seen.add(addr);
    out.push(addr);
  }
  return out;
}

export interface MandateInputs {
  agent: string;
  merchants: string[];
  capTotal: bigint;
  perCallCap: bigint;
  expiryMs: bigint;
  funding: bigint;
}

/**
 * Validate raw form values into typed mandate inputs. Enforces:
 *   - addresses are valid Sui addresses
 *   - per_call_cap > 0 and cap_total >= per_call_cap
 *   - expiry is in the future
 *   - funding > 0
 */
export function validateMandateInputs(raw: {
  agent: string;
  merchants: string;
  capTotal: string;
  perCallCap: string;
  expiryHours: string;
  funding: string;
}): MandateInputs {
  const agent = requireSuiAddress(raw.agent, "agent");
  const merchants = parseMerchants(raw.merchants);
  const capTotal = parseUsdcInput(raw.capTotal);
  const perCallCap = parseUsdcInput(raw.perCallCap);
  if (perCallCap > capTotal) {
    throw new Error("per-call cap cannot exceed total cap");
  }

  const hours = Number(raw.expiryHours);
  if (!Number.isFinite(hours) || hours <= 0) {
    throw new Error("expiry must be a positive number of hours");
  }
  const expiryMs = BigInt(Date.now()) + BigInt(Math.round(hours * 3600 * 1000));

  const funding = parseUsdcInput(raw.funding);
  if (funding < capTotal) {
    throw new Error("funding must be at least the total cap");
  }

  return { agent, merchants, capTotal, perCallCap, expiryMs, funding };
}

/**
 * Build a Transaction that calls `reins::mandate::create_and_fund<USDC_COIN_TYPE>`
 * for the connected sender. The funding coin is sourced via `coinWithBalance`,
 * which auto-merges/splits the user's USDC coins as needed.
 */
export function buildCreateMandateTx(inputs: MandateInputs): Transaction {
  const tx = new Transaction();
  const payment = coinWithBalance({
    balance: inputs.funding,
    type: reinsConfig.usdcCoinType,
  });

  tx.moveCall({
    target: `${reinsConfig.packageId}::mandate::create_and_fund`,
    typeArguments: [reinsConfig.usdcCoinType],
    arguments: [
      tx.pure.address(inputs.agent),
      tx.pure.vector("address", inputs.merchants),
      tx.pure.u64(inputs.capTotal),
      tx.pure.u64(inputs.perCallCap),
      tx.pure.u64(inputs.expiryMs),
      payment,
      tx.object(SUI_CLOCK_ID),
    ],
  });

  return tx;
}

export interface MandateCreatedEvent {
  mandate_id: string;
  owner: string;
  agent: string;
  cap_total: string;
  per_call_cap: string;
  expiry_ms: string;
  funded: string;
}

/** Find the `MandateCreated` event in an executed tx response. */
export function extractMandateCreated(events: Array<{ type: string; parsedJson?: unknown }> | undefined | null):
  | MandateCreatedEvent
  | undefined {
  if (!events) return undefined;
  const evtType = `${reinsConfig.packageId}::mandate::MandateCreated`;
  const found = events.find((e) => e.type === evtType);
  return found?.parsedJson as MandateCreatedEvent | undefined;
}

/** Build a `mock_usdc::mint(treasury, amount, recipient)` transaction. */
export function buildMintUsdcTx(params: {
  treasuryCapId: string;
  amount: bigint;
  recipient: string;
}): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `${reinsConfig.packageId}::mock_usdc::mint`,
    arguments: [
      tx.object(params.treasuryCapId),
      tx.pure.u64(params.amount),
      tx.pure.address(params.recipient),
    ],
  });
  return tx;
}

/** Build a `mandate::revoke<USDC>(mandate)` transaction (owner-only). */
export function buildRevokeMandateTx(mandateId: string): Transaction {
  const tx = new Transaction();
  tx.moveCall({
    target: `${reinsConfig.packageId}::mandate::revoke`,
    typeArguments: [reinsConfig.usdcCoinType],
    arguments: [tx.object(mandateId)],
  });
  return tx;
}
