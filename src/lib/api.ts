import { reinsConfig } from "./config";

export interface TimelineStep {
  step: string;
  status: string;
  detail?: unknown;
}

export interface AgentRunResult {
  ok: boolean;
  digest?: string;
  explorer?: string;
  timeline: TimelineStep[];
  data?: unknown;
}

export interface HealthInfo {
  ok: boolean;
  network: string;
  packageId: string;
  price: number;
  sponsor?: string;
  agent?: string;
  mandateId?: string;
  /** Default merchant the backend will pay; UI pre-fills the mandate form with this. */
  merchant?: string;
}

async function jsonFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${reinsConfig.backendUrl}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  const text = await res.text();
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const err = (body as { error?: string } | undefined)?.error ?? `HTTP ${res.status}`;
    throw new Error(err);
  }
  return body as T;
}

/** Optional per-request overrides for the agent demo. Both fall back to the backend env. */
export interface RunAgentOverrides {
  mandateId?: string;
  merchant?: string;
}

export const reinsApi = {
  health: () => jsonFetch<HealthInfo>("/health"),
  runAgent: (overrides: RunAgentOverrides = {}) => {
    const body: RunAgentOverrides = {};
    if (overrides.mandateId) body.mandateId = overrides.mandateId;
    if (overrides.merchant) body.merchant = overrides.merchant;
    return jsonFetch<AgentRunResult>("/agent/run", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};
