/// <reference types="vite/client" />

/**
 * The build-time environment consumed by src/config.ts.
 *
 * VITE_API_BASE_URL — origin of the gateway API, e.g.
 * https://inference-guard-gateway-xxxx.run.app. Leave unset in a deployment
 * where the UI is served from the gateway itself (same origin).
 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
