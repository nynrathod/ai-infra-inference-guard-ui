/**
 * Network service layer: every gateway call the app makes, in one place.
 * Components never build URLs or headers themselves.
 */
import { apiBaseUrl } from '../config';
import { request } from '../lib/http';
import type {
  SessionInfo,
  Snapshot,
  TrafficRequest,
  TrafficResponse,
} from '../types/api';

/** Mints a fresh sandbox key; optionally PIN-protected by the deployment. */
export function createSession(pin?: string): Promise<SessionInfo> {
  return request<SessionInfo>(`${apiBaseUrl}/api/sandbox/session`, {
    method: 'POST',
    headers: pin ? { 'X-Sandbox-Pin': pin } : undefined,
  });
}

/** Fetches the console's single source of truth snapshot. */
export function fetchOverview(sandboxKey: string, signal: AbortSignal): Promise<Snapshot> {
  return request<Snapshot>(`${apiBaseUrl}/api/overview`, {
    sandboxKey,
    signal,
  });
}

/** Drives the in-process traffic generator (flood / burst / stop). */
export function sendTraffic(
  sandboxKey: string,
  payload: TrafficRequest,
): Promise<TrafficResponse> {
  return request<TrafficResponse>(`${apiBaseUrl}/api/traffic`, {
    method: 'POST',
    sandboxKey,
    body: payload,
  });
}
