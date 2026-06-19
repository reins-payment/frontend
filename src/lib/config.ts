/** Reins frontend public configuration, read from NEXT_PUBLIC_* env. */
export const reinsConfig = {
  packageId:
    process.env.NEXT_PUBLIC_REINS_PACKAGE_ID ??
    "0x73ad260e98ac24741ff4aa10308d7e1412727c38428770c658532da4232cd53f",
  usdcCoinType:
    process.env.NEXT_PUBLIC_USDC_COIN_TYPE ??
    "0x73ad260e98ac24741ff4aa10308d7e1412727c38428770c658532da4232cd53f::mock_usdc::MOCK_USDC",
  network: (process.env.NEXT_PUBLIC_SUI_NETWORK ?? "testnet") as
    | "mainnet"
    | "testnet"
    | "devnet"
    | "localnet",
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8787",
  /** Demo mandate populated by `scripts/create-demo-mandate.ts` in reins-backend. */
  defaultMandateId: process.env.NEXT_PUBLIC_MANDATE_ID ?? "",
  /** TreasuryCap<MOCK_USDC> id; required for the in-app faucet to mint. */
  treasuryCapId:
    process.env.NEXT_PUBLIC_TREASURY_CAP_ID ??
    "0x2d81aa4ff070e7f846734b461950b329d578a82ec83f810d5aea085a3b8d317e",
} as const;

export const USDC_DECIMALS = 6;
