/**
 * Persistence + cross-component signaling for the "active" mandate created
 * via the UI. The backend reads its env MANDATE_ID by default; when the user
 * creates a fresh mandate from the form, we store it here so the AgentDemo
 * can forward it per-request to `/agent/run` without restarting the server.
 */

const STORAGE_KEY = "reins:active-mandate";
const CHANGE_EVENT = "reins:mandate-changed";

export interface ActiveMandate {
  /** Sui object id of the Mandate<MOCK_USDC>. */
  mandateId: string;
  /** Agent address baked into the mandate (must match backend AGENT_KEY). */
  agent: string;
  /** First allowlisted merchant — the one the demo will pay. */
  merchant: string;
  /** ms since epoch, from the on-chain MandateCreated event. */
  expiryMs: number;
  /** Base-unit (u64) caps as strings to preserve precision across reloads. */
  capTotal: string;
  perCallCap: string;
  funded: string;
  /** ms since epoch when this entry was written. */
  createdAt: number;
  /** Sui tx digest of the create_and_fund call. */
  digest: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/** Read the active mandate from localStorage. Returns null on SSR or no entry. */
export function readActiveMandate(): ActiveMandate | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveMandate>;
    if (
      typeof parsed.mandateId !== "string" ||
      typeof parsed.agent !== "string" ||
      typeof parsed.merchant !== "string"
    ) {
      return null;
    }
    return parsed as ActiveMandate;
  } catch {
    return null;
  }
}

/** Persist the active mandate and notify listeners. */
export function writeActiveMandate(mandate: ActiveMandate): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mandate));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

/** Remove the active mandate and notify listeners. */
export function clearActiveMandate(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

/**
 * Subscribe to mandate changes from the same tab (CustomEvent) and from
 * other tabs (`storage` event). Returns an unsubscribe fn.
 */
export function onActiveMandateChange(handler: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) handler();
  };
  window.addEventListener(CHANGE_EVENT, handler);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener("storage", onStorage);
  };
}

/** True if `expiryMs` is in the past. */
export function isExpired(mandate: ActiveMandate, now: number = Date.now()): boolean {
  return mandate.expiryMs <= now;
}
