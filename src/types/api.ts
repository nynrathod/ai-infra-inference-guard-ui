/**
 * Wire types of the gateway demo API. Every shape mirrors the Go structs in
 * internal/overview (the JSON tags are the contract); when the backend
 * changes a field, change it here in the same commit.
 */

/** GET /api/overview */
export interface Snapshot {
  server: ServerInfo;
  state: StateInfo;
  kpis: Kpis;
  signals: SignalsInfo;
  tenants: TenantStats[];
  /** Per-tenant concurrency limit, one sample per second, oldest first. */
  limit_history: Record<string, number[]>;
  history_window_seconds: number;
  recent: RequestLogEntry[];
  demo: DemoInfo;
}

export interface ServerInfo {
  up_seconds: number;
  aimd_enabled: boolean;
  slots: number;
  session_ttl_seconds: number;
}

export interface StateInfo {
  /** 'Healthy' | 'Saturated: shedding' | 'Signals stale' */
  text: string;
  saturated: boolean;
  stale: boolean;
  reason?: string;
}

export interface Kpis {
  in_flight: number;
  admitted: number;
  shed: number;
  model_queue: number;
}

export interface SignalsInfo {
  queue_depth?: number;
  kv_cache_usage?: number;
  ttft_p95_ms?: number;
  has_queue_depth: boolean;
  has_kv_cache: boolean;
  has_ttft: boolean;
}

export interface TenantStats {
  name: string;
  in_flight: number;
  limit: number;
  slots: number;
  usage_tokens: number;
  budget_tokens: number;
  admitted: number;
  shed: number;
  workers: number;
}

export interface RequestLogEntry {
  tenant: string;
  status: number;
  code?: string;
  duration_ms: number;
  ttft_ms?: number;
  retry_after?: string;
}

export interface DemoInfo {
  keys: DemoKey[];
  model: string;
}

export interface DemoKey {
  key: string;
  tenant: string;
}

/** POST /api/sandbox/session */
export interface SessionInfo {
  token: string;
  created_at: string;
  expires_at: string;
  ttl_seconds: number;
}

/** POST /api/traffic */
export type TrafficActionKind = 'start' | 'burst' | 'stop';

export interface TrafficRequest {
  action: TrafficActionKind;
  tenant: string;
  /** start: worker count */
  concurrency?: number;
  /** burst: one-shot request count */
  count?: number;
}

export interface TrafficResponse {
  active: Record<string, number>;
}

/** Error envelope shared by every gateway endpoint. */
export interface ApiErrorBody {
  error: {
    message: string;
    type: string;
    code: string;
  };
}

/** Error codes the UI maps to friendly states. */
export const SandboxErrorCode = {
  KeyMissing: 'sandbox_key_missing',
  KeyExpired: 'sandbox_key_expired',
  PinRequired: 'sandbox_pin_required',
  PinInvalid: 'sandbox_pin_invalid',
  MintThrottled: 'sandbox_mint_throttled',
  SandboxFull: 'sandbox_full',
  ApiRateLimited: 'demo_api_rate_limited',
  InvalidApiKey: 'invalid_api_key',
  ConcurrencyLimit: 'tenant_concurrency_limit',
  TenantRateLimit: 'tenant_rate_limit',
  BudgetExhausted: 'tenant_budget_exhausted',
  UpstreamUnavailable: 'upstream_unavailable',
} as const;
